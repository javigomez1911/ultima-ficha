// Matemáticas del casino: azar criptográfico, cartas, pagos. No sabe nada de pantallas ni de red.
const TAM = 4096, buf = new Uint32Array(TAM); let bi = TAM;
const u32 = () => { if (bi >= TAM) { crypto.getRandomValues(buf); bi = 0; } return buf[bi++]; };
/** Entero parejo de 0 a n-1. Descarta el sobrante para que ningún resultado salga más que otro. */
export function azar(n) { const lim = 4294967296 - (4294967296 % n); let x; do x = u32(); while (x >= lim); return x % n; }
export function barajas(n = 1) { const m = []; for (let d = 0; d < n; d++) for (let c = 0; c < 52; c++) m.push(c); for (let i = m.length - 1; i > 0; i--) { const j = azar(i + 1); [m[i], m[j]] = [m[j], m[i]]; } return m; }
// carta: 0-51. valor 0..12 = 2..As, palo 0 picas, 1 corazones, 2 tréboles, 3 diamantes
export const valor = c => c % 13, palo = c => Math.floor(c / 13), roja = c => palo(c) % 2 === 1;
export const NOMV = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

/* ---------- Ruleta europea ---------- */
export const PLATO = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
export const ROJOS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const R = (a, b, p = 1) => { const l = []; for (let i = a; i <= b; i += p) l.push(i); return l; };
/** Cada apuesta posible: qué números cubre y cuánto paga (a 1). Las de adentro se llaman con sus números: "17", "17-18". */
export const APR = (() => {
  const A = {}, pon = (l, paga) => { A[l.join('-')] = { n: l, paga }; };
  for (let i = 0; i <= 36; i++) pon([i], 35);
  for (let i = 1; i <= 36; i++) { if (i % 3) pon([i, i + 1], 17); if (i <= 33) pon([i, i + 3], 17); if (i % 3 && i <= 33) pon([i, i + 1, i + 3, i + 4], 8); if (i % 3 === 1) { pon([i, i + 1, i + 2], 11); if (i <= 33) pon(R(i, i + 5), 5); } }
  for (const i of [1, 2, 3]) pon([0, i], 17); pon([0, 1, 2], 11); pon([0, 2, 3], 11); pon([0, 1, 2, 3], 8);
  const T = R(1, 36), f = (k, l, paga) => { A[k] = { n: l, paga }; };
  f('rojo', T.filter(x => ROJOS.has(x)), 1); f('negro', T.filter(x => !ROJOS.has(x)), 1); f('par', T.filter(x => x % 2 === 0), 1); f('impar', T.filter(x => x % 2), 1); f('bajo', R(1, 18), 1); f('alto', R(19, 36), 1);
  for (let k = 1; k <= 3; k++) { f('d' + k, R(k * 12 - 11, k * 12), 2); f('c' + k, T.filter(x => (x - k) % 3 === 0), 2); }
  return A;
})();
/** Lo que regresa a la mano del jugador (incluye su apuesta) */
export const pagaRuleta = (k, v, n) => APR[k].n.includes(n) ? v * (APR[k].paga + 1) : 0;

/* ---------- Blackjack ---------- */
export const vbj = c => { const v = valor(c); return v === 12 ? 11 : v >= 8 ? 10 : v + 2; };
export function sumaBJ(cs) { let t = 0, a = 0; for (const c of cs) { const v = vbj(c); t += v; if (v === 11) a++; } while (t > 21 && a) { t -= 10; a--; } return { t, suave: a > 0 }; }
export const esBJ = cs => cs.length === 2 && sumaBJ(cs).t === 21;

/* ---------- Baccarat ---------- */
export const vbac = c => { const v = valor(c); return v === 12 ? 1 : v >= 8 ? 0 : v + 2; };
export const puntos = cs => cs.reduce((s, c) => s + vbac(c), 0) % 10;
export const pideJ = j => puntos(j) <= 5;
/** Tabla real de la tercera carta de la Banca */
export function pideB(b, tercera) { const p = puntos(b); if (tercera === undefined) return p <= 5; const t = vbac(tercera); return p <= 2 || (p === 3 && t !== 8) || (p === 4 && t >= 2 && t <= 7) || (p === 5 && t >= 4 && t <= 7) || (p === 6 && (t === 6 || t === 7)); }
export const ganaBac = (j, b) => { const x = puntos(j), y = puntos(b); return x > y ? 'j' : y > x ? 'b' : 'e'; };
export function pagaBac(z, v, j, b) { const g = ganaBac(j, b); if (z === 'j') return g === 'j' ? v * 2 : g === 'e' ? v : 0; if (z === 'b') return g === 'b' ? v * 2 - v / 20 : g === 'e' ? v : 0; if (z === 'e') return g === 'e' ? v * 9 : 0; const m = z === 'pj' ? j : b; return valor(m[0]) === valor(m[1]) ? v * 12 : 0; }

/* ---------- Póker ---------- */
export const JUGADAS = ['Carta alta', 'Pareja', 'Doble pareja', 'Tercia', 'Escalera', 'Color', 'Full', 'Póker', 'Escalera de color', 'Flor imperial'];
const esc = m => { for (let h = 12; h >= 4; h--) if (((m >> (h - 4)) & 31) === 31) return h; return (m & 0x100f) === 0x100f ? 3 : -1; }; // As-2-3-4-5 termina en 5
/** Mejor mano de 5 a 7 cartas. Mayor número gana. La jugada es Math.floor(r / 2**20). */
export function evalua(cs) {
  const n = new Array(13).fill(0), p = [0, 0, 0, 0], pc = [0, 0, 0, 0]; let m = 0; for (const c of cs) { const v = c % 13, s = (c / 13) | 0; n[v]++; p[s] |= 1 << v; pc[s]++; m |= 1 << v; }
  const arma = (j, ...k) => { let r = j; for (let i = 0; i < 5; i++) r = r * 16 + (k[i] ?? 0); return r; }, tops = (mm, q) => { const l = []; for (let v = 12; v >= 0 && l.length < q; v--) if (mm >> v & 1) l.push(v); return l; };
  for (let s = 0; s < 4; s++) if (pc[s] >= 5) { const e = esc(p[s]); if (e >= 0) return arma(e === 12 ? 9 : 8, e); }
  let c4 = -1, c3 = -1, c2 = -1, d2 = -1, o3 = -1; for (let v = 12; v >= 0; v--) { if (n[v] === 4) c4 = v; else if (n[v] === 3) { if (c3 < 0) c3 = v; else if (o3 < 0) o3 = v; } else if (n[v] === 2) { if (c2 < 0) c2 = v; else if (d2 < 0) d2 = v; } }
  if (c4 >= 0) return arma(7, c4, tops(m & ~(1 << c4), 1)[0]); if (c3 >= 0 && (o3 >= 0 || c2 >= 0)) return arma(6, c3, Math.max(o3, c2));
  for (let s = 0; s < 4; s++) if (pc[s] >= 5) return arma(5, ...tops(p[s], 5)); const e = esc(m); if (e >= 0) return arma(4, e);
  if (c3 >= 0) return arma(3, c3, ...tops(m & ~(1 << c3), 2)); if (d2 >= 0) return arma(2, c2, d2, tops(m & ~(1 << c2) & ~(1 << d2), 1)[0]); if (c2 >= 0) return arma(1, c2, ...tops(m & ~(1 << c2), 3)); return arma(0, ...tops(m, 5));
}
export const jugada = r => Math.floor(r / 1048576), parDe = r => Math.floor(r / 65536) % 16;
export const nomJugada = r => { const j = jugada(r), v = parDe(r), P = ['doses', 'treses', 'cuatros', 'cincos', 'seises', 'sietes', 'ochos', 'nueves', 'dieces', 'jotas', 'reinas', 'reyes', 'ases']; return j === 1 ? `Pareja de ${P[v]}` : j === 3 ? `Tercia de ${P[v]}` : j === 7 ? `Póker de ${P[v]}` : JUGADAS[j]; };
export const ANTE = [1, 1, 1, 1, 1, 2, 3, 10, 20, 100];
/** El dealer califica con pareja de cuatros o mejor */
export const califica = r => jugada(r) > 1 || (jugada(r) === 1 && parDe(r) >= 2);
/** Ante + ir (2 veces el ante) contra el dealer. Regresa lo que vuelve al jugador. */
export function pagaHoldem(ante, mia, suya) { const ir = ante * 2, a = ante * (1 + ANTE[jugada(mia)]); if (!califica(suya)) return a + ir; if (mia > suya) return a + ir * 2; return mia === suya ? ante + ir : 0; }
export function pagaAses(v, cinco) { const r = evalua(cinco), j = jugada(r); const x = j === 9 ? 100 : j === 8 ? 50 : j === 7 ? 40 : j === 6 ? 30 : j === 5 ? 20 : j >= 2 || (j === 1 && parDe(r) === 12) ? 7 : 0; return x ? v * (x + 1) : 0; }
