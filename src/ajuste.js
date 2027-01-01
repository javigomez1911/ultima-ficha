// Ajustes a mano para quien juega sin cuenta: su avance vive sólo en su aparato y la base no lo alcanza. Cada ajuste llega una sola vez. Sólo reglas.
import { NEG, NIVEL, CLIEN, porMin } from './negocios.js';
/** El nombre con el que juega, en clave: así no queda escrito a quién le toca */
export const huellaN = x => { let h = 2166136261; for (const c of String(x || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/** n: número del ajuste. q: a quién. fa: reputación mínima, para que nadie lo reciba sólo por copiar el nombre. hora: lo que ganan sus negocios con clientela */
export const AJUSTE = { n: 1, q: 3086493818, fa: 400, fichas: 30000, pesos: 11000, hora: 7500 };
/** Conserva los negocios que tiene y les mueve el nivel hasta ganar más o menos eso por hora. Baja primero el que más gana */
export function nivela(neg, hora) {
  const o = { elote: 1 }; for (const k in neg) if (NEG[k] && neg[k] > 0) o[k] = Math.min(NIVEL, Math.floor(neg[k])); const g = n => porMin({ neg: n }) * 60, dif = n => Math.abs(g(n) - hora), K = Object.keys(o);
  while (g(o) > hora) { const k = K.filter(k => o[k] > 1).sort((a, b) => o[b] - o[a] || NEG[b].gana - NEG[a].gana)[0]; if (!k) break; o[k]--; }
  for (;;) { let m = null; for (const k of K) for (const d of [1, -1]) if (o[k] + d > 0 && o[k] + d <= NIVEL) { const n = { ...o, [k]: o[k] + d }; if (dif(n) < dif(m || o)) m = n; } if (!m) return o; Object.assign(o, m); }
}
/** Lo guardado, ya ajustado; o null si no le toca */
export function ajusta(e, nom, t, A = AJUSTE) {
  if (!e || huellaN(nom) !== A.q || !((+e.fa || 0) >= A.fa)) return null; const neg = nivela(e.neg, A.hora), cl = {}; for (const k in neg) cl[k] = t + CLIEN * 60000;
  return { ...e, fichas: A.fichas, rg: Math.min(+e.rg || 0, A.fichas), pesos: A.pesos, neg, cl, ca: 0, nc: t, nk: null, nx: 0, pr: null, hc: 0, qb: 0, ...(e.ho ? { ho: { ...e.ho, b: 0, rd: 0 } } : {}), rev: (+e.rev || 0) + 1000 };
}
