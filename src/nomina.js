// Lo que paga un turno. Todo sale de aquí: lo que se cobra, lo que se explica en pantalla y lo que revisan las pruebas.
import { hambre, BIEN, MUY } from './comida.js'; import { PROPINA, PARTE, porMin } from './negocios.js'; import { oficio } from './dinero.js';
/** Segundos de cada turno. Uno largo paga más que uno corto, sin que ninguno sea la mina de oro */
export const DURA = { tacos: 95, autos: 110, cajas: 80, taxi: 150, luz: 80, nieve: 80, pits: 115, pesca: 85, pizza: 110, gas: 105, obra: 120 };
export const peso = tr => Math.min(1.2, Math.max(.85, (DURA[tr] + 20) / 115));
/** Un turno en cero y lo que agrega hacerlo perfecto, antes de contar cuánto dura */
export const PISO = 165, SUBE = 185;
/** Cada nivel de oficio, y cada buen turno seguido hasta cinco */
export const POR_OFICIO = .02, POR_RACHA = .03, RACHAS = 5, COMPA = 50;
/** Lo que cambia la paga según cuántas veces aparece ese trabajo en los últimos siete turnos: el que nadie ha cubierto paga más y repetir rinde cada vez menos */
export const ROTA = [.1, 0, 0, -.1, -.25], ULTIMOS = 7;
export const veces = (j, tr) => (j?.ul || []).filter(x => x === tr).length;
export const rota = (j, tr) => ROTA[Math.min(ROTA.length - 1, veces(j, tr))];
export const apunta = (j, tr) => [...(j.ul || []), tr].slice(-ULTIMOS);
export const limpiaU = c => ({ ul: Array.isArray(c?.ul) ? c.ul.filter(x => typeof x === 'string' && Object.hasOwn(DURA, x)).slice(-ULTIMOS) : [] });
const r5 = x => Math.round(x / 5) * 5;
export const sueldo = (tr, q) => r5((PISO + SUBE * q) * peso(tr));
/** Lo que deja además un buen turno en un negocio propio: unos minutos de lo que ganan todos, sin pasar del sueldo. Así trabajar ayuda, pero lo grande sale de la caja */
export const parteDe = (j, tr, q) => q >= .5 && j.neg?.[tr] ? Math.min(sueldo(tr, q), Math.round(porMin(j) * PARTE * q)) : 0;
/** Los renglones de la paga. q: de 0 a 1; ex: propinas; com: si alguien más trabaja a la vez */
export function nomina(j, tr, q, ex = 0, com = false) {
  const s = sueldo(tr, q), of = oficio(j.exp?.[tr]), h = hambre(j), racha = r5(s * POR_RACHA * Math.min(RACHAS, j.racha || 0)), ofi = r5(s * POR_OFICIO * (of - 1)), bien = h >= BIEN ? r5(s * .1) : h < MUY ? -r5(s * .2) : 0, des = r5(s * (j.de || 0) / 100), rt = rota(j, tr);
  return { ex: Math.floor(Math.min(PROPINA, s / 4, Math.max(0, +ex || 0))), s, racha, ofi, bien, des, of, comp: com ? COMPA : 0, ve: veces(j, tr), rot: r5((s + racha + ofi + bien + des) * rt) };
}
