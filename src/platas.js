// Monedas de plata escondidas por el pueblo: giran despacio y se recogen al pasar.
import { T, PI, lienzo } from './mundo.js'; import { MONEDA } from './planos.js'; import { MONEDAS, lugaresM } from './dinero.js';
export class Platas {
  constructor(w) {
    const cara = lienzo(128, 128, g => { g.fillStyle = '#dfe3e6'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#8b949b'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke(); g.fillStyle = '#6d767d'; g.font = '64px Titulo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 64, 69); }), l = new T.MeshStandardMaterial({ color: '#c3c9ce', roughness: .35, metalness: .4, emissive: '#5b6166' }), c = new T.MeshStandardMaterial({ map: cara, roughness: .35, emissive: '#ffffff', emissiveMap: cara, emissiveIntensity: .45 }), geo = new T.CylinderGeometry(.17, .17, .03, 32).rotateX(PI / 2); this.g = new T.Group(); w.Z.pueblo.g.add(this.g);
    const br = new T.MeshBasicMaterial({ map: lienzo(64, 64, g => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(230,240,255,.75)'); q.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: T.AdditiveBlending }), pg = new T.PlaneGeometry(1, 1).rotateX(-PI / 2);
    this.L = Array.from({ length: MONEDAS }, (_, i) => { const o = new T.Group(), m = new T.Mesh(geo, [l, c, c]), s = new T.Mesh(pg, br); s.position.y = .03; o.add(m, s); o.m = m; o.visible = false; this.g.add(o); return o; }); this.w = w; this.t = 0; this.d = 0; this.pide = {};
  }
  /** Regresa la acción de recoger cuando la persona pasa junto a una */
  tic(dt, j, x, z, puede) {
    this.t += dt; const h = j?.dx?.d || 0; /* cambian de lugar cada día del pueblo */ if (h !== this.d) { this.d = h; this.pide = {}; lugaresM(h, MONEDA.length).forEach((k, i) => { const [a, b] = MONEDA[k], o = this.L[i]; o.position.set(a, this.w.zona === 'pueblo' ? this.w.piso(a, b) : 0, b); o.k = 0; }); }
    const m = j?.dx?.m || 0; let r = null; this.L.forEach((o, i) => { const ya = m >> i & 1; o.visible = !ya && !!j; if (!o.visible) return; if (!o.k && this.w.zona === 'pueblo') { o.k = 1; o.position.y = this.w.piso(o.position.x, o.position.z); } o.m.position.y = .72 + Math.sin(this.t * 1.8 + i) * .05; o.m.rotation.y = this.t * 1.7 + i; if (puede && !r && Math.hypot(o.position.x - x, o.position.z - z) < .95 && !(this.pide[i] > this.t)) { this.pide[i] = this.t + 2; r = { a: 'moneda', i, d: h }; } }); return r;
  }
}
