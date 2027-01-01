// El teclado de números del juego. En el celular sustituye al del teléfono, que en iPhone deja el 0 pegado a la barra de inicio.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const BOR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.500h11.500v13H9L3 12zM12.500 9.500l5 5M17.500 9.500l-5 5"/></svg>';
/** Lo que queda en un campo al tocar una tecla. fresco: lo que hay se reemplaza en vez de seguirle */
export function escribe(v, k, fresco, largo = 15) { const d = String(v).replace(/\D/g, ''); if (k === 'x') return d.slice(0, -1); return ((fresco ? '' : d) + k).replace(/^0+(?=\d)/, '').slice(0, largo); }
/** Las doce teclas, para el campo que diga `campo()` */
export function teclado(campo, son) {
  const c = el('div', 'tcl'); c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Teclado de números'); let cual = null, fresco = true;
  const pica = k => { const i = campo(); if (!i || i.disabled) return; if (cual !== i) { cual = i; fresco = true; } const n = escribe(i.value, k, fresco && k !== 'x'); fresco = false; i.value = n; i.dispatchEvent(new Event('input', { bubbles: true })); son?.(); };
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'x']) { const b = el('button', k === 'x' ? 'bor' : '', k === 'x' ? undefined : k); b.type = 'button'; if (k === 'x') { b.innerHTML = BOR; b.setAttribute('aria-label', 'Borrar'); } let t = 0; const ya = () => { clearTimeout(t); clearInterval(t); }; b.onpointerdown = e => { e.preventDefault(); pica(k); if (k === 'x') t = setTimeout(() => { t = setInterval(() => pica('x'), 70); }, 380); }; b.onpointerup = b.onpointerleave = b.onpointercancel = ya; b.onclick = e => { if (!e.detail) pica(k); }; /* con el teclado de la computadora */ c.append(b); }
  c.nuevo = () => { fresco = true; }; return c;
}
/** En pantallas táctiles, cualquier campo de números abre este teclado junto a la ventana, siempre arriba de la barra del teléfono.
 * No depende del foco: en iPhone el campo lo pierde con cada toque. Se cierra con «Listo», al tocar fuera de la ventana, al pasar a otro campo o al cerrarse la ventana */
export function flota(son) {
  let P = null, de = null, T = null; const cierra = () => { P?.remove(); P = de = T = null; }, es = e => e?.matches?.('input[data-nu]') && !e.closest('.caj,.baul');
  const abre = i => { if (de === i) return; cierra(); de = i; P = el('aside', 'tcf'); /* aside: los div de las ventanas traen su propio acomodo */ T = teclado(() => de, son); const l = el('button', 'oro', 'Listo'); l.type = 'button'; l.onclick = () => { i.blur(); cierra(); }; P.append(T, l); P.addEventListener('mousedown', e => e.preventDefault()); /* que el campo siga marcado */ (i.closest('dialog') || document.body).append(P); const r = i.getBoundingClientRect(); P.classList.toggle('izq', r.left > innerWidth - r.right); };
  document.addEventListener('focusin', e => { if (es(e.target)) abre(e.target); else if (P && !P.contains(e.target) && e.target.matches('input,textarea,select')) cierra(); });
  document.addEventListener('pointerdown', e => { const q = e.target; if (es(q)) return abre(q); if (!P || P.contains(q)) return; if (!de.isConnected) return cierra(); /* dentro de la misma ventanita se queda: si se cerrara aquí, la ventana se movería bajo el dedo */ if (de.closest('.cob')?.contains(q) && q !== de.closest('.cob')) return T.nuevo(); de.blur(); cierra(); }, true);
  new MutationObserver(() => { if (de && !de.isConnected) cierra(); }).observe(document.body, { childList: true, subtree: true });
}
