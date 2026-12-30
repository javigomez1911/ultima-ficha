// Los negocios del pueblo: ganan pesos cada segundo, también con el juego cerrado. No tocan nada del casino.
/** costo: lo que vale comprarlo. gana: pesos por minuto en el nivel 1 */
export const NEG = {
  elote: { nom: 'Carrito de elotes', costo: 1200, gana: 1.5 }, nieve: { nom: 'Nevería Copo', costo: 8000, gana: 4 }, tacos: { nom: 'Taquería El Compadre', costo: 22000, gana: 10 },
  autos: { nom: 'Autolavado La Espuma', costo: 55000, gana: 22 }, cajas: { nom: 'Paquetería Rápido', costo: 130000, gana: 46 }, taxi: { nom: 'Sitio Mirador', costo: 280000, gana: 90 },
  luz: { nom: 'Eléctrica Don Volta', costo: 600000, gana: 175 }, pits: { nom: 'Taller Los Pits', costo: 1300000, gana: 340 }, pesca: { nom: 'El Anzuelo', costo: 2700000, gana: 640 }, hotel: { nom: 'Hotel Bahía', costo: 6000000, gana: 1300 } };
/** Nivel más alto, niveles por sucursal, cuánto multiplica cada sucursal nueva y minutos que dura el lleno después de un buen turno */
export const NIVEL = 50, SUC = 10, POR = 2, LLENO = 30;
/** Lo más que guarda la caja. Igual que en base/v6-imperio.sql */
export const CAJA = 1e15;
const MIN = 60000;
/** Sucursales abiertas en el nivel n: una cada diez niveles */
export const sucs = n => n > 0 ? Math.min(NIVEL / SUC, 1 + Math.floor((n - 1) / SUC)) : 0;
const cent = x => Math.round(x * 100) / 100;
export const gana = (k, n) => n > 0 ? cent(NEG[k].gana * (1 + .25 * (n - 1)) * POR ** (sucs(n) - 1)) : 0;
/** Lo que cuesta pasar del nivel n al siguiente. Nulo si ya no hay más */
export const costo = (k, n) => n >= NIVEL ? null : n ? Math.round(NEG[k].costo * .4 * 1.15 ** (n - 1) / 50) * 50 : NEG[k].costo;
/** Cuántos niveles se compran de un jalón (hasta c) con ese dinero, y lo que cuestan */
export function compraN(k, n, c, din = Infinity) { let q = 0, v = 0; while (q < c) { const x = costo(k, n + q); if (x === null || v + x > din) break; v += x; q++; } return { q, v }; }
/** Minutos de lo que ganan todos tus negocios que te llevas por un turno perfecto en uno tuyo */
export const PARTE = 6;
/** Pesos por minuto de todo lo que tiene una persona */
export const porMin = j => { let s = 0; for (const k in j?.neg || {}) if (NEG[k]) s += gana(k, j.neg[k]); return cent(s); };
/** ¿Está lleno de clientes en este momento? */
export const lleno = (j, k, t) => j.nk === k && j.nx > t;
/** Lo que hay en la caja a la hora t. No se llena: junta hasta que se cobre. Un reloj atrasado nunca quita ni da dinero. */
export function enCaja(j, t) {
  if (!j?.neg) return 0; const de = Math.min(j.nc || t, t), min = (t - de) / MIN, p = porMin(j), doble = j.nk && j.neg[j.nk] ? gana(j.nk, j.neg[j.nk]) * Math.max(0, Math.min(t, j.nx || 0) - de) / MIN : 0;
  return Math.max(j.ca || 0, Math.min(CAJA, (j.ca || 0) + p * min + doble));
}
/** Cierra cuentas hasta la hora t */
export const corta = (j, t) => { j.ca = enCaja(j, t); j.nc = t; };
/** Deja sólo negocios conocidos con números sanos. Todos empiezan con el carrito heredado. */
export function limpiaN(c, t) {
  const neg = { elote: 1 }, n = (x, m) => Number.isFinite(+x) ? Math.min(m, Math.max(0, +x)) : 0; for (const k in NEG) { const v = Math.floor(n(c?.neg?.[k], NIVEL)); if (v) neg[k] = Math.max(neg[k] || 0, v); }
  const nc = n(c?.nc, 1e14), nk = Object.hasOwn(NEG, c?.nk || '') ? c.nk : null, o = { neg, ca: n(c?.ca, CAJA), nc: nc && nc <= t ? nc : t, nk, nx: nk ? Math.min(n(c?.nx, 1e14), t + LLENO * MIN) : 0 }; return o;
}
/** Lo más que se junta de propinas en un turno. Alcanza para que jugar bien valga hasta el último segundo */
export const PROPINA = 600;
