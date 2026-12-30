// Quien atiende la barra, los meseros que llevan tu pedido hasta la mesa, y los asientos de la barra y de la calle.
// Todo sale del pedido que reparte la sala (hora en que se pidió y hora en que llega): los amigos ven al mismo mesero en el mismo lugar.
import { T, V, PI, lim, mez, sua, amort, gira } from './mundo.js'; import { BANCOS, SALE, PASO_M } from './servicio.js'; import { PLATOS } from './comida.js'; import { platillo, racion, queda, bocado } from './bocado.js';
const G = .35, X0 = -31, X1 = 31, Z0 = -26, Z1 = 9.6, NX = Math.ceil((X1 - X0) / G), NZ = Math.ceil((Z1 - Z0) / G), a = V(), b = V(), c = V(), d = V();
/** Por dónde se puede caminar en el casino. Los lugares de juego se rodean si hay otro paso */
function piso(col, sillas) {
  const m = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = X0 + (i + .5) * G, z = Z0 + (j + .5) * G; for (const q of col) if (q[4] >= .3 && x > q[0] - .3 && x < q[2] + .3 && z > q[1] - .3 && z < q[3] + .3) { m[j * NX + i] = 9; break; }
    if (!m[j * NX + i]) for (const s of sillas) if (Math.hypot(s.x - x, s.z - z) < .62) { m[j * NX + i] = 1; break; }
  } return m;
}
/** Camino más corto entre dos puntos, con las esquinas suavizadas. Regresa puntos [x, z] */
export function camino(m, p, q) {
  const cel = ([x, z]) => { let i = lim(Math.floor((x - X0) / G), 0, NX - 1), j = lim(Math.floor((z - Z0) / G), 0, NZ - 1); if (m[j * NX + i] < 9) return j * NX + i; let me = -1, md = 1e9; for (let r = -7; r <= 7; r++) for (let s = -7; s <= 7; s++) { const u = i + s, v = j + r; if (u < 0 || v < 0 || u >= NX || v >= NZ || m[v * NX + u] === 9) continue; const e = r * r + s * s; if (e < md) { md = e; me = v * NX + u; } } return me; };
  const A = cel(p), B = cel(q); if (A < 0 || B < 0) return [p, q]; const D = new Float32Array(NX * NZ).fill(1e9), P = new Int32Array(NX * NZ).fill(-1), bx = B % NX, bz = Math.floor(B / NX), H = [[0, A]], mete = (f, n) => { let i = H.push([f, n]) - 1; while (i) { const k = i - 1 >> 1; if (H[k][0] <= H[i][0]) break; [H[k], H[i]] = [H[i], H[k]]; i = k; } }, saca = () => { const r = H[0], u = H.pop(); if (H.length) { H[0] = u; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1][0] < H[k][0]) k++; if (H[k][0] >= H[i][0]) break; [H[k], H[i]] = [H[i], H[k]]; i = k; } } return r; };
  D[A] = 0; while (H.length) { const [, n] = saca(); if (n === B) break; const x = n % NX, z = Math.floor(n / NX); for (let s = -1; s <= 1; s++) for (let r = -1; r <= 1; r++) { if (!s && !r) continue; const u = x + r, v = z + s, k = v * NX + u; if (u < 0 || v < 0 || u >= NX || v >= NZ || m[k] === 9 || (r && s && (m[z * NX + u] === 9 || m[v * NX + x] === 9))) continue; const g = D[n] + Math.hypot(r, s) * (m[k] ? 7 : 1); if (g < D[k] - 1e-4) { D[k] = g; P[k] = n; mete(g + Math.hypot(u - bx, v - bz), k); } } }
  if (P[B] < 0 && A !== B) return [p, q]; const L = []; for (let n = B; n >= 0; n = P[n]) L.push([X0 + (n % NX + .5) * G, Z0 + (Math.floor(n / NX) + .5) * G]); L.reverse();
  const ve = (o, e) => { const l = Math.hypot(e[0] - o[0], e[1] - o[1]), k = Math.ceil(l / .12); for (let i = 1; i < k; i++) { const u = Math.floor((mez(o[0], e[0], i / k) - X0) / G), v = Math.floor((mez(o[1], e[1], i / k) - Z0) / G); if (m[v * NX + u]) return false; } return true; };
  const R = [L[0]]; for (let i = 0; i < L.length - 1;) { let k = L.length - 1; while (k > i + 1 && !ve(L[i], L[k])) k--; R.push(L[k]); i = k; }
  // las vueltas se redondean
  for (let v = 0; v < 2; v++) { const S = [R[0]]; for (let i = 0; i < R.length - 1; i++) { const [p0, p1] = [R[i], R[i + 1]], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), k = Math.min(.3, .45 / Math.max(.1, l)); if (i) S.push([mez(p0[0], p1[0], k), mez(p0[1], p1[1], k)]); if (i < R.length - 2) S.push([mez(p1[0], p0[0], k), mez(p1[1], p0[1], k)]); } S.push(R[R.length - 1]); R.splice(0, R.length, ...S); }
  return R;
}
const largo = R => { let s = 0; for (let i = 1; i < R.length; i++) s += Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]); return s; };
/** Punto y dirección a s metros del inicio */
function enRuta(R, s) { for (let i = 1; i < R.length; i++) { const x = R[i][0] - R[i - 1][0], z = R[i][1] - R[i - 1][1], l = Math.hypot(x, z); if (s <= l || i === R.length - 1) { const k = l ? lim(s / l) : 1; return [R[i - 1][0] + x * k, R[i - 1][1] + z * k, Math.atan2(x, z)]; } s -= l; } return [...R[0], 0]; }
const suelta = g => { g.removeFromParent(); g.traverse(o => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); }); };
/** Charola redonda de metal, con lo que se pidió encima */
function charola(f) { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#b9bec2', roughness: .28, metalness: .75 }), t = new T.Mesh(new T.CylinderGeometry(.17, .16, .008, 44), m), o = new T.Mesh(new T.TorusGeometry(.17, .006, 8, 44).rotateX(PI / 2), m); o.position.y = .006; g.add(t, o); if (f) { const r = g.carga = racion(f); r.position.y = .006; g.add(r); } g.traverse(q => { q.castShadow = true; }); return g; }
class Mesero {
  constructor(S, id, pd) {
    this.S = S; this.id = id; this.pd = pd; this.et = 'va'; this.t = 0; this.pa = 0; const f = PLATOS[pd.x].f; this.R = S.ruta(id); this.L = largo(this.R); const p = this.p = S.o.persona(S.n++ % 2 ? 21 : 24, '#efece4'); S.o.pone(p, 'casino'); this.ch = charola(f); p.parent.add(this.ch); this.k = 1; this.al = 0;
    // la mano izquierda carga la charola a la altura del hombro; la derecha sirve
    p.post.push(() => { const q = p, y = q.rotation.y, s = Math.sin(y), co = Math.cos(y), u = this.k; if (u > .01) { a.set(q.position.x + s * .27 + co * .27, q.position.y + 1.19, q.position.z + co * .27 - s * .27); q.brazo('L', a, b.set(.8, -1, -.2).transformDirection(q.matrixWorld), sua(u)); this.ch.position.set(a.x + s * .04, a.y + .075, a.z + co * .04); this.ch.rotation.set(0, y, 0); } if (this.al > .01 && this.pun) q.brazo('R', this.pun, b.set(-.8, -.7, -.2).transformDirection(q.matrixWorld), sua(this.al)); });
  }
  tic(dt, r) {
    const p = this.p, S = this.S, pd = S.o.J()[this.id]?.pd; this.t += dt; let v = 0, g = p.rotation.y;
    if (this.et === 'va') {
      if (!pd && r < this.pd.f - 400) { this.et = 'vuelve'; this.s0 = this.s || 0; this.t = 0; } else {
        const D = Math.min(this.L / PASO_M * 1000, this.pd.f - this.pd.t - 900), s = lim((r - (this.pd.f - D)) / D) * this.L; v = (s - (this.s ?? s)) / Math.max(dt, .001); this.s = s; const q = enRuta(this.R, s); p.position.set(q[0], S.w.piso(q[0], q[1]), q[1]); g = q[2];
        if (r >= this.pd.f) { this.et = 'sirve'; this.t = 0; const m = S.o.asiento(this.id); if (m) this.pun = V(m.x + Math.sin(m.g) * .30 + Math.cos(m.g) * .24, 1.05, m.z + Math.cos(m.g) * .30 - Math.sin(m.g) * .24); }
      }
    } else if (this.et === 'vuelve') { const s = Math.max(0, (this.s0 ?? this.L) - this.t * PASO_M); v = s > 0 ? PASO_M : 0; const q = enRuta(this.R, s); p.position.set(q[0], S.w.piso(q[0], q[1]), q[1]); g = q[2] + PI; if (s <= 0) return false; } else {
      if (this.pun) g = Math.atan2(this.pun.x - p.position.x, this.pun.z - p.position.z);
      if (this.et === 'sirve') { this.al = this.t < .8 ? this.t / .8 : lim((1.7 - this.t) / .8); if (this.t > .8 && this.ch.carga) { suelta(this.ch.carga); this.ch.carga = null; S.o.platoEn(this.id, this.pd.x); } if (this.t > 1.7) { this.et = 'espera'; this.t = 0; this.al = 0; this.pun = null; } }
      else if (this.et === 'espera' && this.t > (this.gr ? 2.3 : S.o.J()[this.id]?.pv ? 12 : 1.4)) { this.et = 'vuelve'; this.s0 = this.L; this.t = 0; }
    }
    this.v = mez(this.v || 0, Math.min(2.6, Math.max(0, v)), amort(9, dt)); if (!this.gr || this.et === 'vuelve' || p.acabo) p.pon(this.v > .25 ? 'camina' : S.o.reposo(p), { si: true }); p.a.v = p.a.n === 'camina' ? this.v / 1.01 : 1; p.rotation.y = gira(p.rotation.y, g, amort(8, dt)); this.k = mez(this.k, this.et === 'vuelve' && !this.ch.carga ? .0 : 1, amort(3, dt)); if (this.k < .4) { this.ch.visible = false; }
    if ((this.nl = (this.nl || 0) - 1) < 0) { this.nl = 12; S.w.luzEn(p.position.x, 1.2, p.position.z, 'casino', p.amb); } p.tic(dt); return true;
  }
  gracias(v, b) { if (this.et === 'vuelve') return; this.gr = b ? 2 : 1; if (this.et === 'espera') this.t = 0; if (b) this.p.pon('saluda'); }
  suelta() { suelta(this.ch); this.p.suelta(); }
}
export class Servicio {
  /** o: { J, yo, persona(i), pone, reposo, asiento(id), platoEn(id, x), letra, son, mesas } */
  constructor(w, o) { this.w = w; this.o = o; this.n = 0; this.M = new Map(); this.P = new Map(); this.bt = null; }
  get sillas() { return this.w.Z.pueblo.D.sillas || []; }
  /** Dónde queda un asiento: x, alto, z, giro. mesa: hay una mesa enfrente */
  lugar(s) { if (!s) return null; const i = +s.slice(1), q = s[0] === 'b' ? BANCOS[i] : this.sillas[i]; return q && { x: q[0], y: q[1], z: q[2], g: q[3], barra: s[0] === 'b', mesa: s[0] === 'b' || q[1] < .57 }; }
  /** El asiento libre más cercano a un punto, o nada */
  cerca(x, z, zona, r = .85) { const J = this.o.J(), oc = new Set(Object.values(J).filter(j => j.aqui && j.si).map(j => j.si)); let m = null; (zona === 'casino' ? BANCOS : this.sillas).forEach((q, i) => { const s = (zona === 'casino' ? 'b' : 's') + i, e = Math.hypot(q[0] - x, q[2] - z); if (e < r && !oc.has(s)) { r = e; m = s; } }); return m; }
  /** Coloca a una persona sentada. La cadera queda sobre el asiento, sea alta o baja */
  sienta(p, s, dt, ya) {
    const L = this.lugar(s); if (!L || !p.h) return; if (p.sis !== s) { p.sis = s; p.sik = ya ? 1 : 0; p.si0 = p.position.clone(); p.sig = p.rotation.y; } p.sik = Math.min(1, p.sik + dt / .55); const k = sua(p.sik); p.pon('sentado', { si: true, fade: .45 }); p.a.v = 1;
    if (p.sik >= 1 || !p.cad) { p.h.Bip01_L_Thigh.getWorldPosition(a); if (p.a.n === 'sentado' && !(p.fade > 0)) p.cad = a.y - p.position.y; } const y = L.y + .085 - (p.cad || .5), s_ = Math.sin(L.g), co = Math.cos(L.g); p.position.set(mez(p.si0.x, L.x + s_ * .06, k), mez(p.si0.y, y, k), mez(p.si0.z, L.z + co * .06, k)); p.rotation.y = gira(p.sig, L.g, k);
  }
  /** Camino del mesero hasta un lado de quien pidió */
  ruta(id) {
    if (!this.m) { const l = []; for (const k in this.o.mesas) { const M = this.o.mesas[k]; for (let i = 0; i < 12; i++) { let s; try { s = M.sitio(i); } catch { } if (s && Number.isFinite(s.x)) l.push(s); } } this.m = piso(this.w.Z.casino.D.col, l); }
    const s = this.o.asiento(id); if (!s) return [SALE, SALE]; const f = [Math.sin(s.g), Math.cos(s.g)], l = [Math.cos(s.g), -Math.sin(s.g)]; let me = null; for (const [n, u] of [[-.34, .62], [-.62, .45], [-.72, 0], [-.34, -.62], [-1, .3]]) { const p = [s.x + f[0] * n + l[0] * u, s.z + f[1] * n + l[1] * u], i = Math.floor((p[0] - X0) / G), j = Math.floor((p[1] - Z0) / G), q = this.m[j * NX + i]; if (q !== 9) { me = p; break; } } me ||= [s.x - f[0] * .8, s.z - f[1] * .8]; const R = camino(this.m, SALE, me); R.push(me); return R;
  }
  /** Un plato servido en la barra, en una mesa de la calle o junto a quien está en una banca */
  sirve(id, j) {
    const L = this.lugar(j.si), f = PLATOS[j.pl.x].f; if (!L) return; let q = this.P.get(id); if (q && (q.x !== j.pl.x || q.s !== j.si)) { suelta(q.g); this.P.delete(id); q = null; }
    if (!q) { const g = racion(f), s = Math.sin(L.g), co = Math.cos(L.g), D = L.barra ? .56 : L.mesa ? .47 : .02, l = L.mesa ? -.05 : .33; q = { g, x: j.pl.x, s: j.si, t: 0, a: V(L.x + s * D + co * l, L.barra ? 1.121 : L.mesa ? this.alto(L) : L.y + .005, L.z + co * D - s * l), b: L.barra ? V(-15.72, 1.121, L.z) : null }; g.rotation.y = L.g; this.w.Z[L.barra ? 'casino' : 'pueblo'].g.add(g); this.P.set(id, q); }
    return q;
  }
  /** A qué altura está la mesa que hay frente a una silla de la calle */
  alto(L) { return L.x > 60 ? .74 : .745 + L.y - .43; }
  tic(dt, r) {
    const J = this.o.J(), ca = this.w.zona === 'casino'; for (const id in J) { const j = J[id]; if (!j.aqui) continue; if (j.pd && ca && j.mesa && j.lugar === 'casino' && !this.M.has(id) && r < j.pd.f - 700) this.M.set(id, new Mesero(this, id, { ...j.pd })); }
    for (const [id, m] of this.M) if (!ca || !m.tic(dt, r)) { m.suelta(); this.M.delete(id); }
    for (const id in J) { const j = J[id]; if (!j.aqui || !j.pl || !j.si) continue; const q = this.sirve(id, j); if (!q) continue; q.vivo = true; q.t += dt; const k = q.b ? sua(lim(q.t / .6)) : 1; q.b ? q.g.position.lerpVectors(q.b, q.a, k) : q.g.position.copy(q.a); if (q.n !== j.pl.n) { q.n = j.pl.n; queda(q.g, j.pl.n); } }
    for (const [id, q] of this.P) { if (!q.vivo) { q.fin = (q.fin || 0) + dt; if (!q.va) { q.va = true; queda(q.g, 0); } if (q.fin > (J[id]?.si === q.s ? 6 : 1.5)) { suelta(q.g); this.P.delete(id); } } q.vivo = false; }
    if (ca) this.cantina(dt, r);
  }
  /** Quien atiende: va hasta tu lugar, prepara a la vista y te lo desliza. Entre pedidos seca un vaso */
  cantina(dt, r) {
    const p = this.bt ||= this.o.npc().find(q => q.fijo && q.zo === 'casino' && q.position.x < -16); if (!p?.h) return; const J = this.o.J(); if (!p.bt) {
      const B = p.bt = { k: 0, z: p.position.z, vaso: platillo('copa'), t: 0 }; B.vaso.children.slice(2).forEach(o => { o.visible = false; }); const me = B.me = new T.Group(), ac = new T.MeshStandardMaterial({ color: '#c3c8cb', roughness: .2, metalness: .8 }); me.add(new T.Mesh(new T.LatheGeometry([[0, 0], [.036, 0], [.043, .10], [.041, .125], [.030, .16], [.020, .172], [.019, .20], [0, .203]].map(q => new T.Vector2(...q)), 28), ac)); p.parent.add(B.vaso, me); me.visible = false;
      p.post.push(() => { const y = p.rotation.y, s = Math.sin(y), co = Math.cos(y), pt = (o, f, l, h) => o.set(p.position.x + s * f + co * l, p.position.y + h, p.position.z + co * f - s * l), T_ = B.t; if (B.k < .01) return; const pr = B.et === 'prepara', sh = pr ? Math.sin(T_ * 17) * .06 : 0; if (pr) { pt(a, .30, -.05, 1.32 + sh); pt(c, .30, .05, 1.20 + sh); } else { pt(a, .29 + Math.cos(T_ * 3.4) * .02, -.045 + Math.sin(T_ * 3.4) * .03, 1.17); pt(c, .29, .05, 1.10); } p.brazo('R', a, b.set(-1, -.6, -.2).transformDirection(p.matrixWorld), sua(B.k)); p.brazo('L', c, b.set(1, -.6, -.2).transformDirection(p.matrixWorld), sua(B.k)); const o = pr ? me : B.vaso; p.updateMatrixWorld(true); p.h.Bip01_L_Hand.getWorldPosition(d); pt(o.position, .36, .0, pr ? 1.17 + sh : 1.17); o.rotation.set(pr ? .5 : .35, y, pr ? .3 : 0); });
    }
    const B = p.bt; B.t += dt; let me = null; for (const id in J) { const j = J[id]; if (j.aqui && j.pd && j.si?.[0] === 'b' && (!me || j.pd.t < me.pd.t)) me = j; } let z = -14.9, g = PI / 2; if (me) z = this.lugar(me.si).z; else { let e = 99; for (const id in J) { const j = J[id]; if (j.aqui && j.si?.[0] === 'b') { const l = this.lugar(j.si); if (Math.abs(l.z - p.position.z) < e) { e = Math.abs(l.z - p.position.z); z = l.z + .5; } } } }
    const D = z - p.position.z, mu = Math.abs(D) > .12, v = mu ? Math.sign(D) * Math.min(1.5, Math.abs(D) * 3 + .3) : 0; p.position.z += v * dt; if (mu) g = D > 0 ? .25 : PI - .25; p.rotation.y = gira(p.rotation.y, g, amort(7, dt)); p.pon(mu ? 'camina' : this.o.reposo(p), { si: true }); p.a.v = mu ? Math.abs(v) / 1.01 : 1; B.et = !mu && me ? 'prepara' : 'seca'; if (B.et === 'prepara' && !B.so) { B.so = true; this.o.son('coctel'); } if (!me) B.so = false;
    B.k = mez(B.k, mu ? 0 : 1, amort(5, dt)); B.me.visible = B.et === 'prepara' && B.k > .5; B.vaso.visible = B.et === 'seca' && B.k > .5; if (mu && (B.nl = (B.nl || 0) - 1) < 0) { B.nl = 12; this.w.luzEn(p.position.x, 1.4, p.position.z, 'casino', p.amb); }
  }
  muerde(p, x) { bocado(p, PLATOS[x].f, 1); }
  propina(id, v, b) { this.M.get(id)?.gracias(v, b); }
  /** Dónde está el mesero de alguien, para escribir encima lo que dice */
  sobre(id) { const m = this.M.get(id); return m ? m.p.position : this.bt?.position; }
}
