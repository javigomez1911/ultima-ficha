// Tu casa en 3D: se baja al entrar, enseña los muebles que ya compraste y se suelta al salir. Está dentro del mismo pueblo: por la ventana se ve la calle, la hora y la lluvia.
import { Reflector } from 'three/addons/objects/Reflector.js'; import { T, V, PI, LIG, lim, mez, amort, lienzo, lig, terco, hornea } from './mundo.js'; import { cielos, CIE, U as UD, pide } from './dia.js'; import { PUERTAS, PUEBLO } from './planos.js'; import { HOGAR, CLAVES, MUROS, TELAS, nivel } from './casas.js'; import { relojito } from './reloj.js';
/** Dónde está cada casa: [x, alto, z] */
export const SITIO = { depto: [-10.7, 8.75, 33.3], casa: [-40, 1.6, 36], suite: [13, 10.6, 50], mansion: [45, 1.6, 38] };
const pu = n => { const q = PUERTAS.find(p => p.num === n); return [...q.p, q.giro]; };
/** La puerta de cada una en la calle: [x, z, hacia dónde mira] */
export const PUERTA = { depto: pu(19), casa: pu(110), suite: [...PUEBLO.hotel.p, -PI / 2], mansion: pu(136) };
export const OBRA = ['mar', 'cam', 'abs', 'nat'], fotoObra = (c, i) => `cuadros/${OBRA[c]}${i % 2 + 1}.webp`;
const VSH = 'varying vec3 vW; varying vec2 vU; void main(){ vU = uv; vec4 p = modelMatrix * vec4(position, 1.); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
const tl = new T.TextureLoader(), cua = new Map();
function pintura(u) { if (!cua.has(u)) cua.set(u, terco(() => tl.loadAsync(lig(u))).then(t => { t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; })); return cua.get(u); }
export const manchaT = () => lienzo(64, 64, (g, W) => { const d = g.createImageData(W, W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const f = q => { const u = lim(Math.min(q, W - 1 - q) / 14); return u * u * (3 - 2 * u); }; d.data[(y * W + x) * 4 + 3] = 255 * f(x) * f(y); } g.putImageData(d, 0, 0); });
export class Hogar {
  constructor(w) { this.w = w; this.k = null; this.c = null; this.n = 0; this.letreros(); }
  /** Los letreros junto a cada puerta: se vende, o de quién es */
  letreros() {
    this.L = {}; for (const k of CLAVES) { const [x, z, g] = PUERTA[k], t = lienzo(512, 192, () => { }), d = k === 'suite' ? .3 : .84, m = this.w.cartel('pueblo', t, 1.28, .48, x - Math.sin(g) * d + Math.cos(g) * (k === 'suite' ? 0 : 1.15), k === 'suite' ? 2.75 : 1.62, z - Math.cos(g) * d - Math.sin(g) * (k === 'suite' ? 0 : 1.15), g, .42, false); this.w.dia.recoge(m); this.L[k] = { t, m, x: '' }; }
  }
  rotula(ho, nom) {
    for (const k of CLAVES) { const mia = !!ho?.c[k], x = mia ? 'm' + nom : 'v', q = this.L[k]; if (q.x === x) continue; q.x = x; q.t.pinta((g, W, H) => { g.fillStyle = mia ? '#123f37' : '#f5ecd6'; g.beginPath(); g.roundRect(3, 3, W - 6, H - 6, 16); g.fill(); g.strokeStyle = '#b98a3e'; g.lineWidth = 7; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; const tx = (s, y, z, c, f) => { let q = z; do g.font = `${f} ${q--}px Letra`; while (g.measureText(s).width > W - 50); g.fillStyle = c; g.fillText(s, W / 2, y); }; tx(HOGAR[k].n, 66, 50, mia ? '#ffe3a3' : '#123f37', 800); tx(mia ? `Casa de ${nom}` : `Se vende: $${HOGAR[k].v.toLocaleString('es-MX')}`, 130, 42, mia ? '#ffffff' : '#7c2a18', 700); }); }
  }
  /** Baja la casa y la deja lista, todavía sin enseñarla */
  async abre(k) {
    if (this.k === k && this.c) return this.c; const n = ++this.n; this.k = k; const z = await this.w.traeCasa(k, SITIO[k]); if (n !== this.n) { this.w.sueltaCasa(z); return null; } if (this.c) this.quita(); this.c = z; this.prepara(z); await this.w.compila(z.g); return n === this.n ? z : null;
  }
  prepara(z) {
    const M = this.M = { mu: new Set(), te: new Set(), cu: [[], [], [], []], ag: [] }, D = z.D, P = this.P = []; this.sobra = []; this.es = {}; this.uT = { value: 0 }; this.niv = null; this.bri = { value: 0 };
    const nuevo = (m) => { this.sobra.push(m); return m; }, agua = nuevo(new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...cielos, uT: this.uT, uC: UD.cie, uLu: this.bri }, vertexShader: VSH, fragmentShader: `uniform float uT, uLu; uniform vec3 uC; varying vec3 vW; varying vec2 vU; ${CIE}
void main(){ vec3 v = normalize(vW - cameraPosition); vec2 p = vW.xz; vec2 n = vec2(.8,.6)*cos(dot(p,vec2(.8,.6))*3.1+uT*1.3) + vec2(-.5,.86)*cos(dot(p,vec2(-.5,.86))*5.3+uT*1.9+sin(p.x*2.))*.7 + vec2(.95,-.3)*cos(dot(p,vec2(.95,-.3))*9.7-uT*2.6+sin(p.y*3.1)*1.3)*.4;
vec3 N = normalize(vec3(n.x*.045, 1., n.y*.045)), r = reflect(v, N); r.y = abs(r.y)+.02; float f = .03+.97*pow(1.-max(dot(-v,N),0.),5.); vec2 q = p*2.3 + n*.16; float c = 0.; for (int i=0;i<3;i++){ float a = float(i)*2.1; q += .55*vec2(sin(q.y*1.7+uT*.9+a), cos(q.x*1.6-uT*.8+a)); c += abs(sin(q.x+a)*sin(q.y-a)); } c = pow(1.-c/3., 5.);
vec3 b = vec3(.05,.34,.40)*(uC*1.7 + uLu*vec3(.55,.9,1.)) + c*(uC*.9 + uLu*.35)*vec3(.6,1.,1.); vec3 s = min(cie(normalize(r)), vec3(1.4)); gl_FragColor = vec4(mix(b, s, f), clamp(.5 + f + c*.25, 0., .97));${FIN}` }));
    const casc = nuevo(new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: this.uT, uC: UD.cie, uLu: this.bri }, vertexShader: VSH, fragmentShader: `uniform float uT, uLu; uniform vec3 uC; varying vec2 vU; varying vec3 vW; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5); } float r(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){ float y = vW.y*1.6 + uT*2.4, a = r(vec2(vU.x*26., y*2.))*.6 + r(vec2(vU.x*61., y*4.3))*.4; a = smoothstep(.3, .85, a); gl_FragColor = vec4(mix(vec3(.45,.68,.74), vec3(1.), a)*(uC*1.7 + uLu*.5), .32 + a*.5);${FIN}` }));
    this.tv = lienzo(512, 288, () => { }); this.tv.flipY = false; this.tvh = -1; const tv = nuevo(new T.MeshBasicMaterial({ map: this.tv, color: new T.Color(.8, .8, .8) }));
    z.g.traverse(o => {
      if (!o.isMesh) return; const nm = o.name.includes('|') || o.name.includes('@') ? o.name : o.parent.name, t = /@([a-z]+?)(\d+)/.exec(nm), q = /\|(?:fff)?([0-9a-f]+)/.exec(nm)?.[1] || '', tin = /\|([0-9a-f]{6})/.exec(nm)?.[1] || '', n = /^c_([a-z0-9_]+)\|/i.exec(nm)?.[1] || ''; if (t) { P.push([o, t[1], [...t[2]].map(Number)]); }
      if (o.material.name === 'muro' || tin === 'fffff1') M.mu.add(o.material); if (tin === 'fffff2') M.te.add(o.material); if (tin.startsWith('fffe')) M.cu[parseInt(tin.slice(4), 16) % 4].push(o.material); if (tin === 'fffdff') { o.material = tv; }
      if (n === 'agua') { o.material = agua; o.renderOrder = 3; } if (n === 'cascada') { o.material = casc; o.renderOrder = 4; }
      if (n === 'cristal') { const m = o.material; m.transparent = true; m.opacity = .2; m.depthWrite = false; m.side = T.DoubleSide; m.roughness = .04; o.renderOrder = 5; }
      if (n === 'espejo') { const m = o.material; m.color.set('#aeb8bc'); m.metalness = .35; m.roughness = .3; m.emissive.set('#3c4346'); if (t) this.es[t[2]] = { o }; }
    });
    for (const m of [...M.mu, ...M.te]) m.userData.b0 = m.color.clone().multiply(new T.Color(1, 1, 1)); for (const l of M.cu) for (const m of l) { m.color.set('#ffffff'); m.roughness = .75; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -8; m.map = this.blanco ||= lienzo(4, 4, g => { g.fillStyle = '#8f8a80'; g.fillRect(0, 0, 4, 4); }); }
    /* sombra suave bajo cada mueble */ this.so = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), nuevo(new T.MeshBasicMaterial({ map: this.man ||= manchaT(), color: '#000', transparent: true, opacity: .34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })), 90); this.so.frustumCulled = false; this.so.renderOrder = 1; z.g.add(this.so); this.fijos = D.col; this.cs = D.csl;
  }
  /** Enseña la casa como la tiene su dueño. `ve`: { espacio: nivel } para probar antes de comprar */
  pon(h, ve = {}) {
    const c = h?.c?.[this.k], z = this.c; if (!c || !z) return; this.h = h; const N = s => ve[s] ?? nivel(h, this.k, s), x = JSON.stringify([c, ve]); if (x === this.niv) return; this.niv = x; for (const [o, s, l] of this.P) o.visible = l.includes(N(s)); this.N = N;
    const co = (S, L, i) => { const q = new T.Color(L[i][1]); for (const m of S) m.color.copy(m.userData.b0).multiply(q); }; co(this.M.mu, MUROS, ve.mu ?? c.mu); co(this.M.te, TELAS, ve.te ?? c.te); const cu = ve.cu ?? c.cu; if (cu !== this.cu_ || this.cz !== z) { this.cu_ = cu; this.cz = z; this.M.cu.forEach((l, i) => l.length && pintura(fotoObra(cu, i)).then(t => { if (this.cu_ === cu && this.cz === z) for (const m of l) m.map = t; })); }
    const [X, Y, Z] = SITIO[this.k], col = [...this.fijos], M = new T.Matrix4(); let n = 0; for (const e in this.cs) { const t = /^([a-z]+?)(\d+)$/.exec(e); if (t && ![...t[2]].map(Number).includes(N(t[1]))) continue; for (const [a, b, c_, d, al, s] of this.cs[e]) { col.push([a + X, b + Z, c_ + X, d + Z, al]); if (s && n < 90) this.so.setMatrixAt(n++, M.makeScale(c_ - a + .24, 1, d - b + .24).setPosition((a + c_) / 2, .012, (b + d) / 2)); } } this.so.count = n; this.so.instanceMatrix.needsUpdate = true; z.D.col = col; z.D.hon = N('alberca') >= 2 && z.D.alb ? z.D.alb.map((v, i) => i === 4 ? v : v + (i % 2 ? Z : X)) : null;
  }
  /** Un punto de la casa en el mundo */
  en(x, z, y = 0) { const s = SITIO[this.k]; return [x + s[0], z + s[2], y + s[1]]; }
  puerta() { const [x, z, g] = this.c.D.spot.puerta, p = this.en(x + Math.sin(g) * .75, z + Math.cos(g) * .75); return { x: p[0], z: p[1], g }; }
  cama() { const n = this.N?.('cama') || 1, q = this.c?.D.spot.cama?.[n]; if (!q) return null; const p = this.en(q[0], q[1], q[3]); return { x: p[0], z: p[1], y: p[2], g: q[2], n, w: [0, 1.1, 1.6, 2.1][n] }; }
  /** Al centro de lo que se ve de un espacio */
  centro(s, n) { const B = new T.Box3(), q = new T.Box3(); for (const [o, e, l] of this.P) if (e === s && l.includes(n)) { o.geometry.computeBoundingBox(); B.union(q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } return B.isEmpty() ? null : B; }
  cerca(s, x, z, r) { const n = this.N?.(s), l = this.cs?.[s + n]; if (!l) return false; const [X, , Z] = SITIO[this.k]; return l.some(([a, b, c, d]) => Math.hypot(x - lim(x, a + X, c + X), z - lim(z, b + Z, d + Z)) < r); }
  /** Dentro del agua, de 0 a 1 */
  agua(x, z) { const h = this.c?.D.hon; return h && x > h[0] && x < h[2] && z > h[1] && z < h[3] ? 1 : 0; }
  tic(dt, h, ll) {
    const z = this.c; if (!z) return; this.uT.value = (this.uT.value + dt) % 3600; this.bri.value = this.w.dia.e.enc; const c = this.w.cam.position; for (const n in this.es) { const e = this.es[n], q = z.D.spot.espejo?.[n], s = SITIO[this.k]; if (!q) continue; const vi = this.N?.('espejo') === +n, dx = c.x - q[0] - s[0], dz = c.z - q[2] - s[2], d = vi && dx * Math.sin(q[3]) + dz * Math.cos(q[3]) > .05 && Math.hypot(dx, dz) < (LIG.si ? 4 : 8);
      if (d && !e.r) { const g = e.o.geometry.clone(), m = new T.Matrix4().compose(V(q[0], q[1], q[2]), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), q[3]), V(1, 1, 1)); z.g.updateMatrixWorld(true); g.applyMatrix4(new T.Matrix4().copy(z.g.matrixWorld).multiply(m).invert().multiply(e.o.matrixWorld)); for (const a of Object.keys(g.attributes)) if (a !== 'position') g.deleteAttribute(a); const p = g.attributes.position, P3 = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { P3[i * 3] = p.getX(i); P3[i * 3 + 1] = p.getY(i); } const f = new T.BufferGeometry(); f.setAttribute('position', new T.BufferAttribute(P3, 3)); f.setIndex(g.index); const k = LIG.poco ? 256 : LIG.si ? 384 : 768; e.r = new Reflector(f, { textureWidth: Math.round(k * Math.min(1, q[4] / q[5] * 1.4)), textureHeight: k, clipBias: .002, multisample: LIG.si ? 0 : 4, color: 0x7b7f80 }); e.r.position.set(q[0], q[1], q[2]); e.r.rotation.y = q[3]; z.g.add(e.r); e.r.updateWorldMatrix(true, false); }
      if (e.r) e.r.visible = d; if (vi) e.o.visible = !d; }
    const m = Math.floor(h * 60 / 5) + (ll ? 1e4 : 0); if (m !== this.tvh) { this.tvh = m; this.tele(h, ll); }
  }
  /** Lo que pasa en la tele: el tiempo en Mirador */
  tele(h, ll) { const no = h > 20.5 || h < 6; this.tv.pinta((g, W, H) => { const q = g.createLinearGradient(0, 0, 0, H); for (const [a, c] of no ? [[0, '#0d1730'], [.7, '#27365a']] : ll ? [[0, '#5f6d78'], [.7, '#8d9aa0']] : [[0, '#3f86b8'], [.7, '#e9c48c']]) q.addColorStop(a, c); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = no ? '#eef0e2' : '#ffe9b0'; g.beginPath(); g.arc(W * .76, H * .28, no ? 20 : 28, 0, 7); if (!ll) g.fill(); g.fillStyle = no ? '#101c30' : '#2f6d7c'; g.fillRect(0, H * .62, W, H * .4); g.fillStyle = no ? '#0a1220' : '#4d5a4c'; g.beginPath(); g.moveTo(0, H * .64); for (let i = 0; i <= 16; i++) g.lineTo(i * W / 16, H * (.56 - .07 * Math.abs(Math.sin(i * 1.7)))); g.lineTo(W, H * .64); g.fill(); g.fillStyle = '#123f37'; g.fillRect(0, H * .75, W, H * .25); g.fillStyle = '#c79a4b'; g.fillRect(0, H * .75, W, 4); g.fillStyle = '#fff6df'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '800 38px Letra'; g.fillText('El tiempo en Mirador', 20, H * .88); g.textAlign = 'right'; g.fillText(relojito(Math.floor(h * 12) / 12), W - 18, H * .88); g.font = '700 30px Letra'; g.textAlign = 'left'; g.fillText(ll ? 'Lluvia' : no ? 'Noche despejada' : 'Cielo despejado', 20, 34); }); }
  quita() { const z = this.c; if (!z) return; for (const n in this.es) { const r = this.es[n].r; if (r) { r.dispose(); r.geometry.dispose(); } } this.so.geometry.dispose(); this.so.dispose(); for (const m of this.sobra) m.dispose(); this.tv.dispose(); this.c = null; this.niv = null; this.N = null; this.w.sueltaCasa(z); }
  cierra() { this.n++; this.quita(); this.k = null; }
}
