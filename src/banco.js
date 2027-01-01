// El Banco Mirador: cuánto presta, cuánto cobra y qué pasa si no se paga. Sólo reglas: corre igual en quien reparte, en la pantalla y en las pruebas.
import { NEG, compraN, enCaja, corta } from './negocios.js'; import { HOGAR, TRAE, mejora } from './casas.js'; import { AUTOS } from './garaje.js'; import { dinero, saca } from './pago.js'; import { rinde } from './dinero.js';
const n_ = x => Math.ceil(x).toLocaleString('es-MX');
/** El historial con el banco sube un escalón con cada préstamo bien pagado y baja el interés. top: con la mitad de esto ya cuenta como préstamo en serio; r: interés por día del pueblo */
export const NIVEL = [['Nuevo', 10000, .05], ['Cumplido', 25000, .045], ['Confiable', 60000, .04], ['Preferente', 150000, .035], ['Oro', 400000, .03], ['Platino', 1000000, .025]].map(([n, top, r]) => ({ n, top, r }));
/** En cuántos días del pueblo se paga y lo menos que se presta */
export const PLAZOS = [3, 5, 10], MINIMO = 1000;
/** Lo que se cobra de más por atrasarse, hasta dónde llega ese cargo, y qué parte de cada ingreso se queda el banco mientras haya atraso */
export const RECARGO = .05, TOPER = .3, RETIENE = .4;
/** Lo más que presta el banco es un millón (base/v21-prestamo-un-millon.sql lo cuida también). POCO, lo que se le presta a quien ya dejó a deber, hasta que cumpla con uno */
export const MUCHO = 1e6, POCO = 10000, TOPE = 1e15;
/** A qué parte de su precio toma el banco lo que embarga, y en cuánto queda la deuda cuando ya no hay nada que embargar */
export const REMATE = .6, CONVENIO = 30000;
/** Para subir de historial: lo pedido tiene que ser al menos esta parte de lo más que presta su escalón, y haber pagado estas cuotas */
export const SERIO = .5, CUOTAS = 2;
/** Lo más que le prestan hoy. Un millón, salvo a quien ya dejó a deber */
export const limite = j => j?.qb ? POCO : Math.max(0, Math.min(MUCHO, Math.floor(TOPE - dinero(j))));
/** Lo que de verdad es suyo: su dinero y sus fichas sin contar lo que debe. Lo prestado no se regala ni se juega contra amigos */
export const suyo = j => !j?.pr ? Infinity : Math.max(0, Math.floor(dinero(j) + Math.max(0, (j.fichas || 0) - (j.rg || 0)) - j.pr.d));
/** Las cuentas de un préstamo antes de pedirlo. v: cuánto; n: en cuántos días. t: total, i: interés, q: cuota */
export function cotiza(v, n, hc = 0) { const r = NIVEL[hc].r, t = Math.ceil(v * (1 + r * n) - 1e-6); return { v, n, r, t, i: t - v, q: Math.ceil(t / n) }; }
/** En la cuenta queda pr. c: lo prestado, d: lo que falta, q: la cuota, r: interés por día en diezmilésimas, n: días de plazo, k: días que van, v: lo atrasado, g: recargos, b: cuotas pagadas */
export function presta(j, v, n) {
  v = Math.floor(+v); if (j.pr) return 'Ya tienes un préstamo. Termínalo para pedir otro.'; if (!PLAZOS.includes(n)) return 'Elige en cuántos días lo pagas.';
  if (!(v >= MINIMO)) return `El préstamo más chico es de $${n_(MINIMO)}.`; if (v > limite(j)) return j.qb ? `Dejaste un préstamo a deber. Te prestamos hasta $${n_(POCO)} hasta que pagues uno completo.` : `Lo más que presta el banco es $${n_(limite(j))}.`;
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
function cierra(j) { const p = j.pr, hc = j.hc || 0, sube = !p.g && p.b >= CUOTAS && p.c >= NIVEL[hc].top * SERIO && hc < NIVEL.length - 1 ? 1 : 0; j.pr = null; j.hc = hc + sube; if (sube) j.qb = 0; return sube; }
/** Paga en la ventanilla. v: cuánto, o nada para liquidar. Regresa qué pasó, o texto si no se pudo */
export function pagaB(j, v) {
  const p = j.pr; if (!p) return 'No debes nada.'; const to = liquida(p), x = v === undefined ? to : Math.min(to, Math.floor(+v)); if (!(x >= 1)) return 'Escribe cuánto quieres pagar.'; if (dinero(j) < x) return `Te faltan $${n_(x - dinero(j))}.`;
  saca(j, x); if (x >= to) return { v: x, fin: 1, sube: cierra(j) }; abona(j, x); return { v: x, fin: 0, sube: 0 };
}
/** Lo que vale cada cosa, a precio de compra con sus mejoras */
const valeN = (k, n) => k === 'elote' ? compraN(k, 1, n - 1).v : compraN(k, 0, n).v, valeA = k => AUTOS[k]?.v || 0;
const valeC = (k, c) => { let s = HOGAR[k]?.v || 0; for (const e in c.n || {}) for (let n = (TRAE[e] || 0) + 1; n <= c.n[e]; n++) s += mejora(k, e, n); return s; };
/** Los carros, las casas y los negocios que se pueden embargar, en ese orden. El carrito de elotes que todos heredan nunca se va: sólo sus mejoras. v: lo que da el banco */
export function bienes(j) {
  const L = [[], [], []], r = x => Math.floor(x * REMATE); for (const k in j.au?.c || {}) L[0].push({ t: 'auto', k, v: r(valeA(k)) }); for (const k in j.ho?.c || {}) L[1].push({ t: 'casa', k, v: r(valeC(k, j.ho.c[k])) });
  for (const k in j.neg || {}) if (NEG[k] && j.neg[k] > (k === 'elote' ? 1 : 0)) L[2].push({ t: 'negocio', k, n: j.neg[k], v: r(valeN(k, j.neg[k])) }); return L;
}
/** Embarga hasta cubrir fa: primero fichas, la caja de los negocios y la bolsa; luego carros, casas y negocios. Toma lo más barato que alcance y regresa el cambio en dinero. Regresa la lista de lo que se llevó */
function embarga(j, fa, t) {
  const E = [], toma = (q, v, o) => { fa -= v; E.push({ t: q, v, ...o }); }; let x = Math.floor(Math.min(fa, Math.max(0, (j.fichas || 0) - (j.rg || 0)))); if (x > 0) { j.fichas -= x; toma('fichas', x); }
  x = fa > 0 ? Math.floor(Math.min(fa, enCaja(j, t))) : 0; if (x > 0) { corta(j, t); j.ca -= x; toma('caja', x); }
  for (const k of Object.keys(j.dx?.b || {})) { if (fa <= 0) break; const [h, c] = j.dx.b[k], n = Math.min(h, Math.ceil(fa / Math.max(1, rinde(k, 1, t)))), v = rinde(k, n, t); if (!(v > 0)) continue; const b = { ...j.dx.b }; if (n === h) delete b[k]; else b[k] = [h - n, c - Math.round(c * n / h)]; j.dx = { ...j.dx, b }; toma('bolsa', v, { k, n }); }
  for (const g of bienes(j)) { g.sort((a, b) => a.v - b.v); while (fa > 0 && g.length) { let i = g.findIndex(q => q.v >= fa); if (i < 0) i = g.length - 1; const q = g.splice(i, 1)[0], de = { ...(q.t === 'auto' ? j.au.c : q.t === 'casa' ? j.ho.c : j.neg) };
    if (q.k === 'elote') de.elote = 1; else delete de[q.k]; const o = Object.keys(de); if (q.t === 'auto') j.au = { c: de, e: de[j.au.e] !== undefined ? j.au.e : o.at(-1) || null }; else if (q.t === 'casa') j.ho = { ...j.ho, c: de, e: de[j.ho.e] ? j.ho.e : o.at(-1) || null }; else { corta(j, t); j.neg = de; } toma(q.t, q.v, { k: q.k, ...(q.n && { n: q.n }) }); } }
  if (j.ho && !j.ho.e && j.ho.b > 0) { j.pesos += j.ho.b; j.ho = { ...j.ho, b: 0 }; } return E;
}
/**
 * Amaneció: se cobra de la cartera y del baúl. Lo que no alcance queda atrasado, con recargo, y baja su historial. Si al segundo amanecer sigue el atraso, se embarga.
 * Si ya no queda nada que embargar y la deuda es impagable, se hace un convenio: debe CONVENIO y pierde el crédito de un millón. t: la hora; fuera: lo que tiene en una mesa o por llegarle; con eso no hay convenio todavía.
 * v: lo cobrado en dinero; fa: lo atrasado; g: recargo; em: lo embargado; ca: el cambio que se le regresó; con: quedó en convenio
 */
export function amaneceB(j, t = 0, fuera = 0) {
  if (!j.pr) return null; const de = proximo(j.pr), p = j.pr = { ...j.pr }, tarde = p.v > 0, va = Math.floor(Math.min(de, dinero(j))); let fa = de - va; p.k = Math.min(p.n, p.k + 1); if (va > 0) saca(j, va); p.d -= va;
  if (fa <= 0) { p.v = 0; if (!p.x) p.b = Math.min(p.n, p.b + 1); return p.d > 0 ? { v: va, fa: 0, fin: 0, sube: 0 } : { v: va, fa: 0, fin: 1, sube: cierra(j) }; }
  const r = { v: va, sube: 0 }; if (tarde) { const em = embarga(j, fa, t), s = em.reduce((a, q) => a + q.v, 0), x = Math.min(fa, s); if (em.length) { r.em = em; r.ca = s - x; j.pesos += s - x; p.d -= x; fa -= x; j.hc = 0; p.g = Math.max(1, p.g); /* un préstamo embargado ya no cuenta como bien pagado */ } }
  if (fa <= 0) { p.v = 0; if (p.d <= 0) cierra(j); return { ...r, fa: 0, fin: p.d > 0 ? 0 : 1 }; }
  if (tarde && !fuera && p.d > CONVENIO) { j.pr = { c: CONVENIO, d: CONVENIO, q: CONVENIO, r: 0, n: 1, k: 1, v: CONVENIO, g: 0, b: 0, x: 1 }; j.hc = 0; j.qb = 1; return { ...r, fa: CONVENIO, fin: 0, con: 1 }; }
  const g = p.x ? 0 : Math.max(0, Math.min(Math.ceil(fa * RECARGO), Math.floor(p.c * TOPER) - p.g)); p.g += g; p.d += g; p.v = fa + g; if (!tarde && j.hc > 0) j.hc--; return { ...r, fa: p.v, g, fin: 0 };
}
/** De lo que gana alguien con pagos atrasados, el banco se queda una parte. Regresa cuánto */
export function retiene(j, v) { const p = j.pr; if (!p || !(p.v > 0) || !(v > 0)) return 0; const x = Math.min(p.v, Math.floor(Math.min(v * RETIENE, Math.max(0, j.pesos)))); if (x < 1) return 0; j.pesos -= x; if (abona(j, x)) cierra(j); return x; }
export function limpiaB(c) {
  const ent = (x, m) => Number.isFinite(+x) ? Math.min(m, Math.max(0, Math.floor(+x))) : 0, D = MUCHO * 5, hc = ent(c?.hc, NIVEL.length - 1), qb = ent(c?.qb, 1), p = c?.pr; if (!p || typeof p !== 'object' || ent(p.c, MUCHO) < MINIMO || ent(p.d, D) < 1) return { hc, qb, pr: null };
  const n = Math.max(1, ent(p.n, 10)), d = ent(p.d, D); return { hc, qb, pr: { c: ent(p.c, MUCHO), d, q: Math.max(1, ent(p.q, D)), r: ent(p.r, 1000), n, k: ent(p.k, n), v: Math.min(d, ent(p.v, D)), g: ent(p.g, MUCHO), b: ent(p.b, n), ...(ent(p.x, 1) && { x: 1 }) } };
}
