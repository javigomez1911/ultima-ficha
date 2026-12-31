-- Los últimos siete turnos, para pagar más a quien cambia de trabajo. Va ANTES de publicar la versión nueva. Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
create or replace function casino.limpia_ul(v jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(x order by i), '[]'::jsonb) from (
    select x, i from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) with ordinality q(x, i)
    where jsonb_typeof(x) = 'string' and x #>> '{}' in ('tacos','autos','cajas','taxi','luz','nieve','pits','pesca') order by i desc limit 7) t $$;
revoke all on function casino.limpia_ul(jsonb) from public;

do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure); a text := $q$  if jsonb_typeof(e -> 'dx') = 'object' then$q$;
begin
  if position('limpia_ul' in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    execute replace(d, a, $q$  if jsonb_typeof(e -> 'ul') = 'array' then r := r || jsonb_build_object('ul', casino.limpia_ul(e -> 'ul')); end if;
$q$ || a);
  end if;
end $m$;
