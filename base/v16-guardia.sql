-- Turnos cobrados por día y checadas ('hu'). Va ANTES de publicar la versión nueva. Se puede correr más de una vez.
create or replace function casino.dia_() returns int language sql stable set search_path = '' as $$ select floor((extract(epoch from now()) * 1000 - 6 * 36e5) / 864e5)::int $$;
create or replace function casino.limpia_hu(v jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_object_agg(k, case when jsonb_typeof(v -> k) = 'number' then floor(least(greatest((v ->> k)::numeric, 0), case k when 'd' then 1e6 when 'f' then 9 when 'b' then 1e14 else 9999 end)) else 0 end) from unnest(array['d','n','s','f','b']) k
$$;
-- La cuenta del día la lleva la base: ni otro aparato, ni una versión vieja, ni un reloj adelantado la regresan a cero
create or replace function casino.une_hu(viejo jsonb, nuevo jsonb) returns jsonb language plpgsql stable set search_path = '' as $$
declare h int := casino.dia_(); a jsonb := viejo -> 'hu'; b jsonb := coalesce(nuevo -> 'hu', viejo -> 'hu'); da int; db int; n numeric; ms numeric := extract(epoch from now()) * 1000;
begin
  if nuevo is null or b is null then return nuevo; end if;
  da := coalesce((a ->> 'd')::int, 0); db := least((b ->> 'd')::int, h); n := (b ->> 'n')::numeric;
  if da >= db then db := da; n := case when (b ->> 'd')::int < da then (a ->> 'n')::numeric else greatest(n, (a ->> 'n')::numeric) end; end if;
  return nuevo || jsonb_build_object('hu', b || jsonb_build_object('d', db, 'n', n, 'b', least(greatest((b ->> 'b')::numeric, coalesce((a ->> 'b')::numeric, 0)), floor(ms) + 3600000)));
end $$;
do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure); a text := $q$  if jsonb_typeof(e -> 'dx') = 'object' then$q$;
begin
  if position('''hu''' in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    execute replace(d, a, $q$  if jsonb_typeof(e -> 'hu') = 'object' then r := r || jsonb_build_object('hu', casino.limpia_hu(e -> 'hu')); end if;
$q$ || a);
  end if;
end $m$;
create or replace function casino.guardar(tk text, tu uuid, e jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid := casino.quien(tk); l jsonb := casino.limpia(e); n int;
begin
  if c is null then return jsonb_build_object('error', 'sesion'); end if;
  update casino.cuentas set estado = coalesce(casino.une_hu(estado, l), estado), vista = now() where id = c and turno = tu; get diagnostics n = row_count;
  return case when n = 1 then jsonb_build_object('ok', true, 'ahora', floor(extract(epoch from now()) * 1000)) else jsonb_build_object('error', 'otro') end;
end $$;
create or replace function casino.abrir(tk text, antes uuid, e jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c casino.cuentas; l jsonb := casino.limpia(e);
begin
  select * into c from casino.cuentas where id = casino.quien(tk) for update;
  if c.id is null then return jsonb_build_object('error', 'sesion'); end if;
  update casino.sesiones set vence = now() + interval '180 days' where hash = casino.huella(tk);
  update casino.cuentas set turno = gen_random_uuid(), vista = now(), estado = case when l is not null and antes = c.turno then casino.une_hu(estado, l) else estado end where id = c.id returning * into c;
  return jsonb_build_object('usuario', c.usuario, 'clave', c.clave, 'turno', c.turno, 'estado', c.estado, 'ahora', floor(extract(epoch from now()) * 1000));
end $$;
revoke execute on function casino.dia_(), casino.limpia_hu(jsonb), casino.une_hu(jsonb, jsonb) from public;
