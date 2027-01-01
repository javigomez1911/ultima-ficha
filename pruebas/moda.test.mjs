// La Percha: que cobre lo justo, una sola vez, y que nadie se ponga lo que no compró.
import './sin.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import { MODA, SECC, LISTA, RVACIA, limpiaR, tiene, compradas, suma, huella } from '../src/moda.js'; import { Partida } from '../src/sim.js';
const nuevo = (c = {}) => { const p = new Partida(0); p.entra('a', { nom: 'A' }, { fichas: 1000, rg: 0, rev: 1, fa: 1e6, ...c }); const j = p.J.a; j.lugar = 'pueblo'; j.trab = null; return [p, j]; }, ro = (p, o, x, c) => p.accion('a', { a: 'ropa', o, x, c });
const barato = LISTA.filter(i => MODA[i].v <= 1000), de = s => LISTA.filter(i => MODA[i].s === s);

test('el catálogo está completo y sin repetidos', () => {
  assert.equal(new Set(LISTA).size, LISTA.length); assert.ok(LISTA.length >= 130); assert.equal(new Set(LISTA.map(i => MODA[i].n)).size, LISTA.length);
  for (const [s] of SECC) assert.ok(de(s).length >= 5, s);
  for (const i of LISTA) { const x = MODA[i]; assert.match(i, /^[a-z0-9]{2,12}$/); assert.ok(Number.isInteger(x.v) && x.v > 0, i); assert.ok(x.c.length >= 1, i); for (const c of x.c) assert.match(c[1], /^#[0-9a-f]{6}$/i, i); assert.equal(new Set(x.c.map(c => c[0])).size, x.c.length, i); }
});
test('comprar cobra dinero, nunca fichas, y lo deja puesto', () => {
  const id = barato[0], v = MODA[id].v, [p, j] = nuevo({ fichas: 1e6, pesos: v - 1 }); assert.match(ro(p, 'compra', id, 0), /Te faltan \$1\./); j.pesos = v; assert.equal(ro(p, 'compra', id, 0), undefined);
  assert.equal(j.pesos, 0); assert.equal(j.fichas, 1e6); assert.ok(tiene(j.rp, id)); assert.deepEqual(j.rp.p[MODA[id].s], [id, 0]);
  ro(p, 'compra', id, 0); assert.deepEqual([j.pesos, j.fichas], [0, 1e6], 'no se cobra dos veces');
});
test('sin dinero, trabajando o en el casino no se compra', () => {
  const id = LISTA.reduce((a, b) => MODA[a].v > MODA[b].v ? a : b), [p, j] = nuevo({ fichas: 10 }); assert.match(ro(p, 'compra', id, 0), /Te faltan/); assert.equal(j.fichas, 10); assert.ok(!tiene(j.rp, id));
  j.fichas = 1e12; j.lugar = 'casino'; assert.ok(ro(p, 'compra', id, 0)); j.lugar = 'pueblo'; j.trab = 'tacos'; ro(p, 'compra', id, 0); assert.equal(j.fichas, 1e12); assert.ok(!tiene(j.rp, id));
});
test('sólo te pones lo tuyo, con cualquiera de sus colores', () => {
  const id = LISTA.find(i => MODA[i].c.length > 1), s = MODA[id].s, [p, j] = nuevo({ pesos: 1e12 }); assert.match(ro(p, 'pon', id, 0), /comprarlo/); assert.deepEqual(j.rp.p, {});
  ro(p, 'compra', id, 0); ro(p, 'pon', id, 1); assert.deepEqual(j.rp.p[s], [id, 1]); ro(p, 'pon', id, 99); assert.deepEqual(j.rp.p[s], [id, 0]); ro(p, 'quita', id); assert.equal(j.rp.p[s], undefined); assert.ok(tiene(j.rp, id)); ro(p, 'pon', id, 0); ro(p, 'nada'); assert.deepEqual(j.rp.p, {});
});
test('nombres raros no rompen nada', () => { const [p, j] = nuevo({ fichas: 1e12 }), f = j.fichas; for (const x of ['__proto__', 'constructor', 'toString', '', null, undefined, 5, {}, []]) for (const o of ['compra', 'pon', 'quita', 'otra', undefined]) ro(p, o, x, 0); assert.equal(j.fichas, f); assert.deepEqual(j.rp, RVACIA()); });
test('todo el catálogo se guarda completo y ocupa poco', () => {
  let r = RVACIA(); for (const i of LISTA) r = suma(r, i); assert.deepEqual(compradas(r), LISTA); for (const [s] of SECC) r.p[s] = [de(s)[0], 0]; const g = JSON.stringify(r); assert.ok(g.length < 400, g.length + ''); assert.deepEqual(limpiaR(JSON.parse(g)), r); assert.match(r.t, /^[0-9a-f]+$/);
  for (const i of LISTA) { const u = suma(RVACIA(), i); assert.deepEqual(compradas(u), [i]); assert.deepEqual(limpiaR(u), u); }
});
test('una cuenta alterada no regala ropa puesta', () => {
  const a = de('g')[0], b = de('o')[0]; assert.deepEqual(limpiaR({ t: '', p: { g: [a, 0] } }), RVACIA()); const r = suma(RVACIA(), a); assert.deepEqual(limpiaR({ ...r, p: { o: [a, 0], g: [b, 0], x: 1 } }).p, {}); assert.deepEqual(limpiaR({ ...r, p: { g: [a, 77] } }).p, {});
  for (const m of [null, 5, 'x', [], { t: 9 }, { t: 'zzz', p: 3 }]) assert.deepEqual(limpiaR(m), RVACIA());
});
test('la ropa entra con la cuenta y la ven los demás', () => { const id = barato[0], r = suma(RVACIA(), id); r.p[MODA[id].s] = [id, 0]; const [p, j] = nuevo({ rp: r }); assert.deepEqual(j.rp, r); assert.deepEqual(p.gente().J.find(x => x.id === 'a').rp, r); assert.notEqual(huella(j.rp.p), huella({})); assert.equal(huella({}), huella(null)); });
