// Las flechas en el piso que te llevan a un lugar, y su marca al llegar. Por dónde se va lo decide guia.js
import { lim } from './mundo.js'; import { Rumbo, marca } from './piezas.js'; import { camino, largo, desde } from './guia.js';
const N = 16;
export class Ruta {
  /** o: { donde(): {x, z, carro, bici}, piso(x, z), llega(lugar), falla(lugar) } */
  constructor(w, o) { this.w = w; Object.assign(this, o); this.de = null; this.P = null; this.t = this.tr = this.tn = 0; }
  /** l: { k, n, x, z } o con sigue(): a quién se sigue, que puede moverse */
  pon(l) {
    this.quita(); const q = l.sigue ? l.sigue() : l; if (!q) return false; this.de = { ...l, x: q.x, z: q.z }; if (!this.calcula()) { this.de = null; return false; }
    const g = this.w.Z.pueblo.g; this.ru = new Rumbo(g, N); this.ru.m.renderOrder = 3; this.ru.m.material.polygonOffsetFactor = this.ru.m.material.polygonOffsetUnits = -6; this.ma = marca(1.05); g.add(this.ma); this.coloca(); return true;
  }
  calcula() { const y = this.donde(), P = camino(y.x, y.z, this.de.x, this.de.z, !!y.carro); this.tr = 0; this.ca = !!y.carro; if (!P) return false; this.P = P; this.R = null; this.L = largo(P); return true; }
  coloca() { const q = this.P.at(-1); this.ma.position.set(q.x, this.piso(q.x, q.z), q.z); }
  quita() {
    if (this.ru) { this.ru.quita(); this.ma.removeFromParent(); this.ma.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); }
    this.ru = this.ma = this.de = this.P = this.R = null;
  }
  /** ve: si se está en la calle y con la pantalla libre. Regresa los metros que faltan */
  tic(dt, ve) {
    if (!this.de) return null; this.t += dt; this.tr += dt; this.ru.m.visible = this.ma.visible = ve; if (!ve) return null; const y = this.donde();
    if (this.de.sigue && (this.ts = (this.ts || 0) + dt) > 1.2) {
      this.ts = 0; const q = this.de.sigue(); if (!q) { const l = this.de; this.quita(); this.falla(l); return null; }
      if (Math.hypot(q.x - this.de.x, q.z - this.de.z) > 2.5) { this.de.x = q.x; this.de.z = q.z; if (this.calcula()) this.coloca(); }
    }
    const fin = this.P.at(-1), c = Math.hypot(fin.x - y.x, fin.z - y.z);
    if (c < (y.carro ? 7 : y.bici ? 3.2 : 1.9)) { const l = this.de; if (!l.sigue) { this.quita(); this.llega(l); return null; } this.ru.m.visible = false; return c; }
    if ((this.tn += dt) > .12 || !this.R) { this.tn = 0; const d = desde(this.P, y.x, y.z); this.R = d.P; this.L = largo(d.P) + d.d; if ((d.d > 5.5 || this.ca !== !!y.carro) && this.tr > 1.1) { if (this.calcula()) this.coloca(); return this.L; } }
    this.flechas(this.R, y); this.ma.scale.setScalar(1 + Math.sin(this.t * 3) * .05); return this.L;
  }
  flechas(P, y) {
    const m = this.ru.m, o = this.ru.o, ca = y.carro, pa = ca ? 4.2 : y.bici ? 3 : 2, ini = ca ? 5.5 : y.bici ? 2.6 : 1.3, es = ca ? 1.05 : .46, S = []; let total = 0;
    for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); S.push(l); total += l; }
    for (let i = 0; i < N; i++) {
      let d = ini + ((i + this.t * (ca ? .9 : 1.1)) % N) * pa; const u = d < total - .9 ? lim((d - ini) / pa) * lim((ini + N * pa - d) / (pa * 4)) : 0;
      if (u < .02) { o.scale.setScalar(.0001); o.updateMatrix(); m.setMatrixAt(i, o.matrix); continue; }
      let k = 0; while (k < S.length - 1 && d > S[k]) d -= S[k++]; const a = P[k], b = P[k + 1], l = S[k] || 1, X = (b.x - a.x) / l, Z = (b.z - a.z) / l, x = a.x + X * d, z = a.z + Z * d;
      o.position.set(x, this.piso(x, z) + .05, z); o.rotation.y = Math.atan2(X, Z); o.scale.set(u * es, 1, u * es * 1.5); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }
}
