// Los arrancones en pantalla: La Recta, el semáforo, tu carrera, la del rival y las ventanas para retar.
import { T, PI, lim, mez, amort, lienzo, LIG } from './mundo.js'; import { Auto } from './manejo.js'; import { pon } from './letreros.js'; import { RECTA } from './planos.js'; import { AUTOS } from './garaje.js'; import { foto } from './agencia.js'; import { dinero } from './pago.js'; import { monto } from './panelp.js'; import { TA } from './salar.js';
import { Motor, LISTA, LARGO, KMH, VERDE, LARGA, CAMBIOS, PAREJO, rival, enT, seg, tiempoDe } from './arrancon.js';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; }, num = n => Math.floor(n).toLocaleString('es-MX'), $ = q => document.querySelector(q), G0 = -128, G1 = 128, ang = u => G0 + (G1 - G0) * lim(u / 1.04);
/** Un arco del tacómetro, de una revolución a otra */
const arco = (a, b, r) => { const p = u => { const t = (ang(u) - 90) * PI / 180; return `${(100 + Math.cos(t) * r).toFixed(2)} ${(100 + Math.sin(t) * r).toFixed(2)}`; }; return `M${p(a)}A${r} ${r} 0 ${ang(b) - ang(a) > 180 ? 1 : 0} 1 ${p(b)}`; };
/** Ventana con su X arriba a la izquierda, igual que todas las demás */
function ventana(cl, t, sale) { $('.cob')?.remove(); const c = el('div', 'cob conx ' + cl), d = el('div'), h = el('h2', '', t), x = el('button', 'cie'); x.setAttribute('aria-label', 'Cerrar'); x.onclick = () => { c.remove(); sale?.(); }; h.prepend(x); d.append(h); c.append(d); document.body.append(c); return { c, d }; }
const segs = (l, act, f) => { const s = el('div', 'seg'); s.setAttribute('role', 'radiogroup'); const pinta = k => { for (const b of s.children) { const si = b.dataset.k === String(k); b.classList.toggle('oro', si); b.setAttribute('aria-checked', si); } }; for (const [k, n] of l) { const b = el('button', '', n); b.type = 'button'; b.dataset.k = k; b.setAttribute('role', 'radio'); b.onclick = () => { pinta(k); f(k); }; s.append(b); } pinta(act); return s; };

/** Tu carrera. Se pone donde va el carro que manejas: por eso contesta a lo mismo que Manejo */
class Corre {
  constructor(r, ar) {
    this.r = r; this.w = r.w; this.ar = ar; this.yo = r.yo(); this.i = Math.max(0, ar.q.indexOf(this.yo)); [this.k, this.n] = ar.c[this.yo]; this.A = AUTOS[this.k]; this.carrera = true; this.z = RECTA.car[this.i]; this.gi = PI / 2; this.oy = 0; this.v = 0; this.m = new Motor(ar.T[this.yo]); this.a = new Auto(this.w, this.k, this.n, this.yo); this.a.mio = true; this.a.prende(true); this.x = RECTA.sal - 2.2; this.k_ = {}; this.rx = null; this.fo = 0; this.vu = 0; this.sac = 0; this.arma(); this.pon();
  }
  get L() { return this.a.c?.C.L || 2.2; }
  /* ---------- la pantalla ---------- */
  arma() {
    const c = this.c = el('div'); c.id = 'arr'; c.innerHTML = `<button class="cie" aria-label="Salir de la carrera"></button><div class="sem" aria-hidden="true"><i></i><i></i><i></i><i class="v"></i></div><div class="via" hidden><u></u></div><p class="qua" role="status"></p><p class="dic" aria-live="assertive"></p>
<div class="tac"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="97" class="fo"/><path class="ri" d="${arco(0, 1.04, 84)}"/><path class="ro" d="${arco(.985, 1.04, 84)}"/><path class="ve" d=""/>${Array.from({ length: 9 }, (_, i) => { const t = (ang(i / 8) - 90) * PI / 180, p = r => `${(100 + Math.cos(t) * r).toFixed(1)}`, q = r => `${(100 + Math.sin(t) * r).toFixed(1)}`; return `<path class="ma" d="M${p(74)} ${q(74)}L${p(66)} ${q(66)}"/><text x="${p(56)}" y="${q(56)}">${i}</text>`; }).join('')}<g class="ag"><path d="M97.200 104 99 22h2l1.800 82z"/></g><circle cx="100" cy="100" r="8.500" class="ce"/></svg><div><b>N</b><span><em>0</em> km/h</span></div></div>
<button class="abi"><b>Salir</b><small></small></button><button class="abd"><b>Acelera</b><small></small></button>`;
    const q = s => c.querySelector(s); Object.assign(this, { qu: q('.qua'), di: q('.dic'), se: q('.sem'), via: q('.via'), agu: q('.ag'), ver: q('.ve'), mar: q('.tac b'), kmh: q('.tac em'), bi: q('.abi'), bd: q('.abd') }); if (!this.r.tactil) { q('.abi small').textContent = 'Espacio'; q('.abd small').textContent = 'W'; c.classList.add('tec'); }
    const baja = (b, f, g) => { b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } b.classList.add('on'); f(); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { b.classList.remove('on'); g?.(); }; b.oncontextmenu = e => e.preventDefault(); };
    baja(this.bi, () => this.izq()); baja(this.bd, () => this.der(true), () => this.der(false)); q('.cie').onclick = () => this.r.pideSalir(); this.verde_(LARGA); this.pu = this.ar.q.map((id, i) => [id, i]); if (this.ar.li !== undefined) this.pu.push(['~r', 1]); for (const [id] of this.pu) { const p = el('i', id === this.yo ? 'yo' : ''); p.append(el('span', '', id === this.yo ? 'Tú' : this.r.nom(id, this.ar))); this.via.append(p); } this.vi = [...this.via.querySelectorAll('i')]; document.body.append(c); document.body.classList.add('enarr');
  }
  verde_(v) { this.ver.setAttribute('d', arco(v[0], v[1], 84)); }
  dice(t, c = '') { const d = this.di; d.textContent = t; d.className = 'dic ' + c; void d.offsetWidth; d.classList.add('ve'); }
  /* ---------- las manos ---------- */
  get t() { return this.r.reloj() - (this.ar.t0 ?? 1e15); }
  izq() {
    if (this.fin) return; if (!this.m.sa) {
      if (this.ar.es !== 'corre') return; const q = this.m.sale(); this.rx = Math.round(this.t); this.t1 = performance.now(); this.te = 0; this.verde_(VERDE); this.bi.firstChild.textContent = 'Cambio'; this.bd.firstChild.textContent = 'Nitro'; this.c.classList.add('va'); if (this.rx < 0) { this.dice('Salida en falso', 'mal'); this.r.son('no'); } else { this.dice(q === 1 ? '¡Salida perfecta!' : q ? 'Patinaste' : 'Te faltó acelerar', q === 1 ? 'bien' : 'mal'); this.r.son(q === 1 ? 'bien' : 'rechina'); } this.r.son('arranca', .7); return;
    }
    const q = this.m.cambia(); if (q === null) return; this.r.son('cambio'); this.dice(q === 1 ? '¡Perfecto!' : q ? 'Tarde' : 'Temprano', q === 1 ? 'bien' : 'mal'); if (q === 1) this.r.son('bien', .7); if (this.m.g === CAMBIOS - 1) this.bi.disabled = true;
  }
  der(on) { this.gas = on; if (!on || !this.m.sa || this.fin) return; const q = this.m.nitro(); if (q === null) return; this.bd.disabled = true; this.r.son('nitro'); if (q) { this.sac = .5; this.nt = performance.now(); } else this.dice('Patinaste: en segunda jala mejor', 'mal'); }
  tecla(k, on) { if (this.k_[k] === on) return; this.k_[k] = on; if (k === ' ' && on) this.izq(); if (k === 'w') this.der(on); }
  suelta() { this.k_ = {}; this.gas = false; } ejes() { }
  /* ---------- cada cuadro ---------- */
  tic(dt) {
    const m = this.m, t = this.t; let ac = 0; this.oy *= Math.exp(-2 * dt); if (!m.sa) m.calienta(dt, this.gas && this.ar.es !== 'fin'); else if (!this.fin) { const e = (performance.now() - this.t1) / 1000, v0 = this.v; if (m.tic(e - this.te)) this.llega(); this.te = e; this.v = m.vel; ac = (this.v - v0) / Math.max(dt, .004); }
    let x = m.x; if (this.fin) { const q = (performance.now() - this.t1) / 1000 - m.et, V = this.vf, D = V * V / 124, p = V / D, s = Math.min(q, p); x = LARGO + V * s - D * s * s / 2; this.v = Math.max(0, V - D * s); ac = this.v > 0 ? -D : 0; m.u = mez(m.u, .12 + this.v / V * .3, amort(3, dt)); }
    this.x = RECTA.sal - this.L + x; this.pon(); this.a.frena(!!this.fin && this.v > .2 || !m.sa); this.a.tic(dt, this.v + (m.pat > 0 ? 7 : 0), 0, ac, 0); this.focos(t); this.pinta(x);
    const mo = this.A.mo || 60; this.r.nivel('motor', .06 + m.u * .07, this.A.el ? mo + this.v * 7 : mo * (.85 + m.u * 1.95)); this.r.nivel('llanta', m.sa && !this.fin && (m.pat > 0 || m.t < .25) ? .12 : 0, 900); if (this.ar.es === 'corre' && !m.sa && t > TA.corre - 2500) this.r.deja();
  }
  pon() { this.a.g.position.set(this.x, this.w.piso(this.x, this.z) + .02, this.z); this.a.g.rotation.y = this.gi; }
  focos(t) { const n = this.ar.es !== 'corre' && this.ar.es !== 'fin' ? 0 : t >= 0 ? 4 : lim(Math.floor(t / TA.foco) + 4, 0, 3); if (n !== this.fo) { if (n > this.fo && n < 4) this.r.son('foco'); if (n === 4) this.r.son('verde'); this.fo = n; [...this.se.children].forEach((e, i) => e.classList.toggle('on', n === 4 ? i === 3 : i < n)); this.se.classList.toggle('fue', n === 4 && this.m.sa); } if (n === 4 && t > 1500) this.se.classList.add('fue'); }
  pinta(x) {
    const m = this.m, u = m.u + (m.sa || !this.gas ? 0 : Math.sin(performance.now() * .04) * .006); this.agu.setAttribute('transform', `rotate(${ang(u).toFixed(1)} 100 100)`); const k = Math.round(this.v * KMH), g = m.sa ? String(m.g + 1) : 'N'; if (k !== this.ku) { this.ku = k; this.kmh.textContent = k; } if (g !== this.gu) { this.gu = g; this.mar.textContent = g; }
    const v = m.sa ? VERDE : LARGA, en = !this.fin && u >= v[0] && u <= v[1] && (!m.sa || m.g < CAMBIOS - 1); if (en !== this.en) { this.en = en; this.c.classList.toggle('ya', en); }
    const L = this.ar, q = this.fin ? '' : L.es === 'llega' ? L.ya?.[this.yo] ? `Esperando a ${this.r.nom(L.q.find(z => !L.ya[z]) || L.q.find(z => z !== this.yo), L)}` : 'Llegando a la línea' : !m.sa ? this.t > 0 ? '¡Ya! Toca Salir' : 'Mantén Acelera y deja la aguja en lo verde' : ''; if (q !== this.qt) { this.qt = q; this.qu.textContent = q; }
    if (this.via.hidden === m.sa) this.via.hidden = !m.sa; if (m.sa) this.pu.forEach(([id], i) => { const X = id === this.yo ? x : this.r.carros.get(id)?.x || 0, p = lim(X / LARGO) * 100; this.vi[i].style.left = p.toFixed(1) + '%'; });
  }
  llega() { this.fin = true; this.vf = this.m.vel; const m = this.m; this.te = m.et; this.c.classList.add('meta'); this.dice(this.rx < 0 ? 'Saliste antes del verde' : `${m.et.toFixed(3)} s`, this.rx < 0 ? 'mal' : 'bien'); this.r.son('campana'); this.r.ac({ a: 'ar', o: 'meta', n: this.ar.id, rx: this.rx, et: Math.round(m.et * 1000), k: Math.round(m.kmh), p: m.per }); }
  hud() { return ''; }
  red() { return [Math.round(this.r.reloj()), +(this.x + this.L - RECTA.sal).toFixed(2), +this.v.toFixed(2), +this.m.u.toFixed(2)]; }
  cam() {
    const n = this.nt && performance.now() - this.nt < 1500 ? 1 : 0, v = this.v; this.vu = mez(this.vu, n, .08); const q = this.i ? 1 : -1, cor = this.pu.length > 1 ? .75 : .2, d = 5.6 + this.L * 1.05 + v * .035, t = performance.now(); let sx = 0, sy = 0; if (this.sac > .02) { sx = Math.sin(t * .07) * this.sac * .07; sy = Math.sin(t * .09) * this.sac * .1; this.sac *= .92; }
    return { p: new T.Vector3(this.x - d, 2.75 + v * .008 + sy, this.z + q * -cor + sx), o: new T.Vector3(this.x + 5, -.75, this.z + q * -cor * .55), f: 50 + Math.min(13, v * .26) + this.vu * 9 };
  }
  /** deja: el carro se queda en el patio */
  quita(deja) { this.c.remove(); document.body.classList.remove('enarr'); if (!deja) this.a.quita(); this.r.nivel('motor', 0); this.r.nivel('llanta', 0); if (this.r.mia === this) this.r.mia = null; }
}

export class Recta {
  /** o: { J, yo, Y, otros, calle, reloj, hora, ac, son, nivel, aviso, persona, pone, tactil, prepara(), velo(f), libre() } */
  constructor(w, o) { Object.assign(this, o); this.w = w; this.carros = new Map(); this.ar = null; this.mia = null; this.lista = false; this.pub = []; this.t = 0; w.Z.pueblo.D.col.push(this.tranca = [72, -66.75, 80, -66.05, 3]); }
  nom(id, ar) { return id === '~r' ? LISTA[ar.li].n : this.J()[id]?.nom || 'Tu rival'; }
  async carga() {
    return this.va ||= (async () => {
      const w = this.w, z = await w.suma('recta'), c = (t, a, b, x, y, zz, g, k = .9) => { const m = w.cartel('pueblo', t, a, b, x, y, zz, g, k, false), q = m.material; q.polygonOffset = true; q.polygonOffsetFactor = -6; q.polygonOffsetUnits = -60; q.transparent = false; q.depthWrite = true; m.castShadow = false; return m; }, let_ = (t, W, H, s) => lienzo(W, H, g => { g.fillStyle = '#14161a'; g.fillRect(0, 0, W, H); pon(g, t, W / 2, H * .53, s, 'Racing Sans One', '#fff3d6', { an: W * .92 }); });
      const e = let_('LA RECTA', 1024, 150, 128); c(e, 7.3, 1.07, 76, 4.65, -65.97, 0); c(e, 7.3, 1.07, 76, 4.65, -66.36, PI); const [cx] = RECTA.cas; c(let_('ARRANCONES', 1024, 128, 104), 4.9, .6, cx, 3.42, -69.46, PI);
      this.arb = lienzo(192, 492, () => { }); c(this.arb, .78, 2.0, RECTA.arbol - .14, 2.275, (RECTA.car[0] + RECTA.car[1]) / 2, -PI / 2, 1.5); this.tab = RECTA.car.map(q => { const t = lienzo(512, 200, () => { }); c(t, 4.3, 1.68, RECTA.meta - .35, 7.3, q, -PI / 2, 1.1); return t; }); this.pintaArbol(0); this.tablero(0); this.tablero(1); const D = w.Z.pueblo.D.col, i = D.indexOf(this.tranca); if (i >= 0) D.splice(i, 1); this.lista = true;
    })().catch(e => { this.va = null; console.warn('sin La Recta', e); throw e; });
  }
  /** El semáforo de verdad: una columna por carril. n: focos amarillos; 4, verde; mal: carriles que se adelantaron */
  pintaArbol(n, mal = '') { const k = n + mal; if (k === this.ka || !this.arb) return; this.ka = k; this.arb.pinta((g, W, H) => { g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, W, H); [0, 1].forEach(s => { const x = s ? 142 : 50, rojo = mal.includes(s ? '0' : '1'); ['#ffb52b', '#ffb52b', '#ffb52b', '#3dff7a', '#ff3b2e'].forEach((c, i) => { const y = 54 + i * 96, on = i < 3 ? n < 4 && i < n : i === 3 ? n === 4 && !rojo : rojo; g.fillStyle = '#1b1d21'; g.beginPath(); g.arc(x, y, 38, 0, 7); g.fill(); g.globalAlpha = on ? 1 : .16; if (on) { g.shadowColor = c; g.shadowBlur = 26; } g.fillStyle = c; g.beginPath(); g.arc(x, y, 31, 0, 7); g.fill(); g.shadowBlur = 0; if (on) { g.fillStyle = '#ffffffa8'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); } g.globalAlpha = 1; }); }); }); }
  tablero(i, r) { const k = r ? `${r.et}${r.k}${r.x || ''}` : ''; if (this.tab[i].k_ === k) return; this.tab[i].k_ = k; this.tab[i].pinta((g, W, H) => { g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = r ? '#ffcf5a' : '#5a4a22'; g.font = '104px Cifras'; g.fillText(r && !r.x ? seg(r.et) : '-.---', W / 2, 74); g.font = '750 46px Letra'; g.fillText(r && !r.x ? `${r.k} km/h` : `Carril ${i + 1}`, W / 2, 158); }); }
  /** Llega lo último de quien reparte */
  estado(ar) {
    const a = this.ar, yo = this.yo(); this.ar = ar = ar ? { ...ar, res: { ...ar.res }, ya: { ...ar.ya } } : null; this.reto(ar); const mia = ar && ar.es !== 'reto' && ar.q.includes(yo); if (ar && a?.id !== ar.id) this.ve = null;
    if (mia && ar.es !== 'fin' && this.n !== ar.id) { this.n = ar.id; this.entra(ar); } if (this.mia && ar && this.mia.ar.id === ar.id) this.mia.ar = ar;
    if (this.mia && (!ar || ar.id !== this.mia.ar.id) && this.mia.ar.es !== 'fin') this.regresa(); if (ar?.li !== undefined && !this.ve && ar.es !== 'llega') this.ve = rival(ar.li, ar.sem); if (mia && ar.es === 'fin' && this.mia?.ar.id === ar.id && this.fi !== ar.id) { this.fi = ar.id; setTimeout(() => { if (this.mia?.ar.id === ar.id) this.resultado(ar); }, this.mia.fin ? 1500 : 300); }
  }
  /** A la línea */
  async entra(ar) {
    this.prepara(); const v = $('#velo'); v.classList.add('ve', 'lar'); await new Promise(r => setTimeout(r, 380)); const sigue = () => this.ar?.id === ar.id && this.ar.es !== 'fin'; try { await Promise.all([this.calle.costa.carga(), this.carga()]); } catch { v.classList.remove('ve', 'lar'); this.aviso('No se pudo abrir La Recta. Revisa tu internet'); return this.deja(); }
    if (!sigue()) { v.classList.remove('ve', 'lar'); return; } this.calle.corta(); this.calle.guarda(); const m = this.mia = this.calle.man = new Corre(this, this.ar); this.calle.entra(); this.fi = null; await Promise.race([m.a.ya, new Promise(r => setTimeout(r, 6000))]); await new Promise(r => setTimeout(r, 120)); v.classList.remove('ve', 'lar'); if (this.mia === m && sigue()) this.ac({ a: 'ar', o: 'llego', n: ar.id });
  }
  deja() { this.ac({ a: 'ar', o: 'deja' }); }
  pideSalir() {
    const m = this.mia, ar = m?.ar; if (!m) return; if (ar.es === 'fin' || !this.ar) return this.regresa(); if (ar.es === 'corre' && m.t >= 0 && ar.q.length + (ar.li !== undefined ? 1 : 0) > 1 && !m.fin) { const { d } = ventana('arre', '¿Dejar la carrera?'); d.append(el('p', '', ar.v ? `Ya salió el verde. Si te vas, pierdes los $${num(ar.v)}.` : 'Ya salió el verde. Si te vas, pierdes la carrera.')); const b = el('div', 'bot'), k = el('button', 'oro', 'Seguir corriendo'), s = el('button', '', 'Dejarla'); k.onclick = () => $('.cob')?.remove(); s.onclick = () => { $('.cob')?.remove(); this.deja(); this.regresa(); }; b.append(k, s); d.append(b); return; } this.deja(); this.regresa();
  }
  /** De la pista al patio, con tu carro junto */
  regresa() {
    const m = this.mia; if (!m || m.yendo) return; m.yendo = true; $('.cob.arre')?.remove(); this.velo(() => { if (this.mia !== m) return; const C = this.calle, Y = this.Y, propio = !!this.J()[this.yo()]?.au?.e && C.man === m, [x, z, g] = RECTA.lug[m.i] || RECTA.lug[0]; if (C.man === m) C.man = null; m.quita(propio); if (propio) { m.a.prende(false); m.a.frena(false); m.a.g.position.set(x, this.w.piso(x, z) + .02, z); m.a.g.rotation.y = g; m.a.tic(1, 0, 0); C.mio = { a: m.a, x, z, g, k: m.k, n: m.n }; }
      Object.assign(Y, { x: 73 + m.i * 1.6, z: -70.2, g: PI / 2, yaw: -PI / 2, vx: 0, vz: 0 }); this.w.choca(Y); C.sale(); });
  }
  /* ---------- quienes corren y quienes miran ---------- */
  corre(id) { return !!this.ar && this.ar.es !== 'reto' && this.ar.q.includes(id) && this.carros.has(id); }
  tic(dt) {
    const w = this.w, Y = this.Y, ar = this.ar, yo = this.yo(), en = w.zona === 'pueblo' && !Y.ck; if (!this.lista && en && this.calle.costa.lista && Y.x > 62 && Y.z < 6 && !(this.es_ > performance.now())) { this.es_ = performance.now() + 15000; this.carga().catch(() => { }); }
    if (this.av) { const d = $('#hoja'), q = d?.open ? d : document.body; if (this.av.parentNode !== q) q.append(this.av); } this.quita_(ar);
    if (ar && ar.es !== 'reto' && this.lista && en) for (const id of ar.li !== undefined ? [...ar.q, '~r'] : ar.q) { if (id === yo && this.mia) continue; let c = this.carros.get(id); const [k, n] = id === '~r' ? [LISTA[ar.li].k, LISTA[ar.li].c] : ar.c[id] || ['vocho', 0]; if (!c) { c = { a: new Auto(w, k, n, id), x: 0, v: 0, u: .2, i: id === '~r' ? 1 : ar.q.indexOf(id) }; c.a.prende(true); this.carros.set(id, c); } this.mueve(id, c, ar, dt); }
    if (this.lista && en) { const t = ar?.t0 ? this.reloj() - ar.t0 : -1e9, n = !ar || ar.es === 'reto' || ar.es === 'llega' ? 0 : t >= 0 ? 4 : lim(Math.floor(t / TA.foco) + 4, 0, 3), R = ar?.res || {}, mal = ar && ar.es !== 'reto' ? ar.q.map((id, i) => (R[id]?.rx < 0 || id === yo && this.mia?.rx < 0) ? i : '').join('') : ''; this.pintaArbol(n, mal); if (ar && ar.es !== 'reto') { const cr = [ar.q[0], ar.li !== undefined ? '~r' : ar.q[1]]; cr.forEach((id, i) => { const r = R[id], ya = r && (id !== '~r' || t >= r.rx + r.et); if (ya) this.tablero(i, r); else if (n < 4) this.tablero(i); }); } }
    this.publico(dt, en, ar); if (!this.mia && !this.calle.man && en) this.oye(ar);
  }
  mueve(id, c, ar, dt) {
    let X = c.x, v = c.v, u = c.u; if (id === '~r') { if (this.ve && ar.t0) { [X, v, , u] = enT(this.ve.ve, (this.reloj() - ar.t0) / 1000 - this.ve.rx); } c.x = X; } else { const d = this.otros.get(id)?.d?.ra; if (Array.isArray(d) && d.every(Number.isFinite) && d.length >= 4) { const e = lim((this.reloj() - d[0]) / 1000, 0, .7); v = lim(d[2], 0, 60); X = lim(d[1], -9, 260) + v * e; u = d[3]; } if (Math.abs(X - c.x) > 40) c.x = X; c.x = mez(c.x + v * dt, X, amort(7, dt)); }
    const ac = (v - c.v) / Math.max(dt, .004); c.v = v; c.u = u; const L = c.a.c?.C.L || 2.2, x = RECTA.sal - L + c.x, z = RECTA.car[c.i]; c.a.g.position.set(x, this.w.piso(x, z) + .02, z); c.a.g.rotation.y = PI / 2; c.a.g.visible = this.w.cam.position.distanceToSquared(c.a.g.position) < 48400; c.a.frena(ac < -3 || !v); c.a.tic(dt, v, 0, lim(ac, -12, 14), 0);
  }
  quita_(ar) { for (const [id, c] of this.carros) if (!ar || ar.es === 'reto' || !(ar.q.includes(id) || id === '~r' && ar.li !== undefined) || c.ar && c.ar !== ar.id || this.w.zona !== 'pueblo') { c.a.quita(); this.carros.delete(id); } else c.ar = ar.id; }
  /** El motor de quien corre, para los que miran */
  oye(ar) { let b = null, m = 1e9; if (ar && ar.es === 'corre') for (const c of this.carros.values()) { const d = c.a.g.position.distanceTo(this.w.cam.position); if (d < m) { m = d; b = c; } } const v = b ? .16 * lim(1.05 - m / 130) ** 2 : 0; if (v || this.oi) this.nivel('motor', v, 60 * (.85 + (b?.u || 0) * 1.95)); this.oi = v > 0; }
  /** La gente que va a mirar: unos sentados, otros junto a la barda y quien cobra en la caseta */
  publico(dt, hay, ar) {
    const Y = this.Y, d = Math.hypot(Y.x - 92, Y.z + 74), va = hay && this.lista && d < (this.pub.length ? 95 : 75); if (!va) { if (this.pub.length) { for (const p of this.pub) p.suelta(); this.pub = []; } return; }
    if (!this.pub.length) { const S = [[15, 3, RECTA.cas[0] - .4, -68.75, PI], [21, 5, 98.6, -72.75, PI], [12, 1, 97.7, -72.7, PI - .3], [23, 6, 106.2, -72.8, PI + .1], [10, 7, 89.4, -72.6, PI], [20, 2, 111, -72.7, PI + .25]].slice(0, LIG.si ? 3 : 6); this.pub = S.map(([i, c, x, z, g], k) => { const p = this.persona(i, c); this.pone(p, 'pueblo'); p.position.set(x, k ? this.w.piso(x, z) : .17, z); p.rotation.y = g; p.pon(this.reposo(p), { si: true, t: k * .9 }); this.w.luzEn(x, 1.3, z, 'pueblo', p.amb); p.tq = 4 + k * 3; return p; }); }
    const fi = ar?.es === 'fin' && this.fv !== ar.id; if (fi) this.fv = ar.id; this.pub.forEach((p, k) => { p.tq -= dt; if (k && (fi || p.tq < 0 && ar?.es === 'corre')) { p.pon('saluda'); p.tq = 7 + k * 2; } else if (p.acabo) p.pon(this.reposo(p), { si: true }); const e = this.w.cam.position.distanceTo(p.position); p.visible = e < (LIG.si ? 45 : 90); p.dq = (p.dq || 0) + dt; if (p.visible && (e < 12 || p.dq > .08)) { p.tic(p.dq); p.dq = 0; } });
  }
  limpia() { this.reto(null); this.n = this.fi = null; this.ar = null; for (const c of this.carros.values()) c.a.quita(); this.carros.clear(); for (const p of this.pub) p.suelta(); this.pub = []; }
  /** Lo que se puede hacer aquí, a pie o desde tu carro */
  cerca(x, z, r = 3) { return this.lista && !this.mia && Math.hypot(x - RECTA.cas[0], z - RECTA.cas[1]) < r ? { n: 'recta', cn: 'La Recta', s: 'Correr', t: 'Correr en La Recta', di: [['Abierto día y noche', 'mas'], ['Reta a un amigo o a La Lista', '']], f: () => this.abre() } : null; }

  /* ---------- las ventanas ---------- */
  /** El aviso de que alguien te reta */
  reto(ar) {
    const yo = this.yo(), si = ar?.es === 'reto' && ar.b === yo, no = ar?.es === 'reto' && ar.a === yo; if (!si && !no) { this.av?.remove(); this.av = null; this.an = null; return; } if (this.an === ar.id) return; this.av?.remove(); this.an = ar.id; const c = this.av = el('div', 'rta'), o = this.J()[si ? ar.a : ar.b], t = el('div'), b = el('div', 'rtb'); c.setAttribute('role', 'alertdialog'); const k = this.carro(si ? ar.a : yo); c.append(foto(k)); t.append(el('b', '', si ? `${o?.nom} te reta a un arrancón` : `Esperando a ${o?.nom}`), el('span', '', `${ar.v ? `$${num(ar.v)} cada quien` : 'Sin apuesta'}, ${ar.par ? 'parejos' : 'con sus carros'}`)); c.append(t);
    if (si) { const s = el('button', 'oro', 'Aceptar'), n = el('button', '', 'Ahora no'); s.onclick = () => this.ac({ a: 'ar', o: 'si', n: ar.id }); n.onclick = () => this.ac({ a: 'ar', o: 'no' }); b.append(s, n); } else { const n = el('button', '', 'Cancelar'); n.onclick = () => this.ac({ a: 'ar', o: 'no' }); b.append(n); } const u = el('u'); u.style.animationDuration = Math.max(1, (ar.f - this.reloj()) / 1000) + 's'; c.append(b, u); document.body.append(c); if (si) this.son('campana');
  }
  carro(id) { const k = this.J()[id]?.au?.e; return k && Object.hasOwn(AUTOS, k) ? k : 'vocho'; }
  /** Cuánto y cómo */
  retar(id, v0) {
    const J = this.J(), yo = J[this.yo()], o = J[id]; if (!o) return; const { c, d } = ventana('arre rtr', `Retar a ${o.nom}`), max = Math.floor(Math.min(dinero(yo), dinero(o))), sin = !yo.au?.e || !o.au?.e; let par = sin ? 1 : 0; const pa = el('div', 'due'), lado = (j, k) => { const q = el('div'); q.append(foto(k), el('b', '', j === yo ? 'Tú' : j.nom), el('small', '', j.au?.e ? AUTOS[k].n : `${AUTOS.vocho.n} prestado`)); return q; }; pa.append(lado(yo, this.carro(yo.id)), el('i', 'vs', 'contra'), lado(o, this.carro(id)));
    const no = el('p', 'nt'), pi = () => { no.textContent = sin ? 'A alguien le falta carro: los dos corren parejos, gana el mejor chofer.' : par ? 'Los dos carros corren igual: gana el mejor chofer.' : 'Cada quien con su carro. El más rápido lleva ventaja.'; }, s = sin ? null : segs([[0, 'Con sus carros'], [1, 'Parejos']], par, k => { par = +k; pi(); }); pi(); const m = max >= 50 ? monto(0, max, 50, Math.min(v0 ?? 0, max), [['Nada', 0], ['$500', 500], ['$5,000', 5000], ['Todo', max]].filter(([, x], i) => x <= max && (i === 3 || x < max)), true) : null, b = el('button', 'oro', 'Mandar reto'); b.onclick = () => { this.ac({ a: 'ar', o: 'reta', q: id, v: m?.v() || 0, par }); c.remove(); };
    const iz = el('div', 'rci'), de = el('div', 'rcd'); iz.append(pa, ...(s ? [s] : []), no); de.append(el('h3', '', 'Apuesta de cada quien'), m ? m.c : el('p', 'nt', 'A alguien no le alcanza para apostar. Corran por el honor.'), b); const g = el('div', 'rcg'); g.append(iz, de); d.append(g);
  }
  /** La ventana de la caseta */
  abre(q = this.pes || 'l') {
    const { c, d } = ventana('arre rct', 'La Recta'), yo = this.J()[this.yo()], x = yo.ar || { n: 0, m: 0, g: 0, p: 0 }, g = el('div', 'rcg'), iz = el('div', 'rci'), de = el('div', 'rcd'), k = this.carro(yo.id); const f = el('div', 'rcc'); f.append(foto(k), el('b', '', AUTOS[k].n), el('small', '', yo.au?.e ? `Corrida perfecta: ${tiempoDe(k).toFixed(2)} s` : 'Prestado, sólo para practicar o ir parejos')); const l = el('dl'); for (const [a, b] of [['Tu mejor tiempo', x.m ? seg(x.m) + ' s' : 'Todavía no'], ['Ganadas y perdidas', `${num(x.g)} y ${num(x.p)}`]]) l.append(el('dt', '', a), el('dd', '', b)); const pr = el('button', '', 'Practicar gratis'); pr.onclick = () => { c.remove(); this.ac({ a: 'ar', o: 'prac' }); }; const co = el('button', '', 'Cómo se corre'); co.onclick = () => this.ayuda(); iz.append(f, l, pr, co);
    const li = el('div', 'rcl'), pinta = z => { this.pes = z; li.replaceChildren(); li.className = 'rcl ' + z; if (z === 'l') { const nota = el('p', 'nt', !yo.au?.e ? 'Para La Lista necesitas tu propio carro.' : x.n >= LISTA.length ? 'Le ganaste a todos. La Recta es tuya.' : 'Pagas la entrada y, si ganas, recibes el doble. Una vez por rival.'); li.append(nota, ...LISTA.map((r, i) => { const gan = i < x.n, toca = i === x.n, b = el('button', 'riv' + (gan ? ' gan' : toca ? ' toca' : ' cer')); b.append(el('em', '', String(LISTA.length - i)), foto(r.k), el('b', '', r.n), el('small', '', AUTOS[r.k].n), el('span', '', gan ? 'Ya le ganaste' : `$${num(r.v)}`)); if (toca) b.append(el('q', '', r.d)); b.disabled = !gan && !toca || !yo.au?.e; b.setAttribute('aria-label', `${r.n}, ${AUTOS[r.k].n}, ${gan ? 'revancha sin apuesta' : `entrada $${num(r.v)}`}`); b.onclick = () => { if (!gan && dinero(yo) < r.v) return this.aviso(`Necesitas $${num(r.v)} para retar a ${r.n}`); c.remove(); this.ac({ a: 'ar', o: 'lista', i }); }; return b; })); requestAnimationFrame(() => li.querySelector('.toca')?.scrollIntoView({ block: 'nearest', inline: 'center' })); }
      else { const A = Object.values(this.J()).filter(j => j.aqui && !j.bot && j.id !== yo.id); if (!A.length) li.append(el('p', 'nt', 'No hay nadie más en el pueblo. Invita a alguien desde Amigos y rétalo aquí o desde donde estés.')); for (const j of A) { const r = el('div', 'ami1'), t = el('div'), b = el('button', 'oro', 'Retar'); t.append(el('b', '', j.nom), el('small', '', j.au?.e ? AUTOS[this.carro(j.id)].n : 'Sin carro: van parejos')); b.onclick = () => this.retar(j.id); r.append(foto(this.carro(j.id)), t, b); li.append(r); } } };
    de.append(segs([['l', 'La Lista'], ['a', 'Amigos']], q, pinta), li); g.append(iz, de); d.append(g); pinta(q);
  }
  /** Quién ganó y por qué */
  resultado(ar) {
    const yo = this.yo(), R = ar.res, o = ar.li !== undefined ? '~r' : ar.q.find(x => x !== yo), gane = ar.g === yo, solo = !o, r = R[yo] || { x: 1 }, falsa = r.rx < 0; const { c, d } = ventana('arre fin' + (gane ? ' gano' : ''), solo ? falsa ? 'Salida en falso' : 'Práctica' : gane ? '¡Ganaste!' : ar.g ? `Ganó ${this.nom(ar.g, ar)}` : 'Empate', () => this.regresa()), g = el('div', 'fig'); this.son(gane ? 'grande' : solo ? 'bien' : 'pierde');
    const lado = id => { const q = R[id] || { x: 1 }, s = el('section', id === ar.g ? 'g' : ''), [k] = id === '~r' ? [LISTA[ar.li].k] : ar.c[id], l = el('dl'), mal = q.x || q.rx < 0; s.append(foto(k), el('h3', '', id === yo ? 'Tú' : this.nom(id, ar))); const fi = (a, b, w) => l.append(el('dt', '', a), el('dd', w || '', b)); fi('Reacción', q.x ? 'No llegó' : q.rx < 0 ? 'Antes del verde' : seg(q.rx) + ' s', mal ? 'mal' : ''); if (!q.x) { fi('Recorrido', seg(q.et) + ' s'); fi('Total', q.rx < 0 ? 'No cuenta' : seg(q.rx + q.et) + ' s', 'to'); fi('Llegó a', `${q.k} km/h`); } s.append(l); return s; }; g.append(lado(yo)); if (o) g.append(lado(o)); d.append(g);
    const n = el('p', 'nt'), x = r.x || falsa; n.textContent = !solo && ar.d ? gane ? `+$${num(ar.d)}` : `−$${num(ar.v)}` : ar.rec?.[yo] ? 'Es tu mejor tiempo' : x ? 'Espera el verde antes de tocar Salir.' : `Hiciste ${r.p} de ${CAMBIOS} movimientos perfectos.`; if (!solo && ar.d) n.className = 'nt din ' + (gane ? 'mas' : 'men'); d.append(n);
    const b = el('div', 'bot'), k = el('button', 'oro', solo ? 'Otra vez' : 'Revancha'); k.onclick = () => { c.remove(); if (solo) this.ac({ a: 'ar', o: 'prac' }); else if (o === '~r') this.ac({ a: 'ar', o: 'lista', i: ar.li }); else { this.regresa(); this.ac({ a: 'ar', o: 'reta', q: o, v: Math.min(ar.v, Math.floor(dinero(this.J()[yo])), Math.floor(dinero(this.J()[o] || { pesos: 0 }))), par: ar.par }); } }; b.append(k); d.append(b); if (!this.tactil) k.focus();
  }
}
