import './sin.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../src/caminos.js';
const H = s => s.split('');
test('cuentas: ganadores, parejas y naturales', () => { const c = C.cuentas([C.anota('j', true, false, 9), C.anota('b', true, true, 0), 'e', C.anota('b', false, false, 8)]); assert.deepEqual(c, { n: 4, j: 1, b: 2, e: 1, pj: 2, pb: 1, nat: 2 }); });
test('camino grande: una columna por racha y el empate no abre columna', () => { const r = C.rachas(H('jjebbbej')); assert.deepEqual(r.map(c => c[0].g + c.length), ['j2', 'b3', 'j1']); assert.equal(r[0][1].e, 1); assert.equal(r[1][2].e, 1); assert.equal(C.rachas(H('eej'))[0][0].e, 2); });
test('cola del dragón: la séptima dobla a la derecha y la siguiente racha no la pisa', () => { const a = C.acomoda(C.rachas(H('bbbbbbbbjjjjjj'))); assert.deepEqual(a.slice(5, 8).map(q => q.slice(0, 2)), [[0, 5], [1, 5], [2, 5]]); assert.deepEqual(a.slice(8).map(q => q.slice(0, 2)), [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4]]); assert.equal(new Set(a.map(q => q[0] + ',' + q[1])).size, a.length); });
test('ojo grande: empieza en la segunda fila de la segunda columna y compara profundidades', () => {
  assert.deepEqual(C.derivado(C.rachas(H('jjb')), 1).flat(), []); // aún no hay datos
  assert.deepEqual(C.derivado(C.rachas(H('jjbb')), 1).flat(), ['r']); // las dos casillas de la izquierda están llenas
  assert.deepEqual(C.derivado(C.rachas(H('jjbbb')), 1).flat(), ['r', 'a']); // llena y vacía: cambió
  assert.deepEqual(C.derivado(C.rachas(H('jjbbbb')), 1).flat(), ['r', 'a', 'r']); // vacía y vacía
  assert.deepEqual(C.derivado(C.rachas(H('jjbbj')), 1).flat(), ['r', 'r']); // columnas iguales
  assert.deepEqual(C.derivado(C.rachas(H('jjbbbj')), 1).flat(), ['r', 'a', 'a']); }); // columnas distintas
test('chico y cucaracha comparan con dos y tres columnas atrás', () => { const s = H('jbjbj'); assert.deepEqual(C.derivado(C.rachas(s), 2).flat(), ['r', 'r']); assert.deepEqual(C.derivado(C.rachas(s), 3).flat(), ['r']); assert.deepEqual(C.derivado(C.rachas(H('jjbjb')), 2).flat(), ['a']); });
test('lo que marcaría la siguiente mano coincide con lo que se marca cuando sale', () => { let h = []; for (let i = 0; i < 400; i++) { const g = 'jbe'[Math.floor(Math.random() * 3)]; if (g !== 'e') { const p = C.pregunta(h, g), an = [1, 2, 3].map(k => C.derivado(C.rachas(h), k).flat().length); h = [...h, g]; [1, 2, 3].forEach((k, j) => { const d = C.derivado(C.rachas(h), k).flat(); assert.equal(p[j], d.length > an[j] ? d.at(-1) : null); }); } else h = [...h, g]; } });
