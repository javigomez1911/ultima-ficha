// Los eventos del pueblo: quince minutos en que algo paga doble. Salen del reloj de la base de datos, así que todos ven el mismo al mismo tiempo. Sólo reglas.
const MIN = 60000;
/** Empieza uno cada 45 minutos y dura 15. Se turnan */
export const CADA = 45 * MIN, DURA = 15 * MIN, ORDEN = ['turnos', 'casino'];
/** Un turno que empezó durante el evento también cuenta si termina poco después */
export const GRACIA = 4 * MIN;
export const EV = { turnos: { n: 'Turnos al doble', d: 'Todos los trabajos pagan el doble' }, casino: { n: 'Casino x2 o más' } };
/** Por cuánto paga el casino en el evento i: casi siempre 2, a veces 3 y rara vez 5. Sale del número del evento, así que a todos les toca el mismo */
export const SUERTE = [[2, .85], [3, .12], [5, .03]];
export function veces(i) { if (ORDEN[i % ORDEN.length] !== 'casino') return 2; let h = Math.imul(i ^ 0x5bd1e995, 0x9e3779b1); h = Math.imul(h ^ h >>> 15, 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35); let r = ((h ^ h >>> 16) >>> 0) / 2 ** 32; for (const [x, p] of SUERTE) if ((r -= p) < 0) return x; return 2; }
const el_ = i => ({ i, k: ORDEN[i % ORDEN.length], x: veces(i), ini: i * CADA, fin: i * CADA + DURA }), PAL = { 2: ['al doble', 'el doble'], 3: ['al triple', 'el triple'], 5: ['por cinco'] };
/** Cómo se llama este evento */
export const nomE = e => e.k === 'turnos' ? EV.turnos.n : `Casino ${PAL[e.x][0]}`;
export const diceE = e => e.k === 'turnos' ? EV.turnos.d : `Lo que ganes en cualquier mesa ${e.x === 5 ? 'se multiplica por 5' : 'vale ' + PAL[e.x][1]}, sin máximo`;
/** El evento que está pasando en t, o null. i: cuál es; fin: cuándo termina */
export function evento(t) { if (globalThis.UF_SIN_EVENTO) return null; /* sólo lo usan las pruebas, y sólo apaga */ const e = el_(Math.floor(t / CADA)); return t < e.fin ? e : null; }
/** El que sigue después de t */
export const sigue = t => el_(Math.floor(t / CADA) + 1);
/** ¿Este turno se paga doble? dur: cuánto lleva trabajando */
export function dobleT(t, dur = 0) { if (evento(t)?.k === 'turnos') return true; const a = evento(t - Math.max(0, Math.min(dur, DURA))); return a?.k === 'turnos' && t - a.fin < GRACIA; }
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
const DIB = { turnos: '<path d="M14.500 5.500a4.500 4.500 0 0 0-5.700 5.700L3 17l4 4 5.800-5.800a4.500 4.500 0 0 0 5.700-5.700l-2.900 2.900-2.700-.800-.800-2.700z"/>', casino: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.200"/><path d="M12 3v4.800M12 16.200V21M3 12h4.800M16.200 12H21M5.600 5.600 9 9M15 15l3.400 3.400M18.400 5.600 15 9M9 15l-3.400 3.400"/>' };
export const dibE = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${DIB[k]}</svg>`;
/** Qué decir en la ventana de Mi dinero */
export function dice(t) { const e = evento(t); if (e) return { k: e.k, si: true, t: nomE(e), s: `Quedan ${reloj(e.fin - t)}` }; const s = sigue(t); return { k: s.k, si: false, t: EV[s.k].n, s: `Empieza en ${mins(s.ini - t)}` }; }
