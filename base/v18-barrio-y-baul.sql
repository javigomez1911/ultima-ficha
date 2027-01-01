-- El barrio nuevo (pizzería, gasolinera, hotel y constructora), tres casas más y el baúl. Va ANTES de publicar la versión nueva.
-- Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
do $m$
declare d text; f text; n int;
begin
  foreach f in array array['casino.limpia(jsonb)', 'casino.limpia_dx(jsonb)'] loop
    d := pg_get_functiondef(f::regprocedure);
    if position($q$'posada'$q$ in d) = 0 then
      if position($q$'pits','pesca','hotel'$q$ in d) = 0 then raise exception '% cambió; revisar a mano', f; end if;
      d := replace(d, $q$'pits','pesca','hotel'$q$, $q$'pits','pesca','hotel','pizza','gas','posada','obra'$q$);
      if f = 'casino.limpia(jsonb)' then
        if position($q$'nieve','pesca','pits']$q$ in d) = 0 then raise exception 'los trabajos de casino.limpia cambiaron'; end if;
        d := replace(d, $q$'nieve','pesca','pits']$q$, $q$'nieve','pesca','pits','pizza','gas','obra']$q$);
      end if;
      execute d;
    end if;
  end loop;
  d := pg_get_functiondef('casino.limpia_ul(jsonb)'::regprocedure);
  if position($q$'obra'$q$ in d) = 0 then
    if position($q$'pits','pesca')$q$ in d) = 0 then raise exception 'casino.limpia_ul cambió'; end if;
    execute replace(d, $q$'pits','pesca')$q$, $q$'pits','pesca','pizza','gas','obra')$q$);
  end if;
  d := pg_get_functiondef('casino.limpia_ho(jsonb)'::regprocedure);
  if position($q$'resi'$q$ in d) = 0 then
    if position($q$('depto','casa','suite','mansion')$q$ in d) = 0 or position('end) from h, p' in d) = 0 then raise exception 'casino.limpia_ho cambió'; end if;
    d := replace(d, $q$('depto','casa','suite','mansion')$q$, $q$('estudio','depto','loft','casa','resi','suite','mansion')$q$);
    -- b: lo que guarda el baúl. rd: el último día del pueblo en que le robaron. Sólo se guardan si vienen: sin b, el juego sabe que es una cuenta de antes del baúl
    d := replace(d, 'end) from h, p', $q$end) || case when jsonb_typeof(e -> 'b') = 'number' then jsonb_build_object('b', floor(least(greatest((e ->> 'b')::numeric, 0), 1e15)), 'rd', casino.ent_(e -> 'rd', 1000000000)) else '{}'::jsonb end from h, p$q$);
    execute d;
  end if;
end $m$;

-- Un aparato que todavía tenga abierta la versión anterior no conoce el baúl y lo guardaría sin él: se conserva el que ya había
create or replace function casino.cuida_baul() returns trigger language plpgsql set search_path = '' as $$
begin
  if jsonb_typeof(new.estado -> 'ho') = 'object' and not (new.estado -> 'ho' ? 'b') and jsonb_typeof(old.estado -> 'ho' -> 'b') = 'number' then
    new.estado := jsonb_set(jsonb_set(new.estado, '{ho,b}', old.estado -> 'ho' -> 'b'), '{ho,rd}', coalesce(old.estado -> 'ho' -> 'rd', '0'::jsonb));
  end if; return new;
end $$;
revoke all on function casino.cuida_baul() from public, anon, authenticated;
create or replace trigger cuida_baul before update of estado on casino.cuentas for each row execute function casino.cuida_baul();
