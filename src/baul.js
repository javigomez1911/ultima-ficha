// El baúl de la casa: madera, herrajes y lo que tengas guardado adentro. Aquí sólo se ve y se abre; el dinero lo lleva quien reparte.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { T, PI, lienzo, lim, mez } from './mundo.js';
/** Dónde está en cada casa [x, z, hacia dónde abre]: junto a una pared, donde no estorba a ningún mueble de ningún nivel */
export const LUGAR = { estudio: [3.81, -1.4, -PI / 2], depto: [1.78, 3.21, PI], loft: [-5.6, -.52, 0], resi: [-6.6, -5.12, 0], casa: [-4, -4.82, 0], suite: [-5.6, -2.62, 0], mansion: [-11.61, -5.1, PI / 2] };
export const AN = .8, FO = .46; const AL = .3, R = FO / 2;
const malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
/** Lo que cuelga directo del grupo y comparte material queda en una sola pieza: se ve igual y se dibuja de un golpe */
const funde = G => { const M = new Map(); for (const o of G.children) if (o.isMesh) (M.get(o.material) || M.set(o.material, []).get(o.material)).push(o); for (const [m, l] of M) { const g = mergeGeometries(l.map(o => { o.updateMatrix(); const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return q.applyMatrix4(o.matrix); })), n = l.find(o => o.name)?.name; for (const o of l) { o.removeFromParent(); o.geometry.dispose(); } const o = malla(g, m); if (n) o.name = n; G.add(o); } };
/** Muchas piezas iguales en una sola llamada. L: [x, y, z, rx, ry, rz] */
const varias = (g, m, L) => { const o = new T.InstancedMesh(g, m, L.length), d = new T.Object3D(); L.forEach(([x, y, z, a, b, c], i) => { d.position.set(x, y, z); d.rotation.set(a, b, c); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); return o; };
/** Duelas de nogal con su veta, sus juntas y el desgaste de las orillas */
const madera = () => lienzo(512, 256, (g, W, H) => {
  let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647; for (let d = 0; d < 4; d++) { const y0 = d * H / 4, l = 25 + az() * 9; g.fillStyle = `hsl(${22 + az() * 6} 46% ${l}%)`; g.fillRect(0, y0, W, H / 4);
    for (let i = 0; i < 26; i++) { const y = y0 + az() * H / 4, a = .6 + az() * 2.4, f = az() * 6, c = az() < .6 ? '20,9,4' : '150,98,58'; g.strokeStyle = `rgba(${c},${.1 + az() * .2})`; g.lineWidth = .6 + az() * 1.6; g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, y + Math.sin(x * .013 + f) * a * 2 + Math.sin(x * .041 + f * 2) * a * .6); g.stroke(); }
    for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(214,160,104,${.05 + az() * .09})`; g.fillRect(az() * W, y0 + (az() < .5 ? 3 : H / 4 - 6), 20 + az() * 70, 2.4); }
    g.fillStyle = 'rgba(8,4,2,.85)'; g.fillRect(0, y0, W, 2.6); g.fillStyle = 'rgba(226,178,126,.2)'; g.fillRect(0, y0 + 2.6, W, 1.6); }
});
/** Un fajo por arriba: billetes con su banda de papel */
const fajo = () => lienzo(256, 128, (g, W, H) => { g.fillStyle = '#7f9c86'; g.fillRect(0, 0, W, H); g.strokeStyle = '#46604f'; g.lineWidth = 3; g.strokeRect(8, 8, W - 16, H - 16); g.strokeStyle = 'rgba(40,66,52,.35)'; g.lineWidth = 1; for (let i = 0; i < 20; i++) { g.beginPath(); for (let x = 12; x <= W - 12; x += 6) g.lineTo(x, H / 2 + Math.sin(x * .09 + i * .5) * (6 + i * 2.1)); g.stroke(); } g.fillStyle = '#3f5a49'; g.font = '800 30px Letra'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('500', 18, 30); g.textAlign = 'right'; g.fillText('500', W - 18, H - 28); g.fillStyle = '#efe6d2'; g.fillRect(W / 2 - 21, 0, 42, H); g.fillStyle = '#9a3326'; g.fillRect(W / 2 - 21, 0, 4, H); g.fillRect(W / 2 + 17, 0, 4, H); });
export class Baul {
  /** z: la casa ya puesta. k: cuál es */
  constructor(z, k) {
    const [x, zz, g] = LUGAR[k], G = this.g = new T.Group(); G.position.set(x, 0, zz); G.rotation.y = g; this.ab = 0; this.va = 0; this.n = -1; this.tiembla = 0;
    const tx = this.tx = madera(), tf = this.tf = fajo(); for (const t of [tx, tf]) { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; } tx.wrapS = tx.wrapT = T.RepeatWrapping;
    const M = this.M = { ma: new T.MeshStandardMaterial({ map: tx, roughness: .62 }), fi: new T.MeshStandardMaterial({ color: '#2b2724', roughness: .42, metalness: .85 }), la: new T.MeshStandardMaterial({ color: '#b98b3c', roughness: .28, metalness: .95 }), te: new T.MeshStandardMaterial({ color: '#571a22', roughness: .95, side: T.DoubleSide }), bi: new T.MeshStandardMaterial({ map: tf, roughness: .85 }), ca: new T.MeshStandardMaterial({ color: '#b9c3b2', roughness: .9 }), or: new T.MeshStandardMaterial({ color: '#d8a63c', roughness: .25, metalness: 1 }) };
    const caja = (a, h, f, m, X, Y, Z, q = G) => { const o = malla(new T.BoxGeometry(a, h, f), m, X, Y, Z); q.add(o); return o; }, t = .024, P = .035;
    /* la caja: cuatro tablas y el piso, para que al abrir se vea el fondo */
    caja(AN, AL, t, M.ma, 0, P + AL / 2, R - t / 2); caja(AN, AL, t, M.ma, 0, P + AL / 2, -R + t / 2); for (const s of [-1, 1]) caja(t, AL, FO - t * 2, M.ma, s * (AN / 2 - t / 2), P + AL / 2, 0); caja(AN - t * 2, .02, FO - t * 2, M.te, 0, P + .012, 0);
    for (const [a, f, X, Z] of [[AN - t * 2 - .002, .004, 0, R - t - .003], [AN - t * 2 - .002, .004, 0, -R + t + .003], [.004, FO - t * 2, AN / 2 - t - .003, 0], [.004, FO - t * 2, -AN / 2 + t + .003, 0]]) caja(a, AL - .01, f, M.te, X, P + AL / 2, Z);
    for (const s of [-1, 1]) for (const q of [-1, 1]) { caja(.07, .035, .07, M.fi, s * (AN / 2 - .045), .0175, q * (R - .045)); caja(.05, AL + .004, .006, M.fi, s * (AN / 2 - .022), P + AL / 2, q * (R + .002)); caja(.006, AL + .004, .05, M.fi, s * (AN / 2 + .002), P + AL / 2, q * (R - .022)); }
    for (const s of [-1, 1]) { caja(.042, AL + .004, .007, M.fi, s * .19, P + AL / 2, R + .002); for (const y of [.06, .15, .24]) G.add(malla(new T.SphereGeometry(.008, 10, 8), M.la, s * .19, P + y, R + .006)); const as = malla(new T.TorusGeometry(.05, .008, 8, 20, PI), M.la, s * (AN / 2 + .012), P + .2, 0); as.rotation.set(PI, PI / 2, 0); G.add(as); }
    caja(.1, .11, .012, M.la, 0, P + AL - .065, R + .005); G.add(malla(new T.CylinderGeometry(.011, .011, .006, 16).rotateX(PI / 2), M.fi, 0, P + AL - .07, R + .012)); caja(.008, .026, .006, M.fi, 0, P + AL - .084, R + .012);
    /* la tapa de medio punto gira en su bisagra de atrás */
    const L = this.tapa = new T.Group(); L.position.set(0, P + AL + .002, -R); G.add(L); const B = .62, arco = (an, e, m, X) => { const o = malla(new T.CylinderGeometry(R + e, R + e, an, 30, 1, true, 0, PI).rotateZ(PI / 2).rotateX(0), m, X, 0, R); o.scale.y = B; L.add(o); return o; };
    M.ta = M.ma.clone(); M.ta.side = T.FrontSide; arco(AN, 0, M.ta, 0).name = 'tapa'; M.ad = M.te; arco(AN - .01, -.014, M.ad, 0); for (const X of [-AN / 2 + .022, -.19, .19, AN / 2 - .022]) arco(.046, .004, M.fi, X);
    for (const s of [-1, 1]) { const f = new T.Shape(); f.absarc(0, 0, R, 0, PI, false); f.closePath(); const o = malla(new T.ExtrudeGeometry(f, { depth: .02, bevelEnabled: false, curveSegments: 24 }).rotateY(PI / 2), M.ma, s > 0 ? AN / 2 - .02 : -AN / 2, 0, R); o.scale.y = B; L.add(o); }
    caja(.062, .1, .01, M.la, 0, -.018, FO + .012, L); caja(.07, .012, .02, M.fi, 0, .03, FO + .01, L);
    funde(L); funde(G); this.den = new T.Group(); this.den.position.y = P + .024; G.add(this.den); z.g.add(G); z.g.updateMatrixWorld(true);
  }
  /** Lo que se ve adentro, según lo guardado: desde unas monedas hasta los fajos al ras */
  pon(v) {
    const n = v < 200 ? 0 : Math.min(24, Math.ceil((Math.log10(v) - 2.2) * 5)); if (n === this.n) return; this.n = n; this.vacia(); if (!n) return; const a = .155, h = .042, f = .078, F = [], cara = q => { const g = new T.BoxGeometry(a, h, f), x = [...g.index.array]; g.clearGroups(); g.setIndex(q.flatMap(c => x.slice(c * 6, c * 6 + 6))); return g; };
    for (let i = 0; i < n; i++) { const c = i % 12; F.push([-.255 + (c % 4) * .17, h / 2 + Math.floor(i / 12) * (h + .002), -.115 + Math.floor(c / 4) * .1, 0, Math.sin(i * 7.3) * .09, 0]); }
    this.den.add(varias(cara([0, 1, 4, 5]), this.M.ca, F), varias(cara([2, 3]), this.M.bi, F)); /* los cantos del papel y, arriba y abajo, el billete */
    const mo = []; for (let i = 0; i < Math.min(26, 6 + n); i++) mo.push([.2 + Math.sin(i * 2.4) * .045 * Math.sqrt(i % 9), Math.ceil(n / 12) * (h + .002) + .004 + (i % 4) * .004, .1 + Math.cos(i * 2.4) * .03 * Math.sqrt(i % 9), Math.sin(i * 3.1) * .25, 0, Math.cos(i * 5.7) * .25]); this.den.add(varias(new T.CylinderGeometry(.017, .017, .004, 18), this.M.or, mo));
  }
  vacia() { const g = new Set(); this.den.traverse(o => { if (o.geometry) g.add(o.geometry); o.dispose?.(); }); this.den.clear(); for (const x of g) x.dispose(); }
  tic(dt) { this.ab = mez(this.ab, this.va, 1 - Math.exp(-dt * 5)); this.tapa.rotation.x = -lim(this.ab) * 1.22 - (this.tiembla > 0 ? Math.abs(Math.sin(performance.now() * .021)) * .035 : 0); }
  quita() { this.g.removeFromParent(); this.vacia(); this.g.traverse(o => o.geometry?.dispose()); for (const k in this.M) this.M[k].dispose(); this.tx.dispose(); this.tf.dispose(); }
}
