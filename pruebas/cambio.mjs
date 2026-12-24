// Al cambiar de mesa no debe quedar nada de la anterior. node pruebas/cambio.mjs [390x844]
import { abre, pagina, foto, ok, mal, errores } from './nav.mjs'; const [, , vp = '390x844'] = process.argv, [w, h] = vp.split('x').map(Number), b = await abre(), p = await pagina(b, 'J', { cal: 'baja', vp: { width: w, height: h }, toque: w < 900 });
await p.click('#solo'); await p.waitForFunction(() => UF.modo === 'juego'); await p.evaluate(() => { UF.sala.accion({ a: 'lugar', l: 'casino' }); UF.sala.P.J[UF.yo].fichas = 90000; }); await p.waitForTimeout(1200);
const ve = q => p.evaluate(q => { const e = document.querySelector(q); return !!e && e.checkVisibility() && e.getBoundingClientRect().width > 0; }, q); let ant = 'inicio';
for (const m of ['c', 'z', 'r', 'z', 'c2', 'b', 'r2', 'h', 'c', 'h2', 'z', 'b2', 'z']) {
  await p.evaluate(m => { UF.mirar(m); const v = UF.mesas[m].v; UF.sala.accion({ a: 'sienta', m, i: v.as.findIndex(x => !x) }); }, m); await p.waitForTimeout(700);
  const k = m[0], e = await ve('#est'), t = await p.evaluate(() => document.querySelector('#est').dataset.t); ok(`${ant} → ${m}: estadísticas`, k === 'c' || k === 'r' ? e && t === k : !e, e ? 'se ve la de ' + t : 'oculta'); const cz = await ve('#cz'), ba = await ve('#bar'); ok(`${ant} → ${m}: controles`, k === 'z' ? cz && !ba : !cz, `cz ${cz} barra ${ba}`); if (ant === 'c' || m === 'z') await foto(p, `cam-${ant}-${m}-${vp}`);
  await p.evaluate(() => UF.sala.accion({ a: 'para' })); await p.waitForTimeout(350); ok(`al salir de ${m}`, !(await ve('#est')) && !(await ve('#cz')) && !(await ve('#bar'))); ant = m; }
console.log(errores, mal.length ? 'FALLAS' : 'TODO BIEN'); await b.close();
