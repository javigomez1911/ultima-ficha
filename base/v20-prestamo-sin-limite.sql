-- Préstamos sin límite: las cantidades ya no caben en int. qb: dejó un préstamo a deber. x: está en convenio. xe ya no se guarda.
-- Se puede correr dos veces sin problema. Las reglas son las de src/banco.js
create or replace function casino.num_(v jsonb, tope numeric) returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number' then floor(least(greatest((v #>> '{}')::numeric, 0), tope)) else 0 end $$;
revoke all on function casino.num_(jsonb, numeric) from public, anon, authenticated;

create or replace function casino.limpia_pr(e jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare c numeric; d numeric; n int; r jsonb;
begin
  if e is null or jsonb_typeof(e) <> 'object' then return 'null'::jsonb; end if;
  c := casino.num_(e -> 'c', 1e14); d := casino.num_(e -> 'd', 5e14); n := greatest(1, casino.ent_(e -> 'n', 10));
  if c < 1000 or d < 1 then return 'null'::jsonb; end if;
  r := jsonb_build_object('c', c, 'd', d, 'q', greatest(1, casino.num_(e -> 'q', 5e14)), 'r', casino.ent_(e -> 'r', 1000), 'n', n, 'k', least(n, casino.ent_(e -> 'k', 10)),
    'v', least(d, casino.num_(e -> 'v', 5e14)), 'g', casino.num_(e -> 'g', 1e14), 'b', least(n, casino.ent_(e -> 'b', 10)));
  if casino.ent_(e -> 'x', 1) = 1 then r := r || '{"x":1}'::jsonb; end if;
  return r;
end $$;
revoke all on function casino.limpia_pr(jsonb) from public, anon, authenticated;

do $m$
declare d text := pg_get_functiondef('casino.limpia(jsonb)'::regprocedure); a text := $q$'hc', casino.ent_(e -> 'hc', 5)); end if;$q$;
begin
  if position('''qb''' in d) = 0 then
    if position(a in d) = 0 then raise exception 'casino.limpia cambió'; end if;
    execute replace(d, a, $q$'hc', casino.ent_(e -> 'hc', 5), 'qb', casino.ent_(e -> 'qb', 1)); end if;$q$);
  end if;
end $m$;
