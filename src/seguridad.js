// Lo que cuida tu casa: el teclado de la alarma junto a la puerta y las cámaras en las esquinas.
import { T, V, PI, lim } from './mundo.js'; import { malla, est } from './piezas.js'; import { LUGAR } from './baul.js';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
export class Seguridad {
  /** h: la casa (hogar.js), ya abierta */
  constructor(h) { this.h = h; this.w = h.w; this.g = new T.Group(); this.t = 0; this.sue = 0; h.c.g.add(this.g); this.M = { bl: est('#e9e7df', .45), ne: est('#1c1f22', .35), me: est('#a9afb3', .3, { metalness: .8 }), le: new T.MeshStandardMaterial({ color: '#0a0d12', roughness: .06, metalness: .4 }), ro: new T.MeshBasicMaterial({ color: '#ff3b2a' }), ve: new T.MeshBasicMaterial({ color: '#58e08a' }), pa: new T.MeshBasicMaterial({ color: '#bfe6d2' }) }; this.L = null; }
  /** Del punto a al muro, en esa dirección. w.libre engorda los muros 16 cm */
  muro(a, d, m) { const L = this.w.libre(a, d, m); return L < m - .01 ? L + .16 : null; }
  den(x, z) { return this.h.c.D.piso.some(q => x > q[0] - .02 && x < q[2] + .02 && z > q[1] - .02 && z < q[3] + .02); }
  /** Junto a la puerta, del lado que tenga muro */
  teclado() {
    const P = this.h.c.D.spot.puerta, g = P[2], Y = this.w.D.y, [ox, oz] = this.h.en(P[0], P[1]), de = V(Math.sin(g), 0, Math.cos(g)), la = V(Math.cos(g), 0, -Math.sin(g)); for (const q of this.h.k === 'mansion' ? [1.32, 1.5, 1.18] : [.82, 1.0, .7, 1.25]) for (const s of [1, -1]) { const a = V(ox, Y + 1.42, oz).addScaledVector(de, .7), L = this.w.libre(a, la.clone().multiplyScalar(s), q + .25); if (L < q + .2) continue; a.addScaledVector(la, s * q); const m = this.muro(a, de.clone().negate(), 1.3); if (m === null) continue; return { p: a.addScaledVector(de, -m), g }; } return { p: V(ox, Y + 1.42, oz).addScaledVector(la, this.h.k === 'mansion' ? 1.32 : .82), g };
  }
  /** Una cámara que ve ese punto desde la esquina más lejana del techo */
  esquina(x, z, al, n, evita = []) {
    const Y = this.w.D.y, H = Math.min(this.h.c.D.alto, 3.1) - .34, o = V(x, Y + al, z); let me = null, mp = -1; for (let i = 0; i < 40; i++) { const a = i * PI / 20 + .05, h = V(Math.sin(a), 0, Math.cos(a)), ab = this.w.libre(V(x, Y + 1.55, z), h, 7.5); if (ab > 7.4) continue; const L = ab + .16 - .15; if (L < 1.3) continue; const p = V(x + h.x * L, Y + H, z + h.z * L), q = V(x + h.x * (L - .5), Y + H, z + h.z * (L - .5)); if (!this.den(q.x, q.z) || !this.w.dia.techado(q.x, Y + 1, q.z)) continue; const d = p.clone().sub(o), l = d.length(); if (this.w.libre(o, d.normalize(), l - .25) < l - .3) continue; const la = s => this.w.libre(p.clone().addScaledVector(h, -.3), V(Math.sin(a + PI + s * .75), 0, Math.cos(a + PI + s * .75)), 1.6), c = Math.min(L, 5.2) + Math.min(la(1), la(-1)) * 1.3 - (evita.some(e => p.distanceTo(e.p) < 1.8) ? 30 : 0); if (c > mp) { mp = c; me = { n, p, o, a }; } } return me;
  }
  camaras() {
    if (this.L) return this.L; const D = this.h.c.D, l = LUGAR[this.h.k], P = D.spot.puerta, pu = this.h.en(P[0] + Math.sin(P[2]) * 1.1, P[1] + Math.cos(P[2]) * 1.1), L = [], a = this.esquina(pu[0], pu[1], .95, 'Entrada'); if (a) L.push(a); if (l) { const b = this.h.en(l[0] + Math.sin(l[2]) * .75, l[1] + Math.cos(l[2]) * .75), c = this.esquina(b[0], b[1], .7, 'Baúl', L); if (c) L.push(c); }
    const s = this.h.centro('sala', Math.max(1, this.h.N?.('sala') || 1)); if (s) { const c = s.getCenter(V()), q = this.esquina(c.x, c.z, .8, 'Sala', L); if (q && !L.some(e => q.p.distanceTo(e.p) < 1.8)) L.push(q); } return this.L = L;
  }
  /** al y ca: si los tiene, o si se están viendo antes de comprar */
  pon(al, ca) {
    const k = `${al}|${ca}`; if (k === this.k) return; this.k = k; this.g.traverse(o => o.geometry?.dispose()); this.g.clear(); this.luz = this.leds = null; const s = this.h.en(0, 0), loc = p => p.clone().sub(V(s[0], s[2], s[1])), M = this.M;
    if (al) { const { p, g } = this.tec = this.teclado(), G = new T.Group(); G.position.copy(loc(p)); G.rotation.y = g; G.add(malla(new T.BoxGeometry(.15, .21, .026), M.bl, 0, 0, .013), malla(new T.BoxGeometry(.118, .05, .004), M.ne, 0, .066, .027), malla(new T.PlaneGeometry(.1, .034), M.pa, 0, .066, .0295)); for (let i = 0; i < 12; i++) G.add(malla(new T.BoxGeometry(.026, .02, .006), M.me, (i % 3 - 1) * .036, .018 - Math.floor(i / 3) * .028, .028)); this.luz = malla(new T.SphereGeometry(.0065, 10, 8), M.ve, .057, .094, .027); G.add(this.luz); const si = malla(new T.CylinderGeometry(.055, .06, .05, 18), M.ro.clone(), 0, .62, .05); si.material.color.set('#7d1712'); this.sir = si; G.add(si, malla(new T.CylinderGeometry(.066, .066, .018, 18), M.bl, 0, .586, .05), malla(new T.BoxGeometry(.05, .05, .06), M.bl, 0, .585, .02)); this.g.add(G); }
    if (ca) for (const c of this.camaras()) { const G = new T.Group(), q = new T.Group(); G.position.copy(loc(c.p)); c.G = G; const m = V(Math.sin(c.a), 0, Math.cos(c.a)); q.lookAt(c.o.clone().sub(c.p)); q.add(malla(new T.CylinderGeometry(.034, .034, .13, 16).rotateX(PI / 2), M.bl, 0, 0, .03), malla(new T.CylinderGeometry(.0365, .0365, .03, 16).rotateX(PI / 2), M.ne, 0, 0, .1), malla(new T.SphereGeometry(.02, 12, 10), M.le, 0, 0, .104), malla(new T.BoxGeometry(.085, .006, .16), M.bl, 0, .038, .045), malla(new T.SphereGeometry(.004, 8, 6), M.ro, .022, -.016, .116)); const ro = malla(new T.CylinderGeometry(.03, .03, .012, 16).rotateX(PI / 2), M.bl, m.x * .14, .0, m.z * .14); ro.rotation.y = c.a; const br = malla(new T.CylinderGeometry(.009, .009, .14, 8).rotateX(PI / 2), M.bl, m.x * .07, 0, m.z * .07); br.rotation.y = c.a; G.add(q, ro, br); this.g.add(G); }
  }
  /** suena: si la alarma está sonando */
  tic(dt, suena) { this.t += dt; if (this.luz) { this.luz.material = suena ? this.M.ro : this.M.ve; const on = suena && Math.sin(this.t * 7.2) > 0; this.sir.material.color.set(on ? '#ff5140' : '#7d1712'); } }
  quita() { this.g.traverse(o => o.geometry?.dispose()); this.sir?.material.dispose(); for (const m in this.M) this.M[m].dispose(); this.g.removeFromParent(); }
}
/** La pantalla de las cámaras. o: { hora(), visitas(), irme(): función o null, pon(i), sale() } */
export class PantallaC {
  constructor(L, o) {
    Object.assign(this, o); const c = this.c = el('div'), ar = el('header'), x = this.x = el('button', 'cie'); c.id = 'camv'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Cámaras de tu casa'); x.setAttribute('aria-label', 'Cerrar las cámaras'); x.onclick = () => this.sale(); this.no = el('b'); this.re = el('span', 'rec', 'En vivo'); this.ho = el('time'); ar.append(x, this.no, this.re, this.ho); this.li = el('ol'); const f = el('footer'), s = el('div', 'seg'); s.setAttribute('role', 'radiogroup'); this.bo = L.map((q, i) => { const b = el('button', '', q.n); b.setAttribute('role', 'radio'); b.onclick = () => this.pon(i); s.append(b); return b; }); f.append(s); if (o.irme) { const b = el('button', 'oro', 'Ir a mi casa'); b.onclick = () => { this.sale(); o.irme(); }; f.append(b); } c.append(el('i', 'cmar'), ar, this.li, f); document.body.append(c); this.n = '';
  }
  marca(i, L) { this.no.textContent = L[i].n; this.bo.forEach((b, j) => { b.setAttribute('aria-checked', i === j); b.classList.toggle('oro_', i === j); }); this.c.classList.remove('cam'); void this.c.offsetWidth; this.c.classList.add('cam'); }
  tic(suena) { const h = this.hora(), V_ = this.visitas().slice(-4), k = h + V_.map(v => v.h + v.x).join() + suena; if (k === this.n) return; this.n = k; this.ho.textContent = h; this.c.classList.toggle('sir', !!suena); this.li.replaceChildren(...(V_.length ? V_.map(v => { const l = el('li', v.m ? 'mal' : ''); l.append(el('time', '', v.h), ` ${v.x}`); return l; }) : [el('li', '', 'Nadie ha entrado')])); }
  quita() { this.c.remove(); }
}
export { lim };
