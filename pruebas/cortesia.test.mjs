// Las fichas de cortesía: se apuestan, pero no se cambian ni se regalan. node --test pruebas/cortesia.test.mjs
import './sin.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import { Partida, REG } from '../src/sim.js'; import { falta } from '../src/pago.js';
const nuevo = (c, o) => { const p = new Partida(0); const j = p.entra('a', { nom: 'A' }, c); if (o) Object.assign(j, o); p.accion('a', { a: 'lugar', l: 'casino' }); return [p, j]; }, cam = (p, v, de = 'fichas') => p.accion('a', { a: 'cambia', de, v }), ev = (p, e) => p.ev.filter(x => x.e === e);
test('la bienvenida es una por cuenta, también para quien ya jugaba', () => {
  const [p, j] = nuevo(); assert.deepEqual([j.fichas, j.rg, j.pesos], [REG.inicio, REG.inicio, REG.dinero]); assert.equal(ev(p, 'bienvenida').length, 1);
  const [q, k] = nuevo({ fichas: 14, pesos: 37, rev: 5 }); assert.deepEqual([k.fichas, k.rg, k.pesos], [REG.inicio + 14, REG.inicio, REG.dinero + 37]); assert.equal(ev(q, 'bienvenida').length, 1);
  const [z, l] = nuevo(structuredClone({ ...k, rev: 9 })); assert.deepEqual([l.fichas, l.pesos], [k.fichas, k.pesos]); assert.equal(ev(z, 'bienvenida').length, 0);
  q.sale('a'); q.entra('a', {}, { fichas: k.fichas, pesos: k.pesos, rev: k.rev + 5 }); assert.deepEqual([q.J.a.fichas, q.J.a.rg], [REG.inicio + 14, REG.inicio], 'volver a entrar al mismo pueblo no la repite');
});
test('no se cambian por dinero; lo que hay por encima, sí', () => {
  const [p, j] = nuevo(); assert.match(cam(p, 1), /cortesía/); assert.match(cam(p), /cortesía/); j.fichas += 700; assert.match(cam(p, 701), /700/); assert.equal(cam(p, 700), undefined); assert.deepEqual([j.fichas, j.pesos], [REG.inicio, REG.dinero + 700]); assert.match(cam(p, 1), /cortesía/);
  assert.equal(cam(p, 500, 'pesos'), undefined); assert.equal(cam(p), undefined, 'sin cantidad cambia todo lo que se puede'); assert.deepEqual([j.fichas, j.pesos], [REG.inicio, REG.dinero + 700]);
});
test('no se regalan, y las que da un amigo no se vuelven de cortesía', () => {
  const [p, j] = nuevo(); const b = p.entra('b', { nom: 'B' }, { fichas: 900, rg: 0, rev: 1 }), da = (de, id, v) => p.accion(de, { a: 'da', id, v, q: 'fichas' }); assert.match(da('a', 'b', 100), /cortesía/); assert.equal(b.fichas, 900);
  assert.equal(da('b', 'a', 300), undefined); assert.equal(j.rg, REG.inicio); assert.equal(da('a', 'b', 300), undefined); assert.match(da('a', 'b', 1), /cortesía/); assert.deepEqual([j.fichas, b.fichas], [REG.inicio, 900]);
});
test('al perderlas dejan de contar; las que compras después son tuyas', () => { const [p, j] = nuevo(); j.fichas = 400; assert.equal(cam(p, 1000, 'pesos'), undefined); assert.equal(j.rg <= 400, true, `quedan ${j.rg} atadas`); assert.equal(cam(p, 1000), undefined); assert.equal(j.fichas, 400); });
test('lo que está sobre la mesa sigue siendo de cortesía', () => {
  const [p, j] = nuevo(); p.accion('a', { a: 'sienta', m: 'r', i: 0 }); assert.equal(p.accion('a', { a: 'apuesta', m: 'r', z: 'rojo', v: 1000 }), undefined); p.tic(1500); assert.equal(j.fichas, REG.inicio - 1000); assert.equal(j.rg, REG.inicio);
  p.accion('a', { a: 'borra', m: 'r' }); assert.equal(j.fichas, REG.inicio); assert.match(cam(p, 1), /cortesía/, 'poner y quitar una apuesta no las libera');
});
test('el regalo del día y cada buen turno traen fichas; un turno flojo, no', () => {
  const [p, j] = nuevo({ fichas: 0, rg: 0, pesos: 0, rev: 1 }); p.accion('a', { a: 'lugar', l: 'pueblo' }); assert.equal(p.accion('a', { a: 'regalo' }), undefined); assert.deepEqual([j.fichas, j.rg], [REG.diaria, REG.diaria]); assert.match(p.accion('a', { a: 'regalo' }), /Mañana/); assert.equal(j.fichas, REG.diaria);
  const turno = q => { p.accion('a', { a: 'trabaja', tr: 'luz' }); p.tic(p.t + 200000); p.accion('a', { a: 'paga', q }); return ev(p, 'sueldo').at(-1).va; }; assert.equal(turno(1), REG.vale); assert.equal(turno(.2), 0); assert.deepEqual([j.fichas, j.rg], [REG.diaria + REG.vale, REG.diaria + REG.vale]);
});
test('las tiendas no mandan a la caja a quien sólo trae cortesía', () => { assert.doesNotMatch(falta({ fichas: 9000, rg: 9000, pesos: 0 }, 500), /caja/); assert.match(falta({ fichas: 9000, rg: 0, pesos: 0 }, 500), /caja/); });
test('si otro toma la partida, siguen atadas las mismas', () => { const [p, j] = nuevo(); p.accion('a', { a: 'sienta', m: 'r', i: 0 }); p.accion('a', { a: 'apuesta', m: 'r', z: 'rojo', v: 1000 }); const q = Partida.hereda(structuredClone(p.gente()), {}, p.t); assert.deepEqual([q.J.a.fichas, q.J.a.rg], [REG.inicio, j.rg]); });
