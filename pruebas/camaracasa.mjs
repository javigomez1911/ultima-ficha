// La cámara dentro de las casas: nunca pasa el techo, el piso ni los muros, en ningún cuarto ni dirección. node pruebas/camaracasa.mjs 844x390 depto
import { abre, pagina, foto } from './nav.mjs'; const [W, H] = (process.argv[2] || '844x390').split('x').map(Number), casas = (process.argv[3] || 'depto,casa').split(','), b = await abre(), p = await pagina(b, 'Cam', { vp: { width: W, height: H }, toque: W < 1000 }), es = t => p.waitForTimeout(t); let mal = 0; const di = (ok, t) => { ok || mal++; console.log(ok ? 'BIEN' : 'MAL ', t); };
await es(1200); await p.click('#solo'); await p.waitForFunction(() => UF.modo === 'juego'); await es(1500); await p.evaluate(() => { const j = UF.sala.P.J[UF.yo]; j.fichas = 1e9; j.pesos = 1e9; j.fa = 9e6; });
for (const k of casas) {
  await p.evaluate(k => { UF.sala.accion({ a: 'casa', o: 'compra', k }); UF.sala.accion({ a: 'casa', o: 'entra', k }); }, k); await p.waitForFunction(() => UF.w.casa && UF.Y.ck, null, { timeout: 40000 }); await es(1500); await p.evaluate(() => document.querySelectorAll('.cob').forEach(q => q.remove()));
  const r = await p.evaluate(async () => {
    const { w, Y } = UF, D = w.casa.D, R = D.rej, ma = [], cu = f => new Promise(q => requestAnimationFrame(q)), P = [], alt = D.y + D.alto; let n = 0, min = 9; const paso = R.nx * R.p > 20 ? 2.2 : 1.1;
    for (let x = R.x + .5; x < R.x + R.nx * R.p; x += paso) for (let z = R.z + .5; z < R.z + R.nz * R.p; z += paso) { const q = { x, z }; w.choca(q); if (Math.hypot(q.x - x, q.z - z) < .01 && w.dia.techado(x, D.y + 1, z) && !D.col.some(c => x > c[0] - .28 && x < c[2] + .28 && z > c[1] - .28 && z < c[3] + .28)) P.push([x, z]); }
    while (P.length > 34) P.splice(Math.random() * P.length | 0, 1);
    for (const [x, z] of P) for (let a = 0; a < 6; a++) for (const pit of [-.45, .1, .5, .95]) { Object.assign(Y, { x, z, vx: 0, vz: 0, yaw: a * Math.PI / 3 + x, pit }); UF.salta?.(); await cu(); await cu(); const c = w.cam.position; n++; const te = w.dia.techado(c.x, D.y + 1, c.z), en = D.col.some(q => q[4] > 2 && c.x > q[0] && c.x < q[2] && c.z > q[1] && c.z < q[3] && c.y < D.y + q[4]);
      if ((te && c.y > alt - .05) || c.y < D.y + .1 || en) ma.push([x.toFixed(1), z.toFixed(1), a, pit, c.y - D.y, en]); min = Math.min(min, alt - c.y); }
    return { n, pts: P.length, ma: ma.length, ej: ma.slice(0, 4), alto: D.alto };
  }); di(r.pts > 5 && !r.ma, `${k}: ${r.n} vistas desde ${r.pts} lugares, ${r.ma} fuera ${JSON.stringify(r.ej)}`);
  for (const [i, pit] of [[1, -.45], [2, .8]]) { await p.evaluate(q => { UF.Y.pit = q; }, pit); await es(500); await foto(p, `cam-${k}-${i}`); }
  await p.evaluate(() => UF.sala.accion({ a: 'lugar', l: 'pueblo' })); await p.waitForFunction(() => !UF.w.casa); await es(600);
}
await b.close(); console.log(mal ? 'FALLAS' : 'TODO BIEN');
