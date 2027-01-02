// Los carteles de la barata en los cristales de La Percha: sólo se ven mientras dura.
import { T, lienzo } from './mundo.js';
export class Cartel {
  /** cor: las cortinas; de ahí sale dónde está cada cristal */
  constructor(w, cor) {
    this.d = 20; const t = this.t = lienzo(768, 480, this.p = (c, a, b) => { c.fillStyle = '#b3261e'; c.fillRect(0, 0, a, b); c.strokeStyle = '#fff1d3'; c.lineWidth = 9; c.strokeRect(20, 20, a - 40, b - 40); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff1d3'; c.font = '104px Titulo'; c.fillText('Barata', a / 2, 108); c.fillStyle = '#ffd774'; c.font = '900 196px Letra'; c.fillText(`${this.d} %`, a / 2, 262); c.fillStyle = '#fff1d3'; c.font = '750 50px Letra'; c.fillText('menos en toda la ropa', a / 2, 404); });
    this.l = cor.q.filter(c => c.lo === 'ropa').map(c => { const gr = c.an > 3, m = new T.Mesh(new T.PlaneGeometry(gr ? 1.9 : 1.02, gr ? 1.19 : .64), new T.MeshBasicMaterial({ map: t, color: '#e8e2d8' })); m.rotation.y = c.g; m.position.set((c.a[0] + c.b[0]) / 2 - c.n[0] * .012, gr ? 1.72 : 1.62, (c.a[1] + c.b[1]) / 2 - c.n[1] * .012); m.visible = false; w.Z.pueblo.g.add(m); return m; });
  }
  /** d: cuánto de descuento, o 0 */
  pon(d) { const si = d > 0; if (si && d !== this.d) { this.d = d; const c = this.t.image; this.p(c.getContext('2d'), c.width, c.height); this.t.needsUpdate = true; } if (si !== this.si) { this.si = si; for (const m of this.l) m.visible = si; } }
}
