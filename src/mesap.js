// La mesa de póker: óvalo de seis lugares, cartas, montones, bote y botón. Sólo dibuja lo que dice el estado.
import { T, V, PI, lim, amort, mat, tex, lienzo } from './mundo.js'; import { orilla, ALTOM } from './planos.js'; import { Mesa, Naipes, charola, nogal, CW, CHI } from './mesas.js'; import { herramientas } from './panos.js'; import { MESAS } from './sim.js'; import { TP, esNpc, npc } from './salap.js'; import * as G from './reglas.js';
const Y = ALTOM, num = n => Math.floor(n).toLocaleString('es-MX'), CART = .05, AP = -.21, BOTE = [0, .135], COMZ = -.075, PASC = .122;
export const nomP = (id, J) => esNpc(id) ? npc(id).nom : J[id]?.nom || 'Alguien';
export class MesaP extends Mesa {
  arma() {
    const m = this.m, g = this.g, N = 120, mad = nogal({ roughness: .3 }), la = mat('laton'), pt = (k, d = 0) => { const o = orilla(m, k / N * 2 * PI); return [o.x + o.nx * d, o.z + o.nz * d]; }, forma = d => { const s = new T.Shape(); for (let k = 0; k < N; k++) { const [x, z] = pt(k, d); k ? s.lineTo(x, -z) : s.moveTo(x, -z); } s.closePath(); return s; };
    const tp = new T.ShapeGeometry(forma(0), 1), p = tp.attributes.position, u = tp.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + m.a) / (2 * m.a), 1 - (-p.getY(i) - m.z0) / m.b); tp.rotateX(-PI / 2); const t = new T.Mesh(tp, this.tela); t.position.y = Y; t.receiveShadow = true; g.add(t);
    const bl = new T.Mesh(new T.ExtrudeGeometry(forma(.03), { depth: .1, bevelEnabled: false, curveSegments: 1 }), mad); bl.geometry.rotateX(-PI / 2); bl.position.y = Y - .105; bl.castShadow = true; g.add(bl);
    const cur = (d, y) => new T.CatmullRomCurve3(Array.from({ length: N }, (_, k) => { const [x, z] = pt(k, d); return V(x, y, z); }), true), cu = new T.MeshStandardMaterial({ color: '#2a1712', roughness: .45, normalMap: tex('mat/cuero_n.webp', 0, 1) }), tb = new T.TubeGeometry(cur(.045, Y - .002), 220, .062, 14, true), uv = tb.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 16, uv.getY(i)); const co = new T.Mesh(tb, cu); co.castShadow = co.receiveShadow = true; g.add(co); g.add(new T.Mesh(new T.TubeGeometry(cur(-.022, Y + .001), 220, .0055, 8, true), la));
    for (const [r0, r1, y0, y1] of [[.27, .21, .06, .84], [.46, .44, 0, .06]]) { const c = new T.Mesh(new T.CylinderGeometry(r1, r0, y1 - y0, 40), mad); c.scale.x = 1.8; c.position.y = (y0 + y1) / 2; c.castShadow = true; g.add(c); } const ar = new T.Mesh(new T.CylinderGeometry(.47, .47, .012, 40), la); ar.scale.x = 1.8; ar.position.y = .066; g.add(ar);
    charola(g, 0, m.z0 + .1, this.F, .5, this.alta); const mz = [.2, Y + .03, m.z0 + .27]; this.sx = .3; this.N = new Naipes(g, mz, [.08, Y + .05, m.z0 + .3], { c: V(0, 0, m.dealer[1] + .05), r: .84 }, TP.carta); this.N.son = n => this.son?.(n, this);
    const bt = this.bot = new T.Mesh(new T.CylinderGeometry(.031, .031, .008, 36), [new T.MeshStandardMaterial({ color: '#e9dfc6', roughness: .4 }), new T.MeshStandardMaterial({ map: lienzo(128, 128, g_ => { g_.fillStyle = '#fbf5e6'; g_.fillRect(0, 0, 128, 128); g_.strokeStyle = '#b98a2e'; g_.lineWidth = 7; g_.beginPath(); g_.arc(64, 64, 52, 0, 7); g_.stroke(); g_.fillStyle = '#1b1512'; g_.textAlign = 'center'; g_.textBaseline = 'middle'; g_.font = '800 62px Archivo'; g_.fillText('D', 65, 69); }), roughness: .4 }), new T.MeshStandardMaterial({ color: '#e9dfc6' })]); bt.rotation.y = PI / 2; bt.castShadow = true; bt.visible = false; g.add(bt);
  }
  dibuja(g, W, H) {
    const m = this.m, sx = W / (2 * m.a), sy = H / m.b, bg = g.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, W * .52); bg.addColorStop(0, '#23607d'); bg.addColorStop(.62, '#1a4860'); bg.addColorStop(1, '#113141'); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.save(); g.setTransform(sx, 0, 0, sy, m.a * sx, -m.z0 * sy); const h = herramientas(g, m);
    for (const [d, w] of [[.34, .004], [.352, .0016]]) h.cinta(d, 0, 2 * PI, w); for (let k = 0; k < 5; k++) h.cuadro((k - 2) * PASC, COMZ, CW + .005, CHI + .005, .008, 'rgba(255,244,214,.5)', .002, 'rgba(0,0,0,.13)');
    h.tx('CASINO MIRADOR', 0, .272, .062, 'oro', 0, 'S Limelight'); h.tx("TEXAS HOLD'EM SIN LÍMITE", 0, .325, .0225, CREMA_, 0, '700 S Georgia'); for (const s of [-1, 1]) { h.voluta(s * .4, .29, .15, 0, s); h.flor(s * .72, COMZ + .02, .16, s * PI / 2); }
    for (let i = 0; i < 6; i++) { const [x, z, gi] = this.base(i); g.save(); g.translate(x, z); g.rotate(-gi); h.cuadro(0, CART, CW * 2 + .018, CHI + .008, .01, 'rgba(255,244,214,.42)', .002, 'rgba(0,0,0,.1)'); h.aro(0, AP, .046, 'rgba(255,244,214,.4)', .002); g.restore(); } g.restore();
  }
  zp(i) { return this.pto(i, 0, AP); }
  busca() { return null; }
  senala() { }
  lugP(id) { return this.v?.sil?.[id] ?? this.v?.as.indexOf(id) ?? -1; }
  estado(v, J, ya) {
    const a = this.v; this.v = v; this.J = J; const F = this.F, an = this.an ||= {}, vis = new Set(), L = id => this.lugP(id), mano = id => this.pto(Math.max(0, L(id)), .2, CART), bo = [BOTE[0], Y + .001, BOTE[1]]; if (a && a.ron !== v.ron) an.pago = 0;
    v.as.forEach((id, i) => { const s = id && Math.floor(v.st[id] || 0); if (s > 0) { vis.add('s' + i); F.pon('s' + i, s, this.pto(i, .205, CART - .01)); } });
    if (v.P) { let ju = 0; for (const id in v.P) { const q = v.P[id].ap; if (q > 0 && v.fase !== 'junta') { ju += q; vis.add('a|' + id); F.pon('a|' + id, q, this.pto(L(id), 0, AP), ya ? null : mano(id)); } } const b = v.bote - ju; if (b > 0) { vis.add('bote'); F.pon('bote', b, bo, ya ? null : [0, Y + .001, .2]); } }
    if (v.fase === 'pago' && !an.pago) { an.pago = 1; if (!ya) { for (const id in v.res) { const g = v.res[id].v; if (g > 0) { F.pon('g|' + id, g, this.pto(L(id), 0, AP), bo, .7); setTimeout(() => F.va('g|' + id, mano(id)), 2300); } } this.son?.('pago', this); } }
    for (const q of [...F.x.keys()]) if (!vis.has(q) && !/^c[hg]|^g\|/.test(q)) { if (q[0] === 's') { F.x.delete(q); F.suc = true; } else if (!F.x.get(q).fuera) F.va(q, bo); }
    const C = []; for (const id in v.C) { const i = L(id); if (i < 0) continue; const mia = id === this.yo, ab = v.C[id].some(c => c[0] >= 0), s = mia || ab ? .117 : .04; v.C[id].forEach((c, k) => C.push({ id: c[1], v: c[0], p: this.pto(i, (k - .5) * s, CART, k * .0006), r: this.base(i)[2] })); } v.com.forEach((c, k) => C.push({ id: c[1], v: c[0], p: [(k - 2) * PASC, Y + .001, COMZ], r: 0 })); this.N.estado(C, this.t, ya);
    if (v.bt >= 0) { this.btp = V(...this.pto(v.bt, -.185, -.02)); this.btp.y = Y + .005; if (!this.bot.visible) { this.bot.visible = true; this.bot.position.copy(this.btp); } }
  }
  tic(dt, reloj, cerca) { if (this.btp) this.bot.position.lerp(this.btp, amort(4, dt)); super.tic(dt, reloj, cerca); }
  letras() {
    const v = this.v, l = [], m = this.m; if (!v) return l; const P = (p, y, t, c) => l.push([p[0] + m.x, y, p[2] + m.z, t, c]);
    v.as.forEach((id, i) => { if (!id) return; const p = v.P?.[id], g = v.res?.[id], fin = v.fase === 'pago', ga = fin && g?.v > 0, f = p?.f || (fin && !g); P(this.pto(i, 0, .3), Y + .1, `${id === this.yo ? 'Tú' : nomP(id, this.J)}\n${ga ? '+' + num(g.v) : f && !fin ? 'Se retiró' : p?.ai ? 'Todo adentro' : num(v.st[id] || 0)}${fin && g?.j && v.abre ? '\n' + g.j : ''}`, 'pj' + (v.tu === id ? ' tu' : '') + (ga ? ' gana' : f && !fin ? ' fu' : ''));
      const u = v.ult?.[id], ap = p?.ap; if (ap > 0 && v.fase !== 'junta') P(this.pto(i, 0, AP - .07), Y + .02, u && u !== 'Se retira' ? `${u} ${num(ap)}` : num(ap), 'mon2'); else if (u === 'Pasa' && !fin) P(this.pto(i, 0, -.07), Y + .02, u, 'mon2 ap'); });
    const b = v.P ? v.bote - Object.values(v.P).reduce((s, p) => s + p.ap, 0) : 0; if (b > 0) P([0, 0, BOTE[1] + .075], Y + .02, `Bote ${num(b)}`, 'mon2'); return l;
  }
  /** Tus cartas y las de la mesa, en grande. Al enseñar, también las de quien ganó */
  grandes() {
    const v = this.v, R = [], yo = this.yo; if (!v || v.fase === 'espera') return R; const ya = l => (l || []).filter(c => { const k = this.N.x.get(c[1]); return k && !k.sale && (!k.nueva || this.t > k.t0 + .68); }).map(c => { const k = this.N.x.get(c[1]); return k.gt >= 0 && this.t < k.gt + .3 ? -1 : c[0]; }), mi = ya(v.C?.[yo]).filter(x => x >= 0), com = ya(v.com).filter(x => x >= 0), fin = v.fase === 'pago', ga = fin && v.abre && v.gan?.ids.find(x => x !== yo);
    if (ga && v.C[ga]) R.push({ t: nomP(ga, this.J), n: v.res[ga]?.j || '', c: ya(v.C[ga]), r: 'gana' }); if (com.length) R.push({ t: 'Mesa', n: '', c: com }); if (mi.length) R.push({ t: 'Tu mano', n: mi.length === 2 && com.length >= 3 ? G.nomJugada(G.evalua([...mi, ...com])) : '', c: mi, on: v.tu === yo, r: fin && v.res[yo]?.v > 0 ? 'gana' : '' }); return R;
  }
  vista() {
    const m = this.m, H = this.hueco || { l: 0, t: 0, r: 0, b: 0 }, o = (x, y, z) => V(x + m.x, y, z + m.z), fw = Math.max(200, innerWidth - H.l - H.r), fh = Math.max(140, innerHeight - H.t - H.b), s_ = fh / innerHeight, inc = 1.0, W = 3.36, D = 2.02; let f = 44, d; do { f += 2; const tv = Math.tan(f / 2 * PI / 180) * s_; d = Math.max(W / 2 / (tv * (fw - 44) / fh) + .3, D / 2 * Math.sin(inc) / tv + D / 2 * Math.cos(inc)); } while (d > 2.75 && f < 78); /* la cámara se queda debajo de la lámpara */ return { p: o(0, Y + Math.sin(inc) * d, Math.cos(inc) * d), o: o(0, Y, 0), f, c: [(H.l - H.r) / 2, (H.t - H.b) / 2] };
  }
}
const CREMA_ = '#f6ecd2';
