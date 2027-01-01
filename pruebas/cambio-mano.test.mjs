// A media mano se puede cambiar dinero para doblar, dividir, tomar seguro o jugar en Hold'em. node --test pruebas/cambio-mano.test.mjs
import './sin.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import { Partida } from '../src/sim.js';
const mesa = (m, f, d) => { const p = new Partida(0), j = p.entra('a', { nom: 'A' }); p.accion('a', { a: 'lugar', l: 'casino' }); Object.assign(j, { fichas: f, pesos: d, rg: 0 }); p.accion('a', { a: 'sienta', m, i: 2 }); return [p, j]; };
/* deja una mano de blackjack en turno con dos cartas a la medida. Regresa la mano */
const turno = (p, c, ap = 100) => { const M = p.M.b; M.fase = 'turnos'; M.ord = ['a']; M.ap = { a: { a: ap } }; M.H = { a: [{ c: c.map(x => [x, 0]), ap }] }; M.D = [[8, 0], [9, 0]]; M.tapada = true; M.seg = { a: 0 }; M.tu = { id: 'a', q: 'a', k: 0 }; M.lado = {}; p.sucio.clear(); return M.H.a; };
const suma = j => j.fichas + j.pesos;
test('sin fichas pero con dinero, doblar cambia justo lo que falta', () => {
  const [p, j] = mesa('b', 30, 500), H = turno(p, [4, 5]); const u = p.vista('b', 'a').pu; assert.deepEqual([u.dobla, u.cam], [true, 70]); const t = suma(j); assert.equal(p.accion('a', { a: 'bj', x: 'dobla', q: 'a', k: 0, n: 2, c: 70 }), undefined); assert.deepEqual([j.fichas, j.pesos], [0, 430]); assert.equal(suma(j), t - 100); assert.deepEqual([H[0].ap, H[0].c.length, H[0].dob], [200, 3, 1]); assert.ok(p.ev.some(e => e.e === 'caja' && e.v === 70 && e.mano));
});
test('nunca toca el dinero si el botón no lo decía, o si decía otra cantidad', () => { for (const c of [undefined, 50, 71]) { const [p, j] = mesa('b', 30, 500), H = turno(p, [4, 5]); assert.match(p.accion('a', { a: 'bj', x: 'dobla', c }), /70/); assert.deepEqual([j.fichas, j.pesos, H[0].ap], [30, 500, 100]); } });
test('con fichas de sobra no se cambia nada', () => { const [p, j] = mesa('b', 300, 500); turno(p, [4, 5]); assert.equal(p.vista('b', 'a').pu.cam, undefined); p.accion('a', { a: 'bj', x: 'dobla' }); assert.deepEqual([j.fichas, j.pesos], [200, 500]); });
test('si ni con el dinero alcanza, no se ofrece', () => { const [p, j] = mesa('b', 30, 69); turno(p, [4, 5]); assert.equal(p.vista('b', 'a').pu.dobla, false); assert.ok(p.accion('a', { a: 'bj', x: 'dobla', c: 70 })); assert.deepEqual([j.fichas, j.pesos], [30, 69]); });
test('dividir y tomar seguro también cambian', () => {
  const [p, j] = mesa('b', 0, 500), H = turno(p, [4, 4]); assert.equal(p.vista('b', 'a').pu.divide, true); assert.equal(p.accion('a', { a: 'bj', x: 'divide', c: 100 }), undefined); assert.equal(H.length, 2); assert.deepEqual([j.fichas, j.pesos], [0, 400]);
  const [q, k] = mesa('b', 10, 500); turno(q, [4, 9]); q.M.b.fase = 'seguro'; q.M.b.seg = {}; assert.equal(q.vista('b', 'a').pu.cam, 40); assert.equal(q.accion('a', { a: 'bj', x: 'seguro', c: 40 }), undefined); assert.deepEqual([k.fichas, k.pesos, q.M.b.seg.a], [0, 460, 50]);
});
test('cambiar en la caja a media mano le avisa a la mesa', () => { const [p, j] = mesa('b', 0, 50); turno(p, [4, 5]); assert.equal(p.vista('b', 'a').pu.dobla, false); j.pesos = 400; p.accion('a', { a: 'cambia', de: 'pesos', v: 100 }); assert.ok(p.sucio.has('b')); const u = p.vista('b', 'a').pu; assert.deepEqual([u.dobla, u.cam], [true, undefined]); });
test("en Hold'em se ofrece la apuesta que se completa con dinero", () => {
  const [p, j] = mesa('h', 1000, 0); p.accion('a', { a: 'apuesta', m: 'h', z: 'a', v: 100 }); p.accion('a', { a: 'listo', m: 'h' }); for (let t = 1; t < 400 && p.M.h.fase !== 'decide'; t++) p.tic(t * 200); assert.equal(p.M.h.fase, 'decide'); j.fichas = 50; j.pesos = 260; const o = p.vista('h', 'a').op; assert.deepEqual([o.x, o.cam[3]], [[3], 250]); assert.match(p.accion('a', { a: 'he', x: 'x3' }), /250/); assert.equal(p.accion('a', { a: 'he', x: 'x3', c: 250 }), undefined); assert.deepEqual([j.fichas, j.pesos, p.M.h.ap.a.p], [0, 10, 300]);
});
test('lo que se cambia a media mano no se vuelve de cortesía', () => { const [p, j] = mesa('b', 0, 900); j.rg = 5000; turno(p, [4, 5]); p.accion('a', { a: 'bj', x: 'dobla', c: 100 }); assert.ok(j.rg <= 200, `quedan ${j.rg} atadas`); });
