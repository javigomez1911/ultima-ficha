// La paquetería entera, hora pico incluida, a paso rápido: dos dedos, cajas de sobra y camionetas llenas. Ninguna caja se queda trabada ni encimada. node pruebas/bandapico.mjs [turnos]
import { abre, pagina, foto, ok, mal, errores } from './nav.mjs'; const N = +(process.argv[2] || 6), b = await abre(), p = await pagina(b, 'Pico', { vp: { width: 844, height: 390 }, toque: true });
await p.tap('#solo'); await p.waitForFunction(() => UF.modo === 'juego'); await p.evaluate(() => localStorage.setItem('uf-v-cajas', 1)); await p.evaluate(() => UF.sala.accion({ a: 'trabaja', tr: 'cajas' })); await p.waitForFunction(() => UF.trab);
const r = await p.evaluate(N => {
  const C = UF.trab.t.constructor, V = UF.V, res = { banda: 9, sitio: 9, mano: 0, max: 0, pts: [], nb: [], hechas: 0, peor: '' }, rayo = q => { const o = V(q.x, 9, q.z); return { ray: { origin: o, direction: V(0, -1, 0), at: (k, v) => v.set(o.x, o.y - k, o.z) } }; };
  for (let n = 0; n < N; n++) {
    let fin = 0; const t = new C(UF.w, 0, { tr: 'cajas', son() { }, nivel() { }, aviso() { }, fin() { fin = 1; } }, 0), D = {}; let sig = 0, sd = 1;
    for (let s = 0; s < 82 * 60 && !fin; s++) {
      t.tic(1 / 60);
      for (const d in D) { const m = D[d]; m.n++; t.mueve(rayo({ x: m.a.x + (m.b.x - m.a.x) * Math.min(1, m.n / m.c), z: m.a.z + (m.b.z - m.a.z) * Math.min(1, m.n / m.c) }), +d); if (m.n >= m.c + 2) { t.sube(+d); delete D[d]; } }
      if ((sig -= 1 / 60) <= 0) { const l = t.B.filter(q => q.et === 'banda' && q.p.x > -16.6 && q.p.x < -9.2); const q = l[Math.random() * l.length | 0]; if (q) { sig = .18 + Math.random() * .5; if (q.br || !q.ok) { t.baja(rayo(q.p), 0, 9); t.sube(9); } else { const d = D[1] ? D[2] ? 0 : 2 : 1; if (d) { const k = n % 3 === 2 ? 0 : Math.random() < .9 ? q.r : (q.r + 1) % 3; /* a veces todo a la misma puerta */ t.baja(rayo(q.p), 0, d); D[d] = { a: { x: q.p.x, z: q.p.z }, b: { x: C.RUTAS[k].x, z: 15.4 }, n: 0, c: q.ti === 'fra' ? 26 : 9 }; } } } }
      const B = t.B, bx = B.filter(q => q.et === 'banda').map(q => q.p.x).sort((x, y) => x - y); res.max = Math.max(res.max, B.length);
      if (s % 5 === 0) { let j = 0; for (let i = 1; i < bx.length; i++) if (bx[i] - bx[i - 1] < .5) j++; t.jun = j ? (t.jun || 0) + 5 : 0; if (t.jun > 45) res.banda = Math.min(res.banda, 0); }
      const q = B.filter(q => q.et === 'puesta' || q.et === 'espera'); for (let i = 0; i < q.length; i++) for (let k = i + 1; k < q.length; k++) { const a = q[i], z = q[k], e = a.p.distanceTo(z.p); if (Math.abs(a.p.x - z.p.x) < .4 && Math.abs(a.p.z - z.p.z) < .3 && Math.abs(a.p.y - z.p.y) < (a.h + z.h) / 2 - .02) { res.sitio = Math.min(res.sitio, e); res.peor = `${q[i].et} ${q[k].et}`; } }
      for (const q of B) { if (q.et === 'mano' && ![...t.ag.values()].includes(q)) res.mano++; if (q.et === 'espera') res.esp = (res.esp || 0) + 1 / 60; }
    }
    res.pts.push(t.pts); res.nb.push(t.nb); res.hechas += t.hz.llena || 0; t.quita();
  } return res;
}, N); console.log(JSON.stringify(r));
ok('ninguna caja se queda trabada en el aire', r.mano === 0, r.mano); ok('en la banda ninguna se queda encima de otra', r.banda === 9); ok('en las camionetas y en el piso cada una tiene su hueco', r.sitio === 9, r.sitio + ' ' + r.peor); ok('se llenan camionetas', r.hechas > N * 2, r.hechas); ok('hubo cajas esperando', r.esp > 0, r.esp);
ok('sin errores', !errores.length, errores.join().slice(0, 400)); console.log(mal.length ? 'FALLAS' : 'TODO BIEN'); await b.close();
