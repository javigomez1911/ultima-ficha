// Qué tan difícil es la taquería: juega turnos completos simulados, rápido, con gente lenta, normal y hábil. node pruebas/taqueria.mjs [turnos]
import { abre, pagina, ok, errores } from './nav.mjs'; const N = +process.argv[2] || 12, b = await abre(), p = await pagina(b, 'Beto', { per: 7, col: 3 }); await p.click('#solo'); await p.waitForFunction(() => UF.modo === 'juego'); await p.evaluate(() => UF.sala.accion({ a: 'trabaja', tr: 'tacos' })); await p.waitForFunction(() => UF.trab); await p.waitForTimeout(500);
const res = await p.evaluate(async N => {
  const C = UF.trab.t.constructor, w = UF.w, r = {}, I = ['pastor', 'suadero', 'bistec', 'cebolla', 'cilantro', 'pina', 'verde', 'roja'];
  for (const [quien, seg, err, niv, lee = 0] of [['nuevo', 2.3, .2, 0, 3], ['lento', 1.5, .1, 0], ['normal', .9, .05, 0], ['hábil', .5, .02, 0], ['hábil con experiencia', .5, .02, 10]]) {
    const L = r[quien] = { cal: 0, pts: 0, bien: 0, van: 0, falla: 0, peor: 1 };
    for (let n = 0; n < N; n++) {
      let fin = null, prox = 2.5, leyo = null; const t = new C(w, 1, { son() { }, nivel() { }, fin: (q, x) => { fin = [q, x]; } }, niv); const v = new Set(), f0 = t.falla.bind(t); t.falla = (a, x) => { if (/Se cans/.test(x)) L.van++; else L.falla++; f0(a, x); };
      for (let k = 0; k < 9000 && !fin; k++) {
        t.tic(1 / 30); for (const c of t.cl) if (c?.et === 2 && !v.has(c) && c.bok && c.tacos.every(q => q.ok)) { v.add(c); L.bien++; } if (t.t < prox || fin) continue; prox = t.t + seg * (.7 + Math.random() * .6); if (Math.random() < err) { t.pide(I[Math.random() * 8 | 0]); continue; }
        const cs = t.cl.filter(c => c?.et === 1).sort((a, b) => (a.lim - a.pac) - (b.lim - b.pac)), T = t.taco; if (!cs.length) continue; let c = cs[0], a = c.tacos.find(x => !x.ok); const va = q => (!T.c || q.c === T.c) && T.e.every(k => q.e.includes(k));
        if (T && (!a || !va(a))) { const o = cs.find(o => o.tacos.some(q => !q.ok && va(q))); if (!o) { t.toca('tira'); continue; } c = o; a = o.tacos.find(q => !q.ok && va(q)); }
        if (!T && !c.bok && t.vaso !== c.beb) { t.pide(c.beb); continue; } if (!a) { t.entrega(c); continue; } if (!T && lee && leyo !== a) { leyo = a; prox = t.t + lee * (.7 + Math.random() * .6); continue; } if (!T) { t.pide('tortilla'); continue; } if (!T.c) { t.pide(a.c); continue; } const f = a.e.find(k => !T.e.includes(k)); f ? t.pide(f) : t.entrega(c);
      }
      L.cal += fin[0] / N; L.peor = Math.min(L.peor, fin[0]); L.pts += fin[1] / N; t.quita(); await new Promise(q => setTimeout(q));
    } for (const k in L) L[k] = +(k === 'peor' || k === 'cal' || k === 'pts' ? L[k] : L[k] / N).toFixed(2);
  } return r; }, N);
console.table(res); if (!process.env.MIDE) { ok('quien juega por primera vez saca un turno decente', res.nuevo.cal >= .6 && res.nuevo.van <= 1.2, JSON.stringify(res.nuevo)); ok('una persona lenta cobra un buen turno', res.lento.cal >= .6 && res.lento.peor >= .4, JSON.stringify(res.lento)); ok('a una persona normal le va muy bien', res.normal.cal >= .85); ok('casi nadie se va sin comer', res.lento.van <= 1 && res.normal.van <= .3); ok('quien es hábil gana más', res['hábil'].pts > res.normal.pts * 1.15 && res.normal.pts > res.lento.pts * 1.15); } ok('sin errores', !errores.length, errores.slice(0, 3).join(' | ')); await b.close();
