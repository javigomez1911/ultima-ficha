// Dogos del Puerto: lo que se mueve del puesto. El carro, el toldo y lo que hay encima vienen horneados con el pueblo.
import { con } from './marca.js'; import { T, V, PI, lienzo, LIG } from './mundo.js'; import { MENU } from './comida.js'; import { Humo } from './pits.js';
const X = -9.5, Z = -7.55, R = Math.random;
export class Dogos {
  constructor(w) {
    this.w = w; const G = w.Z.pueblo.g, L = MENU.dogos.l.slice(0, 3); this.t = 0;
    // al frente del carro, tres platillos con foto y precio
    const te = lienzo(1536, 352, (g, A, B) => this.pinta(g, A, B, [])), m = this.m = new T.Mesh(new T.PlaneGeometry(2.18, .5), new T.MeshBasicMaterial({ map: te, color: new T.Color(.86, .84, .8) })); m.position.set(X, .735, Z + .409); G.add(m);
    Promise.all(L.map(([id]) => new Promise(s => { const i = new Image(); i.onload = () => s(i); i.onerror = () => s(null); i.src = con(`menu/${id}.webp`); }))).then(F => te.pinta((g, A, B) => this.pinta(g, A, B, F)));
    this.hu = new Humo(G, LIG.si ? 8 : 16);
  }
  pinta(g, A, B, F) {
    g.fillStyle = '#f6ead0'; g.fillRect(0, 0, A, B); g.strokeStyle = '#b3261c'; g.lineWidth = 14; g.strokeRect(12, 12, A - 24, B - 24); const n = 3, a = (A - 60) / n; g.textBaseline = 'alphabetic';
    MENU.dogos.l.slice(0, n).forEach(([, nom, v], i) => { const x = 30 + i * a, l = 246; g.save(); g.beginPath(); g.roundRect(x + 22, 53, l, l, 22); g.clip(); g.fillStyle = '#5a2c18'; g.fillRect(x + 22, 53, l, l); if (F[i]) g.drawImage(F[i], x + 22, 53, l, l); g.restore(); g.textAlign = 'left'; g.fillStyle = '#1d0805'; const P = nom.split(' '), M = [P[0], ...(P.length > 2 ? [P.slice(1, 3).join(' '), P.slice(3).join(' ')] : [P[1]])].filter(Boolean); let q = 50; g.font = `800 ${q}px Letra`; const an = a - l - 56; while (Math.max(...M.map(t => g.measureText(t).width)) > an) g.font = `800 ${q -= 2}px Letra`; M.forEach((t, k) => g.fillText(t, x + l + 42, 100 + k * 50)); g.fillStyle = '#b3261c'; g.font = '78px Cifras'; g.fillText('$' + v, x + l + 42, 288); });
  }
  /** El humo de la plancha, sólo de cerca */
  tic(dt, c) { this.hu.tic(dt); const d = Math.hypot(c.x - X, c.z - Z); if (d > 22 || (this.t -= dt) > 0) return; this.t = LIG.si ? .55 : .28; this.hu.echa(V(X - .7 + (R() - .5) * .5, 1.17, Z - .05 + (R() - .5) * .3), V((R() - .5) * .08, .34, .04), 1.9, .3, '#e9e4da', .2); }
}
