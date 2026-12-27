// Los paños de baccarat y hold'em: geometría de cada casilla y su dibujo. Todo en metros, sobre la mesa.
import { orilla } from './planos.js'; const PI = Math.PI, U = 1000, ORO = '#e2b552', CREMA = '#f6ecd2', AZUL = '#16305f', ROJO = '#8d1a24';
/** Un punto a la altura th de la curva, d metros hacia adentro de la orilla */
export const punto = (m, th, d) => { const o = orilla(m, th); return [o.x - o.nx * d, o.z - o.nz * d]; };
/** Casillas de baccarat: [d desde la orilla, hasta, de izquierda (0) a derecha (1)] */
export const CAS = { j: [.105, .205, 0, 1], b: [.205, .305, 0, 1], e: [.305, .392, 0, 1], pj: [.392, .482, 0, .38], s6: [.392, .482, .38, .62], pb: [.392, .482, .62, 1] };
/** Casillas de Dragón Tigre, medidas igual */
export const CAST = { d: [.105, .245, 0, .5], t: [.105, .245, .5, 1], e: [.245, .365, 0, 1], es: [.365, .482, 0, 1] };
/** Hold'em, respecto al centro del lugar: [x, z, radio] o [x, z, ancho, alto] */
export const UTH = { j: [0, -.322, .036], t: [0, -.235, .042], a: [-.062, -.14, .044], b: [.062, -.14, .044], p: [0, -.045, .27, .084] };
export const casTh = (m, i, u) => m.bor[i] + (m.bor[i + 1] - m.bor[i]) * u;
export const centro = (m, i, q, C = CAS) => { const [a, b, u, v] = C[q]; return punto(m, casTh(m, i, (u + v) / 2), (a + b) / 2); };
/** A qué distancia de la orilla y en qué ángulo cae un punto de la mesa */
export function ubica(m, x, z) { let mej = 9, th = 0; for (let t = -1.62; t <= 1.62; t += .04) { const o = orilla(m, t), e = (o.x - x) ** 2 + (o.z - z) ** 2; if (e < mej) { mej = e; th = t; } } for (let k = .02; k > .0006; k /= 2) for (const t of [th - k, th + k]) { const o = orilla(m, t), e = (o.x - x) ** 2 + (o.z - z) ** 2; if (e < mej) { mej = e; th = t; } } return { th, d: Math.sqrt(mej) }; }
/** Casilla de baccarat bajo un punto */
export function casilla(m, x, z, C = CAS) { const { th, d } = ubica(m, x, z); for (let i = 0; i < m.th.length; i++) if (th >= m.bor[i] && th < m.bor[i + 1]) { const u = (th - m.bor[i]) / (m.bor[i + 1] - m.bor[i]); for (const q in C) { const [a, b, u0, u1] = C[q]; if (d >= a && d < b && u >= u0 && u < u1) return { i, q }; } } return null; }

export function herramientas(g, m) {
  const oro = (y0, y1) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, '#fff0b8'); l.addColorStop(.45, '#e6b84f'); l.addColorStop(1, '#a8711f'); return l; };
  const tx = (t, x, z, s, c = CREMA, gi = 0, f = '700 S Georgia', an) => { g.save(); g.translate(x, z); g.rotate(-gi); g.scale(1 / U, 1 / U); let k = s * U; g.font = f.replace('S', k + 'px'); if (an) while (g.measureText(t).width > an * U) g.font = f.replace('S', (k *= .96) + 'px'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c === 'oro' ? oro(-k * .5, k * .5) : c; g.fillText(t, 0, 0); g.restore(); };
  const cinta = (d, a = -1.57, b = 1.57, w = .003, c = ORO) => { g.beginPath(); for (let k = 0; k <= 90; k++) { const p = punto(m, a + (b - a) * k / 90, d); k ? g.lineTo(...p) : g.moveTo(...p); } g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  const celda = (t0, t1, d0, d1, rell, c = ORO, w = .0028) => { g.beginPath(); const N = 16; for (let k = 0; k <= N; k++) { const p = punto(m, t0 + (t1 - t0) * k / N, d0); k ? g.lineTo(...p) : g.moveTo(...p); } for (let k = N; k >= 0; k--) g.lineTo(...punto(m, t0 + (t1 - t0) * k / N, d1)); g.closePath(); if (rell) { g.fillStyle = rell; g.fill(); } g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  /** Voluta con hojas. Se repite espejeada para los adornos */
  const voluta = (x, z, s, r = 0, fx = 1, c = ORO) => { g.save(); g.translate(x, z); g.rotate(r); g.scale(s * fx, s); g.strokeStyle = g.fillStyle = c; g.lineCap = 'round'; const e = (a, b, r0, t0, v, w) => { g.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, R = r0 * (1 - u * .86), t = t0 + v * u * 2 * PI; k ? g.lineTo(a + Math.cos(t) * R, b + Math.sin(t) * R) : g.moveTo(a + Math.cos(t) * R, b + Math.sin(t) * R); } g.lineWidth = w; g.stroke(); }, h = (a, b, l, t) => { g.save(); g.translate(a, b); g.rotate(t); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .32, l, 0); g.quadraticCurveTo(l * .5, l * .2, 0, 0); g.fill(); g.restore(); };
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(.3, -.02, .5, -.3, .82, -.2); g.lineWidth = .05; g.stroke(); e(.82, -.02, .18, -PI / 2, 1.25, .04); e(.3, -.27, .15, PI * .6, 1.2, .035); h(.1, -.02, .26, -1.1); h(.48, -.17, .24, -1.35); h(.55, -.14, .22, .5); h(.2, -.02, .2, .55); h(.92, -.2, .2, -.5); g.beginPath(); g.arc(0, 0, .04, 0, 7); g.fill(); g.restore(); };
  const flor = (x, z, s, r = 0, c = ORO) => { for (const f of [1, -1]) voluta(x, z, s, r, f, c); g.save(); g.translate(x, z); g.rotate(r); g.scale(s, s); g.fillStyle = c; for (const a of [-.5, 0, .5]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.09, -.16, 0, -.34); g.quadraticCurveTo(-.09, -.16, 0, 0); g.fill(); g.restore(); } g.restore(); };
  const cuadro = (x, z, w, h, r, c, gr, rell) => { g.beginPath(); g.roundRect(x - w / 2, z - h / 2, w, h, r); if (rell) { g.fillStyle = rell; g.fill(); } if (gr) { g.strokeStyle = c; g.lineWidth = gr; g.stroke(); } };
  const aro = (x, z, r, c, w, rell) => { g.beginPath(); g.arc(x, z, r, 0, 7); if (rell) { g.fillStyle = rell; g.fill(); } g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  return { oro, tx, cinta, celda, voluta, flor, cuadro, aro };
}
/** Damasco discreto y filigrana en las esquinas de arriba */
export function fondo(g, m, h) {
  const { z0, a, b } = m; g.save(); g.globalAlpha = .075; const p = .19; for (let f = 0; f * p * .8 < b + p; f++) for (let x = -a; x < a + p; x += p) { const X = x + (f % 2) * p / 2, Z = z0 + f * p * .8; h.flor(X, Z, .085, 0, '#d8f5e2'); h.flor(X, Z, .06, PI, '#d8f5e2'); } g.restore();
  for (const s of [-1, 1]) { h.voluta(s * (a - .07), z0 + .06, .22, 0, -s); h.voluta(s * (a - .07), z0 + .06, .17, s * PI / 2, -s); g.strokeStyle = ORO; g.lineWidth = .0025; g.beginPath(); g.moveTo(s * (a - .3), z0 + .035); g.lineTo(s * .42, z0 + .035); g.stroke(); }
}
export function panoBac(g, m, CW, CHI) {
  const h = herramientas(g, m), z0 = m.z0; fondo(g, m, h);
  for (const [s, t, c] of [[-1, 'JUGADOR', AZUL], [1, 'BANCA', ROJO]]) { const x = s * PANEL.x, z = z0 + PANEL.z; h.cuadro(x, z, PANEL.w, .19, .012, ORO, .004, c + 'cc'); h.cuadro(x, z - .113, .2, .04, .01, ORO, .003, c); h.tx(t, x, z - .112, .024, '#fff6df', 0, '700 S Georgia'); for (let k = 0; k < 3; k++) { const q = x + (k - 1) * PANEL.p; h.cuadro(q, z, CW + .005, CHI + .005, .008, 'rgba(255,244,214,.75)', .0018, 'rgba(0,0,0,.16)'); h.tx(['1ª', '2ª', '3ª'][k], q, z - .012, .026, 'rgba(255,244,214,.75)'); h.tx('carta', q, z + .016, .015, 'rgba(255,244,214,.75)'); } }
  h.flor(0, z0 + PANEL.z + .055, .13); h.flor(0, z0 + PANEL.z + .03, .08, PI);
  h.tx('BACCARAT', 0, z0 + .478, .088, 'oro', 0, 'S Limelight'); for (const s of [-1, 1]) h.voluta(s * .33, z0 + .49, .2, 0, s); h.tx('EL EMPATE PAGA 8 A 1  ·  LAS PAREJAS PAGAN 11 A 1', 0, z0 + .548, .0225, CREMA, 0, '700 S Georgia');
  for (const [s, l] of [[-1, ['EMPATE', 'PAGA 8 A 1', 'PAREJA JUGADOR', 'PAGA 11 A 1']], [1, ['PAREJA BANCA', 'PAGA 11 A 1', 'SUPER 6', 'PAGA 12 A 1']]]) l.forEach((t, k) => h.tx(t, s * 1.17, z0 + .1 + k * .034 + (k > 1 ? .012 : 0), k % 2 ? .021 : .024, k % 2 ? CREMA : ORO, 0, '700 S Georgia'));
  const n = m.th.length, NUM = [1, 2, 3, 5, 6, 7, 8], C = { j: ['JUGADOR', '#1c3c78', .04], b: ['BANCA', '#96202b', .04], e: ['EMPATE  8 A 1', '#12694a', .026], pj: ['PAR J', '#1c3c78', .021, '11 A 1'], s6: ['SUPER 6', '#8a6417', .0165, '12 A 1'], pb: ['PAR B', '#96202b', .021, '11 A 1'] };
  for (let i = 0; i < n; i++) { for (const q in CAS) { const [d0, d1, u0, u1] = CAS[q], [t, c, s, sub] = C[q], a = casTh(m, i, u0), b = casTh(m, i, u1), o = orilla(m, (a + b) / 2), gi = Math.atan2(o.nx, o.nz), P = punto(m, (a + b) / 2, (d0 + d1) / 2), an = Math.hypot(...[0, 1].map(k => punto(m, a, (d0 + d1) / 2)[k] - punto(m, b, (d0 + d1) / 2)[k])) * .84; h.celda(a, b, d0, d1, c + 'd8'); if (sub) { const e = punto(m, (a + b) / 2, d1 - .026), f = punto(m, (a + b) / 2, d0 + .02); h.tx(t, ...e, s, CREMA, gi, '700 S Georgia', an); h.tx(sub, ...f, .0145, ORO, gi, '700 S Georgia', an); } else h.tx(t, ...P, s, CREMA, gi, '700 S Georgia', an); }
    const o = orilla(m, m.th[i]), gi = Math.atan2(o.nx, o.nz), P = punto(m, m.th[i], .072); h.aro(...P, .023, ORO, .0025, '#0a3a28'); h.tx(NUM[i], ...P, .03, 'oro', gi, '700 S Georgia'); h.flor(...punto(m, m.th[i], .492), .06, -gi); }
  for (const t of m.bor) { g.beginPath(); g.moveTo(...punto(m, t, .05)); g.lineTo(...punto(m, t, .482)); g.strokeStyle = ORO; g.lineWidth = .004; g.stroke(); } h.cinta(.482, m.bor[0], m.bor[n], .0045); h.cinta(.105, m.bor[0], m.bor[n], .0045);
}
export const PANEL = { x: .37, z: .325, w: .4, p: .122 }, COM = { z: .478, p: .121, d: .288 };
export function panoHe(g, m, CW, CHI, jp) {
  const h = herramientas(g, m), z0 = m.z0; fondo(g, m, h);
  for (let k = 0; k < 2; k++) { const x = (k - .5) * .121; h.cuadro(x, z0 + COM.d, CW + .005, CHI + .005, .008, ORO, .0022, 'rgba(0,0,0,.14)'); } h.tx('CARTAS', -.19, z0 + COM.d - .012, .02, ORO); h.tx('DEL DEALER', -.205, z0 + COM.d + .014, .0165, CREMA);
  for (let k = 0; k < 5; k++) { const x = (k - 2) * COM.p; h.cuadro(x, z0 + COM.z, CW + .005, CHI + .005, .008, 'rgba(255,244,214,.7)', .002, 'rgba(0,0,0,.14)'); h.tx(['FLOP', 'FLOP', 'FLOP', 'TURN', 'RIVER'][k], x, z0 + COM.z, .023, 'rgba(255,244,214,.7)'); }
  h.tx("TEXAS HOLD'EM", 0, z0 + .625, .083, 'oro', 0, 'S Limelight'); h.tx('CONTRA EL DEALER  ·  ULTIMATE PÓKER', 0, z0 + .69, .0225, CREMA); for (const s of [-1, 1]) h.voluta(s * .4, z0 + .62, .18, 0, s);
  ['EL DEALER CALIFICA', 'CON PAR O MEJOR', 'JACKPOT PROGRESIVO', 'REAL 100 %  ·  ESCALERA DE COLOR 10 %', 'TRIPS PAGA', 'DE 3 A 1 HASTA 50 A 1'].forEach((t, k) => h.tx(t, -1.12, z0 + .085 + k * .029 + (k >> 1) * .011, k % 2 ? .0165 : .021, k % 2 ? CREMA : ORO));
  h.cuadro(1.12, z0 + .245, .44, .07, .012, ORO, .004, ROJO); h.tx(`JACKPOT  ${jp}`, 1.12, z0 + .246, .038, 'oro', 0, 'S Limelight');
  h.cinta(.612, -1.3, 1.3, .0035); h.cinta(.6, -1.3, 1.3, .0018);
  for (let i = 1; i < m.th.length; i++) { g.beginPath(); g.moveTo(...punto(m, m.bor[i], .05)); g.lineTo(...punto(m, m.bor[i], .6)); g.strokeStyle = ORO; g.lineWidth = .003; g.stroke(); }
  for (let i = 0; i < m.th.length; i++) { const o = orilla(m, m.th[i]), gi = Math.atan2(o.nx, o.nz), P = punto(m, m.th[i], .23); g.save(); g.translate(...P); g.rotate(-gi); const F = '800 S Archivo'; let [x, z, r] = UTH.j; h.aro(x, z, r, '#fff0b8', .003, '#b27a22'); h.aro(x, z, r - .007, '#6d4510', .0014); h.tx('JACKPOT', x, z - .003, .0112, '#2a1604', 0, F); h.tx('PROGRESIVO', x, z + .01, .0072, '#2a1604', 0, F);
    [x, z, r] = UTH.t; h.aro(x, z, r, '#7fb2ff', .0035, 'rgba(16,40,92,.55)'); h.tx('TRIPS', x, z - .004, .019, '#dbe9ff', 0, F); h.tx('3 A 50:1', x, z + .014, .0095, '#dbe9ff', 0, F);
    for (const [q, t] of [['a', 'ANTE'], ['b', 'CIEGA']]) { [x, z, r] = UTH[q]; h.aro(x, z, r, CREMA, .0038, 'rgba(0,0,0,.16)'); h.tx(t, x, z, .0195, CREMA, 0, F); } h.tx('=', 0, UTH.a[1], .03, ORO, 0, F);
    const [px, pz, pw, ph] = UTH.p; h.cuadro(px, pz, pw, ph, .012, ORO, .0038, 'rgba(0,0,0,.18)'); h.tx('JUGAR', px, pz - .012, .025, 'oro', 0, F); h.tx('4x    3x    2x    1x', px, pz + .021, .0155, CREMA, 0, F);
    h.cuadro(0, .1, CW * 2 + .015, CHI + .008, .009, 'rgba(255,244,214,.4)', .0018); h.aro(-.19, -.045, .019, ORO, .002, '#0a3a28'); h.tx(i + 1, -.19, -.044, .025, 'oro', 0, '700 S Georgia'); g.restore(); }
}
/** Dónde caen las dos cartas de Dragón Tigre */
export const PDT = { x: .24, z: .325 };
export function panoDT(g, m, CW, CHI) {
  const h = herramientas(g, m), z0 = m.z0, D = '#1c3c78', T = '#96202b'; fondo(g, m, h);
  for (const [s, t, c] of [[-1, 'DRAGÓN', D], [1, 'TIGRE', T]]) { const x = s * PDT.x, z = z0 + PDT.z; h.cuadro(x, z, .22, .2, .012, ORO, .004, c + 'dd'); h.cuadro(x, z - .118, .19, .042, .01, ORO, .003, c); h.tx(t, x, z - .117, .026, '#fff6df'); h.cuadro(x, z, CW + .006, CHI + .006, .008, 'rgba(255,244,214,.8)', .002, 'rgba(0,0,0,.16)'); h.voluta(x + s * .16, z, .17, 0, s); }
  h.tx('VS', 0, z0 + PDT.z, .06, 'oro', 0, 'S Limelight');
  h.tx('DRAGÓN TIGRE', 0, z0 + .482, .082, 'oro', 0, 'S Limelight'); for (const s of [-1, 1]) h.voluta(s * .42, z0 + .492, .2, 0, s); h.tx('GANA LA CARTA MÁS ALTA  ·  EL AS ES LA MÁS BAJA', 0, z0 + .548, .0225, CREMA);
  for (const [s, l] of [[-1, ['SI HAY EMPATE', 'REGRESA LA MITAD']], [1, ['EMPATE 11 A 1', 'MISMO PALO 50 A 1']]]) l.forEach((t, k) => h.tx(t, s * 1.17, z0 + .11 + k * .036, k % 2 ? .021 : .024, k % 2 ? CREMA : ORO));
  const n = m.th.length, C = { d: ['DRAGÓN', D, .031, '1 A 1'], t: ['TIGRE', T, .031, '1 A 1'], e: ['EMPATE', '#12694a', .031, '11 A 1'], es: ['EMPATE MISMO PALO', '#8a6417', .02, '50 A 1'] }, NUM = [1, 2, 3, 5, 6, 7, 8];
  for (let i = 0; i < n; i++) { for (const q in CAST) { const [d0, d1, u0, u1] = CAST[q], [t, c, s, sub] = C[q], a = casTh(m, i, u0), b = casTh(m, i, u1), o = orilla(m, (a + b) / 2), gi = Math.atan2(o.nx, o.nz), md = (d0 + d1) / 2, an = Math.hypot(...[0, 1].map(k => punto(m, a, md)[k] - punto(m, b, md)[k])) * .86; h.celda(a, b, d0, d1, c + 'e0'); h.tx(t, ...punto(m, (a + b) / 2, d1 - .036), s, CREMA, gi, '700 S Georgia', an); h.tx(sub, ...punto(m, (a + b) / 2, d0 + .024), .0165, ORO, gi, '700 S Georgia', an); }
    const o = orilla(m, m.th[i]), gi = Math.atan2(o.nx, o.nz), P = punto(m, m.th[i], .072); h.aro(...P, .023, ORO, .0025, '#0c2d3a'); h.tx(NUM[i], ...P, .03, 'oro', gi); }
  for (const t of m.bor) { g.beginPath(); g.moveTo(...punto(m, t, .05)); g.lineTo(...punto(m, t, .482)); g.strokeStyle = ORO; g.lineWidth = .004; g.stroke(); } h.cinta(.482, m.bor[0], m.bor[n], .0045); h.cinta(.105, m.bor[0], m.bor[n], .0045);
}
