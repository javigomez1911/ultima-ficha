// Póker: con cuánto te sientas y cuánto subes.
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; }, num = n => Math.floor(n).toLocaleString('es-MX');
/** Barra para escoger un monto entre min y max, de paso en paso. Los extremos siempre se pueden alcanzar. Con `esc` la cantidad también se escribe (vacía vale 0) y la barra va pareja: a la mitad, la mitad. `cam` avisa cada cambio */
export function monto(min, max, paso, ini, atajos = [], esc = false, cam) {
  // con cantidades enormes la barra avanza por proporción, en números redondos: así se puede escoger tanto un millón como mil millones
  const c = el('div', 'mto'), v = el(esc ? 'input' : 'b'), r = el('input'), f = el('div', 'mf_'), at = el('div', 'at'), pa = Math.max(1, Math.ceil((max - min) / paso)), pro = pa > 2000 && min > 0, n = esc ? Math.min(pa, 100) : pro ? 300 : pa, red = x => { const q = Math.max(paso, 10 ** (Math.floor(Math.log10(x)) - 2)); return Math.max(min, Math.min(max, Math.round(x / q) * q)); };
  const de = i => i >= n ? max : i <= 0 ? min : esc ? red(min + (max - min) * i / n) : pro ? red(min * (max / min) ** (i / n)) : min + i * paso, a = x => x >= max ? n : Math.max(0, Math.min(n, Math.round(esc ? n * (x - min) / Math.max(1, max - min) : pro ? n * Math.log(x / min) / Math.log(max / min) : (x - min) / paso))); r.type = 'range'; r.min = 0; r.max = n; r.setAttribute('aria-label', 'Cantidad'); let i = 0, val = min; if (esc) { v.inputMode = 'numeric'; v.maxLength = 21; v.setAttribute('aria-label', 'Escribe la cantidad'); v.oninput = () => { const t = v.value.replace(/\D/g, ''), x = Math.min(max, +t); if (t && x >= min) return pon(a(x), x); val = 0; v.value = ''; r.value = 0; r.style.setProperty('--p', '0%'); cam?.(0); }; }
  const pon = (x, y) => { i = Math.max(0, Math.min(n, x)); val = y ?? de(i); r.value = i; v[esc ? 'value' : 'textContent'] = num(val); r.setAttribute('aria-valuetext', num(val)); r.style.setProperty('--p', i / n * 100 + '%'); cam?.(val); }, en = x => { x = x >= max ? max : Math.max(min, min + Math.round((x - min) / paso) * paso); pon(a(x), Math.min(max, x)); }; r.oninput = () => pon(+r.value); const b = (t, d, l) => { const q = el('button', '', t); q.type = 'button'; q.setAttribute('aria-label', l); q.onclick = () => pon(i + d); return q; }; f.append(b('−', -1, 'Menos'), r, b('+', 1, 'Más')); for (const [t, x] of atajos) { const q = el('button', '', t); q.type = 'button'; q.onclick = () => en(x); at.append(q); } c.append(v, f); if (atajos.length) c.append(at); en(ini); return { c, v: () => val };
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
