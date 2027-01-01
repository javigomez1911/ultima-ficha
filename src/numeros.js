// Cantidades legibles, de unas cuantas fichas a billones. Un billón son un millón de millones.
const es = (x, d) => x.toLocaleString('es-MX', { maximumFractionDigits: d }), baja = (n, u) => { const x = n / u, d = x >= 1000 ? 0 : x >= 100 ? 1 : 2; return Math.floor(x * 10 ** d + 1e-9) / 10 ** d; };
/** Corta para casillas y botones. Siempre redondea hacia abajo: nunca promete de más */
export function corto(n) { if (n >= 1e12) { const x = baja(n, 1e12); return es(x, 2) + (x === 1 ? ' billón' : ' billones'); } if (n >= 1e9) return es(baja(n, 1e9), 2) + ' mil M'; if (n >= 1e6) return es(baja(n, 1e6), 2) + ' M'; return n >= 1e4 ? es(Math.floor(n / 100) / 10, 1) + ' mil' : es(Math.floor(n), 0); }
/** Completa mientras quepa en un renglón */
export const media = n => n >= 1e8 ? corto(n) : es(Math.floor(n), 0);
/** Para cuadros de ancho fijo: nunca pasa de siete letras. Redondea hacia abajo */
export const chica = n => n < 1e5 ? es(Math.floor(n), 0) : n < 1e6 ? Math.floor(n / 1e3) + ' mil' : n < 1e9 ? es(Math.floor(n / (n < 1e8 ? 1e5 : 1e6)) / (n < 1e8 ? 10 : 1), 1) + ' M' : corto(n);
/** Cuatro cantidades redondas para dar o apostar con lo que alguien trae: de chica a grande */
export function rapidas(t) { const l = []; if (t >= 1) { const u = 10 ** Math.max(0, Math.floor(Math.log10(t)) - 2); for (const f of [1, 5, 10, 50]) if (u * f < t) l.push(u * f); } return l; }
/** Escribe la cantidad adentro de una ficha: el número grande y su unidad abajo, a la medida del círculo */
export function enFicha(b, t) { const [a, ...u] = t.split(' '), x = u.join(' '); b.replaceChildren(a); if (x) { const s = document.createElement('small'); s.textContent = x; if (x.length > 5) s.className = 'l'; b.append(s); } }
