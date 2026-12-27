-- Las cuentas guardan hasta 1e15 fichas y pesos (antes 1e12). Lo demás de casino.limpia queda igual.
do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure);
begin
  if position('then 1e15' in d) = 0 then
    if position('then 1e14 else 1e12 end' in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    execute replace(d, 'then 1e14 else 1e12 end', 'then 1e14 when k in (''fichas'',''pesos'',''max'') then 1e15 else 1e12 end');
  end if;
end $m$;
