-- Ropa de La Percha. Va ANTES de publicar la versión nueva. Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
-- rp = { t: lo comprado, un bit por producto en hexadecimal; p: lo puesto, { sección: [producto, color] } }
create or replace function casino.limpia_rp(e jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare p jsonb := '{}'; k text;
begin
  foreach k in array array['g','o','k','c','p','z','m','e','f'] loop
    if e -> 'p' -> k ->> 0 ~ '^[a-z0-9]{2,12}$' and jsonb_typeof(e -> 'p' -> k -> 1) = 'number' then
      p := p || jsonb_build_object(k, jsonb_build_array(e -> 'p' -> k ->> 0, floor(least(greatest((e -> 'p' -> k ->> 1)::numeric, 0), 99))));
    end if;
  end loop;
  return jsonb_build_object('t', case when e ->> 't' ~ '^[0-9a-f]{0,120}$' then e ->> 't' else '' end, 'p', p);
end $$;
revoke all on function casino.limpia_rp(jsonb) from public;

do $m$
declare
  d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure);
  a text := $q$  return r || jsonb_build_object('exp', x);$q$;
begin
  if position('limpia_rp' in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    execute replace(d, a, $q$  if jsonb_typeof(e -> 'rp') = 'object' then r := r || jsonb_build_object('rp', casino.limpia_rp(e -> 'rp')); end if;
$q$ || a);
  end if;
end $m$;
