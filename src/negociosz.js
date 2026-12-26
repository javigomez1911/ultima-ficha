// Ventana de "Mis negocios": lo que hay en caja, lo que gana cada uno y los botones para comprar o mejorar.
import { NEG, CAJA_H, NIVEL, LLENO, gana, costo, porMin, enCaja, lleno } from './negocios.js';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; }, n = x => Math.floor(x).toLocaleString('es-MX');
/** c: dónde se dibuja. yo(): la persona. ac: manda la acción. Regresa la función que lo mantiene al día. */
export function pintaNeg(c, yo, ac) {
  const h = el('div', 'nca'), mo = el('div'), b = el('b', 'cnt'), r = el('small'), k = el('button', 'oro'), g = el('div', 'nes'); mo.append(el('span', '', 'En la caja'), b, r); h.append(mo, k); k.onclick = () => ac({ a: 'cobra' });
  c.replaceChildren(el('h2', '', 'Mis negocios'), h, el('p', 'lim', `Ganan pesos solos, también con el juego cerrado. La caja guarda hasta ${CAJA_H} horas. Si trabajas un buen turno en un negocio tuyo, gana el doble por ${LLENO} minutos.`), g);
  const F = {}; for (const q in NEG) { const d = el('div', 'nego'), t = el('b', '', NEG[q].nom), s = el('span'), x = el('button'); d.append(t, s, x); g.append(d); F[q] = { d, s, x }; x.onclick = () => ac({ a: 'negocio', k: q, n: yo()?.neg?.[q] || 0 }); }
  const pon = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  return () => { const j = yo(); if (!j) return; const t = Date.now(), v = enCaja(j, t), pm = porMin(j), ll = v >= pm * 60 * CAJA_H - 1; pon(b, '$' + v.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })); pon(r, ll ? 'La caja está llena: cóbrala para seguir ganando' : `$${n(pm)} por minuto, $${n(pm * 60)} por hora`); r.className = ll ? 'mal' : ''; k.disabled = v < 1; pon(k, j.lugar === 'casino' ? `Cobrar ${n(v)} fichas` : `Cobrar $${n(v)}`);
    for (const q in NEG) { const nv = j.neg?.[q] || 0, co = costo(q, nv), f = F[q], do_ = lleno(j, q, t); f.d.classList.toggle('mio', nv > 0); pon(f.s, nv ? `Nivel ${nv}, $${n(gana(q, nv) * (do_ ? 2 : 1))} por minuto${do_ ? '. Lleno' : ''}` : `Gana $${n(gana(q, 1))} por minuto`); f.x.disabled = co === null || j.fichas + j.pesos < co; f.x.classList.toggle('oro', !f.x.disabled); pon(f.x, co === null ? `Nivel ${NIVEL}, el más alto` : `${nv ? 'Mejorar' : 'Comprar'}: ${n(co)}`); } };
}
