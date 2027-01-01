// El edificio del Banco Mirador: se baja aparte, abre sus puertas de vidrio cuando alguien llega y nunca cierra.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { T, PI, lim, lienzo } from './mundo.js'; import { pon } from './letreros.js'; import { BANCO } from './planos.js'; import { NIVEL, SERIO } from './banco.js';
const nu = x => x.toLocaleString('es-MX'), LAT = new T.Color(.5, .36, .16);
export class Sede {
  constructor(w) { this.w = w; this.lista = false; this.a = 0; }
  async carga() {
    if (this.va) return this.va; return this.va = (async () => {
      const w = this.w, z = this.z = await w.suma('banco'), D = z.D, c = (t, a, b, x, y, zz, g, k = .85) => { const m = w.cartel('pueblo', t, a, b, x, y, zz, g, k, false); m.castShadow = false; m.removeFromParent(); z.g.add(m); return m; };
      // letras de bronce en el friso y el sello del medallón
      c(lienzo(2048, 190, (g, W, H) => { g.clearRect(0, 0, W, H); pon(g, 'BANCO MIRADOR', W / 2, H * .54, 158, 'Yeseva One', '#5b3d16', { an: W - 60, esp: .16, som: '#fff3d655' }); }), 7.6, .705, D.letrero[0], D.letrero[1], D.letrero[2] - .012, PI, 1);
      c(lienzo(256, 256, (g, W) => { g.clearRect(0, 0, W, W); pon(g, 'BM', W / 2, W / 2 + 6, 132, 'Yeseva One', '#5b3d16', { esp: .02 }); }), .8, .8, D.sello[0], D.sello[1], D.sello[2] - .02, PI, 1);
      // adentro: qué es cada lado, y las condiciones a la vista de todos
      const pl = t => lienzo(1024, 170, (g, W, H) => { g.fillStyle = '#173d30'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c9a35a'; g.lineWidth = 6; g.strokeRect(12, 12, W - 24, H - 24); pon(g, t, W / 2, H * .54, 96, 'Yeseva One', '#f4dfae', { esp: .08, an: W - 90 }); });
      c(pl('CAJAS'), 2.5, .415, 65.955, 3.85, BANCO.caja[1], PI / 2, .8); c(pl('CRÉDITOS'), 2.5, .415, 76.38, 3.95, BANCO.cred[1], -PI / 2, .8);
      c(lienzo(1100, 640, (g, W, H) => {
        g.fillStyle = '#12271f'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c9a35a'; g.lineWidth = 8; g.strokeRect(8, 8, W - 16, H - 16); g.textBaseline = 'middle'; const X = [56, 640, W - 56];
        g.font = '650 38px Letra'; g.fillStyle = '#d9b978'; ['Historial', 'Para subir, pide', 'Interés al día'].forEach((t, i) => { g.textAlign = i ? 'right' : 'left'; g.fillText(t, X[i], 62); }); g.fillStyle = '#c9a35a'; g.fillRect(50, 98, W - 100, 3);
        NIVEL.forEach((n, i) => { const y = 146 + i * 82; g.font = '750 50px Letra'; g.fillStyle = '#f4efe0'; g.textAlign = 'left'; g.fillText(n.n, X[0], y); g.textAlign = 'right'; g.fillText(i < NIVEL.length - 1 ? '$' + nu(n.top * SERIO) : 'El más alto', X[1], y); g.fillText(`${+(n.r * 100).toFixed(1)} %`, X[2], y); });
      }), 2.58, 1.5, 76.38, 2.82, BANCO.cred[1], -PI / 2, .8);
      // vidrios de las ventanas
      const vi = this.vi = new T.MeshBasicMaterial({ color: '#bcd6d2', transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide }), vg = D.vanos.map(([a, b, x, y]) => new T.PlaneGeometry(x - a, y - b).translate((a + x) / 2, (b + y) / 2, D.zf + .09)), V = new T.Mesh(mergeGeometries(vg), vi); V.name = 'vidrios'; z.g.add(V);
      // dos hojas corredizas: vidrio, marco y jaladera de latón
      const [x0, y0, x1, y1] = D.puerta, an = (x1 - x0) / 2, al = Math.min(y1 - y0, 2.72), la = new T.MeshBasicMaterial({ color: LAT }), caja = (a, b, d, x, y, zz) => new T.BoxGeometry(a, b, d).translate(x, y, zz), e = .065;
      const fijo = new T.Mesh(mergeGeometries([caja(x1 - x0, .12, .16, (x0 + x1) / 2, y0 + al + .06, 0), caja(x1 - x0, .05, .08, (x0 + x1) / 2, y1 - .03, 0), ...[-1, 0, 1].map(i => caja(.05, y1 - y0 - al - .12, .06, (x0 + x1) / 2 + i * (an - .03), (y1 + y0 + al + .12) / 2, 0))]), la); fijo.position.z = D.zf + .1; z.g.add(fijo);
      const sobre = new T.Mesh(new T.PlaneGeometry(x1 - x0, y1 - y0 - al - .1), vi); sobre.position.set((x0 + x1) / 2, (y1 + y0 + al + .1) / 2, D.zf + .1); z.g.add(sobre);
      this.ho = [-1, 1].map(s => { const h = new T.Group(), ma = new T.Mesh(mergeGeometries([caja(an, e, .05, 0, e / 2, 0), caja(an, .09, .05, 0, al - .045, 0), caja(e, al, .05, -an / 2 + e / 2, al / 2, 0), caja(e, al, .05, an / 2 - e / 2, al / 2, 0), ...[-1, 1].map(q => caja(.035, .8, .035, -s * (an / 2 - .17), 1.08, q * .055)), ...[-1, 1].flatMap(q => [.74, 1.42].map(y => caja(.025, .025, .06, -s * (an / 2 - .17), y, q * .035)))]), la), g = new T.Mesh(new T.PlaneGeometry(an - .1, al - .12), vi); g.position.y = al / 2; h.add(ma, g); h.position.set((x0 + x1) / 2 + s * an / 2, y0, D.zf + .12); z.g.add(h); return { h, s, x: h.position.x, an }; });
      this.P = [(x0 + x1) / 2, D.zf + .1]; this.lista = true; w.alBanco?.(); if (w.casa) w.despeja();
    })().catch(e => { this.va = null; console.warn('sin el banco', e); throw e; });
  }
  /** ¿Está adentro? */
  dentro(x, z) { return this.lista && x > BANCO.x0 && x < BANCO.x1 && z > 11.6 && z < BANCO.z1; }
  /** gente: [x, z] de quienes andan por el pueblo. Regresa true cuando las puertas empiezan a abrirse o a cerrarse */
  tic(dt, gente) {
    if (!this.lista) return false; const ab = gente.some(([x, z]) => Math.abs(x - this.P[0]) < 2.3 && Math.abs(z - this.P[1]) < 4.2), su = ab !== !!this.ab; this.ab = ab; const a = lim(this.a + (ab ? dt : -dt) / .75); if (a === this.a) return su; this.a = a;
    const u = a * a * (3 - 2 * a); for (const h of this.ho) h.h.position.x = h.x + h.s * u * (h.an - .1); return su;
  }
}
