// Premios y Metas de "Mi dinero", con objetos de verdad: el regalo de cada día, la medalla de tu rango, las monedas de plata y una copa por meta.
import { con } from './marca.js'; import { chica, corto, media } from './numeros.js'; import { estado, RANGOS, PUNTOS } from './fama.js'; import { REGALO, MONEDAS, PLATA, TODAS, METAS, OFICIO, oficio, vaMeta, yaMeta, premio, hayRegalo, rachaR } from './dinero.js';
import { el, n, pon, junta, barra, ancho, OFI, TEMA, TEMAS } from './negociosz.js';
const img = (f, c) => { const i = el('img', c); i.alt = ''; i.decoding = 'async'; i.src = con(f); return i; };
/** De qué está hecha la copa de una meta, según lo que paga: bronce, plata, oro u oro con piedras */
export const copa = p => p >= 15000 ? 3 : p >= 6000 ? 2 : p >= 2500 ? 1 : 0;

export function premios(c, yo, ac) {
  const h = el('section', 'rga'), s = el('small'), k = el('button', 'oro'), dd = el('ol', 'dias'); k.onclick = () => ac({ a: 'regalo' });
  const L = REGALO.map((v, i) => { const x = el('li'), b = el('b'), z = el('small', '', `Día ${i + 1}`); x.append(z, junta(el('span', 'dfo'), img(`premios/r${i + 1}.webp`)), b); dd.append(x); return { x, b, z, i }; });
  h.append(junta(el('header', 'rgc'), junta(el('div'), el('h3', '', 'Regalo de cada día'), s), k), dd);
  const g = el('section', 'rgo'), mg = el('span', 'rme'), r1 = el('b', 'rno'), r4 = el('small'), [r2, r3] = barra(), r5 = el('p', 'abr'), rl = el('ul', 'rco'); let mr = 0;
  for (const [t, p] of [['Turno bien hecho', PUNTOS.turno], ['Objetivo del día', PUNTOS.encargo], ['Cofre', PUNTOS.cofre], ['Buena propina', PUNTOS.propina]]) { const x = el('li', '', t + ' '); x.append(el('b', '', `+${p}`)); rl.append(x); }
  g.append(mg, junta(el('div', 'rte'), el('small', 'rti', 'Tu reputación en el pueblo'), junta(el('div', 'rcb'), r1, r4), r2, r5, rl));
  const pl = el('section', 'plt'), ps = el('small'), pc = el('b', 'pcn'), pm = el('div', 'mon'), P = Array.from({ length: MONEDAS }, () => { const x = el('i'); x.append(img('premios/p.webp')); pm.append(x); return x; }); pl.append(junta(el('header', 'rgc'), el('h3', '', 'Monedas de plata'), pc), pm, ps);
  const es = el('ol', 'ran'), R = RANGOS.map((r, i) => { const x = el('li'); x.append(img(`premios/m${i + 1}.webp`), el('small', '', r.t)); es.append(x); return x; });
  c.append(h, junta(el('div', 'prd'), g, pl), junta(el('section', 'esz'), el('h3', '', 'Los diez rangos del pueblo'), es));
  return (j, t) => {
    const e = estado(j.fa), hay = hayRegalo(j, t), r = rachaR(j, t), m = j.dx.m;
    if (mr !== e.r) { mr = e.r; mg.replaceChildren(img(`premios/m${e.r}.webp`)); R.forEach((x, i) => { x.className = i + 1 < e.r ? 'ya' : i + 1 === e.r ? 'hoy' : ''; }); }
    pon(r1, e.t); ancho(r3, e.va); pon(r4, e.sig ? `Faltan ${n(e.falta)} puntos` : 'Completo'); pon(r5, e.sig ? `En ${e.sig} se abre: ${e.abre.join(', ')}.` : 'Llegaste al rango más alto del pueblo.');
    k.disabled = !hay; pon(k, hay ? `Recoger $${media(premio(j, REGALO[r - 1]))}` : 'Recogido'); pon(s, hay ? 'Con 10,000 fichas para apostar. Crece cada día que entras, hasta el 7.' : `Llevas ${r} ${r === 1 ? 'día' : 'días seguidos'}. Mañana hay otro.`);
    for (const { x, b, z, i } of L) { const q = i + 1 < r || (i + 1 === r && !hay) ? 'ya' : i + 1 === r ? 'hoy' : ''; if (x.className !== q) x.className = q; pon(z, q === 'hoy' ? 'Hoy' : `Día ${i + 1}`); pon(b, '$' + (v => v >= 1e5 ? corto(v) : n(v))(premio(j, REGALO[i]))); }
    let q = 0; P.forEach((x, i) => { const y = m >> i & 1; q += y; x.className = y ? 'ya' : ''; }); pon(pc, `${q} de ${MONEDAS}`); pon(ps, q === MONEDAS ? 'Las encontraste todas. Al amanecer cambian de lugar.' : `Búscalas por las calles. Cada una da $${media(premio(j, PLATA))}, y todas, $${media(premio(j, TODAS))} más.`);
  };
}

let tema = 0;
/** Siete repisas: lo más cerca, los cinco temas y los oficios. En cada una, copas que se encienden al cumplir */
export function metas(c, yo, ac) {
  const FO = ['objetivos/fino', 'objetivos/turno', 'locales/tacos', 'locales/casino', 'objetivos/plata', 'locales/agencia', 'locales/autos'], NO = ['Más cerca', ...TEMAS, 'Oficios'], nv = el('nav', 'mte'), g = el('div', 'mgr'), o = el('div', 'ofis'); let orden = ''; nv.setAttribute('role', 'tablist');
  const T = NO.map((t, i) => { const b = el('button'), s = el('small'); b.append(img(FO[i] + '.webp'), junta(el('span'), el('b', '', t), s)); b.setAttribute('role', 'tab'); b.onclick = () => { tema = i; orden = ''; tic(yo()); c.scrollTop = 0; }; nv.append(b); return { b, s }; });
  const E = METAS.map((m, i) => { const d = el('article', 'met'), l = el('div'), [q, u] = barra(), s = el('small'), x = el('button'); l.append(el('b', '', m.t), q, s); d.append(junta(el('span', 'mco'), img(`premios/t${copa(m.p)}.webp`)), l, x); x.onclick = () => ac({ a: 'meta', i }); return { d, u, s, x, i }; });
  const O = Object.keys(OFI).map(k => { const d = el('article', 'ofi_'), nn = el('b', 'onu'), s = el('small'), [q, u] = barra(); d.append(img(`locales/${k}.webp`), nn, junta(el('div'), el('b', '', OFI[k]), q, s)); o.append(d); return { k, d, nn, s, u }; });
  c.append(nv, g, o, el('p', 'lim ofl', 'Los oficios suben con buenos turnos. Cada nivel paga 2 % más.'));
  const tic = j => { if (!j) return;
    const L = E.map(e => { const m = METAS[e.i], v = vaMeta(j, e.i), y = yaMeta(j, e.i), ok = v >= m.n, q = y ? 2 : ok ? 0 : 1; ancho(e.u, v / m.n); pon(e.s, y ? 'Cumplida' : ok ? 'Lista. Recoge tu premio' : m.u ? `Nivel ${n(v)} de ${n(m.n)}` : `${media(v)} de ${media(m.n)}`); e.x.disabled = q !== 0; pon(e.x, y ? 'Cobrada' : `$${chica(premio(j, m.p))}`); const k = 'met ' + ['lis', 'va', 'ya'][q]; if (e.k !== k) { e.k = k; e.x.className = q ? '' : 'oro'; e.d.className = k; } return { e, y, v: v / m.n, q }; }).sort((a, b) => a.q - b.q || b.v - a.v), de = t => L.filter(x => TEMA[x.e.i] === t);
    T.forEach(({ b, s }, i) => { const l = i === 0 ? L.slice(0, 10) : i === 6 ? null : de(i - 1); b.setAttribute('aria-selected', i === tema); b.classList.toggle('pun', !!l && i > 0 && l.some(x => !x.q)); pon(s, i === 0 ? `${L.filter(x => x.y).length} de ${L.length}` : l ? `${l.filter(x => x.y).length} de ${l.length}` : `${O.filter(x => (j.exp?.[x.k] || 0) > 0).length} de ${O.length}`); });
    g.hidden = tema === 6; o.hidden = tema !== 6; c.classList.toggle('deo', tema === 6);
    /* el orden se decide al abrir la repisa: cobrar una no mueve las demás bajo el dedo */
    if (!orden && tema < 6) { orden = 'si'; g.replaceChildren(...(tema ? de(tema - 1) : L.slice(0, 10)).map(x => x.e.d)); }
    for (const { k, d, nn, s, u } of O) { const e = j.exp?.[k] || 0, of = oficio(e), f = OFICIO[of], a = OFICIO[of - 1] || 0; d.classList.toggle('mio', e > 0); pon(nn, String(of)); ancho(u, f ? (e - a) / (f - a) : 1); pon(s, `${of > 1 ? `Paga ${(of - 1) * 2} % más. ` : ''}${f ? f - e === 1 ? 'Falta 1 turno' : `Faltan ${f - e} turnos` : 'Completo'}`); } };
  return tic;
}
