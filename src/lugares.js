// Todos los lugares del pueblo que salen en el mapa. c: en qué listas va; nc: nunca cierra; pr: cuál se ve primero cuando no caben todos
import { PUEBLO, COSTA, BANCO } from './planos.js'; import { PUERTA } from './hogar.js'; import { HOGAR, CLAVES } from './casas.js'; import { MENU } from './comida.js'; import { NEG } from './negocios.js'; import { TRAB } from './sim.js'; import { ESTA, CAJA, RENTA } from './renta.js';
export const GRUPOS = [['todo', 'Todo'], ['trabajo', 'Trabajos'], ['comer', 'Comer'], ['casa', 'Casas'], ['mas', 'Más'], ['gente', 'Amigos']];
export const LUGARES = (() => {
  const L = [{ k: 'casino', n: 'Casino Mirador', x: 0, z: -11.2, c: ['mas'], q: 'Ruleta, blackjack, baccarat, póker', nc: 1, pr: 9 }], de = (k, p, o) => L.push({ k, n: NEG[k]?.nom, x: p[0], z: p[1], ...o });
  for (const k in TRAB) de(k, PUEBLO[k].p, { n: TRAB[k].nom, c: MENU[k] ? ['trabajo', 'comer'] : ['trabajo'], q: MENU[k] ? 'Trabajo y comida' : 'Trabajo', pr: 5 });
  de('elote', PUEBLO.elote.p, { c: ['comer'], q: 'Elotes y esquites', pr: 3 }); de('dogos', PUEBLO.dogos.p, { c: ['comer'], q: 'Hot dogs', pr: 3 }); de('curva', COSTA.curva.p, { n: 'La Curva', c: ['comer'], q: 'Comida junto al circuito', pr: 4 });
  de('ropa', PUEBLO.ropa.p, { n: 'La Percha', c: ['mas'], q: 'Ropa, gorras y lentes', pr: 6 }); de('agencia', COSTA.agencia.p, { n: 'Motores del Puerto', c: ['mas'], q: 'Carros y camionetas', pr: 6 }); de('banco', [BANCO.puerta[0], BANCO.puerta[1] - 2], { n: 'Banco Mirador', c: ['mas'], q: 'Préstamos', nc: 1, pr: 7 }); de('recta', [76, -64.4], { n: 'La Recta', c: ['mas'], q: 'Arrancones a toda hora', nc: 1, pr: 6 });
  for (const k of ['hotel', 'posada']) de(k, PUEBLO[k].p, { c: ['mas'], q: 'Cuartos para dormir', nc: 1, pr: 4 });
  for (const e of ESTA) L.push({ k: 'bici', id: 'bici-' + e.id, n: `Bicis, ${e.n}`, x: e.x, z: e.z + Math.cos(e.g) * 1.7, c: ['mas'], q: `Renta: $${RENTA.v} por ${RENTA.min} minutos`, nc: 1, pr: 5 });
  for (const k of CLAVES) { const [x, z, g] = PUERTA[k]; L.push({ k, id: 'casa-' + k, n: HOGAR[k].n, x: x + Math.sin(g) * .8, z: z + Math.cos(g) * .8, c: ['casa'], q: 'Casa', casa: 1, nc: 1, pr: 2 }); }
  for (const l of L) l.id ??= l.k; return L;
})();
export { CAJA };
