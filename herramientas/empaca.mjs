// Comprime GLB: soldar, meshopt y texturas. node herramientas/empaca.mjs ENTRADA SALIDA [maxTextura]
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { dedup, prune, meshopt, textureCompress } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'fs';
const [, , a, b, m = '1024'] = process.argv, qp = /(recta|costa)\.glb$/.test(b) ? 16 : 14; // las zonas muy largas necesitan más precisión: con 14 el asfalto y el pasto quedan a la misma altura
 await MeshoptEncoder.ready; await MeshoptDecoder.ready;
function limpia(b) { // quita KHR_materials_specular, que Blender exporta sin imagen
  const n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)); for (const m of j.materials || []) if (m.extensions) delete m.extensions.KHR_materials_specular;
  let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc((4 - t.length % 4) % 4, 32)]); const r = b.subarray(20 + n), h = Buffer.alloc(20); b.copy(h, 0, 0, 20); h.writeUInt32LE(20 + t.length + r.length, 8); h.writeUInt32LE(t.length, 12); return new Uint8Array(Buffer.concat([h, t, r]));
}
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), d = await io.readBinary(limpia(fs.readFileSync(a)));
await d.transform(dedup({ propertyTypes: ['Accessor', 'Texture'] }), prune({ keepAttributes: true, keepLeaves: true }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+m, +m], quality: 82 }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: qp, quantizeNormal: 10, quantizeTexcoord: 14, quantizeColor: 8 }));
await io.write(b, d); console.log(b, (fs.statSync(a).size / 1048576).toFixed(1), '->', (fs.statSync(b).size / 1048576).toFixed(1), 'MB');
