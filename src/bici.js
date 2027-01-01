// La bici de renta, hecha pieza por pieza, y cómo la pedalea una persona. Mira hacia +z; el origen está en el piso, al centro.
import { T, V, PI, lim, mez, lienzo } from './mundo.js'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
/** Radio de la llanta, ejes, centro de los pedales, largo de la biela, cadera y manos de quien va arriba */
export const RA = .335, EJE = [[0, RA, .56], [0, RA, -.53]], PED = [0, .29, .03], BIE = .165, CAD = [0, .985, -.205], MAN = [.265, 1.086, .218];
const TEAL = '#147a6c', CREMA = '#efe4cc', CUERO = '#6b3f24', NEGRO = '#17181a', PIV = V(0, .8, .372), EJD = V(0, .964, -.265).normalize();
const o3 = new T.Object3D();
/** Junta piezas por material: así una bici entera se dibuja en unas cuantas llamadas */
class Arma {
  constructor() { this.l = {}; }
  pon(m, g, col = '#ffffff', x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const q = g.index ? g.toNonIndexed() : g; o3.position.set(x, y, z); o3.rotation.set(rx, ry, rz); o3.scale.setScalar(1); o3.updateMatrix(); q.applyMatrix4(o3.matrix); const c = new T.Color(col), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); q.setAttribute('color', new T.BufferAttribute(a, 3)); q.deleteAttribute('uv'); (this.l[m] ??= []).push(q); return this; }
  tubo(m, P, r, col, seg = 12, lad = 8) { return this.pon(m, new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => V(...p))), seg, r, lad), col); }
  /** Un tubo recto de a a b */
  vara(m, a, b, r, col, lad = 8) { const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new T.CylinderGeometry(r, r, d.length(), lad); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); const c = A.add(B).multiplyScalar(.5); return this.pon(m, g, col, c.x, c.y, c.z); }
  fin(t) { const o = {}; for (const m in this.l) { o[m] = mergeGeometries(this.l[m]); if (t) o[m].translate(...t); o[m].computeBoundingSphere(); } return o; }
}
let GEO = null, MAT = null;
function materiales() { return MAT ??= { pi: new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .34, clearcoat: .9, clearcoatRoughness: .12 }), cr: new T.MeshStandardMaterial({ vertexColors: true, roughness: .24, metalness: .9 }), ma: new T.MeshStandardMaterial({ vertexColors: true, roughness: .78 }), lu: new T.MeshStandardMaterial({ vertexColors: true, emissive: '#fff0cc', emissiveIntensity: .9, roughness: .3 }), pl: new T.MeshStandardMaterial({ roughness: .5, map: placa() }) }; }
const placa = () => lienzo(256, 128, (g, W, H) => { g.fillStyle = CREMA; g.fillRect(0, 0, W, H); g.fillStyle = TEAL; g.fillRect(0, 0, W, 30); g.fillStyle = '#123'; g.textAlign = 'center'; g.fillStyle = CREMA; g.font = '800 20px Letra'; g.fillText('BICIS', W / 2, 23); g.fillStyle = TEAL; g.font = '48px Titulo'; g.fillText('Mirador', W / 2, 88); });
function geometrias() {
  if (GEO) return GEO;
  // --- cuadro: un solo tubo grueso que baja en curva, para subirse sin levantar la pierna
  const c = new Arma(); c.tubo('pi', [[0, .74, .388], [0, .52, .29], [0, .36, .15], PED], .027, TEAL, 18, 10); c.tubo('pi', [[0, .86, .358], [0, .66, .25], [0, .53, .09], [0, .5, -.06]], .019, TEAL, 16, 8); c.vara('pi', PED, [0, .8, -.172], .019, TEAL, 10); c.vara('cr', [0, .78, -.164], [0, .885, -.206], .0135, '#d9dde0'); c.vara('pi', [0, .7, .4], [0, .905, .344], .026, TEAL, 12); c.pon('cr', new T.CylinderGeometry(.033, .033, .09, 14).rotateZ(PI / 2), '#aeb4b8', ...PED);
  for (const s of [-1, 1]) { c.tubo('pi', [[s * .03, .29, 0], [s * .058, .3, -.2], [s * .06, RA, -.53]], .0105, TEAL, 8, 6); c.vara('pi', [s * .018, .74, -.155], [s * .06, RA, -.53], .009, TEAL, 6); c.pon('cr', new T.CylinderGeometry(.014, .014, .02, 8).rotateZ(PI / 2), '#c9ced2', s * .068, RA, -.53); c.vara('cr', [s * .062, RA, -.53], [s * .07, .735, -.62], .0045, '#c9ced2', 5); }
  // guardafango y parrilla
  const arco = (r, t, a0, a1, w) => { const s = new T.Shape(); s.absarc(0, 0, r, a0, a1, false); s.absarc(0, 0, r - t, a1, a0, true); const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: .003, bevelThickness: .004, bevelSegments: 1, curveSegments: 22 }); return g.translate(0, 0, -w / 2).rotateY(-PI / 2); };
  c.pon('pi', arco(.376, .007, .2, 2.95, .052), CREMA, 0, RA, -.53); for (const s of [-1, 1]) c.vara('cr', [s * .07, .735, -.3], [s * .07, .735, -.82], .0055, '#c9ced2', 5); for (const z of [-.34, -.46, -.58, -.7, -.81]) c.vara('cr', [-.07, .735, z], [.07, .735, z], .0045, '#c9ced2', 5); c.vara('cr', [0, .735, -.32], [0, .72, -.15], .0055, '#c9ced2', 5);
  // tapacadena: la silueta que envuelve el plato y el piñón
  { const s = new T.Shape(), a = [PED[2], .29, .108], b = [-.53, RA, .05]; s.absarc(a[0], a[1], a[2], -PI / 2 + .08, PI / 2 + .1, false); s.lineTo(b[0], b[1] + b[2]); s.absarc(b[0], b[1], b[2], PI / 2, PI * 1.5, false); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .006, bevelThickness: .005, bevelSegments: 2, curveSegments: 16 }); g.rotateY(-PI / 2); c.pon('pi', g, CREMA, -.066, 0, 0); } // la cadena va del lado derecho
  // asiento de cuero con su remate
  { const g = new T.SphereGeometry(1, 22, 12, 0, 7, 0, PI * .62), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = lim((z + .55) / 1.35), w = mez(.108, .03, f * f * (3 - 2 * f)); p.setXYZ(i, x * w, y * .034 - .012 * (1 - z * z) + (z > .7 ? -.006 : 0), z * .148); } g.computeVertexNormals(); c.pon('ma', g, CUERO, 0, .915, -.222, -.05); c.pon('ma', new T.BoxGeometry(.05, .016, .15), NEGRO, 0, .892, -.215); }
  c.pon('ma', new T.BoxGeometry(.07, .05, .02), '#a3141a', 0, .69, -.9 + .055);
  // --- lo que gira con el manubrio
  const f = new Arma(); for (const s of [-1, 1]) f.tubo('pi', [[s * .04, .7, .4], [s * .052, .55, .45], [s * .05, .42, .505], [s * .047, RA, .56]], .012, TEAL, 10, 7); f.pon('pi', new T.BoxGeometry(.11, .035, .05), TEAL, 0, .705, .4, .27); f.pon('pi', arco(.376, .007, .55, 2.55, .052), CREMA, 0, RA, .56); f.vara('cr', [0, .9, .345], [0, 1.045, .304], .015, '#d9dde0');
  for (const s of [-1, 1]) { f.tubo('cr', [[0, 1.045, .306], [s * .09, 1.062, .322], [s * .165, 1.085, .298], [s * .225, 1.09, .248], [s * .312, 1.082, .183]], .0105, '#d9dde0', 16, 7); f.vara('ma', [s * .212, 1.09, .257], [s * .318, 1.082, .178], .0165, CUERO, 10); f.tubo('cr', [[s * .195, 1.08, .288], [s * .245, 1.066, .268], [s * .3, 1.06, .222]], .004, '#c9ced2', 6, 5); f.pon('cr', new T.CylinderGeometry(.016, .016, .012, 8).rotateZ(PI / 2), '#aeb4b8', s * .058, RA, .56); }
  f.pon('cr', new T.SphereGeometry(.026, 14, 8, 0, 7, 0, PI / 2), '#e6e9eb', -.17, 1.103, .29); f.pon('ma', new T.CylinderGeometry(.027, .027, .006, 14), NEGRO, -.17, 1.102, .29);
  // canasta de varilla
  { const w = .165, d0 = .42, d1 = .7, y0 = .84, y1 = 1.03, k = NEGRO, e = .006; for (const y of [y0, .9, .965, y1]) { const q = (y - y0) / (y1 - y0) * .022, g = y === y1 ? .011 : e; for (const s of [-1, 1]) f.pon('ma', new T.BoxGeometry(g, g, d1 - d0 + q), k, s * (w + q), y, (d0 + d1 + q) / 2); f.pon('ma', new T.BoxGeometry((w + q) * 2, g, g), k, 0, y, d0); f.pon('ma', new T.BoxGeometry((w + q) * 2, g, g), k, 0, y, d1 + q); } for (let i = 0; i <= 6; i++) { const x = -w + i * w / 3, u = x / w * .022; f.vara('ma', [x, y0, d0], [x + u, y1, d0], .0026, k, 4); f.vara('ma', [x, y0, d1], [x + u, y1, d1 + .022], .0026, k, 4); f.pon('ma', new T.BoxGeometry(.005, .005, d1 - d0), k, x, y0, (d0 + d1) / 2); } for (let i = 1; i < 6; i++) { const z = d0 + i * (d1 - d0) / 6; for (const s of [-1, 1]) f.vara('ma', [s * w, y0, z], [s * (w + .022), y1, z], .0026, k, 4); } }
  f.pon('cr', new T.CylinderGeometry(.036, .03, .05, 16).rotateX(PI / 2), '#c9ced2', 0, .755, .5); f.pon('lu', new T.CylinderGeometry(.031, .031, .008, 16).rotateX(PI / 2), '#fff6e0', 0, .755, .527);
  // --- rueda y bielas, centradas en su eje
  const r = new Arma(); r.pon('ma', new T.TorusGeometry(RA - .021, .021, 9, 40).rotateY(PI / 2), NEGRO); r.pon('ma', new T.TorusGeometry(RA - .024, .0222, 5, 40).rotateY(PI / 2).scale(.99, .985, .985), '#c9b48c'); r.pon('cr', new T.TorusGeometry(RA - .05, .011, 6, 40).rotateY(PI / 2), '#d3d8db'); r.pon('cr', new T.CylinderGeometry(.02, .02, .086, 12).rotateZ(PI / 2), '#b9bfc3'); for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI, b = a + (i % 4 < 2 ? .16 : -.16), s = i % 2 ? .034 : -.034, R = RA - .055; r.vara('cr', [s, Math.cos(b) * .018, Math.sin(b) * .018], [0, Math.cos(a) * R, Math.sin(a) * R], .0017, '#dfe3e6', 3); }
  const b = new Arma(); b.pon('cr', new T.TorusGeometry(.088, .006, 5, 30).rotateY(PI / 2), '#aeb4b8', -.052); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; b.vara('cr', [-.052, 0, 0], [-.052, Math.cos(a) * .086, Math.sin(a) * .086], .006, '#aeb4b8', 5); } for (const s of [-1, 1]) { b.vara('cr', [s * .088, 0, 0], [s * .094, s * BIE, 0], .0105, '#d3d8db', 7); b.vara('cr', [s * .04, 0, 0], [s * .1, 0, 0], .014, '#d3d8db', 8); }
  const p = new Arma(); p.pon('ma', new T.BoxGeometry(.092, .02, .085), NEGRO); p.pon('ma', new T.BoxGeometry(.03, .021, .0855), '#d98a1e', .028);
  const pa = new Arma(); pa.vara('cr', [-.045, .3, -.06], [-.17, .012, .03], .009, '#aeb4b8', 7); pa.pon('ma', new T.BoxGeometry(.04, .014, .07), NEGRO, -.178, .008, .035);
  return GEO = { cu: c.fin(), fr: f.fin([-PIV.x, -PIV.y, -PIV.z]), ru: r.fin(), bi: b.fin(), pe: p.fin(), pa: pa.fin() };
}
const junta = (g, o) => { const M = materiales(); for (const m in o) { const q = new T.Mesh(o[m], M[m]); q.castShadow = m !== 'lu'; q.receiveShadow = true; g.add(q); } return g; };
/** Una bici completa que se mueve: ruedas, manubrio y pedales */
export class Bici {
  constructor(w) {
    const G = geometrias(); this.w = w; this.g = new T.Group(); this.g.rotation.order = 'YXZ'; junta(this.g, G.cu); this.fr = junta(new T.Group(), G.fr); this.fr.position.copy(PIV); this.ru = EJE.map(() => junta(new T.Group(), G.ru)); this.ru[0].position.set(...EJE[0]).sub(PIV); this.ru[1].position.set(...EJE[1]); this.fr.add(this.ru[0]); this.bi = junta(new T.Group(), G.bi); this.bi.position.set(...PED); this.pe = [-1, 1].map(() => junta(new T.Group(), G.pe)); this.pa = junta(new T.Group(), G.pa);
    const pl = new T.Mesh(new T.PlaneGeometry(.2, .1), materiales().pl); pl.position.set(0, .94, .727).sub(PIV); pl.rotation.x = -.08; this.fr.add(pl); this.pl = pl; this.g.add(this.fr, this.ru[1], this.bi, ...this.pe, this.pa); w.Z.pueblo.g.add(this.g); this.fa = 0; this.gi = 0; this.st = 0; this.ap = 1; this.mu(0);
  }
  /** Mueve ruedas, manubrio y pedales. v: velocidad; st: vuelta; ped: si va pedaleando */
  mueve(dt, v, st, ped) { this.gi += v / RA * dt; if (ped) this.fa += v / 6.3 * 2 * PI * dt; this.st = st; this.mu(); }
  mu() { for (const r of this.ru) r.rotation.x = this.gi; this.fr.quaternion.setFromAxisAngle(EJD, this.st); this.bi.rotation.x = this.fa; this.pe.forEach((p, i) => { const q = this.pedal(i); p.position.set(q[0], q[1], q[2]); }); }
  /** Dónde va el pedal izquierdo (1) o el derecho (0), en medidas de la bici. La mano derecha queda hacia -x */
  pedal(i) { const s = i ? 1 : -1, a = this.fa; return [s * .145, PED[1] + s * BIE * Math.cos(a), PED[2] + s * BIE * Math.sin(a)]; }
  /** La deja en un punto de la calle. y y cab salen del piso bajo cada rueda */
  pon(x, z, g, lad = 0, dt = 1) { const s = Math.sin(g), c = Math.cos(g), a = this.w.piso(x + s * .5, z + c * .5, 1), b = this.w.piso(x - s * .5, z - c * .5, 1), k = dt >= 1 ? 1 : 1 - Math.exp(-13 * dt); this.y = mez(this.y ?? (a + b) / 2, (a + b) / 2, k); this.cab = mez(this.cab ?? 0, Math.atan2(b - a, 1.05), k); this.g.position.set(x, this.y, z); this.g.rotation.set(this.cab, g, lad); }
  /** Parada con su pata */
  parada(x, z, g) { this.y = this.cab = undefined; this.pa.visible = true; this.st = .32; this.mu(); this.pon(x, z, g, .075); }
  quita() { this.g.removeFromParent(); this.pl.geometry.dispose(); }
}
/** Estación: bicis paradas que se dibujan todas juntas. L: matrices */
export function fila(L) { const G = geometrias(), M = materiales(), g = new T.Group(), m = new T.Matrix4(), q = new T.Matrix4(), pon = (o, loc) => { for (const k in o) { const I = new T.InstancedMesh(o[k], M[k], L.length); I.castShadow = k !== 'lu'; I.receiveShadow = true; L.forEach((l, i) => I.setMatrixAt(i, m.multiplyMatrices(l, loc))); I.computeBoundingSphere(); g.add(I); } }, tr = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z); pon(G.cu, q.identity()); const fr = tr(PIV.x, PIV.y, PIV.z); pon(G.fr, fr); pon(G.ru, tr(...EJE[0])); pon(G.ru, tr(...EJE[1])); const gi = new T.Matrix4().makeRotationX(2.1); pon(G.bi, tr(...PED).multiply(gi)); for (const s of [-1, 1]) pon(G.pe, tr(s * .145, PED[1] + s * BIE * Math.cos(2.1), PED[2] + s * BIE * Math.sin(2.1))); const I = new T.InstancedMesh(new T.PlaneGeometry(.2, .1), M.pl, L.length); L.forEach((l, i) => I.setMatrixAt(i, m.multiplyMatrices(l, tr(0, .94, .727)))); g.add(I); return g; }
/* ---------- quien va arriba ---------- */
const a1 = V(), a2 = V(), a3 = V(), a4 = V(), qq = new T.Quaternion();
/** Sienta a la persona p en la bici b. Se recalcula cada vez que se mueve su cuerpo */
export function monta(p, b) { p.bic = b; p.rotation.order = 'YXZ'; if (!p.bm) { p.bm = true; p.post.push(q => { if (q.bic) cuerpo(q, q.bic); }); } }
export function desmonta(p) { if (!p.bic) return; p.bic = null; p.rotation.set(0, p.rotation.y, 0); p.agarre.R = p.agarre.L = 0; }
/** Se llama antes de p.tic(): la pone encima y en pose */
export function sigue(p, b) { p.pon('sentado', { si: true, fade: .2 }); p.a.v = .6; p.rotation.copy(b.g.rotation); p.agarre.R = p.agarre.L = .85; p.position.copy(b.g.position); if (p.pel) { const k = b.ap; p.position.add(a1.set(mez(CAD[0], .05, k), mez(CAD[1], .9, k), mez(CAD[2], .015, k)).sub(p.pel).applyQuaternion(b.g.quaternion)); } p.updateMatrixWorld(true); }
function cuerpo(p, b) {
  const g = b.g; g.updateMatrixWorld(true); const pel = p.h.Bip01_Pelvis.getWorldPosition(a1); p.pel = p.worldToLocal(pel.clone()); const k = b.ap, loc = (x, y, z) => g.localToWorld(V(x, y, z)), dir = (x, y, z) => V(x, y, z).applyQuaternion(g.quaternion);
  { const hi = loc(mez(CAD[0], .05, k), mez(CAD[1], .9, k), mez(CAD[2], .015, k)), d = hi.sub(p.h.Bip01_Pelvis.getWorldPosition(a2)); p.position.add(d); p.updateMatrixWorld(true); }
  const es = p.h.Bip01_Spine; if (es) p.gira(es, qq.setFromAxisAngle(dir(1, 0, 0), mez(.2, .08, k)));
  for (const [l, s, i] of [['R', -1, 0], ['L', 1, 1]]) {
    const q = b.pedal(i), y = b.g.position.y, pi = loc(q[0] * .82, q[1] + .1, q[2] - .105); let t = pi, f = dir(s * .07, -.16, 1);
    if (k > .01 && s > 0) { const su = loc(.245, 0, .03); su.y = y + .1; t = pi.lerp(su, k); f = dir(.16, mez(-.16, -.28, k), 1); }
    dos(p, `Bip01_${l}_Thigh`, `Bip01_${l}_Calf`, `Bip01_${l}_Foot`, t, dir(s * .16, .25, 1)); const F = p.h[`Bip01_${l}_Foot`], O = p.h[`Bip01_${l}_Toe0`]; if (F && O) { const A = F.getWorldPosition(a3), B = O.getWorldPosition(a4).sub(A).normalize(); p.gira(F, qq.setFromUnitVectors(B, f.normalize().setY(f.y - .42).normalize())); }
  }
  // las manos agarran los puños, que abren hacia afuera: dedos al frente y abajo, índice del lado del centro
  b.fr.updateMatrixWorld(true); const qf = b.fr.getWorldQuaternion(new T.Quaternion()); for (const [l, s] of [['R', -1], ['L', 1]]) { const F = V(s * .55, -.3, .78).normalize().applyQuaternion(qf), S = V(-s * .8, .06, .6).normalize().applyQuaternion(qf), q = b.fr.localToWorld(V(s * MAN[0], MAN[1], MAN[2]).sub(PIV)).addScaledVector(F, -.078).addScaledVector(dir(0, 1, 0), .022); p.brazo(l, q, dir(s * .8, -1, -.5)); mano(p, l, F, S); }
}
const ma1 = new T.Matrix4(), ma2 = new T.Matrix4(), base = (m, f, s) => { const n = f.clone().cross(s).normalize(), t = n.clone().cross(f).normalize(); return m.makeBasis(f, t, n); };
/** Voltea la mano: F es hacia dónde van los dedos y S va del meñique al índice */
function mano(p, l, F, S) {
  const H = p.h[`Bip01_${l}_Hand`], a = p.h[`Bip01_${l}_Finger1`], m = p.h[`Bip01_${l}_Finger2`], z = p.h[`Bip01_${l}_Finger4`] || p.h[`Bip01_${l}_Finger3`]; if (!H || !a || !m || !z) return; const o = H.getWorldPosition(V()), f = m.getWorldPosition(V()).sub(o).normalize(), s = a.getWorldPosition(V()).sub(z.getWorldPosition(V()));
  base(ma1, F, S).multiply(base(ma2, f, s).transpose()); p.gira(H, qq.setFromRotationMatrix(ma1));
}
/** Dobla dos huesos para que la punta llegue a un lugar; polo es hacia dónde apunta la rodilla */
function dos(p, na, nb, nc, obj, polo) {
  const A = p.h[na], B = p.h[nb], C = p.h[nc]; if (!A || !B || !C) return; const a = A.getWorldPosition(V()), b = B.getWorldPosition(V()), c = C.getWorldPosition(V()), l1 = a.distanceTo(b), l2 = b.distanceTo(c), d = obj.clone().sub(a), L = Math.min(d.length(), (l1 + l2) * .997); d.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), q = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(), E = a.clone().addScaledVector(d, x).addScaledVector(q, y);
  p.gira(A, qq.setFromUnitVectors(b.sub(a).normalize(), E.clone().sub(a).normalize())); const b2 = B.getWorldPosition(V()), c2 = C.getWorldPosition(V()); p.gira(B, qq.setFromUnitVectors(c2.sub(b2).normalize(), a.addScaledVector(d, L).sub(b2).normalize()));
}
