// El torneo relámpago en pantalla: la ventana para entrar y ver cómo van, lo que dice la cuenta junto a tus fichas y el podio.
import { reloj } from './evento.js'; import { tabla, FICHAS, OTRA, MANOS_T, TARDE, JUEGA, PREMIO, DOS, TODOS, SOLO } from './torneo.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, n = x => Math.floor(x).toLocaleString('es-MX'), claro = h => { const v = parseInt(h.slice(1), 16); return (v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11 > 150; };
export const lugar = l => `${l}.º`;
/** o: { ahora, yo(): tu nombre en la partida, to(): el torneo, hoja(): abre la ventana y regresa su cuadro, cierra(), ac, color(id), zona(), casino(), son, aviso, festejo } */
export class Torneo {
  constructor(anu, o) { Object.assign(this, o); this.a = anu; this.v = null; this.s = null; this.av = 0; }
  mio() { const to = this.to(), q = to?.J?.[this.yo()]; return q && !q.x && to.e !== 'fin' ? q : null; }
  abierto() { const to = this.to(); return !!to && (to.e === 'abre' || to.e === 'juega') && !to.J[this.yo()] && to.fin - this.ahora() > TARDE; }
  /** Lo que lleva la cuenta junto a tus fichas: texto, tiempo que falta y cuánto de la barra. null: no hay nada que contar */
  cuenta() {
    const to = this.to(), t = this.ahora(); if (!to || to.e === 'fin') return null; const q = this.mio(), ab = to.e === 'abre', r = Math.max(0, (ab ? to.ini : to.fin) - t); if (to.e === 'cierra') return q ? { b: 'Última mano', r: 0, f: 0 } : null;
    if (!q) return this.abierto() ? { b: 'Entrar', r: ab ? r : to.fin - TARDE - t, f: r / (ab ? 12e4 : JUEGA), ll: 1 } : { b: 'en juego', r, f: r / JUEGA }; if (ab) return { b: 'empieza en', r, f: r / 12e4 }; const L = tabla(to), m = L.find(x => x.id === this.yo()); return { b: L.length > 1 ? `${lugar(m.l)} de ${L.length}` : n(m.v), r, f: r / JUEGA };
  }
  /** Varias veces por segundo: la ventana al día, el último minuto y los últimos cinco segundos */
  tic() {
    if (this.v) this.pinta(); const to = this.to(); if (!to || to.e !== 'juega' || !this.mio()) { this.s = null; return; } const s = Math.ceil((to.fin - this.ahora()) / 1000); if (s === this.s) return; const a = this.s; this.s = s; if (a !== null && a > 60 && s <= 60) { this.aviso('Queda un minuto de torneo'); this.son('campana', .6); } if (s > 0 && s <= 5) this.son('traba', .9);
  }
  abre() {
    const c = this.hoja(), ca = el('header', 'aca toc'), ti = el('div'), ac = el('div', 'aac'); this.h = el('h2', '', 'Torneo relámpago'); this.p = el('p'); ti.append(this.h, this.p); this.b1 = el('button', 'oro'); this.b2 = el('button', '', 'Salir del torneo'); ac.append(this.b2, this.b1); ca.append(ti, ac);
    const cu = el('div', 'toq'), iz = el('section', 'toi'), de = el('section', 'tod'); this.ta = el('ol', 'totl'); this.va = el('p', 'tov'); de.append(el('h3', '', 'Cómo van'), this.ta, this.va);
    const re = el('ul', 'torl'); for (const x of [`Todos empiezan con ${n(FICHAS)} fichas de torneo. Las tuyas quedan guardadas.`, 'Juega en cualquier mesa, menos póker y Hold\'em.', `Si te quedas sin fichas recibes ${n(OTRA)} más, una sola vez.`, `En diez minutos gana quien tenga más. Juega al menos ${MANOS_T} manos.`]) re.append(el('li', '', x)); this.pr = el('dl', 'tprm'); this.hp = el('h3', '', 'Premios en dinero'); iz.append(this.hp, this.pr, el('h3', '', 'Cómo se juega'), re); cu.append(iz, de); c.replaceChildren(ca, cu);
    this.b1.onclick = () => { if (this.mio()) { this.cierra(); this.casino(); } else this.entra(); }; this.b2.onclick = () => { if (this.to()?.e !== 'abre' && !this.seg) { this.seg = setTimeout(() => { this.seg = 0; this.k = ''; }, 3500); this.k = ''; return this.pinta(); } clearTimeout(this.seg); this.seg = 0; this.ac({ a: 'torneo', o: 'sale' }); }; this.v = c; this.k = this.kt = ''; this.pinta();
  }
  cerro() { this.v = null; clearTimeout(this.seg); this.seg = 0; }
  entra() { this.quiere = performance.now(); this.ac({ a: 'torneo', o: 'entra' }); }
  pinta() {
    const to = this.to(), t = this.ahora(), q = this.mio(), L = to?.e === 'fin' ? to.pod || [] : tabla(to), ab = this.abierto(), zo = this.zona() === 'casino';
    const p = !to ? 'Ya terminó. El siguiente sale con los demás eventos.' : to.e === 'abre' ? `Empieza en ${reloj(to.ini - t)}` : to.e === 'juega' ? `Quedan ${reloj(to.fin - t)}` : to.e === 'cierra' ? 'Se acabó el tiempo. Faltan las manos en juego.' : 'Terminó'; if (this.p.textContent !== p) this.p.textContent = p;
    const k = [!!q, ab, zo, to?.e, this.seg].join(); if (k !== this.k) { this.k = k; this.b1.hidden = !(q ? !zo : ab); this.b1.textContent = q ? 'Ir al casino' : 'Entrar al torneo'; this.b2.hidden = !q || to.e === 'cierra'; this.b2.textContent = this.seg ? '¿Seguro? Ya no podrás volver' : 'Salir del torneo'; }
    const kt = JSON.stringify([L, this.yo(), to?.x]); if (kt === this.kt) return; this.kt = kt; this.hp.textContent = 'Premios en dinero' + (to?.x > 1 ? ` x${to.x}` : ''); const J = L.length, X = to?.x || 1, F = J === 1 ? [[`Junta ${n(SOLO.meta)}`, SOLO.v * X]] : J === 2 ? [['1.er lugar', DOS[0] * X], ['2.º lugar', DOS[1] * X]] : [['1.er lugar', PREMIO[0] * X], ['2.º lugar', PREMIO[1] * X], ['3.er lugar', PREMIO[2] * X], ['Los demás', TODOS * X]]; this.pr.replaceChildren(...F.map(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', '$' + n(b))); return d; }));
    const M = Math.max(1, L[0]?.v || 1); this.ta.replaceChildren(...L.map(x => this.fila(x, M))); this.va.hidden = J > 1; this.va.textContent = J ? 'Estás solo por ahora. Invita a alguien y compiten por el premio grande.' : 'Aún no entra nadie. Con dos personas ya hay premio grande.';
  }
  fila(x, M) { const l = el('li', x.id === this.yo() ? 'yo' : ''), c = this.color(x.id), a = el('i', 'ava' + (claro(c) ? ' cla' : ''), [...x.nom][0]?.toUpperCase() || '?'), b = el('u'); a.style.background = c; b.style.width = `${Math.max(2, x.v / M * 100).toFixed(1)}%`; const no = el('span', 'ton', x.nom); no.append(b); l.append(el('b', 'tol l' + x.l, String(x.l)), a, no, el('strong', '', n(x.v))); return l; }
  /** Los tres primeros, lo que juntaron y tu premio. Se quita solo o tocándolo */
  podio(pod, t = 9000) {
    const yo = pod.find(x => x.id === this.yo()), P = pod.slice(0, 3), c = el('div', 'evc pod' + (P.length < 2 ? ' uno' : '')), f = el('div', 'evf'), g = P[0], so = g?.solo, es = pod.filter(x => x.l === 1), h = !g ? 'Terminó el torneo' : so ? g.p ? 'Lo lograste' : 'Terminó el torneo' : es.length > 1 ? 'Hubo empate' : g.id === this.yo() ? 'Ganaste el torneo' : `Ganó ${g.nom}`;
    f.append(el('b', '', h), el('span', '', !yo ? `Para contar hay que jugar al menos ${MANOS_T} manos.` : so ? yo.p ? `Juntaste ${n(yo.v)} fichas jugando solo.` : `Juntaste ${n(yo.v)}. Jugando solo, la meta es ${n(SOLO.meta)}.` : yo.l === 1 && es.length < 2 ? `Juntaste ${n(yo.v)} fichas.` : `Quedaste en ${lugar(yo.l)} lugar con ${n(yo.v)} fichas.`)); if (yo?.p) { const s = el('strong', 'pdi', '+$' + n(yo.p)); f.append(s); } f.append(el('small', '', 'Ya tienes otra vez tus fichas'));
    const d = el('div', 'pes3'); [P[1], P[0], P[2]].forEach((x, i) => { if (!x) return; const k = [2, 1, 3][i], q = el('div', 'pe3 p' + k), co = this.color(x.id), a = el('i', 'ava' + (claro(co) ? ' cla' : ''), [...x.nom][0]?.toUpperCase() || '?'); a.style.background = co; q.append(a, el('b', '', x.nom), el('small', '', n(x.v)), el('s', '', String(x.l))); d.append(q); }); c.append(f); if (P.length > 1) c.append(d);
    this.a.className = 'torneo toca'; this.a.replaceChildren(c); this.a.hidden = false; const q = () => { if (c.isConnected) { this.a.hidden = true; this.a.replaceChildren(); } }; c.onclick = q; setTimeout(q, t); this.son(yo?.p && yo.l === 1 ? 'grande' : 'fanfarria', .8); if (yo?.p) this.festejo(yo.l === 1 ? 110 : 40);
  }
}
