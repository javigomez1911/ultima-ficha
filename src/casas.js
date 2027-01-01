// Las casas: qué se vende, cuánto cuesta mejorarla, mascotas y descanso. Lo lleva quien reparte. Nada de esto toca una mesa.
// ho = { c: { casa: { n: { espacio: nivel }, mu, te, cu } }, e: dónde vives, ll: con llave, b: lo que guarda el baúl, rd: el último día en que le robaron, pm: { mascota: pelaje }, px: la que anda contigo }
import { paga } from './pago.js';
/** v: precio. r: rango que pide. d: descanso, de lo sencillo a lo completo. c: cómo se cuenta que alguien lo compró. t: cómo se le dice a la propia */
export const HOGAR = {
  estudio: { n: 'Estudio', c: 'un estudio', t: 'estudio', v: 480000, r: 1, d: [3, 6], l: ['cama', 'cocina', 'bano', 'sala', 'cuadros', 'espejo', 'plantas'], x: 'Un solo cuarto con cocina y baño, arriba de la Pizzería La Leña.' },
  depto: { n: 'Departamento', c: 'un departamento', t: 'departamento', v: 950000, r: 1, d: [4, 8], l: ['cama', 'cocina', 'bano', 'sala', 'comedor', 'cuadros', 'espejo', 'plantas'], x: 'Estancia con cocina, recámara y baño. Tu primer techo.' },
  loft: { n: 'Loft Torre Mirasol', c: 'un loft en la Torre Mirasol', t: 'loft', v: 1800000, r: 2, d: [5, 10], l: ['cama', 'cocina', 'bano', 'sala', 'comedor', 'cuadros', 'espejo', 'plantas'], x: 'Techo alto y todo el frente de vidrio, con la avenida abajo.' },
  casa: { n: 'Casa con patio', c: 'una casa con patio', t: 'casa', v: 3200000, r: 3, d: [7, 12], l: ['cama', 'cocina', 'bano', 'sala', 'comedor', 'cuadros', 'espejo', 'plantas', 'exterior', 'alberca'], x: 'Sala, comedor, recámara y un patio con alberca.' },
  resi: { n: 'Residencia del Bosque', c: 'la Residencia del Bosque', t: 'residencia', v: 7500000, r: 5, d: [9, 14], l: ['cama', 'cocina', 'bano', 'sala', 'comedor', 'cuadros', 'espejo', 'plantas', 'exterior', 'alberca'], x: 'Una planta amplia que abre completa a su jardín, con alberca.' },
  suite: { n: 'Suite del Hotel Bahía', c: 'la Suite del Hotel Bahía', t: 'suite', v: 14000000, r: 6, d: [11, 16], l: ['cama', 'cocina', 'bano', 'sala', 'comedor', 'cuadros', 'espejo', 'plantas', 'exterior', 'alberca'], x: 'El último piso, frente al mar, con terraza y jacuzzi.' },
  mansion: { n: 'Mansión Mirador', c: 'la Mansión Mirador', t: 'mansión', v: 68000000, r: 8, d: [15, 20], l: ['cama', 'cocina', 'bano', 'sala', 'comedor', 'cuadros', 'espejo', 'plantas', 'exterior', 'alberca'], x: 'Doble sala, mármol, jardín y una alberca larga.' },
};
export const CLAVES = Object.keys(HOGAR), NIV = 3;
/** Cada espacio: nombre y lo que trae en cada nivel */
export const ESPACIO = {
  cama: ['Recámara', 'Cama sencilla', 'Cama matrimonial con cabecera', 'Cama king con dosel y burós'],
  cocina: ['Cocina', 'Parrilla y fregadero', 'Cocina de madera con horno', 'Cocina de mármol con campana'],
  bano: ['Baño', 'Azulejo blanco, regadera con cortina y lavabo', 'Azulejo verde, cancel de vidrio y mueble de nogal', 'Mármol, tina y grifos dorados'],
  sala: ['Sala', 'Sillón y mesita', 'Sofá, tapete y tele', 'Sala de piel con tele gigante'],
  comedor: ['Comedor', 'Mesa para dos', 'Mesa de madera para cuatro', 'Mesa larga con candelabro'],
  cuadros: ['Cuadros', 'Un cuadro', 'Tres cuadros enmarcados', 'Galería con marcos dorados'],
  espejo: ['Espejo', 'Espejo de pared', 'Espejo de cuerpo entero', 'Espejo antiguo dorado'],
  plantas: ['Plantas y luz', 'Una maceta', 'Plantas y lámpara de pie', 'Jardineras y lámparas finas'],
  exterior: ['Exterior', 'Dos sillas y una mesa', 'Camastros y sombrilla', 'Pérgola con fogata'],
  alberca: ['Alberca', 'Tina de madera', 'Alberca de mosaico', 'Alberca con cascada y luces'],
};
/** Lo que ya trae la casa al comprarla */
export const TRAE = { cama: 1, cocina: 1, bano: 1 };
/** Lo que cuesta cada nivel en un departamento, a precio de tienda y con la mano de obra. En una casa más grande se compra más y más fino */
const MUEBLE = { cama: [7500, 16000, 58000], cocina: [28000, 72000, 240000], bano: [22000, 54000, 185000], sala: [8500, 34000, 125000], comedor: [4200, 16500, 78000], cuadros: [950, 4800, 36000], espejo: [900, 3200, 19000], plantas: [450, 4600, 32000], exterior: [4800, 26000, 150000], alberca: [42000, 420000, 1100000] }, TAMANO = { estudio: .8, depto: 1, loft: 1.3, casa: 1.6, resi: 2.3, suite: 3, mansion: 7 };
/** Un espejo es un espejo: en una casa grande lo chico sube poco */
const CHICO = ['cuadros', 'espejo', 'plantas'], bonito = v => { const p = 10 ** Math.max(1, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
/** Lo que cuesta pasar el espacio s al nivel n (1 a 3) */
export const mejora = (k, s, n) => bonito(MUEBLE[s][n - 1] * (CHICO.includes(s) ? TAMANO[k] ** .5 : TAMANO[k]));
export const MUROS = [['Hueso', '#efe8da'], ['Blanco', '#f6f5f2'], ['Arena', '#dcc7a2'], ['Salvia', '#aebda5'], ['Azul bruma', '#a9bccb'], ['Terracota', '#c98566'], ['Rosa viejo', '#d3a7a0'], ['Grafito', '#6b6f73']];
export const TELAS = [['Lino', '#cdbfa6'], ['Azul marino', '#2b456b'], ['Verde bosque', '#35563f'], ['Vino', '#7a2a38'], ['Mostaza', '#c4902f'], ['Gris', '#84878a'], ['Terracota', '#b45f3e'], ['Negro', '#2b2b2e']];
export const OBRAS = ['Marinas', 'Paisajes', 'Abstractos', 'Naturaleza'];
export const pintarC = k => bonito(6500 * TAMANO[k]);
export const MASCOTAS = { perro: { n: 'Perro', v: 12000, c: ['Miel', 'Chocolate', 'Negro', 'Crema'] }, gato: { n: 'Gato', v: 8000, c: ['Naranja', 'Gris', 'Negro', 'Blanco'] } }, PELAJE = 600;
/** Lo que cuesta una noche de hotel, y lo que descansa */
export const NOCHE = 350, DESC_HOTEL = 3;
/** Dónde se renta cuarto: precio de la noche y cuánto se descansa. hp guarda cuál ya se pagó */
export const CUARTO = { hotel: { n: 'Hotel Bahía', v: NOCHE, de: DESC_HOTEL, hp: 1 }, posada: { n: 'Hotel Los Pinos', v: 220, de: 2, hp: 2 } };
export const nivel = (h, k, s) => h?.c?.[k]?.n?.[s] || 0;
/** De 0 a 1: qué tan completa está */
export const completa = (h, k) => { const l = HOGAR[k].l; let a = 0, b = 0; for (const s of l) { b += NIV - (TRAE[s] || 0); a += nivel(h, k, s) - (TRAE[s] || 0); } return Math.max(0, Math.min(1, a / b)); };
/** Lo que pagan de más los turnos después de dormir ahí, en por ciento */
export const descanso = (h, k) => h?.c?.[k] ? Math.round(HOGAR[k].d[0] + (HOGAR[k].d[1] - HOGAR[k].d[0]) * completa(h, k)) : 0;
export const VACIO = () => ({ c: {}, e: null, ll: 0, b: 0, rd: 0, al: 0, ca: 0, pm: {}, px: null });
/** El robo: qué parte se llevan, el tope, lo que tardan en abrir el baúl (ms) y desde cuánto vale la pena. A cada quien, una vez por día del pueblo */
/** Lo que cuida la casa. Se compra una vez y sirve en todas las tuyas */
export const SEGURO = { al: { n: 'Alarma', v: 4500, x: 'Te avisa en cuanto alguien entra, suena al forzar el baúl y abrirlo tarda el doble.' }, ca: { n: 'Cámaras', v: 3200, x: 'Ves tu casa en vivo desde donde estés, con la hora de cada visita.' } };
export const ROBO = { parte: .25, tope: 60000, tarda: 8000, minimo: 200 };
export const tarda = h => ROBO.tarda * (h?.al ? 2 : 1);
export const botin = h => Math.floor(Math.min(ROBO.tope, (h?.b || 0) * ROBO.parte));
/** Quien tiene baúl: el que ya vive en algún lado */
export const conBaul = j => !!j?.ho?.e;
const ent = (x, m) => Number.isInteger(x) && x >= 0 && x <= m ? x : 0;
/** Deja sólo lo que existe, con números sanos */
export function limpiaK(c) {
  const q = c?.ho, o = VACIO(); for (const k of CLAVES) { const a = q?.c && Object.hasOwn(q.c, k) ? q.c[k] : null; if (!a || typeof a !== 'object') continue; const n = {}; for (const s of HOGAR[k].l) { const v = Math.max(TRAE[s] || 0, ent(a.n?.[s], NIV)); if (v) n[s] = v; } o.c[k] = { n, mu: ent(a.mu, MUROS.length - 1), te: ent(a.te, TELAS.length - 1), cu: ent(a.cu, OBRAS.length - 1) }; }
  o.e = typeof q?.e === 'string' && Object.hasOwn(o.c, q.e) ? q.e : Object.keys(o.c).pop() || null; o.ll = q?.ll || (o.e && q?.b === undefined) ? 1 : 0; /* a quien ya tenía casa antes del baúl le toca empezar con llave */ o.b = Number.isFinite(+q?.b) ? Math.floor(Math.min(1e15, Math.max(0, +q.b))) : 0; if (!o.e) o.b = 0; o.rd = ent(q?.rd, 1e9); o.al = ent(q?.al, 1); o.ca = ent(q?.ca, 1); for (const m in MASCOTAS) if (q?.pm && Object.hasOwn(q.pm, m)) o.pm[m] = ent(q.pm[m], MASCOTAS[m].c.length - 1); o.px = typeof q?.px === 'string' && Object.hasOwn(o.pm, q.px) ? q.px : null;
  const de = Math.floor(+c?.de); return { ho: o, de: de > 0 ? Math.min(20, de) : 0 };
}

const pon = (j, k, x) => { j.ho = { ...j.ho, c: { ...j.ho.c, [k]: { ...j.ho.c[k], ...x } } }; };
/** Comprar y arreglar. Cambia la cuenta y da el evento, o el texto de por qué no se pudo. `rg`: rango de la persona */
export function obra(j, a, rg) {
  const h = j.ho ||= VACIO(), k = Object.hasOwn(HOGAR, a.k || '') ? a.k : null;
  switch (a.o) {
    case 'compra': { if (!k) return; if (h.c[k]) return 'Ya es tuya.'; if (rg < HOGAR[k].r) return { r: HOGAR[k].r }; const x = paga(j, HOGAR[k].v); if (x) return x; j.ho = { ...h, c: { ...h.c, [k]: { n: { ...TRAE }, mu: 0, te: 0, cu: 0 } }, e: k }; return { e: 'casa', o: 'compra', k }; }
    case 'mejora': { if (!k || !h.c[k] || !HOGAR[k].l.includes(a.s)) return; const n = nivel(h, k, a.s) + 1; if (n > NIV) return 'Ya está en lo mejor.'; if (a.n !== undefined && a.n !== n) return; const x = paga(j, mejora(k, a.s, n)); if (x) return x; pon(j, k, { n: { ...h.c[k].n, [a.s]: n } }); return { e: 'casa', o: 'mejora', k, s: a.s, n }; }
    case 'pinta': { if (!k || !h.c[k]) return; const L = { mu: MUROS, te: TELAS, cu: OBRAS }[a.q]; if (!L || !Number.isInteger(a.n) || !L[a.n] || h.c[k][a.q] === a.n) return; if (a.q !== 'cu') { const x = paga(j, pintarC(k)); if (x) return x; } pon(j, k, { [a.q]: a.n }); return { e: 'casa', o: 'pinta', k }; }
    case 'elige': if (k && h.c[k]) j.ho = { ...h, e: k }; return k && h.c[k] ? { e: 'casa', o: 'elige', k } : undefined;
    case 'llave': j.ho = { ...h, ll: h.ll ? 0 : 1 }; return { e: 'casa', o: 'llave', ll: j.ho.ll };
    case 'segura': { const q = Object.hasOwn(SEGURO, a.x || '') ? a.x : null; if (!q) return; if (!h.e) return 'Primero necesitas una casa.'; if (h[q]) return 'Ya la tienes.'; const x = paga(j, SEGURO[q].v); if (x) return x; j.ho = { ...j.ho, [q]: 1 }; return { e: 'casa', o: 'segura', x: q }; }
    case 'mascota': { const m = Object.hasOwn(MASCOTAS, a.x || '') ? a.x : null, M = MASCOTAS[m]; if (!m || !Number.isInteger(a.n) || !M.c[a.n]) return; const ya = Object.hasOwn(h.pm, m); if (!h.e) return 'Primero necesitas una casa.'; if (ya && h.pm[m] === a.n) return; const x = paga(j, ya ? PELAJE : M.v); if (x) return x; j.ho = { ...h, pm: { ...h.pm, [m]: a.n }, px: ya ? h.px : m }; return { e: 'casa', o: 'mascota', x: m, nu: ya ? 0 : 1 }; }
    case 'pasea': if (a.x !== null && !Object.hasOwn(h.pm, a.x || '')) return; j.ho = { ...h, px: a.x }; return { e: 'casa', o: 'pasea' };
  }
}
