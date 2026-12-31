// Mañana, tarde, noche y lluvia. Todo sale del reloj: los que juegan juntos ven la misma hora y la misma lluvia.
import { FRANJA, HORA, horaDe, RJ } from './reloj.js'; import * as T from 'three'; import { LIG, lig, trae, terco, lienzo, vista, lim, mez, sua, amort, PI, V } from './mundo.js';
/** Techo de lo que se guarda de cielo y sol al hornear */
const TOPE = 1.25;
const S = (x, z, g) => { const e = g * Math.PI / 180, l = Math.hypot(x, z); return new T.Vector3(x / l * Math.cos(e), Math.sin(e), z / l * Math.cos(e)); };
/** De dónde pega el sol: igual que en el horneado (herramientas/mundo.py) */
export const SOL = { alto: S(-.35, .94, 46), bajo: S(-.35, .94, 13) };
/** cie: luz del cielo · alto, bajo: sol · ki, ko: lámparas adentro y afuera · ex: exposición · br: brillo del cielo · ni: niebla · nu: qué tan claras son las nubes · enc: focos de la calle */
const E = {
  dia: { cie: [.55, .6, .7], alto: [1.85, 1.68, 1.4], bajo: [0, 0, 0], ki: .92, ko: .04, ex: 1.14, br: .95, en: .3, ni: [.40, .43, .50], nu: .86, enc: 0, le: [85, 330] },
  tarde: { cie: [.25, .225, .28], alto: [0, 0, 0], bajo: [1.75, .86, .36], ki: .96, ko: .5, ex: 1.26, br: .82, en: .26, ni: [.42, .26, .21], nu: .5, enc: .75, le: [70, 260] },
  ocaso: { cie: [.13, .145, .24], alto: [0, 0, 0], bajo: [0, 0, 0], ki: 1, ko: 1, ex: 1.44, br: .66, en: .2, ni: [.12, .11, .18], nu: .2, enc: 1, le: [50, 180] },
  noche: { cie: [.135, .165, .25], alto: [0, 0, 0], bajo: [0, 0, 0], ki: 1, ko: 1, ex: 1.5, br: .62, en: .16, ni: [.07, .075, .115], nu: .075, enc: 1, le: [45, 160] },
}, K = [[0, 'noche'], [5, 'noche'], [6, 'ocaso'], [6.8, 'tarde'], [7.7, 'dia'], [17.4, 'dia'], [18.7, 'tarde'], [19.4, 'tarde'], [20.2, 'ocaso'], [20.7, 'ocaso'], [21.8, 'noche'], [24, 'noche']];
const CIE = `uniform sampler2D uA, uB, uN; uniform vec4 uM; uniform vec3 uNc;
vec3 cie(vec3 d){ vec2 u = vec2(atan(d.z, d.x)*.15915494+.5, asin(clamp(d.y,-1.,1.))*.31830989+.5); vec3 a = mix(texture2D(uA,u).rgb*uM.y, texture2D(uB,u).rgb*uM.z, uM.x); return mix(a, texture2D(uN,u).rgb*uNc, uM.w); }`;
const v3 = () => ({ value: new T.Vector3() }), rampa = (x, a, b) => sua((x - a) / (b - a)), num = x => ({ value: x });
/** Números que comparten todos los materiales del pueblo */
export const U = { cie: v3(), alto: v3(), bajo: v3(), lam: { value: new T.Vector2(1, 1) }, moj: num(0), t: num(0), faro: { value: new T.Vector4(0, 0, 0, 0) }, fdir: { value: new T.Vector3(0, 0, 1) } };
/** Los faros de tu carro alumbran de verdad la calle y las fachadas. k: 0 apagados, 1 encendidos; de día no se notan */
export function alumbra(x, y, z, g, k = 1) { U.faro.value.set(x + Math.sin(g) * .4, y, z + Math.cos(g) * .4, k); U.fdir.value.set(Math.sin(g) * .997, -.075, Math.cos(g) * .997); }
export const cielos = { uA: num(null), uB: num(null), uN: num(null), uM: { value: new T.Vector4(0, .62, .62, 0) }, uNc: v3() };
export { CIE };
/** Lo que se agrega al sombreado de lo horneado: lámparas, cielo y sol, y el piso mojado */
export const GLSL = {
  cab: 'uniform vec3 uCie, uAlto, uBajo; uniform vec2 uLam; uniform float uMoj, uT_; uniform vec4 uFaro; uniform vec3 uFdir;',
  luz: d => `vec3 di_ = ${d}; di_ *= di_*${TOPE.toFixed(2)}; float ab_ = smoothstep(.04, .3, di_.r); hl_ = hl_*mix(uLam.x, uLam.y, ab_) + di_.r*uCie + di_.g*uAlto + di_.b*uBajo;
if (uFaro.w > .02) { vec3 fw_ = (vec4(-vViewPosition, 0.)*viewMatrix).xyz + cameraPosition - uFaro.xyz; float fd_ = length(fw_); if (fd_ < 46.) { fw_ /= fd_; vec3 fn_ = inverseTransformDirection(normal, viewMatrix); float fc_ = smoothstep(.80, .985, dot(fw_, uFdir))*smoothstep(.6, 3.2, fd_)*(1. - smoothstep(26., 46., fd_)); hl_ += vec3(1., .88, .68)*uFaro.w*fc_*mix(.7 + 1.7*max(0., -dot(fn_, fw_)), 11., smoothstep(.7, .95, fn_.y))/(1. + fd_*fd_*.012); } }
if (uMoj > .002) { vec3 wn_ = inverseTransformDirection(nonPerturbedNormal, viewMatrix); float su_ = uMoj*smoothstep(.75, .97, wn_.y)*smoothstep(.12, .45, di_.r); if (su_ > .002) { vec2 wp_ = ((vec4(-vViewPosition, 0.)*viewMatrix).xyz + cameraPosition).xz;
float ch_ = sin(wp_.x*.83+sin(wp_.y*.61)*1.3)*sin(wp_.y*.74+sin(wp_.x*.47)*1.7)*.5+.5; ch_ = smoothstep(.5, .82, ch_ + .12*sin(wp_.x*2.9)*sin(wp_.y*3.3))*su_; { float os_ = 1. - .5*su_ - .12*ch_; material.diffuseColor *= os_; material.diffuseContribution *= os_; } material.roughness = mix(material.roughness, mix(.34, .05, ch_), su_); geometryNormal = normalize(mix(normal, nonPerturbedNormal, max(ch_, su_*.45))); rl_ = mix(rl_, 1., ch_); mo_ = su_*(.45 + .75*ch_); } }`,
};
export const pide = s => Object.assign(s.uniforms, { uCie: U.cie, uAlto: U.alto, uBajo: U.bajo, uLam: U.lam, uMoj: U.moj, uT_: U.t, uFaro: U.faro, uFdir: U.fdir });
/** ¿Llueve en esta franja? Siempre igual para todos */
const dado = n => { let h = (n ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ h >>> 16, 0x45d9f3b); h = Math.imul(h ^ h >>> 16, 0x45d9f3b); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
/** Qué tan fuerte se oye la lluvia: en la calle y bajo un techo. Dentro del casino y de una casa no se oye */
export const LLU = [.042, .018];
export function clima(s) { const f = Math.floor(s / FRANJA), x = s - f * FRANJA; if (dado(f) > .3) return { nu: 0, ll: 0, mo: 0 }; return { nu: rampa(x, 8, 62) * (1 - rampa(x, 330, 410)), ll: rampa(x, 60, 88) * (1 - rampa(x, 296, 330)), mo: rampa(x, 64, 105) * (1 - rampa(x, 310, 460)) }; }
let gp, mp; function paraguas(k) {
  gp ||= [(() => { const g = new T.SphereGeometry(.62, 8, 5, 0, 2 * PI, 0, 1.02), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (p.getY(i) - .62) * .78); g.computeVertexNormals(); return g.toNonIndexed(); })(), new T.CylinderGeometry(.011, .011, .98, 6).translate(0, -.45, 0), new T.TorusGeometry(.04, .011, 6, 10, PI).rotateZ(PI).translate(.04, -.94, 0)]; gp[0].computeVertexNormals();
  mp ||= ['#8e1f2e', '#1f4a6e', '#d9a441', '#23312c', '#2f7d6b'].map(c => new T.MeshStandardMaterial({ color: c, roughness: .55, side: T.DoubleSide })).concat(new T.MeshStandardMaterial({ color: '#3a3a3d', roughness: .4, metalness: .6 })); const g = new T.Group(); g.add(new T.Mesh(gp[0], mp[k % 5]), new T.Mesh(gp[1], mp[5]), new T.Mesh(gp[2], mp[5])); return g;
}
export class Dia {
  constructor(w) { this.w = w; this.fija = null; this.R = []; this.em = []; this.ba = []; this.e = { h: 21, ll: 0, enc: 1, ex: 1.5, en: .16, sol: 0 }; this.pr = 0; this.env = null; this.ek = -9; this.tr = 30; this.gi = 0; }
  async carga() {
    const N = ['dia', 'tarde', 'ocaso', 'noche', 'nublado'], tl = new T.TextureLoader(); this.X = {}; this.B = {};
    await Promise.all(N.map(async n => { const [t, b] = await Promise.all([terco(() => tl.loadAsync(lig(`cielo/${n}.webp`))), trae(`cielo/${n}.bin`, 'arrayBuffer')]); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; this.X[n] = t; const u = new Uint8Array(b), f = new Float32Array(256 * 128 * 3); for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) { const i = (y * 256 + x) * 4, j = ((127 - y) * 256 + x) * 3, e = 2 ** (u[i + 3] - 128) / 256; for (let k = 0; k < 3; k++) f[j + k] = u[i + k] * e; } this.B[n] = f; }));
    cielos.uN.value = this.X.nublado; this.dt = new T.DataTexture(new Uint16Array(256 * 128 * 4).fill(15360), 256, 128, T.RGBAFormat, T.HalfFloatType); this.dt.mapping = T.EquirectangularReflectionMapping; this.dt.magFilter = this.dt.minFilter = T.LinearFilter; this.calcula(); this.refleja();
  }
  /** La luz ambiental: mezcla los dos cielos del momento. Siempre es la misma textura, para no tocar ningún material */
  refleja() {
    const { a, b, k, nu, sb } = this.e, A = this.B[a], C = this.B[b], N = this.B.nublado, d = this.dt.image.data, h = T.DataUtils.toHalfFloat; for (let i = 0, j = 0; i < A.length; i += 3, j += 4) for (let q = 0; q < 3; q++) d[j + q] = h(mez(mez(A[i + q], C[i + q], k), N[i + q] * sb, nu)); this.dt.needsUpdate = true;
    const pm = this.w.pm ||= new T.PMREMGenerator(this.w.r); this.rt = pm.fromEquirectangular(this.dt, this.rt || null); this.env = this.rt.texture;
  }
  /** Arma lo que se mueve en el pueblo: cielo, lluvia, salpicaduras y sombras de la gente */
  arma(g) {
    const m = new T.ShaderMaterial({ uniforms: cielos, side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*vec4(mat3(viewMatrix)*position, 1.); gl_Position = p.xyww; }', fragmentShader: `varying vec3 vD; ${CIE}\nvoid main(){ gl_FragColor = vec4(cie(normalize(vD)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }), c = this.dom = new T.Mesh(new T.SphereGeometry(100, 32, 20), m); c.frustumCulled = false; c.renderOrder = 900; g.add(c);
    const n = this.nl = LIG.si ? 1500 : 4200, ns = this.ns = LIG.si ? 420 : 1300, sem = q => { const a = new Float32Array(q * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); return new T.InstancedBufferAttribute(a, 4); }, inst = (q, u) => { const b = new T.PlaneGeometry(1, 1), i = new T.InstancedBufferGeometry(); i.index = b.index; i.setAttribute('position', b.attributes.position); i.setAttribute('uv', b.attributes.uv); i.setAttribute('sem', sem(q)); i.instanceCount = q; return i; };
    const h0 = new T.DataTexture(new Uint8Array(4), 1, 1); h0.needsUpdate = true; const un = this.un = { uT: U.t, uR0: { value: h0 }, uR1: { value: h0 }, uG0: { value: new T.Vector4(0, 0, 1, 1) }, uG1: { value: new T.Vector4(9999, 0, 1, 1) }, uY1: num(0), uC: { value: new T.Color() }, uF: num(0) }, TE = `uniform sampler2D uR0, uR1; uniform vec4 uG0, uG1; uniform float uY1; attribute vec4 sem; uniform float uT; varying vec2 vU; varying float vA;
float te(vec2 p){ vec2 a = (p-uG1.xy)/uG1.zw, b = (p-uG0.xy)/uG0.zw; float v = 0., y = 0.; if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.){ v = texture2D(uR1,a).r; y = uY1; } else if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.) v = texture2D(uR0,b).r; return v > .985 ? 60. : v*12. - 1. + y; }`;
    const mat = (vs, fs) => new T.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `${TE}\nvoid main(){ vU = uv; vA = 1.; ${vs} }`, fragmentShader: `uniform vec3 uC; uniform float uF; varying vec2 vU; varying float vA; void main(){ ${fs}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    this.go = new T.Mesh(inst(n), mat(`float B = 24., H = 15.; vec3 c = cameraPosition; float ve = 10.5 + sem.w*3.; vec3 p; p.y = c.y + 9. - mod(sem.y*H + uT*ve + c.y, H); vec2 q = sem.xz*B + vec2(.09,.05)*(9. - p.y); p.xz = c.xz + mod(q - c.xz, B) - B*.5; float h = te(p.xz);
vec3 d = normalize(vec3(-.09,-1.,-.05)), v = p - c; float di = length(v); vec3 l = normalize(cross(d, v/di)); float an = .0045 + di*.00085; vec3 w = p + d*(position.y*(.42 + sem.w*.2)) + l*position.x*an*2.; vA = smoothstep(.7, 2.2, di)*(1. - smoothstep(9., 12., di))*(.5+.5*sem.w); if (p.y - .3 < h || di < .6) w = vec3(0., -99., 0.); gl_Position = projectionMatrix*viewMatrix*vec4(w, 1.);`, 'float a = (1. - abs(vU.x*2.-1.))*smoothstep(0.,.25,vU.y)*(1.-vU.y*.55); gl_FragColor = vec4(uC, a*vA*uF*.5);'));
    this.sa = new T.Mesh(inst(ns), mat(`float B = 17., f = uT*1.7 + sem.w*7., k = fract(f), n = floor(f); vec2 r = fract(sin(vec2(dot(sem.xy + n*.137, vec2(127.1,311.7)), dot(sem.yz + n*.211, vec2(269.5,183.3))))*43758.5453); vec2 q = cameraPosition.xz + mod(r*B - cameraPosition.xz, B) - B*.5; float h = te(q); float t = .012 + k*.06; vA = (1. - k)*(1. - smoothstep(5., 8.4, distance(q, cameraPosition.xz))); vec3 w = vec3(q.x, h + .022, q.y) + vec3(position.x, 0., position.y)*t*2.; if (h > cameraPosition.y + 1.5 || h < -.6) w = vec3(0., -99., 0.); gl_Position = projectionMatrix*viewMatrix*vec4(w, 1.);`, 'float r = length(vU*2.-1.); float a = smoothstep(.5,.78,r)*(1.-smoothstep(.82,1.,r)); gl_FragColor = vec4(uC, a*vA*uF*.55);'));
    for (const o of [this.go, this.sa]) { o.frustumCulled = false; o.visible = false; o.renderOrder = 5; g.add(o); }
    // la sombra que el sol le hace a cada quien
    const s = this.so = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(0, 0, -.5), new T.MeshBasicMaterial({ map: lienzo(64, 128, (c, W, H) => { c.filter = 'blur(3.5px)'; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(W / 2, H * .8, 14, 19, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(W / 2, H * .47, 17, 42, 0, 0, 7); c.fill(); c.beginPath(); c.arc(W / 2, H * .15, 10, 0, 7); c.fill(); }), transparent: true, depthWrite: false, color: '#000', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), 48); s.count = 0; s.frustumCulled = false; s.renderOrder = 1; s.instanceColor = null; g.add(s);
  }
  /** Cuadrícula del pueblo: cuánto cielo y sol le toca a cada medio metro y a qué altura hay techo */
  rejilla(r) {
    if (!r) return; const b = atob(r.d), n = r.nx * r.nz, G = new Uint8Array(n * 4), A = new Uint8Array(n); for (let i = 0; i < G.length; i++) G[i] = b.charCodeAt(i); for (let i = 0; i < n; i++) A[i] = G[i * 4 + 3]; r.d = null; this.R.push({ ...r, G }); const t = new T.DataTexture(A, r.nx, r.nz, T.RedFormat, T.UnsignedByteType); t.unpackAlignment = 1; t.needsUpdate = true; const k = Math.min(1, this.R.length - 1); if (k && this.casa) { this.R.splice(this.R.indexOf(this.casa), 1); this.R.push(this.casa); this.guar = [t, new T.Vector4(r.x, r.z, r.nx * r.p, r.nz * r.p)]; return; } this.un['uR' + k].value = t; this.un['uG' + k].value.set(r.x, r.z, r.nx * r.p, r.nz * r.p);
  }
  /** Mientras alguien está en su casa, la segunda cuadrícula es la de adentro */
  presta(r) {
    const u = this.un; if (this.casa) { this.R.splice(this.R.indexOf(this.casa), 1); u.uR1.value.dispose(); [u.uR1.value, u.uG1.value] = this.guar; u.uY1.value = 0; this.casa = null; } if (!r) return; if (this.R.length < 2) { this.guar = [u.uR1.value, u.uG1.value]; } else this.guar = [u.uR1.value, u.uG1.value.clone()]; const n = r.nx * r.nz; if (r.d) { const b = atob(r.d); r.G = new Uint8Array(n * 4); for (let i = 0; i < n * 4; i++) r.G[i] = b.charCodeAt(i); r.d = null; }
    const A = new Uint8Array(n); for (let i = 0; i < n; i++) A[i] = r.G[i * 4 + 3]; const t = new T.DataTexture(A, r.nx, r.nz, T.RedFormat, T.UnsignedByteType); t.unpackAlignment = 1; t.needsUpdate = true; u.uR1.value = t; u.uG1.value = new T.Vector4(r.x, r.z, r.nx * r.p, r.nz * r.p); u.uY1.value = r.y; this.R.push(this.casa = r);
  }
  olvida(s) { this.em = this.em.filter(q => !s.has(q[0])); this.ba = this.ba.filter(q => !s.has(q[0])); for (const m of s) this.ya?.delete(m); }
  /** [cielo, sol alto, sol bajo, altura del techo o del piso] */
  punto(x, z, s = [1, 1, 1, 0]) {
    for (let i = this.R.length - 1; i >= 0; i--) { const r = this.R[i], u = (x - r.x) / r.p - .5, v = (z - r.z) / r.p - .5; if (u < 0 || v < 0 || u >= r.nx - 1 || v >= r.nz - 1) continue; const a = u | 0, b = v | 0, fu = u - a, fv = v - b, G = r.G, o = (b * r.nx + a) * 4, p = o + r.nx * 4; for (let k = 0; k < 3; k++) s[k] = mez(mez(G[o + k], G[o + 4 + k], fu), mez(G[p + k], G[p + 4 + k], fu), fv) / 255; const h = G[(Math.round(v) * r.nx + Math.round(u)) * 4 + 3]; s[3] = h > 250 ? 60 : h / 255 * 12 - 1 + (r.y || 0); return s; } s[0] = s[1] = s[2] = 1; s[3] = 0; return s;
  }
  techado(x, y, z) { return this.punto(x, z, this.pt ||= [0, 0, 0, 0])[3] > y + .4; }
  /** Letreros pintados y focos: de día se ven con la luz del día y de noche como siempre */
  recoge(g, em = []) { const ya = this.ya ||= new Set(); for (const [m, n] of em) if (!ya.has(m)) { ya.add(m); this.em.push([m, m.color.clone(), n]); } g.traverse(o => { for (const m of [].concat(o.material || [])) if (m.isMeshBasicMaterial && o !== this.w.campo && !ya.has(m) && m.blending !== T.AdditiveBlending && !o.isInstancedMesh) { ya.add(m); this.ba.push([m, m.color.clone()]); } }); this.enc_ = -1; }
  calcula() {
    const s = this.fija ? this.fija[0] * HORA : RJ.s(), h = horaDe(s), c = this.fija ? { nu: this.fija[1], ll: this.fija[1], mo: this.fija[1] } : clima(s), e = this.e; let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++; const k = sua((h - K[i][0]) / (K[i + 1][0] - K[i][0])), A = E[K[i][1]], B = E[K[i + 1][1]], f = n => mez(A[n], B[n], k), v = (n, j) => mez(A[n][j], B[n][j], k), n = c.nu;
    e.h = h; e.a = K[i][1]; e.b = K[i + 1][1]; e.k = k; e.nu = n; e.ll = c.ll; e.enc = Math.max(f('enc'), n * .55); e.ex = f('ex') + n * .1; e.en = f('en'); e.sb = f('nu'); const g = (v('cie', 0) + v('cie', 1) + v('cie', 2)) / 3 * .92, sl = 1 - .95 * n;
    U.cie.value.set(...[0, 1, 2].map(j => mez(v('cie', j), g * [.95, 1, 1.07][j], n))); U.alto.value.set(...[0, 1, 2].map(j => v('alto', j) * sl)); U.bajo.value.set(...[0, 1, 2].map(j => v('bajo', j) * sl)); U.lam.value.set(f('ki'), Math.max(f('ko'), n * .45)); U.moj.value = c.mo; e.sol = U.alto.value.x + U.bajo.value.x;
    cielos.uA.value = this.X[e.a]; cielos.uB.value = this.X[e.b]; const q = f('nu'); cielos.uM.value.set(k, A.br, B.br, n); cielos.uNc.value.set(q * .96, q, q * 1.04); const F = this.w.fog_; if (F) { const w = [.27, .275, .29]; F.color.setRGB(...[0, 1, 2].map(j => mez(v('ni', j), w[j] * q * 1.25, n)), T.LinearSRGBColorSpace); F.near = mez(mez(A.le[0], B.le[0], k), 26, n * .75); F.far = mez(mez(A.le[1], B.le[1], k), 135, n * .75); const l = this.w.lejos; if (l) { /* desde el cielo se ve más lejos */ F.near = mez(F.near, 80, l); F.far = mez(F.far, 262, l); } }
  }
  tic(dt) {
    U.t.value = (U.t.value + dt) % 3600; if ((this.pr -= dt) < 0) { this.pr = this.fija ? .05 : .2; this.calcula(); const e = this.e, c = K.findIndex(q => q[0] > e.h) + e.k + e.nu * .8; if (Math.abs(c - this.ek) > (LIG.si ? .12 : .06)) { this.ek = c; this.refleja(); } if (Math.abs(e.enc - this.enc_) > .008 || Math.abs(e.ex - this.ex_) > .004) this.focos(); }
    const e = this.e, w = this.w, c = w.cam.position, ll = e.ll; w.exp = e.ex; w.e.environmentIntensity = e.en; if (w.bl) w.bl.strength = .06 + .22 * e.enc; const si = ll > .01; if (this.go.visible !== si) this.go.visible = this.sa.visible = si; if (si) { this.go.geometry.instanceCount = Math.ceil(this.nl * Math.min(1, ll * 1.1)); this.sa.geometry.instanceCount = Math.ceil(this.ns * ll); this.un.uF.value = Math.min(1, ll * 1.4); this.un.uC.value.setRGB(...[.62, .68, .76].map(q => q * mez(.3, 1.05, lim(U.cie.value.z * 1.9)))); }
    // truenos lejos
    if (ll > .5 && (this.tr -= dt) < 0) { this.tr = 45 + Math.random() * 60; if (!w.casa) w.son?.toca('trueno', this.techado(c.x, c.y, c.z) ? .02 : .05); } const te = si && this.techado(c.x, c.y, c.z); w.son?.nivel('lluvia', si && !w.casa ? ll * LLU[te ? 1 : 0] : 0, te ? 620 : 2100);
    this.gente(dt); if (w.campo) w.campo.material.color.setRGB(...[['x', 0.225], ['y', 0.288], ['z', 0.143]].map(([k, v]) => (U.cie.value[k] + U.alto.value[k] + U.bajo.value[k] * .8) * v * (1 - .4 * U.moj.value)), T.LinearSRGBColorSpace); w.agua.uniforms.uSol.value.set(U.alto.value.x + U.bajo.value.x, U.alto.value.y + U.bajo.value.y, U.alto.value.z + U.bajo.value.z).multiplyScalar(2.4); w.agua.uniforms.uDs.value.copy(U.alto.value.x > U.bajo.value.x ? SOL.alto : SOL.bajo); const d = 1 - e.enc; w.agua.uniforms.uAg.value.set(mez(.008, .02, d), mez(.022, .105, d), mez(.034, .14, d)); w.agua.uniforms.uEn.value = e.enc;
  }
  focos() {
    const { enc, ex } = this.e, d = 1 - enc, f = 1.5 / ex; this.enc_ = enc; this.ex_ = ex; const D = { e_ventana: [.4, .43, .47], e_lampara: [.95, .9, .8], e_dorado: [1.1, .72, .38] }; for (const [m, c, n] of this.em) { const q = D[n]; if (q) m.color.setRGB(mez(c.r * f, q[0], d), mez(c.g * f, q[1], d), mez(c.b * f, q[2], d)); else m.color.copy(c).multiplyScalar(f); }
    for (const [m, c] of this.ba) m.color.copy(c).multiplyScalar(f * mez(1, c.r < .3 ? 2.2 : c.r > 1 ? .66 : 1.12, d * (1 - this.e.nu * .4))); if (this.w.haz) for (const b of this.w.haz.children) b.material.opacity = .35 * enc;
  }
  /** Sombra, luz y paraguas de cada persona que anda en el pueblo */
  gente(dt) {
    const w = this.w, P = w.Z.pueblo.g, s = this.so, c = w.cam.position, L = U.alto.value.x > U.bajo.value.x ? SOL.alto : SOL.bajo, fu = lim(this.e.sol * .62), M = this.M ||= new T.Matrix4(), q = this.q ||= new T.Quaternion(), p0 = this.p0 ||= V(), es = this.es ||= V(), Y = this.Y ||= V(0, 1, 0), pt = this.p1 ||= [0, 0, 0, 0], gi = Math.atan2(L.x, L.z), la = Math.min(3.4, 1.65 * Math.hypot(L.x, L.z) / L.y); let n = 0, i = 0; this.gi++;
    for (const p of vista.gente) { i++; if (p.parent !== P || !p.visible || !p.cu) continue; const o = p.position; if ((this.gi + i) % 40 === 0 && !p.luzF) w.luzEn(o.x, o.y + 1.2, o.z + (p.luzZ || 0), 'pueblo', p.amb); const dc = Math.hypot(o.x - c.x, o.z - c.z); if (dc > 45) { if (p.pg) p.pg.visible = false; continue; }
      if (fu > .03 && n < 48 && !p.fuera) { this.punto(o.x, o.z, pt); const k = (U.alto.value.x * pt[1] + U.bajo.value.x * pt[2]) / Math.max(.01, this.e.sol); if (k > .15 && pt[3] < o.y + 1.2) { M.compose(p0.set(o.x + L.x * .12, o.y + .028, o.z + L.z * .12), q.setFromAxisAngle(Y, gi), es.set(.8, 1, la)); s.setMatrixAt(n++, M); } }
      if (!p.lleva) continue; if (this.e.ll > .1 && !p.pg) { const g = p.pg = paraguas(p.i); g.position.set(-.13, 2.14, .2); g.rotation.set(.12, 0, -.07); g.ab = 0; p.add(g); p.post.push(() => { if (g.ab > .3) p.brazo('R', p.localToWorld((p.pv ||= V()).set(-.17, 1.24, .235)), V(-.7, -1, -.3).transformDirection(p.matrixWorld), g.ab); }); }
      if (p.pg) { const g = p.pg, si = this.e.ll > .1 && this.punto(o.x, o.z, pt)[3] < o.y + 1.2; g.ab = mez(g.ab, si ? 1 : 0, amort(5, dt)); g.visible = g.ab > .04; g.scale.set(g.ab, 1, g.ab); }
    } s.count = n; if (n) { s.instanceMatrix.needsUpdate = true; s.material.opacity = fu * .8; }
  }
}
