// El ritmo del juego: cuánto tarda en crecer alguien que juega una hora diaria sin apostar. Si alguien mueve un precio, esto avisa.
import test from 'node:test'; import assert from 'node:assert/strict'; import { NEG, NIVEL, PARTE, gana, costo, porMin } from '../src/negocios.js'; import { oficio } from '../src/dinero.js'; import { REG } from '../src/sim.js'; import { AUTOS, ORDEN } from '../src/garaje.js';
/** h: horas al día. 25 turnos por hora, casi perfectos, repartidos en ocho oficios; siempre compra lo que antes se paga */
export function vive(h = 1, tope = 1500) {
  const neg = { elote: 1 }, r = { neg: {}, din: {} }; let d = 0, din = REG.inicio, t = 0, junto = din;
  for (d = 1; d <= tope; d++) {
    const dia = porMin({ neg }) * 1440; din += dia; junto += dia;
    for (let q = 0; q < 25 * h; q++) { t++; const g = 700 * (1 + .1 * (oficio(t / 8) - 1) + .35) + porMin({ neg }) * PARTE; din += g; junto += g;
      for (;;) { let b = null, m = 0; for (const k in NEG) { const n = neg[k] || 0, c = costo(k, n); if (c === null) continue; const v = (gana(k, n + 1) - (n ? gana(k, n) : 0)) / c; if (v > m) { m = v; b = [k, c]; } } if (!b || b[1] > din) break; din -= b[1]; neg[b[0]] = (neg[b[0]] || 0) + 1; r.neg[Object.keys(neg).length] ??= d; } }
    for (const x of [1e6, 1e8, 1e9]) if (junto >= x) r.din[x] ??= d; if (Object.keys(NEG).every(k => neg[k] === NIVEL)) { r.fin = d; break; }
  } return r;
}
test('un tycoon dura meses, no días', () => { const r = vive(1); console.log('# ritmo', JSON.stringify(r)); assert.ok(r.neg[3] <= 2, 'el tercer negocio llega pronto, para enganchar'); assert.ok(r.neg[10] >= 12 && r.neg[10] <= 21, 'tener los diez toma unas dos semanas'); assert.ok(r.din[1e8] >= 21, 'cien millones, más de tres semanas'); assert.ok(r.fin >= 75 && r.fin <= 120, 'todo al máximo, unos tres meses'); });
test('jugar el triple no lo termina en días', () => { const r = vive(3); assert.ok(r.neg[10] >= 5); assert.ok(r.fin >= 60); });
test('el primer carro sale de unos días de trabajo y el más caro es para el final', () => { assert.ok(AUTOS.vocho.v >= 15000 && AUTOS.vocho.v <= 40000); const m = Object.fromEntries(Object.keys(NEG).map(k => [k, NIVEL])); assert.ok(AUTOS[ORDEN.at(-1)].v > porMin({ neg: m }) * 1440); });
