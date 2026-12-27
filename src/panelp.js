// Póker: con cuánto te sientas y cuánto subes.
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; }, num = n => Math.floor(n).toLocaleString('es-MX');
/** Barra para escoger un monto entre min y max, de paso en paso. Los extremos siempre se pueden alcanzar */
export function monto(min, max, paso, ini, atajos = []) {
  const c = el('div', 'mto'), v = el('b', '', ''), r = el('input'), f = el('div', 'mf_'), at = el('div', 'at'), n = Math.max(1, Math.ceil((max - min) / paso)), de = i => i >= n ? max : min + i * paso, a = x => x >= max ? n : Math.max(0, Math.min(n, Math.round((x - min) / paso))); r.type = 'range'; r.min = 0; r.max = n; r.setAttribute('aria-label', 'Cantidad'); let i = a(ini);
  const pon = x => { i = Math.max(0, Math.min(n, x)); r.value = i; v.textContent = num(de(i)); r.setAttribute('aria-valuetext', num(de(i))); r.style.setProperty('--p', i / n * 100 + '%'); }; r.oninput = () => pon(+r.value); const b = (t, d, l) => { const q = el('button', '', t); q.type = 'button'; q.setAttribute('aria-label', l); q.onclick = () => pon(i + d); return q; }; f.append(b('−', -1, 'Menos'), r, b('+', 1, 'Más')); for (const [t, x] of atajos) { const q = el('button', '', t); q.type = 'button'; q.onclick = () => pon(a(Math.max(min, Math.min(max, x)))); at.append(q); } c.append(v, f); if (atajos.length) c.append(at); pon(i); return { c, v: () => de(i) };
}
/** La hoja para subir, arriba de los botones */
export class Subida {
  constructor() { this.c = el('div'); this.c.id = 'sub'; this.c.hidden = true; this.k = ''; }
  cierra() { this.c.hidden = true; this.k = ''; }
  /** op: opciones de la mano; bote; cg: ciega grande; ok(monto total de la ronda) */
  abre(k, op, v, cg, ok) {
    if (this.k === k) return this.cierra(); this.k = k; const mio = op.max, bo = v.bote, pago = v.sub, a = f => pago + Math.floor((bo + op.paga) * f / cg * 2) * cg / 2, m = monto(op.min, op.max, cg / 2, op.min, [['Medio bote', a(.5)], ['Bote', a(1)], ['Todo', mio]]), b = el('button', 'oro', 'Confirmar'), x = el('button', '', 'Cerrar'); b.onclick = () => { const q = m.v(); this.cierra(); ok(q); }; x.onclick = () => this.cierra(); const d = el('div', 'bs'); d.append(x, b); this.c.replaceChildren(el('small', '', pago ? 'Subir a' : 'Apostar'), m.c, d); this.c.hidden = false;
  }
}
