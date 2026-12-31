// Que juegue una persona y no un programa: cuántos turnos caben en un día y cada cuánto hay que checar. Sólo reglas: corre igual en quien reparte y en las pruebas.
import { dia } from './dinero.js';
/** Turnos que se pagan por día. Es mucho para una persona; a un programa le corta la noche entera */
export const TURNOS = 60;
/** Lo que se puede hacer entre una checada y otra. Un turno cuenta como siete manos: son doce turnos, o unos cuarenta minutos en una mesa */
export const CADA = 84, TURNO = 7, MANO = 1;
/** Manos de más que aguanta el póker antes de levantar a quien no ha checado: no se corta una mano a medias */
export const GRACIA = 4;
/** Fallas seguidas que se permiten. Después, cada falla da un descanso: 10 minutos, 20, 40 y de ahí en adelante una hora. Checar bien lo borra */
export const FALLAS = 3, MAXFA = 9, HORA = 3600000; export const descanso = f => Math.min(HORA, 600000 * 2 ** Math.max(0, f - FALLAS));
/** La hora buena es la de la base de datos: adelantar el reloj del aparato no da otro día ni llena la caja */
let base = null; export const ponHora = ms => { if (Number.isFinite(ms) && ms > 1.6e12) base = ms - performance.now(); }; export const ahora = () => base === null ? Date.now() : Math.floor(base + performance.now());
/** d: día, n: turnos cobrados ese día, s: lo hecho desde la última checada, f: fallas seguidas, b: hasta cuándo descansa */
export const nuevoH = () => ({ d: 0, n: 0, s: 0, f: 0, b: 0 });
export function limpiaHu(c, t) { const x = c?.hu, o = nuevoH(), n = (v, m) => Number.isFinite(+v) ? Math.floor(Math.min(m, Math.max(0, +v))) : 0; if (!x || typeof x !== 'object') return { hu: o }; return { hu: { d: Math.min(n(x.d, 1e6), dia(t)), n: n(x.n, 9999), s: n(x.s, 9999), f: n(x.f, MAXFA), b: Math.min(n(x.b, 1e14), t + HORA) } }; }
const de = (j, t) => { const h = j.hu || nuevoH(), d = dia(t); return d > h.d ? { ...h, d, n: 0 } : h; };
/** Turnos que todavía se pagan hoy */
export const quedan = (j, t) => Math.max(0, TURNOS - de(j, t).n);
const descansa = (j, t) => { const m = (j.hu?.b || 0) - t; return m > 0 ? `Tómate un descanso. Puedes seguir en ${Math.ceil(m / 60000)} min.` : null; };
export const toca = j => (j.hu?.s || 0) >= CADA;
/** ¿Qué le impide seguir? Un texto, 'checa' si le toca checar, o null. tr: es para trabajar */
export const frenoH = (j, t, tr) => descansa(j, t) || (tr && !quedan(j, t) ? `Ya trabajaste ${TURNOS} turnos hoy. Descansa: a medianoche puedes volver.` : null) || (toca(j) ? 'checa' : null);
/** Anota un turno cobrado o una mano jugada. Regresa true si justo ahora le toca checar */
export function anotaH(j, t, tr) { const h = de(j, t), a = h.s; j.hu = { ...h, n: h.n + (tr ? 1 : 0), s: Math.min(9999, a + (tr ? TURNO : MANO)) }; return a < CADA && j.hu.s >= CADA; }
/** Lo que salió al checar. Regresa 'bien', 'otra' o 'descansa' */
export function checada(j, t, ok) { const h = de(j, t); if (h.b > t) return 'descansa'; if (ok) { j.hu = { ...h, s: 0, f: 0, b: 0 }; return 'bien'; } const f = Math.min(MAXFA, h.f + 1); j.hu = { ...h, f, b: f >= FALLAS ? t + descanso(f) : 0 }; return f >= FALLAS ? 'descansa' : 'otra'; }
/* ---------- el checador: seguir una ficha que se mueve sin aviso ---------- */
/** Segundos que hay que ir encima, segundos que se dan, qué tan cerca cuenta (en pixeles), y segundos sin moverse que ya no cuentan: con el dedo quieto no se pasa */
export const QUIETO = .7, SIGUE = 3, PLAZO = 9, CERCA = 58, VA = .74;
/** Un camino nuevo cada vez. Regresa f(s) con x, y de -1 a 1; siempre sale del centro, despacio */
export function camino(azar = Math.random) { const g = () => (azar() < .5 ? -1 : 1), q = (a, b) => a + azar() * (b - a), a = [g(), q(1.25, 1.7), g(), q(2.5, 3.3)], b = [g(), q(1.6, 2.2), g(), q(2.9, 3.7)], o = (c, t) => c[0] * .62 * Math.sin(c[1] * t) + c[2] * .38 * Math.sin(c[3] * t); return s => { const t = VA * (s < .8 ? s * s / 1.6 : s - .4); return { x: o(a, t), y: o(b, t) }; }; }
