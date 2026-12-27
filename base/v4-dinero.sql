-- Actualiza una base que ya existe: guarda regalo, encargos, monedas y Bolsa. Se puede correr más de una vez.
-- Va ANTES de publicar la versión nueva; las cuentas de la versión anterior siguen igual.
-- Regalo del día (r, s), encargos (d, e, c), monedas (m) y acciones de la Bolsa (b)
create or replace function casino.limpia_dx(e jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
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

create or replace function casino.limpia(e jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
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
