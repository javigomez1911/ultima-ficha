-- Hasta cuándo tienes la bici rentada, y la alarma y las cámaras de tu casa. Va ANTES de publicar la versión nueva.
-- Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
do $m$
declare d text;
begin
  d := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure);
  if position($q$'bi'$q$ in d) = 0 then
    if position($q$return r || jsonb_build_object('exp', x);$q$ in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    -- bi: la hora en que se acaba la renta. Nunca más de dos horas adelante: el juego sólo deja rentar una
    execute replace(d, $q$return r || jsonb_build_object('exp', x);$q$, $q$if jsonb_typeof(e -> 'bi') = 'number' and (e ->> 'bi')::numeric between 1 and 100000000000000 then r := r || jsonb_build_object('bi', floor((e ->> 'bi')::numeric)); end if;
  return r || jsonb_build_object('exp', x);$q$);
  end if;
  d := pg_get_functiondef('casino.limpia_ho(jsonb)'::regprocedure);
  if position($q$'al'$q$ in d) = 0 then
    if position('from h, p' in d) = 0 then raise exception 'casino.limpia_ho cambió; revisar a mano'; end if;
    -- al: alarma, ca: cámaras. Sólo se guardan si vienen: sin ellas, el juego sabe que lo mandó una versión anterior
    execute replace(d, 'from h, p', $q$|| case when jsonb_typeof(e -> 'al') = 'number' then jsonb_build_object('al', casino.ent_(e -> 'al', 1)) else '{}'::jsonb end || case when jsonb_typeof(e -> 'ca') = 'number' then jsonb_build_object('ca', casino.ent_(e -> 'ca', 1)) else '{}'::jsonb end from h, p$q$);
  end if;
end $m$;

-- Un aparato con la versión anterior abierta no conoce la alarma ni las cámaras: se conservan, igual que el baúl
create or replace function casino.cuida_baul() returns trigger language plpgsql set search_path = '' as $$
declare k text;
begin
  if jsonb_typeof(new.estado -> 'ho') = 'object' then
    if not (new.estado -> 'ho' ? 'b') and jsonb_typeof(old.estado -> 'ho' -> 'b') = 'number' then
      new.estado := jsonb_set(jsonb_set(new.estado, '{ho,b}', old.estado -> 'ho' -> 'b'), '{ho,rd}', coalesce(old.estado -> 'ho' -> 'rd', '0'::jsonb));
    end if;
    foreach k in array array['al', 'ca'] loop
      if not (new.estado -> 'ho' ? k) and jsonb_typeof(old.estado -> 'ho' -> k) = 'number' then new.estado := jsonb_set(new.estado, array['ho', k], old.estado -> 'ho' -> k); end if;
    end loop;
  end if; return new;
end $$;
revoke all on function casino.cuida_baul() from public, anon, authenticated;
