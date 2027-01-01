// Hambre y comida. La lleva quien reparte, igual que las fichas. Nada de esto toca las cartas, la ruleta ni los dados.
import { paga } from './pago.js';
/** Puntos que baja por minuto conectado: de lleno a vacío en casi una hora. Corriendo se va casi al doble */
export const BAJA = 1.8, CORRE = 1.8, BIEN = 80, POCO = 25, MUY = 10;
/** Desfallecido: a los tantos milisegundos en cero se desmaya. Despierta comido hasta aquí, y ésta es la cuenta */
export const AGUANTA = 90000, REPONE = 60, CUENTA = 150;
/** Qué se vende en cada lugar: seña, nombre, precio, cuánto llena y de qué forma se dibuja */
export const MENU = {
  tacos: { nom: 'Taquería El Compadre', l: [['taco', 'Taco al pastor', 25, 12, 'taco'], ['orden', 'Orden de cinco', 100, 45, 'taco'], ['torta', 'Torta ahogada', 120, 55, 'torta'], ['jamaica', 'Agua de jamaica', 30, 8, 'vaso']] },
  nieve: { nom: 'Nevería', l: [['nieve', 'Nieve de limón', 40, 14, 'cono'], ['malteada', 'Malteada', 75, 28, 'vaso']] },
  elote: { nom: 'Elotes y esquites', l: [['elote', 'Elote con todo', 40, 20, 'elote'], ['esquite', 'Esquite grande', 55, 27, 'vaso']] },
  dogos: { nom: 'Dogos del Puerto', l: [['dogo', 'Dogo clásico', 45, 22, 'dogo'], ['sonora', 'Dogo con tocino', 75, 35, 'dogo'], ['chilidog', 'Dogo con chili y cebolla', 90, 42, 'dogo'], ['salchipapas', 'Salchipapas', 65, 28, 'vaso'], ['horchata', 'Agua de horchata', 30, 8, 'vaso']] },
  pizza: { nom: 'Pizzería La Leña', l: [['rebanada', 'Rebanada de pepperoni', 45, 22, 'pizza'], ['margarita', 'Pizza margarita', 130, 55, 'pizza'], ['calzone', 'Calzone de jamón y queso', 110, 48, 'torta'], ['italiana', 'Limonada italiana', 35, 9, 'vaso']] },
  curva: { nom: 'La Curva', l: [['burger', 'Hamburguesa doble', 150, 60, 'torta'], ['papas', 'Papas con queso', 70, 25, 'vaso'], ['refresco', 'Refresco', 30, 8, 'vaso']] },
  casa: { nom: 'Tu cocina', l: [['chilaquiles', 'Chilaquiles', 28, 45, 'plato'], ['pasta', 'Pasta con albóndigas', 50, 70, 'plato'], ['salmon', 'Salmón al horno', 95, 100, 'plato']] },
  barra: { nom: 'Barra del casino', l: [['cafe', 'Café', 60, 10, 'taza'], ['limon', 'Limonada mineral', 80, 14, 'copa'], ['alitas', 'Alitas al chipotle', 190, 38, 'alitas'], ['club', 'Club sándwich', 240, 50, 'torta'], ['corte', 'Corte a la parrilla', 1200, 85, 'plato'], ['langosta', 'Langosta del puerto', 7500, 100, 'plato']] },
};
export const PLATOS = Object.fromEntries(Object.entries(MENU).flatMap(([l, m]) => m.l.map(([id, n, v, h, f]) => [id, { id, l, n, v, h, f }])));
/** Lo más barato de la calle: a quien trae menos que esto y tiene hambre, le fían */
export const BARATO = 25, FIADO = 30;
export const hambre = j => Number.isFinite(j?.ha) ? j.ha : 100;
export const limpiaH = c => ({ ha: typeof c?.ha === 'number' && Number.isFinite(c.ha) ? Math.min(100, Math.max(0, Math.round(c.ha * 10) / 10)) : 100 });
/** Dónde se come cada cosa, y si se puede desde donde está la persona. En casa, cada platillo pide un nivel de cocina */
export const donde = l => l === 'barra' ? 'casino' : l === 'casa' ? 'casa' : 'pueblo';
const NOES = { casino: 'La barra está dentro del casino.', casa: 'Eso se cocina en casa.', pueblo: 'Eso se vende en el pueblo.' };
export const lejos = (j, p) => j.lugar !== donde(p.l) ? NOES[donde(p.l)] : null;
/** ¿Está corriendo de verdad? Sentado, trabajando, dormido o en casa no cuenta */
export const corre = j => !!(j?.co && !j.mesa && !j.si && !j.trab && !j.du && j.lugar !== 'casa');
/** Pasa el tiempo. Regresa el nivel de aviso que se acaba de cruzar, o null */
export function pasa(j, ms) { const a = hambre(j), b = j.ha = Math.max(0, a - BAJA * (corre(j) ? CORRE : 1) * ms / 6e4); for (const n of [0, MUY, POCO]) if (a > n && b <= n) return n; return null; }
export const fian = j => j.fichas + j.pesos + (j.ho?.b || 0) < BARATO && hambre(j) < POCO + 5;
/** Comer. Cambia la cuenta y regresa lo que pasó, o el texto de por qué no se pudo */
export function come(j, x, coc) {
  const p = Object.hasOwn(PLATOS, x) ? PLATOS[x] : null, h = hambre(j); if (!p) return; { const x = lejos(j, p); if (x) return x; } if (p.l === 'casa' && MENU.casa.l.findIndex(q => q[0] === x) >= (coc || 0)) return 'Para eso necesitas una cocina mejor.';
  if (j.trab) return 'Termina tu turno para comer.'; if (h > 97) return 'Ya estás lleno.'; if (fian(j)) { j.ha = Math.min(100, h + FIADO); return { e: 'come', x: p.l === 'casa' ? x : 'taco', v: 0, fia: 1 }; }
  const no = paga(j, p.v); if (no) return no; j.ha = Math.min(100, h + p.h); return { e: 'come', x, v: p.v };
}
