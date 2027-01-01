// El Banco Mirador: cuánto presta, cuánto cobra y qué pasa si no se paga. Sólo reglas: corre igual en quien reparte, en la pantalla y en las pruebas.
import { NEG } from './negocios.js'; import { HOGAR } from './casas.js'; import { AUTOS } from './garaje.js'; import { dinero, saca } from './pago.js';
const n_ = x => Math.ceil(x).toLocaleString('es-MX');
/** El historial con el banco sube un escalón con cada préstamo bien pagado. top: lo más que presta; r: interés por día del pueblo */
export const NIVEL = [['Nuevo', 10000, .05], ['Cumplido', 25000, .045], ['Confiable', 60000, .04], ['Preferente', 150000, .035], ['Oro', 400000, .03], ['Platino', 1000000, .025]].map(([n, top, r]) => ({ n, top, r }));
/** En cuántos días del pueblo se paga y lo menos que se presta */
export const PLAZOS = [3, 5, 10], MINIMO = 1000;
/** Lo que se cobra de más por atrasarse, hasta dónde llega ese cargo, y qué parte de cada ingreso se queda el banco mientras haya atraso */
export const RECARGO = .05, TOPER = .3, RETIENE = .4;
/** A cualquiera se le presta la base; lo demás depende de lo que tenga */
export const BASE = 10000, AVAL = .4;
/** Para subir de historial: lo pedido tiene que ser al menos esta parte de lo más que presta su escalón, y haber pagado estas cuotas */
export const SERIO = .5, CUOTAS = 2;
/** Lo que respalda el préstamo: su dinero, sus negocios, sus casas y sus carros, a precio de compra */
export const respaldo = j => {
  let s = dinero(j); for (const k in NEG) if ((j?.neg?.[k] || 0) > 0) s += NEG[k].costo;
  for (const k in j?.ho?.c || {}) s += HOGAR[k]?.v || 0; for (const k in j?.au?.c || {}) s += AUTOS[k]?.v || 0; return Math.floor(s);
};
/** Lo más que le prestan hoy, en miles cerrados */
export const limite = j => Math.floor(Math.min(NIVEL[j?.hc || 0].top, BASE + respaldo(j) * AVAL) / 1000) * 1000;
/** Las cuentas de un préstamo antes de pedirlo. v: cuánto; n: en cuántos días. t: total, i: interés, q: cuota */
export function cotiza(v, n, hc = 0) { const r = NIVEL[hc].r, t = Math.ceil(v * (1 + r * n) - 1e-6); return { v, n, r, t, i: t - v, q: Math.ceil(t / n) }; }
/** En la cuenta queda pr. c: lo prestado, d: lo que falta, q: la cuota, r: interés por día en diezmilésimas, n: días de plazo, k: días que van, v: lo atrasado, g: recargos, b: cuotas pagadas */
export function presta(j, v, n) {
  v = Math.floor(+v); if (j.pr) return 'Ya tienes un préstamo. Termínalo para pedir otro.'; if (!PLAZOS.includes(n)) return 'Elige en cuántos días lo pagas.';
  if (!(v >= MINIMO)) return `El préstamo más chico es de $${n_(MINIMO)}.`; if (v > limite(j)) return `Por ahora te prestamos hasta $${n_(limite(j))}.`;
  const x = cotiza(v, n, j.hc || 0); j.pr = { c: v, d: x.t, q: x.q, r: Math.round(x.r * 1e4), n, k: 0, v: 0, g: 0, b: 0 }; return x;
}
/** El interés de los días que no han pasado no se cobra si termina antes. Siempre se paga al menos el de un día */
export const perdona = p => !p || p.v > 0 ? 0 : Math.min(Math.max(0, p.d - 1), Math.floor(p.c * p.r / 1e4 * Math.max(0, p.n - Math.max(1, p.k))));
/** Lo que cuesta liquidar hoy */
export const liquida = p => p ? p.d - perdona(p) : 0;
/** Lo que se cobra al amanecer: lo atrasado y la cuota del día. El último día, todo lo que falte */
export const proximo = p => !p ? 0 : p.k + 1 >= p.n ? p.d : Math.min(p.d, p.v + p.q);
/** El calendario del préstamo, día por día. e: 'ya' pagada, 'debe' atrasada, 'va' la que sigue, 'cubre' ya no hace falta, '' por venir. Lo que falta siempre suma la deuda */
export function cuotas(p) {
  const L = []; let r = p.d; for (let i = 1; i <= p.k; i++) { const de = p.v > 0 && i === p.k; L.push({ i, e: de ? 'debe' : 'ya', v: de ? p.v : 0 }); }
  for (let i = p.k + 1; i <= p.n; i++) { const v = i === p.k + 1 ? proximo(p) : i === p.n ? r : Math.min(r, p.q); r -= v; L.push({ i, e: v <= 0 ? 'cubre' : i === p.k + 1 ? 'va' : '', v }); } return L;
}
/** Abona v a la deuda, primero a lo atrasado. Regresa true si quedó pagada */
function abona(j, v) { const p = j.pr = { ...j.pr }; p.d -= v; p.v = Math.max(0, Math.min(p.v - v, p.d)); return p.d <= 0; }
/** Se cierra la cuenta. Si cumplió y el préstamo era en serio, sube su historial. Regresa 1 si subió */
function cierra(j) { const p = j.pr, hc = j.hc || 0, sube = !p.g && p.b >= CUOTAS && p.c >= NIVEL[hc].top * SERIO && hc < NIVEL.length - 1 ? 1 : 0; j.pr = null; j.hc = hc + sube; return sube; }
/** Paga en la ventanilla. v: cuánto, o nada para liquidar. Regresa qué pasó, o texto si no se pudo */
export function pagaB(j, v) {
  const p = j.pr; if (!p) return 'No debes nada.'; const to = liquida(p), x = v === undefined ? to : Math.min(to, Math.floor(+v)); if (!(x >= 1)) return 'Escribe cuánto quieres pagar.'; if (dinero(j) < x) return `Te faltan $${n_(x - dinero(j))}.`;
  saca(j, x); if (x >= to) return { v: x, fin: 1, sube: cierra(j) }; abona(j, x); return { v: x, fin: 0, sube: 0 };
}
/** Amaneció: se cobra de la cartera y del baúl. Lo que no alcance queda atrasado, con recargo, y baja su historial. Nunca quita negocios, casas, carros ni fichas */
export function amaneceB(j) {
  if (!j.pr) return null; const de = proximo(j.pr), p = j.pr = { ...j.pr }, tarde = p.v > 0, va = Math.floor(Math.min(de, dinero(j))), fa = de - va; p.k = Math.min(p.n, p.k + 1); if (va > 0) saca(j, va); p.d -= va;
  if (fa <= 0) { p.v = 0; p.b = Math.min(p.n, p.b + 1); return p.d > 0 ? { v: va, fa: 0, fin: 0, sube: 0 } : { v: va, fa: 0, fin: 1, sube: cierra(j) }; }
  const g = Math.max(0, Math.min(Math.ceil(fa * RECARGO), Math.floor(p.c * TOPER) - p.g)); p.g += g; p.d += g; p.v = fa + g; if (!tarde && j.hc > 0) j.hc--; return { v: va, fa: p.v, g, fin: 0, sube: 0 };
}
/** De lo que gana alguien con pagos atrasados, el banco se queda una parte. Regresa cuánto */
export function retiene(j, v) { const p = j.pr; if (!p || !(p.v > 0) || !(v > 0)) return 0; const x = Math.min(p.v, Math.floor(Math.min(v * RETIENE, Math.max(0, j.pesos)))); if (x < 1) return 0; j.pesos -= x; if (abona(j, x)) cierra(j); return x; }
export function limpiaB(c) {
  const ent = (x, m) => Number.isFinite(+x) ? Math.min(m, Math.max(0, Math.floor(+x))) : 0, hc = ent(c?.hc, NIVEL.length - 1), p = c?.pr; if (!p || typeof p !== 'object' || ent(p.c, 1e6) < MINIMO || ent(p.d, 1e7) < 1) return { hc, pr: null };
  const n = Math.max(1, ent(p.n, 10)), d = ent(p.d, 1e7); return { hc, pr: { c: ent(p.c, 1e6), d, q: Math.max(1, ent(p.q, 1e7)), r: ent(p.r, 1000), n, k: ent(p.k, n), v: Math.min(d, ent(p.v, 1e7)), g: ent(p.g, 1e6), b: ent(p.b, n) } };
}
