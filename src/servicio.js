// El bar y el mesero: asientos, pedidos y propinas. Lo lleva quien reparte, igual que las fichas. Nada de esto toca las cartas, la ruleta ni los dados.
import { MESA, FORO } from './planos.js'; import { PLATOS, hambre, fian, FIADO } from './comida.js';
/** Los seis bancos de la barra: [x, alto del asiento, z, hacia dónde miran] */
export const BANCOS = Array.from({ length: 6 }, (_, i) => [-14.7, .76, +(-11.3 - i * 1.44).toFixed(2), -Math.PI / 2]);
/** Por dónde sale el mesero con la charola, y a qué paso camina */
export const SALE = [-13.5, -14.6], PASO_M = 1.75;
/** Segundos que tiene quien recibe para dejar propina, y lo que se le ofrece: partes del precio */
export const VENTANA = 45, PROPI = [.1, .2, .4], MINP = 5;
/** Lo menos que cuenta como buena propina, y los tres montos que se ofrecen */
export const buena = v => Math.max(MINP, Math.ceil(v * .1));
export const ofrece = v => { const l = []; for (const p of PROPI) { const x = Math.max(MINP, Math.ceil(v * p / 5) * 5); l.push(l.length ? Math.max(x, l[l.length - 1] + 5) : x); } return l; };
/** Un asiento es b0 a b5 en la barra, o s y su número en la calle */
export const esSilla = s => typeof s === 'string' && /^(b[0-5]|s\d{1,2})$/.test(s);
/** Lo que tarda en llegar, en milisegundos. A quien trata bien lo atienden más rápido */
export function tarda(j) {
  const t = Math.min(3, j.trato || 0); if (j.si) return (j.si[0] === 'b' ? 5200 : 2600) - t * 500;
  const M = j.mesa === 'z' ? FORO : MESA[j.mesa]; if (!M) return 6000;
  return Math.round(((Math.abs(M.x - SALE[0]) + Math.abs(M.z - SALE[1])) * .92 / PASO_M + 6 - t * 1.5) * 1000);
}
const dinero = v => Math.ceil(v).toLocaleString('es-MX');
/** Pide algo sentado. Se paga al pedir; si se va antes de que llegue, se le regresa. Da el evento, o el texto de por qué no se pudo */
export function pide(j, x, t) {
  const p = Object.hasOwn(PLATOS, x) ? PLATOS[x] : null; if (!p) return;
  const dentro = j.lugar === 'casino'; if ((p.l === 'barra') !== dentro) return dentro ? 'Eso se vende en el pueblo.' : 'La barra está dentro del casino.';
  if (j.pd) return 'Tu pedido ya viene en camino.'; if (j.pl) return 'Primero termina lo que tienes enfrente.'; if (hambre(j) > 97) return 'Ya estás lleno.';
  const f = fian(j), hay = j.fichas + j.pesos; if (!f && hay < p.v) return `Te faltan $${dinero(p.v - hay)}.`;
  let v = 0; if (!f) { v = p.v; const a = dentro ? 'fichas' : 'pesos', b = dentro ? 'pesos' : 'fichas', q = Math.min(j[a], v); j[a] -= q; j[b] -= v - q; }
  j.pd = { x: f ? (dentro ? 'cafe' : 'taco') : x, v, t, f: t + tarda(j), l: j.lugar }; if (f) j.pd.fia = 1;
  return { e: 'pide', x: j.pd.x, v, f: j.pd.f };
}
/** Se fue antes de recibir: se le regresa lo que pagó */
export function regresa(j) { if (!j.pd) return 0; const v = j.pd.v; j.fichas += v; j.pd = null; return v; }
/** Llega el pedido. En la mesa se come mientras se juega; en la barra o en una silla queda servido y se come a mordidas */
export function llega(j, t) {
  const { x, v, l, fia } = j.pd; if (j.lugar !== l || j.trab) { regresa(j); return { e: 'devuelto', x, v }; }
  j.pd = null; const h = fia ? FIADO : PLATOS[x].h; j.pv = l === 'casino' && !fia ? { v, t } : null;
  if (j.si) j.pl = { x, n: 3, h }; else j.ha = Math.min(100, hambre(j) + h);
  const e = { e: 'sirve', x, v, h }; if (fia) e.fia = 1; if (j.si) e.si = j.si; if (j.mesa) e.m = j.mesa; return e;
}
export function muerde(j) { const p = j.pl; if (!p) return; j.ha = Math.min(100, hambre(j) + p.h / 3); const n = p.n - 1; j.pl = n ? { ...p, n } : null; return { e: 'muerde', x: p.x, n }; }
/** Se para. Lo que quedaba en el plato se lo termina: nadie pierde lo que pagó */
export function levanta(j) { if (j.pl) { j.ha = Math.min(100, hambre(j) + j.pl.h * j.pl.n / 3); j.pl = null; } const h = !!j.si; j.si = null; return h; }
/** Da propina al mesero o al músico. Da el evento, o el texto de por qué no se pudo */
export function propina(j, a, t) {
  const v = Math.floor(+a.v), mus = a.d === 'musico'; if (!(v >= 1)) return 'Escribe cuánto quieres dar.';
  if (mus && (j.lugar !== 'pueblo' || j.trab)) return; if (!mus && (!j.pv || t - j.pv.t > VENTANA * 1000)) return 'El mesero ya se fue.';
  if (j.fichas + j.pesos < v) return 'No te alcanza.';
  const p = j.lugar === 'casino' ? 'fichas' : 'pesos', o = p === 'fichas' ? 'pesos' : 'fichas', q = Math.min(j[p], v); j[p] -= q; j[o] -= v - q;
  const b = v >= (mus ? MINP : buena(j.pv.v)); if (!mus) { j.pv = null; if (b) j.trato = Math.min(3, (j.trato || 0) + 1); }
  return { e: 'propina', v, b, d: mus ? 'musico' : 'mesero' };
}
/** Discos de la rocola */
export const DISCOS = ['Luna en el malecón', 'Bolero del puerto', 'Vals de los faroles', 'Medianoche en la barra'];
