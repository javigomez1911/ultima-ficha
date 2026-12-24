// Medidas compartidas por el constructor (Blender) y el juego. Metros; x a la derecha, z hacia el sur.
export const ALTOM = .95; // altura del paño
const arco = (n, a, b, z0, ap = 1.18) => Array.from({ length: n }, (_, i) => { const t = (i / (n - 1) - .5) * 2 * ap, x = Math.sin(t) * a, z = z0 + Math.cos(t) * b; return [+x.toFixed(3), +z.toFixed(3), +Math.atan2(-Math.sin(t) * b, -Math.cos(t) * a).toFixed(3)]; });
/** Orilla de una mesa en media luna. th: 0 al centro, ± hacia los lados. Regresa punto y dirección hacia afuera. */
export const orilla = (m, th) => { const l = m.lado || 0, b = m.b - l, nx = Math.sin(th) / m.a, nz = Math.cos(th) / b, q = Math.hypot(nx, nz); return { x: Math.sin(th) * m.a, z: m.z0 + l + Math.cos(th) * b, nx: nx / q, nz: nz / q }; };
const FB = { a: 1.5, b: 1.11, z0: -.5, lado: .25 }, LB = [-1.1, -.72, -.36, 0, .36, .72, 1.1]; // blackjack: siete lugares sobre la curva
/** forma: 'd' media luna (a: medio ancho, b: fondo) o 'r' rectángulo. as: lugares [x, z, giro] vistos desde la mesa */
export const MESA = {
  r: { x: -7, z: 2.6, forma: 'r', x0: -2, x1: 2.1, z0: -.68, z1: .68, as: [...[-1.75, -1.05, -.35, .35, 1.05, 1.75].map(x => [x, 1.12, Math.PI]), [2.55, -.32, -Math.PI / 2], [2.55, .4, -Math.PI / 2]], dealer: [.3, -1.05] },
  b: { x: 6.6, z: 2.6, forma: 'd', ...FB, th: LB, as: LB.map(t => { const o = orilla(FB, t); return [+(o.x + o.nx * .4).toFixed(3), +(o.z + o.nz * .4).toFixed(3), +Math.atan2(-o.nx, -o.nz).toFixed(3)]; }), dealer: [0, -.94] },
  c: { x: -7, z: -3.4, forma: 'd', a: 1.65, b: .92, z0: -.42, as: arco(7, 2.03, 1.3, -.42, 1.24), dealer: [0, -.86] },
  h: { x: 6.6, z: -3.4, forma: 'd', a: 1.4, b: .95, z0: -.42, as: arco(6, 1.78, 1.33, -.42), dealer: [0, -.86] },
};
export const CASINO = { x0: -13, x1: 13, z0: -10, z1: 10, alto: 5, puerta: [0, 9.2], caja: [10.2, 7.8] };
const PINT = ['#c9543a', '#e0a83c', '#3f8f8c', '#d98a86', '#7a9a5b', '#e5d9bd', '#4f73a8', '#b8623f', '#cfc3a4', '#a84d5b', '#dcb565', '#5d9c9a'];
/** Casas: [x, z, ancho, hacia dónde mira, pisos, color, número, calle] con x,z en la esquina izquierda vista de frente */
export const CASAS = (() => {
  const l = [], c = i => PINT[(i * 5 + 2) % PINT.length]; let k = 0; const an = [8, 9, 7.5, 8.5, 9];
  let x = -18; for (let i = 0; i < 5; i++) { x -= an[i] - .0; l.push([x, -8.5, an[i], 'S', 1 + (k % 3 !== 1), c(k++), 101 + i * 2 + (i > 2 ? 4 : 0), 0]); }
  x = 43; for (let i = 0; i < 2; i++) { l.push([x, -8.5, an[i], 'S', 1 + (k % 2), c(k++), 131 + i * 6, 0]); x += an[i]; }
  x = -20; for (let i = 0; i < 4; i++) { l.push([x, 8.5, an[i + 1], 'N', 1 + (k % 3 !== 0), c(k++), 102 + i * 4, 0]); x -= an[i + 1]; }
  x = 20; for (let i = 0; i < 4; i++) { x += an[i]; l.push([x, 8.5, an[i], 'N', 1 + (k % 2), c(k++), 124 + i * 4, 0]); }
  let z = 20.5; for (let i = 0; i < 4; i++) { l.push([-6.5, z + an[i], an[i], 'E', 1 + (k % 3 !== 2), c(k++), 11 + i * 8, 1]); z += an[i]; }
  z = 20.5; for (let i = 0; i < 4; i++) { l.push([6.5, z, an[i + 1], 'W', 1 + (k % 2), c(k++), 12 + i * 8, 1]); z += an[i + 1]; }
  return l;
})();
export const CALLES = ['Calle Mirador', 'Avenida del Puerto'];
const D = { S: [1, 0, 0, 1], N: [-1, 0, 0, -1], E: [0, -1, 1, 0], W: [0, 1, -1, 0] }; // a lo largo (x, z), hacia afuera (x, z)
export const marco = ([x, z, , d]) => { const [ux, uz, nx, nz] = D[d]; return { p: (u, n) => [x + ux * u + nx * n, z + uz * u + nz * n], n: [nx, nz], giro: Math.atan2(nx, nz) }; };
/** Dónde se deja el paquete de cada casa */
export const PUERTAS = CASAS.map(c => { const m = marco(c), u = c[2] * .24; return { num: c[6], calle: CALLES[c[7]], p: m.p(u, .9), giro: m.giro }; });
export const PUEBLO = { casino: [0, -13], tacos: { p: [13, 7.2], pu: [[11, 10.35], [15, 10.35]] }, autos: { p: [32, -7.2], pu: [[28, -13.5], [36, -13.5]] }, cajas: { p: [-13, 7.2] }, inicio: [0, 2] };
if (typeof process !== 'undefined' && process.argv?.[2] === 'json') console.log(JSON.stringify({ MESA, CASINO, CASAS, PUERTAS, PUEBLO, ALTOM }));
