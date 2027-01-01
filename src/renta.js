// Bicis Mirador: cuánto cuesta rentar, cuánto dura y dónde están las estaciones. Sin nada de 3D: lo usa también quien reparte.
/** v: lo que cuesta; min: minutos que dura; tope: lo más que se puede juntar */
export const RENTA = { v: 30, min: 15, tope: 60 };
/** x, z: el centro de las bicis. Miran hacia +z (g = 0) y están separadas PASO metros */
export const ESTA = [{ id: 'c', n: 'Casino', x: 9.55, z: -6.75, g: Math.PI }, { id: 'm', n: 'Muelle', x: -10.5, z: 59.4, g: 0 }, { id: 'p', n: 'Los Pinos', x: -111.9, z: -7.15, g: Math.PI }, { id: 'k', n: 'La Costera', x: 62.9, z: -7.15, g: Math.PI }];
export const PASO = .8, CUPO = 4;
/** El espacio que ocupa cada estación, para no atravesarla: [x0, z0, x1, z1, alto] */
export const CAJA = ESTA.map(e => { const s = Math.cos(e.g); return [Math.min(e.x - 1.72 * s, e.x + 2.3 * s), e.z - .9, Math.max(e.x - 1.72 * s, e.x + 2.3 * s), e.z + .9, 1.1]; });
/** Milisegundos de renta que le quedan a alguien */
export const queda = (j, t) => Math.max(0, (j?.bi || 0) - t);
/** Hasta cuándo queda si renta ahora, o null si ya juntó el tope */
export const renta = (j, t) => { const f = Math.max(j.bi || 0, t) + RENTA.min * 6e4; return f - t > RENTA.tope * 6e4 ? null : f; };
/** 754000 → 12:34 */
export const crono = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
/** Lo que se guarda en la cuenta: hasta qué hora tiene pagada la bici */
export const limpiaBi = (c, t = 0) => { const b = Math.floor(+c?.bi); return { bi: b > t && b <= t + RENTA.tope * 6e4 + 9e4 ? b : 0 }; };
