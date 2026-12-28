// Lo que platica la gente del pueblo.
import { NEG, NIVEL, SUC, costo, porMin } from './negocios.js'; import { MONEDAS, dia, precio, hayRegalo, encargos, premio, REGALO, rachaR } from './dinero.js'; import { media } from './numeros.js';
/** Algo corto que decir. Siempre es cierto en ese momento, y casi siempre sirve */
export function dicho(j, t, n) {
  const l = [], K = Object.keys(NEG), ch = K.map(k => [k, precio(k, t) / precio(k, t - 36e5) - 1]).sort((a, b) => b[1] - a[1]), x = j.dx, din = j.fichas + j.pesos, hoy = x?.d === dia(t);
  if (ch[0][1] > .02) l.push(`Las acciones de ${NEG[ch[0][0]].nom} subieron ${Math.round(ch[0][1] * 100)} % en una hora`); if (ch.at(-1)[1] < -.02) l.push(`Bajaron las acciones de ${NEG[ch.at(-1)[0]].nom}`);
  if (hayRegalo(j, t)) l.push(`¿Ya recogiste tu regalo? Hoy son $${media(premio(j, REGALO[rachaR(j, t) - 1]))}`); { let m = 0; if (hoy) for (let i = 0; i < MONEDAS; i++) m += x.m >> i & 1; if (m < MONEDAS) l.push(m === MONEDAS - 1 ? 'Te falta una moneda de plata' : m ? `Te faltan ${MONEDAS - m} monedas de plata` : `Hay ${MONEDAS} monedas de plata regadas por aquí`); }
  { const e = encargos(dia(t)).findIndex((e, i) => (hoy ? x.e[i] : 0) < e.n); if (e >= 0) l.push(`Hoy pagan extra: ${encargos(dia(t))[e].t.toLowerCase()}`); }
  { const k = K.filter(k => { const c = costo(k, j.neg?.[k] || 0); return c && c <= din; }).sort((a, b) => costo(b, j.neg?.[b] || 0) - costo(a, j.neg?.[a] || 0))[0]; if (k) l.push(j.neg?.[k] ? `Ya te alcanza para mejorar ${NEG[k].nom}` : `${NEG[k].nom} está en venta, y te alcanza`); }
  { const k = K.find(k => { const n = j.neg?.[k] || 0; return n && n < NIVEL && n % SUC > 6; }); if (k) l.push(`A ${NEG[k].nom} le falta poco para otra sucursal`); } if (porMin(j) > 1e4) l.push(`Dicen que tus negocios ganan $${media(porMin(j))} por minuto`); return l[n % l.length] || 'Buenas noches';
}
