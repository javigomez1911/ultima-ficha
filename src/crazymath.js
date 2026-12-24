// Crazy Time: tablas, sorteos y pagos. Todo sale de azar criptográfico; la pantalla sólo lo representa.
// Los pesos marcados "original" son los de la especificación; con ellos Cash Hunt regresaba más de 200 %.
import { azar } from './reglas.js';
export const TIPOS = ['1', '2', '5', '10', 'cf', 'ch', 'pa', 'ct'], NUM = { 1: 1, 2: 2, 5: 5, 10: 10 };
export const NOMC = { 1: '1', 2: '2', 5: '5', 10: '10', cf: 'Coin Flip', ch: 'Cash Hunt', pa: 'Pachinko', ct: 'Crazy Time' };
export const WHEEL_SEGMENTS = 'ct 1 2 5 1 2 pa 1 5 1 2 1 cf 1 2 1 10 2 ch 1 2 1 5 1 cf 1 5 2 10 1 pa 1 2 5 1 2 cf 1 10 1 5 1 ch 1 2 5 1 2 cf 2 1 10 2 1'.split(' ');
export const CONTEO = { 1: 21, 2: 13, 5: 7, 10: 4, cf: 4, ch: 2, pa: 2, ct: 1 };
/** Top Slot. `pesos` es la tabla original. `por` la afina en cada casilla para que el retorno sea el que se publica del juego real: 1, 96.08 %; 2, 95.95 %; 5, 95.78 %; 10, 95.73 %; Coin Flip, 95.70 %; Cash Hunt, 95.27 %; Pachinko, 94.33 %; Crazy Time, 94.41 %. */
const UNO = [[2, 2207], [3, 2067], [4, 1503], [5, 1163], [7, 874], [10, 739], [15, 606], [20, 440], [25, 239], [50, 162]], DOS = [[2, 2113], [3, 2019], [4, 1489], [5, 1165], [7, 890], [10, 767], [15, 641], [20, 473], [25, 259], [50, 183]], CORTO = [[2, 4636], [3, 2580], [4, 1297], [5, 754], [7, 368], [10, 197], [15, 96], [20, 48], [25, 19], [50, 5]];
export const TOP = { alinea: 65, pesos: [[2, 3500], [3, 2500], [4, 1500], [5, 1000], [7, 600], [10, 400], [15, 250], [20, 150], [25, 70], [50, 30]], por: { 1: UNO, 2: DOS, 10: CORTO, cf: CORTO, ch: CORTO, pa: CORTO, ct: CORTO } };
/** Coin Flip: un lado bajo y uno alto */
export const COIN = { bajo: [[2, 50], [3, 28], [4, 12], [5, 7], [7, 2], [10, 1]], alto: [[15, 800], [20, 140], [25, 40], [50, 15], [100, 5]] };
/** Cash Hunt, 108 casillas: [cuántas, valores]. original: 40, 35, 20, 10, 3 */
export const CASH = [[76, [5, 6, 7, 8, 10]], [21, [15, 20, 25]], [7, [50, 75]], [3, [100, 150, 200]], [1, [250, 500]]], FIL = 9, COLS = 12, ICONOS = ['diana', 'estrella', 'sombrero', 'regalo', 'gallina', 'cactus', 'diamante'];
export const PACH = { valores: [7, 7, 7, 7, 10, 10, 10, 10, 15, 15, 15, 20, 25, 50], raros: [[50, 80], [100, 17], [200, 3]], tope: 10000 };
export const RUEDA = { valores: [[15, 20], [20, 14], [25, 9], [50, 6], [100, 2], [200, 1]], doble: 8, triple: 4, tope: 20000 }, PUNT = ['v', 'a', 'm']; // verde, azul, amarillo
export const NPUNT = { v: 'Verde', a: 'Azul', m: 'Amarillo' };
export function pesa(l) { let t = 0; for (const x of l) t += x[1]; let r = azar(t); for (const [v, p] of l) if ((r -= p) < 0) return v; }
export const revuelve = l => { for (let i = l.length - 1; i > 0; i--) { const j = azar(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/** Un giro completo: casilla y Top Slot */
export function giro() { const seg = azar(54), o = TIPOS[azar(8)], top = { o, x: pesa(TOP.por[o] || TOP.pesos), ok: azar(100) < TOP.alinea }; const r = WHEEL_SEGMENTS[seg]; return { seg, r, top, mul: top.ok && top.o === r ? top.x : 1 }; }
export const moneda = mul => { const b = pesa(COIN.bajo) * mul, a = pesa(COIN.alto) * mul, r = azar(2); return { rojo: r ? a : b, azul: r ? b : a, cae: azar(2) ? 'rojo' : 'azul' }; };
export function caza(mul) { const l = []; for (const [n, v] of CASH) for (let i = 0; i < n; i++) l.push(v[azar(v.length)] * mul); const antes = revuelve(l), orden = revuelve([...Array(108).keys()]); return { antes, ico: Array.from({ length: 108 }, () => azar(7)), orden, val: orden.map(i => antes[i]) }; } // la casilla k de la segunda vista trae lo que estaba en orden[k]
/** Tablero de pachinko. 0 = DOUBLE */
export function tablero(mul) { const v = [...PACH.valores]; v[13] = pesa(PACH.raros); return revuelve([...v.map(x => x * mul), 0, 0]); }
/** Tras un DOUBLE todo vale el doble, las casillas DOUBLE se vuelven el premio más alto y una casilla baja toma su lugar */
export function dobla(t) { const n = t.map(x => Math.min(PACH.tope, x * 2)), alto = Math.max(...n), bajos = n.map((x, i) => [x, i]).filter(q => q[0]).sort((a, b) => a[0] - b[0]).slice(0, 5); const r = n.map(x => x || alto); if (alto < PACH.tope) r[bajos[azar(bajos.length)][1]] = 0; return r; }
export function rueda64(mul) { const n = []; for (const [v, k] of RUEDA.valores) for (let i = 0; i < k; i++) n.push(v * mul); revuelve(n); const e = revuelve([...Array(8).fill('D'), ...Array(4).fill('T')]), o = []; let j = 0; for (let i = 0; i < 64; i++) { if (i % 16 % 5 === 2 && e.length && o.length < 64) o.push(e.pop()); else o.push(n[j++]); } return o; }
/** Los punteros están a 5 casillas uno del otro */
export const bajoPuntero = (idx, p) => (idx + { v: -5, a: 0, m: 5 }[p] + 64) % 64;
/** Lo que regresa por una apuesta ganadora: premio más la apuesta */
export const paga = (v, x) => v * x + v;

/* ---------- física del pachinko: sólo sumas, productos y raíz, para que dé lo mismo en cualquier aparato ---------- */
export const PB = { ancho: 16, filas: 11, paso: 1, r: .3, rp: .1, y0: 13.2, piso: 1.3 }; // en unidades de ranura
export const clavijas = (() => { const l = []; for (let f = 0; f < PB.filas; f++) for (let i = 0; i <= 16; i++) { const x = i + (f % 2 ? .5 : 0); if (x <= 16) l.push([x, 12 - f * .96]); } return l; })();
/** Suelta el disco en la zona 0-15. Regresa el recorrido [x, y] cada 1/60 s, los golpes y la ranura. */
export function cae(sem, zona) {
  let s = sem >>> 0 || 1; const al = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, dt = 1 / 240, R = PB.r + PB.rp, cam = [], gol = []; let x = zona + .5 + (al() - .5) * .5, y = PB.y0, vx = (al() - .5) * .8, vy = 0, n = 0, quieto = 0;
  for (; n < 240 * 14; n++) {
    vy -= 13 * dt; vx *= .9995; x += vx * dt; y += vy * dt; if (x < PB.r) { x = PB.r; vx = Math.abs(vx) * .6; } if (x > 16 - PB.r) { x = 16 - PB.r; vx = -Math.abs(vx) * .6; }
    if (y > PB.piso) for (const [a, b] of clavijas) { const dx = x - a, dy = y - b, q = dx * dx + dy * dy; if (q >= R * R || q < 1e-9) continue; const d = Math.sqrt(q), nx = dx / d, ny = dy / d, vn = vx * nx + vy * ny; x = a + nx * R; y = b + ny * R; if (vn < 0) { vx -= vn * 1.52 * nx; vy -= vn * 1.52 * ny; vx += (al() - .5) * 1.5; if (vn < -.6) gol.push([n, x]); } }
    if (y < PB.piso) { const c = Math.min(15, Math.max(0, Math.floor(x))); if (x < c + PB.r) { x = c + PB.r; vx = Math.abs(vx) * .4; } if (x > c + 1 - PB.r) { x = c + 1 - PB.r; vx = -Math.abs(vx) * .4; } }
    if (y < PB.r) { y = PB.r; vy = -vy * .3; if (vy < .4) { vy = 0; quieto++; } vx *= .9; } if (n % 4 === 0) cam.push([x, y]); if (quieto > 40) break;
    if (vy * vy + vx * vx < 1e-5 && y > PB.piso) vx += al() - .5; }
  return { cam, gol, ran: Math.min(15, Math.max(0, Math.floor(x))), t: cam.length / 60 };
}
/** Retorno esperado de cada apuesta, por simulación */
export function simula(n) {
  const g = {}; for (const t of TIPOS) g[t] = 0; for (let i = 0; i < n; i++) { const q = giro(); if (NUM[q.r]) g[q.r] += paga(1, NUM[q.r] * q.mul); else g[q.r] += 1 + valorBono(q.r, q.mul, i % 3); } for (const t of TIPOS) g[t] /= n; return g;
}
/** Juega un show sin pantalla. Las ranuras se revuelven, así que cuál toca da lo mismo que tirar el disco. */
export function valorBono(t, mul, p = 1) { if (t === 'cf') { const m = moneda(mul); return m[m.cae]; } if (t === 'ch') { const c = caza(mul); return c.val[azar(108)]; } if (t === 'pa') { let b = tablero(mul), x; while (!(x = b[azar(16)])) b = dobla(b); return x; } const w = rueda64(mul); let k = 1; for (;;) { const x = w[bajoPuntero(azar(64), PUNT[p])]; if (x === 'D') k *= 2; else if (x === 'T') k *= 3; else return Math.min(RUEDA.tope, x * k); } }
