-- Para entrar al pueblo con los demás hace falta cuenta, y para abrir una cuenta, la clave de invitación.
-- La clave no está aquí: se guarda sólo su huella. Cambiarla: update casino.entrada set invita = casino.huella('LACLAVENUEVA'); (en mayúsculas, sin guiones)
alter table casino.cuentas add column if not exists fuera boolean not null default false;
create table if not exists casino.entrada (uno boolean primary key default true check (uno), invita text not null, secreto text not null default encode(extensions.gen_random_bytes(32), 'hex'));
alter table casino.entrada enable row level security;
revoke all on casino.entrada from public, anon, authenticated;

-- Una cuenta cerrada pierde la sesión en todos sus aparatos
create or replace function casino.quien(tk text) returns uuid language sql stable set search_path = '' as
$$ select s.cuenta from casino.sesiones s join casino.cuentas c on c.id = s.cuenta where s.hash = casino.huella(coalesce(tk, '')) and s.vence > now() and not c.fuera $$;

-- Cuenta nueva, sólo con la clave de invitación
create or replace function casino.nueva(u text, p text, e jsonb, i text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r text := casino.red(); k text := upper(regexp_replace(coalesce(i, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if casino.muchos('invita', r, 10, interval '1 hour') then return jsonb_build_object('error', 'Demasiados intentos. Espera una hora.'); end if;
  if not exists (select 1 from casino.entrada where invita = casino.huella(k)) then perform casino.anota('invita', r); return jsonb_build_object('error', 'Esa clave de invitación no es. Pídesela a quien te invitó.'); end if;
  return casino.crear(u, p, e);
end $$;

-- El pase: prueba ante quien reparte que detrás de esa llave del pueblo hay una cuenta viva. No sirve con otra llave
create or replace function casino.firma(k text, c text) returns text language sql stable set search_path = '' as
$$ select encode(extensions.hmac(k || '|' || c, (select secreto from casino.entrada), 'sha256'), 'hex') $$;
create or replace function casino.pase(tk text, k text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid := casino.quien(tk);
begin
  if c is null or length(coalesce(k, '')) not between 12 and 80 then return jsonb_build_object('error', 'sesion'); end if;
  return jsonb_build_object('pase', c::text || '.' || casino.firma(k, c::text));
end $$;
create or replace function casino.ve(k text, pa text) returns boolean language sql stable security definer set search_path = '' as
$$ select coalesce(length(pa) < 200 and casino.firma(k, split_part(pa, '.', 1)) = split_part(pa, '.', 2) and exists (select 1 from casino.cuentas where id::text = split_part(pa, '.', 1) and not fuera), false) $$;

create or replace function public.cuenta_nueva(usuario text, contrasena text, estado jsonb default null, invitacion text default null) returns jsonb language sql set search_path = '' as $$ select casino.nueva(usuario, contrasena, estado, invitacion) $$;
create or replace function public.cuenta_pase(token text, llave text) returns jsonb language sql set search_path = '' as $$ select casino.pase(token, llave) $$;
create or replace function public.cuenta_ve(llave text, pase text) returns boolean language sql set search_path = '' as $$ select casino.ve(llave, pase) $$;
-- La puerta de antes ya no abre cuentas
create or replace function public.cuenta_crear(usuario text, contrasena text, estado jsonb default null) returns jsonb language sql set search_path = '' as $$ select jsonb_build_object('error', 'Hay una versión nueva del juego. Ciérralo y vuelve a abrirlo.') $$;

revoke execute on function casino.quien(text), casino.firma(text, text), casino.nueva(text, text, jsonb, text), casino.pase(text, text), casino.ve(text, text), casino.crear(text, text, jsonb), public.cuenta_nueva(text, text, jsonb, text), public.cuenta_pase(text, text), public.cuenta_ve(text, text) from public, anon, authenticated;
grant execute on function casino.nueva(text, text, jsonb, text), casino.pase(text, text), casino.ve(text, text), public.cuenta_nueva(text, text, jsonb, text), public.cuenta_pase(text, text), public.cuenta_ve(text, text) to anon;
