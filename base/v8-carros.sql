-- Hambre, carros, mejor vuelta, cinturones y anillos. Va ANTES de publicar la versión nueva. Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
-- ha = hambre (0 a 100); au = { c: { modelo: color + 16 * rin }, e: el que traes }; vu = mejor vuelta en milisegundos
create or replace function casino.limpia_au(e jsonb) returns jsonb language sql immutable set search_path = '' as $$
  with c as (select k, v from jsonb_each(case when jsonb_typeof(e -> 'c') = 'object' then e -> 'c' else '{}'::jsonb end) q(k, v)
    where k ~ '^[a-z0-9]{2,12}$' and case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric between 0 and 127 and (v #>> '{}')::numeric % 1 = 0 else false end order by k limit 120),
  o as (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) as m from c)
  select jsonb_build_object('c', m, 'e', case when jsonb_typeof(e -> 'e') = 'string' and m ? (e ->> 'e') then e -> 'e' else 'null'::jsonb end) from o $$;
revoke all on function casino.limpia_au(jsonb) from public;

do $m$
declare
  d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure);
  a text := $q$  return r || jsonb_build_object('exp', x);$q$;
  s text := pg_get_functiondef('casino.limpia_rp(jsonb)'::regprocedure);
  b text := $q$array['g','o','k','c','p','z','m','e','f']$q$;
begin
  if position('limpia_au' in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    execute replace(d, a, $q$  if jsonb_typeof(e -> 'ha') = 'number' then r := r || jsonb_build_object('ha', least(greatest((e ->> 'ha')::numeric, 0), 100)); end if;
  if jsonb_typeof(e -> 'vu') = 'number' and (e ->> 'vu')::numeric between 9000 and 600000 then r := r || jsonb_build_object('vu', floor((e ->> 'vu')::numeric)); end if;
  if jsonb_typeof(e -> 'au') = 'object' then r := r || jsonb_build_object('au', casino.limpia_au(e -> 'au')); end if;
$q$ || a);
  end if;
  if position($q$'w','r'$q$ in s) = 0 then
    if position(b in s) = 0 then raise exception 'casino.limpia_rp cambió; revisar a mano'; end if;
    execute replace(s, b, $q$array['g','o','k','c','p','z','m','e','f','w','r']$q$);
  end if;
end $m$;
