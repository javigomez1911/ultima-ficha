-- Las cuentas nuevas empiezan desde cero, y regalar tiene límite por día y queda anotado.
-- Ver quién le dio a quién: select cuando, u_de, u_a, q, v from casino.regalos order by id desc limit 50;
-- Cambiar el límite: editar casino.tope_regalo(). Dinero y fichas cuentan juntos, y vale igual para quien da y para quien recibe.

-- Lo que había en el aparato ya no entra con la cuenta: e se ignora a propósito
create or replace function casino.nueva(u text, p text, e jsonb, i text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r text := casino.red(); k text := upper(regexp_replace(coalesce(i, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if casino.muchos('invita', r, 10, interval '1 hour') then return jsonb_build_object('error', 'Demasiados intentos. Espera una hora.'); end if;
  if not exists (select 1 from casino.entrada where invita = casino.huella(k)) then perform casino.anota('invita', r); return jsonb_build_object('error', 'Esa clave de invitación no es. Pídesela a quien te invitó.'); end if;
  return casino.crear(u, p, null);
end $$;

-- Los nombres se quedan aunque alguien borre su cuenta; a los 90 días se limpia
create table if not exists casino.regalos (id bigint generated always as identity primary key, de uuid references casino.cuentas on delete set null, a uuid references casino.cuentas on delete set null,
  u_de text not null, u_a text not null, q text not null check (q in ('pesos', 'fichas')), v bigint not null check (v > 0), cuando timestamptz not null default now());
create index if not exists regalos_de on casino.regalos (de, cuando); create index if not exists regalos_a on casino.regalos (a, cuando);
alter table casino.regalos enable row level security;
revoke all on casino.regalos from public, anon, authenticated;

create or replace function casino.tope_regalo() returns bigint language sql immutable set search_path = '' as $$ select 10000::bigint $$;
-- El día empieza a medianoche, hora del centro de México
create or replace function casino.hoy() returns timestamptz language sql stable set search_path = '' as
$$ select date_trunc('day', now() at time zone 'America/Mexico_City') at time zone 'America/Mexico_City' $$;
-- La cuenta que está detrás de un pase, o nada si no vale
create or replace function casino.del_pase(k text, pa text) returns uuid language sql stable set search_path = '' as
$$ select c.id from casino.cuentas c where length(pa) < 200 and c.id::text = split_part(pa, '.', 1) and not c.fuera and casino.firma(k, split_part(pa, '.', 1)) = split_part(pa, '.', 2) $$;

-- Quien reparte lo pide antes de mover nada. Si dice ok, ya quedó anotado
create or replace function casino.regala(kd text, pd text, ka text, pa text, que text, cuanto bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d uuid := casino.del_pase(kd, pd); a_ uuid := casino.del_pase(ka, pa); t bigint := casino.tope_regalo(); h timestamptz := casino.hoy(); yd bigint; ya bigint; s text := case when que = 'pesos' then '$' else '' end; f text := case when que = 'pesos' then '' else ' fichas' end;
begin
  if d is null or a_ is null or d = a_ then return jsonb_build_object('error', 'Para dar, los dos necesitan una cuenta.'); end if;
  if que is null or que not in ('pesos', 'fichas') or cuanto is null or cuanto < 1 then return jsonb_build_object('error', 'Escribe cuánto quieres dar.'); end if;
  perform pg_advisory_xact_lock(hashtext('casino.regalos')); -- de uno en uno: dos a la vez no se saltan el límite
  select coalesce(sum(v), 0) into yd from casino.regalos where de = d and cuando >= h;
  select coalesce(sum(v), 0) into ya from casino.regalos where a = a_ and cuando >= h;
  if yd >= t then return jsonb_build_object('error', 'Hoy ya diste lo máximo. Mañana puedes volver a dar.'); end if;
  if ya >= t then return jsonb_build_object('error', 'Hoy ya recibió lo máximo. Mañana le puedes dar.'); end if;
  if cuanto > t - yd then return jsonb_build_object('error', 'Hoy puedes dar hasta ' || s || to_char(t - yd, 'FM999,999,999') || f || ' más.'); end if;
  if cuanto > t - ya then return jsonb_build_object('error', 'Hoy sólo puede recibir ' || s || to_char(t - ya, 'FM999,999,999') || f || ' más.'); end if;
  delete from casino.regalos where cuando < now() - interval '90 days';
  insert into casino.regalos (de, a, u_de, u_a, q, v) select d, a_, x.usuario, y.usuario, que, cuanto from casino.cuentas x, casino.cuentas y where x.id = d and y.id = a_;
  return jsonb_build_object('ok', true, 'queda', t - yd - cuanto);
end $$;
-- Cuánto le queda por dar hoy a quien pregunta
create or replace function casino.queda(tk text) returns bigint language sql stable security definer set search_path = '' as
$$ select case when casino.quien(tk) is null then null else greatest(0, casino.tope_regalo() - (select coalesce(sum(v), 0) from casino.regalos where de = casino.quien(tk) and cuando >= casino.hoy()))::bigint end $$;

create or replace function public.cuenta_regala(llave_de text, pase_de text, llave_a text, pase_a text, que text, cuanto bigint) returns jsonb language sql set search_path = '' as $$ select casino.regala(llave_de, pase_de, llave_a, pase_a, que, cuanto) $$;
create or replace function public.cuenta_queda(token text) returns bigint language sql set search_path = '' as $$ select casino.queda(token) $$;

revoke execute on function casino.nueva(text, text, jsonb, text), casino.tope_regalo(), casino.hoy(), casino.del_pase(text, text), casino.regala(text, text, text, text, text, bigint), casino.queda(text), public.cuenta_regala(text, text, text, text, text, bigint), public.cuenta_queda(text) from public, anon, authenticated;
grant execute on function casino.nueva(text, text, jsonb, text), casino.regala(text, text, text, text, text, bigint), casino.queda(text), public.cuenta_regala(text, text, text, text, text, bigint), public.cuenta_queda(text) to anon;
