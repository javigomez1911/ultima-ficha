// Otras formas de ganar dinero: regalo del día, objetivos, monedas de plata y la Bolsa del Puerto.
// Nada de esto toca las cartas, la ruleta ni los dados.
import { paga } from './pago.js';
import { NEG, NIVEL, porMin, sucs } from './negocios.js'; import { rango } from './fama.js'; import * as RL from './reloj.js';
const DIA = 864e5, MIN = 6e4, TR = { tacos: 'la taquería', autos: 'el autolavado', cajas: 'la paquetería', taxi: 'el taxi', luz: 'la eléctrica', nieve: 'la nevería', pits: 'el taller de carros', pesca: 'la pesca', pizza: 'la pizzería', gas: 'la gasolinera', obra: 'la obra' };
/** Lo que paga el regalo del día 1 al 7 seguido. Después se queda en el último */
export const REGALO = [300, 400, 500, 700, 900, 1200, 1800];
/** Los tres cofres de cada día del pueblo: cuántos objetivos pide cada uno y lo que trae */
export const COFRE = [[3, 300], [6, 600], [9, 1200]];
/** Monedas por día, lo que vale cada una y el premio por juntarlas todas */
export const MONEDAS = 10, PLATA = 25, TODAS = 300;
/** Acciones que caben por negocio con una sucursal, y comisión de cada compra o venta */
export const TOPE = 100, COMI = .01;
/** Con cada sucursal del negocio caben cien acciones más */
export const cabe = (j, k) => TOPE * Math.max(1, sucs(j?.neg?.[k] || 0));
/** Los premios fijos crecen con lo que ganan tus negocios. Para quien empieza valen lo escrito */
export const premio = (j, v) => Math.round(v * Math.max(1, porMin(j) / 160));
/* ---------- oficio ---------- */
/** Buenos turnos que pide cada nivel de oficio, del 1 al 10 */
export const OFICIO = [0, 4, 10, 20, 34, 52, 76, 106, 144, 190];
export const oficio = e => { let n = 1; while (n < OFICIO.length && (e || 0) >= OFICIO[n]) n++; return n; };
/* ---------- metas ---------- */
const mayor = o => Math.max(0, ...Object.values(o || {})), cuantos = (o, m) => Object.values(o || {}).filter(x => x >= m).length, suma = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
/** Metas de una sola vez. v(j): el avance, sacado de lo que la cuenta ya guarda. El orden nunca cambia: la posición es su seña en la base */
export const METAS = [
  { t: 'Termina 5 turnos de trabajo', n: 5, v: j => j.turnos, p: 400 }, { t: 'Termina 50 turnos de trabajo', n: 50, v: j => j.turnos, p: 2000 },
  { t: 'Llega a oficio 5 en un trabajo', n: 5, v: j => oficio(mayor(j.exp)), p: 1500 }, { t: 'Llega a oficio 10 en un trabajo', n: 10, v: j => oficio(mayor(j.exp)), p: 6000 },
  { t: 'Trabaja bien en ocho oficios', n: 8, v: j => cuantos(j.exp, 1), p: 1500 },
  { t: 'Ten 3 negocios', n: 3, v: j => cuantos(j.neg, 1), p: 800 }, { t: 'Ten 11 negocios', n: 11, v: j => cuantos(j.neg, 1), p: 5000 },
  { t: 'Abre tu segunda sucursal', n: 11, v: j => mayor(j.neg), p: 3000, u: 'nivel' }, { t: 'Ten 5 negocios con 2 sucursales', n: 5, v: j => cuantos(j.neg, 11), p: 5000 }, { t: 'Lleva un negocio al nivel 50', n: NIVEL, v: j => mayor(j.neg), p: 10000, u: 'nivel' }, { t: 'Lleva 11 negocios al nivel 50', n: 11, v: j => cuantos(j.neg, NIVEL), p: 30000 },
  { t: 'Junta 50,000 fichas', n: 5e4, v: j => j.max, p: 800 }, { t: 'Junta 1 millón de fichas', n: 1e6, v: j => j.max, p: 4000 }, { t: 'Junta 1,000 millones de fichas', n: 1e9, v: j => j.max, p: 10000 },
  { t: 'Juega 50 manos en el casino', n: 50, v: j => j.dx?.j, p: 1000 }, { t: 'Juega 500 manos en el casino', n: 500, v: j => j.dx?.j, p: 6000 },
  { t: 'Recoge el regalo 7 días seguidos', n: 7, v: j => j.dx?.s, p: 2500 }, { t: 'Ten acciones de 5 negocios', n: 5, v: j => Object.keys(j.dx?.b || {}).length, p: 1200 },
  { t: 'Termina 200 turnos de trabajo', n: 200, v: j => j.turnos, p: 6000 }, { t: 'Llega a oficio 5 en cuatro trabajos', n: 4, v: j => cuantos(j.exp, OFICIO[4]), p: 5000 },
  { t: 'Junta 100 niveles entre tus negocios', n: 100, v: j => suma(j.neg), p: 6000 }, { t: 'Junta 300 niveles entre tus negocios', n: 300, v: j => suma(j.neg), p: 15000 },
  { t: 'Juega 2,000 manos en el casino', n: 2000, v: j => j.dx?.j, p: 15000 }, { t: 'Llega al rango 5 de reputación', n: 5, v: j => rango(j.fa), p: 3000, u: 'nivel' }, { t: 'Llega al rango 10 de reputación', n: 10, v: j => rango(j.fa), p: 20000, u: 'nivel' },
  { t: 'Compra tu primer carro', n: 1, v: j => Object.keys(j.au?.c || {}).length, p: 2000 }, { t: 'Ten 5 carros en tu garage', n: 5, v: j => Object.keys(j.au?.c || {}).length, p: 10000 }, { t: 'Compra tu primera casa', n: 1, v: j => Object.keys(j.ho?.c || {}).length, p: 5000 },
  { t: 'Gana 10 arrancones', n: 10, v: j => j.ar?.g, p: 3000 }, { t: 'Gánales a los ocho de La Lista', n: 8, v: j => j.ar?.n, p: 15000 },
  { t: 'Trabaja bien en los once oficios', n: 11, v: j => cuantos(j.exp, 1), p: 3000 }, { t: 'Ten los 15 negocios', n: 15, v: j => cuantos(j.neg, 1), p: 12000 }, { t: 'Guarda $100,000 en tu baúl', n: 1e5, v: j => j.ho?.b, p: 4000 } ];
export const vaMeta = (j, i) => Math.min(METAS[i].n, Math.floor(METAS[i].v(j) || 0));
/** El bit de una meta. Con división y no con bits porque puede haber más de 31 */
export const yaMeta = (j, i) => Math.floor((j?.dx?.l || 0) / 2 ** i) % 2 === 1;
export const metasListas = j => METAS.filter((m, i) => !yaMeta(j, i) && vaMeta(j, i) >= m.n).length;
/** El día de calendario, para el regalo y el límite de turnos: cambia a medianoche del centro de México, igual para todos */
export const dia = t => Math.floor((t - 6 * 36e5) / DIA);
const azar = (...n) => { let h = 2166136261; for (const x of n) { h = Math.imul(h ^ (x | 0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; } return (h >>> 0) / 4294967296; };
const baraja = (l, ...s) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(azar(...s, i) * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
/* ---------- objetivos del día ---------- */
/** El día del pueblo cambia al amanecer: cada 72 minutos, o antes si todos se van a dormir. s: segundos del reloj del pueblo */
export const diaP = s => Math.floor((s - RL.ABRIR * RL.HORA) / RL.DIA);
/** Objetivos por día: tres de trabajo, dos del casino y cuatro del pueblo */
export const NOBJ = 9;
const TRA = [{ k: 'turno', n: 3, t: 'Termina 3 buenos turnos', p: 350 }, { k: 'turno', n: 5, t: 'Termina 5 buenos turnos', p: 600 }, { k: 'fino', n: 1, t: 'Haz un turno casi perfecto', p: 300 }, { k: 'fino', n: 3, t: 'Haz 3 turnos casi perfectos', p: 600 }, { k: 'gana', n: 1500, t: 'Gana $1,500 trabajando', p: 350 }, { k: 'gana', n: 3000, t: 'Gana $3,000 trabajando', p: 600 }];
const mano = (q, n, t) => ({ k: 'mano', q, n, t, p: 250 }), CAS = [{ k: 'mano', n: 10, t: 'Juega 10 manos en el casino', p: 250 }, { k: 'mano', n: 20, t: 'Juega 20 manos en el casino', p: 450 }, { k: 'gano', n: 3, t: 'Gana 3 manos en el casino', p: 300 }, { k: 'gano', n: 6, t: 'Gana 6 manos en el casino', p: 500 }, mano('p', 5, 'Juega 5 manos de póker'), mano('h', 5, "Juega 5 manos de Texas Hold'em"), mano('t', 6, 'Juega 6 manos de Dragón Tigre'), mano('d', 6, 'Apuesta en 6 tiros de Dados'), mano('b', 6, 'Juega 6 manos de blackjack'), mano('r', 6, 'Apuesta en 6 giros de ruleta'), mano('c', 6, 'Juega 6 manos de baccarat'), mano('z', 5, 'Apuesta en 5 giros de Crazy Time')];
/** Los del pueblo, juntos por tema: cada día salen cuatro temas distintos */
const PUE = [[{ k: 'cobra', n: 300, t: 'Cobra $300 de tus negocios', p: 200 }, { k: 'cobra', n: 1000, t: 'Cobra $1,000 de tus negocios', p: 350 }], [{ k: 'plata', n: 4, t: 'Encuentra 4 monedas de plata', p: 200 }, { k: 'plata', n: 8, t: 'Encuentra 8 monedas de plata', p: 400 }], [{ k: 'propina', n: 2, t: 'Da 2 buenas propinas al mesero', p: 200 }], [{ k: 'come', n: 1, t: 'Come algo rico', p: 150 }, { k: 'come', n: 2, t: 'Come dos veces', p: 200 }], [{ k: 'mejora', n: 1, t: 'Mejora un negocio o tu casa', p: 250 }], [{ k: 'corre', n: 1, t: 'Termina una carrera en La Recta', p: 250 }, { k: 'corre', n: 3, t: 'Termina 3 carreras en La Recta', p: 450 }], [{ k: 'bolsa', n: 1, t: 'Compra o vende acciones en la Bolsa', p: 150 }], [{ k: 'perro', n: 1, t: 'Acaricia al perro del pueblo', p: 150 }], [{ k: 'pan', n: 1, t: 'Dales pan a las gaviotas del malecón', p: 150 }], [{ k: 'rocola', n: 1, t: 'Pon una canción en la rocola del casino', p: 150 }]];
let ene = [-1, []];
/** Los objetivos del día d del pueblo. Son los mismos para todos los que van en ese día */
export function encargos(d) {
  if (ene[0] === d) return ene[1]; const T = baraja(Object.keys(TR), d, 11), uno = (l, ...s) => l[Math.floor(azar(d, ...s) * l.length)], cas = baraja(CAS, d, 12), c2 = cas.find(x => x !== cas[0] && (x.k !== cas[0].k || x.q || cas[0].q));
  ene = [d, [...T.slice(0, 2).map(q => ({ k: 'turno', q, n: 1, t: `Haz un buen turno en ${TR[q]}`, p: 300 })), uno(TRA, 15), cas[0], c2, ...baraja(PUE, d, 13).slice(0, 4).map((l, i) => uno(l, 16, i))]]; return ene[1];
}
/** Qué lugares de los n posibles tienen moneda el día d */
export const lugaresM = (d, n) => baraja(Array.from({ length: n }, (_, i) => i), d, 14).slice(0, MONEDAS);
/* ---------- bolsa ---------- */
const ruido = (s, x) => { const i = Math.floor(x), u = x - i, f = u * u * (3 - 2 * u), a = azar(s, i), b = azar(s, i + 1); return (a + (b - a) * f) * 2 - 1; }, LK = ['elote', 'nieve', 'tacos', 'autos', 'cajas', 'taxi', 'luz', 'pits', 'pesca', 'hotel', 'dogos', 'pizza', 'gas', 'posada', 'obra']; /* el lugar en esta lista fija cómo se mueve cada acción: lo nuevo va al final */
/** Precio de una acción a la hora t. Cambia cada minuto y es el mismo en todos los pueblos */
/** Lo que vale en promedio cada acción. Va aparte de lo que cuesta abrir el negocio: si éste sube, la Bolsa no se mueve */
const ACC = { elote: 12, dogos: 38, nieve: 80, tacos: 220, autos: 550, pizza: 840, cajas: 1300, gas: 2000, taxi: 2800, luz: 6000, posada: 9000, pits: 13000, pesca: 27000, obra: 41000, hotel: 60000 };
export function precio(k, t) { const m = Math.floor(t / MIN), s = 100 + LK.indexOf(k) * 10, b = ACC[k]; return Math.max(1, Math.round(b * Math.exp(.2 * ruido(s, m / 1700) + .17 * ruido(s + 1, m / 310) + .08 * ruido(s + 2, m / 47) + .035 * ruido(s + 3, m / 7) + .012 * (azar(s + 4, m) * 2 - 1)) * 10) / 10); }
/** Los últimos n precios, uno cada p minutos; el más nuevo al final */
export const serie = (k, t, n = 48, p = 5) => Array.from({ length: n }, (_, i) => precio(k, t - (n - 1 - i) * p * MIN));
export const cuesta = (k, n, t) => Math.ceil(precio(k, t) * n * (1 + COMI)), rinde = (k, n, t) => Math.floor(precio(k, t) * n * (1 - COMI));
/** Lo que darían ahora por todas sus acciones */
export const enBolsa = (j, t) => { let s = 0; for (const k in j?.dx?.b || {}) s += rinde(k, j.dx.b[k][0], t); return s; };
/* ---------- la cuenta de cada quien ---------- */
/** r, s: regalo. d: día del pueblo que lleva. e: avance de cada objetivo, c: los cobrados y k: los cofres abiertos, un bit cada uno. m: monedas. p: propinas. j: manos. l: metas. b: acciones */
export const nuevoX = () => ({ r: 0, s: 0, d: 0, k: 0, e: Array(NOBJ).fill(0), c: 0, m: 0, p: 0, j: 0, l: 0, b: {} });
/** Sólo campos conocidos con números sanos */
export function limpiaX(c, t) {
  const x = c?.dx, n = (v, m) => Number.isFinite(+v) ? Math.floor(Math.min(m, Math.max(0, +v))) : 0, h = dia(t), o = nuevoX(); if (!x || typeof x !== 'object') return { dx: o }; o.r = Math.min(n(x.r, 1e6), h); o.s = n(x.s, 7); o.d = Math.min(n(x.d, 1e6), diaP(t / 1000) + 60); /* un pueblo donde duermen seguido va adelantado */ o.k = n(x.k, 7); o.e = o.e.map((_, i) => n(x.e?.[i], 1e6)); o.c = n(x.c, 2 ** NOBJ - 1); o.m = n(x.m, 2 ** MONEDAS - 1); o.p = n(x.p, 99); o.j = n(x.j, 1e9); o.l = n(x.l, 2 ** 40 - 1);
  for (const k in NEG) { const q = n(x.b?.[k]?.[0], cabe(c, k)); if (q) o.b[k] = [q, n(x.b[k][1], 1e15)]; } return { dx: o };
}
/** Empieza el día h del pueblo si es más nuevo que el que lleva. Nunca regresa: cambiar de pueblo no repite objetivos */
export function alDia(j, h) { const x = j.dx ||= nuevoX(); if (h > x.d) j.dx = { ...x, d: h, e: Array(NOBJ).fill(0), c: 0, m: 0, p: 0, k: 0 }; return j.dx; }
export const hayRegalo = (j, t) => dia(t) > (j?.dx?.r || 0);
/** Día de la racha que toca hoy, de 1 a 7 */
export const rachaR = (j, t) => { const x = j?.dx || nuevoX(), h = dia(t); return racha(x.s, x.r, h); };
/** Un día seguido sube un escalón. Cada día que se falta baja uno; nunca se va a cero */
const racha = (s, u, h) => !u || !s ? 1 : h <= u ? s : h === u + 1 ? Math.min(7, s + 1) : Math.max(1, s - (h - u - 1));
/** Antes los objetivos iban por fecha: un día con número tan chico es de entonces y ya no cuenta */
const deHoy = j => j?.dx?.d > 1e5, lleno = (x, i, l) => x.e[i] >= l[i].n;
/** Cuántos objetivos lleva cumplidos */
export const hechos = j => deHoy(j) ? encargos(j.dx.d).filter((e, i, l) => lleno(j.dx, i, l)).length : 0;
export const abierto = (j, i) => !!(j?.dx?.k >> i & 1), hayCofre = (j, i) => hechos(j) >= COFRE[i][0] && !abierto(j, i);
/** Lo cumplido que todavía no cobra: { v: dinero, n: objetivos, c: cofres, oc, ok: sus bits } */
export function porCobrar(j) { const o = { v: 0, n: 0, c: 0, oc: 0, ok: 0 }; if (!deHoy(j)) return o; const x = j.dx; encargos(x.d).forEach((e, i, l) => { if (lleno(x, i, l) && !(x.c >> i & 1)) { o.v += premio(j, e.p); o.n++; o.oc |= 1 << i; } }); COFRE.forEach(([, p], i) => { if (hayCofre(j, i)) { o.v += premio(j, p); o.c++; o.ok |= 1 << i; } }); return o; }
/** Anota un avance en los objetivos. Regresa los que se acaban de completar */
export function avanza(j, k, q, v = 1) { if (!deHoy(j)) return []; const x = j.dx, l = encargos(x.d), e = [...x.e], r = []; l.forEach((o, i) => { if (o.k !== k || (o.q && o.q !== q) || e[i] >= o.n) return; e[i] = Math.min(o.n, e[i] + v); if (e[i] >= o.n) r.push(o); }); if (e.some((n, i) => n !== x.e[i])) j.dx = { ...x, e }; return r; }
/** ¿Hay algo por reclamar? */
export const pend = (j, t) => { if (!j?.dx) return 0; const p = porCobrar(j); return (hayRegalo(j, t) ? 1 : 0) + p.n + p.c + metasListas(j); };
/** Las acciones de una persona sobre su propio dinero. da(v): se lo entrega. Regresa texto si no se pudo */
export const HACE = {
  regalo(j, a, t, da) { const x = j.dx; if (!hayRegalo(j, t)) return 'Ya recogiste el regalo de hoy. Mañana hay otro.'; const s = rachaR(j, t), v = premio(j, REGALO[s - 1]); x.s = s; x.r = dia(t); da(v); return { e: 'regalo', v, n: s }; },
  encargo(j, a, t, da) { const x = j.dx, i = a.i | 0, l = encargos(x.d); if (!deHoy(j) || a.d !== x.d || !l[i] || x.c >> i & 1) return; if (!lleno(x, i, l)) return 'Ese objetivo todavía no está cumplido.'; x.c |= 1 << i; const v = premio(j, l[i].p); da(v); return { e: 'encargo', v, x: l[i].t, n: 1, c: 0 }; },
  cofre(j, a, t, da) { const x = j.dx, i = a.i; if (!COFRE[i] || a.d !== x.d || abierto(j, i)) return; if (!hayCofre(j, i)) return `Este cofre se abre con ${COFRE[i][0]} objetivos. Llevas ${hechos(j)}.`; x.k |= 1 << i; const v = premio(j, COFRE[i][1]); da(v); return { e: 'cofre', v, n: 0, c: 1, i }; },
  todo(j, a, t, da) { const x = j.dx, o = porCobrar(j); if (!o.v) return; x.c |= o.oc; x.k |= o.ok; da(o.v); return { e: 'encargo', v: o.v, n: o.n, c: o.c, i: o.ok ? 31 - Math.clz32(o.ok) : -1, todo: 1 }; },
  meta(j, a, t, da) { const x = j.dx, i = a.i; if (!Number.isInteger(i) || !METAS[i] || yaMeta(j, i)) return; if (vaMeta(j, i) < METAS[i].n) return 'Esa meta todavía no está cumplida.'; x.l = (x.l || 0) + 2 ** i; const v = premio(j, METAS[i].p); da(v); return { e: 'meta', v, x: METAS[i].t }; },
  moneda(j, a, t, da) { const x = j.dx, i = a.i; if (a.d !== x.d || !Number.isInteger(i) || i < 0 || i >= MONEDAS || x.m >> i & 1 || j.lugar !== 'pueblo') return; x.m |= 1 << i; let n = 0; for (let k = 0; k < MONEDAS; k++) n += x.m >> k & 1; const v = premio(j, PLATA + (n === MONEDAS ? TODAS : 0)); da(v); return { e: 'plata', v, n }; },
  compraA(j, a, t) { const x = j.dx, k = a.k, n = Math.floor(+a.n); if (!Object.hasOwn(NEG, k) || !(n >= 1)) return; const h = x.b[k]?.[0] || 0; const cb = cabe(j, k); if (h + n > cb) return `Te caben ${cb.toLocaleString('es-MX')} acciones de este negocio. Ya tienes ${h.toLocaleString('es-MX')}.`; const v = cuesta(k, n, t); if (a.v && v > a.v * 1.03) return 'El precio acaba de cambiar. Revísalo y vuelve a intentar.'; const no = paga(j, v); if (no) return no; x.b = { ...x.b, [k]: [h + n, (x.b[k]?.[1] || 0) + v] }; return { e: 'bolsa', k, n, v: -v }; },
  vendeA(j, a, t, da) { const x = j.dx, k = a.k, h = Object.hasOwn(x.b, k) && x.b[k], n = Math.floor(+a.n); if (!h || !(n >= 1) || n > h[0]) return; const v = rinde(k, n, t), c = Math.round(h[1] * n / h[0]); if (a.v && v < a.v * .97) return 'El precio acaba de cambiar. Revísalo y vuelve a intentar.'; x.b = { ...x.b }; if (n === h[0]) delete x.b[k]; else x.b[k] = [h[0] - n, h[1] - c]; da(v); return { e: 'bolsa', k, n, v, g: v - c }; }
};
