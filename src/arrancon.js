// Arrancones: la física, los rivales y los tiempos. Sin pantalla: corre igual en todos los aparatos y en las pruebas.
import { AUTOS } from './garaje.js';
/** Metros de la salida a la meta. En pantalla valen por una milla completa: de ahí sale la velocidad que se muestra. PARCIAL: cada cuarto de milla */
export const LARGO = 720, KMH = 1609.34 / LARGO * 3.6, PAREJO = 22, PARCIAL = LARGO / 4, FRENA = 74;
/** Hasta dónde llega cada cambio, y la parte verde de la aguja */
const REL = [.26, .43, .59, .74, .85, .92, 1.08]; export const CAMBIOS = REL.length, VERDE = [.9, .985], LARGA = [.6, .8];
/** Una carrera completa en su propio tiempo: 1 segundo de la simulación vale `esc` segundos reales */
const A = 11, BAJA = 1, TOPE_V = 62, PASO = 1 / 240, JALA = 1.6;
/** Botellas de nitro: se empieza con una, cada dos cambios perfectos seguidos dan otra, y caben dos */
export const NITRO = { ini: 1, cada: 2, max: 2 };
/** Fuerza según las revoluciones: ahogado abajo, plena arriba, nada en el limitador */
const par = u => u >= 1 ? 0 : .38 + .62 * Math.sin(Math.min(1, u / .93) * Math.PI / 2) ** 1.6;
export class Motor {
  /** T: segundos que dura la corrida perfecta con este carro */
  constructor(T = PAREJO) { this.T = T; this.k = BASE_T / T; this.x = 0; this.v = 0; this.g = 0; this.u = .12; this.t = 0; this.sa = false; this.corte = 0; this.em = 0; this.ni = 0; this.bot = NITRO.ini; this.rac = 0; this.gan = 0; this.pat = 0; this.fza = 1; this.per = 0; this.fin = 0; this.gas = false; }
  /** Antes de salir: la aguja sube mientras aceleras y cae si sueltas */
  calienta(dt, gas) { this.gas = gas; if (gas) this.u += (1.03 - this.u) * (1 - Math.exp(-1.55 * dt)); else this.u += (.12 - this.u) * (1 - Math.exp(-2.1 * dt)); if (this.u > .985) this.u = .93; return this.u; }
  /** Suelta el freno. Regresa qué tal salió: 1 perfecto, 0 ahogado, 2 patinando */
  sale() { if (this.sa) return null; this.sa = true; const r = this.u, q = r < LARGA[0] ? 0 : r > LARGA[1] ? 2 : 1; this.fza = q === 1 ? 1 : q === 0 ? Math.max(.45, 1 - (LARGA[0] - r) * 1.5) : Math.max(.55, 1 - (r - LARGA[1]) * 2.4); this.lan = .8; if (q === 2) this.pat = .8; if (q === 1) this.per++; return q; }
  /** Mete el cambio. 1 perfecto, 0 temprano, 2 tarde */
  cambia() { if (!this.sa || this.fin || this.g >= CAMBIOS - 1 || this.corte > 0) return null; const u = this.u, q = u < VERDE[0] ? 0 : u > VERDE[1] ? 2 : 1; this.g++; this.corte = q === 1 ? .05 : .2; if (q === 1) { this.em = .55; this.per++; if (++this.rac % NITRO.cada === 0 && this.bot < NITRO.max) { this.bot++; this.gan++; } } else this.rac = 0; this.u = this.v / (REL[this.g] * TOPE_V); return q; }
  /** Gasta una botella. En primera las llantas no aguantan y patina */
  nitro() { if (!this.sa || this.bot < 1 || this.ni > 0 || this.fin) return null; this.bot--; if (this.g === 0) { this.pat = .9; return 0; } this.ni = 1.5; return 1; }
  /** Avanza dt segundos reales. Regresa verdadero al cruzar la meta */
  tic(dt) { if (!this.sa || this.fin) return false; this.sob = (this.sob || 0) + dt * this.k; while (this.sob >= PASO) { this.sob -= PASO; if (this.paso_(PASO)) return true; } return false; }
  paso_(d) {
    this.t += d; const V = REL[this.g] * TOPE_V; this.u = Math.min(1.02, this.v / V); let a = 0;
    if (this.corte > 0) this.corte -= d; else { const lento = this.v < 3 ? 1 : par(this.u); a = A * lento * (REL[0] / REL[this.g]) ** BAJA * (1 - (this.v / (TOPE_V * 1.16)) ** 2); if (this.lan > 0) { this.lan -= d; a *= this.fza; } if (this.pat > 0) { this.pat -= d; a *= .62; } if (this.em > 0) { this.em -= d; a *= 1.06; } if (this.ni > 0) { this.ni -= d; a += JALA; } }
    if (this.u >= 1 && this.corte <= 0) this.v += (V - this.v) * .2; else this.v = Math.max(0, this.v + a * d); const x0 = this.x; this.x += this.v * d; if (this.x < LARGO) return false; const r = (LARGO - x0) / Math.max(1e-6, this.x - x0); this.fin = this.t - d + d * r; return true;
  }
  /** Segundos reales del recorrido */
  get et() { return this.fin / this.k; } get vel() { return this.v * this.k; } get kmh() { return this.vel * KMH; }
}
/** Corre de principio a fin con un plan: { r: revoluciones al salir, c: [aguja en cada cambio], n: desde qué cambio mete nitro, en cuanto tiene } */
export function corrida(T, p, ve) { const m = new Motor(T); m.u = p.r; m.sale(); const d = 1 / 240 / m.k; let i = 0; for (let k = 0; k < 30000; k++) { if (m.g < CAMBIOS - 1 && m.u >= p.c[m.g]) m.cambia(); if (m.bot && m.g >= p.n && m.u > .55) m.nitro(); const f = m.tic(d); if (ve && (k % 24 === 0 || f)) ve.push([k * d, m.x, m.vel, m.g, m.u]); if (f) break; } return m; }
/** Lo que tarda la corrida perfecta en tiempo de simulación: se mide una vez y todo lo demás se escala con esto */
let BASE_T = 1; const PERF = { r: .7, c: Array(CAMBIOS - 1).fill(.965), n: 1 }; BASE_T = corrida(1, PERF).fin;
/** Segundos de la corrida perfecta de cada carro. El Vocho 30; el más caro, 18 */
const crudo = a => { let v = 0, x = 0, t = 0; while (x < LARGO && t < 90) { v += a.ac * (1 - v / a.vm) * .02; x += v * .02; t += .02; } return t; }, CR = Object.fromEntries(Object.entries(AUTOS).map(([k, a]) => [k, crudo(a)])), LEN = Math.max(...Object.values(CR)), RAP = Math.min(...Object.values(CR));
export const tiempoDe = k => +(18 + ((CR[k] - RAP) / (LEN - RAP)) ** .8 * 12).toFixed(3);
/** Nadie puede tardar menos que esto con ese carro: lo revisa quien reparte */
export const minimo = T => T * .985;
/** La Lista. t: tiempo perfecto de su carro; rx: lo que tarda en reaccionar; e: cuánto falla en los cambios; v: la entrada */
export const LISTA = [
  { n: 'El Chispa', k: 'vocho', c: 8, rx: .62, e: .2, v: 200, d: 'Reparte pan en la mañana y corre en la noche.' },
  { n: 'Don Memo', k: 'sedan', c: 5, rx: .56, e: .17, v: 500, d: 'Dice que ya está grande para esto. Lo dice cada semana.' },
  { n: 'La Güera', k: 'pickup', c: 11, rx: .52, e: .14, v: 1200, d: 'Nunca le ha prestado la troca a nadie.' },
  { n: 'Tachuela', k: 'a03', c: 7, rx: .48, e: .115, v: 3000, d: 'Le quitó los asientos para que pese menos.' },
  { n: 'La Doctora', k: 'a06', c: 1, rx: .44, e: .095, v: 7000, d: 'De día opera. De noche, también.' },
  { n: 'El Norteño', k: 'muscle', c: 4, rx: .41, e: .08, v: 16000, d: 'Vino de lejos y todavía no pierde aquí.' },
  { n: 'Sombra', k: 'b03', c: 2, rx: .38, e: .068, v: 35000, d: 'Nadie le ha visto la cara.' },
  { n: 'La Patrona', k: 'd06', c: 13, rx: .35, e: .058, v: 80000, d: 'Ella mandó pavimentar La Recta.' }
];
/** Con qué plan corre un rival. s: semilla de esa carrera, la misma para todos los que la ven */
export function planDe(i, s) { const L = LISTA[i]; let z = (s * 2654435761 + i * 40503) >>> 0; const az = () => { z = (z + 0x6D2B79F5) >>> 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, n = () => (az() + az() + az()) / 1.5 - 1; return { rx: +(L.rx * (1 + .14 * n())).toFixed(3), r: Math.min(.97, Math.max(.3, .7 + n() * L.e * 1.4)), c: Array.from({ length: CAMBIOS - 1 }, () => Math.min(.999, Math.max(.6, .94 - Math.abs(n()) * L.e))), n: 1 + (az() * 2 | 0) }; }
/** La carrera del rival, ya resuelta: { rx, et, kmh, ve: [[t, x, v, cambio, aguja]] } en segundos desde que arranca */
export function rival(i, s) { const p = planDe(i, s), ve = [], m = corrida(tiempoDe(LISTA[i].k), p, ve); return { rx: p.rx, et: +m.et.toFixed(3), kmh: Math.round(m.kmh), ve }; }
/** Dónde va en el segundo t desde que arrancó: [x, v, cambio, aguja] */
export function enT(ve, t) { if (t <= 0) return [0, 0, 0, .7]; let a = 0, b = ve.length - 1; if (t >= ve[b][0]) { const f = ve[b], q = t - f[0], L = FRENA, d = f[2] * f[2] / 2 / L, p = f[2] / d; return q >= p ? [f[1] + L, 0, f[3], .12] : [f[1] + f[2] * q - d * q * q / 2, f[2] - d * q, f[3], .3]; } while (b - a > 1) { const m = a + b >> 1; if (ve[m][0] <= t) a = m; else b = m; } const u = (t - ve[a][0]) / Math.max(1e-6, ve[b][0] - ve[a][0]); return [ve[a][1] + (ve[b][1] - ve[a][1]) * u, ve[a][2] + (ve[b][2] - ve[a][2]) * u, ve[a][3], ve[a][4]]; }
/** Lo que se guarda en la cuenta: n, cuántos de La Lista ya ganó; m, su mejor tiempo; g y p, ganadas y perdidas */
export const limpiaRec = c => { const q = c?.ar && typeof c.ar === 'object' ? c.ar : {}, n = (x, t) => Math.min(t, Math.max(0, Math.floor(+x) || 0)), m = n(q.m, 60000); return { ar: { n: n(q.n, LISTA.length), m: m >= 17000 ? m : 0, /* los de antes eran de un cuarto de milla: ya no se comparan */ g: n(q.g, 1e6), p: n(q.p, 1e6) } }; };
/** 9482 → 9.482 */
export const seg = ms => (ms / 1000).toFixed(3);
