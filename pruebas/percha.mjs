// La Percha: el local por fuera y por dentro. node pruebas/percha.mjs [844x390]
import { abre, pagina, foto, errores } from './nav.mjs'; const [, , vp = '1280x720'] = process.argv, [w, h] = vp.split('x').map(Number), to = w < 1000, S = '-' + vp, b = await abre(), p = await pagina(b, 'Javi', { vp: { width: w, height: h }, toque: to });
await (to ? p.tap('#solo') : p.click('#solo')); await p.waitForFunction(() => UF.modo === 'juego'); await p.waitForTimeout(2500);
for (const [n, x, z, yaw, pit] of [['calle', 1.5, 30, Math.PI / 2 - .35, .1], ['frente', -1.2, 24.5, Math.PI / 2, .1], ['puerta', -5.2, 27.1, Math.PI / 2, .1], ['dentro', -8.4, 26.4, .2, .1], ['fondo', -8.6, 24.6, Math.PI / 2, .1]]) { await p.evaluate(([x, z, y, t]) => { Object.assign(UF.Y, { x, z, yaw: y, pit: t }); }, [x, z, yaw, pit]); await p.waitForTimeout(1300); await foto(p, `percha-${n}${S}`); }
console.log(errores); await b.close();
