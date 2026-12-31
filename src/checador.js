// El checador: de vez en cuando hay que seguir una ficha con el dedo o el ratón. Toma unos segundos y sólo sale bien si hay alguien ahí.
import { camino, SIGUE, PLAZO, CERCA, QUIETO } from './guardia.js';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
/** o: { trabajo, tactil, son(n, v), sale(ok), cierra() }. sale se llama en cada intento */
export function checador(o) {
  const c = el('div', 'cob conx checa'), d = el('div'), h = el('h2', '', o.trabajo ? 'Checa tu entrada' : '¿Sigues ahí?'), x = el('button', 'cie'), p = el('p', 'chp'), k = el('canvas', 'chc'), g = k.getContext('2d'); x.setAttribute('aria-label', 'Cerrar'); h.prepend(x); p.setAttribute('role', 'status'); d.append(h, p, k); c.append(d); document.body.append(c);
  const como = o.tactil ? 'Pon el dedo en la ficha y síguela sin soltarla' : 'Pon el ratón en la ficha y síguela', R = 27; let W = 0, H = 0, es = 'espera', t = 0, va = 0, f = camino(), m = null, ant = 0, fin = false, pa = 0; p.textContent = como;
  const mide = () => { const r = k.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (r.width === W && r.height === H) return; W = r.width; H = r.height; k.width = W * q; k.height = H * q; g.setTransform(q, 0, 0, q, 0, 0); };
  const quita = () => { fin = true; c.remove(); }; x.onclick = () => { quita(); o.cierra?.(); };
  const pon = e => { if (!e.isTrusted) return; const r = k.getBoundingClientRect(); m = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; }, deja = e => { if (e.pointerType !== 'mouse') m = null; };
  k.addEventListener('pointerdown', e => { e.preventDefault(); try { k.setPointerCapture(e.pointerId); } catch { } pon(e); }); k.addEventListener('pointermove', pon); for (const n of ['pointerup', 'pointercancel']) k.addEventListener(n, deja); k.addEventListener('pointerleave', () => { m = null; });
  const donde = () => { const q = es === 'espera' ? { x: 0, y: 0 } : f(t); return { x: W / 2 + q.x * (W / 2 - R - 12), y: H / 2 + q.y * (H / 2 - R - 12) }; };
  const acaba = ok => { es = ok ? 'bien' : 'mal'; pa = 0; p.textContent = ok ? 'Listo, gracias' : 'Se te escapó. Va otra vez'; o.son(ok ? 'bien' : 'no', .8); const s = o.sale(ok); if (s === false) setTimeout(quita, 900); };
  const dibuja = (q, enc) => {
    g.clearRect(0, 0, W, H); g.save(); g.translate(q.x, q.y); const pul = es === 'espera' ? 1 + .05 * Math.sin(ant / 260) : 1;
    g.lineWidth = 6; g.lineCap = 'round'; g.strokeStyle = '#ffffff24'; g.beginPath(); g.arc(0, 0, R + 9, 0, 7); g.stroke(); g.strokeStyle = es === 'mal' ? '#e0705f' : '#e8b84f'; const u = es === 'bien' ? 1 : va / SIGUE; if (u > 0) { g.beginPath(); g.arc(0, 0, R + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, u)); g.stroke(); }
    g.scale(pul, pul); g.shadowColor = '#0009'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = enc ? '#c23a34' : '#9c2b2b'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.shadowColor = 'transparent'; g.rotate(t * 1.4); g.fillStyle = '#f4ead2'; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillRect(R - 7, -4, 7, 8); g.restore(); } g.beginPath(); g.arc(0, 0, R * .6, 0, 7); g.fill(); g.fillStyle = '#7d2020'; g.beginPath(); g.arc(0, 0, R * .52, 0, 7); g.fill(); g.rotate(-t * 1.4); g.fillStyle = '#f4ead2'; g.font = '700 15px Titulo, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('UF', 0, 1); g.restore();
  };
  const ciclo = n => { if (fin || !c.isConnected) return; const dt = Math.min(.05, ant ? (n - ant) / 1000 : 0); ant = n; mide(); const q = donde(), enc = !!m && Math.hypot(m.x - q.x, m.y - q.y) < CERCA;
    if (es === 'espera' && enc) { es = 'va'; t = 0; va = 0; f = camino(); p.textContent = 'Síguela'; o.son('clic'); } else if (es === 'va') { t += dt; if (enc && n - m.t < QUIETO * 1000) va += dt; if (va >= SIGUE) acaba(true); else if (t >= PLAZO) acaba(false); } else if (es === 'bien') { pa += dt; if (pa > .6) return quita(); } else if (es === 'mal') { pa += dt; if (pa > 1.1) { es = 'espera'; t = va = 0; m = null; p.textContent = como; } }
    dibuja(donde(), enc); requestAnimationFrame(ciclo); };
  requestAnimationFrame(ciclo); return c;
}
