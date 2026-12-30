// El mando para manejar en el celular: volante (o flechas), freno de mano, freno y acelerador. Sirve igual para tu carro, el taxi y la motoneta.
const $ = s => document.querySelector(s), lim = (x, a, b) => Math.min(b, Math.max(a, x)), TOPE = 105, G = 180 / Math.PI;
const RUEDA = `<svg viewBox="-100 -100 200 200" aria-hidden="true"><defs><linearGradient id="vpiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c4a48"/><stop offset=".5" stop-color="#262524"/><stop offset="1" stop-color="#141313"/></linearGradient><linearGradient id="vmet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dde0"/><stop offset="1" stop-color="#7d8388"/></linearGradient></defs>
<circle r="83" fill="none" stroke="#0a0a0a" stroke-width="29"/><circle r="83" fill="none" stroke="url(#vpiel)" stroke-width="24"/><circle r="74" fill="none" stroke="#ffffff22" stroke-width="1.5"/><path d="M-9-94h18v23h-18z" fill="#d3a24a"/>
<path d="M-72-9Q-40-15-25-12V14Q-40 16-72 7ZM72-9Q40-15 25-12V14Q40 16 72 7ZM-12 22H12L9 73H-9Z" fill="url(#vmet)" stroke="#3a3d40" stroke-width="1.5"/>
<circle r="31" fill="#1b1a1a" stroke="#53565a" stroke-width="2.5"/><path d="M-13-5v10h7l9 8v-26l-9 8zM8-7q7 7 0 14M13-12q12 12 0 24" fill="none" stroke="#d3a24a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
export class Mando {
  /** o: { flechas: si prefiere flechas, cambia(flechas), claxon() } */
  constructor(o) {
    Object.assign(this, { o, a: 0, x: 0, w: false, s: false, h: false, fl: 0, ya: {} }); const V = $('#vol'); V.innerHTML = RUEDA; this.svg = V.firstChild; this.modo(!!o.flechas);
    let id = null, an = 0, mv = 0; const de = e => { const r = V.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, r.width / 2]; };
    V.onpointerdown = e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; V.setPointerCapture(id); const [x, y, r] = de(e); this.cen = Math.hypot(x, y) < r * .32; an = Math.atan2(y, x); mv = e.clientX; this.to = true; if (this.cen) { o.claxon(); } };
    // en la orilla gira como volante de verdad; desde el centro basta deslizar a los lados
    V.onpointermove = e => { if (e.pointerId !== id) return; const [x, y, r] = de(e), n = Math.atan2(y, x); if (!this.cen && Math.hypot(x, y) > r * .3) { let d = n - an; d = Math.atan2(Math.sin(d), Math.cos(d)); this.a = lim(this.a + d * G, -TOPE, TOPE); } else this.a = lim(this.a + (e.clientX - mv) * 1.5, -TOPE, TOPE); an = n; mv = e.clientX; };
    V.onpointerup = V.onpointercancel = V.onlostpointercapture = e => { if (e.pointerId === id) { id = null; this.to = false; } }; this.libera = () => { id = null; this.to = false; };
    // flechas y pedales: se puede deslizar el dedo de uno a otro sin levantarlo
    const zona = (z, B, pon) => { const D = new Map(), cual = e => { let m = null, d = 26; for (const [k, b] of B) { if (!b.offsetWidth) continue; const r = b.getBoundingClientRect(), q = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (q < d) { d = q; m = k; } } return m; }, ve = () => { const l = new Set(D.values()); for (const [k, b] of B) b.classList.toggle('on', l.has(k)); pon(l); }; z.addEventListener('pointerdown', e => { const k = cual(e); if (!k) return; e.preventDefault(); z.setPointerCapture(e.pointerId); D.set(e.pointerId, k); ve(); }); z.addEventListener('pointermove', e => { if (!D.has(e.pointerId)) return; const k = cual(e); if (k && k !== D.get(e.pointerId)) { D.set(e.pointerId, k); ve(); } }); const f = e => { if (D.delete(e.pointerId)) ve(); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(t, f); return () => { D.clear(); ve(); }; };
    const l1 = zona($('#fle'), [['a', $('#fizq')], ['d', $('#fder')]], l => { this.fl = (l.has('d') ? 1 : 0) - (l.has('a') ? 1 : 0); }), l2 = zona($('#peds'), [['s', $('#pfre')], ['w', $('#pgas')], ['h', $('#pder')]], l => { this.w = l.has('w'); this.s = l.has('s'); this.h = l.has('h'); }); this.sueltaB = () => { l1(); l2(); };
    $('#cvo').onclick = () => { this.modo(!this.flechas); o.cambia(this.flechas); }; $('#cab').oncontextmenu = e => e.preventDefault();
  }
  modo(f) { this.flechas = f; $('#vol').hidden = f; $('#fle').hidden = !f; $('#cvo').textContent = f ? 'Volante' : 'Flechas'; this.a = 0; this.fl = 0; }
  suelta() { this.libera(); this.a = 0; this.x = 0; this.sueltaB(); this.gira(); }
  gira() { const r = Math.round(this.a * 10) / 10; if (r !== this.ur) { this.ur = r; this.svg.style.transform = `rotate(${r}deg)`; } }
  /** m: lo que se maneja (tecla y ejes), o null si no se está manejando */
  tic(dt, m, moto) {
    if (m !== this.m || !!moto !== this.mo) { if (this.m && this.m !== m) this.suelta(); this.m = m; this.mo = !!moto; this.ya = {}; document.body.classList.toggle('conduce', !!m); document.body.classList.toggle('enmoto', !!m && !!moto); }
    if (!m) return; if (!this.to) this.a *= Math.exp(-13 * dt); if (Math.abs(this.a) < .2) this.a = 0; this.gira(); const u = Math.abs(this.a) / 92; this.x = this.flechas ? this.fl : Math.sign(this.a) * Math.min(1, u ** 1.2); m.ejes(this.x, 0);
    for (const [k, v] of [['w', this.w], ['s', this.s], [' ', this.h]]) if (!moto && v !== !!this.ya[k]) { this.ya[k] = v; m.tecla(k, v); }
  }
}
