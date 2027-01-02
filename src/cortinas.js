// El cierre del pueblo, a la vista: a las 12:30 cada local baja su cortina a su paso, los puestos se tapan con su lona y al amanecer todo se abre igual.
// Todas las cortinas juntas son una sola pieza para la tarjeta de video.
import { T, V, lim, mez, mat, hornea, lienzo } from './mundo.js'; import { cerrado, ABRIR, relojito, baja } from './reloj.js';
/** Una fachada vista de frente: dónde empieza, hacia dónde corre `u` y hacia dónde mira */
const FR = { S: [1, 0, 0, 1], N: [-1, 0, 0, -1], E: [0, -1, 1, 0], W: [0, 1, -1, 0] };
/** Local, esquina, hacia dónde mira, y del hueco: u0, y0, u1, y1. n: qué tanto sale del muro. s: 0 si no lleva letrero */
const L = [
  ['tacos', 18, 8.5, 'N', 1, 1.02, 9, 3.12, '#d9b3a4'], ['cajas', -8, 8.5, 'N', 1, 1.03, 6.4, 3.12, '#e4d6a8'], ['taxi', 15.1, -8.5, 'S', .5, 1.03, 3.5, 2.92, '#b9d3c4'], ['taxi', 15.1, -8.5, 'S', 4.1, .12, 6.3, 2.92, '#b9d3c4', 0],
  ['luz', -26, -8.5, 'S', .7, .12, 10.2, 3.22, '#b5c4dc'], ['nieve', 28, 8.5, 'N', .7, 1.02, 7.3, 3.02, '#efc9d3'], ['pesca', 8, 62, 'S', .6, 1.02, 5.4, 2.72, '#b4d6d8'],
  ['pits', 6.5, 20.5, 'W', .5, .02, 4.2, 3.27, '#c9c4bf'], ['pits', 6.5, 20.5, 'W', 4.8, .02, 8.5, 3.27, '#c9c4bf'], ['ropa', -6.5, 28.5, 'E', .5, .12, 2.4, 2.87, '#b4cdc4', 0], ['ropa', -6.5, 28.5, 'E', 2.95, .62, 7.5, 2.87, '#b4cdc4'],
  ['autos', 22.6, -8.5, 'S', .05, .05, 9.36, 3.45, '#b9d0e0'], ['autos', 22.6, -8.5, 'S', 9.36, .05, 18.8, 3.45, '#b9d0e0'], ['autos', 22.6, -17.2, 'W', 0, .05, 8.7, 3.45, '#b9d0e0', 0], ['autos', 41.4, -8.5, 'E', 0, .05, 8.7, 3.45, '#b9d0e0', 0],
  ['agencia', 65.72, -10.22, 'S', .1, .17, 8.44, 4.92, '#8d949c'], ['agencia', 65.72, -10.22, 'S', 8.52, .17, 14.04, 4.92, '#8d949c', 0], ['agencia', 65.72, -10.22, 'S', 14.12, .17, 22.46, 4.92, '#8d949c'], ['curva', 88, 8.98, 'N', .14, 1.14, 5.86, 3.27, '#e6c6b4'],
  ['pizza', -92.4, 8.5, 'N', .9, 1.03, 11.1, 3.15, '#b9cfbd'], ['gas', -66, 21, 'N', 1, .5, 8, 2.9, '#e0b0a8', 0], ['gas', -66, 21, 'N', 9.6, .07, 11.8, 2.9, '#e0b0a8'], ['gas', -66, 21, 'N', 13.4, .5, 21, 2.9, '#e0b0a8', 0], ['obra', -141, -8.46, 'S', .1, .06, 5.9, 3.3, '#d9a86c']];
/** Los que están en una zona que se baja después: mientras no llegue, no hay cortina que dibujar */
const ZONA = { agencia: 'costa', curva: 'costa', pizza: 'barrio', gas: 'barrio', obra: 'barrio' };
/** Cuánto espera cada quien después de la campana, cuánto tarda, y si la jala una persona (a tirones) o un motor (parejo). ab: lo que espera al abrir */
const PASO = { luz: [.3, 5], tacos: [.8, 5.4], agencia: [.4, 8, 1], autos: [1.2, 6.5, 1], cajas: [1.7, 5.2], pesca: [.6, 4.8], nieve: [2.2, 5], pits: [2.6, 6.5, 1], ropa: [1.4, 5], curva: [1, 4.8], taxi: [4.6, 4.8], pizza: [1.1, 5.2], gas: [.7, 5, 1], obra: [1, 6, 1], dogos: [.5, 4.6, 0, 8], elote: [1.6, 4.2, 0, 6.5] };
/** Los puestos de la calle se tapan con su lona: x0, y0, z0, x1, y1, z1 */
const LO = [['dogos', -10.76, .4, -8.1, -8.24, 1.66, -7.06, '#7a3a30'], ['elote', 4.5, .46, -8.66, 5.9, 1.52, -7.74, '#4a6a58']];
/** Los locales donde se puede entrar caminando: al cerrar, quien siga adentro sale a la banqueta */
const DENTRO = { autos: [22.6, -17.4, 41.4, -8.5, 32, -6.9], pits: [6.5, 20.5, 14.6, 29.5, 5.6, 25], luz: [-26, -12.5, -15.1, -8.5, -20.6, -7], ropa: [-12, 20.5, -6.5, 28.5, -5.4, 24.5], taxi: [15.1, -13, 21.8, -8.5, 17.2, -7], agencia: [65.5, -27, 88.5, -10.1, 77, -6.4], obra: [-150, -22.6, -126, -8.7, -138, -6.4] };
const GR = .09, LEJOS = 1e5;
export class Cortinas {
  /** libre(lo): ese local no cierra hoy. suena(n, x, z, v): los ruidos, donde ocurren. hay(lo): si alguien sigue trabajando o comprando ahí; ese local espera a que termine */
  constructor(w, { suena = () => { }, hay = () => false, libre = () => false, costa = () => true, barrio = () => true } = {}) {
    Object.assign(this, { w, suena, hay, libre, costa, barrio }); this.te = 0; this.E = {}; for (const lo in PASO) this.E[lo] = { t: -1, k: 0, es: 0, ru: 0 }; const P = w.Z.pueblo, amb = this.amb = { c: { value: new T.Color(1, 1, 1) }, d: { value: new T.Vector3(0, .82, .57) } };
    const q = L.map(([lo, x, z, d, u0, y0, u1, y1, c, s = 1]) => { const [ux, uz, nx, nz] = FR[d], n = .045, p = u => [x + ux * u + nx * n, z + uz * u + nz * n]; return { lo, a: p(u0 - .04), b: p(u1 + .04), an: u1 - u0 + .08, y0, y1, c: new T.Color(c), n: [nx, nz], s, g: Math.atan2(nx, nz) }; });
    this.q = q; const N = q.length * 2, pos = new Float32Array(N * 12), nor = new Float32Array(N * 12), uv = new Float32Array(N * 8), col = new Float32Array(N * 12), ix = [];
    for (let i = 0; i < N; i++) { const o = i * 4; ix.push(o, o + 2, o + 1, o, o + 3, o + 2); const c = q[i >> 1]; for (let v = 0; v < 4; v++) nor.set([c.n[0], 0, c.n[1]], (o + v) * 3); }
    const g = this.ge = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(ix); g.boundingSphere = new T.Sphere(V(-8, 2, 20), 125);
    const m = mat('cortina', { t: 'cortina', color: '#ffffff', roughness: .62, metalness: 0, vertexColors: true }); this.m = new T.Mesh(g, hornea(m, 'vivo', amb)); this.m.visible = false; P.g.add(this.m);
    // el letrero de cerrado cuelga de cada cortina y baja con ella
    const t = lienzo(512, 256, (c, a, b) => { c.fillStyle = '#f4ead2'; c.beginPath(); c.roundRect(4, 4, a - 8, b - 8, 22); c.fill(); c.strokeStyle = '#a3202f'; c.lineWidth = 12; c.beginPath(); c.roundRect(18, 18, a - 36, b - 36, 14); c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#a3202f'; c.font = '92px Titulo'; c.fillText('Cerrado', a / 2, 104); c.fillStyle = '#2a211b'; c.font = '700 41px Letra'; c.fillText(`Abrimos a las ${relojito(ABRIR)}`, a / 2, 188); });
    this.le = []; for (const c of q) if (c.s) { const e = new T.Mesh(new T.PlaneGeometry(1.24, .62), new T.MeshBasicMaterial({ map: t, transparent: true })); e.rotation.y = c.g; e.position.set((c.a[0] + c.b[0]) / 2 + c.n[0] * .03, 0, (c.a[1] + c.b[1]) / 2 + c.n[1] * .03); e.c = c; e.visible = false; P.g.add(e); this.le.push(e); }
    // las lonas de los puestos: una caja apenas abombada, con su caída
    this.lo = LO.map(([lo, x0, y0, z0, x1, y1, z1, c]) => { const a = x1 - x0, h = y1 - y0, f = z1 - z0, lx = lo, G = new T.BoxGeometry(a, h, f, 24, 8, 14), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / a * 2, y = p.getY(i) / h * 2, z = p.getZ(i) / f * 2, ca = 1 - y, on = Math.sin(x * 11 + z * 7) * .5 + Math.sin(x * 5 - z * 13 + 1) * .5; p.setXYZ(i, p.getX(i) * (.95 + ca * .028) + (Math.abs(x) > .98 ? on * .018 * ca : 0), p.getY(i) - (y > .98 ? (x ** 4 + z ** 4) * .035 - on * .01 : 0), p.getZ(i) * (.95 + ca * .028) + (Math.abs(z) > .98 ? on * .02 * ca : 0)); } G.computeVertexNormals(); const am = { c: { value: new T.Color(.4, .4, .4) }, d: { value: V(0, 1, 0) } }, M = mat('fieltro', { t: 'fieltro', color: c, roughness: .8, metalness: 0 }), e = new T.Mesh(G, hornea(M, 'vivo', am)); e.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); e.castShadow = true; e.visible = false; e.amb = am; e.lo = lx; e.b = Float32Array.from(p.array); e.a = a; e.h = h; P.g.add(e); return e; });
    // de noche no se pasa
    this.co = q.map((c, i) => { const r = [Math.min(c.a[0], c.b[0]) - GR, Math.min(c.a[1], c.b[1]) - GR, Math.max(c.a[0], c.b[0]) + GR, Math.max(c.a[1], c.b[1]) + GR, 3], z = [LEJOS, LEJOS, LEJOS + 1, LEJOS + 1, 3]; z.r = r; z.lo = q[i].lo; P.D.col.push(z); return z; });
  }
  /** La luz del farol o del cielo que le toca a cada una, ya que es de noche y luego amanece */
  luz() { const o = this.tm_ ||= { c: { value: new T.Color() }, d: { value: new T.Vector3() } }, w = this.w, C = this.ge.attributes.color; this.q.forEach((c, i) => { const mx = (c.a[0] + c.b[0]) / 2 + c.n[0] * .7, mz = (c.a[1] + c.b[1]) / 2 + c.n[1] * .7; [[c.a, .2], [c.b, .2]].forEach(([p, f], s) => { [[c.y1, .82], [c.y0, 1]].forEach(([y, os], h) => { w.luzEn(mez(p[0], mx, f) + c.n[0] * .5, y, mez(p[1], mz, f) + c.n[1] * .5, 'pueblo', o); const v = i * 8 + (s ? h ? 2 : 1 : h ? 3 : 0), K = os * .92; for (const e of [0, 4]) C.setXYZ(v + e, o.c.value.r * c.c.r * K * (e ? .55 : 1), o.c.value.g * c.c.g * K * (e ? .55 : 1), o.c.value.b * c.c.b * K * (e ? .55 : 1)); }); }); c.luz = [0, 0, 0]; w.luzEn(mx, 1.6, mz, 'pueblo', o); c.luz = [o.c.value.r, o.c.value.g, o.c.value.b]; }); C.needsUpdate = true; for (const e of this.le) e.material.color.setRGB(...e.c.luz.map(x => Math.min(1, x * .95))); for (const e of this.lo) w.luzEn(e.position.x, 1.5, e.position.z + 1.1, 'pueblo', e.amb); }
  /** Cada cortina se desenrolla: la orilla de abajo baja y las lamas van detrás de ella */
  pon() {
    const P = this.ge.attributes.position, U = this.ge.attributes.uv; let al_ = false;
    this.q.forEach((c, i) => { const k = ZONA[c.lo] && !this[ZONA[c.lo]]() ? 0 : this.E[c.lo].k, y = mez(c.y1, c.y0, k), o = i * 8, e = .075; if (k > 0) al_ = true; if (c.y === y) return; c.y = y; const put = (v, p, yy, u, t, s) => { P.setXYZ(v, p[0] + c.n[0] * s, yy, p[1] + c.n[1] * s); U.setXY(v, u, t); }; const t0 = (c.y1 - y) / 1.6; put(o, c.a, c.y1, 0, t0, 0); put(o + 1, c.b, c.y1, c.an / 1.6, t0, 0); put(o + 2, c.b, y, c.an / 1.6, 0, 0); put(o + 3, c.a, y, 0, 0, 0); const yb = Math.min(c.y1, y + e); put(o + 4, c.a, yb, 0, .02, .022); put(o + 5, c.b, yb, .1, .02, .022); put(o + 6, c.b, y, .1, .01, .022); put(o + 7, c.a, y, 0, .01, .022); });
    this.m.visible = al_; P.needsUpdate = U.needsUpdate = true; for (const e of this.le) { const al = e.c.y0 > .8 ? .62 : 1.45, y = e.c.y + al; e.position.y = y; e.visible = y + .33 < e.c.y1; }
  }
  /** La lona se jala de una punta a la otra: hecha rollo en la orilla que avanza, y los lados caen detrás */
  tapa(e, k) {
    if (e.k === k) return; e.k = k; e.visible = k > .004; if (!e.visible) return; const G = e.geometry, p = G.attributes.position, b = e.b, a = e.a, h = e.h, fr = k * 1.32, al = e.lo === 'dogos' ? 1 : -1;
    for (let i = 0; i < p.count; i++) {
      const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2], u = lim(al * x / a + .5); let X = x, Y = y, Z = z;
      if (u > fr) { /* lo que falta por extender va enrollado encima */ const g = (u - fr) * 26 + (y / h - .5) * 1.4, ra = .05 + .07 * (1 - fr); X = al * (fr - .5) * a + al * Math.sin(g) * ra; Y = h / 2 + ra + Math.cos(g) * ra; Z = z * .97; }
      else if (k < 1) { const s = lim((fr - u) / .32), c = s * s * (3 - 2 * s), on = Math.sin(u * 17 + k * 24) * .045 * (1 - c) * (1 - y / h); Y = mez(h / 2 + .012 + on, y, c); const q = 1 + (1 - c) * .1 * (.5 - y / h); X = x * q; Z = z * q + on; }
      p.setXYZ(i, X, Y, Z);
    } p.needsUpdate = true; G.computeVertexNormals();
  }
  /** Qué tan cerrado está un local, de 0 a 1 */
  de(lo) { return this.E[lo]?.k || 0; }
  /** yo: { x, z } o null si no camina por la calle. Regresa a dónde sacar a quien siga adentro cuando su local empieza a cerrar */
  tic(dt, h, yo) {
    const ce = cerrado(h), pr = this.ce === undefined; let sale = null, mu = false, an = false; if (ce !== this.ce) { this.ce = ce; for (const lo in this.E) { const e = this.E[lo], q = PASO[lo]; const ce_ = ce && !this.libre(lo); if (pr) e.t = ce_ ? 1 : 0; else e.es = ce ? q[0] : q[3] ?? q[0]; if (pr) { e.k = e.t; this.cruza(lo, ce_); mu = true; } } }
    if ((this.te -= dt) < 0 && (ce || this.viva)) { this.te = 1.5; this.luz(); }
    for (const lo in this.E) {
      const e = this.E[lo], q = PASO[lo], me = ce && !this.libre(lo) ? 1 : 0; if (e.t === me) continue; an = true; if (e.es > 0) { e.es -= dt; continue; } if (me && e.t === 0) { if (this.hay(lo)) { e.es = .6; an = false; continue; } const D = DENTRO[lo]; if (D && yo && yo.x > D[0] && yo.x < D[2] && yo.z > D[1] && yo.z < D[3]) sale = { k: lo, x: D[4], z: D[5], g: Math.atan2((D[0] + D[2]) / 2 - D[4], (D[1] + D[3]) / 2 - D[5]) }; this.cruza(lo, true); }
      const an_ = e.t; e.t = lim(e.t + (me ? dt : -dt) / q[1]); e.k = baja(e.t, q[2]); mu = true; if (!me && !e.t) this.cruza(lo, false); const L = this.donde(lo), lona = lo === 'dogos' || lo === 'elote';
      if ((e.ru -= dt) < 0) { e.ru = lona ? .85 : .1; this.suena(lona ? 'lona' : 'lamas', L[0], L[1], 1); } if (!lona && (me ? an_ < .92 && e.t >= .92 : an_ > .04 && e.t <= .04)) this.suena('tope', L[0], L[1], 1);
    }
    this.viva = an; if (mu) { this.pon(); for (const e of this.lo) this.tapa(e, this.E[e.lo].k); } return sale;
  }
  donde(lo) { const c = this.q.find(c => c.lo === lo); if (c) return [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2]; const e = this.lo.find(e => e.lo === lo); return [e.position.x, e.position.z]; }
  /** El paso queda tapado desde que la cortina empieza a bajar hasta que termina de subir */
  cruza(lo, si) { for (const z of this.co) if (z.lo === lo) z.splice(0, 4, ...(si ? z.r.slice(0, 4) : [LEJOS, LEJOS, LEJOS + 1, LEJOS + 1])); }
}
