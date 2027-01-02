// La Percha: el probador. Todo se prueba gratis sobre tu propio personaje; al salir sólo te quedas con lo tuyo.
import { dinero, cuenta } from './pago.js';
import { MODA, SECC, LISTA, tiene, compradas, huella } from './moda.js'; import { T, V, PI, lim, mez, amort } from './mundo.js'; import { PUEBLO } from './planos.js'; import { media } from './numeros.js'; import { precioR, barata, evento, reloj } from './evento.js'; import { ahora } from './guardia.js'; import { rango, pideRopa, RANGOS } from './fama.js';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
export const ICO = 12; // iconos por renglón en mat/ropa.webp
/** Lo que va en el torso se reparte en cuatro pestañas, para no buscar entre más de cien */
const torso = n => /^(Hoodie|Sudadera|Suéter|Cuello alto)/.test(n) ? 'cs' : /^(Bomber|Varsity|Chamarra|Saco|Chaleco|Biker|Mezclilla|Acolchada|Deportiva)/.test(n) ? 'cj' : /^(Camisa|Polo|Leñadora|Hawaiana)/.test(n) ? 'cm' : 'c';
const LUJO = 1e5, PES = SECC.flatMap(q => q[0] === 'c' ? [q, ['cm', 'Camisas'], ['cs', 'Hoodies'], ['cj', 'Chamarras']] : [q]), EN = Object.fromEntries(LISTA.map(i => [i, MODA[i].s === 'c' ? torso(MODA[i].n) : MODA[i].s]));
const POR = Object.fromEntries([...PES.map(([s]) => [s, LISTA.filter(i => EN[i] === s)]), ['l', LISTA.filter(i => MODA[i].v >= LUJO)]].map(([s, l]) => [s, l.sort((a, b) => MODA[a].v - MODA[b].v)]));
/** Encuadre por sección: distancia, altura desde la cabeza, ángulo de la cámara y giro del personaje */
const TOMA = { g: [1.75, .02, 24, .3], o: [1.2, -.06, 20, .3], f: [1.2, -.09, 20, .3], k: [2.1, -.28, 25, .2], c: [3, -.42, 27, .25], p: [3.7, -1.02, 28, .3], z: [2.1, -1.52, 26, .55], w: [2, -.86, 25, .2], m: [1.7, -.83, 25, -.75], r: [1.15, -.98, 24, -.75], e: [3.6, -.42, 28, PI + .55], t: [4.4, -.82, 27, .3] };
const toma = s => TOMA[s === 'l' ? 't' : s[0]], pesos = n => '$' + n.toLocaleString('es-MX'), $c = v => v >= 1e6 ? '$' + media(v) : pesos(v);
export class Tienda {
  /** o: { p: tu personaje, j(): tu cuenta, ac(accion), toca(sonido), sale() } */
  constructor(raiz, o) {
    Object.assign(this, o); this.r = raiz; this.s = 'g'; this.pu = { ...(this.j().rp?.p || {}) }; this.sel = null; this.co = 0; this.g = this.gm = .3; this.to = TOMA.t.slice(); this.za = 1; this.arr = null; this.cab = 1.68; raiz.hidden = false; raiz.replaceChildren();
    const gi = el('div', 'tgi'), pa = el('section', 'tpa'), iz = el('div', 'tiz'), b = el('button', 'cie'); b.onclick = () => this.cierra(); this.di = el('div', 'tdi'); b.setAttribute('aria-label', 'Salir'); this.bt = el('div', 'tba'); iz.append(b, this.di, this.bt); this.ta = el('div', 'tta'); this.ta.setAttribute('role', 'tablist'); this.re = el('div', 'tre'); this.pi = el('div', 'tpi'); pa.append(this.ta, this.re, this.pi); pa.setAttribute('aria-label', 'La Percha'); raiz.append(gi, iz, pa); this.pa = pa;
    for (const [s, n] of [['l', 'De lujo'], ...PES, ['t', 'Lo mío']]) { const q = el('button', '', n); q.dataset.s = s; q.setAttribute('role', 'tab'); q.onclick = () => this.seccion(s); this.ta.append(q); }
    gi.onpointerdown = e => { gi.setPointerCapture(e.pointerId); this.arr = [e.pointerId, e.clientX]; }; gi.onpointermove = e => { if (this.arr?.[0] !== e.pointerId) return; this.gm += (e.clientX - this.arr[1]) * .011; this.arr[1] = e.clientX; }; gi.onpointerup = gi.onpointercancel = () => { this.arr = null; }; gi.onwheel = e => { this.za = lim(this.za + e.deltaY * .0008, .72, 1.25); };
    this.tecla = e => { if (e.key === 'Escape') { e.preventDefault(); this.cierra(); } }; addEventListener('keydown', this.tecla); this.seccion('g', true); this.ta.scrollLeft = 0;
  }
  seccion(s, ya) { this.s = s; this.za = 1; this.gm = toma(s)[3]; if (ya) this.g = this.gm; const q = s !== 'l' && s !== 't' && Object.values(this.pu).find(q => EN[q[0]] === s); this.sel = q ? q[0] : null; this.co = q ? q[1] : 0; for (const b of this.ta.children) b.setAttribute('aria-selected', b.dataset.s === s); if (!ya) { const b = [...this.ta.children].find(b => b.dataset.s === s); this.ta.scrollTo({ left: b.offsetLeft - this.ta.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } this.re.scrollTop = 0; this.lista(); this.pinta(); }
  lista() {
    const r = this.j().rp, l = this.s === 't' ? compradas(r).sort((a, b) => MODA[b].v - MODA[a].v) : POR[this.s]; this.re.replaceChildren(); this.ct = new Map();
    if (this.s === 't' && !l.length) { this.re.append(el('p', 'tva', 'Todavía no compras nada. Todo lo de la tienda te lo puedes probar gratis.')); return; }
    for (const id of l) { const x = MODA[id], i = LISTA.indexOf(id), b = el('button', 'tpr'), im = el('i'), n = el('b', '', x.n), p = el('span'); im.style.backgroundPosition = `${i % ICO / (ICO - 1) * 100}% ${(i / ICO | 0) / (Math.ceil(LISTA.length / ICO) - 1) * 100}%`; b.append(im, n, p); b.onclick = () => this.elige(id); this.re.append(b); this.ct.set(id, [b, p]); }
  }
  puesto(id) { const x = MODA[id]; return this.pu[x.s]?.[0] === id; }
  elige(id) {
    const x = MODA[id], mio = tiene(this.j().rp, id); this.toca('clic');
    if (this.puesto(id) && this.sel === id) { const { [x.s]: _, ...p } = this.pu; this.pu = p; this.sel = null; if (mio) this.ac({ a: 'ropa', o: 'quita', x: id }); }
    else { this.sel = id; this.co = this.puesto(id) ? this.pu[x.s][1] : 0; this.pu = { ...this.pu, [x.s]: [id, this.co] }; if (mio) this.ac({ a: 'ropa', o: 'pon', x: id, c: this.co }); if (x.s === 'e' || this.s === 't' || this.s === 'l') this.gm = x.b === 'cruzada' ? .75 : TOMA[x.s][3]; } this.viste(); this.pinta();
  }
  color(c) { const x = MODA[this.sel]; this.co = c; this.pu = { ...this.pu, [x.s]: [x.id, c] }; if (tiene(this.j().rp, x.id)) this.ac({ a: 'ropa', o: 'pon', x: x.id, c }); this.viste(); this.pinta(); }
  viste() { this.p.viste(this.pu); }
  /** Lo que traes puesto de prueba y todavía no es tuyo */
  prueba() { const r = this.j().rp; return Object.values(this.pu).filter(q => !tiene(r, q[0])); }
  compra(l) { for (const [x, c] of l) this.ac({ a: 'ropa', o: 'compra', x, c, v: this.pr(MODA[x].v) }); }
  /** Lo que cuesta ahora: en la barata, menos */
  pr(v) { return precioR(v, ahora()); }
  /** La cuenta de la barata. Si empieza o termina con la tienda abierta, los precios cambian en ese momento */
  cuenta() { const t = ahora(), e = barata(t) ? evento(t) : null, s = e ? reloj(e.fin - t) : ''; if (s === this.cs) return; const c = !s !== !this.cs; this.cs = s; this.bt.hidden = !s; if (c) { this.bt.replaceChildren(el('b', '', e ? `Barata −${e.d} %` : ''), el('time')); this.pinta(); } if (s) this.bt.lastChild.textContent = s; }
  pinta() {
    const j = this.j(), r = j.rp, hay = dinero(j); this.di.replaceChildren(el('b', '', pesos(Math.floor(hay)).length > (innerHeight < 521 ? 10 : 13) ? '$' + media(hay) : pesos(Math.floor(hay))), el('span', '', cuenta(j))); if (this.s === 't' && this.ct.size !== compradas(r).length) this.lista();
    for (const [id, [b, p]] of this.ct) { const x = MODA[id], mio = tiene(r, id), pu = this.puesto(id); b.classList.toggle('mio', mio); b.setAttribute('aria-pressed', pu); p.textContent = mio ? pu ? 'Puesto' : 'Tuyo' : $c(this.pr(x.v)); if (!mio && this.pr(x.v) < x.v) p.prepend(el('s', '', $c(x.v)), ' '); p.classList.toggle('caro', !mio && this.pr(x.v) > hay); }
    const f = this.pi, x = this.sel && MODA[this.sel]; f.replaceChildren(); const l = this.prueba(), to = l.reduce((s, q) => s + this.pr(MODA[q[0]].v), 0);
    if (!x) { f.append(el('p', '', this.s === 't' ? compradas(r).length ? `Tienes ${compradas(r).length} de ${LISTA.length} productos.` : '' : 'Toca un producto para probártelo.')); if (Object.keys(this.pu).length) { const b = el('button', '', 'Quitarme todo'); b.onclick = () => { this.pu = {}; this.ac({ a: 'ropa', o: 'nada' }); this.viste(); this.pinta(); }; f.append(b); } return; }
    const d = el('div', 'tno'), c = el('div', 'tco'); c.setAttribute('role', 'radiogroup'); c.setAttribute('aria-label', 'Color'); d.append(el('b', '', x.n), el('span', '', x.c[this.co][0])); x.c.forEach((k, i) => { const b = el('button'); b.style.background = k[1]; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', k[0]); b.setAttribute('aria-checked', i === this.co); b.onclick = () => this.color(i); c.append(b); }); d.append(c); f.append(d);
    const a = el('div', 'tbo'), mio = tiene(r, x.id); if (mio) { const b = el('button', '', 'Quitarme'); b.onclick = () => this.elige(x.id); a.append(el('span', 'tmi', 'Es tuyo'), b); } else { const pi = pideRopa(x.v), cer = rango(this.j().fa) < pi, v = this.pr(x.v), b = el('button', 'oro', cer ? `Rango ${pi}: ${RANGOS[pi - 1].t}` : hay < v ? `Te faltan ${media(v - hay) === String(v - hay) ? pesos(Math.ceil(v - hay)) : '$' + media(Math.ceil(v - hay))}` : `Comprar por ${pesos(v)}`); b.disabled = cer || hay < v; if (v < x.v && !cer) a.append(el('small', 'tah', `Ahorras ${pesos(x.v - v)}`)); b.onclick = () => this.compra([[x.id, this.co]]); a.append(b); }
    if (l.length > 1 && hay >= to) { const b = el('button', '', `Todo lo que me probé: ${pesos(to)}`); b.onclick = () => this.compra(l); a.append(b); } f.append(a);
  }
  cam(dt) {
    this.cuenta();
    const [x, z] = PUEBLO.ropa.pr, t = toma((this.s === 't' || this.s === 'l') && this.sel ? MODA[this.sel].s : this.s), k = amort(5, dt); for (let i = 0; i < 3; i++) this.to[i] = mez(this.to[i], t[i], k); this.g = mez(this.g, this.gm, amort(9, dt)); const p = this.p; p.position.set(x, .184, z); p.rotation.y = this.g; const h = p.h?.Bip01_Head; if (h) { h.getWorldPosition(this.v ||= V()); this.cab = mez(this.cab, this.v.y - .18, .2); }
    const y = this.cab + .27 + this.to[1], d = this.to[0] * this.za; return { p: V(x, y + .06 * d, z + d), o: V(x, y, z), f: this.to[2], c: [-this.pa.offsetWidth / 2, 0] };
  }
  cierra() { removeEventListener('keydown', this.tecla); this.r.hidden = true; this.r.replaceChildren(); this.p.viste(this.j()?.rp?.p || {}); this.sale(); }
}
export { huella };
