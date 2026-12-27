// Los NPCs de la sala de póker. Deciden con sus dos cartas, las de la mesa y lo apostado: nunca reciben cartas ajenas ni el mazo.
import { azar, evalua, valor, palo } from './reglas.js'; import { UNI } from './poker.js';
/** per: modelo; s: qué tan suelto (0 a 1); g: qué tan agresivo; b: cuánto farolea */
export const NPCS = [['Don Chuy', 16, .3, .35, .03], ['Lupita', 3, .5, .6, .09], ['El Güero', 12, .75, .7, .14], ['Doña Mary', 5, .25, .5, .04], ['Toño', 17, .6, .3, .05], ['Paty', 1, .4, .75, .1], ['Beto', 13, .8, .45, .1], ['Chayo', 7, .45, .5, .06], ['Licha', 0, .35, .7, .07], ['El Profe', 18, .3, .65, .08], ['Nacho', 9, .65, .55, .12], ['Karla', 6, .5, .7, .1]].map(([nom, per, s, g, b]) => ({ nom, per, s, g, b }));
const r01 = () => azar(1e6) / 1e6;
/** Fuerza de dos cartas antes del flop, de 0 a 1 (fórmula de Chen) */
export function preflop([a, b]) { let x = valor(a), y = valor(b); if (x < y) [x, y] = [y, x]; const p = v => v === 12 ? 10 : v === 11 ? 8 : v === 10 ? 7 : v === 9 ? 6 : (v + 2) / 2; let c = p(x); if (x === y) return Math.min(1, (Math.max(5, c * 2) + 2) / 21); if (palo(a) === palo(b)) c += 2; const h = x - y - 1; c -= [0, 1, 2, 4][h] ?? 5; if (h < 2 && x < 10) c++; return Math.max(0, (c + 2) / 21); }
/** Probabilidad de ganar contra n manos desconocidas, repartiendo al azar lo que no se ve */
export function equidad(mias, com, n, veces = 160) {
  const ve = new Set([...mias, ...com]), res = []; for (let c = 0; c < 52; c++) if (!ve.has(c)) res.push(c); const fa = 5 - com.length, k = fa + n * 2; let g = 0;
  for (let t = 0; t < veces; t++) { for (let i = 0; i < k; i++) { const j = i + azar(res.length - i); [res[i], res[j]] = [res[j], res[i]]; } const m = [...com, ...res.slice(0, fa)], yo = evalua([...mias, ...m]); let ig = 1, pi = false; for (let q = 0; q < n; q++) { const o = evalua([res[fa + q * 2], res[fa + q * 2 + 1], ...m]); if (o > yo) { pi = true; break; } if (o === yo) ig++; } if (!pi) g += 1 / ig; } return g / veces;
}
/** ve: { c, com, bote, op: opciones, ap, sub, cg, st, riv: rivales vivos, pos: 0 primero … 1 último }. Regresa [acción, monto] */
export function decide(q, ve) {
  const { op, cg, riv, com } = ve, d = r01() * .08 - .04, sube = f => { if (op.min === undefined) return op.pasa ? ['pasa'] : ['paga']; let v = f; if (v > op.max * .62) v = op.max; v = Math.max(op.min, Math.floor(v / UNI / 2) * UNI * 2); return ['sube', v]; };
  if (!com.length) { // antes del flop
    const f = preflop(ve.c) + d + ve.pos * .05, su = ve.sub / cg, en = .5 - q.s * .17, caro = op.paga / Math.max(1, op.paga + ve.st); if (f > .8) return sube(su <= 1 ? cg * (3 + azar(2)) : ve.sub * 3);
    if (su <= 1) { if (f > en + .08 && r01() < .35 + q.g * .6) return sube(cg * (2.5 + azar(3) / 2)); if (op.pasa) return ['pasa']; return f > en ? ['paga'] : ['fuera']; }
    const pide = en + .05 + Math.min(.32, Math.log2(su) * .055) + caro * .16; if (f > pide + .16 && su < 9 && r01() < q.g * .6) return sube(ve.sub * 3); return op.pasa ? ['pasa'] : f > pide ? ['paga'] : ['fuera'];
  }
  // contra quien apuesta fuerte, las manos rivales son mejores que al azar
  const e = equidad(ve.c, com, Math.min(riv, 4)) + d * .6, B = ve.bote, pre = op.paga / Math.max(1, B), od = op.paga / (B + op.paga), jus = 1 / (riv + 1);
  if (op.pasa) { if (e > Math.min(.72, jus + .24) && r01() < .4 + q.g * .55) return sube(B * (.45 + r01() * .4)); if (r01() < q.b * (com.length === 5 ? .8 : 1) && riv <= 2) return sube(B * .5); return ['pasa']; }
  const real = e - Math.min(.2, pre * .17) * (1.2 - q.s * .5); if (e > .84 && r01() < .3 + q.g * .6) return sube(ve.sub * 2 + B * .6); if (real > od + .02) return ['paga']; if (r01() < q.b * .3 && riv === 1 && op.min !== undefined) return sube(ve.sub * 2.6); return ['fuera'];
}
