// Reputación en el pueblo: diez rangos. Se gana trabajando, cumpliendo objetivos y tratando bien a la gente. Abre negocios, carros y prendas; nunca toca las probabilidades de una mesa.
import { AUTOS } from './garaje.js'; import { MODA } from './moda.js'; import { NEG, pideS } from './negocios.js';
/** Puntos que pide cada rango */
export const RANGOS = [['Recién llegado', 0], ['Cara conocida', 30], ['Vecino', 150], ['Gente de confianza', 400], ['Comerciante', 750], ['Bien relacionado', 1200], ['Respetado', 1700], ['Pilar del puerto', 2300], ['Distinguido', 3000], ['Leyenda del Mirador', 3800]].map(([t, n]) => ({ t, n }));
/** Lo que suma cada cosa. Un turno flojo suma menos; uno perfecto, diez */
export const PUNTOS = { turno: 10, encargo: 6, cofre: 10, propina: 3 }, PROPINAS = 5;
export const MAXF = 1e6;
export const rango = f => { let r = 1; while (r < RANGOS.length && (f || 0) >= RANGOS[r].n) r++; return r; };
/** Rango que pide cada negocio */
export const PIDE = { elote: 1, dogos: 2, nieve: 2, tacos: 3, autos: 4, pizza: 5, cajas: 5, gas: 6, taxi: 6, luz: 7, posada: 8, pits: 8, pesca: 9, obra: 9, hotel: 10 };
const grada = (v, l) => { let r = 1; for (const [p, q] of l) if (v >= p) r = q; return r; };
export const pideAuto = v => grada(v, [[9e4, 3], [5.5e5, 5], [3e6, 7], [2.1e7, 9]]), pideRopa = v => grada(v, [[6.5e3, 2], [3.2e4, 4], [1.3e5, 6], [6.5e5, 8]]);
/** El rango que falta para subir el negocio k del nivel n, o 0 si ya se puede */
export const faltaR = (k, n, f) => { const p = n ? pideS(n) : PIDE[k]; return rango(f) < p ? p : 0; };
/** Quien ya tenía avance antes de que existiera la reputación empieza donde le toca: nadie pierde lo que abrió */
export const deAntes = j => { let r = 1; for (const k in j?.neg || {}) if (PIDE[k]) r = Math.max(r, PIDE[k]); let s = 0; for (const k in j?.exp || {}) s += +j.exp[k] || 0; return Math.min(MAXF, Math.max(RANGOS[r - 1].n, Math.round(s * PUNTOS.turno))); };
export const limpiaF = c => { const n = +c?.fa; return { fa: c?.fa !== undefined && Number.isFinite(n) ? Math.floor(Math.min(MAXF, Math.max(0, n))) : deAntes(c) }; };
/** Lo que abre un rango, en palabras cortas */
const abreA = r => { const l = []; for (const k in PIDE) if (PIDE[k] === r) l.push(NEG[k].nom); if (Object.values(AUTOS).some(a => pideAuto(a.v) === r)) l.push({ 3: 'carros de más de $90,000', 5: 'carros de lujo', 7: 'superdeportivos', 9: 'los carros más caros' }[r]); if (Object.values(MODA).some(m => pideRopa(m.v) === r)) l.push({ 2: 'ropa de marca', 4: 'ropa fina', 6: 'ropa de lujo', 8: 'las prendas más caras' }[r]); return l.filter(Boolean); };
export const ABRE = RANGOS.map((_, i) => abreA(i + 1));
/** { r, t, de, a, va, falta, sig }: dónde va y qué sigue. En el último rango, sig es nulo */
export function estado(f) { f ||= 0; const r = rango(f), s = RANGOS[r], de = RANGOS[r - 1].n; return { r, t: RANGOS[r - 1].t, va: s ? (f - de) / (s.n - de) : 1, falta: s ? s.n - f : 0, sig: s ? s.t : null, abre: s ? ABRE[r] : [] }; }
export const niega = r => `Se abre en el rango ${r}: ${RANGOS[r - 1].t}. Sube tu reputación trabajando y con los objetivos del día.`;
