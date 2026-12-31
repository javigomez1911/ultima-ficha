-- Fichas de cortesía: cuántas de las que trae la cuenta sólo sirven para apostar. Va ANTES de publicar la versión nueva: si la base no guarda 'rg', cada entrada parecería la primera. Se puede correr más de una vez y no cambia lo que ya tienen las cuentas.
do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure); a text := $q$  if jsonb_typeof(e -> 'dx') = 'object' then$q$;
begin
  if position('''rg''' in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió; revisar a mano'; end if;
    execute replace(d, a, $q$  if jsonb_typeof(e -> 'rg') = 'number' then r := r || jsonb_build_object('rg', floor(least(greatest((e ->> 'rg')::numeric, 0), 1e15))); end if;
$q$ || a);
  end if;
end $m$;
