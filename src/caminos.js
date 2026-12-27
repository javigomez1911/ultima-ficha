// Historial de baccarat: cuentas y los cinco caminos que lleva un casino. Sólo cuentan lo que ya salió: no adivinan lo que sigue.
// Cada mano es un texto: ganador (j, b, e), p si hubo pareja de Jugador, q si hubo pareja de Banca, y 8 o 9 si ganó con natural.
export const FILAS = 6;
export const anota = (g, pj, pb, nat) => g + (pj ? 'p' : '') + (pb ? 'q' : '') + (nat || '');
export const lee = s => ({ g: s[0], pj: s.includes('p'), pb: s.includes('q'), nat: +(s.match(/[89]/)?.[0] || 0) });
export function cuentas(h) { const c = { n: h.length, j: 0, b: 0, e: 0, pj: 0, pb: 0, nat: 0 }; for (const s of h) { const x = lee(s); c[x.g]++; if (x.pj) c.pj++; if (x.pb) c.pb++; if (x.nat) c.nat++; } return c; }
/** Camino grande por rachas: una columna por racha. Los empates se marcan sobre la mano anterior. */
export function rachas(h) {
  const C = []; let ini = 0; for (const s of h) { const x = lee(s), c = C[C.length - 1]; if (x.g === 'e') { if (c) c[c.length - 1].e++; else ini++; continue; } const m = { g: x.g, pj: x.pj, pb: x.pb, nat: x.nat, e: 0 }; if (c && c[0].g === x.g) c.push(m); else { if (!c) m.e = ini; C.push([m]); } } return C;
}
/** Caminos derivados. k = 1 ojo grande, 2 chico, 3 cucaracha. 'r' rojo: se repite el patrón; 'a' azul: cambió. Regresa rachas de un color. */
export function derivado(C, k) {
  const L = C.map(c => c.length), o = []; for (let c = k; c < C.length; c++) for (let f = c === k ? 1 : 0; f < L[c]; f++) o.push(f === 0 ? (L[c - 1] === L[c - 1 - k] ? 'r' : 'a') : (L[c - k] === f ? 'a' : 'r'));
  const R = []; for (const x of o) { const u = R[R.length - 1]; if (u && u[0] === x) u.push(x); else R.push([x]); } return R;
}
/** Acomoda rachas en una cuadrícula de seis filas; si no caben hacia abajo doblan a la derecha (la cola del dragón). Regresa [x, y, marca]. */
export function acomoda(C) {
  const oc = new Set(), o = []; let ini = -1; for (const c of C) { let x = ini + 1; while (oc.has(x + ',0')) x++; ini = x; let y = 0, dobla = false; for (let i = 0; i < c.length; i++) { if (i) { if (!dobla && y + 1 < FILAS && !oc.has(x + ',' + (y + 1))) y++; else { dobla = true; x++; } } oc.add(x + ',' + y); o.push([x, y, c[i]]); } } return o;
}
/** Qué marca caería en cada camino derivado si la siguiente mano la gana `g` */
export const pregunta = (h, g) => { const C = rachas([...h, g]), A = rachas(h); return [1, 2, 3].map(k => { const n = derivado(C, k).flat(), v = derivado(A, k).flat(); return n.length > v.length ? n[n.length - 1] : null; }); };

/* ---------- dibujo ---------- */
const AZ = '#1f5fd0', RO = '#d3222f', VE = '#1d8f4e', PAPEL = '#fbf7ec', RAYA = '#d9d0ba', P2 = Math.PI * 2;
function papel(g, x, y, w, h, c, s = 1) { const nx = Math.floor(w / c + .01), ny = Math.floor(h / c + .01); g.fillStyle = PAPEL; g.fillRect(x, y, nx * c, ny * c); g.strokeStyle = RAYA; g.lineWidth = Math.max(.6, c * .035); g.beginPath(); for (let i = 0; i <= nx; i += s) { g.moveTo(x + i * c, y); g.lineTo(x + i * c, y + ny * c); } for (let i = 0; i <= ny; i += s) { g.moveTo(x, y + i * c); g.lineTo(x + nx * c, y + i * c); } g.stroke(); return nx; }
const punto = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, P2); g.fill(); };
/** Plato de cuentas: una mano por casilla, de arriba hacia abajo */
export const LDT = { j: 'D', b: 'T', e: 'E' }; export function plato(g, h, x, y, w, c, L) { const n = papel(g, x, y, w, c * FILAS, c), col = Math.ceil(h.length / FILAS), q = Math.max(0, col - n) * FILAS; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${c * .56}px Archivo`; h.slice(q).forEach((s, i) => { const m = lee(s), X = x + (Math.floor(i / FILAS) + .5) * c, Y = y + (i % FILAS + .5) * c; punto(g, X, Y, c * .42, { j: AZ, b: RO, e: VE }[m.g]); g.fillStyle = '#fff'; g.fillText(L ? L[m.g] : m.g.toUpperCase(), X, Y + c * .03); if (m.pb) punto(g, X - c * .31, Y - c * .31, c * .13, RO), aro(g, X - c * .31, Y - c * .31, c * .13); if (m.pj) punto(g, X + c * .31, Y + c * .31, c * .13, AZ), aro(g, X + c * .31, Y + c * .31, c * .13); }); }
const aro = (g, x, y, r) => { g.strokeStyle = '#fff'; g.lineWidth = r * .35; g.beginPath(); g.arc(x, y, r, 0, P2); g.stroke(); };
const corre = (l, n) => { const d = Math.max(0, l.reduce((m, q) => Math.max(m, q[0]), -1) - n + 2); return l.map(([x, y, m]) => [x - d, y, m]).filter(q => q[0] >= 0); };
export function grande(g, h, x, y, w, c) {
  const n = papel(g, x, y, w, c * FILAS, c), l = corre(acomoda(rachas(h)), n); for (const [a, b, m] of l) { const X = x + (a + .5) * c, Y = y + (b + .5) * c; g.strokeStyle = m.g === 'j' ? AZ : RO; g.lineWidth = c * .15; g.beginPath(); g.arc(X, Y, c * .35, 0, P2); g.stroke(); if (m.pb) punto(g, X - c * .3, Y - c * .3, c * .13, RO); if (m.pj) punto(g, X + c * .3, Y + c * .3, c * .13, AZ); if (m.e) { g.strokeStyle = VE; g.lineWidth = c * .13; g.beginPath(); g.moveTo(X - c * .28, Y + c * .28); g.lineTo(X + c * .28, Y - c * .28); g.stroke(); if (m.e > 1) { g.fillStyle = VE; g.font = `800 ${c * .55}px Archivo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m.e, X, Y); } } }
  if (!l.length && h.length) { g.fillStyle = VE; g.font = `800 ${c * .7}px Archivo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(h.length, x + c / 2, y + c / 2); }
}
export function marca(g, k, m, X, Y, c) { const q = m === 'r' ? RO : AZ; if (k === 1) { g.strokeStyle = q; g.lineWidth = c * .18; g.beginPath(); g.arc(X, Y, c * .32, 0, P2); g.stroke(); } else if (k === 2) punto(g, X, Y, c * .4, q); else { g.strokeStyle = q; g.lineWidth = c * .2; g.beginPath(); g.moveTo(X - c * .34, Y + c * .34); g.lineTo(X + c * .34, Y - c * .34); g.stroke(); } }
export function derivada(g, h, k, x, y, w, c) { const n = papel(g, x, y, Math.floor(w / c / 2 + .01) * 2 * c, c * FILAS, c, 2); for (const [a, b, m] of corre(acomoda(derivado(rachas(h), k)), n)) marca(g, k, m, x + (a + .5) * c, y + (b + .5) * c, c); }
