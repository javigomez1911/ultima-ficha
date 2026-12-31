// Las animaciones de la pantalla: números que cambian dígito por dígito, tarjetas que se voltean, dinero que vuela a tu saldo y el festejo de los logros.
const quieto = matchMedia('(prefers-reduced-motion:reduce)'), R = Math.random, el = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
/** Cambia sólo los dígitos distintos: el viejo sale borroso y el nuevo entra. Se comparan desde la derecha, como se lee un saldo */
export function digitos(n, t, sube = true) {
  const v = n.dataset.v ?? ''; if (v === t) return; n.dataset.v = t; if (quieto.matches || !v || !n.offsetParent) { n.textContent = t; return; } const f = document.createDocumentFragment(); let k = 0;
  for (let i = 0; i < t.length; i++) { const a = v[v.length - t.length + i] ?? '', c = t[i]; if (a === c || !/\d/.test(c)) { f.append(c); continue; } const s = el('span', 'dg' + (sube ? '' : ' baja')), u = el('u'); s.dataset.v = /\d/.test(a) ? a : ''; s.style.setProperty('--i', k++); u.textContent = c; s.append(u); f.append(s); } n.replaceChildren(f);
}
/** Un reloj de tarjetas. Los dígitos van en atributos: el texto de verdad lo lleva quien lo use */
export class Tarjetas {
  constructor(n) { this.n = n; this.v = ''; this.c = []; }
  pon(t) {
    if (t === this.v) return; if (t.length !== this.v.length) { this.n.replaceChildren(...[...t].map(x => { if (x === ':') return el('i', 'tdos'); const c = el('i', 'tar'); for (const q of ['ta', 'tb', 'tc', 'td']) c.append(el('i', q)); for (const q of c.children) q.dataset.d = x; return c; })); this.v = t; return; }
    [...t].forEach((x, i) => { const a = this.v[i]; if (a === x || x === ':') return; const c = this.n.children[i], [ar, ab, ca, su] = c.children; ar.dataset.d = su.dataset.d = x; ab.dataset.d = ca.dataset.d = a; c.classList.remove('gi'); if (quieto.matches) ab.dataset.d = x; else { void c.offsetWidth; c.classList.add('gi'); } }); this.v = t;
  }
}
const BILLETE = '<svg viewBox="0 0 32 20"><rect x=".7" y=".7" width="30.600" height="18.600" rx="2.400" fill="#3d9460" stroke="#1d5a38" stroke-width="1.400"/><rect x="3.600" y="3.600" width="24.800" height="12.800" rx="1" fill="none" stroke="#cdeed6"/><circle cx="16" cy="10" r="4" fill="#cdeed6"/></svg>', FICHA = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#a3202f"/><circle cx="12" cy="12" r="9" fill="none" stroke="#f6ecd6" stroke-width="3.600" stroke-dasharray="4.710 4.710"/><circle cx="12" cy="12" r="5.600" fill="#7d1522" stroke="#f6ecd6"/></svg>';
/** Billetes o fichas que salen de `de` y caen en `a`. toca(i) suena con cada uno; llega() cuando toca el primero */
export function vuela(a, { de, n = 9, ficha = false, toca, llega }) {
  const r = a.getBoundingClientRect(); if (quieto.matches || !r.width || document.hidden) return llega?.(); const x1 = r.left + r.width / 2, y1 = r.top + r.height / 2, [x0, y0] = de || [innerWidth / 2, innerHeight * .56], w = ficha ? 24 : 32; let ya = 0;
  for (let i = 0; i < n; i++) {
    const e = el('i', 'vol_'); e.innerHTML = ficha ? FICHA : BILLETE; e.style.width = w + 'px'; document.body.append(e); const an = i / n * 6.283 + R(), q = 34 + R() * 46, sx = x0 + Math.cos(an) * q * 1.4, sy = y0 + Math.sin(an) * q, g = (R() - .5) * 260, p = (x, y, k, z) => `translate(${x - w / 2}px,${y - 10}px) scale(${k}) rotate(${z}deg)`;
    const m = e.animate([{ transform: p(x0, y0, .2, 0), opacity: 0, easing: 'cubic-bezier(.15,.9,.3,1)' }, { transform: p(sx, sy, 1.08, g), opacity: 1, offset: .36, easing: 'cubic-bezier(.6,0,.85,.4)' }, { transform: p((sx + x1) / 2 + (sy - y1) * .16, (sy + y1) / 2 - 18, .95, g * .5), opacity: 1, offset: .74, easing: 'cubic-bezier(.3,.3,.7,1)' }, { transform: p(x1, y1, .5, 0), opacity: 1 }], { duration: 760 + i * 46, fill: 'both' });
    m.onfinish = m.oncancel = () => { e.remove(); if (!ya++) llega?.(); if (i % 2 === 0) toca?.(i); a.animate([{ scale: 1.16 }, { scale: 1 }], { duration: 170, easing: 'ease-out' }); };
  }
}
/** Dónde tocó la persona por última vez: de ahí nace el festejo de lo que acaba de comprar */
export const dedo = { x: 0, y: 0, t: -9e9 }; addEventListener('pointerdown', e => { dedo.x = e.clientX; dedo.y = e.clientY; dedo.t = performance.now(); }, { capture: true, passive: true });
const COL = ['#ffdf9a', '#d3a24a', '#f6ecd6', '#3d9460', '#a3202f', '#fff6dc'];
/** Papeles de colores y un anillo de luz. n: cuántos papeles. Va encima de la ventana que esté abierta */
export function festejo(n = 70, de) {
  if (quieto.matches || document.hidden) return; document.querySelectorAll('.fes_').forEach(e => e.remove()); const top = [...document.querySelectorAll('dialog[open]')].pop() || document.body, c = el('canvas', 'fes_'), g = c.getContext('2d'), k = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight; c.width = W * k; c.height = H * k; top.append(c); const b = c.getBoundingClientRect(), dx = -b.left, dy = -b.top; c.style.margin = `${dy}px 0 0 ${dx}px`;
  const [x, y] = de || (performance.now() - dedo.t < 1200 ? [dedo.x, dedo.y] : [W / 2, H * .62]), P = Array.from({ length: n }, () => { const a = -Math.PI / 2 + (R() - .5) * 2.5, v = (340 + R() * 560) * Math.min(1, H / 620 + .25); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + R() * 6, h: 8 + R() * 8, a: R() * 6, va: (R() - .5) * 12, f: R() * 6, vf: 6 + R() * 9, c: COL[R() * COL.length | 0] }; }); let t0 = performance.now(), ta = t0;
  const pinta = t => { const dt = Math.min(.04, (t - ta) / 1000), s = (t - t0) / 1000; ta = t; if (s > 2.1 || !c.isConnected) return c.remove(); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); if (s < .55) { const q = Math.max(0, s / .55), r = 20 + 230 * (1 - (1 - q) ** 3); g.strokeStyle = `rgba(255,223,154,${.75 * (1 - q)})`; g.lineWidth = 16 * (1 - q) + 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } g.globalAlpha = Math.min(1, (2.1 - s) * 2); for (const p of P) { p.vx *= 1 - 1.7 * dt; p.vy = p.vy * (1 - 1.7 * dt) + 880 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.f += p.vf * dt; g.setTransform(k, 0, 0, k, p.x * k, p.y * k); g.rotate(p.a); g.scale(1, Math.cos(p.f)); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); } g.globalAlpha = 1; requestAnimationFrame(pinta); }; requestAnimationFrame(pinta);
}
