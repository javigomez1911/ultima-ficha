// Ajustes a mano para quien juega sin cuenta: su avance vive sólo en su aparato y la base no lo alcanza. Cada ajuste llega una sola vez. Sólo reglas.
import { NEG, NIVEL, CLIEN, porMin } from './negocios.js';
/** El nombre con el que juega, en clave: así no queda escrito a quién le toca */
export const huellaN = x => { let h = 2166136261; for (const c of String(x || '').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/** n: número del ajuste. q: a quién. fichas, pesos: lo más que le queda, contando el baúl. hora: lo más que ganan sus negocios con clientela */
export const AJUSTE = { n: 3, q: 3086493818, fichas: 30000, pesos: 11000, hora: 7500 };
/** Conserva los negocios que tiene y les mueve el nivel hasta ganar más o menos eso por hora. Baja primero el que más gana */
export function nivela(neg, hora) {
  const o = { elote: 1 }; for (const k in neg) if (NEG[k] && neg[k] > 0) o[k] = Math.min(NIVEL, Math.floor(neg[k])); const g = n => porMin({ neg: n }) * 60, dif = n => Math.abs(g(n) - hora), K = Object.keys(o);
  while (g(o) > hora) { const k = K.filter(k => o[k] > 1).sort((a, b) => o[b] - o[a] || NEG[b].gana - NEG[a].gana)[0]; if (!k) break; o[k]--; }
  for (;;) { let m = null; for (const k of K) for (const d of [1, -1]) if (o[k] + d > 0 && o[k] + d <= NIVEL) { const n = { ...o, [k]: o[k] + d }; if (dif(n) < dif(m || o)) m = n; } if (!m) return o; Object.assign(o, m); }
}
/** Lo guardado, ya ajustado; o null si no le toca. Sólo quita, nunca da: quien copie el nombre no gana nada. Se va la casa con su baúl, la caja de los negocios y la deuda */
export function ajusta(e, nom, t, A = AJUSTE) {
  if (!e || huellaN(nom) !== A.q) return null; const { ho, ...r } = e, n = x => Math.max(0, +x || 0), baja = porMin({ neg: e.neg || {} }) * 60 > A.hora, neg = baja ? nivela(e.neg, A.hora) : e.neg, cl = {}; for (const k in neg) cl[k] = t + CLIEN * 60000;
  const fichas = Math.min(n(e.fichas), A.fichas); return { ...r, fichas, rg: Math.min(n(e.rg), fichas), pesos: Math.min(n(e.pesos) + n(ho?.b), A.pesos), neg, ...(baja ? { cl } : {}), ca: 0, nc: t, nk: null, nx: 0, pr: null, hc: 0, qb: 0, rev: n(e.rev) + 1000 };
}
