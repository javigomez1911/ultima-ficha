// Los carros que se compran: precios, colores, rines y cómo se maneja cada uno. Diseños propios, sin marcas.
// au = { c: { modelo: color + 16 * rin }, e: el que traes }. Lo comprado se queda en la cuenta para siempre.
import { paga } from './pago.js';
import { NUEVOS, CLASES } from './autos.js';
export const TINTAS = [['Rojo', '#b3121c'], ['Blanco perla', '#eceae4'], ['Negro', '#121316'], ['Plata', '#a9aeb4'], ['Azul marino', '#173a86'], ['Azul cielo', '#4f9fce'], ['Verde botella', '#12482f'], ['Amarillo', '#f0b400'], ['Naranja', '#e2560f'], ['Vino', '#5a0f22'], ['Arena', '#c9b489'], ['Menta', '#7fc4a6'], ['Morado', '#4b2272'], ['Grafito', '#4a4e54'], ['Bronce', '#8a5a33'], ['Turquesa', '#0e8f98']];
export const RINES = ['Cinco brazos', 'Diez rayos', 'Seis gruesos', 'Estrella dorada', 'Dieciséis finos', 'Cinco negros', 'Doce de cobre', 'Siete blancos'];
/** vm: metros por segundo; ac: empuje; ag: agarre; gi: qué tan cerrado da vuelta; mo: tono del motor */
const BASE = {
  vocho: { n: 'Vocho', t: 'Clásico', cl: 'cl', v: 8000, vm: 17, ac: 5.2, ag: 6.4, gi: 1.1, mo: 48, d: 'Chiquito, ruidoso y querido por todos.' },
  sedan: { n: 'Sedán', t: 'De diario', cl: 'cl', v: 25000, vm: 21, ac: 6.6, ag: 7, gi: 1, mo: 56, d: 'Cómodo y parejo. No falla.' },
  familiar: { n: 'Familiar', t: 'Camioneta', cl: 'cl', v: 40000, vm: 21, ac: 6.4, ag: 6.6, gi: .94, mo: 54, d: 'Cabe la familia y el mandado.' },
  pickup: { n: 'Pickup', t: 'Camioneta', cl: 'tr', v: 55000, vm: 22, ac: 7, ag: 6, gi: .9, mo: 50, d: 'De trabajo, y de fin de semana.' },
  troca: { n: 'Cerro Bravo', t: 'Troca levantada', cl: 'tr', v: 140000, vm: 24, ac: 8, ag: 6, gi: .88, mo: 44, pa: 1, d: 'Llantas altas: en el pasto casi no se frena.' },
  muscle: { n: 'Relámpago', t: 'Muscle', cl: 'mu', v: 220000, vm: 30, ac: 11, ag: 5.2, gi: .96, mo: 42, d: 'Pura fuerza. Se le va la cola en las curvas.' },
  suv: { n: 'Fortaleza', t: 'Todoterreno de lujo', cl: 'to', v: 650000, vm: 27, ac: 9.5, ag: 6.8, gi: .92, mo: 46, pa: 1, d: 'Cuadrada, pesada y elegante. También va por el pasto.' },
  deportivo: { n: 'Marea', t: 'Deportivo', cl: 'de', v: 900000, vm: 34, ac: 13, ag: 8.2, gi: 1.05, mo: 66, d: 'Bajo y pegado al piso.' },
  lujo: { n: 'Emperador', t: 'Sedán de lujo', cl: 'lu', v: 1500000, vm: 31, ac: 11.5, ag: 8, gi: .95, mo: 40, d: 'Largo, silencioso y con cromo por todos lados.' },
  super: { n: 'Centella', t: 'Superdeportivo', cl: 'su', v: 5000000, vm: 40, ac: 17, ag: 9.4, gi: 1.1, mo: 78, d: 'Lo más rápido que se vende en Puerto Escaso.' },
};
/** Cómo suena y qué tan cerrado gira cada clase */
const MO = { cl: [56, 1.02], mu: [42, .96], de: [66, 1.06], gt: [52, 1], su: [78, 1.1], hi: [86, 1.12], lu: [40, .94], ca: [46, .92], to: [44, .93], tr: [44, .88], el: [150, 1] };
export { CLASES };
/** Precio de venta. Los de diario cuestan como en la calle; entre más lujo, más se aleja, y el último sale de meses de negocios */
export const bonito = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }, lujo = v => bonito(v * 2.2 * (v / 8000) ** .34 * (1 + 2.2 * (8000 / v) ** .6));
/** Los ochenta y dos, del más barato al más caro */
export const AUTOS = Object.fromEntries([...Object.entries(BASE), ...NUEVOS.map(q => [q.id, { n: q.n, t: CLASES[q.cl], cl: q.cl, v: q.v, vm: q.vm, ac: q.ac, ag: q.ag, gi: MO[q.cl][1], mo: MO[q.cl][0], ...(q.pa && { pa: 1 }), ...(q.cl === 'el' && { el: 1 }), d: q.d }])].map(([k, a]) => [k, { ...a, v: lujo(a.v) }]).sort((a, b) => a[1].v - b[1].v));
export const ORDEN = Object.keys(AUTOS), tinta = n => n % 16, rin = n => Math.floor(n / 16);
const vale = n => Number.isInteger(n) && n >= 0 && tinta(n) < TINTAS.length && rin(n) < RINES.length;
/** Cambiar pintura o rines cuesta 3 % del carro */
export const pintar = k => Math.max(300, Math.round(AUTOS[k].v * .03));
export const limpiaA = c => { const o = {}, q = c?.au?.c; for (const k of ORDEN) if (q && Object.hasOwn(q, k) && vale(q[k])) o[k] = q[k]; const e = c?.au?.e, vu = Math.round(+c?.vu); return { au: { c: o, e: typeof e === 'string' && Object.hasOwn(o, e) ? e : Object.keys(o)[0] || null }, vu: vu >= 9000 && vu < 6e5 ? vu : 0 }; };

export function compraA(j, k, n) { if (!Object.hasOwn(AUTOS, k) || !vale(n)) return; const a = j.au || limpiaA(null).au; if (Object.hasOwn(a.c, k)) return 'Ese carro ya es tuyo.'; const x = paga(j, AUTOS[k].v); if (x) return x; j.au = { c: { ...a.c, [k]: n }, e: k }; return { e: 'auto', x: k }; }
export function pintaA(j, k, n) { const a = j.au; if (!a || !Object.hasOwn(a.c, k) || !vale(n) || a.c[k] === n) return; const x = paga(j, pintar(k)); if (x) return x; j.au = { c: { ...a.c, [k]: n }, e: k }; return { e: 'auto', x: k, pi: 1 }; }
/** 83456 → 1:23.45 */
export const crono = ms => { const c = Math.floor(ms / 10); return `${Math.floor(c / 6000)}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };
/** Cuál garage le toca a cada casa y cuántos carros caben a la vista */
export const COCHERA = { estudio: 'garaje', depto: 'garaje', loft: 'garaje', resi: 'garajeg', casa: 'garaje', suite: 'garajeg', mansion: 'garajeg' }, CABEN = { garaje: 4, garajeg: 8 };
/** Los carros que se ven: primero el que traes y luego los más caros. fuera: el que dejaste en la calle */
export function formados(au, caben, fuera = null) { const l = ORDEN.filter(k => au?.c && Object.hasOwn(au.c, k) && k !== fuera).reverse(); return l.sort((a, b) => (b === au.e) - (a === au.e)).slice(0, caben); }
