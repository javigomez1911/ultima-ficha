// Abre el pueblo hacia el poniente: quita las barreras y los cuatro árboles que cerraban la Calle Mirador, sin volver a hornear la zona.
// node herramientas/recorta.mjs   (se puede correr otra vez: lo que ya no está, no lo busca)
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
for (const f of ['publico/zonas/pueblo.glb', 'publico/lig/zonas/pueblo.glb']) {
  const d = await io.read(f); let q = 0, b = 0;
  for (const n of d.getRoot().listNodes()) {
    const m = n.getMesh(), k = n.getName() + '|' + (n.getParentNode?.()?.getName() || ''); if (!m) continue; if (/concrete_road_barrier/.test(k + m.getName() + m.listPrimitives().map(p => p.getMaterial()?.getName()).join())) { b++; n.dispose(); continue; }
    const M = n.getWorldMatrix(), v = []; for (const p of m.listPrimitives()) { if (!/^(copa|tronco)$/.test(p.getMaterial()?.getName() || '')) continue; const a = p.getAttribute('POSITION'), ix = p.getIndices(), I = ix.getArray(), J = []; const X = i => { a.getElement(i, v); return [M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12], M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14]]; };
      for (let i = 0; i < I.length; i += 3) { const [x, z] = X(I[i]); if (x < -62 && Math.abs(z) < 19) { q++; continue; } J.push(I[i], I[i + 1], I[i + 2]); } if (J.length === I.length) continue; if (!J.length) { p.dispose(); continue; } ix.setArray(new I.constructor(J)); }
    if (!m.listPrimitives().length) n.dispose();
  }
  await io.write(f, d); console.log(f, 'barreras', b, 'triángulos de árbol', q, (fs.statSync(f).size / 1048576).toFixed(1), 'MB');
}
const g = 'publico/zonas/pueblo.json', D = JSON.parse(fs.readFileSync(g, 'utf8')), fu = [[-62, -9, -59.2, 9], [-70.18, 8.82, -69.82, 9.18], [-68.18, -10.18, -67.82, -9.82], [-78.18, -12.18, -77.82, -11.82], [-80.18, 13.82, -79.82, 14.18]], n = D.col.length;
D.col = D.col.filter(c => !fu.some(q => q.every((v, i) => Math.abs(v - c[i]) < .02))); fs.writeFileSync(g, JSON.stringify(D)); console.log('choques quitados', n - D.col.length);
