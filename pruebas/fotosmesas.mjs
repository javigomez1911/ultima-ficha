// Toma en el juego la foto de cada mesa para los objetivos. node pruebas/fotosmesas.mjs [k,k]  →  recursos/f2/me-<k>-<toma>.png
import { abre, pagina, errores } from './nav.mjs'; const O = 'recursos/f2/me-', K = { b: 'b2', c: 'c2', h: 'h2', t: 't2', d: 'd2', r: 'r2', p: 'p2', z: 'z' }, Z = { b: ['a'], c: ['b', 'j'], h: ['a', 't'], t: ['d', 't'], r: ['17', '20', '8', '26'], z: ['1', '2', '5', '10'] };
/* desde dónde y hacia dónde, contado desde el centro de lo que mira la persona sentada: x, y, z, mira x, y, z, campo */
const A = { b: [-.5, .42, .62, .02, 0, -.06, 40], c: [-.62, .4, .1, .02, 0, -.62, 40], h: [-.35, .5, 1.05, .1, 0, .1, 40], t: [-.45, .36, .36, 0, 0, -.14, 44], d: [.2, .24, .42, 0, .05, 0, 40], r: [-.42, .4, .62, .02, 0, 0, 40], p: [-.6, .5, .8, 0, 0, 0, 40], z: [0, .3, 6.2, 0, .55, 0, 40] };
const pide = (process.argv[2] || Object.keys(K).join()).split(','), b = await abre(), p = await pagina(b, 'Foto', { vp: { width: 960, height: 640 }, dpr: 1 }), es = t => p.waitForTimeout(t); await p.click('#solo'); await p.waitForFunction(() => UF.modo === 'juego');
await p.evaluate(() => { const P = UF.sala.P; P.J[UF.yo].fichas = 1e9; P.marca('J'); UF.sala.accion({ a: 'lugar', l: 'casino' }); const c = UF.w.cam, n = c.updateMatrixWorld; c.updateMatrixWorld = function (f) { const q = window.CAM; if (q) { c.clearViewOffset(); c.position.set(q[0], q[1], q[2]); c.fov = q[6]; c.up.set(0, 1, 0); c.lookAt(q[3], q[4], q[5]); c.updateProjectionMatrix(); UF.Y.p.visible = false; } return n.call(this, f); }; });
await es(2200); await p.addStyleTag({ content: 'body>*:not(canvas):not(#vista),#hud,#hud *,#mesa,#mesa *{opacity:0!important}' });
for (const k of pide) {
  const m = K[k]; await p.evaluate(m => { window.CAM = null; UF.sala.accion({ a: 'sienta', m, i: 3, v: m === 'p2' ? 4e5 : undefined }); }, m); await es(1300);
  await p.waitForFunction(m => m === 'p2' || /espera|apuesta/.test(UF.mesas[m].v.fase), m, { timeout: 40000 }).catch(() => { });
  await p.evaluate(([m, Z]) => { const L = Z || Object.keys(UF.CASD || {}).slice(0, 3); for (const z of L) for (const v of m === 'z' ? [500, 500] : [25000, 5000, 1000]) UF.sala.accion({ a: 'apuesta', m, z, v }); UF.sala.accion({ a: 'listo', m }); }, [m, Z[k]]);
  for (const [i, t] of (k === 'p' ? [[0, 6000], [1, 9000], [2, 12000]] : [[0, 3200], [1, 2600], [2, 3200]])) {
    await es(t); const q = await p.evaluate(([m, A]) => { const o = UF.mesas[m].vista(3).o, a = A, y = m === 'z' ? 2.2 : .95; window.CAM = null; return window.CAM = [o.x + a[0], y + a[1], o.z + a[2], o.x + a[3], y + a[4], o.z + a[5], a[6]];}, [m, A[k]]); await es(350); await p.screenshot({ path: `${O}${k}-${i}.png` }); if (!i) console.log(k, q.map(x => x.toFixed(2)).join(' ')); await p.evaluate(() => { window.CAM = null; });
  }
  await p.evaluate(m => UF.sala.accion({ a: 'para' }), m); await es(500);
}
console.log('LISTO', errores.join(' ').slice(0, 300)); await b.close();
