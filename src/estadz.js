// Lo que ha salido en la mesa: caminos de baccarat y últimos números de la ruleta.
import * as C from './caminos.js'; import { ROJOS } from './reglas.js';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; }, chico = () => innerWidth < 701 && innerHeight > innerWidth, bajo = () => innerHeight < 521;
export class Estad {
  constructor(c) { this.c = c; this.ab = {}; const h = this.h = el('button', 'eh'); this.ce = el('div', 'ec'); h.append(this.ce, el('i')); h.onclick = () => { this.ab[this.m] = !this.abierto(); this.k = ''; this.pinta(this.m, this.v); }; this.lz = el('canvas'); this.pg = el('div', 'ep'); c.append(h, this.lz, this.pg); addEventListener('resize', () => { this.k = ''; if (this.v && !this.c.hidden) this.pinta(this.m, this.v); }); }
  abierto() { return this.ab[this.m] ?? !(chico() || bajo() || this.corto); }
  /** m: letra de la mesa; v: su estado */
  pinta(m, v) {
    this.m = m; this.v = v; const si = m === 'c' || m === 'r'; this.c.hidden = !si; if (!si) return; const ab = this.abierto(), k = m + ab + innerWidth + v.hist.join(); if (k === this.k) return; this.k = k; this.c.dataset.t = m; this.c.classList.toggle('ab', ab); this.h.setAttribute('aria-expanded', ab); m === 'c' ? this.bac(v.hist, ab) : this.rul(v.hist, ab);
  }
  tela(w, h) { const d = Math.min(3, devicePixelRatio || 1), c = this.lz; c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.width = w + 'px'; c.style.height = h + 'px'; const g = c.getContext('2d'); g.scale(d, d); return g; }
  ancho() { return chico() ? Math.min(innerWidth - 32, 420) : 342; }
  bac(h, ab) {
    const c = C.cuentas(h), pc = n => c.n ? Math.round(n / c.n * 100) + ' %' : ''; this.ce.replaceChildren(...[['j', 'Jugador', c.j], ['b', 'Banca', c.b], ['e', 'Empate', c.e]].map(([q, t, n]) => { const s = el('span', 'e' + q, t + ' '); s.append(el('b', '', n), el('small', '', pc(n))); return s; }));
    this.c.setAttribute('aria-label', `Han salido ${c.n} manos: Jugador ${c.j}, Banca ${c.b}, Empate ${c.e}, pareja de Jugador ${c.pj}, pareja de Banca ${c.pb}`); this.lz.hidden = !ab && !chico(); this.pg.hidden = !ab; const W = this.ancho();
    if (!ab) { if (chico()) { const q = 10, g = this.tela(W, q * 6); C.grande(g, h, 0, 0, W, q); } return; }
    const s = 5, r = W < 325 ? 4.5 : 5, q = 12, a = (q * 6 + r * 12 + s * 2) / 6, w1 = a * 6, x2 = w1 + s, w2 = W - x2, g = this.tela(W, a * 6 + .5); C.plato(g, h, 0, 0, w1, a); C.grande(g, h, x2, 0, w2, q); let y = q * 6 + s; C.derivada(g, h, 1, x2, y, w2, r); y += r * 6 + s; const m = (w2 - s) / 2; C.derivada(g, h, 2, x2, y, m, r); C.derivada(g, h, 3, x2 + m + s, y, m, r);
    this.pg.replaceChildren(el('span', '', `Mano ${c.n}`), el('span', '', `Par J ${c.pj}`), el('span', '', `Par B ${c.pb}`), el('span', '', `Naturales ${c.nat}`), ...['j', 'b'].map(z => { const d = C.pregunta(h, z), b = el('span', 'pr e' + z, z === 'j' ? 'Si sale J' : 'Si sale B'), t = document.createElement('canvas'), p = 2; t.width = 54 * p; t.height = 16 * p; const o = t.getContext('2d'); o.scale(p, p); o.fillStyle = '#fbf7ec'; o.fillRect(0, 0, 54, 16); d.forEach((x, i) => { if (x) C.marca(o, i + 1, x, 9 + i * 18, 8, 13); }); b.title = 'Lo que se anotaría en ojo grande, chico y cucaracha si esa fuera la siguiente mano'; b.append(t); return b; }));
  }
  rul(h, ab) {
    this.lz.hidden = true; const n = chico() ? 9 : 12, num = (x, q = '') => el('span', 'nu ' + (x === 0 ? 'ce' : ROJOS.has(x) ? 'ro' : 'ne') + q, x); this.ce.replaceChildren(...h.slice(0, n).map((x, i) => num(x, i ? '' : ' ul'))); if (!h.length) this.ce.append(el('small', '', 'Aquí se anotan los números que salgan')); this.c.setAttribute('aria-label', h.length ? `Últimos números: ${h.slice(0, n).join(', ')}` : 'Sin números todavía'); this.pg.hidden = !ab || !h.length; if (this.pg.hidden) return;
    const T = h.length, f = q => Math.round(h.filter(q).length / T * 100), ve = Array(37).fill(0); for (const x of h) ve[x]++; const or = [...ve.keys()].sort((a, b) => ve[b] - ve[a] || a - b), fila = (t, ...x) => { const d = el('div', 'fl'); d.append(el('em', '', t), ...x); return d; }, ba = (...p) => { const b = el('div', 'ba'); for (const [t, v, c] of p) { const s = el('span', c, `${t} ${v} %`); s.style.flex = `${Math.max(v, 22)} 1 0`; b.append(s); } return b; };
    this.pg.replaceChildren(ba(['Rojo', f(x => x && ROJOS.has(x)), 'ro'], ['Cero', f(x => !x), 'ce'], ['Negro', f(x => x && !ROJOS.has(x)), 'ne']), ba(['Par', f(x => x && x % 2 === 0), 'gr'], ['Impar', f(x => x % 2), 'gr']), ...(T >= 12 ? [fila('Más salen', ...or.slice(0, 5).map(x => num(x))), fila('Menos salen', ...or.slice(-5).reverse().map(x => num(x)))] : []), el('small', '', `En ${T === 1 ? 'el último tiro' : `los últimos ${T} tiros`}`));
  }
}
