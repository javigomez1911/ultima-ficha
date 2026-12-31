// La llegada: del cielo, entre nubes, sobre el mar y la avenida, hasta la puerta del casino. Termina justo en la toma del menú, sin corte.
import { T, V, lim, mez, lienzo } from './mundo.js';
const DURA = 9, R = Math.random, su = x => { x = lim(x); return x * x * (3 - 2 * x); }, TITULO = 'La Última Ficha';
/** Por dónde pasa la cámara y a dónde voltea. El último punto es la toma del menú */
const VA = [[30, 78, 168], [21, 52, 118], [9, 27, 74], [1.6, 12.5, 40], [0, 6.2, 19]], VE = [[0, 6, 44], [0, 2, 24], [0, 1, 4], [0, 4.6, -10], [0, 5.4, -13]];
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
export class Entrada {
  /** final(): pone la cámara del menú y regresa a dónde mira. fin(saltada): ya se llegó */
  constructor(w, { final, fin, pausa }) {
    Object.assign(this, { w, final, fin, pausa }); this.t = 0; this.pa = new T.CatmullRomCurve3(VA.map(p => V(...p)), false, 'centripetal'); this.ve = new T.CatmullRomCurve3(VE.map(p => V(...p)), false, 'centripetal'); this.a = V(); this.b = V(); this.q = V(); w.lejos = 1; w.cam.far = 900; const g = this.g = new T.Group(); w.Z.pueblo.g.add(g);
    // nubes: unas para atravesarlas y otras a lo lejos, que esconden dónde acaba el terreno
    this.tx = lienzo(256, 128, (c, a, b) => { c.clearRect(0, 0, a, b); for (let i = 0; i < 46; i++) { const u = R() * 2 - 1, x = a / 2 + u * a * .33, y = b * .56 + (R() - .6) * b * .34 * (1 - u * u), r = 12 + R() * 24 * (1 - u * u * .7), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, a, b); } });
    const nube = (x, y, z, s, o, k) => { const m = new T.SpriteMaterial({ map: this.tx, transparent: true, depthWrite: false, fog: false, opacity: 0 }), e = new T.Sprite(m); e.position.set(x, y, z); e.scale.set(s, s * .46, 1); e.o = o; e.k = k; e.vx = (R() - .5) * 1.6; g.add(e); return e; };
    this.n = []; for (let i = 0; i < 9; i++) { const u = .03 + i * .034, p = this.pa.getPoint(u), l = i % 2 ? 1 : -1; this.n.push(nube(p.x + l * (15 + R() * 15), p.y - 4 - R() * 10, p.z - 16 - R() * 10, 30 + R() * 20, .62, 1)); } for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2 + R() * .2, r = 185 + R() * 30; this.n.push(nube(Math.sin(an) * r, 6 + R() * 10, Math.cos(an) * r - 10, 120 + R() * 50, .9, 0)); }
    // más allá del pueblo el suelo sigue y se pierde en la bruma
    this.pi = new T.Mesh(new T.CircleGeometry(860, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#4c5a3c' })); this.pi.position.y = -2.5; g.add(this.pi);
    const e = this.el = document.createElement('div'); e.id = 'ent'; const h = document.createElement('b'); h.setAttribute('aria-label', TITULO); [...TITULO].forEach((x, i) => { const s = document.createElement('i'); s.textContent = x; s.style.setProperty('--i', i); if (x === ' ') s.className = 'es'; s.setAttribute('aria-hidden', 'true'); h.append(s); }); const p = document.createElement('span'); p.textContent = 'Toca para saltar'; e.append(h, p); document.body.append(e); document.body.classList.add('enent');
    this.oye = ev => { if (this.t > .25 && !this.sa) { ev.preventDefault?.(); this.sa = 1; this.fin(true); } }; e.addEventListener('pointerdown', this.oye); addEventListener('keydown', this.oye);
  }
  static get cabe() { return !quieto.matches; }
  cam(dt) {
    const w = this.w, C = w.cam, f = this.final(), v = C.view, ox = v?.enabled ? v.offsetX : 0, oy = v?.enabled ? v.offsetY : 0; if (!this.pausa?.()) this.t += Math.min(dt, .05); const t = lim(this.t / DURA), u = mez(t, t * t * (3 - 2 * t), .82), k = su((u - .7) / .3); this.u = u;
    this.pa.getPoint(lim(u / .97), this.a); this.ve.getPoint(lim(u / .97), this.b); this.a.lerp(this.q.copy(C.position), k); this.b.lerp(f, k); C.position.copy(this.a); C.fov = mez(54, C.fov, su((u - .35) / .65)); C.lookAt(this.b); C.setViewOffset(innerWidth, innerHeight, ox * k, oy * k, innerWidth, innerHeight);
    w.lejos = 1 - su((u - .3) / .5); const F = w.fog_, c = this.c_ ||= new T.Color(), br = Math.max(F.color.r, F.color.g, F.color.b), al = lim(this.t / .8); this.pi.material.color.copy(F.color); this.pi.visible = u < .9;
    for (const e of this.n) { e.position.x += e.vx * dt; const d = e.position.distanceTo(C.position), m = e.material; c.copy(F.color).lerp(br > .2 ? BL : c, .55); m.color.copy(c).multiplyScalar(e.k ? 1.15 : 1); m.opacity = e.o * al * (e.k ? lim((d - 6) / 16) * lim((.42 - u) * 7) : 1 - su((u - .76) / .18)); m.rotation = e.k ? 0 : m.rotation; e.visible = m.opacity > .01; }
    w.letra.position.z = LZ - .9 * su((this.t - DURA + .55) / .55); if (this.t > DURA * .36 && !this.ti) { this.ti = 1; this.el.classList.add('va'); } if (this.t >= DURA) this.fin(false);
  }
  quita() { const w = this.w; removeEventListener('keydown', this.oye); w.lejos = 0; w.cam.far = 320; w.cam.updateProjectionMatrix(); w.letra.position.z = LZ; this.g.removeFromParent(); for (const e of this.n) e.material.dispose(); this.tx.dispose(); this.pi.geometry.dispose(); this.pi.material.dispose(); this.el.remove(); document.body.classList.remove('enent'); document.body.classList.add('llega'); setTimeout(() => document.body.classList.remove('llega'), 1400); }
}
const BL = new T.Color(1, 1, 1), LZ = -13.72;
