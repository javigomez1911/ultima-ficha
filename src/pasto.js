// Qué hay bajo las ruedas en cada punto del pueblo: pista, calle o pasto.
import { PISTA, RECTA, BARRIO } from './planos.js';
const N = PISTA.p.length;
/** Distancia al centro de la pista y tramo más cercano. i: dónde buscar primero */
export function enPista(x, z, i = -1, r = 7) { let m = 1e9, k = 0; const v = q => { const j = (q + N) % N, d = (PISTA.p[j][0] - x) ** 2 + (PISTA.p[j][1] - z) ** 2; if (d < m) { m = d; k = j; } }; if (i < 0) for (let q = 0; q < N; q++) v(q); else for (let q = i - r; q <= i + r; q++) v(q); return [Math.sqrt(m), k]; }
/** El pasto frena; la banqueta, la calle y la pista no */
const enR = ([a, b, c, d], x, z) => x > a && x < c && z > b && z < d;
/** Lo pavimentado del barrio: su avenida, sus dos glorietas, la gasolinera y la entrada de la obra */
const B = BARRIO, enBarrio = (x, z) => Math.abs(z) < 8.7 && x > B.glor[0] || Math.abs(x - B.av) < 7 && z > B.fondo[1] && z < 53 || Math.hypot(x - B.glor[0], z - B.glor[1]) < B.glor[2] + 1 || Math.hypot(x - B.fondo[0], z - B.fondo[1]) < B.fondo[2] + 1 || enR([-91, 5, -63, 20.5], x, z) || enR([-142, -14, -134, -7], x, z);
export const esPasto = (x, z) => { if (z < -30 && (z < -66 ? enR([RECTA.x[0], RECTA.z[0], RECTA.x[1] - 14, RECTA.z[1]], x, z) || enR(RECTA.patio, x, z) : RECTA.cam.some(q => enR(q, x, z)))) return false; if (x < 96 && Math.abs(z) < 8.7) return false; if (x < -62) return !enBarrio(x, z); if (x > 59 && x < 96 && z > -28 && z < 17) return !(x > 65 && x < 89 && z < -8) && !(x > 78 && z > 8 && z < 17); if (x < 59) return Math.abs(z) > 20 && Math.abs(x) > 17 && z < 57; return z < 58 && enPista(x, z)[0] > PISTA.an + 1; };
