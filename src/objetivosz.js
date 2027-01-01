// La pantalla de los objetivos del día: tres cofres de verdad y una tarjeta con foto por objetivo. También la escena de abrir un cofre.
import { con } from './marca.js'; import { chica, media } from './numeros.js'; import { COFRE, NOBJ, abierto, encargos, hayCofre, hechos, porCobrar, premio } from './dinero.js'; import { el, n, pon, junta, barra, ancho, ico } from './negociosz.js'; import { ahora } from './guardia.js'; import { dice, dibE } from './evento.js'; import { limite, MUCHO } from './banco.js';
const NOM = ['Cofre de madera', 'Cofre de plata', 'Cofre de oro'], CUA = 10;
/** La foto de cada objetivo: el local donde se trabaja, la mesa donde se juega o la cosa que hay que hacer */
export const fotoO = q => q.k === 'turno' && q.q ? `locales/${q.q}.webp` : q.k === 'corre' ? 'locales/recta.webp' : q.k === 'come' ? 'menu/orden.webp' : `objetivos/${q.k === 'mano' ? q.q || 'mano' : q.k}.webp`;
const cofreO = (i, a) => con(`cofres/${i}${a ? 'a' : 'c'}.webp`);
/** falta(): segundos reales para que amanezca en el pueblo */
export function objetivos(c, yo, ac, { falta, banco } = {}) {
  /* arriba de todo: el evento que hay o el que sigue, y el banco */ const ti = el('div', 'tira'), ev = el('div', 'tev'), ei = el('i'), et = el('b'), es = el('small'), bk = el('button', 'tbk'), bt = el('b'), bs = el('small'); let ek = ''; ev.append(ei, junta(el('span'), et, es)); bk.append(ico('banco'), junta(el('span'), bt, bs)); bk.onclick = () => banco?.(); ti.append(ev, bk);
  const cam = el('section', 'cam'), inf = el('div', 'cif'), cu = el('p', 'ccu'), c1 = el('b'), fa = el('small'), ck = el('button', 'oro'), fi = el('div', 'cfs'); cu.append(c1, ` de ${NOBJ}`); inf.append(junta(el('div', 'cih'), el('h3', '', 'Objetivos de hoy'), cu, fa), ck); cam.append(inf, fi); ck.onclick = () => ac({ a: 'todo' });
  const CO = COFRE.map(([m], i) => {
    const b = el('button', 'cfr'), im = el('img'), v = el('b'), z = el('small'), p = el('span', 'cps'), de = COFRE[i - 1]?.[0] || 0, P = Array.from({ length: m - de }, (_, k) => { const x = el('i'); p.append(x); return [x, de + k]; });
    im.alt = ''; im.decoding = 'async'; b.append(junta(el('span', 'cfi'), im), junta(el('span', 'cft'), v, z), p); b.onclick = () => ac({ a: 'cofre', i, d: yo()?.dx.d }); fi.append(b); return { b, im, v, z, P, m, s: '' };
  });
  const li = el('div', 'objs'), E = Array.from({ length: NOBJ }, (_, i) => {
    const d = el('article', 'obj'), f = el('img', 'ofo'), pr = el('span', 'ope'), t = el('b', 'oti'), [q, u] = barra(), s = el('small'), x = el('button', 'oro'), m = el('b'); x.append(el('span', '', 'Cobrar'), ' ', m);
    f.alt = ''; f.decoding = 'async'; d.append(f, pr, t, junta(el('div', 'opi'), q, s), x); x.onclick = () => ac({ a: 'encargo', i, d: yo()?.dx.d }); li.append(d); return { d, f, pr, t, q, u, s, x, m, o: '', e: -1 };
  });
  c.append(ti, cam, li); let dia = null;
  return j => {
    { const q = dice(ahora()); if (ek !== q.k) { ek = q.k; ei.innerHTML = dibE(q.k); } ev.classList.toggle('si', q.si); pon(et, q.t); pon(es, q.s); pon(bt, 'Banco Mirador'); pon(bs, j.pr ? j.pr.v > 0 ? `Atraso de $${media(j.pr.v)}` : `Debes $${media(Math.ceil(j.pr.d))}` : j.qb ? `Presta hasta $${media(limite(j))}` : `Presta hasta $${n(MUCHO)}`); bk.classList.toggle('mal', j.pr?.v > 0); }
    const x = j.dx, Q = encargos(x.d), he = hechos(j), por = porCobrar(j), nuevo = dia !== x.d, seg = falta?.();
    pon(c1, String(he)); pon(fa, he === NOBJ ? 'Hiciste los nueve' : seg > 0 ? `Nuevos en ${seg < 90 ? '1 minuto' : `${Math.round(seg / 60)} minutos`}` : 'Cambian al amanecer'); ck.hidden = por.n + por.c < 2; pon(ck, `Cobrar todo $${chica(por.v)}`);
    CO.forEach((o, i) => {
      const ya = abierto(j, i), ok = hayCofre(j, i), s = ya ? 'ya' : ok ? 'lis' : 'no', f = o.m - he, v = `$${chica(premio(j, COFRE[i][1]))}`, fx = f === 1 ? 'Falta 1' : `Faltan ${f}`;
      if (o.s !== s) { o.s = s; o.b.className = 'cfr ' + s; o.b.disabled = !ok; o.im.src = cofreO(i, ya); }
      pon(o.v, v); pon(o.z, ya ? 'Abierto' : ok ? 'Abrir' : fx); for (const [e, k] of o.P) e.className = he > k ? 'si' : '';
      o.b.setAttribute('aria-label', `${NOM[i]}, ${v}. ${ya ? 'Abierto' : ok ? 'Listo para abrir' : `Se abre con ${o.m} objetivos. ${fx}`}`);
    });
    const R = Q.map((q, i) => {
      const v = x.e[i], ya = !!(x.c >> i & 1), f = E[i], ok = v >= q.n, s = ya ? 2 : ok ? 0 : 1, o = x.d + q.t, p = `$${chica(premio(j, q.p))}`;
      if (f.o !== o) { f.o = o; f.f.src = con(fotoO(q)); f.q.classList.toggle('seg', q.n > 1 && q.n <= 10); f.q.style.setProperty('--n', q.n); f.e = -1; }
      pon(f.t, q.t); pon(f.pr, ya ? 'Cobrado' : p); ancho(f.u, v / q.n); pon(f.s, `${n(v)} de ${n(q.n)}`); pon(f.m, p);
      if (f.e !== s) { f.d.className = 'obj ' + ['lis', 'va', 'ya'][s] + (f.e === 0 && s === 2 ? ' nue' : ''); f.x.hidden = !!s; f.e = s; }
      return [s, i];
    });
    /* lo que se puede cobrar va primero. El orden se decide al abrir: cobrar uno no mueve los demás bajo el dedo */
    if (nuevo) { dia = x.d; li.append(...R.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(r => E[r[1]].d)); }
  };
}
/** El cofre se sacude, se abre y suelta el dinero, encima de la ventana dl. i: cuál. v: cuánto traía. t: título. son, fes: sonido y papeles. Se quita solo o con un toque */
export function abreCofre(dl, { i, v, t, son, fes }) {
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; dl.querySelector('.abre')?.remove();
  const o = el('button', 'abre n' + i), e = el('span', 'abc'), b = el('b', 'abv', '$0'), im = new Image(), ti = t || NOM[i]; o.append(el('i', 'abh'), e, junta(el('span', 'abx'), el('span', 'abt', ti), b, el('small', '', 'Toca para seguir'))); o.setAttribute('aria-label', `${ti}: $${n(v)}. Seguir`); dl.append(o); o.focus({ preventScroll: true });
  let fin = false, listo = false, re = 0;
  const cua = k => { e.style.backgroundPosition = `${k / (CUA - 1) * 100}% 0`; }, sale = () => { if (fin) return; fin = true; clearTimeout(re); o.classList.add('sale'); setTimeout(() => o.remove(), 240); };
  const abre = () => {
    if (listo || !o.isConnected) return; listo = true; o.classList.add('ab'); son?.('grande'); const r = e.getBoundingClientRect(), t0 = performance.now(); fes?.(90, [r.left + r.width / 2, r.top + r.height * .5]);
    const va = h => { if (!o.isConnected) return; const s = h - t0, k = quieto ? 1 : Math.max(0, Math.min(1, s / 520)), q = quieto ? 1 : Math.min(1, Math.max(0, (s - 180) / 900)); cua(Math.min(CUA - 1, Math.floor(k * CUA))); pon(b, '$' + n(q < 1 ? v * (1 - (1 - q) ** 3) : v)); if (k < 1 || q < 1) requestAnimationFrame(va); };
    requestAnimationFrame(va); clearTimeout(re); re = setTimeout(sale, 4600);
  };
  re = setTimeout(sale, 9000); o.onclick = () => listo ? sale() : abre();
  im.onload = im.onerror = () => { e.style.backgroundImage = `url(${im.src})`; o.classList.add('car'); son?.('fichas'); setTimeout(abre, quieto ? 60 : 720); }; im.src = con(`cofres/${i}.webp`); return o;
}
