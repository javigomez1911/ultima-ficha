// Dragón Tigre: una carta para cada lado y gana la más alta. El As es la más baja. No sabe de pantallas ni de red.
import { valor, palo } from './reglas.js';
/** Pagos a 1. En empate, Dragón y Tigre regresan la mitad */
export const PAGOS = { d: 1, t: 1, e: 11, es: 50 }, NOMT = { d: 'Dragón', t: 'Tigre', e: 'Empate', es: 'Empate mismo palo' };
export const alto = c => (valor(c) + 1) % 13; // As 0, 2 vale 1 … K 12
export const gana = (d, t) => alto(d) > alto(t) ? 'd' : alto(t) > alto(d) ? 't' : 'e';
/** Lo que regresa a la mano del jugador (incluye su apuesta) */
export function paga(z, v, d, t) { const g = gana(d, t); if (z === 'd' || z === 't') return g === z ? v * 2 : g === 'e' ? v / 2 : 0; return g === 'e' && (z === 'e' || palo(d) === palo(t)) ? v * (PAGOS[z] + 1) : 0; }
