-- Lo que llevas en La Recta: a cuántos de La Lista les ganaste, tu mejor tiempo en milésimas, ganadas y perdidas. Va ANTES de publicar la versión nueva. Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
create or replace function casino.limpia_ar(v jsonb) returns jsonb language sql immutable set search_path = '' as $$
  with n as (select k, case when jsonb_typeof(v -> k) = 'number' then least(1e9, greatest(0, floor((v ->> k)::numeric))) else 0 end x from unnest(array['n','m','g','p']) k)
  select jsonb_object_agg(k, case k when 'n' then least(8, x) when 'm' then case when x between 7000 and 60000 then x else 0 end else x end) from n $$;
revoke all on function casino.limpia_ar(jsonb) from public;

do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure); a text := $q$  if jsonb_typeof(e -> 'dx') = 'object' then$q$;
begin
  if position('limpia_ar' in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    execute replace(d, a, $q$  if jsonb_typeof(e -> 'ar') = 'object' then r := r || jsonb_build_object('ar', casino.limpia_ar(e -> 'ar')); end if;
$q$ || a);
  end if;
end $m$;

-- limpia_dx quedó abierta de más; no expone nada, pero se cierra como las otras
revoke all on function casino.limpia_dx(jsonb) from public;
