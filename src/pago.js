// Una sola regla para todo el pueblo: lo que se compra se paga con dinero. Las fichas sólo sirven para apostar; para gastarlas hay que cambiarlas en la caja.
/** Lo que alguien trae para comprar */
export const dinero = j => Math.max(0, j?.pesos || 0);
/** Lo que va junto a la cifra en las tiendas */
export const cuenta = j => (j?.fichas || 0) >= 1 ? 'en dinero, sin tus fichas' : 'en dinero';
/** Texto cuando no alcanza. Si con sus fichas sí le alcanzaría, dice dónde cambiarlas */
export const falta = (j, v) => `Te faltan $${Math.ceil(v - dinero(j)).toLocaleString('es-MX')}.${(j?.fichas || 0) - (j?.rg || 0) >= v - dinero(j) ? ' Cambia fichas por dinero en la caja del casino.' : ''}`;
/** Cobra, o regresa el texto de por qué no se pudo. Nunca toca las fichas */
export function paga(j, v) { if (!(v >= 0)) return 'Ese precio no es válido.'; if (dinero(j) < v) return falta(j, v); j.pesos -= v; }
