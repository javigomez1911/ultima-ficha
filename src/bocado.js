// Comer se ve: la comida en la mano y tres mordidas. Sirve para ti, para tus amigos y en la calle.
import { T, V, PI, lim, sua } from './mundo.js';
const est = (c, r = .7, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o }), pz = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; };
/** La comida, en metros, con el origen donde la agarra la mano */
export function platillo(f) {
  const g = new T.Group(); if (f === 'vaso') { g.add(pz(new T.CylinderGeometry(.034, .026, .11, 22), est('#efe9dc', .35), 0, .02, 0), pz(new T.CylinderGeometry(.0355, .0355, .009, 22), est('#c0392b', .4), 0, .078, 0), pz(new T.CylinderGeometry(.0035, .0035, .09, 8), est('#d8463a', .4), .008, .115, 0)); }
  else if (f === 'cono') { const c = pz(new T.ConeGeometry(.026, .09, 18), est('#d79a4c', .85)); c.rotation.x = PI; g.add(c, pz(new T.SphereGeometry(.033, 20, 14), est('#dff0c4', .55), 0, .058, 0), pz(new T.SphereGeometry(.026, 20, 14), est('#f6c9d2', .55), 0, .095, 0)); }
  else if (f === 'elote') { const e = pz(new T.CapsuleGeometry(.023, .10, 6, 18), est('#f2cf52', .5), 0, .065, 0); g.add(e, pz(new T.CylinderGeometry(.004, .004, .11, 8), est('#d8b98a', .8), 0, -.03, 0)); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .015 + i * .004; g.add(pz(new T.SphereGeometry(.0052, 6, 5), est(i % 3 ? '#fbf6e6' : '#c23a22', .7), Math.cos(a) * .023, y, Math.sin(a) * .023)); } }
  else if (f === 'torta') { const p = est('#c98a45', .75), a = pz(new T.SphereGeometry(.048, 22, 12, 0, 7, 0, PI / 2), p, 0, .014, 0); a.scale.set(1.15, .72, 1); g.add(a, pz(new T.CylinderGeometry(.053, .048, .016, 22), p, 0, -.014, 0), pz(new T.CylinderGeometry(.054, .054, .008, 22), est('#5d3320', .8), 0, -.002, 0), pz(new T.CylinderGeometry(.057, .057, .005, 14), est('#6f9d3c', .8), 0, .006, 0), pz(new T.CylinderGeometry(.052, .052, .005, 22), est('#c7392b', .6), 0, .011, 0)); }
  else { const s = new T.Shape(); s.absarc(0, 0, .058, 0, PI); s.closePath(); for (const z of [-.013, .010]) { const t = pz(new T.ExtrudeGeometry(s, { depth: .003, bevelEnabled: false, curveSegments: 22 }), est('#e6c583', .85), 0, 0, z); t.rotation.x = z < 0 ? -.12 : .12; g.add(t); } for (let i = 0; i < 9; i++) g.add(pz(new T.DodecahedronGeometry(.0085), est(['#8f3f1e', '#a94d22', '#5c8f35', '#f0e9da'][i % 4], .8), (i - 4) * .011, .045 - Math.abs(i - 4) * .0055, .001)); g.children.forEach(o => { o.position.y -= .012; }); }
  g.traverse(o => { o.castShadow = true; }); return g;
}
/** Un plato fuerte servido: corte, papas y verdura */
export function guiso() { const g = new T.Group(), c = pz(new T.CapsuleGeometry(.024, .034, 6, 20), est('#6b3520', .55), -.012, .017, .004); c.rotation.z = PI / 2; c.rotation.y = .4; c.scale.set(.55, 1, 1.15); g.add(c); for (let i = 0; i < 4; i++) { const p = pz(new T.BoxGeometry(.007, .007, .042), est('#e3b04b', .7), .032 + i * .007, .012 + i % 2 * .005, -.022); p.rotation.y = .3 + i * .25; g.add(p); } for (let i = 0; i < 5; i++) g.add(pz(new T.SphereGeometry(.0085, 12, 9), est(i % 2 ? '#3f7a34' : '#c5402c', .6), .024 + (i % 3) * .013, .013, .024 + (i >> 1) * .008)); return g; }
const a = V(), b = V(), c = V(), fr = V(), polo = V();
/** Se lleva la comida a la boca tres veces, en cinco segundos */
export function bocado(p, f = 'taco') {
  if (!p.h || !p.parent) return; p.boc?.g.removeFromParent(); p.boc = { t: performance.now(), g: platillo(f) }; p.parent.add(p.boc.g); if (p.bocp) return; p.bocp = true;
  p.post.push(() => {
    const o = p.boc; if (!o) return; const t = (performance.now() - o.t) / 1000; if (t > 5.2) { o.g.removeFromParent(); o.g.traverse(q => q.geometry?.dispose()); p.boc = null; p.updateMatrixWorld(true); return; }
    if (o.g.parent !== p.parent) p.parent.add(o.g); p.updateMatrixWorld(true); p.h.Bip01_Head.getWorldPosition(a); fr.set(0, 0, 1).transformDirection(p.matrixWorld); c.set(1, 0, 0).transformDirection(p.matrixWorld);
    const ci = t < .4 ? 0 : t > 4.7 ? 0 : (1 - Math.cos((t - .4) / 4.3 * 3 * 2 * PI)) / 2, k = lim(t / .4) * lim((5.2 - t) / .5), boca = a.clone().addScaledVector(fr, .135); boca.y += .035; b.copy(a).addScaledVector(fr, .33).addScaledVector(c, -.10); b.y -= .30; b.lerp(boca, sua(ci));
    p.brazo('R', b.clone().addScaledVector(fr, -.02).addScaledVector(V(0, -1, 0), .05), polo.set(-.7, -1, -.2).transformDirection(p.matrixWorld), sua(k)); p.updateMatrixWorld(true); p.h.Bip01_R_Hand.getWorldPosition(a); const q = b.clone().sub(a).setLength(.085); o.g.position.copy(a).add(q); o.g.rotation.set(0, p.rotation.y, 0); o.g.scale.setScalar(k * (1 - .16 * Math.floor(lim((t - .4) / 4.3) * 3)));
  });
}
