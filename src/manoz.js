// Cartas grandes para el celular: las mismas de la mesa, a buen tamaño y siempre nítidas.
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
export class Manoz {
  constructor(c) { this.c = c; this.k = ''; c.hidden = true; }
  /** f: filas {t: de quién es, n: total, c: [valores], on: si toca jugarla, r: resultado}; alto: espacio libre en pixeles */
  pinta(f, alto) {
    f = f.filter(q => q.c.length); const k = f.length ? JSON.stringify(f) + alto : ''; if (k === this.k) return; this.k = k; this.c.hidden = !f.length; if (!f.length) return this.c.replaceChildren();
    const d2 = f.length > 3, n = d2 ? Math.ceil(f.length / 2) : f.length, h = Math.max(38, Math.min(84, Math.floor((alto - 10) / n - 25))), w = Math.round(h * .714), A = d2 ? 84 : Math.min(176, this.c.clientWidth - 14 || 176); this.c.classList.toggle('dos', d2);
    this.c.replaceChildren(...f.map(q => { const d = el('div', 'mf' + (q.on ? ' on' : '') + (q.r ? ' ' + q.r : '')), p = el('p'), l = el('div', 'mc'), s = q.c.length > 1 ? Math.min(w + 3, (A - w) / (q.c.length - 1)) : 0; p.append(el('span', '', q.t), el('b', '', q.n)); l.style.height = h + 'px'; q.c.forEach((v, i) => { const e = el('i', v < 0 ? 'dorso' : ''); e.style.cssText = `width:${w}px;height:${h}px;left:${Math.round(i * s)}px;` + (v < 0 ? '' : `background-position:${v % 13 / 12 * 100}% ${Math.floor(v / 13) / 3 * 100}%`); l.append(e); }); d.append(p, l); return d; }));
  }
}
