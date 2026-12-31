-- Nueve objetivos por día del pueblo: el avance (e) pasa de 3 a 9 lugares y los cobrados (c) de 3 a 9 bits. k guarda los tres cofres del día.
create or replace function casino.limpia_dx(e jsonb) returns jsonb language plpgsql immutable set search_path to '' as $function$
declare r jsonb := '{}'; k text; b jsonb := '{}'; l jsonb := '[]'; i int;
begin
  -- Regalo del día (r, s), objetivos (d, e, c, k), monedas (m), manos jugadas (j), metas cobradas (l, un bit cada una) y Bolsa (b)
  foreach k in array array['r','s','d','k','kd','c','m','p','j','l'] loop
    if jsonb_typeof(e -> k) = 'number' then r := r || jsonb_build_object(k, floor(least(greatest((e ->> k)::numeric, 0), case k when 's' then 7 when 'c' then 511 when 'k' then 7 when 'p' then 99 when 'm' then 1023 when 'j' then 1e9 when 'l' then 1099511627775 else 1e6 end))); end if;
  end loop;
  for i in 0..8 loop
    l := l || to_jsonb(case when jsonb_typeof(e -> 'e' -> i) = 'number' then floor(least(greatest((e -> 'e' ->> i)::numeric, 0), 1e6)) else 0 end);
  end loop;
  foreach k in array array['elote','dogos','nieve','tacos','autos','cajas','taxi','luz','pits','pesca','hotel'] loop
    if jsonb_typeof(e -> 'b' -> k -> 0) = 'number' and jsonb_typeof(e -> 'b' -> k -> 1) = 'number' then
      b := b || jsonb_build_object(k, jsonb_build_array(floor(least(greatest((e -> 'b' -> k ->> 0)::numeric, 0), 1e6)), floor(least(greatest((e -> 'b' -> k ->> 1)::numeric, 0), 1e15))));
    end if;
  end loop;
  return r || jsonb_build_object('e', l, 'b', b);
end $function$;
revoke all on function casino.limpia_dx(jsonb) from public, anon, authenticated;
