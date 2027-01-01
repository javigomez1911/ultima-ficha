-- El Banco Mirador y los eventos. pr: el préstamo abierto, o null si no debe. hc: su historial con el banco. xe: lo ganado de más en el evento del casino.
-- Se puede correr dos veces sin problema. Las reglas son las de src/banco.js y src/evento.js.
create or replace function casino.limpia_pr(e jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare c int; d int; n int;
begin
  if e is null or jsonb_typeof(e) <> 'object' then return 'null'::jsonb; end if;
  c := casino.ent_(e -> 'c', 1000000); d := casino.ent_(e -> 'd', 10000000); n := greatest(1, casino.ent_(e -> 'n', 10));
  if c < 1000 or d < 1 then return 'null'::jsonb; end if;
  return jsonb_build_object('c', c, 'd', d, 'q', greatest(1, casino.ent_(e -> 'q', 10000000)), 'r', casino.ent_(e -> 'r', 1000), 'n', n, 'k', least(n, casino.ent_(e -> 'k', 10)),
    'v', least(d, casino.ent_(e -> 'v', 10000000)), 'g', casino.ent_(e -> 'g', 1000000), 'b', least(n, casino.ent_(e -> 'b', 10)));
end $$;
revoke all on function casino.limpia_pr(jsonb) from public, anon, authenticated;

do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure); a text := $q$  return r || jsonb_build_object('exp', x);$q$;
begin
  if position('limpia_pr' in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió'; end if;
    execute replace(d, a, $q$  if e ? 'pr' then r := r || jsonb_build_object('pr', casino.limpia_pr(e -> 'pr'), 'hc', casino.ent_(e -> 'hc', 5)); end if;
  if jsonb_typeof(e -> 'xe') = 'object' then r := r || jsonb_build_object('xe', jsonb_build_object('i', casino.ent_(e -> 'xe' -> 'i', 100000000), 'u', casino.ent_(e -> 'xe' -> 'u', 10000))); end if;
$q$ || a);
  end if;
end $m$;

-- Una versión anterior del juego no conoce el banco y guardaría la cuenta sin la deuda: se conserva la que ya había.
-- Para borrar un préstamo a mano hay que escribir "pr": null, no quitar la clave
create or replace function casino.cuida_banco() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.estado is not null and not (new.estado ? 'pr') and old.estado ? 'pr' then
    new.estado := new.estado || jsonb_build_object('pr', old.estado -> 'pr', 'hc', coalesce(old.estado -> 'hc', '0'::jsonb));
  end if; return new;
end $$;
revoke all on function casino.cuida_banco() from public, anon, authenticated;
create or replace trigger cuida_banco before update of estado on casino.cuentas for each row execute function casino.cuida_banco();
