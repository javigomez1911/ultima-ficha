// Medidas compartidas por el constructor (Blender) y el juego. Metros; x a la derecha, z hacia el sur.
export const ALTOM = .95; // altura del paño
/** Orilla de una mesa en media luna. th: 0 al centro, ± hacia los lados. Regresa punto y dirección hacia afuera. */
const pot = (v, e) => Math.sign(v) * Math.abs(v) ** e, QO = 2.7; // la mesa de póker es ovalada: th da la vuelta completa
export const orilla = (m, th) => { if (m.forma === 'o') { const s = Math.sin(th), c = Math.cos(th), b = m.b / 2, x = pot(s, 2 / QO), z = pot(c, 2 / QO), nx = pot(x, QO - 1) / m.a, nz = pot(z, QO - 1) / b, q = Math.hypot(nx, nz); return { x: x * m.a, z: m.z0 + b + z * b, nx: nx / q, nz: nz / q }; } const l = m.lado || 0, b = m.b - l, nx = Math.sin(th) / m.a, nz = Math.cos(th) / b, q = Math.hypot(nx, nz); return { x: Math.sin(th) * m.a, z: m.z0 + l + Math.cos(th) * b, nx: nx / q, nz: nz / q }; };
const FB = { a: 1.5, b: 1.11, z0: -.5, lado: .25 }, LB = [-1.1, -.72, -.36, 0, .36, .72, 1.1]; // blackjack: siete lugares sobre la curva
const FC = { a: 1.76, b: 1.27, z0: -.52, lado: .28 }, FH = { a: 1.74, b: 1.47, z0: -.56, lado: .32 };
/** Reparte n lugares iguales sobre la curva, medidos a d metros de la orilla. th: centros; bor: divisiones */
const reparte = (F, T, n, d) => { const N = 1200, L = [0], p = t => { const o = orilla(F, t); return [o.x - o.nx * d, o.z - o.nz * d]; }; let a = p(-T); for (let k = 1; k <= N; k++) { const b = p(-T + 2 * T * k / N); L.push(L[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); a = b; } const en = u => { const q = u * L[N]; let k = 1; while (L[k] < q - 1e-9) k++; return +(-T + 2 * T * (k - (L[k] - q) / (L[k] - L[k - 1])) / N).toFixed(4); }, e = Array.from({ length: 2 * n + 1 }, (_, k) => k <= n ? en(k / (2 * n)) : 0); for (let k = n + 1; k <= 2 * n; k++) e[k] = -e[2 * n - k]; e[n] = 0; return { th: e.filter((_, k) => k % 2), bor: e.filter((_, k) => !(k % 2)) }; };
const LC = reparte(FC, 1.42, 7, .34), LH = reparte(FH, 1.36, 6, .3);
const media = (x, z, F, th, bor) => ({ x, z, forma: 'd', ...F, th, bor, as: th.map(t => { const o = orilla(F, t); return [+(o.x + o.nx * .4).toFixed(3), +(o.z + o.nz * .4).toFixed(3), +Math.atan2(-o.nx, -o.nz).toFixed(3)]; }), dealer: [0, F.z0 - .36] });
const oval = (x, z) => { const F = { a: 1.56, b: 1.56, z0: -.78 }, T = [-2.2, -1.36, -.45, .45, 1.36, 2.2]; return { ...media(x, z, F, T, []), forma: 'o', as: T.map(t => { const o = orilla({ ...F, forma: 'o' }, t); return [+(o.x + o.nx * .42).toFixed(3), +(o.z + o.nz * .42).toFixed(3), +Math.atan2(-o.nx, -o.nz).toFixed(3)]; }), dealer: [0, F.z0 - .42] }; };
const dad = (x, z) => ({ x, z, forma: 'r', x0: -1.4, x1: 1.4, z0: -.72, z1: .72, as: [...[-1.04, -.52, 0, .52, 1.04].map(x => [x, 1.16, Math.PI]), [1.86, .2, -Math.PI / 2], [-1.86, .2, Math.PI / 2]], dealer: [0, -1.08] });
const rul = (x, z) => ({ x, z, forma: 'r', x0: -2, x1: 2.1, z0: -.68, z1: .68, as: [...[-1.75, -1.05, -.35, .35, 1.05, 1.75].map(x => [x, 1.12, Math.PI]), [2.55, -.32, -Math.PI / 2], [2.55, .4, -Math.PI / 2]], dealer: [-.58, -1.04] });
/** forma: 'd' media luna (a: medio ancho, b: fondo) o 'r' rectángulo. as: lugares [x, z, giro] vistos desde la mesa */
/** Dos mesas por juego: la de entrada junto al pasillo y la de límite alto (…2) hacia el muro */
export const MESA = { r: rul(-7.4, 2.7), b: media(7, 2.7, FB, LB), c: media(-7.2, -5, FC, LC.th, LC.bor), h: media(7.2, -5, FH, LH.th, LH.bor), r2: rul(-13.9, 2.7), b2: media(13.6, 2.7, FB, LB), c2: media(-13.8, -5, FC, LC.th, LC.bor), h2: media(13.8, -5, FH, LH.th, LH.bor),
  p: oval(-24.6, 3.1), p2: oval(-24.6, -4.7), t: media(21.9, -4.7, FC, LC.th, LC.bor), t2: media(27.6, -4.7, FC, LC.th, LC.bor), d: dad(21.9, 3.2), d2: dad(27.6, 3.2) };
/** Salones a los lados: póker al poniente (s -1), Dragón Tigre y Dados al oriente (s 1). van: el arco de entrada, de z a z */
export const SALON = { x0: 18.3, x1: 31, z0: -8, z1: 6.2, alto: 5, van: [-3.1, 1.3], arco: 3.5 };
export const CASINO = { x0: -18, x1: 18, z0: -27, z1: 10, alto: 6.2, puerta: [0, 9.2], caja: [15.1, 7.8] };
/** Foro de Crazy Time: centro de la rueda, radio y las doce butacas [x, z, giro] */
export const FORO = { x: 0, y: 3.05, z: -25.3, r: 1.95, as: [[6.3, .46, 5], [7.7, .56, 7]].flatMap(([r, ap, n]) => Array.from({ length: n }, (_, i) => { const t = (i / (n - 1) - .5) * 2 * ap; return [+(Math.sin(t) * r).toFixed(3), +(-25 + Math.cos(t) * r).toFixed(3), +(Math.atan2(-Math.sin(t), -Math.cos(t))).toFixed(3)]; })) };
const PINT = ['#c9543a', '#e0a83c', '#3f8f8c', '#d98a86', '#7a9a5b', '#e5d9bd', '#4f73a8', '#b8623f', '#cfc3a4', '#a84d5b', '#dcb565', '#5d9c9a'];
/** Casas: [x, z, ancho, hacia dónde mira, pisos, color, número, calle] con x,z en la esquina izquierda vista de frente */
export const CASAS = (() => {
  const l = [], c = i => PINT[(i * 5 + 2) % PINT.length]; let k = 0; const an = [8, 9, 7.5, 8.5, 9];
  let x = -26; k = 1; for (let i = 1; i < 5; i++) { x -= an[i]; l.push([x, -8.5, an[i], 'S', 1 + (k % 3 !== 1), c(k++), 101 + i * 2 + (i > 2 ? 4 : 0), 0]); }
  x = 43; for (let i = 0; i < 2; i++) { l.push([x, -8.5, an[i], 'S', 1 + (k % 2), c(k++), 131 + i * 6, 0]); x += an[i]; }
  x = -20; for (let i = 0; i < 4; i++) { l.push([x, 8.5, an[i + 1], 'N', 1 + (k % 3 !== 0), c(k++), 102 + i * 4, 0]); x -= an[i + 1]; }
  x = 28; k++; for (let i = 1; i < 4; i++) { x += an[i]; l.push([x, 8.5, an[i], 'N', 1 + (k % 2), c(k++), 124 + i * 4, 0]); }
  let z = 20.5; for (let i = 0; i < 4; i++) { l.push([-6.5, z + an[i], an[i], 'E', 1 + (k % 3 !== 2), c(k++), 11 + i * 8, 1]); z += an[i]; }
  z = 20.5; for (let i = 0; i < 4; i++) { l.push([6.5, z, an[i + 1], 'W', i === 3 ? 3 : 1 + (k % 2), i === 3 ? '#e0a48a' : c(k), 12 + i * 8, 1]); k++; z += an[i + 1]; }
  return l;
})();
export const CALLES = ['Calle Mirador', 'Avenida del Puerto'];
const D = { S: [1, 0, 0, 1], N: [-1, 0, 0, -1], E: [0, -1, 1, 0], W: [0, 1, -1, 0] }; // a lo largo (x, z), hacia afuera (x, z)
export const marco = ([x, z, , d]) => { const [ux, uz, nx, nz] = D[d]; return { p: (u, n) => [x + ux * u + nx * n, z + uz * u + nz * n], n: [nx, nz], giro: Math.atan2(nx, nz) }; };
/** Dónde se deja el paquete de cada casa */
/** La Percha ocupa la primera casa de la avenida: ahí no se entregan paquetes */
export const LOCAL = 11;
/** Y Los Pits, la de enfrente: un taller de dos bahías. Los carros entran de frente, viendo al oriente */
export const TALLER = 12;
export const PUERTAS = CASAS.filter(c => c[6] !== LOCAL && c[6] !== TALLER).map(c => { const m = marco(c), u = c[2] * .24; return { num: c[6], calle: CALLES[c[7]], p: m.p(u, .9), giro: m.giro }; });
/** p: dónde se para uno para trabajar. pu: los dos puestos. le: dónde flota su nombre */
/** Orillas del malecón: nadie sale caminando del pueblo */
export const BORDE = [[-18.5, 52, -17, 67, 2], [17, 52, 18.5, 67, 2]];
export const PUEBLO = { casino: [0, -13], tacos: { p: [13, 7.2], pu: [[11, 10.35], [15, 10.35]] }, autos: { p: [32, -7.2], pu: [[28, -13.5], [36, -13.5]] }, cajas: { p: [-13, 7.2], pu: [[-9.2, 10.1], [-16.9, 10.1]] }, taxi: { p: [17.2, -7], co: [18.6, -3.5] }, luz: { p: [-20.6, -7.4], pu: [[-23.2, -12.2], [-18.6, -12.2]] }, nieve: { p: [24, 7.2], pu: [[22.4, 10.2], [25.6, 10.2]] }, pesca: { p: [11, 63.4], pu: [[-1.0, 85.6], [1.0, 85.6]] }, pits: { p: [5.5, 25], pu: [[10.4, 22.85], [10.4, 27.15]] }, ropa: { p: [-5.6, 27.1], pr: [-9.3, 22.6, 0] }, elote: { p: [5.2, -7.0] }, dogos: { p: [-9.5, -6.7] }, hotel: { p: [5.2, 50] }, gas: { p: [-77, 9.6], pu: [[-83, 12.7], [-71, 12.7]] }, obra: { p: [-138, -7], pu: [[-139.2, -9.8], [-136.8, -9.8]] }, pizza: { p: [-98.4, 7.2], pu: [[-95.4, 11.7], [-101.4, 11.7]] }, posada: { p: [-136, 7.2] }, malecon: { x: 17, z0: 57, z1: 66, mu: 2.2, z2: 88 }, inicio: [0, 2] };
/** El barrio Los Pinos, al poniente. av: el centro de su avenida. casas: como CASAS. Los locales van en PUEBLO, como los demás */
export const BARRIO = { x0: -186, x1: -62, z0: -67, z1: 57, av: -118, glor: [-174, 0, 11], fondo: [-118, -57, 9], torre: [-111.4, -8.5, 18, 14], gas: [-91, 5, -63, 20], obra: [-150, -36, -126, -8.5], parque: [-91, -36, -63, -8.5], hotel: [-126, 8.5, 20, 13.5], resi: [-168, -12, 16], pizza: [-92.4, 8.5, 12], plaza: [-132, 52, -104, 66],
  casas: [[-104.4, 8.5, 7, 'N', 2, '#5d9c9a', 201, 0], [-146, 8.5, 8, 'N', 1, '#e0a83c', 214, 0], [-154, 8.5, 8.5, 'N', 2, '#a84d5b', 218, 0],
    [-111.4, -48.5, 8.5, 'W', 2, '#dcb565', 48, 1], [-111.4, -40, 8, 'W', 1, '#4f73a8', 42, 1], [-111.4, -32, 8, 'W', 2, '#c9543a', 36, 1], [-124.6, -38, 8, 'E', 2, '#7a9a5b', 41, 1], [-124.6, -46, 7.5, 'E', 1, '#d98a86', 47, 1],
    [-111.4, 20.5, 8.5, 'W', 2, '#3f8f8c', 20, 1], [-111.4, 29, 9, 'W', 1, '#e5d9bd', 26, 1], [-111.4, 38, 8, 'W', 2, '#b8623f', 32, 1], [-124.6, 32.5, 8.5, 'E', 1, '#cfc3a4', 23, 1], [-124.6, 41, 8.5, 'E', 2, '#c9543a', 29, 1], [-124.6, 49, 8, 'E', 2, '#4f73a8', 35, 1]],
  dep: { estudio: [-106.08, 7.6, Math.PI], loft: [-102.4, -7.6, 0], resi: [-160, -11.1, 0] } };
/** La Costera: circuito cerrado al oriente. p: el centro cada 2.5 m, en el sentido de la marcha; s: metros recorridos; an: medio ancho; meta: índice de la salida */
export const PISTA = (() => {
  const C = [[104, -30], [104, 0], [104, 22], [110, 40], [126, 49], [150, 50], [178, 49], [200, 45], [209, 30], [200, 16], [180, 13], [160, 20], [142, 22], [130, 10], [138, -6], [158, -9], [182, -8], [203, -14], [210, -32], [200, -48], [178, -50], [160, -38], [144, -34], [130, -44], [116, -52], [106, -46]], n = C.length, f = [];
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [C[(i + n - 1) % n], C[i], C[(i + 1) % n], C[(i + 2) % n]]; for (let k = 0; k < 40; k++) { const t = k / 40, h = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); f.push([h(0), h(1)]); } }
  const L = [0]; for (let i = 1; i <= f.length; i++) { const a = f[i - 1], b = f[i % f.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const T = L[f.length], N = Math.round(T / 2.5), p = []; for (let i = 0, k = 0; i < N; i++) { const s = i * T / N; while (L[k + 1] < s) k++; const u = (s - L[k]) / (L[k + 1] - L[k]), a = f[k], b = f[(k + 1) % f.length]; p.push([+(a[0] + (b[0] - a[0]) * u).toFixed(3), +(a[1] + (b[1] - a[1]) * u).toFixed(3)]); }
  let meta = 0; p.forEach((q, i) => { if (q[0] < 105 && Math.abs(q[1] + 14) < Math.abs(p[meta][1] + 14)) meta = i; }); return { p, L: +T.toFixed(1), paso: T / N, an: 5, meta };
})();
/** El campo que rodea la pista: por dentro de su barda se puede andar */
/** Banco Mirador. caja: donde se para quien va a la ventanilla; cred: frente al escritorio de crédito */
export const BANCO = { x0: 62.8, x1: 77, z0: 8.62, z1: 23.2, y: .43, caja: [66.9, 16.1], cred: [72.9, 16.6], puerta: [69.9, 11.5] };
export const COSTA = { x0: 62, x1: 222, z0: -66, z1: 58, agencia: { p: [77, -11.4], gira: [77, -18.6], lados: [[69.8, -20.4, .55], [84.2, -20.4, -.55]] }, curva: { p: [85, 7.3] }, tablero: [96.4, -22] };
/** La Recta: arrancones, detrás de la barda norte del circuito. x: de dónde a dónde hay asfalto; sal y meta: las dos líneas; car: el centro de cada carril; cas: la caseta donde uno se apunta; cam: el camino que llega desde el circuito */
export const RECTA = { x: [62, 900], z: [-84, -74], sal: 90, meta: 810, arcos: [270, 450, 630], anun: [[200, 0], [325, 1], [390, 2], [505, 0], [575, 1], [700, 2]], car: [-76.6, -81.4], cas: [83.4, -70.6], patio: [64, -74.2, 88, -66], cam: [[72.5, -66.2, 79.5, -31], [72.5, -38, 99.4, -31]], arbol: 93.5, lug: [[66.4, -69.6, 0], [69.2, -69.6, 0]] };
if (typeof process !== 'undefined' && process.argv?.[2] === 'json') console.log(JSON.stringify({ PISTA, COSTA, RECTA, BARRIO, BANCO, MESA, SALON, FORO, CASINO, CASAS, PUERTAS, PUEBLO, ALTOM, LOCAL, TALLER }));
/** Donde puede salir una moneda de plata. Se calcula con herramientas/monedas.mjs */
export const MONEDA = [[0.5,-8],[-1.5,87],[-58.5,7.5],[58.5,7.5],[6,39.5],[32.5,-10.5],[-27,8],[-16,60.5],[16,65],[-3.5,16.5],[18.5,8],[-42.5,-8],[39,8],[-18,-8],[50,-8],[-1,69.5],[-43,8],[-58,-8],[-6,49],[16,-7],[-5,30.5],[6,55.5],[-13.5,7],[6,24.5],[-30,-5.5],[6,9],[28.5,4.5],[58.5,-2.5],[49,8],[-3,58.5],[-8.5,-10.5],[-35.5,2],[-4,40],[1.5,78.5],[6.5,64.5],[41.5,-10.5],[24,-10],[-8.5,65],[8.5,-10.5],[5.5,47.5],[-6,9],[4.5,16.5],[14.5,57.5],[-12,54]];
