-- Reputación (fa), clientela de los negocios (cl), racha del cofre (k, kd) y propinas del día (p).
-- Va ANTES de publicar la versión nueva. Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure); a text := $q$  if jsonb_typeof(e -> 'dx') = 'object' then$q$;
begin
  if position($q$'fa'$q$ in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    execute replace(d, a, $q$  if jsonb_typeof(e -> 'fa') = 'number' then r := r || jsonb_build_object('fa', floor(least(greatest((e ->> 'fa')::numeric, 0), 1e6))); end if;
  if jsonb_typeof(e -> 'cl') = 'object' then
    g := '{}';
    foreach k in array array['elote','nieve','tacos','autos','cajas','taxi','luz','pits','pesca','hotel'] loop
      if jsonb_typeof(e -> 'cl' -> k) = 'number' then g := g || jsonb_build_object(k, floor(least(greatest((e -> 'cl' ->> k)::numeric, 0), 1e14))); end if;
    end loop;
    r := r || jsonb_build_object('cl', g);
  end if;
$q$ || a);
  end if;
end $m$;

do $m$
declare d text := pg_get_functiondef('casino.limpia_dx(jsonb)'::regprocedure); a text := $q$array['r','s','d','c','m','j','l']$q$; b text := $q$when 'c' then 7$q$;
begin
  if position($q$'kd'$q$ in d) = 0 then
    if position(a in d) = 0 or position(b in d) = 0 then raise exception 'casino.limpia_dx cambió; revisar a mano'; end if;
    execute replace(replace(d, a, $q$array['r','s','d','k','kd','c','m','p','j','l']$q$), b, $q$when 'c' then 7 when 'k' then 7 when 'p' then 99$q$);
  end if;
end $m$;
