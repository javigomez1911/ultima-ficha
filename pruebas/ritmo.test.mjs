// El ritmo del juego: cuánto tarda en crecer alguien que juega un rato diario sin apostar. Si alguien mueve un precio, esto avisa.
import test from 'node:test'; import assert from 'node:assert/strict'; import { NEG, NIVEL, PARTE, POCO, GIRO, gana, costo, porMin } from '../src/negocios.js'; import { oficio, REGALO, COFRE, premio } from '../src/dinero.js'; import { REG } from '../src/sim.js'; import { AUTOS, ORDEN } from '../src/garaje.js'; import { rango, PIDE, PUNTOS } from '../src/fama.js'; import { nomina, apunta } from '../src/nomina.js';
const TR = ['tacos', 'autos', 'cajas', 'taxi', 'luz', 'nieve', 'pits', 'pesca'], POR_H = 25;
/** h: horas al día, 25 turnos por hora casi perfectos, primero en lo suyo para tener clientela; cumple los encargos y compra lo que antes se paga */
export function vive(h = .75, tope = 2500) {
  const neg = { elote: 1 }, r = { neg: { 1: 0 }, hora: {}, din: {}, rango: {} }; const yo = { ha: 85, racha: 5, exp: {}, ul: [] }; let din = REG.inicio, t = 0, fa = 0, junto = din, hj = 0; const mas = v => { din += v; junto += v; };
  const compra = d => { for (;;) { let b = null, m = 0; for (const k in NEG) { const n = neg[k] || 0, c = costo(k, n); if (c === null || (!n && rango(fa) < PIDE[k])) continue; const v = (gana(k, n + 1) - (n ? gana(k, n) : 0)) / c; if (v > m) { m = v; b = [k, c]; } } if (!b || b[1] > din) break; din -= b[1]; if (!neg[b[0]]) { const q = Object.keys(neg).length + 1; r.neg[q] = d; r.hora[q] = +hj.toFixed(2); } neg[b[0]] = (neg[b[0]] || 0) + 1; } };
  for (let d = 1; d <= tope; d++) {
    const n = Math.round(POR_H * h), con = new Set(TR.slice(0, n)); let dia = 0; for (const k in neg) dia += gana(k, neg[k]) * 1440 * (h && con.has(GIRO[k]) ? (1 + POCO) / 2 : POCO); mas(dia); compra(d);
    for (let q = 0; q < n; q++) { t++; hj += 1 / POR_H; const tr = TR[q % 8], mio = Object.keys(neg).includes(tr); const z = nomina(yo, tr, .97, 60); yo.ul = apunta(yo, tr); yo.exp[tr] = (yo.exp[tr] || 0) + 1; mas(z.s + z.ex + z.racha + z.ofi + z.bien + z.rot + (mio ? porMin({ neg }) * PARTE : 0)); fa += PUNTOS.turno; compra(d); }
    if (h) { mas(premio({ neg }, REGALO[Math.min(6, d - 1)] + COFRE[Math.min(6, d - 1)] + 1500)); fa += PUNTOS.encargo * 3 + PUNTOS.cofre; compra(d); } r.rango[rango(fa)] ??= d;
    for (const x of [1e6, 1e8, 1e9]) if (junto >= x) r.din[x] ??= d; if (Object.keys(NEG).every(k => neg[k] === NIVEL)) { r.fin = d; break; }
  } r.tienes = Object.keys(neg).length; return r;
}
test('cuarenta y cinco minutos al día', () => { const r = vive(); console.log('# ritmo', JSON.stringify(r)); assert.ok(r.hora[2] <= 1, 'el segundo negocio cae en la primera hora'); assert.ok(r.neg[6] >= 7 && r.neg[6] <= 14, 'el sexto, entre una y dos semanas'); assert.ok(r.neg[11] >= 35 && r.neg[11] <= 56, 'los once, de cinco a ocho semanas'); assert.ok(r.fin >= 180 && r.fin <= 365, 'todo al máximo, de seis a doce meses'); });
test('sentarse a esperar no es el camino', () => { const a = vive(), b = vive(0, 150); assert.ok(b.tienes === 1, 'sin reputación no se abre nada'); assert.ok((b.din[1e8] || 1e9) > a.din[1e8] * 3); });
test('jugar el triple no lo termina en días', () => { const r = vive(2.25); console.log('# triple', JSON.stringify(r)); assert.ok(r.neg[11] >= 20); assert.ok(r.fin >= 150); });
test('el primer carro sale de unos días de trabajo y el más caro es para el final', () => { assert.ok(AUTOS.vocho.v >= 15000 && AUTOS.vocho.v <= 40000); const m = Object.fromEntries(Object.keys(NEG).map(k => [k, NIVEL])); assert.ok(AUTOS[ORDEN.at(-1)].v > porMin({ neg: m }) * 1440); });
