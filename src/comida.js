// Hambre y comida. La lleva quien reparte, igual que las fichas. Nada de esto toca las cartas, la ruleta ni los dados.
/** Puntos que baja por minuto conectado: de lleno a vacío en 25 minutos */
export const BAJA = 4, BIEN = 80, POCO = 25, MUY = 10;
/** Qué se vende en cada lugar: seña, nombre, precio, cuánto llena y de qué forma se dibuja */
export const MENU = {
  tacos: { nom: 'Taquería El Compadre', l: [['taco', 'Taco al pastor', 18, 12, 'taco'], ['orden', 'Orden de cinco', 75, 45, 'taco'], ['torta', 'Torta ahogada', 90, 55, 'torta'], ['jamaica', 'Agua de jamaica', 25, 8, 'vaso']] },
  nieve: { nom: 'Nevería', l: [['nieve', 'Nieve de limón', 30, 14, 'cono'], ['malteada', 'Malteada', 55, 28, 'vaso']] },
  elote: { nom: 'Elotes y esquites', l: [['elote', 'Elote con todo', 30, 20, 'elote'], ['esquite', 'Esquite grande', 40, 27, 'vaso']] },
  curva: { nom: 'La Curva', l: [['burger', 'Hamburguesa doble', 110, 60, 'torta'], ['papas', 'Papas con queso', 50, 25, 'vaso'], ['refresco', 'Refresco', 25, 8, 'vaso']] },
  barra: { nom: 'Barra del casino', l: [['cafe', 'Café', 45, 10, 'taza'], ['limon', 'Limonada mineral', 60, 14, 'copa'], ['alitas', 'Alitas al chipotle', 140, 38, 'alitas'], ['club', 'Club sándwich', 180, 50, 'torta'], ['corte', 'Corte a la parrilla', 900, 85, 'plato'], ['langosta', 'Langosta del puerto', 5000, 100, 'plato']] },
};
export const PLATOS = Object.fromEntries(Object.entries(MENU).flatMap(([l, m]) => m.l.map(([id, n, v, h, f]) => [id, { id, l, n, v, h, f }])));
/** Lo más barato de la calle: a quien trae menos que esto y tiene hambre, le fían */
export const BARATO = 18, FIADO = 30;
export const hambre = j => Number.isFinite(j?.ha) ? j.ha : 100;
export const limpiaH = c => ({ ha: typeof c?.ha === 'number' && Number.isFinite(c.ha) ? Math.min(100, Math.max(0, Math.round(c.ha * 10) / 10)) : 100 });
/** Pasa el tiempo. Regresa el nivel de aviso que se acaba de cruzar, o null */
export function pasa(j, ms) { const a = hambre(j), b = j.ha = Math.max(0, a - BAJA * ms / 6e4); for (const n of [0, MUY, POCO]) if (a > n && b <= n) return n; return null; }
export const fian = j => j.fichas + j.pesos < BARATO && hambre(j) < POCO + 5;
/** Comer. Cambia la cuenta y regresa lo que pasó, o el texto de por qué no se pudo */
export function come(j, x) {
  const p = Object.hasOwn(PLATOS, x) ? PLATOS[x] : null, h = hambre(j), hay = j.fichas + j.pesos; if (!p) return; const dentro = j.lugar === 'casino'; if ((p.l === 'barra') !== dentro) return dentro ? 'Eso se vende en el pueblo.' : 'La barra está dentro del casino.';
  if (j.trab) return 'Termina tu turno para comer.'; if (h > 97) return 'Ya estás lleno.'; if (fian(j)) { j.ha = Math.min(100, h + FIADO); return { e: 'come', x: 'taco', v: 0, fia: 1 }; }
  if (hay < p.v) return `Te faltan $${Math.ceil(p.v - hay).toLocaleString('es-MX')}.`; const a = dentro ? 'fichas' : 'pesos', b = dentro ? 'pesos' : 'fichas', q = Math.min(j[a], p.v); j[a] -= q; j[b] -= p.v - q; j.ha = Math.min(100, h + p.h); return { e: 'come', x, v: p.v };
}
