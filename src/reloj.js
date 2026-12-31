// El reloj del pueblo. Un día dura 72 minutos: 45 de luz y 15 de noche antes de que llegue el sueño. Lo lleva quien reparte y todos lo ven igual: s = tiempo de la partida + desfase.
/** Segundos reales de una hora del pueblo. De aquí sale todo lo demás */
export const HORA = 180, DIA = HORA * 24, FRANJA = 480;
/** Horas del pueblo: cae la noche, empieza el desvelo, el sueño vence, hasta dónde espera la noche, amanece y a qué hora abre un pueblo vacío */
export const ANOCHE = 21.4, DESVELO = 2.4, VENCE = 3, ESPERA = 4.83, ALBA = 5, AMANECE = 6.5, ABRE = 8;
/** Los negocios del pueblo cierran a las 12:30 de la noche y abren al amanecer. El casino, el hotel y las casas nunca cierran */
export const CERRAR = .5, ABRIR = 6.5, cerrado = h => h >= CERRAR && h < ABRIR;
export const horaDe = s => (s % DIA + DIA) % DIA / HORA;
export const nombreHora = h => h < ALBA || h >= ANOCHE ? 'Noche' : h < 7.4 ? 'Amanecer' : h < 12 ? 'Mañana' : h < 17.8 ? 'Tarde' : h < 20 ? 'Atardecer' : 'Noche';
export const esNoche = h => h >= ANOCHE || h < ALBA, desvelo = h => h >= DESVELO && h < ALBA;
/** 21.4 → 21:24 */
export const relojito = h => { const m = Math.floor(h * 60 + 1e-6); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
/** Segundos que faltan para que sean las `a` */
export const faltan = (h, a) => (a - h + 24) % 24 * HORA;
/** El desfase con el que un pueblo recién abierto empieza de mañana. El día y su clima dependen de la fecha real */
export const inicio = (t, ahora) => Math.floor(ahora / DIA) * DIA + ABRE * HORA - t / 1000;
/** Lo que usa la pantalla: `s0` llega de quien reparte y `t` es el reloj de la partida en milisegundos */
export const RJ = { s0: null, t: () => 0, s() { return this.s0 === null ? Date.now() / 1000 : this.t() / 1000 + this.s0; } };
/** Cómo baja una cortina, de 0 abierta a 1 cerrada. A mano baja en tres jalones; al tocar el piso da un rebote corto */
export function baja(t, motor) { if (t <= 0) return 0; if (t >= 1) return 1; const f = .92; if (t > f) { const q = (t - f) / (1 - f); return 1 - .02 * Math.sin(q * Math.PI) * (1 - q * .5); } const q = t / f; return motor ? q : q - Math.sin(q * Math.PI * 6) / (Math.PI * 6) * .82; }
