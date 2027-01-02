// Los eventos del pueblo: cada 45 minutos una ruleta dice qué toca y otra por cuánto. Salen del reloj de la base de datos, así que todos ven lo mismo al mismo tiempo. Sólo reglas.
const MIN = 60000;
/** Empieza uno cada 45 minutos y dura 15 */
export const CADA = 45 * MIN, DURA = 15 * MIN;
/** La primera ruleta. Las casillas son iguales: cada evento tiene la misma probabilidad */
export const CUAL = ['turnos', 'ropa', 'casino', 'torneo', 'turnos', 'ropa', 'casino', 'torneo'];
/** La segunda: cada casilla mide lo mismo, así que lo que se ve es la probabilidad de verdad. En ropa es el descuento; en lo demás, por cuánto */
export const CUANTO = { casino: [2, 3, 2, 2, 5, 2, 2, 3, 2, 2, 3, 2], turnos: [2, 3, 2, 2, 4, 2, 2, 3, 2, 2, 3, 2], torneo: [1, 2, 1, 1, 3, 1, 1, 2, 1, 1, 2, 1], ropa: [10, 25, 15, 40, 10, 20, 30, 10, 15, 50, 10, 20, 25, 15, 30, 20] };
/** Un turno que empezó durante el evento también cuenta si termina poco después */
export const GRACIA = 4 * MIN;
export const EV = { turnos: { n: 'Turnos' }, casino: { n: 'Casino' }, ropa: { n: 'La Percha' }, torneo: { n: 'Torneo relámpago' } };
/** Un número entre 0 y 1 que siempre sale igual para el mismo evento */
function suerte(i, s) { let h = Math.imul(i ^ 0x5bd1e995 ^ Math.imul(s, 0x27d4eb2f), 0x9e3779b1); h = Math.imul(h ^ h >>> 15, 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 2 ** 32; }
/** Cada cuatro eventos salen los cuatro, en un orden que nadie puede adivinar, y nunca se repite uno seguido */
const baraja = b => { const l = ['turnos', 'ropa', 'casino', 'torneo']; for (let n = 3; n > 0; n--) { const k = Math.floor(suerte(b, n) * (n + 1)); [l[n], l[k]] = [l[k], l[n]]; } return l; };
export function tipo(i) { const b = Math.floor(i / 4), l = baraja(b); if (l[0] === baraja(b - 1)[3]) [l[0], l[1]] = [l[1], l[0]]; return l[i - b * 4]; }
/** i: cuál; k: qué toca; x: por cuánto; d: descuento de la ropa; a y c: en qué casilla cae cada ruleta */
const el_ = i => { const k = tipo(i), C = CUANTO[k], c = Math.floor(suerte(i, 7) * C.length), v = C[c]; return { i, k, x: k === 'ropa' ? 0 : v, d: k === 'ropa' ? v : 0, a: CUAL.indexOf(k) + (suerte(i, 8) < .5 ? 0 : 4), c, ini: i * CADA, fin: i * CADA + DURA }; };
/** La barata de La Percha: lo que cuesta algo de precio v en el momento t. Mientras dura, la tienda no cierra */
export const rebaja = t => evento(t)?.d || 0, barata = t => rebaja(t) > 0, precioR = (v, t) => { const d = rebaja(t); return d ? Math.max(1, Math.round(v * (100 - d) / 100)) : v; };
const AL = { 2: 'al doble', 3: 'al triple', 4: 'por cuatro', 5: 'por cinco' };
/** Cómo se llama este evento */
export const nomE = e => e.k === 'ropa' ? 'Barata en La Percha' : e.k === 'torneo' ? 'Torneo relámpago' + (e.x > 1 ? ` x${e.x}` : '') : `${EV[e.k].n} ${AL[e.x]}`;
export const diceE = e => e.k === 'ropa' ? `Toda la ropa con ${e.d} % de descuento. La tienda no cierra mientras dura` : e.k === 'torneo' ? 'Diez minutos con 5,000 fichas de torneo. Gana quien junte más' : e.k === 'turnos' ? `Todos los trabajos pagan ${{ 2: 'el doble', 3: 'el triple', 4: 'cuatro veces' }[e.x]}` : `Lo que ganes en cualquier mesa ${{ 2: 'vale el doble', 3: 'vale el triple', 5: 'se multiplica por 5' }[e.x]}, sin máximo`;
/** El evento que está pasando en t, o null. i: cuál es; fin: cuándo termina */
export function evento(t) { if (globalThis.UF_SIN_EVENTO) return null; /* sólo lo usan las pruebas, y sólo apaga */ const e = el_(Math.floor(t / CADA)); return t < e.fin ? e : null; }
/** El que sigue después de t */
export const sigue = t => el_(Math.floor(t / CADA) + 1);
/** Por cuánto se paga este turno: 1 si no hay evento. dur: cuánto lleva trabajando */
export function porTurno(t, dur = 0) { const e = evento(t); if (e?.k === 'turnos') return e.x; const a = evento(t - Math.max(0, Math.min(dur, DURA))); return a?.k === 'turnos' && t - a.fin < GRACIA ? a.x : 1; }
/** Cuánto se agrega a una ganancia en el casino. g: lo que ganaron sus apuestas (ver junta). Sin máximo: con x2, apostar 100,000 al rojo y ganar regresa 300,000 */
export const dobleC = (g, t) => { const e = evento(t); return e?.k === 'casino' && g > 0 ? Math.floor(g) * (e.x - 1) : 0; };
/** Con qué se junta cada casilla. Cada apuesta se multiplica por su cuenta; sólo van juntas las que son contrarias o cubren todo entre ellas (jugador y banca, chico y grande, la ruleta completa): si no, cubrirlas sería ganar seguro */
const PAR_ = { c: { j: 'm', b: 'm' }, t: { d: 'm', t: 'm' }, h: { a: 'm', b: 'm', p: 'm' }, d: { ch: 'ch', gr: 'ch', par: 'par', imp: 'par', tt: 'tt' } };
export const familia = (k, z) => k === 'r' || k === 'z' ? 'm' : PAR_[k]?.[z] || (k === 'd' ? z[0] : z);
/** Lo que multiplica el evento en una ronda. L: [casilla, lo que regresó, lo apostado] */
export function junta(k, L) { const F = {}; for (const [z, v, a] of L) { const f = familia(k, z); F[f] = (F[f] || 0) + (v || 0) - (a || 0); } return Object.values(F).reduce((s, x) => s + Math.max(0, x), 0); }
/** 754000 → 12:34 */
export const reloj = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const mins = ms => { const m = Math.max(1, Math.round(ms / 60000)); return `${m} ${m === 1 ? 'minuto' : 'minutos'}`; };
const DIB = { ruleta: '<circle cx="12" cy="13" r="8.500"/><circle cx="12" cy="13" r="2"/><path d="M12 4.500V11M12 15v6.500M3.500 13H10M14 13h6.500M9.500 1.500h5L12 5z"/>', ropa: '<path d="M20.500 12.500 12 21l-8.500-8.500V4h8.500z"/><circle cx="8" cy="8.500" r="1.500"/><path d="m10.500 15 4.500-4.500"/>', torneo: '<path d="M7.500 4h9v6a4.500 4.500 0 0 1-9 0zM7.500 5.500H4a3.500 3.500 0 0 0 3.800 4.500M16.500 5.500H20a3.500 3.500 0 0 1-3.800 4.500M12 14.500V18M8 20.500h8M9.500 18h5v2.500h-5z"/>', turnos: '<path d="M14.500 5.500a4.500 4.500 0 0 0-5.700 5.700L3 17l4 4 5.800-5.800a4.500 4.500 0 0 0 5.700-5.700l-2.900 2.900-2.700-.800-.800-2.700z"/>', casino: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.200"/><path d="M12 3v4.800M12 16.200V21M3 12h4.800M16.200 12H21M5.600 5.600 9 9M15 15l3.400 3.400M18.400 5.600 15 9M9 15l-3.400 3.400"/>' };
export const dibE = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${DIB[k]}</svg>`;
/** Qué decir en la ventana de Mi dinero */
export function dice(t) { const e = evento(t); return e ? { k: e.k, si: true, t: nomE(e), s: `Quedan ${reloj(e.fin - t)}` } : { k: 'ruleta', si: false, t: 'Ruleta de eventos', s: `Gira en ${mins(sigue(t).ini - t)}` }; }
