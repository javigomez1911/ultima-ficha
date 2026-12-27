// Fluidez en celular: tiempo de programa y de tarjeta por cuadro, con el procesador frenado. node pruebas/fluidez.mjs [freno=4] [lugares]
import { abre, pagina } from './nav.mjs'; const FR = +(process.argv[2] || 4), L = (process.argv[3] || 'pueblo,plaza,casino,b,p,r,z').split(','), b = await abre();
const p = await pagina(b, 'Flu', { vp: { width: 844, height: 390 }, toque: true, cal: process.env.CAL || 'alta', dpr: 3 }), s = await p.context().newCDPSession(p);
await p.click('#solo'); await p.waitForFunction(() => UF.modo === 'juego'); await p.waitForTimeout(2500);
await p.evaluate(() => { UF.w.fija = true; const r = UF.w.r, g = r.getContext(), x = g.getExtension('EXT_disjoint_timer_query_webgl2'), o = UF.w.tic.bind(UF.w), Q = window.QQ = { gpu: [], js: [], dt: [], c: 0, t: 0, pend: [] }; let a = 0, u = 0;
  const R = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => R(t => { const h = performance.now(); if (u) Q.dt.push(h - u); u = h; f(t); Q.js.push(performance.now() - h); });
  UF.w.tic = dt => { r.info.autoReset = false; r.info.reset(); let q; if (x && Q.pend.length < 6) { q = g.createQuery(); g.beginQuery(x.TIME_ELAPSED_EXT, q); } o(dt); if (q) { g.endQuery(x.TIME_ELAPSED_EXT); Q.pend.push(q); } Q.c = r.info.render.calls; Q.t = r.info.render.triangles; while (Q.pend.length && g.getQueryParameter(Q.pend[0], g.QUERY_RESULT_AVAILABLE)) { const z = Q.pend.shift(); Q.gpu.push(g.getQueryParameter(z, g.QUERY_RESULT) / 1e6); g.deleteQuery(z); } }; });
const med = (l, q) => { l = [...l].sort((a, b) => a - b); return +(l[Math.floor(l.length * q)] || 0).toFixed(1); };
for (const l of L) {
  if (l === 'plaza') await p.evaluate(() => Object.assign(UF.Y, { x: 0, z: 30, yaw: 0 })); else if (l !== 'pueblo') { if (await p.evaluate(() => UF.Y.zona !== 'casino')) { await p.evaluate(() => UF.sala.accion({ a: 'lugar', l: 'casino' })); await p.waitForTimeout(2500); } await p.evaluate(k => { if (UF.Y.mesa) UF.parado?.(); if (k !== 'casino') UF.mirar(k); }, l); }
  await p.waitForTimeout(1800); await s.send('Emulation.setCPUThrottlingRate', { rate: FR }); const c = l === 'pueblo' || l === 'plaza' || l === 'casino'; if (c) await p.keyboard.down('w'); await p.waitForTimeout(600); await p.evaluate(() => { QQ.gpu.length = QQ.js.length = QQ.dt.length = 0; }); await p.waitForTimeout(3500);
  const r = await p.evaluate(() => ({ gpu: QQ.gpu, js: QQ.js, dt: QQ.dt, c: QQ.c, t: QQ.t, px: [UF.w.W, UF.w.H] })); if (c) await p.keyboard.up('w'); await s.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log(l.padEnd(7), `js ${med(r.js, .5)}/${med(r.js, .95)} ms  tarjeta ${med(r.gpu, .5)} ms  cuadro ${med(r.dt, .5)}/${med(r.dt, .95)}/${med(r.dt, .999)}  dibujos ${r.c}  triángulos ${(r.t / 1000).toFixed(0)}k  ${r.px}`); }
await b.close();
