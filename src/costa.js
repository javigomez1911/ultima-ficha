// La Costera: circuito junto al mar, la agencia Motores del Puerto y el puesto La Curva. Se baja sola, ya que uno está en el pueblo.
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'; import { T, V, PI, lim, lienzo, LIG } from './mundo.js'; import { cuelga, LETREROSC, pon } from './letreros.js'; import { PISTA, COSTA } from './planos.js'; import { vocho } from './coches.js'; import { crono, TINTAS, AUTOS, tinta, rin } from './garaje.js'; import { MENU, PLATOS } from './comida.js';
/** Luz blanca de sala de exhibición, para que el cromo se vea plateado */
const luzSala = w => { if (!w.envSala) { const p = new T.PMREMGenerator(w.r), e = new RoomEnvironment(); w.envSala = p.fromScene(e, .04).texture; e.dispose(); p.dispose(); } return w.envSala; };
/** Un carro de los que se manejan, con el brillo del lugar donde está */
export async function carro(w, k, n, sala, pl) { const c = await vocho(TINTAS[tinta(n)][1], k, { rin: rin(n), pl }); c.ms = new Set(); c.g.traverse(o => { if (o.material) c.ms.add(o.material); o.castShadow = o.receiveShadow = false; }); for (const m of c.ms) { m.envMap = sala ? luzSala(w) : w.Z.pueblo.env; m.envMapIntensity = sala ? .62 : .2; } await w.compila(c.g); c.suelta = () => { c.g.removeFromParent(); c.g.traverse(o => o.geometry?.dispose()); for (const m of c.ms) { if (m.map?.isCanvasTexture) m.map.dispose(); m.dispose(); } }; return c; }
export class Costera {
  constructor(w) { this.w = w; this.lista = false; this.vis = []; }
  async carga() {
    if (this.va) return this.va; return this.va = (async () => {
      const w = this.w, z = await w.suma('costa'), P = w.Z.pueblo; this.z = w.costa_ = z; cuelga(z.g, LETREROSC); const c = (t, a, b, x, y, zz, g, k = .85) => { const m = w.cartel('pueblo', t, a, b, x, y, zz, g, k, false); m.castShadow = false; return m; };
      // el arco de salida
      const [mx, mz] = PISTA.p[PISTA.meta], arco = lienzo(2048, 215, g => { g.fillStyle = '#8e1f2e'; g.fillRect(0, 0, 2048, 215); for (const x of [0, 1856]) for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) { g.fillStyle = '#f1ece0'; g.fillRect(x + i * 24, j * 24, 24, 24); } pon(g, 'LA COSTERA', 1024, 116, 168, 'Racing Sans One', '#fff3d6', { an: 1500 }); }); for (const s of [1, -1]) c(arco, 13.8, 1.45, mx, 6.275, mz + s * .315, s > 0 ? 0 : PI, .8);
      // tablero de tiempos, por las dos caras
      this.tab = lienzo(1024, 530, () => { }); const [tx, tz] = COSTA.tablero; c(this.tab, 5.7, 2.95, tx + .115, 3.7, tz, PI / 2, .9); c(this.tab, 5.7, 2.95, tx - .175, 3.7, tz, -PI / 2, .9); this.tiempos([]);
      const me = lienzo(1536, 290, g => { g.fillStyle = '#1d2b26'; g.fillRect(0, 0, 1536, 290); g.textBaseline = 'middle'; MENU.curva.l.slice(0, 6).forEach((p, i) => { const x = i % 2 ? 800 : 50, y = 58 + (i >> 1) * 88; g.font = '700 50px Letra'; g.fillStyle = '#f7ecd2'; g.textAlign = 'left'; g.fillText(p[1], x, y); g.fillStyle = '#ffd35c'; g.textAlign = 'right'; g.fillText('$' + p[2], x + 680, y); }); }); c(me, 5.7, 1.05, 85, 2.45, 12.505, PI, .8);
      const D = P.D.col, i = D.indexOf(w.tranca); if (i >= 0) D.splice(i, 1); this.lista = true; if (w.casa) w.despeja();
    })().catch(e => { this.va = null; console.warn('sin La Costera', e); throw e; });
  }
  /** l: [[nombre, ms]] ya en orden */
  tiempos(l) { const k = l.join(); if (!this.tab || k === this.kt) return; this.kt = k; this.tab?.pinta((g, W, H) => { g.fillStyle = '#15211c'; g.fillRect(0, 0, W, H); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#f4d68e'; g.font = '62px "Racing Sans One"'; g.fillText('Mejores vueltas', W / 2, 56); g.fillStyle = '#c79a4b'; g.fillRect(40, 98, W - 80, 4); if (!l.length) { g.fillStyle = '#dfe7df'; g.font = '700 44px Letra'; g.fillText('Nadie ha dado la vuelta todavía', W / 2, 290); return; } l.slice(0, 6).forEach(([n, v], i) => { const y = 146 + i * 67; g.font = '750 46px Letra'; g.textAlign = 'left'; g.fillStyle = i ? '#dfe7df' : '#ffd35c'; g.fillText(`${i + 1}. ${n}`, 48, y); g.textAlign = 'right'; g.fillText(crono(v), W - 48, y); }); }); }
  /** Los carros en exhibición sólo existen cuando alguien se acerca */
  async exhibe(ce) {
    if (!this.lista || ce === this.ce) return; this.ce = ce; if (!ce) { for (const c of this.vis) c.suelta(); this.vis = []; return; }
    const L = COSTA.agencia, l = [['super', 6, ...L.gira.slice(0, 2), .6, .305], ...(LIG.poco ? [] : [['lujo', 2 + 16, ...L.lados[0], .16], ['suv', 1 + 16, ...L.lados[1], .16]])]; for (const [k, n, x, z, g, y] of l) { let c; try { c = await carro(this.w, k, n, true); } catch { continue; } if (this.ce !== ce || !ce) { c.suelta(); return; } c.g.position.set(x, y, z); c.g.rotation.y = g - PI / 2; c.giro = k === 'super'; c.g.visible = !(c.giro && this.ocupada); this.vis.push(c); this.w.Z.pueblo.g.add(c.g); }
  }
  /** La tornamesa la usa la agencia para enseñar el carro que escogiste */
  presta(x) { this.ocupada = x; for (const c of this.vis) if (c.giro) c.g.visible = !x; }
  tic(dt, x, z) { if (!this.lista) return; const [a, b] = COSTA.agencia.gira, d = Math.hypot(x - a, z - b); if (d < 34) this.exhibe(true).catch(() => { }); else if (d > 46) this.exhibe(false); for (const c of this.vis) if (c.giro) c.g.rotation.y += dt * .22; }
}
