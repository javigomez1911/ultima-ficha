// Ventana de la cuenta: crear, entrar, recuperar, salir y borrar.
import { nube } from './nube.js';
const US = '<label>Usuario<input name="u" maxlength="16" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>', CO = (a, t = 'Contraseña') => `<label>${t}<input name="p" type="password" maxlength="72" autocomplete="${a}" required></label>`;
const VISTAS = {
  crear: ['Crear cuenta', 'Tus fichas, tu dinero y tu experiencia te siguen a cualquier aparato.', US + CO('new-password', 'Contraseña, de 8 letras o más') + '<label>Clave de invitación<input name="i" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Te la da quien te invitó" required></label>', 'Crear cuenta'],
  entrar: ['Entrar a mi cuenta', 'Sigue con las fichas de tu cuenta.', US + CO('current-password'), 'Entrar'],
  recuperar: ['Recuperar mi cuenta', 'Usa el código que te dimos al crearla y elige otra contraseña.', US + '<label>Código de recuperación<input name="k" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>' + CO('new-password', 'Contraseña nueva, de 8 letras o más'), 'Cambiar contraseña'],
  borrar: ['Borrar mi cuenta', 'Se borran para siempre tus fichas, tu dinero y tu experiencia. No se puede deshacer.', CO('current-password'), 'Borrar para siempre'],
};
/** caja: el <dialog>. traes(): lo guardado sin cuenta. listo(): refresca el menú. mudada(): lo que había sin cuenta ya es de la cuenta */
export function ventana(caja, { traes, listo, mudada }) {
  const d = caja.firstElementChild, $ = s => d.querySelector(s); caja.addEventListener('close', () => { d.replaceChildren(); listo(); }, { once: true });
  const abre = v => (v === 'mia' ? mia() : forma(v));
  const boton = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; return b; };
  function forma(v) {
    const [t, x, campos, b] = VISTAS[v]; d.innerHTML = `<h2>${t}</h2><p>${x}</p><form class="cta">${campos}<p class="mal" role="alert"></p><button class="${v === 'borrar' ? 'no' : 'oro'}">${b}</button></form><p class="fila sola"></p>`;
    $('.fila').append(...(v === 'crear' ? [boton('Ya tengo cuenta', () => abre('entrar'))] : v === 'entrar' ? [boton('Crear cuenta', () => abre('crear')), boton('Olvidé mi contraseña', () => abre('recuperar'))] : [boton('Regresar', () => abre(v === 'borrar' ? 'mia' : 'entrar'))]));
    const f = $('form'); f.noValidate = true; f.querySelector('input').focus(); f.onsubmit = async e => {
      e.preventDefault(); const q = n => f.elements[n]?.value || '', bo = f.querySelector('button'), m = f.querySelector('.mal'); if ([...f.querySelectorAll('input')].some(i => !i.value.trim())) { m.textContent = 'Falta llenar un dato.'; return; } bo.disabled = true; m.textContent = '';
      const g = traes(), r = v === 'crear' ? await nube.crea(q('u'), q('p'), g, q('i')) : v === 'entrar' ? await nube.entra(q('u'), q('p')) : v === 'recuperar' ? await nube.recupera(q('u'), q('k'), q('p')) : await nube.borra(q('p'));
      if (v === 'crear' && !r.error) mudada(); if (!f.isConnected && !r.codigo) return listo(); bo.disabled = false; if (r.error && r.error !== 'sesion') { m.textContent = r.error; return; } if (r.codigo) return codigo(r.codigo); if (nube.on) await nube.abre(); if (caja.open) caja.close(); else listo();
    };
  }
  function codigo(k) {
    d.innerHTML = '<h2>Guarda este código</h2><p>Es la única forma de recuperar tu cuenta si olvidas la contraseña. No se vuelve a mostrar.</p><p class="cod"></p><p class="fila"></p>'; $('.cod').textContent = k; if (!caja.open) caja.showModal();
    const b = boton('Copiar código', async () => { try { await navigator.clipboard.writeText(k); b.textContent = 'Copiado'; } catch { getSelection().selectAllChildren($('.cod')); b.textContent = 'Selecciónalo y cópialo'; } }); const ya = boton('Ya lo guardé', () => caja.close()); ya.className = 'oro'; $('.fila').append(b, ya); nube.abre().then(listo);
  }
  function mia() {
    d.innerHTML = '<h2></h2><p>Tus fichas se guardan en tu cuenta. Entra con el mismo usuario en otro aparato para seguir ahí.</p><p class="mal" role="alert"></p><p class="fila"></p>'; $('h2').textContent = nube.usuario;
    $('.fila').append(boton('Cerrar sesión', async () => { if (await nube.sale()) caja.close(); else $('.mal').textContent = 'Faltan fichas por guardar y no hay internet. Intenta en un momento.'; }), boton('Borrar cuenta', () => abre('borrar')));
  }
  abre(nube.on ? 'mia' : 'crear'); if (!caja.open) caja.showModal(); caja.scrollTop = 0;
}
