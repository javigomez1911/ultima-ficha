-- El banco presta a lo más un millón. Un préstamo guardado más grande se recorta. Las reglas son las de src/banco.js
-- Se puede correr dos veces sin problema.
do $m$
declare d text := pg_get_functiondef('casino.limpia_pr(jsonb)'::regprocedure);
begin
  if position('1e14' in d) > 0 then execute replace(replace(d, '5e14', '5e6'), '1e14', '1e6'); end if;
end $m$;
