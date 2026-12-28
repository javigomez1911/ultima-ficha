-- Negocios hasta nivel 50, Bolsa con más lugar, metas y manos jugadas. Va ANTES de publicar la versión nueva.
-- Se puede correr más de una vez. Lo que ya tienen las cuentas no cambia.
create or replace function casino.limpia_dx(e jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare r jsonb := '{}'; k text; b jsonb := '{}'; l jsonb := '[]'; i int;
begin
  -- Regalo del día (r, s), encargos (d, e, c), monedas (m), manos jugadas (j), metas cobradas (l, un bit cada una) y Bolsa (b)
  foreach k in array array['r','s','d','c','m','j','l'] loop
    if jsonb_typeof(e -> k) = 'number' then r := r || jsonb_build_object(k, floor(least(greatest((e ->> k)::numeric, 0), case k when 's' then 7 when 'c' then 7 when 'm' then 1023 when 'j' then 1e9 when 'l' then 1099511627775 else 1e6 end))); end if;
  end loop;
  for i in 0..2 loop
    l := l || to_jsonb(case when jsonb_typeof(e -> 'e' -> i) = 'number' then floor(least(greatest((e -> 'e' ->> i)::numeric, 0), 1e6)) else 0 end);
  end loop;
  foreach k in array array['elote','nieve','tacos','autos','cajas','taxi','luz','pesca','hotel'] loop
    if jsonb_typeof(e -> 'b' -> k -> 0) = 'number' and jsonb_typeof(e -> 'b' -> k -> 1) = 'number' then
      b := b || jsonb_build_object(k, jsonb_build_array(floor(least(greatest((e -> 'b' -> k ->> 0)::numeric, 0), 1e6)), floor(least(greatest((e -> 'b' -> k ->> 1)::numeric, 0), 1e15))));
    end if;
  end loop;
  return r || jsonb_build_object('e', l, 'b', b);
end $$;

do $m$
declare
  d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure);
  a text := $q$greatest((e -> 'neg' ->> k)::numeric, 0), 10)$q$;
  b text := $q$when k in ('fichas','pesos','max') then 1e15$q$;
begin
  if position($q$(e -> 'neg' ->> k)::numeric, 0), 50)$q$ in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió (negocios); revisar a mano'; end if;
    d := replace(d, a, $q$greatest((e -> 'neg' ->> k)::numeric, 0), 50)$q$);
  end if;
  if position($q$'max','ca'$q$ in d) = 0 then
    if position(b in d) = 0 then raise exception 'casino.limpia cambió (caja); revisar a mano'; end if;
    d := replace(d, b, $q$when k in ('fichas','pesos','max','ca') then 1e15$q$);
  end if;
  execute d;
end $m$;
