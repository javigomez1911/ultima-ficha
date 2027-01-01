// Bicis Mirador: las estaciones, la bici que rentas y las de tus amigos.
import { T, V, PI, lim, mez, amort, gira, lienzo, sua } from './mundo.js'; import { Bici, fila, monta, desmonta, sigue, RA } from './bici.js'; import { ESTA, PASO, CUPO, CAJA, RENTA, queda } from './renta.js'; import { esPasto } from './pasto.js'; import { malla, est } from './piezas.js';
/** Metros por segundo a todo lo que da, y en el pasto */
export const BICI_V = 11, PASTO_V = 6.2;
const pinta = (g, W, H) => {
  g.fillStyle = '#0f5c52'; g.fillRect(0, 0, W, H); g.fillStyle = '#f3ead6'; g.textAlign = 'center'; g.font = '62px Titulo'; g.fillText('Bicis', W / 2, 96); g.font = '88px Titulo'; g.fillText('Mirador', W / 2, 184);
  g.strokeStyle = '#f3ead6'; g.lineWidth = 13; g.lineCap = g.lineJoin = 'round'; const a = [150, 400], b = [362, 400], r = 74; for (const [x, y] of [a, b]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(...a); g.lineTo(206, 306); g.lineTo(318, 300); g.lineTo(250, 400); g.lineTo(a[0], a[1]); g.moveTo(250, 400); g.lineTo(198, 282); g.moveTo(170, 280); g.lineTo(226, 280); g.moveTo(...b); g.lineTo(306, 258); g.lineTo(346, 250); g.stroke();
  g.fillStyle = '#f3ead6'; g.fillRect(0, 540, W, 300); g.fillStyle = '#0f5c52'; g.font = '168px Cifras'; g.fillText('$' + RENTA.v, W / 2, 690); g.font = '800 60px Letra'; g.fillText(`${RENTA.min} minutos`, W / 2, 790); g.fillStyle = '#f3ead6'; g.font = '650 38px Letra'; g.fillText('Déjala donde quieras', W / 2, 906); g.fillText('y vuelve a subirte', W / 2, 956);
};
export class Bicis {
  /** o: { Y, J, yo, son(n, v), aviso, empuja(P) } */
  constructor(w, o) {
    this.w = w; Object.assign(this, o); this.de = new Map(); this.mia = null; this.on = false; this.v = this.st = this.gi = 0; const G = w.Z.pueblo.g, D = w.Z.pueblo.D, te = lienzo(512, 1024, pinta), cr = est('#c9ced2', .3, { metalness: .85 }), ve = est('#0f5c52', .5), ne = est('#22262a', .6), ca = new T.MeshStandardMaterial({ map: te, roughness: .55 });
    this.es = ESTA.map((e, n) => {
      const L = [], gr = new T.Group(); gr.position.set(e.x, this.alto(e), e.z); gr.rotation.y = e.g; for (let i = 0; i < CUPO; i++) { if (i === (n * 3 + 1) % CUPO) continue; /* siempre falta alguna: se ve usada */ const m = new T.Matrix4().makeRotationZ(.0); m.setPosition((i - 1.5) * PASO, 0, -.02); L.push(m); } gr.add(fila(L));
      // riel y postes donde se recargan las llantas
      const ri = malla(new T.BoxGeometry(PASO * CUPO + .12, .035, .16), ne, 0, .018, .62); gr.add(ri); const po = new T.InstancedMesh(new T.BoxGeometry(.11, .62, .1), ve, CUPO), to = new T.InstancedMesh(new T.BoxGeometry(.13, .03, .12), cr, CUPO), m4 = new T.Matrix4(); for (let i = 0; i < CUPO; i++) { po.setMatrixAt(i, m4.makeTranslation((i - 1.5) * PASO + .2, .33, .62)); to.setMatrixAt(i, m4.makeTranslation((i - 1.5) * PASO + .2, .655, .62)); } po.castShadow = to.castShadow = true; po.receiveShadow = true; gr.add(po, to);
      // letrero de pie, por los dos lados
      const x = PASO * CUPO / 2 + .42, cu = malla(new T.BoxGeometry(.62, 1.24, .07), ve, x, 1.0, .1), pi = malla(new T.BoxGeometry(.34, .42, .05), ne, x, .2, .1), ba = malla(new T.BoxGeometry(.66, .05, .36), ne, x, .025, .1); gr.add(cu, pi, ba); for (const s of [0, PI]) { const c = new T.Mesh(new T.PlaneGeometry(.58, 1.16), ca); c.position.set(x, 1.0, .1 + (s ? -1 : 1) * .0365); c.rotation.y = s; c.receiveShadow = true; gr.add(c); }
      G.add(gr); D.col.push(CAJA[n]); return { ...e, gr };
    });
    document.fonts?.load('800 40px Letra').then(() => Promise.all([document.fonts.load('40px Titulo'), document.fonts.load('40px Cifras')])).then(() => te.pinta(pinta)).catch(() => { });
  }
  alto(e) { return this.w.Z.pueblo.D.piso.reduce((h, p) => e.x > p[0] && e.x < p[2] && e.z > p[1] && e.z < p[3] && p[4] > h ? p[4] : h, 0); }
  /** La estación que está al alcance */
  cerca(x, z) { let m = null, me = 1.35; ESTA.forEach((e, i) => { const c = CAJA[i], d = Math.hypot(x - lim(x, c[0], c[2]), z - lim(z, c[1], c[3])); if (d < me) { me = d; m = e; } }); return m; }
  get parada() { return this.mia && !this.on ? this.mia : null; }
  /** Súbete: si la tuya quedó lejos, tomas otra de la estación */
  sube(est_) {
    const Y = this.Y; if (this.on || !Y.p) return false; if (!this.b) this.b = new Bici(this.w); if (est_) { const g = est_.g, s = Math.cos(g); let P = { x: est_.x, z: est_.z + s * 1.62 }; this.w.choca(P, .42); this.gi = Math.abs(Math.sin(g)) > .5 ? g : Y.x > est_.x ? PI / 2 : -PI / 2; this.mia = { x: P.x, z: P.z, g: this.gi }; }
    else if (!this.mia) return false; else this.gi = this.mia.g; this.on = true; this.v = this.st = this.ve = 0; this.b.ap = 1; this.b.pa.visible = false; this.b.y = this.b.cab = undefined; Y.x = this.mia.x; Y.z = this.mia.z; Y.g = this.gi; Y.vx = Y.vz = 0; monta(Y.p, this.b); this.son('clic', .7); return true;
  }
  /** callado: cuando se entra a un lugar. La bici se queda donde la dejaste */
  baja(callado) {
    if (!this.on) return; const Y = this.Y, g = this.gi; this.on = false; desmonta(Y.p); this.mia = { x: +Y.x.toFixed(2), z: +Y.z.toFixed(2), g: +g.toFixed(2) }; this.b.parada(this.mia.x, this.mia.z, g); this.v = 0;
    if (!callado) { for (const s of [1, -1]) { const P = { x: Y.x + Math.cos(g) * .62 * s, z: Y.z - Math.sin(g) * .62 * s }, q = { ...P }; this.w.choca(P); if (Math.hypot(P.x - q.x, P.z - q.z) < .2 || s < 0) { Y.x = P.x; Y.z = P.z; break; } } this.son('clic', .6); }
  }
  /** Se acabó la renta: la bici regresa sola a su estación */
  devuelve() { if (this.on) this.baja(); this.mia = null; if (this.b) { this.b.quita(); this.b = null; } }
  /** Un paso de camino. q: hacia dónde se empuja, en el mundo, con largo de 0 a 1. flojo: con hambre */
  pedalea(dt, q, flojo) {
    const Y = this.Y, b = this.b, L = Math.min(1, Math.hypot(q.x, q.z)), pas = esPasto(Y.x, Y.z), tope = (flojo ? 4.2 : pas ? PASTO_V : BICI_V) * L; let gi = 0, met = tope, d = 0;
    if (L > .08) { d = Math.atan2(Math.sin(Math.atan2(q.x, q.z) - this.gi), Math.cos(Math.atan2(q.x, q.z) - this.gi)); if (Math.abs(d) > 1.9 && this.v > 2.5) met = 1.6; /* para regresarse, primero frena */ const r = this.v < 1.6 ? 3.3 : Math.max(1.55, 3.1 - this.v * .17); gi = lim(d * 4.5, -r, r) * lim(this.v / .5 + .25); } else met = 0;
    this.v += lim(met - this.v, -(met < .1 ? 5.2 : 8) * dt, (this.v < 3 ? 5.5 : 3.1) * dt); this.gi = Math.atan2(Math.sin(this.gi + gi * dt), Math.cos(this.gi + gi * dt)); const P = { x: Y.x + Math.sin(this.gi) * this.v * dt, z: Y.z + Math.cos(this.gi) * this.v * dt }; this.w.choca(P, .42); this.empuja(P); const re = dt > 0 ? ((P.x - Y.x) * Math.sin(this.gi) + (P.z - Y.z) * Math.cos(this.gi)) / dt : 0; if (re < this.v - .6) { if (this.v > 5 && re < this.v * .4) this.son('golpe', .35); this.v = Math.max(0, mez(this.v, re, amort(14, dt))); }
    Y.vx = (P.x - Y.x) / Math.max(dt, .001); Y.vz = (P.z - Y.z) / Math.max(dt, .001); Y.x = P.x; Y.z = P.z; Y.g = this.gi; this.st = mez(this.st, lim(gi * .3 / Math.max(1, this.v * .42), -.6, .6), amort(9, dt)); this.la = mez(this.la || 0, lim(-gi * this.v * .024, -.36, .36), amort(7, dt)); this.viste(b, Y.p, Y.x, Y.z, this.gi, this.v, this.st, this.la, L > .08 && met > this.v - 1.5, dt); return this.v;
  }
  /** Bici y persona en su lugar, con el pie en el piso cuando está parada */
  viste(b, p, x, z, g, v, st, la, ped, dt) { b.ak = lim((b.ak ?? 1) + (v < .55 ? 3.2 : -4.5) * dt); b.ap = sua(b.ak); b.mueve(dt, v, st, ped && v > .2); b.pon(x, z, g, la + b.ap * .1, dt); sigue(p, b); }
  /** La bici de un amigo. d: lo último que mandó. Regresa si va arriba de ella */
  amigo(id, p, d, x, z, dt, vivo) {
    let o = this.de.get(id); const m = vivo && Array.isArray(d?.bi) ? d.bi : null, es = vivo && !m && Array.isArray(d?.bp) ? d.bp : null; if (!m && !es) { if (o) { this.olvida(id, p); } return false; } if (![...(m || es)].every(Number.isFinite)) return false;
    if (!o) { o = { b: new Bici(this.w), g: d.g || 0, la: 0, v: 0, st: 0 }; this.de.set(id, o); }
    if (es) { if (o.on !== false) { o.on = false; if (p?.bic) desmonta(p); } const k = es.join(); if (o.k !== k) { o.k = k; o.b.parada(...es); } return false; }
    if (!o.on || !p.bic) { o.on = true; o.k = ''; o.g = d.g; o.b.pa.visible = false; o.b.y = o.b.cab = undefined; monta(p, o.b); } const g0 = o.g; o.g = gira(o.g, d.g, amort(9, dt)); o.v = mez(o.v, lim(m[0], 0, 12), amort(7, dt)); o.st = mez(o.st, lim(m[1], -.6, .6), amort(8, dt)); const gi = dt > 0 ? Math.atan2(Math.sin(o.g - g0), Math.cos(o.g - g0)) / dt : 0; o.la = mez(o.la, lim(-gi * o.v * .024, -.36, .36), amort(6, dt)); this.viste(o.b, p, x, z, o.g, o.v, o.st, o.la, !!m[2], dt); return true;
  }
  olvida(id, p) { const o = this.de.get(id); if (!o) return; if (p?.bic) desmonta(p); o.b.quita(); this.de.delete(id); }
  red(d) { if (this.on) d.bi = [+this.v.toFixed(2), +this.st.toFixed(2), this.v > .3 && (this.ul_ ?? 0) < this.v + .2 ? 1 : 0]; else if (this.mia) d.bp = [this.mia.x, this.mia.z, this.mia.g]; this.ul_ = this.v; }
  limpia() { this.devuelve(); for (const id of [...this.de.keys()]) this.olvida(id); }
}
export { queda, RA };
