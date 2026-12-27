-- Cuentas de La Última Ficha. Las tablas viven en un esquema que la API no expone:
-- desde el juego sólo se puede pasar por las funciones cuenta_* de abajo.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists casino;
revoke all on schema casino from public;

create table casino.cuentas (
  id uuid primary key default gen_random_uuid(),
  usuario text not null unique check (usuario ~ '^[a-z0-9_]{3,16}$'),
  hash text not null,
  rec_hash text not null,
  clave text not null,
  estado jsonb,
  turno uuid,
  creada timestamptz not null default now(),
  vista timestamptz not null default now()
);
create table casino.sesiones (
  hash text primary key,
  cuenta uuid not null references casino.cuentas on delete cascade,
  vence timestamptz not null default now() + interval '180 days'
);
create index sesiones_cuenta on casino.sesiones (cuenta);
create table casino.intentos (
  id bigint generated always as identity primary key,
  que text not null,
  quien text not null,
  t timestamptz not null default now()
);
create index intentos_busca on casino.intentos (que, quien, t);
alter table casino.cuentas enable row level security;
alter table casino.sesiones enable row level security;
alter table casino.intentos enable row level security;
revoke all on all tables in schema casino from public, anon, authenticated;

create function casino.huella(x text) returns text language sql immutable set search_path = '' as
$$ select encode(extensions.digest(x, 'sha256'), 'hex') $$;
-- La red de quien llama, en huella: no se guarda la dirección
create function casino.red() returns text language sql stable set search_path = '' as
$$ select casino.huella('uf' || coalesce(nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-connecting-ip', '-')) $$;
create function casino.muchos(q text, w text, n int, d interval) returns boolean language sql stable set search_path = '' as
$$ select count(*) >= n from casino.intentos where que = q and quien = w and t > now() - d $$;
create function casino.anota(q text, w text) returns void language sql set search_path = '' as
$$ delete from casino.intentos where t < now() - interval '1 day'; insert into casino.intentos (que, quien) values (q, w) $$;

-- Sólo pasan los campos conocidos, con números sanos
-- Regalo del día (r, s), encargos (d, e, c), monedas (m) y acciones de la Bolsa (b)
create function casino.limpia_dx(e jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare r jsonb := '{}'; k text; b jsonb := '{}'; l jsonb := '[]'; i int;
begin
  foreach k in array array['r','s','d','c','m'] loop
    if jsonb_typeof(e -> k) = 'number' then r := r || jsonb_build_object(k, floor(least(greatest((e ->> k)::numeric, 0), case k when 's' then 7 when 'c' then 7 when 'm' then 1023 else 1e6 end))); end if;
  end loop;
  for i in 0..2 loop
    l := l || to_jsonb(case when jsonb_typeof(e -> 'e' -> i) = 'number' then floor(least(greatest((e -> 'e' ->> i)::numeric, 0), 1e6)) else 0 end);
  end loop;
  foreach k in array array['elote','nieve','tacos','autos','cajas','taxi','luz','pesca','hotel'] loop
    if jsonb_typeof(e -> 'b' -> k -> 0) = 'number' and jsonb_typeof(e -> 'b' -> k -> 1) = 'number' then
      b := b || jsonb_build_object(k, jsonb_build_array(floor(least(greatest((e -> 'b' -> k ->> 0)::numeric, 0), 100)), floor(least(greatest((e -> 'b' -> k ->> 1)::numeric, 0), 1e9))));
    end if;
  end loop;
  return r || jsonb_build_object('e', l, 'b', b);
end $$;

create function casino.limpia(e jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare r jsonb := '{}'; k text; x jsonb := '{}'; g jsonb := '{}';
begin
  if e is null or jsonb_typeof(e) <> 'object' or length(e::text) > 4000 then return null; end if;
  foreach k in array array['fichas','pesos','racha','turnos','max','rev','cu','ca','nc','nx'] loop
    if jsonb_typeof(e -> k) = 'number' then r := r || jsonb_build_object(k, least(greatest((e ->> k)::numeric, 0), case when k in ('cu','nc','nx') then 1e14 else 1e12 end)); end if;
  end loop;
  if not (r ? 'fichas') then return null; end if;
  if jsonb_typeof(e -> 'exp') = 'object' then
    foreach k in array array['tacos','autos','cajas','taxi','luz','nieve','pesca'] loop
      if jsonb_typeof(e -> 'exp' -> k) = 'number' then x := x || jsonb_build_object(k, least(greatest((e -> 'exp' ->> k)::numeric, 0), 9999)); end if;
    end loop;
  end if;
  if jsonb_typeof(e -> 'neg') = 'object' then
    foreach k in array array['elote','nieve','tacos','autos','cajas','taxi','luz','pesca','hotel'] loop
      if jsonb_typeof(e -> 'neg' -> k) = 'number' then g := g || jsonb_build_object(k, floor(least(greatest((e -> 'neg' ->> k)::numeric, 0), 10))); end if;
    end loop;
    r := r || jsonb_build_object('neg', g);
    if e ->> 'nk' in ('elote','nieve','tacos','autos','cajas','taxi','luz','pesca','hotel') then r := r || jsonb_build_object('nk', e ->> 'nk'); end if;
  end if;
  if jsonb_typeof(e -> 'dx') = 'object' then r := r || jsonb_build_object('dx', casino.limpia_dx(e -> 'dx')); end if;
  return r || jsonb_build_object('exp', x);
end $$;

create function casino.sesion(c uuid) returns text language plpgsql set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from casino.sesiones where vence < now();
  delete from casino.sesiones where cuenta = c and hash in (select hash from casino.sesiones where cuenta = c order by vence desc offset 9);
  insert into casino.sesiones (hash, cuenta) values (casino.huella(t), c); return t;
end $$;
create function casino.codigo() returns text language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', get_byte(b, i) % 32 + 1, 1) || case when i in (3, 7, 11) then '-' else '' end, '' order by i)
  from (select extensions.gen_random_bytes(16) b) s, generate_series(0, 15) i $$;
create function casino.mala(p text) returns text language sql immutable set search_path = '' as $$
  select case when p is null or length(p) < 8 then 'La contraseña lleva 8 letras o más.' when octet_length(p) > 72 then 'La contraseña es demasiado larga.' end $$;

create function casino.crear(u text, p text, e jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c casino.cuentas; r text := casino.red(); k text := casino.codigo(); us text := lower(trim(u)); m text := casino.mala(p);
begin
  if us is null or us !~ '^[a-z0-9_]{3,16}$' then return jsonb_build_object('error', 'El usuario lleva de 3 a 16 letras sin acento, números o guion bajo.'); end if;
  if m is not null then return jsonb_build_object('error', m); end if;
  if lower(p) = us then return jsonb_build_object('error', 'La contraseña no puede ser igual al usuario.'); end if;
  if casino.muchos('crear', r, 12, interval '1 day') then return jsonb_build_object('error', 'Se crearon muchas cuentas desde esta red. Intenta mañana.'); end if;
  insert into casino.cuentas (usuario, hash, rec_hash, clave, estado)
    values (us, extensions.crypt(p, extensions.gen_salt('bf', 10)), casino.huella(replace(k, '-', '')), encode(extensions.gen_random_bytes(24), 'hex'), casino.limpia(e))
    on conflict (usuario) do nothing returning * into c;
  if c.id is null then return jsonb_build_object('error', 'Ese usuario ya existe. Prueba con otro.'); end if;
  perform casino.anota('crear', r);
  return jsonb_build_object('usuario', us, 'token', casino.sesion(c.id), 'codigo', k);
end $$;

create function casino.entrar(u text, p text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c casino.cuentas; r text := casino.red(); us text := left(lower(trim(coalesce(u, ''))), 40); ok boolean;
begin
  if casino.muchos('mal', us || r, 8, interval '15 minutes') or casino.muchos('mal', r, 40, interval '15 minutes') or casino.muchos('mal', us, 60, interval '15 minutes')
    then return jsonb_build_object('error', 'Demasiados intentos. Espera 15 minutos.'); end if;
  select * into c from casino.cuentas where usuario = us;
  ok := extensions.crypt(left(coalesce(p, ''), 200), coalesce(c.hash, '$2a$10$C6UzMDM.H6dfI/f/IKcEeO7ZdFQ0kYxQ1Vw0GfQ6cXbYjT2pQe1yK')) = c.hash;
  if ok is not true then perform casino.anota('mal', us || r); perform casino.anota('mal', r); perform casino.anota('mal', us); return jsonb_build_object('error', 'El usuario o la contraseña no coinciden.'); end if;
  return jsonb_build_object('usuario', c.usuario, 'token', casino.sesion(c.id));
end $$;

create function casino.recuperar(u text, k text, p text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c casino.cuentas; r text := casino.red(); n text := casino.codigo(); m text := casino.mala(p);
begin
  if m is not null then return jsonb_build_object('error', m); end if;
  if casino.muchos('mal', r, 40, interval '15 minutes') then return jsonb_build_object('error', 'Demasiados intentos. Espera 15 minutos.'); end if;
  update casino.cuentas set hash = extensions.crypt(p, extensions.gen_salt('bf', 10)), rec_hash = casino.huella(replace(n, '-', ''))
    where usuario = lower(trim(u)) and rec_hash = casino.huella(upper(regexp_replace(coalesce(k, ''), '[^A-Za-z0-9]', '', 'g'))) returning * into c;
  if c.id is null then perform casino.anota('mal', r); return jsonb_build_object('error', 'El usuario o el código no coinciden.'); end if;
  delete from casino.sesiones where cuenta = c.id;
  return jsonb_build_object('usuario', c.usuario, 'token', casino.sesion(c.id), 'codigo', n);
end $$;

create function casino.quien(tk text) returns uuid language sql stable set search_path = '' as
$$ select cuenta from casino.sesiones where hash = casino.huella(coalesce(tk, '')) and vence > now() $$;

-- Toma el turno: desde aquí sólo este aparato puede guardar. Si quedó algo pendiente de este mismo turno, primero entra.
create function casino.abrir(tk text, antes uuid, e jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c casino.cuentas; l jsonb := casino.limpia(e);
begin
  select * into c from casino.cuentas where id = casino.quien(tk) for update;
  if c.id is null then return jsonb_build_object('error', 'sesion'); end if;
  update casino.sesiones set vence = now() + interval '180 days' where hash = casino.huella(tk);
  update casino.cuentas set turno = gen_random_uuid(), vista = now(), estado = case when l is not null and antes = c.turno then l else estado end where id = c.id returning * into c;
  return jsonb_build_object('usuario', c.usuario, 'clave', c.clave, 'turno', c.turno, 'estado', c.estado);
end $$;

create function casino.guardar(tk text, tu uuid, e jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c uuid := casino.quien(tk); l jsonb := casino.limpia(e); n int;
begin
  if c is null then return jsonb_build_object('error', 'sesion'); end if;
  update casino.cuentas set estado = coalesce(l, estado), vista = now() where id = c and turno = tu; get diagnostics n = row_count;
  return case when n = 1 then jsonb_build_object('ok', true) else jsonb_build_object('error', 'otro') end;
end $$;

create function casino.salir(tk text) returns jsonb language sql security definer set search_path = '' as
$$ delete from casino.sesiones where hash = casino.huella(coalesce(tk, '')); select jsonb_build_object('ok', true) $$;

create function casino.borrar(tk text, p text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c casino.cuentas; r text := casino.red();
begin
  select * into c from casino.cuentas where id = casino.quien(tk);
  if c.id is null then return jsonb_build_object('error', 'sesion'); end if;
  if casino.muchos('mal', c.usuario || r, 8, interval '15 minutes') then return jsonb_build_object('error', 'Demasiados intentos. Espera 15 minutos.'); end if;
  if extensions.crypt(left(coalesce(p, ''), 200), c.hash) <> c.hash then perform casino.anota('mal', c.usuario || r); return jsonb_build_object('error', 'La contraseña no coincide.'); end if;
  delete from casino.cuentas where id = c.id; return jsonb_build_object('ok', true);
end $$;

-- Puertas públicas
create function public.cuenta_crear(usuario text, contrasena text, estado jsonb default null) returns jsonb language sql security invoker set search_path = '' as $$ select casino.crear(usuario, contrasena, estado) $$;
create function public.cuenta_entrar(usuario text, contrasena text) returns jsonb language sql security invoker set search_path = '' as $$ select casino.entrar(usuario, contrasena) $$;
create function public.cuenta_recuperar(usuario text, codigo text, contrasena text) returns jsonb language sql security invoker set search_path = '' as $$ select casino.recuperar(usuario, codigo, contrasena) $$;
create function public.cuenta_abrir(token text, antes uuid default null, estado jsonb default null) returns jsonb language sql security invoker set search_path = '' as $$ select casino.abrir(token, antes, estado) $$;
create function public.cuenta_guardar(token text, turno uuid, estado jsonb default null) returns jsonb language sql security invoker set search_path = '' as $$ select casino.guardar(token, turno, estado) $$;
create function public.cuenta_salir(token text) returns jsonb language sql security invoker set search_path = '' as $$ select casino.salir(token) $$;
create function public.cuenta_borrar(token text, contrasena text) returns jsonb language sql security invoker set search_path = '' as $$ select casino.borrar(token, contrasena) $$;

revoke execute on all functions in schema casino from public, anon, authenticated;
grant usage on schema casino to anon;
grant execute on function casino.crear(text, text, jsonb), casino.entrar(text, text), casino.recuperar(text, text, text), casino.abrir(text, uuid, jsonb), casino.guardar(text, uuid, jsonb), casino.salir(text), casino.borrar(text, text) to anon;
revoke execute on function public.cuenta_crear(text, text, jsonb), public.cuenta_entrar(text, text), public.cuenta_recuperar(text, text, text), public.cuenta_abrir(text, uuid, jsonb), public.cuenta_guardar(text, uuid, jsonb), public.cuenta_salir(text), public.cuenta_borrar(text, text) from public, authenticated;
grant execute on function public.cuenta_crear(text, text, jsonb), public.cuenta_entrar(text, text), public.cuenta_recuperar(text, text, text), public.cuenta_abrir(text, uuid, jsonb), public.cuenta_guardar(text, uuid, jsonb), public.cuenta_salir(text), public.cuenta_borrar(text, text) to anon;
