// Los negocios del pueblo: ganan pesos cada segundo, también con el juego cerrado. No tocan nada del casino.
/** costo: lo que vale comprarlo. gana: pesos por minuto en el nivel 1 */
export const NEG = {
  elote: { nom: 'Carrito de elotes', costo: 600, gana: 20 }, nieve: { nom: 'Nevería Copo', costo: 2500, gana: 45 }, tacos: { nom: 'Taquería El Compadre', costo: 6000, gana: 90 },
  autos: { nom: 'Autolavado La Espuma', costo: 12000, gana: 160 }, cajas: { nom: 'Paquetería Rápido', costo: 25000, gana: 290 }, taxi: { nom: 'Sitio Mirador', costo: 45000, gana: 460 },
  luz: { nom: 'Eléctrica Don Volta', costo: 80000, gana: 740 }, pesca: { nom: 'El Anzuelo', costo: 150000, gana: 1250 }, hotel: { nom: 'Hotel Bahía', costo: 400000, gana: 3000 } };
/** Horas que caben en la caja, nivel más alto y minutos que dura el lleno después de un buen turno */
export const CAJA_H = 12, NIVEL = 10, LLENO = 30;
const MIN = 60000;
export const gana = (k, n) => n > 0 ? Math.round(NEG[k].gana * (1 + .5 * (n - 1))) : 0;
/** Lo que cuesta pasar del nivel n al siguiente. Nulo si ya no hay más */
export const costo = (k, n) => n >= NIVEL ? null : n ? Math.round(NEG[k].costo * .6 * 1.45 ** (n - 1) / 50) * 50 : NEG[k].costo;
/** Pesos por minuto de todo lo que tiene una persona */
export const porMin = j => { let s = 0; for (const k in j?.neg || {}) if (NEG[k]) s += gana(k, j.neg[k]); return s; };
/** ¿Está lleno de clientes en este momento? */
export const lleno = (j, k, t) => j.nk === k && j.nx > t;
/** Lo que hay en la caja a la hora t. Un reloj atrasado nunca quita ni da dinero. */
export function enCaja(j, t) {
  if (!j?.neg) return 0; const de = Math.min(j.nc || t, t), min = (t - de) / MIN, p = porMin(j), doble = j.nk && j.neg[j.nk] ? gana(j.nk, j.neg[j.nk]) * Math.max(0, Math.min(t, j.nx || 0) - de) / MIN : 0;
  return Math.max(j.ca || 0, Math.min(p * 60 * CAJA_H, (j.ca || 0) + p * min + doble));
}
/** Cierra cuentas hasta la hora t */
export const corta = (j, t) => { j.ca = enCaja(j, t); j.nc = t; };
/** Deja sólo negocios conocidos con números sanos. Todos empiezan con el carrito heredado. */
export function limpiaN(c, t) {
  const neg = { elote: 1 }, n = (x, m) => Number.isFinite(+x) ? Math.min(m, Math.max(0, +x)) : 0; for (const k in NEG) { const v = Math.floor(n(c?.neg?.[k], NIVEL)); if (v) neg[k] = Math.max(neg[k] || 0, v); }
  const nc = n(c?.nc, 1e14), nk = Object.hasOwn(NEG, c?.nk || '') ? c.nk : null, o = { neg, ca: n(c?.ca, 1e12), nc: nc && nc <= t ? nc : t, nk, nx: nk ? Math.min(n(c?.nx, 1e14), t + LLENO * MIN) : 0 }; o.ca = Math.min(o.ca, porMin(o) * 60 * CAJA_H); return o;
}
