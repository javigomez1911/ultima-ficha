-- Dogos del Puerto: un negocio más. Va ANTES de publicar la versión nueva. Se puede correr más de una vez; no cambia lo que ya tienen las cuentas.
do $m$
declare f text; d text;
begin
  foreach f in array array['casino.limpia(jsonb)','casino.limpia_dx(jsonb)'] loop
    d := pg_get_functiondef(f::regprocedure);
    if position($q$'elote'$q$ in d) = 0 then continue; end if;
    if position($q$'dogos'$q$ in d) = 0 then execute replace(d, $q$'elote',$q$, $q$'elote','dogos',$q$); end if;
  end loop;
end $m$;
