// Bar, mesero y propinas: se cobra una vez, siempre llega, y nadie pierde dinero ni comida.
import './sin.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import { Partida } from '../src/sim.js'; import { PLATOS } from '../src/comida.js'; import { BANCOS, ofrece, buena, tarda, VENTANA } from '../src/servicio.js';
const nuevo = (c = {}) => { const p = new Partida(0); p.entra('a', { nom: 'A' }, { fichas: 700, pesos: 5000, rg: 0, rev: 1, ha: 30, ...c }); p.accion('a', { a: 'lugar', l: 'casino' }); return [p, p.J.a]; };
const corre = (p, s) => { const t = p.t; for (let i = 1; i <= s; i++) p.tic(t + i * 1001); }, ev = (p, e) => p.ev.filter(x => x.e === e);
const P = PLATOS.club;
test('en la mesa el mesero llega a tiempo, se cobra una sola vez y llena', () => {
  const [p, j] = nuevo(); assert.equal(p.accion('a', { a: 'sienta', m: 'b', i: 3 }), undefined); assert.equal(p.accion('a', { a: 'come', x: 'club' }), undefined);
  assert.equal(j.pesos, 5000 - P.v); assert.ok(j.ha <= 30); assert.match(p.accion('a', { a: 'come', x: 'cafe' }), /camino/); assert.equal(j.pesos, 5000 - P.v);
  corre(p, Math.ceil(tarda(j) / 1000) + 2); assert.equal(ev(p, 'sirve').length, 1); assert.equal(j.pd, null); assert.ok(j.ha > 75); assert.equal(j.pesos, 5000 - P.v);
});
test('si cambia de mesa le llega igual; si sale del casino o se desconecta se le regresa', () => {
  for (const [q, dev] of [['mesa', 0], ['sale', 1], ['cae', 1]]) {
    const [p, j] = nuevo(); p.accion('a', { a: 'sienta', m: 'b', i: 3 }); p.accion('a', { a: 'come', x: 'club' }); assert.deepEqual([p.gente().J[0].ej, p.gente().J[0].ep], [0, P.v]);
    if (q === 'mesa') p.accion('a', { a: 'sienta', m: 'r', i: 0 }); if (q === 'sale') p.accion('a', { a: 'lugar', l: 'pueblo' }); if (q === 'cae') p.sale('a'); else corre(p, 40);
    assert.deepEqual([j.fichas, j.pesos], [700, dev ? 5000 : 5000 - P.v], q); assert.equal(ev(p, 'sirve').length, dev ? 0 : 1, q); assert.equal(j.pd, null);
  }
});
test('si quien reparte se va, lo pedido y no recibido se regresa una sola vez', () => {
  const [p, j] = nuevo(); p.accion('a', { a: 'sienta', m: 'b', i: 3 }); p.accion('a', { a: 'come', x: 'club' }); const q = Partida.hereda(structuredClone(p.gente()), {}, p.t); assert.equal(q.J.a.pesos, 5000); assert.equal(q.J.a.pd, null); corre(q, 40); assert.equal(q.J.a.pesos, 5000); assert.ok(j);
});
test('en la barra queda servido y se come en tres mordidas; al pararse se acaba lo que quedaba', () => {
  const [p, j] = nuevo(); assert.equal(p.accion('a', { a: 'silla', s: 'b2' }), undefined); p.accion('a', { a: 'come', x: 'club' }); corre(p, 7); assert.equal(j.pl.n, 3); const h = j.ha;
  p.accion('a', { a: 'muerde' }); p.accion('a', { a: 'muerde' }); assert.equal(j.pl.n, 2, 'una mordida a la vez'); corre(p, 1); p.accion('a', { a: 'silla', s: null }); assert.equal(j.pl, null); assert.equal(j.si, null); assert.ok(Math.abs(j.ha - Math.min(100, h + P.h)) < .3);
});
test('dos personas no caben en el mismo lugar, y sentarse a jugar deja la silla', () => {
  const [p, j] = nuevo(); const b = p.entra('b', { nom: 'B' }, { fichas: 500, rg: 0, rev: 1 }); p.accion('b', { a: 'lugar', l: 'casino' }); p.accion('a', { a: 'silla', s: 'b0' }); assert.match(p.accion('b', { a: 'silla', s: 'b0' }), /ocupado/); assert.ok(!b.si);
  for (const s of ['s3', 'b9', 'x', 5, {}, undefined]) { p.accion('b', { a: 'silla', s }); assert.ok(!b.si); } p.accion('a', { a: 'sienta', m: 'r', i: 0 }); assert.equal(j.si, null); assert.equal(p.accion('b', { a: 'silla', s: 'b0' }), undefined); assert.equal(b.si, 'b0'); p.sale('b'); assert.equal(b.si, null);
});
test('la propina sale de tu dinero, sólo una por pedido, y la reputación tiene tope por día', () => {
  const [p, j] = nuevo(); p.accion('a', { a: 'silla', s: 'b1' }); assert.match(p.accion('a', { a: 'propina', v: 50 }), /fue/); const f0 = j.fa;
  for (let i = 0; i < 8; i++) { j.ha = 20; p.accion('a', { a: 'come', x: 'cafe' }); corre(p, 7); const a = j.pesos; assert.equal(p.accion('a', { a: 'propina', v: buena(PLATOS.cafe.v) }), undefined); assert.equal(j.pesos, a - buena(PLATOS.cafe.v)); assert.match(p.accion('a', { a: 'propina', v: 50 }), /fue/); assert.equal(j.pesos, a - buena(PLATOS.cafe.v)); p.accion('a', { a: 'silla', s: null }); p.accion('a', { a: 'silla', s: 'b1' }); }
  assert.equal(j.fa - f0, 15); assert.equal(j.trato, 3); for (const v of [0, -5, NaN, 'x', Infinity, 1e12]) { const a = j.pesos; j.pv = { v: 10, t: p.t }; p.accion('a', { a: 'propina', v }); assert.deepEqual([j.pesos, j.fichas], [a, 700], String(v)); }
});
test('la propina se vence, y no se guarda para después', () => { const [p, j] = nuevo(); p.accion('a', { a: 'silla', s: 'b1' }); p.accion('a', { a: 'come', x: 'cafe' }); corre(p, 7); assert.ok(j.pv); corre(p, VENTANA + 2); assert.equal(j.pv, null); });
test('los montos ofrecidos suben y el mesero tarda menos con quien trata bien', () => { for (const k in PLATOS) { const l = ofrece(PLATOS[k].v); assert.ok(l[0] >= buena(PLATOS[k].v) && l[0] < l[1] && l[1] < l[2], k); } for (const m of ['b', 'p2', 'd2', 'z']) assert.ok(tarda({ mesa: m, trato: 3 }) < tarda({ mesa: m }) && tarda({ mesa: m }) < 45000, m); assert.equal(BANCOS.length, 6); });
test('la rocola sólo acepta discos que existen', () => { const [p] = nuevo(); for (const n of [-1, 9, 'x', 1.5]) p.accion('a', { a: 'rocola', n }); assert.equal(p.gente().roc, 0); p.accion('a', { a: 'rocola', n: 2 }); assert.equal(p.gente().roc, 2); });
