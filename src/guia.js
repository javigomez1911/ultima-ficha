// «Cómo llegar»: por dónde se camina para llegar a un lugar, y las marcas en el piso que te llevan. El suelo libre se mide con herramientas/mapa.mjs
import SUELO from './suelo.json'; import { esPasto } from './pasto.js';
const { x: X0, z: Z0, an: AN, al: AL } = SUELO, N = AN * AL; let LI = null, HO = null, PA = null;
/** libre, a cuántos metros queda el estorbo más cercano (hasta 6) y dónde hay pasto */
function prepara() {
  if (LI) return; const b = atob(SUELO.b); LI = new Uint8Array(N); HO = new Uint8Array(N).fill(6); PA = new Uint8Array(N); let q = []; for (let k = 0; k < N; k++) { LI[k] = b.charCodeAt(k >> 3) >> (k & 7) & 1; if (!LI[k]) { HO[k] = 0; q.push(k); } else PA[k] = esPasto(X0 + k % AN + .5, Z0 + Math.floor(k / AN) + .5) ? 1 : 0; }
  for (let d = 1; d < 6; d++) { const s = []; for (const k of q) { const i = k % AN; for (const n of [i > 0 ? k - 1 : -1, i < AN - 1 ? k + 1 : -1, k - AN, k + AN]) if (n >= 0 && n < N && HO[n] > d) { HO[n] = d; s.push(n); } } q = s; }
}
const celda = (x, z) => Math.min(AN - 1, Math.max(0, Math.floor(x - X0))) + Math.min(AL - 1, Math.max(0, Math.floor(z - Z0))) * AN;
/** La casilla libre más cercana a un punto: las puertas quedan pegadas a la pared */
function junto(x, z) { const c = celda(x, z); if (LI[c]) return c; const i0 = c % AN, j0 = (c - i0) / AN; let m = -1, md = 1e9; for (let r = 1; r < 14 && m < 0; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const a = i0 + i, b = j0 + j; if (a < 0 || b < 0 || a >= AN || b >= AL || !LI[b * AN + a]) continue; const d = i * i + j * j; if (d < md) { md = d; m = b * AN + a; } } return m; }
/** ¿Se puede ir derecho de una casilla a otra, sin rozar nada ni meterse al pasto si no venía de ahí? */
function derecho(a, b, h) { const ax = a % AN, az = (a - ax) / AN, bx = b % AN, bz = (b - bx) / AN, n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2), p = PA[a] || PA[b]; for (let i = 0; i <= n; i++) { const k = Math.round(ax + (bx - ax) * i / n) + Math.round(az + (bz - az) * i / n) * AN; if (HO[k] < h || PA[k] && !p) return false; } return true; }
/** El camino de (x, z) a (X, Z) como lista de puntos, o null si no se puede. carro: por lo ancho y lo pavimentado */
export function camino(x, z, X, Z, carro = false) {
  prepara(); const s = junto(x, z), f = junto(X, Z); if (s < 0 || f < 0) return null; const G = new Float32Array(N).fill(1e9), P = new Int32Array(N).fill(-1), ya = new Uint8Array(N), fx = f % AN, fz = (f - fx) / AN, H = []; // montículo de [costo, casilla]
  const mete = (c, k) => { let i = H.length; H.push([c, k]); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= c) break; H[i] = H[p]; i = p; } H[i] = [c, k]; }, saca = () => { const r = H[0], u = H.pop(); if (H.length) { let i = 0; for (;;) { let h = 2 * i + 1; if (h >= H.length) break; if (h + 1 < H.length && H[h + 1][0] < H[h][0]) h++; if (H[h][0] >= u[0]) break; H[i] = H[h]; i = h; } H[i] = u; } return r; };
  const est = k => { const i = Math.abs(k % AN - fx), j = Math.abs(Math.floor(k / AN) - fz); return Math.max(i, j) + .414 * Math.min(i, j); }, pi = k => (PA[k] ? carro ? 5 : .7 : 0) + (carro ? Math.max(0, 4 - HO[k]) * 2 : HO[k] < 2 ? .9 : HO[k] < 3 ? .25 : 0); G[s] = 0; mete(est(s), s);
  while (H.length) { const k = saca()[1]; if (ya[k]) continue; ya[k] = 1; if (k === f) break; const i = k % AN, j = (k - i) / AN; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const u = i + a, v = j + b, n = v * AN + u; if (!a && !b || u < 0 || v < 0 || u >= AN || v >= AL || !LI[n] || ya[n] || a && b && !(LI[j * AN + u] && LI[v * AN + i])) continue; const c = G[k] + (a && b ? 1.414 : 1) * (1 + pi(n)); if (c < G[n]) { G[n] = c; P[n] = k; mete(c + est(n), n); } } }
  if (P[f] < 0 && f !== s) return null; const L = []; for (let k = f; k >= 0; k = P[k]) L.push(k); L.reverse(); const o = [L[0]]; for (let i = 0; i < L.length - 1;) { let j = Math.min(L.length - 1, i + 60); while (j > i + 1 && !derecho(L[i], L[j], carro ? 3 : Math.min(2, HO[L[i]], HO[L[j]]))) j--; o.push(L[j]); i = j; }
  return o.map(k => ({ x: X0 + k % AN + .5, z: Z0 + Math.floor(k / AN) + .5 }));
}
export const largo = P => { let d = 0; for (let i = 1; i < P.length; i++) d += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); return d; };
/** Recorta lo que ya se caminó: el camino empieza donde vas. Regresa también qué tanto te saliste */
export function desde(P, x, z) { let m = 0, md = 1e9, q = null; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b.x - a.x, dz = b.z - a.z, t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1))), X = a.x + dx * t, Z = a.z + dz * t, d = Math.hypot(x - X, z - Z); if (d <= md + .01) { md = d; m = i; q = { x: X, z: Z }; } } return { P: q ? [q, ...P.slice(m + 1)] : P, d: md }; }
