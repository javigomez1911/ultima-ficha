// La partida: quién está, cuánto trae y qué pasa en cada mesa. Corre sólo en el aparato del anfitrión.
import { dinero, saca, rebasa, CARTERA, paga } from './pago.js';
import * as S from './servicio.js'; import { limpiaH, pasa, come, hambre, BIEN, MUY, AGUANTA, REPONE, CUENTA, PLATOS, donde } from './comida.js'; import { limpiaK, obra, descanso, nivel, HOGAR, CUARTO, ROBO, tarda, botin } from './casas.js'; import * as RL from './reloj.js'; import { limpiaA, compraA, pintaA, AUTOS } from './garaje.js'; import { limpiaF, rango as rangoF, faltaR, PUNTOS, PROPINAS, MAXF, niega, pideAuto, pideRopa } from './fama.js';
import { limpiaB, presta, pagaB, amaneceB, retiene, proximo, suyo } from './banco.js'; import { porTurno, dobleC, evento, junta, precioR } from './evento.js'; import { SalaR } from './salar.js'; import { ahora, limpiaHu, frenoH, anotaH, checada } from './guardia.js'; import { limpiaRec } from './arrancon.js'; import { RENTA, renta, limpiaBi, ESTA } from './renta.js'; import { anota } from './caminos.js'; import * as G from './reglas.js'; import * as HE from './holdem.js'; import * as CZ from './crazymath.js'; import { NEG, PROPINA, LLENO, compraN, costo, sucs, enCaja, corta, atiende, CLIEN, limpiaN } from './negocios.js'; import { nomina, parteDe, apunta, limpiaU, DURA } from './nomina.js'; import { HACE, limpiaX, alDia, avanza, enBolsa, premio, oficio, diaP, porCobrar } from './dinero.js'; import { MODA, RVACIA, limpiaR, tiene, suma as sumaR } from './moda.js'; import * as DT from './dragon.js'; import * as DD from './dados.js'; import { SalaP, esPk } from './salap.js'; import { SalaT } from './torneo.js'; import { evaluatePerfectPairs, evaluate21Plus3 } from './sidebets.js';
export const REG = { inicio: 25000, dinero: 10000, diaria: 10000, vale: 500, entrada: 200, minimo: 5, compra: 2500000, topeJug: 8 };
/** Límites de cada mesa. `lado`: apuestas secundarias. `jp`: apuesta fija del jackpot. `zo`: en qué zona está. */
export const MESAS = {
  r: { nom: 'Ruleta', lug: 8, min: 10, max: 5000, zo: 'casino' }, b: { nom: 'Blackjack', lug: 7, min: 10, max: 5000, lado: { min: 5, max: 500 }, zo: 'casino' }, c: { nom: 'Baccarat', lug: 7, min: 10, max: 5000, lado: { min: 5, max: 500 }, zo: 'casino' }, h: { nom: "Texas Hold'em", lug: 6, min: 10, max: 2000, lado: { min: 5, max: 500 }, jp: 5, zo: 'casino' },
  r2: { nom: 'Ruleta alta', lug: 8, min: 1000, max: Infinity, zo: 'casino' }, b2: { nom: 'Blackjack alto', lug: 7, min: 1000, max: Infinity, lado: { min: 500, max: Infinity }, zo: 'casino' }, c2: { nom: 'Baccarat alto', lug: 7, min: 1000, max: Infinity, lado: { min: 500, max: Infinity }, zo: 'casino' }, h2: { nom: "Hold'em alto", lug: 6, min: 1000, max: Infinity, lado: { min: 500, max: Infinity }, jp: 100, zo: 'casino' },
  z: { nom: 'Crazy Time', lug: 12, min: 1, max: Infinity, zo: 'casino' },
  p: { nom: 'Póker', lug: 6, min: 400, max: 4000, cg: 20, zo: 'casino' }, p2: { nom: 'Póker alto', lug: 6, min: 40000, max: Infinity, cg: 2000, zo: 'casino' },
  t: { nom: 'Dragón Tigre', lug: 7, min: 10, max: 5000, lado: { min: 5, max: 500 }, zo: 'casino' }, t2: { nom: 'Dragón Tigre alto', lug: 7, min: 1000, max: Infinity, lado: { min: 500, max: Infinity }, zo: 'casino' },
  d: { nom: 'Dados', lug: 7, min: 10, max: 5000, lado: { min: 5, max: 500 }, zo: 'casino' }, d2: { nom: 'Dados altos', lug: 7, min: 1000, max: Infinity, lado: { min: 500, max: Infinity }, zo: 'casino' } };
const ZON = { r: G.APR, b: { a: 1, pp: 1, t3: 1 }, c: { j: 1, b: 1, e: 1, pj: 1, pb: 1, s6: 1 }, h: { a: 1, t: 1, j: 1 }, t: DT.PAGOS, d: DD.CAS, p: {}, z: Object.fromEntries(CZ.TIPOS.map(k => [k, 1])) }, PRINC = { b: { a: 1 }, h: { a: 1 }, c: { j: 1, b: 1 }, t: { d: 1, t: 1 }, d: DD.PRIN };
/** Lo que se puede apostar en una mesa, en palabras. Crazy Time y las mesas altas no tienen tope: cada quien juega lo que tenga */
export const rango = m => { const C = MESAS[m], n = x => x.toLocaleString('es-MX'); return C.cg ? `ciegas ${n(C.cg / 2)} y ${n(C.cg)}${C.max === Infinity ? ', sin límite' : ''}` : C.max === Infinity ? `desde ${n(C.min)}, sin límite` : `de ${n(C.min)} a ${n(C.max)}`; };
/** Límite que le toca a una casilla */
export const limite = (m, z) => { const C = MESAS[m], k = m[0]; if (k === 'h' && z === 'j') return { min: C.jp, max: C.jp }; return C.lado && !PRINC[k][z] ? C.lado : C; };
/** Lo que tarda el dealer en cada carta, en milisegundos */
export const PASO = 600;
/** Tiempos de Crazy Time, en milisegundos */
export const TZ = { apuesta: 15000, giro: 12500, intro: 3400, moneda: 8200, muestra: 3500, mezcla: 3200, elige: 10000, tiro: 6200, tablero: 2600, cae: 2200, vuelta: 9000, pausa: 2600, pago: 5200 };
const PALOS = ['spades', 'hearts', 'clubs', 'diamonds'], naipe = c => ({ rank: G.NOMV[G.valor(c)], suit: PALOS[G.palo(c)] });
/** min: antes de esto no se cobra. Los turnos duran siempre lo mismo; se dejan diez segundos por si los relojes no van iguales */
export const TRAB = { tacos: { nom: 'Taquería El Compadre', min: DURA.tacos - 10 }, autos: { nom: 'Autolavado La Espuma', min: DURA.autos - 10 }, cajas: { nom: 'Paquetería Rápido', min: DURA.cajas - 10 }, taxi: { nom: 'Sitio Mirador', min: DURA.taxi - 10 }, luz: { nom: 'Eléctrica Don Volta', min: DURA.luz - 10 }, nieve: { nom: 'Nevería Copo', min: DURA.nieve - 10 }, pits: { nom: 'Taller Los Pits', min: DURA.pits - 10 }, pesca: { nom: 'Muelle El Anzuelo', min: DURA.pesca - 10 }, pizza: { nom: 'Pizzería La Leña', min: DURA.pizza - 10 }, gas: { nom: 'Gasolinera La Bomba', min: DURA.gas - 10 }, obra: { nom: 'Constructora La Viga', min: DURA.obra - 10 } };
/** Lo que cuesta pedir tacos desde una mesa: se le paga completo a quien está en la taquería */
export const TACOS = 40;
const YACERRO = `Ya cerraron. Abren a las ${RL.relojito(RL.ABRIR)}. Duerme para que amanezca.`;
const SINCOMER = 'Tienes demasiada hambre. Come algo primero.', SINDORMIR = 'Ya es muy tarde. Vete a dormir para que amanezca.';
/** Milisegundos desde que alguien llega hasta que el sueño lo puede vencer, y lo que tarda en amanecer con todos acostados */
export const LLEGA = 180000, CIERRA = 4500;
/** Nombre público de un aparato. La clave nunca se comparte. */
export function idDe(k) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < k.length; i++) { const c = k.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return ((a >>> 0).toString(36) + (b >>> 0).toString(36)).slice(0, 11); }
/** Manos que puede abrir una persona en blackjack. La de su lugar lleva su nombre; las demás, `nombre~lugar` */
export const MANOS = 3; export const duen = q => q.split('~')[0], misManos = (o, id) => Object.keys(o || {}).filter(q => duen(q) === id);
/** Lugar principal de una persona en una mesa, y todos los suyos */
export const asiento = (v, id) => v?.pri?.[id] ?? (v ? v.as.indexOf(id) : -1), lugares = (v, id) => v.as.map((x, i) => x === id ? i : -1).filter(i => i >= 0);
/** Una mano de baccarat para el historial */
const anotaBac = (g, j, b) => { const x = G.puntos(g === 'j' ? j : b); return anota(g, G.valor(j[0]) === G.valor(j[1]), G.valor(b[0]) === G.valor(b[1]), g !== 'e' && (g === 'j' ? j : b).length === 2 && x >= 8 ? x : 0); };
/** Una mano de Dragón Tigre, con las mismas letras del baccarat: j es Dragón y b es Tigre */
const anotaDT = (d, t) => { const g = DT.gana(d, t); return anota(g === 'd' ? 'j' : g === 't' ? 'b' : 'e', false, false, 0); };
/** Lo que llega de otra persona nunca trae etiquetas: sus textos se dibujan en pantalla */
export const sinHtml = x => typeof x === 'string' ? x.replace(/[<>&"]/g, '') : Array.isArray(x) ? x.map(sinHtml) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sinHtml(v)])) : x;
const JUGADAS_BJ = new Set(['pide', 'planta', 'dobla', 'divide', 'rinde', 'seguro', 'sinseguro']);
const suma = o => { let s = 0; for (const k in o) s += o[k]; return s; };

/** Lo más que guarda una cuenta. Igual que en base/v5-tope.sql; más allá los números pierden exactitud */
export const TOPE = 1e15;
const limpiaC = c => { if (!c || typeof c !== 'object') return null; const n = (x, m = 1e12) => Number.isFinite(+x) ? Math.min(m, Math.max(0, Math.floor(+x * 4) / 4)) : 0, exp = {}; for (const k in TRAB) if (+c.exp?.[k] > 0) exp[k] = Math.floor(n(c.exp[k], 9999)); return { rg: c.rg === undefined || c.rg === null ? null : Math.floor(n(c.rg, TOPE)), fichas: n(c.fichas, TOPE), pesos: Math.floor(n(c.pesos, TOPE)), exp, racha: Math.floor(n(c.racha, 999)), turnos: Math.floor(n(c.turnos, 1e6)), max: n(c.max, TOPE), rev: Math.floor(n(c.rev)), rp: limpiaR(c.rp), ...limpiaH(c), ...limpiaA(c), ...limpiaN(c, ahora()), ...limpiaX(c, ahora()), ...limpiaF(c), ...limpiaK(c), ...limpiaU(c), ...limpiaHu(c, ahora()), ...limpiaRec(c), ...limpiaB(c), ...limpiaBi(c, ahora()) }; };
export class Partida {
  /** o: { hist: el baccarat ya trae historial, mundo: { dueno, pozo } guardado de otra vez } */
  constructor(t = 0, o = {}) { this.t = t; this.s0 = Number.isFinite(o.mundo?.s0) ? o.mundo.s0 : RL.inicio(t, Date.now() / 1000); this.nn = RL.esNoche(this.hora()); this.dn = this.diaP(); this.mesas = MESAS; this.J = {}; this.dueno = o.mundo?.dueno || null; this.pozo = {}; for (const k in MESAS) if (MESAS[k].jp) { const se = HE.jackpotSeed(MESAS[k].jp); this.pozo[k] = Math.min(HE.JACKPOT.cap * MESAS[k].jp, Math.max(se, Math.floor(+o.mundo?.pozo?.[k] || 0))); } this.sucio = new Set([...Object.keys(MESAS), 'J']); this.ev = []; this.M = {}; for (const k in MESAS) this.M[k] = this.nueva(k); this.zap = {}; for (const k in MESAS) if (/[bct]/.test(k[0])) this.zap[k] = []; this.ped = []; this.sec = 1; if (o.hist) for (const k in MESAS) if (/[ctd]/.test(k[0])) this.rueda(k, 12 + G.azar(20)); }
  nueva(k) { const t = k[0]; return { fase: 'espera', fin: 0, as: Array(MESAS[k].lug).fill(null), pri: {}, ap: {}, li: {}, hist: [], ron: 0, res: {}, ...(t === 'r' ? { n: null, ini: 0, sem: 0 } : t === 'b' ? { D: [], H: {}, tu: null, seg: {}, lu: {} } : t === 'c' ? { Pj: [], Pb: [], gana: null } : t === 'h' ? { C: {}, com: [], D: [], dec: {}, pas: {}, et: null, jug: [] } : t === 'p' ? this.nuevaP(k) : t === 't' ? { D: null, T: null, gana: null } : t === 'd' ? { dd: null, ini: 0, sem: 0 } : { seg: null, top: null, ini: 0, sem: 0, b: null }) }; }
  /** Personas de verdad que están conectadas */
  gentes(menos) { return Object.values(this.J).filter(j => j.aqui && !j.bot && j.id !== menos); }
  avisa(e) {
    this.ev.push(e); const L = (k, q, v) => this.logra(e.id, k, q, v); switch (e.e) {
      case 'pago': for (const id in e.p) { const { a, v } = e.p[id]; if (!(a > 0)) continue; if (this.tor(id)) { this.manoT(id); continue; } /* las manos del torneo no son de tus objetivos */ const j = this.J[id]; if (j && !j.bot) { const x = j.dx; j.dx = { ...x, j: (x.j || 0) + 1 }; if (anotaH(j, ahora())) this.ev.push({ e: 'checa', id }); } this.logra(id, 'mano', e.m[0]); if (v > a) this.logra(id, 'gano'); } break;
      case 'sueldo': if (e.v > 0) L('gana', null, Math.floor(e.v)); if (e.q >= .5) L('turno', e.tr); if (e.q >= .9) L('fino'); break;
      case 'cobra': L('cobra', null, e.v); break; case 'plata': L('plata'); break; case 'come': L('come'); break; case 'negocio': L('mejora'); break; case 'casa': if (e.o === 'mejora') L('mejora'); break; case 'bolsa': L('bolsa'); break; case 'hace': L(e.q); break; case 'rocola': L('rocola'); break;
      case 'ar': if (e.o === 'fin') for (const id of e.q) { const r = this.ar?.res?.[id]; if (r && !r.x && r.rx >= 0) this.logra(id, 'corre'); } break;
    }
  }
  /** Suma reputación. Avisa cuando sube de rango */
  fama(id, n) { const j = this.J[id]; if (!j || j.bot || !(n > 0)) return; const a = rangoF(j.fa); j.fa = Math.min(MAXF, (j.fa || 0) + n); const r = rangoF(j.fa); if (r > a) this.ev.push({ e: 'rango', id, r }); this.marca('J'); }
  /** Avanza los objetivos del día de una persona */
  /** Qué día va en el pueblo. Cambia al amanecer */
  diaP() { return diaP(this.t / 1000 + this.s0); }
  /** Empieza el día h de una persona. Lo cumplido que no cobró se le paga antes de cambiar los objetivos */
  estrena(j, h) { const x = j.dx, o = x && h > x.d ? porCobrar(j) : null; if (x && h <= x.d) return; if (o?.v) { this.ingresa(j, o.v); this.fama(j.id, o.n * PUNTOS.encargo + o.c * PUNTOS.cofre); } const era = x?.d || 0; alDia(j, h); if (era) { const b = amaneceB(j, ahora(), this.enJuego(j.id) + this.porLlegar(j.id)); if (b) { for (const q of b.em || []) if (q.t === 'casa') this.desaloja(j.id, q.k); this.avisa({ e: 'banco', o: 'cobra', id: j.id, ...b }); } } if (o?.v || era) this.avisa({ e: 'dia', id: j.id, v: o?.v || 0 }); this.marca('J'); }
  /** Lo que alguien gana entra a su cartera. Si tiene pagos atrasados, el banco se queda una parte. Regresa cuánto */
  /** El banco se llevó esa casa: todos los que estén adentro salen al pueblo, también quien dormía */
  desaloja(id, k) { for (const o of this.gentes()) if (o.lugar === 'casa' && o.en === id && o.ek === k) { S.levanta(o); o.lugar = 'pueblo'; o.en = o.ek = o.rt = null; o.du = null; o.ga = 0; } }
  ingresa(j, v) { j.pesos += v; const x = retiene(j, v); if (x) this.ev.push({ e: 'banco', o: 'retiene', id: j.id, v: x, fin: j.pr ? 0 : 1, fa: j.pr?.v || 0 }); return x; }
  logra(id, k, q, v) { const j = this.J[id]; if (!j || j.bot) return; for (const x of avanza(j, k, q, v)) this.ev.push({ e: 'listo', id, x: x.t, v: premio(j, x.p) }); this.marca('J'); }
  marca(...k) { for (const x of k) this.sucio.add(x); }
  en(m, ms, f) { const M = this.M[m]; M._t = this.t + ms; M._f = f; }
  fase(m, f, ms = 0) { const M = this.M[m]; M.fase = f; M.fin = ms ? this.t + ms : 0; this.marca(m, 'J'); }
  tic(t) { this.t = Math.max(this.t, t); for (const k in this.M) { const M = this.M[k]; for (let i = 0; i < 40 && M._f && M._t <= this.t; i++) { const f = M._f; M._f = null; f.call(this); } } if (this.t - (this._tz || 0) > 1000) { const pt = Math.min(5000, this.t - (this._tz ?? this.t)); this._tz = this.t; this.noche(pt); { const h = this.diaP(); if (h > this.dn) { this.dn = h; for (const j of this.gentes()) this.estrena(j, Math.max(h, (j.dx?.d || 0) + 1)); } } for (const j of this.gentes()) { const rb = rebasa(j); if (rb) { this.avisa({ e: 'baul', o: 'solo', id: j.id, v: rb }); this.marca('J'); } if (j.du) continue; /* dormido no da hambre */ const a = Math.ceil(hambre(j)), n = pasa(j, pt); if (hambre(j) > 0) j.h0 = null; else { j.h0 ??= this.t; if (this.t - j.h0 >= AGUANTA) this.desmaya(j); } if (n !== null) this.avisa({ e: 'hambre', id: j.id, n }); if (Math.ceil(j.ha) !== a) this.marca('J'); if (j.pv && this.t - j.pv.t > S.VENTANA * 1000) { j.pv = null; this.marca('J'); } if (j.rg) this.atadas(j.id); if (j.pd && this.t >= j.pd.f) { this.avisa({ ...S.llega(j, this.t), id: j.id }); this.marca('J'); } } const Z = this.M.z; if (Z.fase === 'espera' && this.gentes().some(j => j.lugar === 'casino')) this.abreZ(); this.ticP(); this.ticT(); } this.ticA(); }

  /* ----- el día, la noche y el cansancio ----- */
  /** La hora del pueblo, de 0 a 24 */
  hora() { return RL.horaDe(this.t / 1000 + this.s0); }
  /** Lo que detiene a alguien en este momento, o null */
  /** Lo que impide jugar o trabajar. Si le toca checar se lo pide y regresa true: no hay nada que decir */
  frena(j, tr) { const f = frenoH(j, ahora(), tr); if (f === 'checa') { this.ev.push({ e: 'checa', id: j.id, ...(tr ? { tr } : {}) }); return true; } return f; }
  freno(j) { return hambre(j) <= 0 ? SINCOMER : RL.desvelo(this.hora()) && !this.tor(j.id) ? SINDORMIR : null; }
  /** Nadie se queda sin comer: a quien aguanta demasiado lo levantan en la taquería, ya cenado */
  desmaya(j) {
    if (j.trab || this.correA(j.id) || (this.enMesa(j.id) && !esPk(j.mesa) && this.t - j.h0 < AGUANTA * 2)) return; /* lo empezado se termina */ this.para(j.id); S.levanta(j); j.lugar = 'pueblo'; j.en = j.ek = null; const v = dinero(j) >= CUENTA ? CUENTA : 0; saca(j, v); j.ha = REPONE; j.h0 = null; this.avisa({ e: 'desmayo', id: j.id, v }); this.marca('J');
  }
  acuesta(j, d) { this.para(j.id); S.regresa(j); S.levanta(j); j.pv = null; j.du = d; this.marca('J'); }
  /** De noche todos se acuestan, y sólo con todos acostados amanece. A quien no se acuesta lo vence el sueño */
  noche(pt) {
    const G = this.gentes(), h = this.hora(), nn = RL.esNoche(h); if (nn && !this.nn && G.length) { this.avisa({ e: 'noche' }); for (const j of G) if (j.pr && dinero(j) < proximo(j.pr)) this.avisa({ e: 'banco', o: 'ojo', id: j.id, v: proximo(j.pr), em: j.pr.v > 0 ? 1 : 0 }); } if (nn !== this.nn) { this.nn = nn; this.marca('J'); } if (!nn || !G.length) { this.am = null; for (const j of G) if (j.du) { j.du = null; this.marca('J'); } return; }
    if (h >= RL.VENCE && h < RL.ALBA) for (const j of G) { if (j.du || this.t - (j.te || 0) < LLEGA || this.correA(j.id)) continue; if (h < RL.ESPERA - .1 && (j.trab || (this.enMesa(j.id) && !esPk(j.mesa)))) continue; if (this.tor(j.id)) continue; /* el torneo termina en minutos: ya dormirá */ j.trab = null; this.acuesta(j, { d: 'suelo' }); this.avisa({ e: 'vencido', id: j.id }); }
    if (!G.every(j => j.du)) { this.am = null; if (h >= RL.ESPERA && h < RL.ALBA) { this.s0 -= pt / 1000; this.marca('J'); } return; } /* el día no llega solo */
    this.am ??= this.t + CIERRA; if (this.t < this.am) return; this.am = null; this.s0 += RL.faltan(h, RL.AMANECE); this.nn = false; const D = {};
    for (const j of G) { const { d, k, q } = j.du, o = q && this.J[q]; D[j.id] = j.de = d === 'casa' ? descanso(j.ho, k) : d === 'visita' ? Math.floor(descanso(o?.ho, k) / 2) : d === 'hotel' ? CUARTO[j.du.l].de : 0; j.ha = Math.max(5, hambre(j) - (d === 'suelo' ? 25 : 10)); j.du = null; j.hp = 0; } this.avisa({ e: 'amanece', de: D }); this.marca('J');
  }
  /** Irse a la cama: en casa, en la de un amigo donde ya está, en el hotel o en una banca */
  duerme(j, a) {
    if (!RL.esNoche(this.hora())) return 'Todavía no es de noche.'; if (j.trab) return 'Primero termina tu turno.'; if (j.du) return;
    if (a.d === 'casa' && j.lugar === 'casa' && j.en !== j.id && this.J[j.en]?.ho.c[j.ek]) return j.ga = 0, this.acuesta(j, { d: 'visita', k: j.ek, q: j.en });
    if (a.d === 'casa') { const k = j.lugar === 'casa' && j.en === j.id ? j.ek : j.ho.e; if (!k) return 'Todavía no tienes casa.'; this.acuesta(j, { d: 'casa', k }); j.ga = 0; j.lugar = 'casa'; j.en = j.id; j.ek = k; return; }
    if (a.d === 'hotel') { const l = a.l === 'posada' ? 'posada' : 'hotel', c = CUARTO[l]; if (j.hp !== c.hp) { if (paga(j, c.v)) return `El cuarto cuesta $${c.v} en dinero. En una banca se duerme gratis.`; j.hp = c.hp; } this.acuesta(j, { d: 'hotel', l }); } else if (a.d === 'banca') this.acuesta(j, { d: 'banca' }); else return;
    j.lugar = 'pueblo'; j.en = j.ek = null;
  }
  /** Comprar, arreglar, entrar y salir de las casas */
  casa(j, a) {
    if (a.o === 'llave' && j.lugar === 'casino') return 'La llave se echa en la puerta de tu casa.';
    if (a.o === 'entra') { const o = this.J[a.q || j.id], k = Object.hasOwn(HOGAR, a.k || '') ? a.k : o?.ho?.e; if (j.lugar !== 'pueblo' || j.trab) return 'Primero sal al pueblo.'; if (!o || !o.ho?.c[k]) return 'Ahí no vive nadie todavía.'; if (o.id !== j.id && !o.aqui) return `${o.nom} no está en el pueblo.`; if (o.id !== j.id && o.ho.ll) return `${o.nom} cerró con llave.`; j.lugar = 'casa'; j.en = o.id; j.ek = k; j.ga = a.g ? 1 : 0; j.rt = null; if (o.id === j.id && !j.ga) j.ho = { ...j.ho, ll: 0 }; /* para entrar hay que abrir, y así se queda hasta que le eche llave */ this.avisa({ e: 'casa', o: 'entra', id: j.id, q: o.id }); this.marca('J'); return; }
    if (a.o === 'mete' || a.o === 'saca') return this.baul(j, a); if (a.o === 'fuerza' || a.o === 'roba') return this.roba(j, a);
    if (a.o === 'garage') { if (j.lugar !== 'casa' || j.du) return; j.ga = a.v ? 1 : 0; this.marca('J'); return; }
    if (a.o === 'compra' ? j.lugar === 'casino' || j.trab : a.o === 'mejora' || a.o === 'pinta' ? !(j.lugar === 'casa' && j.en === j.id && j.ek === a.k) : false) return a.o === 'compra' ? 'Las casas se compran en el pueblo.' : 'Eso se hace dentro de tu casa.';
    const x = obra(j, a, rangoF(j.fa)); if (!x || typeof x === 'string') return x || undefined; if (x.r) return niega(x.r); if (x.o === 'llave' && x.ll) for (const o of this.gentes(j.id)) if (o.en === j.id && !o.du) { o.lugar = 'pueblo'; o.en = o.ek = null; } this.avisa({ ...x, id: j.id }); this.marca('J');
  }
  /** Guardar y sacar del baúl propio, adentro de casa */
  baul(j, a) {
    const n = x => Math.floor(x).toLocaleString('es-MX'), h = j.ho, v = Math.floor(+a.v); if (j.lugar !== 'casa' || j.en !== j.id || j.ek !== h?.e || j.ga) return 'Tu baúl está en tu casa.'; if (!(v >= 1)) return 'Escribe cuánto.';
    if (a.o === 'mete') { if (v > j.pesos) return `Traes $${n(j.pesos)}.`; j.pesos -= v; j.ho = { ...h, b: (h.b || 0) + v }; } else { if (v > (h.b || 0)) return `Hay $${n(h.b)}.`; if (j.pesos + v > CARTERA) return `En la cartera caben $${n(CARTERA)}.`; j.ho = { ...h, b: h.b - v }; j.pesos += v; }
    this.avisa({ e: 'baul', o: a.o, id: j.id, v }); this.marca('J');
  }
  /** Por qué no se puede abrir el baúl de o, o nada */
  noRoba(j, o) { if (!o || o.id === j.id || j.lugar !== 'casa' || j.en !== o.id || j.ek !== o.ho?.e || j.ga || j.du) return 'Aquí no hay baúl.'; if (!o.aqui) return 'Ya no se puede: salió del pueblo.'; if (o.lugar === 'casa' && o.en === o.id) return `${o.nom} está en casa.`; if (o.ho.rd >= this.diaP()) return 'Hoy ya le robaron. Cambió la combinación hasta mañana.'; if ((o.ho.b || 0) < ROBO.minimo) return 'El baúl está casi vacío.'; }
  /** Robar: primero se fuerza la cerradura, con el dueño avisado, y a los segundos se abre. El dinero cambia de manos: no se crea ni se pierde */
  roba(j, a) {
    const o = this.J[j.en], no = this.noRoba(j, o); if (no) { j.rt = null; return no; }
    if (a.o === 'fuerza') { j.rt = this.t; this.avisa({ e: 'baul', o: 'fuerza', id: j.id, q: o.id }); return; }
    if (!Number.isFinite(j.rt) || this.t - j.rt < tarda(o.ho) - 400) return 'Todavía no abre.'; const v = Math.min(botin(o.ho), Math.floor(TOPE - j.pesos)); j.rt = null; if (!(v >= 1)) return; o.ho = { ...o.ho, b: o.ho.b - v, rd: this.diaP() }; j.pesos += v; this.avisa({ e: 'baul', o: 'roba', id: j.id, q: o.id, v }); this.marca('J');
  }
  /* ----- jugadores ----- */
  /** d: nombre y aspecto. c: la cuenta que trae la persona. Gana la versión más nueva entre la suya y la que ya se conoce aquí. */
  entra(id, d, c) {
    let j = this.J[id]; c = limpiaC(c); const nueva = !j; if (!j) j = this.J[id] = { id, fichas: REG.inicio, rg: REG.inicio, pesos: REG.dinero, lugar: 'pueblo', mesa: null, trab: null, t0: 0, turnos: 0, racha: 0, exp: {}, max: REG.inicio, rev: 0, rp: RVACIA(), ...limpiaH(null), ...limpiaA(null), ...limpiaN(null, ahora()), ...limpiaX(null, ahora()), ...limpiaF({ fa: 0 }), ...limpiaK(null), ...limpiaU(null), ...limpiaHu(null, ahora()), ...limpiaRec(null), ...limpiaB(null), ...limpiaBi(null), du: null, en: null, ek: null }; if (!j.aqui) { j.te = this.t; j.du = null; j.co = 0; }
    const nuevo = nueva && !c; if (c && (nueva || c.rev > (j.rev || 0))) { const ej = nueva ? 0 : this.enJuego(id), rg = j.rg; Object.assign(j, c); if (c.rg === null) { if (nueva) { j.rg = 0; j.pesos += REG.dinero; this.cortesia(id, REG.inicio); this.avisa({ e: 'bienvenida', id, f: REG.inicio, v: REG.dinero }); } else j.rg = rg; } /* la bienvenida es una por cuenta: quien ya jugaba la recibe la primera vez que vuelve */ j.fichas = Math.max(0, j.fichas - ej); if (!nueva) j.pesos = Math.max(0, j.pesos - this.porLlegar(id)); } /* lo guardado ya incluye lo que está en la mesa */ j.rev = Math.max(j.rev || 0, c?.rev || 0) + 1;
    Object.assign(j, { nom: String(d.nom || 'Alguien').replace(/[<>&"]/g, '').trim().slice(0, 14) || 'Alguien', per: Math.min(19, Math.max(0, d.per | 0)), col: Math.min(7, Math.max(0, d.col | 0)), aqui: true }); this.estrena(j, this.diaP()); if (nuevo) this.avisa({ e: 'bienvenida', id, f: REG.inicio, v: REG.dinero }); this.marca('J'); return j; }
  sale(id) { const j = this.J[id]; if (!j) return; this.dejaA(id); j.aqui = false; j.trab = null; j.du = null; S.regresa(j); S.levanta(j); j.pv = null; this.para(id); this.ped = this.ped.filter(p => { if (p.id === id) j.pesos += TACOS; return p.id !== id; }); this.revisaPed(); this.marca('J'); }
  /** Lo que tiene sobre las mesas y todavía no se resuelve */
  /** Dinero que ya pagó por comida que no le ha llegado. Si se va, se le regresa */
  porLlegar(id) { return this.ped.filter(p => p.id === id).length * TACOS + (this.J[id]?.pd?.v || 0) + this.apartado(id); }
  /** Sus fichas de verdad que están en las mesas. En el torneo no hay ninguna */
  enJuego(id) { return this.tor(id) ? 0 : this.enMesa(id); }
  /** Todo lo que tiene sobre las mesas, sea de lo que sea */
  enMesa(id) {
    let s = 0; for (const k in this.M) { const M = this.M[k], t = k[0]; if (t === 'p') { s += this.enJuegoP(id, k); continue; } if (M.fase === 'pago' || !M.ap[id]) continue;
      if (t === 'b') { for (const q of misManos(M.ap, id)) { s += M.H[q] ? M.H[q].reduce((x, h) => x + (h.rinde || G.sumaBJ(this.vals(h.c)).t > 21 ? 0 : h.ap), 0) + (M.segp ? 0 : M.seg[q] || 0) : M.ap[q].a || 0; if (!M.lado) s += (M.ap[q].pp || 0) + (M.ap[q].t3 || 0); } } else s += suma(M.ap[id]); } return s; }
  cobra(id, v) { const j = this.J[id], q = this.tor(id); if (!j || !v) return; if (q) { q.f += v; this.marca('J'); return; } this.abona(j, v); }
  /** A sus fichas de verdad, aunque esté en el torneo */
  abona(j, v) { j.fichas += v; j.max = Math.max(j.max, j.fichas); if (j.fichas >= REG.minimo) j.cero = 0; this.marca('J'); }
  /** Fichas de cortesía: sólo sirven para apostar. `rg` es cuántas de las que trae no se cambian ni se regalan. Baja cuando pierde; lo que gane por encima es suyo */
  cortesia(id, n) { const j = this.J[id]; n = Math.floor(Math.min(n, TOPE - j.fichas)); if (!(n > 0)) return 0; j.rg = this.atadas(id) + n; this.abona(j, n); return n; }
  atadas(id) { const j = this.J[id]; if (!j.rg) return j.rg = 0; return j.rg = Math.max(0, Math.min(j.rg, Math.floor(j.fichas + this.enJuego(id)))); }
  libres(id) { const j = this.J[id]; return Math.max(0, Math.floor(j.fichas - this.atadas(id))); }
  gasta(id, v) { const j = this.J[id]; if (!j || !(v > 0) || this.trae(id) < v) return false; this.mueve(id, -v); this.marca('J'); return true; }
  /** Cuánto dinero tendría que cambiar por fichas para pagar v: 0 si ya le alcanza, -1 si ni así */
  cambiar(id, v) { const j = this.J[id], q = this.tor(id); if (q) return q.f >= v ? 0 : -1; /* en el torneo no se compran fichas */ if (j.fichas >= v) return 0; const d = Math.ceil(v - j.fichas); return dinero(j) >= d ? d : -1; }
  /** Cambia justo lo que falta para pagar v a media mano. c: lo que decía el botón; si ya no es eso, no se toca su dinero. Regresa texto si no se pudo */
  completa(id, v, c) { const d = this.cambiar(id, v), j = this.J[id]; if (!d) return; if (this.tor(id)) return 'No te alcanzan las fichas del torneo.'; if (d < 0) return 'No te alcanza, ni cambiando tu dinero.'; if (d !== c) return `Te faltan ${d.toLocaleString('es-MX')} fichas. Cambia dinero y vuelve a tocar.`; this.atadas(id); saca(j, d); j.fichas += d; j.max = Math.max(j.max, j.fichas); j.cero = 0; this.avisa({ e: 'caja', id, v: d, q: 'fichas', mano: 1 }); this.marca('J'); }
  /** Con más dinero en la mano se abren jugadas que no alcanzaba a pagar: su mesa se entera en ese momento */
  veMesa(id) { const m = this.J[id]?.mesa; if (m && /[bh]/.test(m[0])) this.marca(m); }
  quebrado(id) { const j = this.J[id]; return !this.tor(id) && j.fichas < REG.minimo && j.fichas + dinero(j) + this.porLlegar(id) + enCaja(j, ahora()) + enBolsa(j, ahora()) < REG.entrada && !this.enJuego(id); }
  /** Sin fichas: si hay amigos se puede quedar adentro a esperar ayuda; si está solo, a trabajar */
  revisaQuiebra(ids) { for (const id of ids) { const j = this.J[id]; if (!j || j.bot || j.lugar !== 'casino' || !this.quebrado(id) || j.cero) continue; const am = this.gentes(id).length > 0; j.cero = 1; if (!am) { this.para(id); j.lugar = 'pueblo'; } this.avisa({ e: 'quiebra', id, am }); this.marca('J'); } }
  para(id) { for (const k in this.M) { const M = this.M[k]; if (!M.as.includes(id)) continue; if (esPk(k)) { M.as[M.as.indexOf(id)] = null; delete M.pri[id]; this.dejaP(id, k); continue; } if (M.fase === 'apuesta') this.borra(id, k); M.as.forEach((x, i) => { if (x === id) M.as[i] = null; }); delete M.pri[id]; delete M.li[id]; const t = k[0]; if (t === 'b' && M.fase === 'turnos' && M.tu?.id === id) { for (const q of misManos(M.H, id)) M.H[q].forEach(h => h.fin = 1); this.sigueBJ(k); } if (t === 'b' && M.fase === 'seguro' && M.H[id] && M.seg[id] === undefined) { for (const q of misManos(M.H, id)) M.seg[q] = 0; if (M.ord.every(q => M.seg[q] !== undefined)) this.en(k, 300, () => this.asoma(k)); } if (t === 'h' && M.fase === 'decide' && this.tocaHe(id, k)) this.holdem(id, M.et === 'river' ? 'fuera' : 'pasa', k); this.marca(k); this.revisaListos(k); } if (this.J[id]) this.J[id].mesa = null; this.marca('J'); }
  /** Toma un lugar. En blackjack se pueden tomar hasta tres; todos llevan la misma apuesta. */
  sienta(id, m, i, v) {
    const j = this.J[id], M = this.M[m], bj = m[0] === 'b', ab = M.fase === 'espera' || M.fase === 'apuesta'; if (j.lugar !== MESAS[m].zo) return 'Esa mesa está dentro del casino.'; if (j.pr?.v > 0 && m !== 'z' && MESAS[m].max === Infinity && M.as[i] !== id) return 'Con pagos atrasados en el banco no se entra a las mesas altas.'; if (!Number.isInteger(i) || i < 0 || i >= M.as.length) return; if (esPk(m)) return this.sientaP(id, m, i, v);
    if (M.as[i] === id) { const otro = bj && lugares(M, id).find(x => x !== i); if (!bj || otro === undefined) return; if (!ab) return 'Espera a que termine la ronda.'; const pr = M.pri[id] === i, q = `${id}~${pr ? otro : i}`; if (pr) { M.pri[id] = otro; if (M.lu[id] !== undefined) M.lu[id] = otro; } // si suelta el principal, otro de los suyos toma su papel
      if (M.ap[q]) { this.cobra(id, suma(M.ap[q])); delete M.ap[q]; delete M.lu[q]; } M.as[i] = null; this.marca(m, 'J'); return; }
    if (M.as[i]) return 'Ese lugar está ocupado.'; if (bj && Object.keys(M.lu).some(q => M.lu[q] === i && duen(q) !== id)) return 'Ahí hay una mano en juego. Espera a la siguiente ronda.';
    if (bj && j.mesa === m) { if (!ab) return 'Espera a que termine la ronda para tomar otro lugar.'; if (lugares(M, id).length >= MANOS) return `Puedes jugar hasta ${MANOS} lugares.`; const A = M.ap[id]; if (A) { if (!this.gasta(id, suma(A))) return `No te alcanza para poner ${suma(A).toLocaleString('es-MX')} también en ese lugar.`; const q = `${id}~${i}`; M.ap[q] = { ...A }; M.lu[q] = i; delete M.li[id]; } M.as[i] = id; this.marca(m, 'J'); return; }
    if (j.mesa === m && !ab && !bj) return 'Espera a que termine la ronda.'; if (j.mesa) this.para(id); M.as[i] = id; M.pri[id] = i; j.mesa = m; this.marca(m, 'J');
  }
  /** Le pasa fichas o pesos a otra persona. El dinero se mueve: no se crea ni se pierde. */
  /** Si se puede dar: regresa cuánto, o por qué no */
  puedeDar(id, a) { const j = this.J[id], o = this.J[a.id], q = a.q === 'pesos' ? 'pesos' : 'fichas', v = Math.min(Math.floor(+a.v), Math.floor(TOPE - (o?.[q] || 0))); if (!o || o.bot || !o.aqui) return 'Esa persona no está en el pueblo.'; if (o.id === id) return 'Son tuyas.'; if (j.pr?.v > 0) return 'Tienes pagos atrasados en el banco. Ponte al corriente para poder dar.'; if (!(+a.v >= 1)) return 'Escribe cuánto quieres dar.'; if (v > suyo(j)) return suyo(j) ? `Lo prestado no se regala. Puedes dar hasta ${suyo(j).toLocaleString('es-MX')}.` : 'Lo prestado no se regala. Primero paga tu préstamo.'; if (!(v >= 1)) return 'Ya no le cabe más a su cuenta.'; if ((q === 'pesos' ? dinero(j) : j[q]) < v) return q === 'pesos' ? `Sólo tienes $${Math.floor(dinero(j)).toLocaleString('es-MX')}.` : `Sólo traes ${Math.floor(j[q]).toLocaleString('es-MX')} fichas.`; if (q === 'fichas' && this.libres(id) < v) return `Las fichas de cortesía no se regalan. Puedes dar ${this.libres(id).toLocaleString('es-MX')}.`; return v; }
  da(id, a) { const v = this.puedeDar(id, a); if (typeof v !== 'number') return v; const j = this.J[id], o = this.J[a.id], q = a.q === 'pesos' ? 'pesos' : 'fichas'; if (q === 'fichas') this.atadas(o.id); q === 'pesos' ? saca(j, v) : j[q] -= v; o[q] += v; o.max = Math.max(o.max, o.fichas); if (o.fichas >= REG.minimo) o.cero = 0; this.avisa({ e: 'da', de: id, id: o.id, v, q }); this.veMesa(o.id); this.veMesa(id); this.marca('J'); this.revisaQuiebra([id]); }

  /** Todo lo que pide un jugador pasa por aquí. Regresa un aviso si no se pudo. */
  accion(id, a) {
    const j = this.J[id]; if (!j || !j.aqui || !a) return 'No estás en la sala.'; if (this.correA(id) && ['sienta', 'trabaja', 'lugar', 'casa', 'silla', 'duerme', 'corre'].includes(a.a)) return a.a === 'corre' ? undefined : 'Primero termina la carrera.'; if (j.si && ['sienta', 'trabaja', 'lugar', 'casa'].includes(a.a)) { S.levanta(j); this.marca('J'); } if (j.du && (['sienta', 'trabaja', 'lugar', 'silla', 'despierta'].includes(a.a) || (a.a === 'casa' && a.o === 'entra'))) { j.du = null; this.marca('J'); } const M = Object.hasOwn(this.M, a.m) ? this.M[a.m] : null;
    switch (a.a) {
      case 'lugar': if (a.l === 'casino' && j.lugar === 'pueblo') { if (j.trab) return 'Primero termina tu turno.'; if (j.fichas + dinero(j) + enCaja(j, ahora()) < REG.entrada && !this.tor(id) && !this.enJuego(id) && !this.gentes(id).some(x => x.lugar === 'casino')) return `Para entrar necesitas al menos $${REG.entrada}. Busca trabajo en el pueblo.`; j.lugar = 'casino'; } else if (a.l === 'pueblo') { if (j.lugar === 'casa' && j.en === id && !j.ga && j.ho.ll) j.ho = { ...j.ho, ll: 0 }; /* al salir se abre la puerta: la llave se echa desde afuera */ j.rt = null; this.para(id); j.lugar = a.l; j.en = j.ek = null; } this.marca('J'); return;
      case 'duerme': return this.duerme(j, a);
      case 'despierta': return;
      case 'casa': return this.casa(j, a);
      case 'bici': { if (j.lugar !== 'pueblo' || j.trab || j.du) return; const t = ahora(), mas = j.bi > t, f = renta(j, t); if (f === null) return 'Ya tienes la bici por una hora.'; const x = paga(j, RENTA.v); if (x) return x; j.bi = f; this.avisa({ e: 'bici', id, s: ESTA.some(e => e.id === a.s) ? a.s : null, mas }); this.marca('J'); return; }
      case 'da': return this.da(id, a);
      case 'torneo': return this.torneo(id, a);
      case 'ar': return this.arrancon(id, a);
      case 'ayuda': if (this.t - (j.ta || -1e9) < 20000) return 'Ya pediste ayuda. Dales un momento.'; if (!this.gentes(id).length) return 'No hay nadie más en el pueblo.'; j.ta = this.t; this.avisa({ e: 'ayuda', id }); return;
      case 'cambia': { if (j.lugar !== 'casino') return 'La caja está dentro del casino.'; const de = a.de === 'fichas' ? 'fichas' : 'pesos', q = de === 'pesos' ? 'fichas' : 'pesos', n = x => Math.floor(x).toLocaleString('es-MX'), hay = de === 'pesos' ? dinero(j) : j.fichas; if (hay < (a.v === undefined ? 1e-9 : 1)) return `No traes ${de === 'pesos' ? 'dinero' : 'fichas'} para cambiar.`; if (a.v !== undefined && !(+a.v >= 1)) return 'Escribe cuánto quieres cambiar.';
        const lib = this.libres(id); if (de === 'fichas' && lib < 1) return 'Tus fichas son de cortesía: sirven para apostar. Lo que ganes por encima sí se cambia.'; const p = a.v === undefined ? de === 'fichas' ? lib : hay : Math.floor(+a.v), v = Math.min(p, Math.floor(TOPE - j[q])); if (!(v > 0)) return `Ya no le ${q === 'pesos' ? 'cabe más dinero' : 'caben más fichas'} a tu cuenta.`; if (p > hay) return de === 'pesos' ? `Sólo tienes $${n(hay)}.` : `Sólo traes ${n(hay)} fichas.`; if (de === 'fichas' && p > lib) return `Puedes cambiar ${n(lib)} fichas. Las otras son de cortesía, para apostar.`; if (de === 'pesos') { saca(j, v); j.fichas += v; } else { j.fichas -= v; this.ingresa(j, v); } if (j.fichas >= REG.minimo) j.cero = 0; j.max = Math.max(j.max, j.fichas); this.avisa({ e: 'caja', id, v, q }); this.marca('J'); this.veMesa(id); return; }
      case 'regalo': case 'cofre': case 'encargo': case 'todo': case 'moneda': case 'meta': case 'compraA': case 'vendeA': { const r = HACE[a.a](j, a, ahora(), v => { this.ingresa(j, v); }); if (!r || typeof r === 'string') return r; if (r.e === 'regalo') r.f = this.cortesia(id, REG.diaria); if (r.n || r.c) if (r.e === 'encargo' || r.e === 'cofre') this.fama(id, r.n * PUNTOS.encargo + r.c * PUNTOS.cofre); this.avisa({ ...r, id, q: 'pesos' }); this.marca('J'); return; }
      case 'cobra': { const t = ahora(); corta(j, t); const v = Math.floor(j.ca); if (v < 1) return 'Todavía no hay nada que cobrar.'; j.ca -= v; this.ingresa(j, v); this.avisa({ e: 'cobra', id, v, q: 'pesos' }); this.marca('J'); return; }
      case 'banco': { if (a.o === 'pide') { if (j.lugar !== 'pueblo' || j.trab) return 'El Banco Mirador está en la Calle Mirador.'; const x = presta(j, a.v, a.n); if (typeof x === 'string') return x; j.pesos += x.v; j.cero = 0; this.avisa({ e: 'banco', o: 'pide', id, v: x.v, q: x.q, n: x.n }); this.marca('J'); this.veMesa(id); return; } if (a.o !== 'paga') return; const x = pagaB(j, a.v); if (typeof x === 'string') return x; this.avisa({ e: 'banco', o: 'paga', id, ...x }); this.marca('J'); return; }
      case 'negocio': { if (!Object.hasOwn(NEG, a.k)) return; const n = j.neg[a.k] || 0, u = costo(a.k, n), c = Math.min(50, Math.max(1, Math.floor(+a.c) || 1)); if (u === null) return 'Ya está en el nivel más alto.'; { const fr = faltaR(a.k, n, j.fa); if (fr) return niega(fr); } if (a.n !== undefined && a.n !== n) return; const { q, v } = c > 1 && dinero(j) >= u ? compraN(a.k, n, c, dinero(j), rangoF(j.fa)) : { q: 1, v: u }, no = paga(j, v); if (no) return no; corta(j, ahora()); j.neg = { ...j.neg, [a.k]: n + q }; if (!n) j.cl = { ...j.cl, [a.k]: ahora() + CLIEN * 60000 }; /* la novedad: abre con clientela */ this.avisa({ e: 'negocio', id, k: a.k, n: n + q, s: sucs(n + q) > sucs(n) && n ? sucs(n + q) : 0 }); this.marca('J'); return; }
      case 'ropa': { const x = Object.hasOwn(MODA, a.x) ? MODA[a.x] : null, r = j.rp || RVACIA(); if (a.o === 'nada') { j.rp = { ...r, p: {} }; this.marca('J'); return; } if (!x) return; const c = Number.isInteger(a.c) && x.c[a.c] ? a.c : 0; if (a.o === 'quita') { const { [x.s]: _, ...p } = r.p; j.rp = { ...r, p }; this.marca('J'); return; }
        if (a.o === 'pon') { if (!tiene(r, x.id)) return 'Primero hay que comprarlo.'; j.rp = { ...r, p: { ...r.p, [x.s]: [x.id, c] } }; this.marca('J'); return; } if (a.o !== 'compra' || tiene(r, x.id)) return; if (rangoF(j.fa) < pideRopa(x.v)) return niega(pideRopa(x.v)); if (j.lugar !== 'pueblo' || j.trab) return 'La Percha está en la Avenida del Puerto.'; { const v = precioR(x.v, ahora()); if (+a.v < v) return 'La barata ya terminó: ese precio ya no está.'; const no = paga(j, v); if (no) return no; }
        const n = sumaR(r, x.id); n.p[x.s] = [x.id, c]; j.rp = n; this.avisa({ e: 'ropa', id, x: x.id }); this.marca('J'); return; }
      case 'come': { if (donde(PLATOS[a.x]?.l) === 'pueblo' && Object.hasOwn(PLATOS, a.x) && RL.cerrado(this.hora())) return 'Ya cerraron. De noche se come en la barra del casino o en tu casa.'; const x = j.mesa || j.si ? S.pide(j, a.x, this.t) : come(j, a.x, nivel(this.J[j.en]?.ho, j.ek, 'cocina')); if (!x || typeof x === 'string') return x; this.avisa({ ...x, id }); this.marca('J'); return; }
      case 'auto': { if (a.o === 'elige' ? j.lugar === 'casino' || j.trab : j.lugar !== 'pueblo' || j.trab) return 'La agencia está en La Costera.'; if (a.o === 'elige') { if (!Object.hasOwn(j.au.c, a.x)) return; j.au = { ...j.au, e: a.x }; this.marca('J'); return; } if (a.o === 'compra' && Object.hasOwn(AUTOS, a.x) && !Object.hasOwn(j.au.c, a.x) && rangoF(j.fa) < pideAuto(AUTOS[a.x].v)) return niega(pideAuto(AUTOS[a.x].v)); const x = a.o === 'compra' ? compraA(j, a.x, a.n) : a.o === 'pinta' ? pintaA(j, a.x, a.n) : null; if (!x || typeof x === 'string') return x || undefined; this.avisa({ ...x, id }); this.marca('J'); return; }
      case 'vuelta': { const v = Math.round(+a.v); if (!(v >= 9000 && v < 6e5) || j.lugar !== 'pueblo' || (j.vu && v >= j.vu)) return; const p = !Object.values(this.J).some(o => o.id !== id && o.aqui && o.vu && o.vu <= v); j.vu = v; this.avisa({ e: 'record', id, v, p }); this.marca('J'); return; }
      case 'silla': { if (a.s === null) { if (S.levanta(j)) this.marca('J'); return; } if (!S.esSilla(a.s) || j.trab || j.mesa || (a.s[0] === 'b') !== (j.lugar === 'casino')) return; if (Object.values(this.J).some(o => o.id !== id && o.aqui && o.si === a.s)) return 'Ese lugar está ocupado.'; S.levanta(j); j.si = a.s; this.marca('J'); return; }
      case 'muerde': { if (this.t - (j.tb || -1e9) < 900) return; const x = S.muerde(j); if (!x) return; j.tb = this.t; this.avisa({ ...x, id }); this.marca('J'); return; }
      case 'propina': { const x = S.propina(j, a, this.t); if (!x || typeof x === 'string') return x; if (x.b) { const d = j.dx; if ((d.p || 0) < PROPINAS) { j.dx = { ...d, p: (d.p || 0) + 1 }; this.fama(id, PUNTOS.propina); x.f = PUNTOS.propina; } this.logra(id, 'propina'); } this.avisa({ ...x, id }); this.marca('J'); return; }
      case 'hace': if (!['perro', 'pan'].includes(a.q) || j.lugar !== 'pueblo' || this.t - (j.tc || -1e9) < 1500) return; j.tc = this.t; this.avisa({ e: 'hace', id, q: a.q }); return;
      case 'rocola': { const n = +a.n; if (j.lugar !== 'casino' || !Number.isInteger(n) || n < 0 || n >= S.DISCOS.length || this.t - (this.tr || -1e9) < 2500) return; this.tr = this.t; this.roc = n; this.avisa({ e: 'rocola', id, n }); this.marca('J'); return; }
      case 'compra': if (j.lugar !== 'casino') return 'Hay que estar en el casino.'; if (this.dueno?.id === id) return 'El casino ya es tuyo.'; if (paga(j, REG.compra)) return `El casino cuesta $${REG.compra.toLocaleString('es-MX')} en dinero.`; this.dueno = { id, nom: j.nom }; this.avisa({ e: 'dueno', id }); this.marca('J'); return;
      case 'checa': { const x = checada(j, ahora(), a.ok === true || a.ok === 1); this.marca('J'); if (x === 'descansa') return this.frena(j); return; }
      case 'sienta': { if (!M) return; const no = this.niegaT(id, a.m); if (no) return no; const f = this.freno(j) || this.frena(j); if (f) return f === true ? undefined : f; } return this.sienta(id, a.m, a.i, a.v);
      case 'pk': return this.jugadaP(id, a);
      case 'recarga': return this.recargaP(id, a.v);
      case 'para': this.para(id); return;
      case 'corre': { const v = a.v && hambre(j) >= MUY ? 1 : 0; if ((j.co || 0) !== v) { j.co = v; this.marca('J'); } return; }
      case 'trabaja': if (!Object.hasOwn(TRAB, a.tr) || j.lugar !== 'pueblo') return; if (RL.cerrado(this.hora())) return YACERRO; { const f = this.freno(j) || this.frena(j, a.tr); if (f) return f === true ? undefined : f; } if (this.ocupado(a.tr, id)) return 'Ya no hay lugar en este turno. Prueba en otro negocio.'; j.pu = Object.values(this.J).some(x => x.id !== id && x.aqui && x.trab === a.tr && !x.pu) ? 1 : 0; j.trab = a.tr; j.t0 = this.t; j.comp = 0; this.marca('J'); return;
      case 'deja': if (j.trab) j.racha = 0; j.trab = null; this.revisaPed(); this.marca('J'); return;
      case 'tacos': return this.pideTacos(id);
      case 'paga': { if (!j.trab) return; const T = TRAB[j.trab]; if (this.t - j.t0 < T.min * 1000) return 'Todavía no terminas el turno.'; const q = Math.min(1, Math.max(0, +a.q || 0)), { s, ex, racha, comp, of, ofi, bien, des, rot, ve } = nomina(j, j.trab, q, a.ex, Object.values(this.J).some(x => x.id !== id && x.aqui && x.trab)), base = s + ex, parte = parteDe(j, j.trab, q); let prop = 0;
        if (j.trab === 'tacos') { for (const p of this.ped) { prop += TACOS; const c = this.J[p.id]; if (c) c.ha = Math.min(100, hambre(c) + 45); this.avisa({ e: 'tacos', id: p.id, de: id }); } const com = this.ped.map(p => p.id); this.ped = []; this.revisaQuiebra(com); } const suyo = base + racha + comp + ofi + parte + bien + des + rot, xt = porTurno(ahora(), this.t - j.t0), dob = suyo * (xt - 1), v = suyo + prop + dob, ban = this.ingresa(j, v); j.ul = apunta(j, j.trab); j.exp = { ...j.exp, [j.trab]: (j.exp?.[j.trab] || 0) + (q >= .5 ? 1 : 0) }; j.racha = q >= .5 ? (j.racha || 0) + 1 : 0; const tr = j.trab, ll = q >= .5 && j.neg[tr] ? 1 : 0; let cl = 0; if (q >= .5) { const t = ahora(); corta(j, t); cl = atiende(j, tr, t); if (ll) { j.nk = tr; j.nx = t + LLENO * 60000; } } this.fama(id, Math.round(PUNTOS.turno * Math.max(.3, q))); const va = q >= .5 ? this.cortesia(id, Math.round(REG.vale * q / 50) * 50) : 0; j.trab = null; j.turnos++; anotaH(j, ahora(), true); this.avisa({ e: 'sueldo', id, va, v, tr, base, ex, racha, comp, prop, q, n: j.racha, ll, cl, ofi, parte, bien, des, rot, ve, of, on: oficio(j.exp[tr]), dob, xt, ban }); this.marca('J'); return; }
      case 'apuesta': { const f = this.niegaT(id, a.m, 1) || this.freno(j) || this.frena(j); return f ? (f === true ? undefined : f) : this.apuesta(id, a.m, a.z, +a.v); }
      case 'fija': { const f = this.niegaT(id, 'z', 1) || this.freno(j) || this.frena(j); return f ? (f === true ? undefined : f) : this.fija(id, a.ap); }
      case 'apuestas': { const f = this.niegaT(id, a.m, 1) || this.freno(j) || this.frena(j); return f ? (f === true ? undefined : f) : this.cambiaAp(id, a.m, a.ap); }
      case 'borra': return this.borra(id, a.m);
      case 'listo': if (M && M.fase === 'apuesta' && M.ap[id]) { M.li[id] = 1; this.marca(a.m); this.revisaListos(a.m); } return;
      case 'bj': return j.mesa?.[0] === 'b' ? this.jugadaBJ(id, a.x, j.mesa, a) : undefined;
      case 'he': if (a.et !== undefined && j.mesa && this.M[j.mesa].et !== a.et) return; return j.mesa?.[0] === 'h' ? this.holdem(id, a.x, j.mesa, false, a.c) : undefined;
      case 'cz': return this.eligeZ(id, a.x);
    }
  }
  /** Desde una mesa se le pide de cenar a un amigo que está trabajando */
  pideTacos(id) { const j = this.J[id]; if (!j.mesa) return 'Siéntate en una mesa para pedir.'; if (this.ped.some(p => p.id === id)) return 'Tu orden ya va en camino.'; if (!Object.values(this.J).some(x => x.trab === 'tacos')) return 'Nadie está atendiendo la taquería.'; if (this.ped.length >= 3) return 'La taquería está llena.'; { const no = paga(j, TACOS); if (no) return no; } this.ped.push({ id, nom: j.nom }); this.avisa({ e: 'orden', id }); }
  /** Si ya no hay quien atienda, se regresa lo pagado */
  revisaPed() { if (!this.ped.length || Object.values(this.J).some(x => x.trab === 'tacos')) return; for (const p of this.ped) if (this.J[p.id]) { this.J[p.id].pesos += TACOS; this.avisa({ e: 'sintacos', id: p.id }); } this.ped = []; this.marca('J'); }
  /** Los locales tienen dos puestos; en la calle caben todos */
  ocupado(tr, id) { return tr !== 'taxi' && Object.values(this.J).filter(x => x.trab === tr && x.id !== id).length >= 2; }
  apuesta(id, m, z, v) {
    if (!Object.hasOwn(MESAS, m)) return; const M = this.M[m], t = m[0], L = limite(m, z), mi = lugares(M, id); if (!mi.length) return 'Toma un lugar para apostar.'; if (!Object.hasOwn(ZON[t], z) || !(v > 0) || (t === 'z' ? v % 1 : v % 5)) return;
    if (M.fase !== 'espera' && M.fase !== 'apuesta') return 'Las apuestas están cerradas.'; const A = M.ap[id] || {}, ya = A[z] || 0, n = t === 'b' ? mi.length : 1;
    if (t === 'h' && z === 'j') { if (ya) return 'El jackpot es una sola apuesta fija por mano.'; v = L.min; } if (L !== MESAS[m] && (t === 'b' || t === 'h') && !A.a) return t === 'b' ? 'Primero pon tu apuesta principal.' : 'Primero pon tu ante.';
    if (ya + v > L.max) return `El máximo aquí es ${L.max.toLocaleString('es-MX')}.`; if (ya + v < L.min) return `El mínimo aquí es ${L.min.toLocaleString('es-MX')}.`; if (t === 'c' && ((z === 'j' && A.b) || (z === 'b' && A.j))) return 'Elige Jugador o Banca, no los dos.'; if (t === 't' && ((z === 'd' && A.t) || (z === 't' && A.d))) return 'Elige Dragón o Tigre, no los dos.';
    let cu = v * n; if (t === 'h') { if (z === 'a') cu = v * 2; const ante = z === 'a' ? ya + v : A.a; if (this.trae(id) < cu + ante) return `Ante y ciega van iguales, y guarda al menos ${ante.toLocaleString('es-MX')} para poder jugar tu mano.`; }
    if (!this.gasta(id, cu)) return n > 1 ? `Son ${n} lugares: cuesta ${cu.toLocaleString('es-MX')}. Baja la ficha o suelta un lugar.` : 'No te alcanzan las fichas.';
    A[z] = ya + v; if (t === 'h' && z === 'a') A.b = A.a; M.ap[id] = A; if (t === 'b') { M.lu[id] = M.pri[id]; for (const i of mi) if (i !== M.pri[id]) { M.ap[`${id}~${i}`] = { ...A }; M.lu[`${id}~${i}`] = i; } }
    delete M.li[id]; if (M.fase === 'espera') t === 'z' ? this.abreZ() : (this.fase(m, 'apuesta', 25000), this.en(m, 25000, () => this.arranca(m))); this.marca(m);
  }
  /** Crazy Time: deja la apuesta completa como la pide (deshacer, repetir, doblar) */
  fija(id, ap) { const M = this.M.z; if (!M.as.includes(id) || !ap || typeof ap !== 'object') return; if (M.fase !== 'espera' && M.fase !== 'apuesta') return 'Las apuestas están cerradas.'; const N = {}; for (const k of CZ.TIPOS) { const v = Math.floor(+ap[k] || 0); if (v < 0) return; if (v) N[k] = v; } const de = suma(M.ap[id] || {}), a = suma(N); if (this.trae(id) + de < a) return 'No te alcanzan las fichas.'; this.mueve(id, de - a); if (a) M.ap[id] = N; else delete M.ap[id]; delete M.li[id]; if (a && M.fase === 'espera') this.abreZ(); this.marca('z', 'J'); }
  borra(id, m) { const M = Object.hasOwn(this.M, m) && this.M[m]; if (!M || M.fase !== 'apuesta' || !M.ap[id]) return; for (const q of misManos(M.ap, id)) { this.cobra(id, suma(M.ap[q])); delete M.ap[q]; if (M.lu) delete M.lu[q]; } delete M.li[id]; if (m !== 'z') { if (!Object.keys(M.ap).length) { M._f = null; this.fase(m, 'espera'); } else this.revisaListos(m); } this.marca(m); }
  /** Deshacer, doblar y repetir: deja la apuesta completa como se pide, o no toca nada si algo no cabe */
  cambiaAp(id, m, ap) {
    if (!Object.hasOwn(MESAS, m) || m === 'z' || !ap || typeof ap !== 'object') return; const M = this.M[m], t = m[0]; if (M.fase !== 'espera' && M.fase !== 'apuesta') return 'Las apuestas están cerradas.'; if (!lugares(M, id).length) return 'Toma un lugar para apostar.';
    const l = Object.keys(ap).filter(z => Object.hasOwn(ZON[t], z) && +ap[z] > 0).sort((a, b) => (b === 'a') - (a === 'a')); if (l.length > 160 || l.some(z => +ap[z] % 5)) return; if (!l.length) return this.borra(id, m);
    const f = this.trae(id), fase = M.fase, va = misManos(M.ap, id).map(q => [q, M.ap[q], M.lu?.[q]]); for (const [q, A] of va) { this.mueve(id, suma(A)); delete M.ap[q]; if (M.lu) delete M.lu[q]; }
    for (const z of l) { const e = this.apuesta(id, m, z, +ap[z]); if (!e) continue; for (const q of misManos(M.ap, id)) { delete M.ap[q]; if (M.lu) delete M.lu[q]; } for (const [q, A, i] of va) { M.ap[q] = A; if (M.lu && i !== undefined) M.lu[q] = i; } this.mueve(id, f - this.trae(id)); if (fase === 'espera' && M.fase !== 'espera') { M._f = null; this.fase(m, 'espera'); } this.marca(m, 'J'); return e; }
    this.marca(m, 'J');
  }
  /** Si todos los que apostaron ya dijeron "listo", no se espera el reloj */
  revisaListos(m) { const M = this.M[m]; if (M.fase !== 'apuesta' || m === 'z') return; const l = [...new Set(Object.keys(M.ap).map(duen))]; if (l.length && l.every(x => M.li[x] || !M.as.includes(x))) { if (M.as.some(x => x && !M.ap[x] && !this.J[x]?.bot)) { if (M.fin - this.t > 10000) { M.fin = this.t + 10000; this.en(m, 10000, () => this.arranca(m)); this.marca(m); } return; } // se espera un momento a quien está sentado y no ha apostado
    M.fin = this.t + 600; this.en(m, 600, () => this.arranca(m)); this.marca(m); } }
  arranca(m) { const M = this.M[m]; M.ron++; M.res = {}; M.li = {}; ({ r: this.gira, b: this.reparteBJ, c: this.reparteBac, h: this.reparteHe, z: this.giraZ, t: this.reparteDT, d: this.tiraD })[m[0]].call(this, m); }
  carta(v) { return [v, this.sec++]; }
  saca(m, n) { const z = this.zap[m]; return z.pop(); }
  /** En el evento del casino cada apuesta ganada vale doble o más, también las extras aunque se pierda la principal. Sin máximo. gan: lo que ganaron, sin restar las que perdieron. Se anota en P para que se vea aparte. Regresa cuántas fichas se agregan */
  extra(id, P) { const j = this.J[id], t = ahora(), x = j && !j.bot && !this.tor(id) ? Math.min(dobleC(P.gan ?? P.v - P.a, t), Math.max(0, Math.floor(TOPE - j.fichas - P.v))) : 0; if (x > 0) { P.x2 = x; P.xn = evento(t).x; } return x; }
  /** Lo que le toca a alguien por sus casillas. v: lo que regresa; a: lo que apostó; gan: lo que ganó cada apuesta por su cuenta */
  salda(k, A, paga) { const L = Object.keys(A).map(z => [z, paga(z, A[z]), A[z]]); return { v: L.reduce((s, x) => s + x[1], 0), a: suma(A), gan: junta(k, L) }; }
  /** Cierra la ronda: paga, avisa y limpia la mesa */
  cierra(m, pagos, ms) { const M = this.M[m]; for (const id in pagos) { const P = pagos[id], x2 = this.extra(id, P); this.cobra(id, P.v + x2); M.res[id] = pagos[id]; } this.fase(m, 'pago', ms); this.avisa({ e: 'pago', m, p: pagos }); this.en(m, ms, () => { const ids = Object.keys(pagos), h = M.hist, as = M.as; this.M[m] = { ...this.nueva(m), hist: h, as, pri: M.pri, ron: M.ron, ...(m[0] === 'r' ? { n: M.n, sem: M.sem, ini: M.ini } : m[0] === 'd' ? { dd: M.dd, sem: M.sem, ini: M.ini } : m === 'z' ? { seg: M.seg, sem: M.sem, ini: M.ini } : {}) }; this.marca(m, 'J'); this.revisaQuiebra(ids); }); }

  /* ----- ruleta ----- */
  gira(m) { const M = this.M[m]; M.n = G.azar(37); M.sem = G.azar(1e6); M.ini = this.t; this.fase(m, 'giro', 13500); this.en(m, 13500, () => { M.hist = [M.n, ...M.hist].slice(0, 100); const P = {}; for (const id in M.ap) { let v = 0; for (const k in M.ap[id]) v += G.pagaRuleta(k, M.ap[id][k], M.n); P[id] = { v, a: suma(M.ap[id]) }; } this.cierra(m, P, 6500); }); }

  /* ----- blackjack: se reparte y se juega de derecha a izquierda, vista la mesa desde los jugadores ----- */
  reparteBJ(m) {
    const M = this.M[m]; if (this.zap[m].length < 78) { this.zap[m] = G.barajas(6); this.zap[m].pop(); this.avisa({ e: 'baraja', m }); }
    M.ord = Object.keys(M.ap).sort((a, b) => M.lu[b] - M.lu[a]); M.H = {}; M.segp = 0; M.seg = {}; for (const id of M.ord) M.H[id] = [{ c: [], ap: M.ap[id].a }];
    for (let v = 0; v < 2; v++) { for (const id of M.ord) M.H[id][0].c.push(this.carta(this.saca(m))); M.D.push(this.carta(this.saca(m))); }
    M.tapada = true; this.fase(m, 'reparto'); this.en(m, (M.ord.length + 1) * 2 * PASO + 800, () => { this.pagaLado(m); for (const id of M.ord) if (G.esBJ(this.vals(M.H[id][0].c))) M.H[id][0].fin = M.H[id][0].bj = 1; if (G.vbj(M.D[0][0]) === 11) { this.fase(m, 'seguro', 12000); this.en(m, 12000, () => this.asoma(m)); for (const id of M.ord) if (!M.as.includes(duen(id))) M.seg[id] = 0; if (M.ord.every(x => M.seg[x] !== undefined)) this.asoma(m); } else this.asoma(m); });
  }
  /** Perfect Pairs y 21+3: se pagan al terminar el reparto, sin tocar la carta tapada ni la mano principal */
  pagaLado(m) {
    const M = this.M[m], up = naipe(M.D[0][0]), P = {}; M.lado = {};
    for (const id of M.ord) {
      const [a, b] = this.vals(M.H[id][0].c).map(naipe), A = M.ap[id], r = {};
      if (A.pp) r.pp = evaluatePerfectPairs(a, b, A.pp);
      if (A.t3) r.t3 = evaluate21Plus3(a, b, up, A.t3);
      if (!A.pp && !A.t3) continue;
      M.lado[id] = r; const d = duen(id), v = (r.pp?.totalReturn || 0) + (r.t3?.totalReturn || 0), p = P[d] ||= { a: 0, v: 0, gan: 0 }; p.a += (A.pp || 0) + (A.t3 || 0); p.v += v; for (const q of [r.pp, r.t3]) if (q?.won) p.gan += q.netWin;
    }
    for (const d in P) this.cobra(d, P[d].v + this.extra(d, P[d]));
    for (const id in M.lado) { const p = P[duen(id)]; if (p.x2) for (const q of Object.values(M.lado[id])) if (q.won) q.xn = p.xn; }
    if (Object.keys(P).length) { this.avisa({ e: 'lado', m, p: P }); this.marca(m); }
  }
  vals(l) { return l.map(c => c[0]); }
  asoma(m) { const M = this.M[m]; for (const id of M.ord) M.seg[id] ??= 0; if (G.esBJ(this.vals(M.D))) { M.tapada = false; this.fase(m, 'dealer'); this.en(m, 1800, () => this.pagaBJ(m)); } else { for (const id of M.ord) if (M.seg[id]) M.segp = 1; this.fase(m, 'turnos'); this.sigueBJ(m); } }
  sigueBJ(m) { const M = this.M[m]; for (const id of M.ord) for (let k = 0; k < M.H[id].length; k++) { const h = M.H[id][k]; if (h.fin) continue; if (!M.as.includes(duen(id))) { h.fin = 1; continue; } if (h.c.length < 2) h.c.push(this.carta(this.saca(m))); if (h.ases || G.sumaBJ(this.vals(h.c)).t === 21) { h.fin = 1; continue; } const d = duen(id), nu = M.tu?.q !== id || M.tu?.k !== k; M.tu = { id: d, q: id, k }; this.fase(m, 'turnos', 25000); this.en(m, 25000, () => { h.fin = 1; this.sigueBJ(m); }); if (nu) this.avisa({ e: 'turno', m, id: d }); return; } M.tu = null; this.fase(m, 'dealer'); this.en(m, 900, () => { M.tapada = false; this.marca(m); const vivo = M.ord.some(id => M.H[id].some(h => !h.bj && !h.rinde && G.sumaBJ(this.vals(h.c)).t <= 21)); this.en(m, 1100, () => vivo ? this.dealerBJ(m) : this.pagaBJ(m)); }); }
  dealerBJ(m) { const M = this.M[m]; if (G.sumaBJ(this.vals(M.D)).t < 17) { M.D.push(this.carta(this.saca(m))); this.marca(m); this.en(m, 1100, () => this.dealerBJ(m)); } else this.en(m, 500, () => this.pagaBJ(m)); }
  puedeBJ(id, m) { const M = this.M[m], r = {}; if (M.fase === 'seguro') { if (M.H[id] && M.seg[id] === undefined) { r.vseg = misManos(M.H, id).reduce((s, q) => s + M.H[q][0].ap / 2, 0); const c = this.cambiar(id, r.vseg); r.seguro = c >= 0; if (c > 0) r.cam = c; r.sinseguro = true; } return r; } if (M.fase !== 'turnos' || M.tu?.id !== id) return r; const H = M.H[M.tu.q], h = H[M.tu.k], f = this.cambiar(id, h.ap); r.pide = r.planta = true; if (f > 0) r.cam = f; r.dobla = h.c.length === 2 && f >= 0; r.divide = h.c.length === 2 && G.vbj(h.c[0][0]) === G.vbj(h.c[1][0]) && H.length < 4 && f >= 0; r.rinde = h.c.length === 2 && H.length === 1; return r; }
  /** de: la mano que veía quien tocó { q, k, n cartas }. Si ya no es esa, el toque llegó tarde y no cuenta */
  jugadaBJ(id, x, m, de) {
    if (!JUGADAS_BJ.has(x)) return; const M = this.M[m]; if (de?.q !== undefined && M.fase !== 'seguro' && (de.q !== M.tu?.q || de.k !== M.tu.k || de.n !== M.H[de.q]?.[de.k]?.c.length)) return; if (!M.H[id] || !this.puedeBJ(id, m)[x]) return x === 'dobla' || x === 'divide' || x === 'seguro' || x === 'rinde' ? 'No se puede en este momento.' : undefined;
    if (x === 'dobla' || x === 'divide' || x === 'seguro') { const no = this.completa(id, x === 'seguro' ? this.puedeBJ(id, m).vseg : M.H[M.tu.q][M.tu.k].ap, de?.c); if (no) return no; }
    if (x === 'seguro' || x === 'sinseguro') { for (const q of misManos(M.H, id)) { const v = x === 'seguro' ? M.H[q][0].ap / 2 : 0; if (v) this.gasta(id, v); M.seg[q] = v; } this.marca(m); if (M.ord.every(q => M.seg[q] !== undefined)) this.en(m, 500, () => this.asoma(m)); return; }
    const k = M.tu.k, H = M.H[M.tu.q], h = H[k]; if (x === 'planta') h.fin = 1; if (x === 'rinde') { h.ap /= 2; h.rinde = h.fin = 1; this.cobra(id, h.ap); this.avisa({ e: 'rinde', id, v: h.ap }); } if (x === 'dobla') { this.gasta(id, h.ap); h.ap *= 2; h.dob = 1; h.c.push(this.carta(this.saca(m))); h.fin = 1; } if (x === 'pide') { h.c.push(this.carta(this.saca(m))); if (G.sumaBJ(this.vals(h.c)).t >= 21) h.fin = 1; }
    if (x === 'divide') { this.gasta(id, h.ap); const c = h.c.pop(), as = G.vbj(c[0]) === 11 ? 1 : 0; h.div = 1; const n = { c: [c], ap: h.ap, div: 1 }; if (as) h.ases = n.ases = 1; H.splice(k + 1, 0, n); }
    M._f = null; this.marca(m); if (h.fin) { M.fase = 'pausa'; this.en(m, 800, () => { M.fase = 'turnos'; this.sigueBJ(m); }); } else this.sigueBJ(m);
  }
  pagaBJ(m) { const M = this.M[m], D = this.vals(M.D), dt = G.sumaBJ(D).t, db = G.esBJ(D), P = {}; for (const id of M.ord) { let v = 0, a = 0; for (const h of M.H[id]) { const t = G.sumaBJ(this.vals(h.c)).t; let x = 0, r = 'pierde'; if (h.rinde) r = 'retira'; else if (h.bj) { if (db) { x = h.ap; r = 'empate'; } else { x = h.ap * 2.5; r = 'blackjack'; } } else if (t > 21) r = 'pasa'; else if (db) r = 'pierde'; else if (dt > 21 || t > dt) { x = h.ap * 2; r = 'gana'; } else if (t === dt) { x = h.ap; r = 'empate'; } h.res = r; h.pg = x; v += x; a += h.ap; } if (M.seg[id]) { a += M.seg[id]; if (db) v += M.seg[id] * 3; } const p = P[duen(id)] ||= { v: 0, a: 0 }; p.v += v; p.a += a; p.gan = (p.gan || 0) + Math.max(0, v - a); } this.cierra(m, P, 5500); }

  /* ----- baccarat ----- */
  zapato(m) { this.zap[m] = G.barajas(8); const q = G.vbac(this.saca(m)) || 10; for (let i = 0; i < q; i++) this.saca(m); }
  /** La mesa ya llevaba un rato abierta: se reparten manos de verdad con el mismo zapato, para que haya historial */
  rueda(m, n) { const M = this.M[m]; if (m[0] === 'd') { for (let i = 0; i < n; i++) M.hist.push(this.dados()); return; } this.zapato(m); if (m[0] === 't') { for (let i = 0; i < n; i++) M.hist.push(anotaDT(this.saca(m), this.saca(m))); return; } for (let i = 0; i < n; i++) { const s = () => this.saca(m), j = [s()], b = [s()]; j.push(s()); b.push(s()); if (G.puntos(j) < 8 && G.puntos(b) < 8) { let t; if (G.pideJ(j)) j.push(t = s()); if (G.pideB(b, t)) b.push(s()); } M.hist.push(anotaBac(G.ganaBac(j, b), j, b)); } }
  reparteBac(m) {
    const M = this.M[m]; if (this.zap[m].length < 60) { this.zapato(m); this.avisa({ e: 'baraja', m }); M.hist = []; }
    this.fase(m, 'reparto'); const da = k => { M[k].push(this.carta(this.saca(m))); this.marca(m); }, fin = () => this.en(m, 1300, () => { const j = this.vals(M.Pj), b = this.vals(M.Pb), P = {}; M.gana = G.ganaBac(j, b); M.hist = [...M.hist, anotaBac(M.gana, j, b)].slice(-96); for (const id in M.ap) P[id] = this.salda('c', M.ap[id], (z, x) => G.pagaBac(z, x, j, b)); this.cierra(m, P, 6000); });
    const pasos = ['Pj', 'Pb', 'Pj', 'Pb']; const sig = () => { const k = pasos.shift(); if (k) { da(k); return this.en(m, 900, sig); } const j = this.vals(M.Pj), b = this.vals(M.Pb); if (G.puntos(j) >= 8 || G.puntos(b) >= 8) return fin(); this.en(m, 700, () => { let t; if (G.pideJ(j)) { da('Pj'); t = M.Pj[2][0]; } const pb = () => { if (G.pideB(b, t)) { da('Pb'); } fin(); }; t === undefined ? pb() : this.en(m, 1300, pb); }); }; sig();
  }

  /* ----- dragón tigre ----- */
  reparteDT(m) {
    const M = this.M[m]; if (this.zap[m].length < 60) { this.zapato(m); this.avisa({ e: 'baraja', m }); M.hist = []; } this.fase(m, 'reparto');
    this.en(m, 700, () => { M.D = this.carta(this.saca(m)); this.marca(m); this.en(m, 1700, () => { M.T = this.carta(this.saca(m)); this.marca(m); this.en(m, 1700, () => { const d = M.D[0], t = M.T[0], P = {}; M.gana = DT.gana(d, t); M.hist = [...M.hist, anotaDT(d, t)].slice(-96); for (const id in M.ap) P[id] = this.salda('t', M.ap[id], (z, x) => DT.paga(z, x, d, t)); this.cierra(m, P, 5200); }); }); });
  }

  /* ----- dados ----- */
  dados() { return [1 + G.azar(6), 1 + G.azar(6), 1 + G.azar(6)]; }
  tiraD(m) { const M = this.M[m]; M.dd = this.dados(); M.sem = G.azar(1e6); M.ini = this.t; this.fase(m, 'giro', 4600); this.en(m, 4600, () => { this.fase(m, 'cae'); this.en(m, 2300, () => { M.hist = [...M.hist, M.dd].slice(-40); const P = {}; for (const id in M.ap) P[id] = this.salda('d', M.ap[id], (z, x) => DD.paga(z, x, M.dd)); this.cierra(m, P, 6000); }); }); }

  /* ----- ultimate texas hold'em ----- */
  reparteHe(m) {
    const M = this.M[m], z = G.barajas(1), jp = MESAS[m].jp; M.jug = [...M.as.filter((x, i) => x && M.ap[x] && M.as.indexOf(x) === i), ...Object.keys(M.ap).filter(x => !M.as.includes(x))]; M.sil = Object.fromEntries(M.jug.map(id => [id, asiento(M, id)])); this.pozo[m] = HE.fundJackpot(this.pozo[m], M.jug.map(id => M.ap[id].j), jp); M.C = {}; for (const id of M.jug) M.C[id] = [];
    for (let v = 0; v < 2; v++) { for (const id of M.jug) M.C[id].push(this.carta(z.pop())); M.D.push(this.carta(z.pop())); } M.tapada = true; M._z = z; this.fase(m, 'reparto'); this.en(m, (M.jug.length + 1) * 2 * PASO + 800, () => this.etapaHe(m, 'pre'));
  }
  tocaHe(id, m) { const M = this.M[m]; return M.fase === 'decide' && M.C[id] && !M.dec[id] && M.pas[id] !== M.et; }
  /** Cada decisión es al mismo tiempo para todos. Quien ya jugó, sólo mira. */
  etapaHe(m, et) { const M = this.M[m]; M.et = et; if (M.jug.every(id => M.dec[id])) return this.avanzaHe(m); this.fase(m, 'decide', 25000); const cierra = () => { for (const id of M.jug) if (this.tocaHe(id, m)) this.holdem(id, et === 'river' ? 'fuera' : 'pasa', m, true); this.avanzaHe(m); }; this.en(m, 25000, cierra); for (const id of M.jug) if (!M.as.includes(id)) this.holdem(id, et === 'river' ? 'fuera' : 'pasa', m); }
  opcionesHe(id, m) { const M = this.M[m]; if (!this.tocaHe(id, m)) return null; const a = M.ap[id].a, o = { pre: [4, 3], flop: [2], river: [1] }[M.et], cam = {}; for (const k of o) cam[k] = this.cambiar(id, a * k); return { x: o.filter(k => cam[k] >= 0), a, et: M.et, cam }; }
  holdem(id, x, m, callado, c) { const M = this.M[m], o = this.opcionesHe(id, m); if (!o) return; const k = /^x[1-4]$/.test(x) ? +x[1] : 0; if (k) { if (!{ pre: [4, 3], flop: [2], river: [1] }[M.et].includes(k)) return; const no = this.completa(id, o.a * k, c); if (no) return no; if (!this.gasta(id, o.a * k)) return 'No te alcanza para esa apuesta.'; M.ap[id].p = o.a * k; M.dec[id] = 'ir'; M.vez = { ...M.vez, [id]: k }; } else if (x === 'pasa' && M.et !== 'river') M.pas[id] = M.et; else if (x === 'fuera' && M.et === 'river') M.dec[id] = 'fuera'; else return; this.marca(m); if (!callado && !M.jug.some(q => this.tocaHe(q, m))) this.en(m, 600, () => this.avanzaHe(m)); }
  avanzaHe(m) { const M = this.M[m], n = { pre: 3, flop: 2 }[M.et]; if (!n) return this.finHe(m); for (let i = 0; i < n; i++) M.com.push(this.carta(M._z.pop())); this.fase(m, 'reparto'); this.en(m, n * PASO + 900, () => this.etapaHe(m, M.et === 'pre' ? 'flop' : 'river')); }
  finHe(m) {
    const M = this.M[m]; this.fase(m, 'final'); this.en(m, 700, () => { M.tapada = false; this.marca(m); this.en(m, 2200, () => {
      const com = this.vals(M.com), R = HE.resolveRound({ seats: M.jug.map((id, i) => ({ seatId: M.sil[id] >= 0 ? M.sil[id] : 90 + i, id, cards: this.vals(M.C[id]), ante: M.ap[id].a, blind: M.ap[id].b, play: M.ap[id].p || 0, trips: M.ap[id].t, jackpot: M.ap[id].j, folded: M.dec[id] !== 'ir' })), dealerCards: this.vals(M.D), community: com, pool: this.pozo[m] }), P = {};
      this.pozo[m] = R.pool; M.dj = G.nomJugada(R.dealer.score); M.cal = R.qualifies; M.d5 = R.dealer.bestFiveCards; M.jug.forEach((id, i) => { const d = R.seats.find(s => s.seatId === (M.sil[id] >= 0 ? M.sil[id] : 90 + i)), A = M.ap[id], z = { a: d.main.ante, b: d.main.blind, p: d.main.play, t: d.trips.returnAmount, j: d.jackpot.payoutAmount }; P[id] = { ...this.salda('h', A, q => z[q] || 0), z, d, j: G.nomJugada(d.score), r: d.main.result }; if (d.jackpot.hit) this.avisa({ e: 'jackpot', m, id, v: d.jackpot.payoutAmount, n: d.jackpot.tier }); }); this.cierra(m, P, 9000); }); }); }

  /* ----- crazy time ----- */
  abreZ() { this.fase('z', 'apuesta', TZ.apuesta); this.en('z', TZ.apuesta, () => this.arranca('z')); }
  giraZ() { const M = this.M.z, g = CZ.giro(); M.seg = g.seg; M.top = g.top; M.mul = g.mul; M.r = g.r; M.sem = G.azar(1e6); M.ini = this.t; M.b = null; this.fase('z', 'giro', TZ.giro); this.en('z', TZ.giro, () => CZ.NUM[g.r] ? this.pagaZ(() => CZ.NUM[g.r] * g.mul) : this.bonoZ(g.r, g.mul)); }
  /** Quienes apostaron al show */
  jueganZ() { const M = this.M.z; return Object.keys(M.ap).filter(id => M.ap[id][M.r]); }
  etapaZ(et, ms, f) { const M = this.M.z; M.b.et = et; M.b.ini = this.t; M.fin = this.t + ms; this.marca('z'); this.en('z', ms, f); }
  bonoZ(t, mul) {
    const M = this.M.z, b = M.b = { t, mul, et: 'intro', ini: this.t, el: {} }; this.fase('z', 'bono', TZ.intro); this.en('z', TZ.intro, () => {
      if (t === 'cf') { Object.assign(b, CZ.moneda(mul)); this.etapaZ('gira', TZ.moneda, () => this.pagaZ(() => b[b.cae])); }
      if (t === 'ch') { const c = CZ.caza(mul); b.antes = c.antes; b.ico = c.ico; M._c = c; this.etapaZ('muestra', TZ.muestra, () => this.etapaZ('mezcla', TZ.mezcla, () => this.etapaZ('elige', TZ.elige, () => this.disparaZ()))); }
      if (t === 'pa') { b.tab = CZ.tablero(mul); this.sueltaZ(1); }
      if (t === 'ct') { b.rueda = CZ.rueda64(mul); b.k = { v: 1, a: 1, m: 1 }; b.gan = {}; b.n = 0; this.etapaZ('elige', TZ.elige, () => this.vueltaZ()); } });
  }
  eligeZ(id, x) { const M = this.M.z, b = M.b; if (M.fase !== 'bono' || b?.et !== 'elige') return; if (!M.ap[id]?.[M.r]) return 'Este show es para quienes le apostaron.'; if (b.t === 'ch' ? !(Number.isInteger(x) && x >= 0 && x < 108) : !CZ.PUNT.includes(x)) return; if (b.t === 'ch' && b.el[id] !== undefined) return; b.el[id] = x; this.marca('z'); const l = this.jueganZ().filter(q => M.as.includes(q)); if (b.t === 'ch' && l.every(q => b.el[q] !== undefined) && M.fin - this.t > 1200) { M.fin = this.t + 1200; this.en('z', 1200, () => this.disparaZ()); } }
  disparaZ() { const M = this.M.z, b = M.b; for (const id of this.jueganZ()) b.el[id] ??= G.azar(108); b.val = M._c.val; this.etapaZ('revela', TZ.tiro, () => this.pagaZ(id => b.val[b.el[id]])); }
  sueltaZ(n) { const M = this.M.z, b = M.b; b.n = n; b.zona = G.azar(16); b.sem = 1 + G.azar(2 ** 31); const c = CZ.cae(b.sem, b.zona); b.ran = c.ran; this.etapaZ('cae', TZ.tablero + c.t * 1000 + TZ.cae, () => { const x = b.tab[b.ran]; if (x) return this.pagaZ(() => x); b.tab = CZ.dobla(b.tab); this.sueltaZ(n + 1); }); }
  /** Gira la rueda de 64. Si el puntero de alguien cae en DOUBLE o TRIPLE, sus premios se multiplican y vuelve a girar. */
  vueltaZ() {
    const M = this.M.z, b = M.b, l = this.jueganZ(); if (!b.n) for (const id of l) b.el[id] ??= 'a'; const col = [...new Set(l.map(id => b.el[id]))], vivos = (col.length ? col : ['a']).filter(p => b.gan[p] === undefined); b.n++; b.vivos = vivos; b.idx = G.azar(64); b.sem = G.azar(1e6); this.etapaZ('vuelta', TZ.vuelta, () => {
      let otra = false; for (const p of vivos) { const x = b.rueda[CZ.bajoPuntero(b.idx, p)]; if (x === 'D' || x === 'T') { b.k = { ...b.k, [p]: b.k[p] * (x === 'D' ? 2 : 3) }; otra = true; } else b.gan = { ...b.gan, [p]: Math.min(CZ.RUEDA.tope, x * b.k[p]) }; }
      this.etapaZ('pausa', TZ.pausa, () => otra ? this.vueltaZ() : this.pagaZ(id => b.gan[b.el[id]])); });
  }
  pagaZ(f) { const M = this.M.z, P = {}; M.hist = [{ r: M.r, x: M.mul }, ...M.hist].slice(0, 20); for (const id in M.ap) { const v = M.ap[id][M.r] || 0, x = v ? f(id) : 0; P[id] = { v: v ? CZ.paga(v, x) : 0, a: suma(M.ap[id]), x }; } M.gx = M.r === 'ch' || M.r === 'ct' ? null : f(); this.cierra('z', P, TZ.pago); }

  /* ----- lo que se manda a cada quien ----- */
  vista(m, id) {
    const M = this.M[m], o = {}, t = m[0]; for (const k in M) if (k[0] !== '_') o[k] = M[k]; if (t === 'p') return this.vistaP(M, m, id, o); if (t === 'd' && M.fase === 'giro') o.dd = null; const tapa = l => l.map(c => [-1, c[1]]);
    if (t === 'b') { o.zap = this.zap[m].length; if (M.tapada) o.D = M.D.map((c, i) => i ? [-1, c[1]] : c); o.pu = this.J[id] ? this.puedeBJ(id, m) : {}; }
    if (t === 'h') { o.pozo = this.pozo[m]; if (M.tapada) o.D = tapa(M.D); o.op = this.J[id] ? this.opcionesHe(id, m) : null; o.C = {}; for (const k in M.C) o.C[k] = k === id || M.fase === 'pago' || (M.fase === 'final' && !M.tapada) ? M.C[k] : tapa(M.C[k]); }
    if (t === 'c' || t === 't') o.zap = this.zap[m].length; return o;
  }
  gente() { return { J: Object.values(this.J).map(j => ({ ...j, ej: j.bot ? 0 : this.enJuego(j.id), ep: j.bot ? 0 : this.porLlegar(j.id) })), dueno: this.dueno, ped: this.ped, pozo: this.pozo, roc: this.roc || 0, s0: this.s0, ar: this.ar || null, to: this.vistaT() }; }
  /** Otro aparato toma la partida: se devuelve lo que estaba en juego y se limpian las mesas */
  static hereda(gente, mesas, t, o = {}) { const p = new Partida(t, { ...o, mundo: gente }); for (const { ej, ep, ...j } of gente.J) { if (j.bot) continue; p.J[j.id] = { ...j, rev: (j.rev || 0) + 1, fichas: j.fichas + (ej || 0), pesos: j.pesos + (ep || 0), t0: j.trab ? t - 300000 : 0, ta: 0, tb: 0, tc: 0, h0: null, co: 0, te: j.te || 0, pd: null, pv: null }; } if (gente.ar?.pag && gente.ar.es === 'corre') for (const id of gente.ar.q) if (p.J[id]) p.J[id].pesos += gente.ar.v; /* la carrera a medias se devuelve; lo apartado antes del verde ya venía en ep */ p.roc = gente.roc || 0; p.heredaT(gente.to); const vale = x => x && p.J[x] ? x : null; for (const k in mesas || {}) if (mesas[k] && p.M[k]) { p.M[k].as = mesas[k].as.map(vale); p.M[k].pri = Object.fromEntries(Object.entries(mesas[k].pri || {}).filter(([q]) => p.J[q])); p.M[k].hist = mesas[k].hist; } return p; }
}
Object.assign(Partida.prototype, SalaP, SalaR, SalaT);
