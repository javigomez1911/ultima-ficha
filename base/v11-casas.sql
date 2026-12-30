-- Casas, mascotas y descanso. Va ANTES de publicar la versión nueva. Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
-- ho = { c: { casa: { n: { espacio: 0 a 3 }, mu, te, cu } }, e: dónde vive, ll: con llave, pm: { mascota: pelaje }, px: la que la acompaña }; de = descanso de hoy (0 a 20)
create or replace function casino.ent_(v jsonb, tope int) returns int language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number' then case when (v #>> '{}')::numeric between 0 and tope and (v #>> '{}')::numeric % 1 = 0 then (v #>> '{}')::numeric::int else 0 end else 0 end $$;
create or replace function casino.limpia_ho(e jsonb) returns jsonb language sql immutable set search_path = '' as $$
  with c as (select k, jsonb_build_object('n', (select coalesce(jsonb_object_agg(s, casino.ent_(v -> 'n' -> s, 3)), '{}'::jsonb) from unnest(array['cama','cocina','bano','sala','comedor','cuadros','espejo','plantas','exterior','alberca']) s where casino.ent_(v -> 'n' -> s, 3) > 0),
      'mu', casino.ent_(v -> 'mu', 7), 'te', casino.ent_(v -> 'te', 7), 'cu', casino.ent_(v -> 'cu', 3)) as o
    from jsonb_each(case when jsonb_typeof(e -> 'c') = 'object' then e -> 'c' else '{}'::jsonb end) q(k, v) where k in ('depto','casa','suite','mansion') and jsonb_typeof(v) = 'object'),
  h as (select coalesce(jsonb_object_agg(k, o), '{}'::jsonb) as m from c),
  p as (select coalesce(jsonb_object_agg(k, casino.ent_(v, 3)), '{}'::jsonb) as m from jsonb_each(case when jsonb_typeof(e -> 'pm') = 'object' then e -> 'pm' else '{}'::jsonb end) q(k, v) where k in ('perro','gato') and jsonb_typeof(v) = 'number')
  select jsonb_build_object('c', h.m, 'e', case when jsonb_typeof(e -> 'e') = 'string' and h.m ? (e ->> 'e') then e -> 'e' else 'null'::jsonb end, 'll', casino.ent_(e -> 'll', 1), 'pm', p.m,
    'px', case when jsonb_typeof(e -> 'px') = 'string' and p.m ? (e ->> 'px') then e -> 'px' else 'null'::jsonb end) from h, p $$;
revoke all on function casino.ent_(jsonb, int) from public;
revoke all on function casino.limpia_ho(jsonb) from public;

do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure); a text := $q$  if jsonb_typeof(e -> 'dx') = 'object' then$q$; b text := $q$length(e::text) > 4000$q$;
begin
  if position('limpia_ho' in d) = 0 then
    if position(a in d) = 0 or position(b in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    -- con cuatro casas, todos los carros y toda la ropa la cuenta pasa de 4000 letras
    execute replace(replace(d, b, 'length(e::text) > 12000'), a, $q$  if jsonb_typeof(e -> 'ho') = 'object' then r := r || jsonb_build_object('ho', casino.limpia_ho(e -> 'ho')); end if;
  if jsonb_typeof(e -> 'de') = 'number' then r := r || jsonb_build_object('de', floor(least(greatest((e ->> 'de')::numeric, 0), 20))); end if;
$q$ || a);
  end if;
end $m$;
