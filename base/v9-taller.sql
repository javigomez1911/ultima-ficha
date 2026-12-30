-- Taller Los Pits: negocio, oficio, encargo y acciones. Va ANTES de publicar la versión nueva. Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
do $m$
declare f text; d text;
begin
  foreach f in array array['limpia', 'limpia_dx'] loop
    d := pg_get_functiondef(('casino.' || f || '(jsonb)')::regprocedure);
    if position($q$'luz','pits'$q$ in d) = 0 then
      if position($q$'luz','pesca'$q$ in d) = 0 then raise exception 'casino.% cambió; revisar a mano', f; end if;
      execute replace(d, $q$'luz','pesca'$q$, $q$'luz','pits','pesca'$q$);
    end if;
  end loop;
end $m$;

do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure);
begin
  if position($q$'luz','nieve','pesca','pits'$q$ in d) = 0 then
    if position($q$'luz','nieve','pesca']$q$ in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    execute replace(d, $q$'luz','nieve','pesca']$q$, $q$'luz','nieve','pesca','pits']$q$);
  end if;
end $m$;
