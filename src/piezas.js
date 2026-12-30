// Piezas que comparten los trabajos: materiales, cajas, señales en el piso y el turno con reloj, propinas y combo.
import { T, V, PI, lim, mat, lienzo, LIG } from './mundo.js';
export const R = Math.random, est = (c, r = .6, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o }), malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const torno = p => p.map(q => new T.Vector2(...q)), barra = (v, c = '') => `<div class="bar ${c || (v < .25 ? 'x' : v < .55 ? 'm' : '')}"><u style="width:${(lim(v) * 100).toFixed(0)}%"></u></div>`;
let gc = null, tca = null; export const caja3d = (num, calle, k = 0) => { gc ||= new T.BoxGeometry(1, 1, 1); const c = mat('carton', { roughness: .85 }); const et = new T.MeshStandardMaterial({ roughness: .7, map: lienzo(256, 192, g => { g.fillStyle = '#b98f5e'; g.fillRect(0, 0, 256, 192); g.fillStyle = '#f7f3e8'; g.fillRect(28, 24, 200, 144); g.fillStyle = '#7a1626'; g.fillRect(28, 24, 200, 24); g.fillStyle = '#fff'; g.font = '700 17px Letra'; g.textAlign = 'center'; g.fillText('PAQUETERÍA RÁPIDO', 128, 42); g.fillStyle = '#1b1a18'; g.font = '800 58px Letra'; g.fillText(num, 128, 110); g.font = '700 20px Letra'; g.fillText(calle, 128, 144); }) }); c.color.set('#ffffff'); c.map = tca ||= lienzo(256, 256, g => { g.fillStyle = '#b08856'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${R() < .5 ? '80,52,24' : '225,185,130'},${R() * .13})`; g.fillRect(R() * 256, R() * 256, 4 + R() * 26, 1); } g.fillStyle = 'rgba(214,184,132,.75)'; g.fillRect(0, 108, 256, 40); }); const o = new T.Mesh(gc, [c, c, c, c, et, et]); o.castShadow = o.receiveShadow = true; o.scale.set(.44 - k * .05, .25 - k * .02, .34 - k * .04); return o; };
/** Flecha que señala hacia dónde ir, flotando sobre el piso */
export function flecha() { const s = new T.Shape(); s.moveTo(0, .55); s.lineTo(.36, .05); s.lineTo(.14, .05); s.lineTo(.14, -.45); s.lineTo(-.14, -.45); s.lineTo(-.14, .05); s.lineTo(-.36, .05); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 2 }); g.rotateX(PI / 2); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(2.1, 1.5, .35) })); return m; }
/** Marca de luz en el piso */
export function marca(r = 1.6) { const g = new T.Group(), a = new T.Mesh(new T.RingGeometry(r * .88, r, 60).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: new T.Color(2.2, 1.6, .4), transparent: true, opacity: .85, depthWrite: false })), c = new T.Mesh(new T.CylinderGeometry(r * .94, r * .94, 2.4, 60, 1, true), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, map: lienzo(8, 128, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,190,70,0)'); q.addColorStop(1, 'rgba(255,190,70,.42)'); x.fillStyle = q; x.fillRect(0, 0, w, h); }) })); a.position.y = .06; c.position.y = 1.25; g.add(a, c); return g; }
/** Quién llega de cliente. En celular se repiten unos cuantos para no llenar la memoria */
export const quien = (no = []) => { const l = (LIG.si ? [4, 2, 6, 10, 15, 12] : [...Array(20).keys()]).filter(x => !no.includes(x)); return l[R() * l.length | 0]; }, ROPA = ['#a8412f', '#33618c', '#4b7a4a', '#c08c35', '#6d4a86', '#cfc8b8'];
/** Suelta lo que un trabajo dibujó */
export const tira3 = g => { g.removeFromParent(); g.traverse(o => { o.geometry?.dispose(); }); };
/** Un reto por turno, distinto cada vez. k: qué se cuenta; n: cuánto; combo mide aciertos seguidos */
export const RETOS = { tacos: [['Entrega 6 órdenes', 'orden', 6], ['Encadena 5 aciertos', 'combo', 5]], autos: [['Deja 2 coches como nuevos', 'coche', 2], ['Encadena 8 aciertos', 'combo', 8]], cajas: [['Llena 3 camionetas', 'llena', 3], ['Manda 3 exprés a tiempo', 'oro', 3], ['Encadena 10 cajas', 'combo', 10]], taxi: [['Lleva a 3 pasajeros', 'viaje', 3], ['Pasa rozando 3 veces', 'roce', 3], ['2 viajes con propina alta', 'feliz', 2]], luz: [['Arregla 10 a la primera', 'rapido', 10], ['Encadena 12 aciertos', 'combo', 12], ['Levanta un apagón general', 'apagon', 1]], pits: [['12 birlos al punto', 'punto', 12], ['3 salidas perfectas', 'salida', 3], ['Encadena 10 aciertos', 'combo', 10]], nieve: [['Suelta 9 perfectas', 'perfecta', 9], ['Termina 5 torres', 'torre', 5], ['3 torres con chispas', 'chispas', 3]], pesca: [['Saca 4 peces', 'pez', 4], ['Encadena 3 peces', 'combo', 3]] }, PREMIO = 20;
/** Un turno contra reloj. Las propinas que se ven son las que se pagan. Siempre termina, aunque nadie toque nada. */
import { propinas } from './negocios.js';
export class Turno {
  turno(h, niv, dur, meta) { this.h = h; this.niv = niv; this.dur = dur; this.meta_ = meta; this.t = 0; this.pts = 0; this.combo = 0; this.mejor = 0; this.le = []; this.nl = 0; this.hz = {}; const l = RETOS[h.tr]; this.reto = l && l[R() * l.length | 0]; }
  /** Anota algo que cuenta para el reto */
  hizo(k, n = 1) { this.hz[k] = (this.hz[k] || 0) + n; this.vereto(); }
  get va_reto() { return this.reto ? Math.min(this.reto[2], this.reto[1] === 'combo' ? this.mejor : this.hz[this.reto[1]] || 0) : 0; }
  vereto() { if (this.reto && !this.logro && !this.fin_ && this.va_reto >= this.reto[2]) { this.logro = true; this.suma(PREMIO); this.h.son('fanfarria', .6); this.h.aviso?.('Reto cumplido: una estrella más'); } }
  /** De cero a tres estrellas: dos por propinas y una por el reto */
  get estrellas() { const q = this.pts / this.meta_; return (q >= .4) + (q >= .85) + !!this.logro; }
  get mult() { return Math.min(3, 1 + Math.floor(this.combo / 3) * .5); }
  /** Un acierto: suma propina, sube el combo y lo escribe ahí mismo */
  /** Lo que lleva en propinas, y lo que dejaría un acierto de n puntos. Los puntos califican el turno; las propinas son una parte chica */
  get prop_() { return propinas(this.pts); }
  deja(n) { return propinas(this.pts + n) - this.prop_; }
  /** Suma puntos y regresa las propinas que dejaron */
  suma(n) { const v = this.deja(n); this.pts += n; return v; }
  /** Un letrero con lo que de verdad se ganó: si no cayó ni un peso, sólo el aplauso */
  premia(x, n, p, c = 'si') { const v = this.suma(n); this.di(v ? `${x ? x + ' ' : ''}+$${v}` : x || 'Bien', p, c); }
  gana(v, p, x = '') { const m0 = this.mult; this.combo++; this.mejor = Math.max(this.mejor, this.combo); this.vereto(); this.premia(x, Math.round(v * this.mult), p); if (this.mult > m0) this.h.son('top', .8); }
  falla(p, x) { this.combo = 0; this.h.son('no'); if (x) this.di(x, p, 'no'); }
  di(x, p, c = '') { const u = this.le.find(l => l.x === x && c !== 'si'); if (u) { u.t = 1.25; u.p.copy(p); return; } /* un aviso repetido no se encima */ this.le.push({ x, p: p.clone(), c, t: 1.25, k: this.nl++ }); if (this.le.length > 6) this.le.shift(); }
  letras() { return this.le.map(l => ['f' + l.k, l.p.x, l.p.y + (1.25 - l.t) * .22, l.p.z, l.x, 'flota ' + l.c]); }
  /** Avanza el reloj. Regresa falso cuando ya se acabó */
  corre(dt, espera) { this.t += dt; for (const l of this.le) l.t -= dt; this.le = this.le.filter(l => l.t > 0); const q = this.dur - this.t; if (!this.fin_ && q < 6 && q > 0 && Math.floor(q) !== this.uq) { this.uq = Math.floor(q); this.h.son('tic', .7); } if (q <= 0 && !espera) this.termina(); return !this.fin_; }
  termina() { if (this.fin_) return; this.fin_ = true; this.h.son('gana'); this.h.fin(lim(this.pts / this.meta_), this.prop_); }
  get queda() { return Math.max(0, this.dur - this.t); }
  tira(n = '') { const s = Math.ceil(this.queda); return `<div class="tj${s < 11 ? ' pri' : ''}"><b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b><span>${n || 'Propinas'}<b>$${this.prop_}</b></span><em class="${this.mult > 1 ? 'si' : ''}">x${this.mult}</em></div>${this.reto ? `<div class="reto${this.logro ? ' ya' : ''}"><span>${this.reto[0]}</span><b>${this.logro ? 'Listo' : `${this.va_reto} de ${this.reto[2]}`}</b></div>` : ''}`; }
}
