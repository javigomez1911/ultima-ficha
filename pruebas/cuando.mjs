// Cuándo empieza el próximo evento de un tipo: cuando('casino', 3). v: por cuánto, o el descuento de la ropa
import { CADA, evento } from '../src/evento.js'; export const cuando = (k, v, desde = Date.now()) => { for (let i = Math.floor(desde / CADA) + 1; ; i++) { const e = evento(i * CADA); if (e.k === k && (!v || (e.d || e.x) === v)) return e.ini; } };
