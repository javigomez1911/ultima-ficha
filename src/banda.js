// Paquetería Rápido: la banda no para. Cada caja se avienta con el dedo a la camioneta de su etiqueta.
import { T, V, PI, lim, mez, sua, amort, mat, lienzo } from './mundo.js'; import { PUEBLO } from './planos.js'; import { R, est, malla, tira3, Turno } from './piezas.js';
/** Las tres rutas, de izquierda a derecha como se ven desde el puesto */
export const RUTAS = [{ n: 'Centro', c: '#c8372d', x: -9.9 }, { n: 'Puerto', c: '#1f7fb0', x: -13 }, { n: 'Mirador', c: '#2f9150', x: -16.1 }];
const YB = .845, ZB = 11.55, X0 = -17.4, X1 = -8.6, ZC = 16, CAP = 6, PLANO = 1.02, ESPERAN = 3, HOLGURA = .64;
/** Dibujo de cada ruta: iglesia, ancla y faro. Así nadie depende del color */
function dibujo(g, k, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = .13; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (k === 0) { g.moveTo(-.8, .8); g.lineTo(-.8, .05); g.lineTo(0, -.45); g.lineTo(.8, .05); g.lineTo(.8, .8); g.closePath(); g.fill(); g.fillRect(-.07, -1, .14, .6); g.fillRect(-.24, -.86, .48, .13); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, .45, .2, PI, 0); g.lineTo(.2, .82); g.lineTo(-.2, .82); g.fill(); }
  else if (k === 1) { g.arc(0, -.72, .2, 0, 2 * PI); g.moveTo(0, -.5); g.lineTo(0, .85); g.moveTo(-.42, -.2); g.lineTo(.42, -.2); g.moveTo(-.8, .2); g.quadraticCurveTo(-.7, .85, 0, .85); g.quadraticCurveTo(.7, .85, .8, .2); g.stroke(); }
  else { g.moveTo(-.34, .85); g.lineTo(-.2, -.3); g.lineTo(.2, -.3); g.lineTo(.34, .85); g.closePath(); g.fill(); g.fillRect(-.27, -.62, .54, .26); g.beginPath(); g.moveTo(-.3, -.66); g.lineTo(0, -.98); g.lineTo(.3, -.66); g.fill(); g.beginPath(); for (const q of [-1, 1]) { g.moveTo(q * .42, -.52); g.lineTo(q * .95, -.72); g.moveTo(q * .42, -.42); g.lineTo(q * .95, -.3); } g.stroke(); }
  g.restore();
}
/** Etiquetas y letreros. El dibujo se recorta en su propio lienzo para que los huecos dejen ver el fondo */
const sello = (k, col) => { const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = col; dibujo(g, k, 100, 100, 84); return c; };
let MT = null; function telas() {
  if (MT) return MT; const carton = (f, a = '#b98a55') => lienzo(256, 192, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${R() < .5 ? '80,50,22' : '232,194,140'},${R() * .12})`; g.fillRect(R() * w, R() * h, 4 + R() * 24, 1); } g.fillStyle = 'rgba(222,194,144,.62)'; g.fillRect(0, h / 2 - 15, w, 30); f?.(g, w, h); }), m = t => new T.MeshStandardMaterial({ map: t, roughness: .82 });
  const eti = k => (g, w, h) => { g.fillStyle = '#fbf8ef'; g.fillRect(22, 16, w - 44, h - 32); g.fillStyle = RUTAS[k].c; g.fillRect(22, 16, w - 44, 112); g.drawImage(sello(k, '#fff'), w / 2 - 54, 19, 108, 108); g.fillStyle = '#17140f'; g.font = '850 38px Letra'; g.textAlign = 'center'; g.fillText(RUTAS[k].n, w / 2, 165); };
  const vuelta = (g, w, h) => { g.strokeStyle = g.fillStyle = '#3a2712'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h / 2, 46, -.5, 4.1); g.stroke(); g.save(); g.translate(w / 2 + 40, h / 2 - 22); g.rotate(1.15); g.beginPath(); g.moveTo(0, -24); g.lineTo(24, 14); g.lineTo(-24, 14); g.fill(); g.restore(); };
  const fragil = (g, w, h) => { g.fillStyle = '#d2342a'; g.fillRect(0, h - 44, w, 44); g.fillStyle = '#fff'; g.font = '850 31px Letra'; g.textAlign = 'center'; g.fillText('FRÁGIL', w / 2, h - 11); };
  MT = { li: m(carton()), vu: m(carton(vuelta)), eti: [0, 1, 2].map(k => m(carton(eti(k)))), fra: [0, 1, 2].map(k => m(carton((g, w, h) => { g.save(); g.scale(1, .8); eti(k)(g, w, h); g.restore(); fragil(g, w, h); }, '#d9c7a4'))), frl: m(carton(fragil, '#d9c7a4')), oro: new T.MeshStandardMaterial({ color: '#e2a92f', metalness: .55, roughness: .32, emissive: '#6b4300', emissiveIntensity: .5 }) }; const gi = m => { const t = m.map.clone(); t.center.set(.5, .5); t.rotation = PI; t.needsUpdate = true; return new T.MeshStandardMaterial({ map: t, roughness: .82 }); }; MT.etr = MT.eti.map(gi); MT.frr = MT.fra.map(gi); /* de cabeza, para las caras que se ven desde el puesto */ return MT;
}
/** Una gallina: cuerpo, cola, cresta, pico y ojos */
function gallina() {
  const g = new T.Group(), b = est('#f2ede2', .85), ro = est('#cf2f27', .6), am = est('#e8a024', .5), ne = est('#111', .25), es = (r, m, x, y, z, a = 1, c = 1, d = 1) => { const o = malla(new T.SphereGeometry(r, 20, 14), m, x, y, z); o.scale.set(a, c, d); g.add(o); return o; };
  es(.1, b, 0, .1, 0, .95, .95, 1.25); es(.06, b, 0, .2, .09, .85, 1.5, .85); es(.05, b, 0, .275, .1); for (const s of [-1, 1]) { es(.07, b, s * .078, .11, -.01, .35, .7, 1.1); es(.0085, ne, s * .042, .288, .125); } for (const [a, z] of [[-.5, -.13], [0, -.145], [.5, -.13]]) { const c = malla(new T.ConeGeometry(.035, .17, 10), b, Math.sin(a) * .04, .2, z); c.rotation.x = -.75; c.rotation.z = -a * .5; g.add(c); }
  for (let i = 0; i < 3; i++) es(.018, ro, 0, .325 - i * .006, .125 - i * .024, .6, 1.2, .9); es(.013, ro, 0, .245, .15, .7, 1.4, .6); const p = malla(new T.ConeGeometry(.015, .045, 10), am, 0, .273, .158); p.rotation.x = PI / 2; g.add(p); return g;
}
const TIPOS = { nor: 0, fra: 1, oro: 1, gal: 1, chu: 1 };
export class Cajas extends Turno {
  static RUTAS = RUTAS;
  constructor(w, i, h, niv = 0) {
    super(); this.turno(h, niv, 80, 118); this.w = w; this.i = i; const g = this.g = new T.Group(); w.Z.pueblo.g.add(g); this.M = telas(); this.gc = new T.BoxGeometry(1, 1, 1); this.B = []; this.vel = .8; this.sig = .3; this.ag = new Map(); this.pun = null; this.foco = -1; this.te = 0; this.nb = 0; this.man = 0; this.ro = V();
    // la banda que sí se mueve
    const tb = lienzo(512, 64, (c, W, H) => { c.fillStyle = '#26272a'; c.fillRect(0, 0, W, H); for (let q = 0; q < 900; q++) { c.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '120,122,128'},${R() * .16})`; c.fillRect(R() * W, R() * H, 3, 1); } c.fillStyle = '#34363a'; for (let q = 0; q < 8; q++) c.fillRect(q * 64, 0, 5, H); }); tb.wrapS = tb.wrapT = T.RepeatWrapping; tb.repeat.set(6, 1); this.tb = tb; const be = malla(new T.PlaneGeometry(9.3, .8).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: tb, roughness: .7 }), -13, YB, ZB); be.castShadow = false; g.add(be);
    // camionetas: letrero, cortina y lugar para seis cajas
    this.C = RUTAS.map((r, k) => { const c = new T.Group(); c.position.set(r.x, 0, 0); g.add(c); const le = new T.Mesh(new T.PlaneGeometry(2.3, .56), new T.MeshStandardMaterial({ roughness: .6, map: lienzo(768, 187, (q, W, H) => { q.fillStyle = r.c; q.fillRect(0, 0, W, H); q.strokeStyle = '#ffffffcc'; q.lineWidth = 7; q.strokeRect(13, 13, W - 26, H - 26); q.drawImage(sello(k, '#fff'), 40, 24, 140, 140); q.fillStyle = '#fff'; q.font = '850 104px Letra'; q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText(r.n, 208, H / 2 + 6); }) })); le.position.set(0, 2.98, 15.585); le.rotation.y = PI; c.add(le);
      const co = malla(new T.BoxGeometry(2.24, 2.2, .04), new T.MeshStandardMaterial({ roughness: .45, metalness: .25, map: lienzo(256, 256, (q, W, H) => { q.fillStyle = r.c; q.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 21) { q.fillStyle = 'rgba(0,0,0,.24)'; q.fillRect(0, y, W, 4); q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(0, y + 4, W, 3); } }) }), 0, 3.6, 15.93); co.visible = false; c.add(co); return { g: c, co, l: [], s: Array(CAP).fill(null), es: Array(ESPERAN).fill(null), ma: 0, ce: 0 }; });
    // aro para saber cuál va, sólo con teclado
    this.aro = new T.Mesh(new T.RingGeometry(.3, .345, 48).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: new T.Color(2, 1.5, .4), transparent: true, opacity: .9, depthWrite: false })); this.aro.visible = false; g.add(this.aro);
    const l = w.LT; l.intensity = 26; l.distance = 11; l.angle = .95; l.position.set(-13, 3.2, 9.7); l.target.position.set(-13, .9, 12.4); l.target.updateMatrixWorld();
  }
  mueve(r, id = 0) { this.pun = r; this.lleva(r, id); return null; }
  /** Dónde cae el dedo a la altura de la banda */
  enPlano(r) { const a = r.ray || r, k = (PLANO - a.origin.y) / a.direction.y; return k > 0 && k < 30 ? a.at(k, V()) : null; }
  /** Cada dedo lleva su propia caja: con dos manos se pueden aventar dos a la vez */
  baja(r, _, id = 0) {
    if (this.fin_ || !r) return; if (this.ag.has(id)) this.sube(id); const p = this.enPlano(r); if (!p) return; this.foco = -1; let b = null, m = .62; for (const q of this.B) { if (q.et !== 'banda') continue; const d = Math.hypot(q.p.x - p.x, (q.p.z - p.z) * .8); if (d < m) { m = d; b = q; } } if (!b) return;
    if (b.ti === 'gal' && b.br > 0) { this.calma(b); return; } if (b.ti === 'chu' && !b.ok) { this.voltea(b); return; } this.ag.set(id, b); b.et = 'mano'; b.des = V(b.p.x - p.x, 0, b.p.z - p.z).multiplyScalar(.5); b.mu = [[this.t, p.x, p.z]]; b.meta = p.clone(); b.desde = p.clone(); this.h.son('toque', .5);
  }
  lleva(r, id) { const b = this.ag.get(id); if (!b) return; const p = this.enPlano(r); if (!p) return; p.x = lim(p.x, X0 - .4, X1 + .4); p.z = lim(p.z, 10.9, 16.7); b.meta = p; b.mu.push([this.t, p.x, p.z]); while (b.mu.length > 2 && this.t - b.mu[0][0] > .11) b.mu.shift(); }
  /** Sin dedo (la ventana perdió el foco) se sueltan todas */
  sube(id) {
    if (id === undefined) { for (const k of [...this.ag.keys()]) this.sube(k); return; } const b = this.ag.get(id); if (!b) return; this.ag.delete(id); const a = b.mu[0], z = b.mu.at(-1), dt = Math.max(.016, this.t - a[0]), vx = (z[1] - a[1]) / dt, vz = (z[2] - a[2]) / dt, v = Math.hypot(vx, vz), k = this.cual(b.meta.x), den = b.meta.z > 14.6 && Math.abs(b.meta.x - RUTAS[k].x) < 1.35;
    if (b.ti === 'fra') { if (v > 9 && vz > 3) return this.truena(b); if (den) return this.manda(b, k, .34); return this.vuelve(b); }
    if (vz > 1.7 && (v > 2.2 || b.meta.z - b.desde.z > .5)) return this.manda(b, this.cual(b.meta.x + vx / Math.max(vz, .8) * Math.max(0, ZC - b.meta.z)), .42); if (den) return this.manda(b, k, .3); this.vuelve(b);
  }
  /** La camioneta más cercana a esa x */
  cual(x) { let k = 0; for (let i = 1; i < 3; i++) if (Math.abs(RUTAS[i].x - x) < Math.abs(RUTAS[k].x - x)) k = i; return k; }
  tecla(k, on) {
    if (!on || this.fin_) { if (!on && this.kf) this.kf = null; return; } const b = this.enfoca(); if (!b) return; this.foco = b.id; if (k === ' ' || k === 's' || k === 'e') { if (b.ti === 'gal' && b.br > 0) this.calma(b); else if (b.ti === 'chu' && !b.ok) this.voltea(b); return; }
    const q = { a: 0, w: 1, d: 2, 1: 0, 2: 1, 3: 2 }[k]; if (q === undefined) return; if (b.ti === 'gal' && b.br > 0) return this.di('Atrápala primero', this.alto(b), ''); this.manda(b, q, b.ti === 'fra' ? .8 : .44);
  }
  /** La que está más cerca de caerse de la banda */
  enfoca() { let b = null; for (const q of this.B) if (q.et === 'banda' && q.p.x > X0 + .5 && (!b || q.p.x > b.p.x)) b = q; return b; }
  alto(b) { return V(b.p.x, b.p.y + .42, b.p.z); }
  voltea(b) { b.ok = true; b.gi = 0; this.h.son('voltea'); }
  calma(b) { b.br--; b.sal = 1; this.h.son('gallina', .8); if (!b.br) { b.gl.visible = false; this.premia('Tranquila', 1, this.alto(b)); this.h.son('pone', .6); } }
  /** Vuela a la camioneta k. d: lo que tarda */
  manda(b, k, d) {
    const c = this.C[k], bien = b.r === k, n = bien && !c.ce ? c.s.indexOf(null) : -1, m = bien && n < 0 ? c.es.indexOf(null) : -1; if (bien && n < 0 && m < 0) { this.di('Va saliendo', V(RUTAS[k].x, 2.2, 15.4), ''); return this.vuelve(b); } b.et = 'vuela'; b.k = k; b.A = b.p.clone();
    /* cada caja aparta su propio hueco: si la camioneta se llenó, espera en el piso; si no era de aquí, pega en la puerta */ b.ns = n; b.ne = m; if (n >= 0) c.s[n] = b; if (m >= 0) c.es[m] = b; b.sitio = n >= 0 ? this.sitio(k, n) : m >= 0 ? V(RUTAS[k].x + [0, .66, -.66][m], .06 + .17, 14.93) : V(RUTAS[k].x + (R() - .5) * .5, 1.05, 15.42); b.tv = 0; b.dv = d + Math.max(0, b.A.distanceTo(b.sitio) - 4.4) * .03; b.ry = b.o.rotation.y; b.gx = b.ti === 'fra' ? 0 : (R() < .5 ? -1 : 1) * 2 * PI; this.h.son(b.ti === 'fra' ? 'pone' : 'aventar', .8);
  }
  sitio(k, n) { return V(RUTAS[k].x + [.62, 0, -.62][n % 3], .35 + .17 + (n > 2 ? .345 : 0), 16.72 + (n > 2 ? .03 : 0)); }
  vuelve(b) { b.et = 'regresa'; b.tv = 0; b.A = b.p.clone(); b.xb = lim(b.p.x, X0 + .3, X1 - .9); }
  truena(b) { this.h.son('rompe'); this.falla(this.alto(b), 'Era frágil'); b.et = 'rota'; b.tv = 0; }
  llega(b) {
    const c = this.C[b.k], q = V(RUTAS[b.k].x, 1.75, 15.5); if (b.r !== b.k) { if (!c.ce) c.ma++; this.h.son('golpe', .5); this.falla(q, `Iba a ${RUTAS[b.r].n}`); b.et = 'rebota'; b.tv = 0; b.A = b.p.clone(); return; }
    if (b.ns < 0) { b.et = 'espera'; b.o.position.copy(b.sitio); b.p.copy(b.sitio); b.o.rotation.set(0, (R() - .5) * .2, 0); this.h.son('caja', .6); if (!c.ce && c.s.includes(null)) { c.es[b.ne] = null; return this.manda(b, b.k, .34); } this.di('Espera la que sigue', q, ''); return; }
    b.et = 'puesta'; b.o.position.copy(b.sitio); b.p.copy(b.sitio); b.o.rotation.set(0, (R() - .5) * .14, 0); c.l.push(b); if (b.gal2) b.gal2.visible = false; this.h.son('caja', .9); const pre = b.ti === 'oro' && b.vi > 0 ? 6 : b.ti === 'nor' || b.ti === 'oro' ? 2 : 3; if (b.ti === 'oro' && b.vi > 0) { this.hizo('oro'); this.h.son('campana'); } else this.h.son('bien', .7); this.gana(pre, q, b.ti === 'oro' && b.vi > 0 ? '¡Exprés!' : '');
    if (c.l.length >= CAP) { c.ce = .001; const pe = !c.ma, x = pe ? 8 : 4; this.hizo('llena'); this.premia(pe ? 'Camioneta perfecta' : 'Camioneta llena', x, q.clone().setY(2.35)); this.h.son('claxon', .7); }
  }
  /** Mezcla según lo que va del turno: los primeros 15 segundos sólo hay dos rutas y cajas normales */
  nueva() {
    const t = this.t, dos = t < 15, r = dos ? R() * 2 | 0 : R() * 3 | 0; let ti = 'nor'; if (!dos) { const q = R(), l = [['chu', .15], ['oro', .12], ['fra', t > 22 ? .13 : .06], ['gal', t > 28 && !this.B.some(b => b.ti === 'gal') ? .1 : 0]]; let s = 0; for (const [k, p] of l) if (q < (s += p)) { ti = k; break; } }
    const M = this.M, o = new T.Group(), e = ti === 'fra' ? M.fra[r] : M.eti[r], er = ti === 'fra' ? M.frr[r] : M.etr[r], li = ti === 'fra' ? M.frl : ti === 'oro' ? M.oro : M.li, c = new T.Mesh(this.gc, ti === 'chu' ? [li, li, M.vu, er, er, M.vu] : [li, li, er, li, li, e]); c.castShadow = c.receiveShadow = true; c.scale.set(.56, .33, .42); o.add(c); /* arriba, el dibujo se lee desde el puesto */ if (ti === 'chu') c.rotation.set(0, 0, 0);
    const b = { id: this.nb++, r, ti, o, c, p: V(X0, YB + .165, ZB + (R() - .5) * .12), et: 'banda', ok: ti !== 'chu', gi: 1, br: ti === 'gal' ? 3 : 0, vi: 4.6, sal: 0, y0: (R() - .5) * .2, ru: R() * 9 }; if (ti === 'gal') { b.gl = gallina(); b.gl.position.y = .12; b.gl.rotation.y = PI * .82; o.add(b.gl); }
    if (ti === 'oro') { b.ba = new T.Mesh(new T.PlaneGeometry(.56, .055), new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.7, .3), side: T.DoubleSide })); b.ba.position.set(0, .3, -.1); b.ba.rotation.y = PI; o.add(b.ba); } o.rotation.y = b.y0; o.position.copy(b.p); this.g.add(o); this.B.push(b);
  }
  /** Nunca una encima de otra: la de atrás espera a que haya hueco */
  separa(dt) {
    const x = b => b.et === 'banda' ? b.p.x : b.xb, l = this.B.filter(b => b.et === 'banda' || b.et === 'regresa').sort((a, b) => x(b) - x(a) || a.id - b.id); for (let i = 1; i < l.length; i++) { const s = x(l[i]) - (x(l[i - 1]) - HOLGURA); if (s <= 0) continue; const m = Math.min(s, 3.2 * dt); if (l[i].et === 'banda') l[i].p.x -= m; else l[i].xb -= m; }
  }
  /** ¿Ya hay lugar para otra al principio de la banda? */
  get cabe() { return !this.B.some(b => (b.et === 'banda' ? b.p.x : b.et === 'regresa' ? b.xb : 0) < X0 + HOLGURA && (b.et === 'banda' || b.et === 'regresa')); }
  get pico() { return this.t > 40 && this.t < 56; }
  pr() { return lim(this.t / this.dur); }
  yo() { return { x: this.i ? -16.9 : -9.2, z: 10.1, g: 0 }; }
  /** Encuadre: caben las tres camionetas en cualquier pantalla */
  cam() { const a = this.w.cam.aspect || 1.8; return { p: V(-13, 2.82, 9.05), o: V(-13, 1.09, 14.3), f: lim(2 * Math.atan(1.14 / a) * 180 / PI, 56, 66) }; }
  hud() { const p = this.t > 40 && this.t < 56; return `${this.tira()}${p ? '<div class="arma ya"><span>¡Hora pico!</span></div>' : this.t < 7 ? '<div class="arma"><span>Avienta cada caja a su camioneta</span></div>' : ''}`; }
  letras() { return [...super.letras(), ...RUTAS.map((r, k) => ['cu' + k, r.x, .17, 15.5, this.C[k].ce ? 'Va saliendo' : `${this.C[k].l.length} de ${CAP}`, 'cupo'])]; }
  tic(dt) {
    const act = this.corre(dt, false), p = this.pico; if (p && !this.av) { this.av = 1; this.h.son('sirena', .5); this.di('¡Hora pico!', V(-13, 2.1, 13), 'si'); }
    const vm = act ? (p ? 1.14 : Math.min(1.06, .8 + Math.min(.3, this.t * .004) + Math.min(.12, this.niv * .005) + Math.min(.1, this.combo * .012))) : 0; this.vel += (vm - this.vel) * amort(2.4, dt); this.tb.offset.x -= this.vel * dt / 1.55; this.h.nivel('motor', act ? .016 : 0, 46 + this.vel * 12);
    this.sig -= dt; if (act && this.queda > 4.5 && this.sig <= 0 && this.cabe) { this.nueva(); this.sig = p ? 1 : Math.max(1.12, 1.9 - this.t * .009) * (.88 + R() * .24); }
    this.separa(dt); for (const b of this.B) {
      const o = b.o; b.sal = Math.max(0, b.sal - dt * 4); if (b.gi < 1) { b.gi = Math.min(1, b.gi + dt / .3); }
      if (b.ti === 'chu') b.c.rotation.x = b.ok ? PI * sua(b.gi) : 0; if (b.ti === 'oro') { b.vi = Math.max(0, b.vi - dt); b.ba.scale.x = Math.max(.001, b.vi / 4.6); b.ba.visible = b.vi > 0 && b.et !== 'puesta'; }
      if (b.et === 'banda') { b.p.x += this.vel * dt * (b.br ? 1.12 : 1); b.p.y = YB + .165; b.p.z += (ZB - b.p.z) * amort(3, dt); let y = 0; if (b.br) { b.ru += dt; const q = b.ru * 5.2 % PI; y = Math.sin(q) * .11; o.rotation.z = Math.sin(b.ru * 5.2) * .07; b.gl.position.y = .1 + Math.sin(b.ru * 11) * .02; b.gl.rotation.y = PI * .82 + Math.sin(b.ru * 3) * .5; if (!b.ca && b.p.x > -15.5) { b.ca = 1; this.h.son('gallina', .5); } } else o.rotation.z *= .8; o.position.set(b.p.x, b.p.y + y + b.sal * .06, b.p.z); o.rotation.y += (b.y0 - o.rotation.y) * amort(6, dt); o.rotation.x *= .85; if (b.p.x > X1) { b.et = 'cae'; b.tv = 0; if (act) { this.falla(this.alto(b), b.br ? '¡Se escapó!' : 'Se fue una'); if (b.br) this.h.son('gallina'); } } }
      else if (b.et === 'mano') { const m = b.meta, x = m.x + b.des.x, z = m.z + b.des.z, y = PLANO + .28, k = amort(26, dt), vx = x - b.p.x; b.p.x += vx * k; b.p.z += (z - b.p.z) * k; b.p.y += (y - b.p.y) * k; o.position.copy(b.p); o.rotation.z = mez(o.rotation.z, lim(vx * .9, -.35, .35), k); o.rotation.x = mez(o.rotation.x, lim((z - b.p.z) * .7, -.3, .3), k); o.rotation.y *= 1 - k * .5; }
      else if (b.et === 'vuela') { b.tv += dt / b.dv; const u = Math.min(1, b.tv), q = b.sitio; b.p.lerpVectors(b.A, q, u); b.p.y = mez(b.A.y, q.y, u) + Math.sin(u * PI) * (b.ti === 'fra' ? .16 : .62); o.position.copy(b.p); const s = sua(u); o.rotation.set(b.gx * (b.ti === 'fra' ? 0 : .5) * (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)) * 2 * .5, b.ry * (1 - s), Math.sin(u * PI) * .3); if (b.gl) b.gl.visible = false; if (u >= 1) this.llega(b); }
      else if (b.et === 'regresa') { b.tv += dt / .26; const u = Math.min(1, b.tv); b.xb += this.vel * dt; b.p.set(mez(b.A.x, b.xb, u), mez(b.A.y, YB + .165, u) + Math.sin(u * PI) * .12, mez(b.A.z, ZB, u)); o.position.copy(b.p); o.rotation.x *= .8; o.rotation.z *= .8; if (u >= 1) { b.et = 'banda'; this.h.son('pone', .5); } }
      else if (b.et === 'rebota') { b.tv += dt; const u = b.tv / .8; o.position.set(b.A.x + (b.A.x > -13 ? -.2 : .2) * u, Math.max(.24, b.A.y + 1.1 * u - 3.1 * u * u + .4), b.A.z - 1.9 * u); o.rotation.x -= dt * 7; if (u >= 1) this.saca(b); }
      else if (b.et === 'rota') { b.tv += dt; const u = b.tv / .45; o.scale.setScalar(Math.max(.01, 1 + .25 * Math.sin(u * 9) * (1 - u) - u * u * .9)); o.position.y -= dt * .6; if (u >= 1) this.saca(b); }
      else if (b.et === 'cae') { b.tv += dt; b.p.x += this.vel * dt; o.position.set(b.p.x, b.p.y - 4.9 * b.tv * b.tv, b.p.z); o.rotation.z -= dt * 3; if (b.tv > .42) this.saca(b); }
    } this.B = this.B.filter(b => !b.fu);
    this.C.forEach((c, k) => { if (!c.ce) return; c.ce += dt; const t = c.ce, y = t < .5 ? sua(t / .5) : t < 2.1 ? 1 : 1 - sua((t - 2.1) / .45); c.co.visible = true; c.co.position.y = mez(3.6, 1.36, y); if (t > .9 && c.l.length) { for (const b of c.l) this.saca(b); c.l = []; c.s.fill(null); c.ma = 0; this.B = this.B.filter(b => !b.fu); this.h.son('arranca', .5); } if (t >= 2.55) { c.ce = 0; c.co.visible = false; for (const b of c.es) if (b) { if (b.et !== 'espera') continue; c.es[b.ne] = null; this.manda(b, k, .34); } } });
    const f = this.foco >= 0 ? this.enfoca() : null; this.aro.visible = !!f; if (f) this.aro.position.set(f.p.x, YB + .012, f.p.z);
  }
  saca(b) { b.fu = true; b.o.removeFromParent(); b.ba?.material.dispose(); b.ba?.geometry.dispose(); b.gl?.traverse(o => o.geometry?.dispose()); }
  quita() { this.h.nivel('motor', 0); this.w.LT.intensity = 0; this.w.LT.angle = .9; for (const c of this.C) c.g.traverse(o => { o.material?.map?.dispose(); o.material?.dispose?.(); }); this.tb.dispose(); tira3(this.g); }
}
