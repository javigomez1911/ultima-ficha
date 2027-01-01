// Una sola regla para todo el pueblo: lo que se compra se paga con dinero. Las fichas sólo sirven para apostar; para gastarlas hay que cambiarlas en la caja.
/** Lo que cabe en la cartera de quien ya tiene casa. Lo demás se guarda solo en su baúl */
export const CARTERA = 10000;
/** Lo que alguien tiene para comprar: la cartera y su baúl */
export const dinero = j => Math.max(0, (j?.pesos || 0) + (j?.ho?.b || 0));
/** Saca v de la cartera y, si no alcanza, lo que falte del baúl. Quien llama ya revisó que alcance */
export function saca(j, v) { const c = Math.min(j.pesos, v), f = Math.ceil(v - c); j.pesos -= c; if (f > 0) { j.ho = { ...j.ho, b: Math.max(0, j.ho.b - f) }; j.pesos += f - (v - c); } }
/** Lo que ya no cabe en la cartera se va al baúl. Regresa cuánto se guardó */
export function rebasa(j) { if (!j?.ho?.e || !(j.pesos > CARTERA)) return 0; const x = Math.floor(j.pesos - CARTERA); if (x < 1) return 0; j.pesos -= x; j.ho = { ...j.ho, b: (j.ho.b || 0) + x }; return x; }
/** Lo que va junto a la cifra en las tiendas */
export const cuenta = j => (j?.fichas || 0) >= 1 ? 'en dinero, sin tus fichas' : 'en dinero';
/** Texto cuando no alcanza. Si con sus fichas sí le alcanzaría, dice dónde cambiarlas */
export const falta = (j, v) => `Te faltan $${Math.ceil(v - dinero(j)).toLocaleString('es-MX')}.${(j?.fichas || 0) - (j?.rg || 0) >= v - dinero(j) ? ' Cambia fichas por dinero en la caja del casino.' : ''}`;
/** Cobra, o regresa el texto de por qué no se pudo. Nunca toca las fichas */
export function paga(j, v) { if (!(v >= 0)) return 'Ese precio no es válido.'; if (dinero(j) < v) return falta(j, v); saca(j, v); }
