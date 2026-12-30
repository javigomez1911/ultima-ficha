// Otras formas de ganar dinero: regalo del día, encargos, monedas de plata y la Bolsa del Puerto.
// Nada de esto toca las cartas, la ruleta ni los dados.
import { NEG, NIVEL, porMin, sucs } from './negocios.js';
const DIA = 864e5, MIN = 6e4, TR = { tacos: 'la taquería', autos: 'el autolavado', cajas: 'la paquetería', taxi: 'el taxi', luz: 'la eléctrica', nieve: 'la nevería', pits: 'el taller de carros', pesca: 'la pesca' };
/** Lo que paga el regalo del día 1 al 7 seguido. Después se queda en el último */
export const REGALO = [300, 450, 600, 800, 1000, 1300, 2000];
/** El cofre de las tres metas del día, según los días seguidos que lleva abriéndolo */
export const COFRE = [900, 1200, 1600, 2100, 2700, 3400, 4500];
/** Monedas por día, lo que vale cada una y el premio por juntarlas todas */
export const MONEDAS = 10, PLATA = 40, TODAS = 600;
/** Acciones que caben por negocio con una sucursal, y comisión de cada compra o venta */
export const TOPE = 100, COMI = .01;
/** Con cada sucursal del negocio caben cien acciones más */
export const cabe = (j, k) => TOPE * Math.max(1, sucs(j?.neg?.[k] || 0));
/** Los premios fijos crecen con lo que ganan tus negocios. Para quien empieza valen lo escrito */
export const premio = (j, v) => Math.round(v * Math.max(1, porMin(j) / 100));
/* ---------- oficio ---------- */
/** Buenos turnos que pide cada nivel de oficio, del 1 al 10 */
export const OFICIO = [0, 2, 6, 12, 21, 34, 52, 78, 110, 150];
export const oficio = e => { let n = 1; while (n < OFICIO.length && (e || 0) >= OFICIO[n]) n++; return n; };
/* ---------- metas ---------- */
const mayor = o => Math.max(0, ...Object.values(o || {})), cuantos = (o, m) => Object.values(o || {}).filter(x => x >= m).length;
/** Metas de una sola vez. v(j): el avance, sacado de lo que la cuenta ya guarda. El orden nunca cambia: la posición es su seña en la base */
export const METAS = [
  { t: 'Termina 5 turnos de trabajo', n: 5, v: j => j.turnos, p: 800 }, { t: 'Termina 50 turnos de trabajo', n: 50, v: j => j.turnos, p: 4000 },
  { t: 'Llega a oficio 5 en un trabajo', n: 5, v: j => oficio(mayor(j.exp)), p: 3000 }, { t: 'Llega a oficio 10 en un trabajo', n: 10, v: j => oficio(mayor(j.exp)), p: 12000 },
  { t: 'Trabaja bien en los ocho oficios', n: 8, v: j => cuantos(j.exp, 1), p: 3000 },
  { t: 'Ten 3 negocios', n: 3, v: j => cuantos(j.neg, 1), p: 1500 }, { t: 'Ten los 11 negocios', n: 11, v: j => cuantos(j.neg, 1), p: 10000 },
  { t: 'Abre tu segunda sucursal', n: 11, v: j => mayor(j.neg), p: 6000, u: 'nivel' }, { t: 'Ten 5 negocios con 2 sucursales', n: 5, v: j => cuantos(j.neg, 11), p: 10000 }, { t: 'Lleva un negocio al nivel 50', n: NIVEL, v: j => mayor(j.neg), p: 20000, u: 'nivel' }, { t: 'Lleva los 11 negocios al nivel 50', n: 11, v: j => cuantos(j.neg, NIVEL), p: 60000 },
  { t: 'Junta 50,000 fichas', n: 5e4, v: j => j.max, p: 1500 }, { t: 'Junta 1 millón de fichas', n: 1e6, v: j => j.max, p: 8000 }, { t: 'Junta 1,000 millones de fichas', n: 1e9, v: j => j.max, p: 20000 },
  { t: 'Juega 50 manos en el casino', n: 50, v: j => j.dx?.j, p: 2000 }, { t: 'Juega 500 manos en el casino', n: 500, v: j => j.dx?.j, p: 12000 },
  { t: 'Recoge el regalo 7 días seguidos', n: 7, v: j => j.dx?.s, p: 5000 }, { t: 'Ten acciones de 5 negocios', n: 5, v: j => Object.keys(j.dx?.b || {}).length, p: 2500 } ];
export const vaMeta = (j, i) => Math.min(METAS[i].n, Math.floor(METAS[i].v(j) || 0));
/** El bit de una meta. Con división y no con bits porque puede haber más de 31 */
export const yaMeta = (j, i) => Math.floor((j?.dx?.l || 0) / 2 ** i) % 2 === 1;
export const metasListas = j => METAS.filter((m, i) => !yaMeta(j, i) && vaMeta(j, i) >= m.n).length;
/** El día cambia a medianoche del centro de México, igual para todos */
export const dia = t => Math.floor((t - 6 * 36e5) / DIA);
const azar = (...n) => { let h = 2166136261; for (const x of n) { h = Math.imul(h ^ (x | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; } return (h >>> 0) / 4294967296; };
const baraja = (l, ...s) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(azar(...s, i) * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
/* ---------- encargos ---------- */
const CAS = [{ k: 'mano', n: 10, t: 'Juega 10 manos en el casino', p: 500 }, { k: 'mano', q: 'p', n: 5, t: 'Juega 5 manos de póker', p: 500 }, { k: 'mano', q: 't', n: 6, t: 'Juega 6 manos de Dragón Tigre', p: 500 }, { k: 'mano', q: 'd', n: 6, t: 'Apuesta en 6 tiros de Dados', p: 500 }, { k: 'mano', q: 'b', n: 6, t: 'Juega 6 manos de blackjack', p: 500 }, { k: 'mano', q: 'r', n: 6, t: 'Apuesta en 6 giros de ruleta', p: 500 }, { k: 'mano', q: 'c', n: 6, t: 'Juega 6 manos de baccarat', p: 500 }];
const OTR = [{ k: 'cobra', n: 300, t: 'Cobra $300 de tus negocios', p: 400 }, { k: 'plata', n: 4, t: 'Encuentra 4 monedas de plata', p: 400 }, { k: 'turno', n: 2, t: 'Termina 2 buenos turnos', p: 700 }, { k: 'propina', n: 2, t: 'Da 2 buenas propinas al mesero', p: 400 }];
/** Los tres encargos del día d: uno de trabajo, uno del casino y uno del pueblo */
export const encargos = d => { const t = Object.keys(TR)[Math.floor(azar(d, 11) * 8)]; return [{ k: 'turno', q: t, n: 1, t: `Haz un buen turno en ${TR[t]}`, p: 600 }, CAS[Math.floor(azar(d, 12) * CAS.length)], OTR[Math.floor(azar(d, 13) * OTR.length)]]; };
/** Qué lugares de los n posibles tienen moneda el día d */
export const lugaresM = (d, n) => baraja(Array.from({ length: n }, (_, i) => i), d, 14).slice(0, MONEDAS);
/* ---------- bolsa ---------- */
const ruido = (s, x) => { const i = Math.floor(x), u = x - i, f = u * u * (3 - 2 * u), a = azar(s, i), b = azar(s, i + 1); return (a + (b - a) * f) * 2 - 1; }, LK = ['elote', 'nieve', 'tacos', 'autos', 'cajas', 'taxi', 'luz', 'pits', 'pesca', 'hotel', 'dogos']; /* el lugar en esta lista fija cómo se mueve cada acción: lo nuevo va al final */
/** Precio de una acción a la hora t. Cambia cada minuto y es el mismo en todos los pueblos */
/** Lo que vale en promedio cada acción. Va aparte de lo que cuesta abrir el negocio: si éste sube, la Bolsa no se mueve */
const ACC = { elote: 12, dogos: 38, nieve: 80, tacos: 220, autos: 550, cajas: 1300, taxi: 2800, luz: 6000, pits: 13000, pesca: 27000, hotel: 60000 };
export function precio(k, t) { const m = Math.floor(t / MIN), s = 100 + LK.indexOf(k) * 10, b = ACC[k]; return Math.max(1, Math.round(b * Math.exp(.2 * ruido(s, m / 1700) + .17 * ruido(s + 1, m / 310) + .08 * ruido(s + 2, m / 47) + .035 * ruido(s + 3, m / 7) + .012 * (azar(s + 4, m) * 2 - 1)) * 10) / 10); }
/** Los últimos n precios, uno cada p minutos; el más nuevo al final */
export const serie = (k, t, n = 48, p = 5) => Array.from({ length: n }, (_, i) => precio(k, t - (n - 1 - i) * p * MIN));
export const cuesta = (k, n, t) => Math.ceil(precio(k, t) * n * (1 + COMI)), rinde = (k, n, t) => Math.floor(precio(k, t) * n * (1 - COMI));
/** Lo que darían ahora por todas sus acciones */
export const enBolsa = (j, t) => { let s = 0; for (const k in j?.dx?.b || {}) s += rinde(k, j.dx.b[k][0], t); return s; };
/* ---------- la cuenta de cada quien ---------- */
export const nuevoX = () => ({ r: 0, s: 0, d: 0, k: 0, kd: 0, e: [0, 0, 0], c: 0, m: 0, p: 0, j: 0, l: 0, b: {} });
/** Sólo campos conocidos con números sanos */
export function limpiaX(c, t) {
  const x = c?.dx, n = (v, m) => Number.isFinite(+v) ? Math.floor(Math.min(m, Math.max(0, +v))) : 0, h = dia(t), o = nuevoX(); if (!x || typeof x !== 'object') return { dx: o }; o.r = Math.min(n(x.r, 1e6), h); o.s = n(x.s, 7); o.d = Math.min(n(x.d, 1e6), h); o.k = n(x.k, 7); o.kd = Math.min(n(x.kd, 1e6), h); o.e = [0, 1, 2].map(i => n(x.e?.[i], 1e6)); o.c = n(x.c, 7); o.m = n(x.m, 2 ** MONEDAS - 1); o.p = n(x.p, 99); o.j = n(x.j, 1e9); o.l = n(x.l, 2 ** 40 - 1);
  for (const k in NEG) { const q = n(x.b?.[k]?.[0], cabe(c, k)); if (q) o.b[k] = [q, n(x.b[k][1], 1e15)]; } return { dx: o };
}
/** Empieza el día si ya cambió. Un reloj atrasado se queda en el día que ya llevaba */
export function alDia(j, t) { const x = j.dx ||= nuevoX(), h = dia(t); if (h > x.d) Object.assign(x, { d: h, e: [0, 0, 0], c: 0, m: 0, p: 0 }); return x; }
export const hayRegalo = (j, t) => dia(t) > (j?.dx?.r || 0);
/** Día de la racha que toca hoy, de 1 a 7 */
export const rachaR = (j, t) => { const x = j?.dx || nuevoX(), h = dia(t); return racha(x.s, x.r, h); };
/** Un día seguido sube un escalón. Cada día que se falta baja uno; nunca se va a cero */
const racha = (s, u, h) => !u || !s ? 1 : h <= u ? s : h === u + 1 ? Math.min(7, s + 1) : Math.max(1, s - (h - u - 1));
export const rachaK = (j, t) => { const x = j?.dx || nuevoX(); return racha(x.k, x.kd, dia(t)); };
/** ¿Están las tres metas de hoy? */
export const tresYa = (j, t) => j?.dx?.d === dia(t) && encargos(j.dx.d).every((e, i) => j.dx.e[i] >= e.n);
export const hayCofre = (j, t) => tresYa(j, t) && dia(t) > (j.dx.kd || 0);
/** Anota un avance en los encargos. Regresa los que se acaban de completar */
export function avanza(j, t, k, q, v = 1) { const x = alDia(j, t), l = encargos(x.d), r = []; l.forEach((e, i) => { if (e.k !== k || (e.q && e.q !== q) || x.e[i] >= e.n) return; x.e[i] = Math.min(e.n, x.e[i] + v); if (x.e[i] >= e.n) r.push(e); }); if (r.length || l.some(e => e.k === k)) j.dx = { ...x, e: [...x.e] }; return r; }
/** ¿Hay algo por reclamar? */
export const pend = (j, t) => { if (!j?.dx) return 0; const x = j.dx; return (hayRegalo(j, t) ? 1 : 0) + (hayCofre(j, t) ? 1 : 0) + (x.d === dia(t) ? encargos(x.d).filter((e, i) => x.e[i] >= e.n && !(x.c >> i & 1)).length : 0) + metasListas(j); };
/** Las acciones de una persona sobre su propio dinero. da(v): se lo entrega. Regresa texto si no se pudo */
export const HACE = {
  regalo(j, a, t, da) { const x = alDia(j, t); if (!hayRegalo(j, t)) return 'Ya recogiste el regalo de hoy. Mañana hay otro.'; const s = rachaR(j, t), v = premio(j, REGALO[s - 1]); x.s = s; x.r = dia(t); da(v); return { e: 'regalo', v, n: s }; },
  encargo(j, a, t, da) { const x = alDia(j, t), i = a.i | 0, l = encargos(x.d); if (a.d !== x.d || !l[i] || x.c >> i & 1) return; if (x.e[i] < l[i].n) return 'Ese encargo todavía no está terminado.'; x.c |= 1 << i; const v = premio(j, l[i].p); da(v); return { e: 'encargo', v, x: l[i].t }; },
  cofre(j, a, t, da) { const x = alDia(j, t); if (!tresYa(j, t)) return 'El cofre se abre con los tres encargos de hoy.'; if (!hayCofre(j, t)) return 'Ya abriste el cofre de hoy. Mañana hay otro.'; const s = rachaK(j, t), v = premio(j, COFRE[s - 1]); x.k = s; x.kd = dia(t); da(v); return { e: 'cofre', v, n: s }; },
  meta(j, a, t, da) { const x = alDia(j, t), i = a.i; if (!Number.isInteger(i) || !METAS[i] || yaMeta(j, i)) return; if (vaMeta(j, i) < METAS[i].n) return 'Esa meta todavía no está cumplida.'; x.l = (x.l || 0) + 2 ** i; const v = premio(j, METAS[i].p); da(v); return { e: 'meta', v, x: METAS[i].t }; },
  moneda(j, a, t, da) { const x = alDia(j, t), i = a.i; if (a.d !== x.d || !Number.isInteger(i) || i < 0 || i >= MONEDAS || x.m >> i & 1 || j.lugar !== 'pueblo') return; x.m |= 1 << i; let n = 0; for (let k = 0; k < MONEDAS; k++) n += x.m >> k & 1; const v = premio(j, PLATA + (n === MONEDAS ? TODAS : 0)); da(v); return { e: 'plata', v, n }; },
  compraA(j, a, t) { const x = alDia(j, t), k = a.k, n = Math.floor(+a.n); if (!Object.hasOwn(NEG, k) || !(n >= 1)) return; const h = x.b[k]?.[0] || 0; const cb = cabe(j, k); if (h + n > cb) return `Te caben ${cb.toLocaleString('es-MX')} acciones de este negocio. Ya tienes ${h.toLocaleString('es-MX')}.`; const v = cuesta(k, n, t); if (a.v && v > a.v * 1.03) return 'El precio acaba de cambiar. Revísalo y vuelve a intentar.'; if (j.fichas + j.pesos < v) return `Te faltan $${Math.ceil(v - j.fichas - j.pesos).toLocaleString('es-MX')}.`; const p = Math.min(j.pesos, v); j.pesos -= p; j.fichas -= v - p; x.b = { ...x.b, [k]: [h + n, (x.b[k]?.[1] || 0) + v] }; return { e: 'bolsa', k, n, v: -v }; },
  vendeA(j, a, t, da) { const x = alDia(j, t), k = a.k, h = Object.hasOwn(x.b, k) && x.b[k], n = Math.floor(+a.n); if (!h || !(n >= 1) || n > h[0]) return; const v = rinde(k, n, t), c = Math.round(h[1] * n / h[0]); if (a.v && v < a.v * .97) return 'El precio acaba de cambiar. Revísalo y vuelve a intentar.'; x.b = { ...x.b }; if (n === h[0]) delete x.b[k]; else x.b[k] = [h[0] - n, h[1] - c]; da(v); return { e: 'bolsa', k, n, v, g: v - c }; }
};
