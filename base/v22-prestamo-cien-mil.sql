-- El banco presta a lo más $100,000. Las reglas son las de src/banco.js. Se puede correr dos veces sin problema.
do $m$
declare d text := pg_get_functiondef('casino.limpia_pr(jsonb)'::regprocedure);
begin
  if position('1e6' in d) > 0 then execute replace(replace(d, '5e6', '5e5'), '1e6', '1e5'); end if;
end $m$;
