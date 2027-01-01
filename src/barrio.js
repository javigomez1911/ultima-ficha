// El barrio Los Pinos, al poniente: gasolinera, pizzería, obra, hotel, torre de departamentos, residencia, parque y catorce casas. Se baja solo, ya que uno está en el pueblo.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { T, PI, lienzo } from './mundo.js'; import { cuelga, LETREROSB, pon } from './letreros.js'; import { BARRIO } from './planos.js'; import { TIPOS } from './gas.js';
export class Barrio {
  constructor(w) { this.w = w; this.lista = false; }
  async carga() {
    if (this.va) return this.va; return this.va = (async () => {
      const w = this.w, z = this.z = await w.suma('barrio'), P = w.Z.pueblo, c = (t, a, b, x, y, zz, g, k = .85) => { const m = w.cartel('pueblo', t, a, b, x, y, zz, g, k, false); m.castShadow = false; return m; }; cuelga(z.g, LETREROSB);
      // los números de las casas, todos en una sola pieza
      { const L = z.D.numeros, F = Math.ceil(L.length / 4), t = lienzo(512, F * 64, q => L.forEach(([, , , , n], i) => { q.save(); q.translate(i % 4 * 128, (i >> 2) * 64); q.fillStyle = '#f5efdf'; q.fillRect(0, 0, 128, 64); q.strokeStyle = '#1f4a33'; q.lineWidth = 6; q.strokeRect(5, 5, 118, 54); q.fillStyle = '#1f4a33'; q.font = '700 40px Letra'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(n, 64, 34); q.restore(); })), G = L.map(([x, y, zz, g], i) => { const e = new T.PlaneGeometry(.46, .23), U = e.attributes.uv; for (let q = 0; q < 4; q++) U.setXY(q, (i % 4 + U.getX(q)) / 4, 1 - ((i >> 2) + 1 - U.getY(q)) / F); return e.translate(0, 0, .03).rotateY(g).translate(x, y - .02, zz); }), m = c(t, 1, 1, 0, 0, 0, 0, .95); m.geometry.dispose(); m.geometry = mergeGeometries(G); }
      // placas de las calles
      const av = BARRIO.av; for (const [t, x, zz, g] of [['Avenida Los Pinos', av - 6.2, 6, PI], ['Avenida Los Pinos', av + 6.2, 6, 0], ['Avenida del Puerto', av - 6.2, 6, PI / 2], ['Avenida del Puerto', av + 6.2, 6, -PI / 2]]) c(w.rotulo(t, { f: 'Letra', tam: 78, h: 150, c: '#ffffff', s: '#0d4a3a', fondo: '#0d4a3a' }), 1.3, .19, x, 2.75, zz, g, .8).translateZ(.09);
      // los precios de la gasolinera, por las dos caras del tótem
      const pr = lienzo(512, 800, (g, W, H) => { g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H); g.textBaseline = 'middle'; Object.values(TIPOS).forEach(([n, q, v], i) => { const y = 30 + i * 255; g.fillStyle = q; g.beginPath(); g.roundRect(28, y, W - 56, 230, 18); g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.font = '750 50px Letra'; g.fillText(n, 56, y + 50); g.textAlign = 'right'; g.font = '800 128px Letra'; g.fillText('$' + v, W - 52, y + 146); }); }); for (const s of [-1, 1]) c(pr, 1.84, 3.0, -64.3 + s * .19, 3.9, 6.4, s * PI / 2, .9);
      const ca = lienzo(1024, 200, (g, W, H) => { g.clearRect(0, 0, W, H); pon(g, 'LA BOMBA', W / 2, H / 2 + 6, 150, 'Titan One', '#fff6e2', { an: W - 60 }); }), ti = lienzo(1024, 200, (g, W, H) => { g.clearRect(0, 0, W, H); pon(g, 'TIENDA', W / 2, H / 2 + 6, 150, 'Titan One', '#fff6e2', { esp: .2 }); }); for (const [t, a, b, x, y, zz, g] of [[ca, 1.9, .37, -64.08, 5.9, 6.4, PI / 2], [ca, 1.9, .37, -64.52, 5.9, 6.4, -PI / 2], [ti, 3.6, .7, -77, 3.45, 20.72, PI]]) { const m = c(t, a, b, x, y, zz, g, .95); m.material.transparent = true; }
      const D = P.D.col, i = D.indexOf(w.trancaP); if (i >= 0) D.splice(i, 1); this.lista = true; w.alBarrio?.(); if (w.casa) w.despeja();
    })().catch(e => { this.va = null; console.warn('sin el barrio', e); throw e; });
  }
}
