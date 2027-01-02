// Los negocios del pueblo: ganan pesos cada segundo, también con el juego cerrado. No tocan nada del casino.
/** costo: lo que vale comprarlo. gana: pesos por minuto en el nivel 1 */
export const NEG = {
  elote: { nom: 'Carrito de elotes', costo: 1200, gana: 3 }, dogos: { nom: 'Dogos del Puerto', costo: 4000, gana: 5 }, nieve: { nom: 'Nevería Copo', costo: 9000, gana: 8 }, tacos: { nom: 'Taquería El Compadre', costo: 26000, gana: 17 },
  autos: { nom: 'Autolavado La Espuma', costo: 65000, gana: 36 }, pizza: { nom: 'Pizzería La Leña', costo: 105000, gana: 53 }, cajas: { nom: 'Paquetería Rápido', costo: 160000, gana: 72 }, gas: { nom: 'Gasolinera La Bomba', costo: 250000, gana: 102 }, taxi: { nom: 'Sitio Mirador', costo: 380000, gana: 140 },
  luz: { nom: 'Eléctrica Don Volta', costo: 1150000, gana: 270 }, posada: { nom: 'Hotel Los Pinos', costo: 1750000, gana: 390 }, pits: { nom: 'Taller Los Pits', costo: 2600000, gana: 545 }, pesca: { nom: 'El Anzuelo', costo: 6000000, gana: 1010 }, obra: { nom: 'Constructora La Viga', costo: 9000000, gana: 1400 }, hotel: { nom: 'Hotel Bahía', costo: 14500000, gana: 2050 } };
/** Nivel más alto, niveles por sucursal, cuánto multiplica cada sucursal nueva y minutos que dura el lleno después de un buen turno */
export const NIVEL = 50, SUC = 10, POR = 2, LLENO = 30;
/** Lo más que guarda la caja. Igual que en base/v6-imperio.sql */
export const CAJA = 1e15;
const MIN = 60000;
/** Clientela: un buen turno del giro la deja por medio día. Sin ella el negocio vende la mitad, nunca cero */
export const CLIEN = 12 * 60, POCO = .5;
/** Qué trabajo atiende a cada negocio */
export const GIRO = { elote: 'tacos', dogos: 'tacos', nieve: 'nieve', tacos: 'tacos', autos: 'autos', cajas: 'cajas', taxi: 'taxi', luz: 'luz', pits: 'pits', pesca: 'pesca', hotel: 'taxi', pizza: 'pizza', gas: 'gas', posada: 'taxi', obra: 'obra' };
export const conCl = (j, k, t) => (j?.cl?.[k] || 0) > t;
/** Deja con clientela los negocios de ese oficio */
export const atiende = (j, tr, t) => { const cl = { ...j.cl }; let n = 0; for (const k in j.neg) if (GIRO[k] === tr) { cl[k] = t + CLIEN * MIN; n++; } j.cl = cl; return n; };
/** Sucursales abiertas en el nivel n: una cada diez niveles */
export const sucs = n => n > 0 ? Math.min(NIVEL / SUC, 1 + Math.floor((n - 1) / SUC)) : 0;
const cent = x => Math.round(x * 100) / 100;
export const gana = (k, n) => n > 0 ? cent(NEG[k].gana * (1 + .25 * (n - 1)) * POR ** (sucs(n) - 1)) : 0;
/** Cuánto encarece cada sucursal sus propias mejoras, y cuántas veces cuesta el nivel que la abre: es un local nuevo, no una mejora */
export const CARO = [1, 1.25, 1.5, 1.75, 2], ABRIR = 3;
/** ¿Del nivel n se pasa a una sucursal nueva? */
export const abreS = n => n > 0 && n < NIVEL && n % SUC === 0;
/** Rango que pide la sucursal que sigue: 3, 5, 7 y 9. La reputación se gana jugando, así que una buena noche en el casino ayuda pero no se la salta */
export const pideS = n => abreS(n) ? 2 * (n / SUC) + 1 : 0;
/** Lo que cuesta pasar del nivel n al siguiente. Nulo si ya no hay más */
export const costo = (k, n) => n >= NIVEL ? null : n ? Math.round(NEG[k].costo * .4 * 1.15 ** (n - 1) * CARO[Math.floor(n / SUC)] * (abreS(n) ? ABRIR : 1) / 50) * 50 : NEG[k].costo;
/** Cuántos niveles se compran de un jalón (hasta c) con ese dinero y ese rango, y lo que cuestan */
export function compraN(k, n, c, din = Infinity, r = Infinity) { let q = 0, v = 0; while (q < c) { const x = costo(k, n + q); if (x === null || v + x > din || pideS(n + q) > r) break; v += x; q++; } return { q, v }; }
/** Minutos de lo que ganan todos tus negocios que te llevas por un turno perfecto en uno tuyo */
export const PARTE = 3;
/** Pesos por minuto de todo lo que tiene una persona */
/** Lo que de verdad entra en este momento, según la clientela y lo lleno */
export const porMinYa = (j, t) => { let s = 0; for (const k in j?.neg || {}) if (NEG[k]) s += gana(k, j.neg[k]) * ((conCl(j, k, t) ? 1 : POCO) + (lleno(j, k, t) ? 1 : 0)); return cent(s); };
export const porMin = j => { let s = 0; for (const k in j?.neg || {}) if (NEG[k]) s += gana(k, j.neg[k]); return cent(s); };
/** ¿Está lleno de clientes en este momento? */
export const lleno = (j, k, t) => j.nk === k && j.nx > t;
/** Lo que hay en la caja a la hora t. No se llena: junta hasta que se cobre. Un reloj atrasado nunca quita ni da dinero. */
export function enCaja(j, t) {
  if (!j?.neg) return 0; const de = Math.min(j.nc || t, t), min = (t - de) / MIN, sol = k => Math.max(0, Math.min(t, j.cl?.[k] || 0) - de) / MIN, doble = j.nk && j.neg[j.nk] ? gana(j.nk, j.neg[j.nk]) * Math.max(0, Math.min(t, j.nx || 0) - de) / MIN : 0; let vend = 0; for (const k in j.neg) if (NEG[k]) vend += gana(k, j.neg[k]) * (POCO * min + (1 - POCO) * sol(k));
  return Math.max(j.ca || 0, Math.min(CAJA, (j.ca || 0) + vend + doble));
}
/** Cierra cuentas hasta la hora t */
export const corta = (j, t) => { j.ca = enCaja(j, t); j.nc = t; };
/** Deja sólo negocios conocidos con números sanos. Todos empiezan con el carrito heredado. */
export function limpiaN(c, t) {
  const neg = { elote: 1 }, n = (x, m) => Number.isFinite(+x) ? Math.min(m, Math.max(0, +x)) : 0; for (const k in NEG) { const v = Math.floor(n(c?.neg?.[k], NIVEL)); if (v) neg[k] = Math.max(neg[k] || 0, v); }
  const nc = n(c?.nc, 1e14), nk = Object.hasOwn(NEG, c?.nk || '') ? c.nk : null, o = { neg, ca: n(c?.ca, CAJA), nc: nc && nc <= t ? nc : t, nk, nx: nk ? Math.min(n(c?.nx, 1e14), t + LLENO * MIN) : 0, cl: {} }; for (const k in neg) { const v = Math.floor(n(c?.cl?.[k], 1e14)); if (v > t - 7 * 864e5) o.cl[k] = Math.min(v, t + CLIEN * MIN); } return o;
}
/** Lo más que se junta de propinas en un turno. Alcanza para que jugar bien valga hasta el último segundo */
export const PROPINA = 60, TAJO = .2;
/** Las propinas que deja un turno con esos puntos. Son un extra: el sueldo siempre es lo grande */
export const propinas = p => Math.min(PROPINA, Math.floor(p * TAJO + 1e-9));
