// Las propinas nunca bajan a medio turno, y ningún trabajo guarda un tope viejo
import './sin.mjs'; import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
test('ningún trabajo recorta las propinas con un tope propio', () => { for (const f of ['nieve', 'banda', 'pesca', 'taxi', 'trabajos', 'taqueria', 'luz', 'pits']) { const s = fs.readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /this\.pts\s*(\+=|=\s*Math\.min)/, f); } });
import { propinas, PROPINA } from '../src/negocios.js'; import { Partida } from '../src/sim.js';
const cobra = (q, ex) => { const p = new Partida(), L = []; p.entra('a', 'Ana'); p.avisa = e => L.push(e); const j = p.J.a; j.ha = 50; p.accion('a', { a: 'trabaja', tr: 'luz' }); p.t += 1e6; p.accion('a', { a: 'paga', q, ex }); return L.find(e => e.e === 'sueldo'); };
test('las propinas nunca pasan de la cuarta parte del turno, ni aunque alguien pida de más', () => { for (const q of [0, .2, .5, 1]) for (const ex of [0, 30, 90, 600, 1e9]) { const e = cobra(q, ex); assert.ok(e.ex <= (e.base - e.ex) / 4, `${q} ${ex}: ${e.ex} de ${e.base}`); } });
test('se paga justo lo que se vio, en cualquier turno', () => { for (const meta of [68, 95, 130, 170]) for (let pts = 0; pts <= 700; pts += 7) assert.equal(cobra(Math.min(1, pts / meta), propinas(pts)).ex, propinas(pts), `${pts} de ${meta}`); assert.equal(propinas(1e6), PROPINA); });
test('un turno perfecto paga más del doble que uno en blanco', () => { assert.equal(cobra(0, 0).base, 145); assert.equal(cobra(1, 0).base, 305); });
