// La partida: quién está, cuánto trae y qué pasa en cada mesa. Corre sólo en el aparato del anfitrión.
import * as G from './reglas.js'; import { evaluatePerfectPairs, evaluate21Plus3 } from './sidebets.js';
export const REG = { inicio: 1000, entrada: 200, minimo: 5, compra: 100000, topeJug: 8 };
export const MESAS = { r: { nom: 'Ruleta', lug: 8, min: 5, max: 5000 }, b: { nom: 'Blackjack', lug: 7, min: 10, max: 5000 }, c: { nom: 'Baccarat', lug: 7, min: 10, max: 5000 }, h: { nom: "Texas Hold'em", lug: 6, min: 10, max: 2000 } };
/** Límites de las apuestas secundarias de blackjack */
export const LADO = { min: 5, max: 500 };
const PALOS = ['spades', 'hearts', 'clubs', 'diamonds'], naipe = c => ({ rank: G.NOMV[G.valor(c)], suit: PALOS[G.palo(c)] });
export const TRAB = { tacos: { nom: 'Taquería El Compadre', min: 25 }, autos: { nom: 'Autolavado La Espuma', min: 20 }, cajas: { nom: 'Paquetería Rápido', min: 20 } };
/** Lo que cuesta pedir tacos desde una mesa: se le paga completo a quien está en la taquería */
export const TACOS = 40;
/** Nombre público de un aparato. La clave nunca se comparte. */
export function idDe(k) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < k.length; i++) { const c = k.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return ((a >>> 0).toString(36) + (b >>> 0).toString(36)).slice(0, 11); }
/** Manos que puede abrir una persona en blackjack. La de su lugar lleva su nombre; las demás, `nombre~lugar` */
export const MANOS = 3; export const duen = q => q.split('~')[0], misManos = (o, id) => Object.keys(o || {}).filter(q => duen(q) === id);
const suma = o => { let s = 0; for (const k in o) s += o[k]; return s; };

export class Partida {
  constructor(t = 0) { this.t = t; this.J = {}; this.dueno = null; this.sucio = new Set(['r', 'b', 'c', 'h', 'J']); this.ev = []; this.M = {}; for (const k in MESAS) this.M[k] = this.nueva(k); this.zap = { b: [], c: [] }; this.ped = []; this.sec = 1; }
  nueva(k) { return { fase: 'espera', fin: 0, as: Array(MESAS[k].lug).fill(null), ap: {}, li: {}, hist: [], ron: 0, res: {}, ...(k === 'r' ? { n: null, ini: 0, sem: 0 } : k === 'b' ? { D: [], H: {}, tu: null, seg: {}, lu: {} } : k === 'c' ? { Pj: [], Pb: [], gana: null } : { C: {}, com: [], D: [], dec: {}, jug: [] }) }; }
  avisa(e) { this.ev.push(e); }
  marca(...k) { for (const x of k) this.sucio.add(x); }
  en(m, ms, f) { const M = this.M[m]; M._t = this.t + ms; M._f = f; }
  fase(m, f, ms = 0) { const M = this.M[m]; M.fase = f; M.fin = ms ? this.t + ms : 0; this.marca(m, 'J'); }
  tic(t) { this.t = Math.max(this.t, t); for (const k in this.M) { const M = this.M[k]; for (let i = 0; i < 40 && M._f && M._t <= this.t; i++) { const f = M._f; M._f = null; f.call(this); } } }

  /* ----- jugadores ----- */
  entra(id, d) { let j = this.J[id]; if (!j) j = this.J[id] = { id, fichas: REG.inicio, pesos: 0, lugar: 'pueblo', mesa: null, trab: null, t0: 0, turnos: 0, racha: 0, exp: {}, max: REG.inicio }; Object.assign(j, { nom: String(d.nom || 'Alguien').replace(/[<>&"]/g, '').trim().slice(0, 14) || 'Alguien', per: Math.min(19, Math.max(0, d.per | 0)), col: Math.min(7, Math.max(0, d.col | 0)), aqui: true }); this.marca('J'); return j; }
  sale(id) { const j = this.J[id]; if (!j) return; j.aqui = false; j.trab = null; this.para(id); this.ped = this.ped.filter(p => { if (p.id === id) j.fichas += TACOS; return p.id !== id; }); this.revisaPed(); this.marca('J'); }
  /** Lo que tiene sobre las mesas y todavía no se resuelve */
  enJuego(id) { let s = this.ped.filter(p => p.id === id).length * TACOS; const { r, b, c, h } = this.M; for (const M of [r, c]) if (M.ap[id] && M.fase !== 'pago') s += suma(M.ap[id]); if (b.fase !== 'pago') for (const q of misManos(b.ap, id)) { s += b.H[q] ? b.H[q].reduce((x, m) => x + m.ap, 0) + (b.seg[q] || 0) : b.ap[q].a || 0; if (!b.lado) s += (b.ap[q].pp || 0) + (b.ap[q].t3 || 0); } if (h.fase !== 'pago' && h.ap[id]) s += suma(h.ap[id]); return s; }
  cobra(id, v) { const j = this.J[id]; if (!j) return; j.fichas += v; j.max = Math.max(j.max, j.fichas); this.marca('J'); }
  gasta(id, v) { const j = this.J[id]; if (!j || !(v > 0) || j.fichas < v) return false; j.fichas -= v; this.marca('J'); return true; }
  quebrado(id) { const j = this.J[id]; return j.fichas < REG.minimo && j.fichas + j.pesos < REG.entrada && !this.enJuego(id); }
  revisaQuiebra(ids) { for (const id of ids) { const j = this.J[id]; if (j && j.lugar === 'casino' && this.quebrado(id)) { this.para(id); j.lugar = 'pueblo'; this.avisa({ e: 'quiebra', id }); this.marca('J'); } } }
  para(id) { for (const k in this.M) { const i = this.M[k].as.indexOf(id); if (i < 0) continue; const M = this.M[k]; M.as[i] = null; delete M.li[id]; if (k === 'b' && M.fase === 'turnos' && M.tu?.id === id) { for (const q of misManos(M.H, id)) M.H[q].forEach(h => h.fin = 1); this.sigueBJ(); } if (k === 'h' && M.fase === 'decide' && M.C[id] && !M.dec[id]) this.holdem(id, 'fuera'); this.marca(k); this.revisaListos(k); } if (this.J[id]) this.J[id].mesa = null; this.marca('J'); }

  /** Todo lo que pide un jugador pasa por aquí. Regresa un aviso si no se pudo. */
  accion(id, a) {
    const j = this.J[id]; if (!j || !j.aqui || !a) return 'No estás en la sala.'; const M = Object.hasOwn(this.M, a.m) ? this.M[a.m] : null;
    switch (a.a) {
      case 'lugar': if (a.l === 'casino') { if (j.trab) return 'Primero termina tu turno.'; if (j.fichas + j.pesos < REG.entrada && !this.enJuego(id)) return `Para entrar necesitas al menos $${REG.entrada}. Busca trabajo en el pueblo.`; j.lugar = 'casino'; } else if (a.l === 'pueblo') { this.para(id); j.lugar = 'pueblo'; } this.marca('J'); return;
      case 'cambia': if (j.lugar !== 'casino') return 'La caja está dentro del casino.'; if (j.pesos <= 0) return 'No traes pesos para cambiar.'; j.fichas += j.pesos; j.pesos = 0; j.max = Math.max(j.max, j.fichas); this.avisa({ e: 'caja', id }); this.marca('J'); return;
      case 'compra': if (j.lugar !== 'casino') return 'Hay que estar en el casino.'; if (this.dueno?.id === id) return 'El casino ya es tuyo.'; if (!this.gasta(id, REG.compra)) return `El casino cuesta ${REG.compra.toLocaleString('es-MX')} fichas.`; this.dueno = { id, nom: j.nom }; this.avisa({ e: 'dueno', id }); this.marca('J'); return;
      case 'sienta': if (!M || j.lugar !== 'casino') return 'Primero entra al casino.'; if (!(a.i >= 0 && a.i < M.as.length) || a.i % 1) return; if (M.as[a.i] && M.as[a.i] !== id) return 'Ese lugar está ocupado.'; if (a.m === 'b' && Object.keys(M.lu).some(q => q !== id && M.lu[q] === a.i)) return 'Ahí hay una mano en juego. Espera a la siguiente ronda.'; if (j.mesa) this.para(id); M.as[a.i] = id; if (a.m === 'b' && M.fase === 'apuesta' && M.ap[id]) M.lu[id] = a.i; j.mesa = a.m; this.marca(a.m, 'J'); return;
      case 'para': this.para(id); return;
      case 'trabaja': if (!Object.hasOwn(TRAB, a.tr) || j.lugar !== 'pueblo') return; if (this.ocupado(a.tr, id)) return 'Ya no hay lugar en este turno. Prueba en otro negocio.'; j.trab = a.tr; j.t0 = this.t; j.comp = 0; this.marca('J'); return;
      case 'deja': if (j.trab) j.racha = 0; j.trab = null; this.revisaPed(); this.marca('J'); return;
      case 'tacos': return this.pideTacos(id);
      case 'paga': { if (!j.trab) return; const T = TRAB[j.trab]; if (this.t - j.t0 < T.min * 1000) return 'Todavía no terminas el turno.'; const q = Math.min(1, Math.max(0, +a.q || 0)), r5 = x => Math.round(x / 5) * 5, base = r5(200 + 250 * q), racha = r5(base * .1 * Math.min(5, j.racha)), comp = Object.values(this.J).some(x => x.id !== id && x.trab) ? 50 : 0; let prop = 0;
        if (j.trab === 'tacos') { for (const p of this.ped) { prop += TACOS; this.avisa({ e: 'tacos', id: p.id, de: id }); } const com = this.ped.map(p => p.id); this.ped = []; this.revisaQuiebra(com); } const v = base + racha + comp + prop; j.pesos += v; j.exp = { ...j.exp, [j.trab]: (j.exp?.[j.trab] || 0) + (q >= .5 ? 1 : 0) }; j.racha = q >= .5 ? (j.racha || 0) + 1 : 0; const tr = j.trab; j.trab = null; j.turnos++; this.avisa({ e: 'sueldo', id, v, tr, base, racha, comp, prop, q, n: j.racha }); this.marca('J'); return; }
      case 'apuesta': return this.apuesta(id, a.m, a.z, +a.v, a.i);
      case 'borra': return this.borra(id, a.m);
      case 'listo': if (M && M.fase === 'apuesta' && M.ap[id]) { M.li[id] = 1; this.marca(a.m); this.revisaListos(a.m); } return;
      case 'bj': return this.jugadaBJ(id, a.x);
      case 'he': return this.holdem(id, a.x);
    }
  }
  /** Desde una mesa se le pide de cenar a un amigo que está trabajando */
  pideTacos(id) { const j = this.J[id]; if (!j.mesa) return 'Siéntate en una mesa para pedir.'; if (this.ped.some(p => p.id === id)) return 'Tu orden ya va en camino.'; if (!Object.values(this.J).some(x => x.trab === 'tacos')) return 'Nadie está atendiendo la taquería.'; if (this.ped.length >= 3) return 'La taquería está llena.'; if (!this.gasta(id, TACOS)) return 'No te alcanzan las fichas.'; this.ped.push({ id, nom: j.nom }); this.avisa({ e: 'orden', id }); }
  /** Si ya no hay quien atienda, se regresa lo pagado */
  revisaPed() { if (!this.ped.length || Object.values(this.J).some(x => x.trab === 'tacos')) return; for (const p of this.ped) if (this.J[p.id]) { this.J[p.id].fichas += TACOS; this.avisa({ e: 'sintacos', id: p.id }); } this.ped = []; this.marca('J'); }
  /** Autolavado y taquería tienen dos puestos */
  ocupado(tr, id) { return tr !== 'cajas' && Object.values(this.J).filter(x => x.trab === tr && x.id !== id).length >= 2; }
  apuesta(id, m, z, v, i) {
    if (!Object.hasOwn(MESAS, m)) return; const M = this.M[m], C = MESAS[m], Z = { r: G.APR, b: { a: 1, pp: 1, t3: 1 }, c: { j: 1, b: 1, e: 1, pj: 1, pb: 1 }, h: { a: 1, x: 1 } }[m]; if (!M.as.includes(id)) return 'Siéntate para apostar.'; if (!Object.hasOwn(Z, z) || !(v > 0) || v % 5) return;
    if (M.fase !== 'espera' && M.fase !== 'apuesta') return 'Las apuestas están cerradas.'; let k = id;
    if (m === 'b' && i != null && i !== M.as.indexOf(id)) { // otra mano, en un lugar vacío; por la red, un dato vacío llega como null
      if (!Number.isInteger(i) || i < 0 || i >= M.as.length) return 'Ese lugar no existe.'; if (M.as[i] || Object.keys(M.lu).some(q => M.lu[q] === i && duen(q) !== id)) return 'Ese lugar es de otra persona.'; if (!M.ap[id]?.a) return 'Primero apuesta en tu lugar.'; k = `${id}~${i}`; if (!M.ap[k] && misManos(M.ap, id).length >= MANOS) return `Puedes jugar hasta ${MANOS} manos.`; }
    const A = M.ap[k] || {}, ya = A[z] || 0, L = m === 'b' && z !== 'a' ? LADO : C; if (L === LADO && !A.a) return 'Primero pon tu apuesta principal.'; if (ya + v > L.max) return `El máximo aquí es ${L.max.toLocaleString('es-MX')}.`; if (ya + v < L.min) return `El mínimo aquí es ${L.min}.`;
    if (m === 'h') { if (z === 'x' && !A.a) return 'Primero pon tu ante.'; const falta = z === 'a' ? v + 2 * (ya + v) : v + 2 * A.a; if (this.J[id].fichas < falta) return 'Guarda fichas para poder ir: cuesta dos veces el ante.'; }
    if (m === 'c' && ((z === 'j' && A.b) || (z === 'b' && A.j))) return 'Elige Jugador o Banca, no los dos.'; if (!this.gasta(id, v)) return 'No te alcanzan las fichas.';
    A[z] = ya + v; M.ap[k] = A; if (m === 'b') M.lu[k] = k === id ? M.as.indexOf(id) : i; delete M.li[id]; if (M.fase === 'espera') { this.fase(m, 'apuesta', 25000); this.en(m, 25000, () => this.arranca(m)); } this.marca(m);
  }
  borra(id, m) { const M = Object.hasOwn(this.M, m) && this.M[m]; if (!M || M.fase !== 'apuesta' || !M.ap[id]) return; for (const q of misManos(M.ap, id)) { this.cobra(id, suma(M.ap[q])); delete M.ap[q]; if (M.lu) delete M.lu[q]; } delete M.li[id]; if (!Object.keys(M.ap).length) { M._f = null; this.fase(m, 'espera'); } else this.revisaListos(m); this.marca(m); }
  /** Si todos los que apostaron ya dijeron "listo", no se espera el reloj */
  revisaListos(m) { const M = this.M[m]; if (M.fase !== 'apuesta') return; const l = [...new Set(Object.keys(M.ap).map(duen))]; if (l.length && l.every(x => M.li[x] || !M.as.includes(x))) { if (M.as.some(x => x && !M.ap[x])) { if (M.fin - this.t > 10000) { M.fin = this.t + 10000; this.en(m, 10000, () => this.arranca(m)); this.marca(m); } return; } // se espera un momento a quien está sentado y no ha apostado
    M.fin = this.t + 600; this.en(m, 600, () => this.arranca(m)); this.marca(m); } }
  arranca(m) { const M = this.M[m]; M.ron++; M.res = {}; M.li = {}; ({ r: this.gira, b: this.reparteBJ, c: this.reparteBac, h: this.reparteHe })[m].call(this); }
  carta(v) { return [v, this.sec++]; }
  saca(m, n) { const z = this.zap[m]; return z.pop(); }
  /** Cierra la ronda: paga, avisa y limpia la mesa */
  cierra(m, pagos, ms) { const M = this.M[m]; for (const id in pagos) { this.cobra(id, pagos[id].v); M.res[id] = pagos[id]; } this.fase(m, 'pago', ms); this.avisa({ e: 'pago', m, p: pagos }); this.en(m, ms, () => { const ids = Object.keys(pagos), h = M.hist, as = M.as; this.M[m] = { ...this.nueva(m), hist: h, as, ron: M.ron, ...(m === 'r' ? { n: M.n, sem: M.sem, ini: M.ini } : {}) }; this.marca(m, 'J'); this.revisaQuiebra(ids); }); }

  /* ----- ruleta ----- */
  gira() { const M = this.M.r; M.n = G.azar(37); M.sem = G.azar(1e6); M.ini = this.t; this.fase('r', 'giro', 12500); this.en('r', 12500, () => { M.hist = [M.n, ...M.hist].slice(0, 20); const P = {}; for (const id in M.ap) { let v = 0; for (const k in M.ap[id]) v += G.pagaRuleta(k, M.ap[id][k], M.n); P[id] = { v, a: suma(M.ap[id]) }; } this.cierra('r', P, 6500); }); }

  /* ----- blackjack: se reparte y se juega de derecha a izquierda, vista la mesa desde los jugadores ----- */
  reparteBJ() {
    const M = this.M.b; if (this.zap.b.length < 78) { this.zap.b = G.barajas(6); this.zap.b.pop(); this.avisa({ e: 'baraja', m: 'b' }); }
    M.ord = Object.keys(M.ap).sort((a, b) => M.lu[b] - M.lu[a]); const idos = M.ord.filter(q => !M.as.includes(duen(q))); M.H = {}; M.seg = {}; for (const id of M.ord) M.H[id] = [{ c: [], ap: M.ap[id].a }];
    for (let v = 0; v < 2; v++) { for (const id of M.ord) M.H[id][0].c.push(this.carta(this.saca('b'))); M.D.push(this.carta(this.saca('b'))); }
    M.tapada = true; this.fase('b', 'reparto'); this.en('b', (M.ord.length + 1) * 2 * 420 + 700, () => { this.pagaLado(); for (const id of M.ord) if (G.esBJ(this.vals(M.H[id][0].c))) M.H[id][0].fin = M.H[id][0].bj = 1; if (G.vbj(M.D[0][0]) === 11) { this.fase('b', 'seguro', 12000); this.en('b', 12000, () => this.asoma()); for (const id of idos) M.seg[id] = 0; if (M.ord.every(x => M.seg[x] !== undefined)) this.asoma(); } else this.asoma(); });
  }
  /** Perfect Pairs y 21+3: se pagan al terminar el reparto, sin tocar la carta tapada ni la mano principal */
  pagaLado() {
    const M = this.M.b, up = naipe(M.D[0][0]), P = {}; M.lado = {};
    for (const id of M.ord) {
      const [a, b] = this.vals(M.H[id][0].c).map(naipe), A = M.ap[id], r = {};
      if (A.pp) r.pp = evaluatePerfectPairs(a, b, A.pp);
      if (A.t3) r.t3 = evaluate21Plus3(a, b, up, A.t3);
      if (!A.pp && !A.t3) continue;
      M.lado[id] = r; const d = duen(id), v = (r.pp?.totalReturn || 0) + (r.t3?.totalReturn || 0), p = P[d] ||= { a: 0, v: 0 }; p.a += (A.pp || 0) + (A.t3 || 0); p.v += v; if (v) this.cobra(d, v);
    }
    if (Object.keys(P).length) { this.avisa({ e: 'lado', p: P }); this.marca('b'); }
  }
  vals(l) { return l.map(c => c[0]); }
  asoma() { const M = this.M.b; for (const id of M.ord) M.seg[id] ??= 0; if (G.esBJ(this.vals(M.D))) { M.tapada = false; this.fase('b', 'dealer'); this.en('b', 1800, () => this.pagaBJ()); } else { for (const id of M.ord) if (M.seg[id]) M.segp = 1; this.fase('b', 'turnos'); this.sigueBJ(); } }
  sigueBJ() { const M = this.M.b; for (const id of M.ord) for (let k = 0; k < M.H[id].length; k++) { const h = M.H[id][k]; if (h.fin) continue; if (!M.as.includes(duen(id))) { h.fin = 1; continue; } if (h.c.length < 2) h.c.push(this.carta(this.saca('b'))); if (h.ases || G.sumaBJ(this.vals(h.c)).t === 21) { h.fin = 1; continue; } const d = duen(id), nu = M.tu?.q !== id || M.tu?.k !== k; M.tu = { id: d, q: id, k }; this.fase('b', 'turnos', 25000); this.en('b', 25000, () => { h.fin = 1; this.sigueBJ(); }); if (nu) this.avisa({ e: 'turno', m: 'b', id: d }); return; } M.tu = null; this.fase('b', 'dealer'); this.en('b', 900, () => { M.tapada = false; this.marca('b'); const vivo = M.ord.some(id => M.H[id].some(h => !h.bj && !h.rinde && G.sumaBJ(this.vals(h.c)).t <= 21)); this.en('b', 1100, () => vivo ? this.dealerBJ() : this.pagaBJ()); }); }
  dealerBJ() { const M = this.M.b; if (G.sumaBJ(this.vals(M.D)).t < 17) { M.D.push(this.carta(this.saca('b'))); this.marca('b'); this.en('b', 1100, () => this.dealerBJ()); } else this.en('b', 500, () => this.pagaBJ()); }
  puedeBJ(id) { const M = this.M.b, r = {}; if (M.fase === 'seguro') { if (M.H[id] && M.seg[id] === undefined) { r.vseg = misManos(M.H, id).reduce((s, q) => s + M.H[q][0].ap / 2, 0); r.seguro = this.J[id].fichas >= r.vseg; r.sinseguro = true; } return r; } if (M.fase !== 'turnos' || M.tu?.id !== id) return r; const H = M.H[M.tu.q], h = H[M.tu.k], f = this.J[id].fichas; r.pide = r.planta = true; r.dobla = h.c.length === 2 && f >= h.ap; r.divide = h.c.length === 2 && G.vbj(h.c[0][0]) === G.vbj(h.c[1][0]) && H.length < 4 && f >= h.ap; r.rinde = h.c.length === 2 && H.length === 1; return r; }
  jugadaBJ(id, x) {
    const M = this.M.b; if (!M.H[id] || !this.puedeBJ(id)[x]) return x === 'dobla' || x === 'divide' || x === 'seguro' || x === 'rinde' ? 'No se puede en este momento.' : undefined;
    if (x === 'seguro' || x === 'sinseguro') { for (const q of misManos(M.H, id)) { const v = x === 'seguro' ? M.H[q][0].ap / 2 : 0; if (v) this.gasta(id, v); M.seg[q] = v; } this.marca('b'); if (M.ord.every(q => M.seg[q] !== undefined)) this.en('b', 500, () => this.asoma()); return; }
    const k = M.tu.k, H = M.H[M.tu.q], h = H[k]; if (x === 'planta') h.fin = 1; if (x === 'rinde') { h.ap /= 2; h.rinde = h.fin = 1; this.cobra(id, h.ap); this.avisa({ e: 'rinde', id, v: h.ap }); } if (x === 'dobla') { this.gasta(id, h.ap); h.ap *= 2; h.dob = 1; h.c.push(this.carta(this.saca('b'))); h.fin = 1; } if (x === 'pide') { h.c.push(this.carta(this.saca('b'))); if (G.sumaBJ(this.vals(h.c)).t >= 21) h.fin = 1; }
    if (x === 'divide') { this.gasta(id, h.ap); const c = h.c.pop(), as = G.vbj(c[0]) === 11 ? 1 : 0; h.div = 1; const n = { c: [c], ap: h.ap, div: 1 }; if (as) h.ases = n.ases = 1; H.splice(k + 1, 0, n); }
    M._f = null; this.marca('b'); if (h.fin) { M.fase = 'pausa'; this.en('b', 800, () => { M.fase = 'turnos'; this.sigueBJ(); }); } else this.sigueBJ();
  }
  pagaBJ() { const M = this.M.b, D = this.vals(M.D), dt = G.sumaBJ(D).t, db = G.esBJ(D), P = {}; for (const id of M.ord) { let v = 0, a = 0; for (const h of M.H[id]) { const t = G.sumaBJ(this.vals(h.c)).t; let x = 0, r = 'pierde'; if (h.rinde) r = 'retira'; else if (h.bj) { if (db) { x = h.ap; r = 'empate'; } else { x = h.ap * 2.5; r = 'blackjack'; } } else if (t > 21) r = 'pasa'; else if (db) r = 'pierde'; else if (dt > 21 || t > dt) { x = h.ap * 2; r = 'gana'; } else if (t === dt) { x = h.ap; r = 'empate'; } h.res = r; h.pg = x; v += x; a += h.ap; } if (M.seg[id]) { a += M.seg[id]; if (db) v += M.seg[id] * 3; } const p = P[duen(id)] ||= { v: 0, a: 0 }; p.v += v; p.a += a; } this.cierra('b', P, 5500); }

  /* ----- baccarat ----- */
  reparteBac() {
    const M = this.M.c; if (this.zap.c.length < 60) { this.zap.c = G.barajas(8); const q = G.vbac(this.saca('c')) || 10; for (let i = 0; i < q; i++) this.saca('c'); this.avisa({ e: 'baraja', m: 'c' }); M.hist = []; }
    this.fase('c', 'reparto'); const da = k => { M[k].push(this.carta(this.saca('c'))); this.marca('c'); }, fin = () => this.en('c', 1300, () => { const j = this.vals(M.Pj), b = this.vals(M.Pb), P = {}; M.gana = G.ganaBac(j, b); M.hist = [...M.hist, M.gana].slice(-90); for (const id in M.ap) { let v = 0; for (const z in M.ap[id]) v += G.pagaBac(z, M.ap[id][z], j, b); P[id] = { v, a: suma(M.ap[id]) }; } this.cierra('c', P, 6000); });
    const pasos = ['Pj', 'Pb', 'Pj', 'Pb']; const sig = () => { const k = pasos.shift(); if (k) { da(k); return this.en('c', 900, sig); } const j = this.vals(M.Pj), b = this.vals(M.Pb); if (G.puntos(j) >= 8 || G.puntos(b) >= 8) return fin(); this.en('c', 700, () => { let t; if (G.pideJ(j)) { da('Pj'); t = M.Pj[2][0]; } const pb = () => { if (G.pideB(b, t)) { da('Pb'); } fin(); }; t === undefined ? pb() : this.en('c', 1300, pb); }); }; sig();
  }

  /* ----- texas hold'em contra el dealer ----- */
  reparteHe() {
    const M = this.M.h, z = G.barajas(1); M.jug = [...M.as.filter(x => x && M.ap[x]), ...Object.keys(M.ap).filter(x => !M.as.includes(x))]; M.C = {}; for (const id of M.jug) M.C[id] = []; for (let v = 0; v < 2; v++) { for (const id of M.jug) M.C[id].push(this.carta(z.pop())); M.D.push(this.carta(z.pop())); } M.tapada = true; M.com = [0, 1, 2].map(() => this.carta(z.pop())); M._z = z;
    this.fase('h', 'reparto'); this.en('h', (M.jug.length + 1) * 2 * 420 + 1900, () => { this.fase('h', 'decide', 30000); this.en('h', 30000, () => { for (const id of M.jug) if (!M.dec[id]) M.dec[id] = 'fuera'; this.finHe(); }); for (const id of M.jug) if (!M.as.includes(id)) this.holdem(id, 'fuera'); });
  }
  holdem(id, x) { const M = this.M.h; if (M.fase !== 'decide' || !M.C[id] || M.dec[id] || (x !== 'ir' && x !== 'fuera')) return; if (x === 'ir') { const v = M.ap[id].a * 2; if (!this.gasta(id, v)) return 'No te alcanza para ir.'; M.ap[id].i = v; } M.dec[id] = x; this.marca('h'); if (M.jug.every(q => M.dec[q])) this.en('h', 700, () => this.finHe()); }
  finHe() { const M = this.M.h; this.fase('h', 'final'); const saca = f => { M.com.push(this.carta(M._z.pop())); this.marca('h'); this.en('h', 1400, f); }; saca(() => saca(() => { M.tapada = false; this.marca('h'); this.en('h', 2000, () => { const com = this.vals(M.com), d = G.evalua([...this.vals(M.D), ...com]), P = {}; M.dj = G.nomJugada(d); M.cal = G.califica(d); M.jd = {}; for (const id of M.jug) { const A = M.ap[id], c = this.vals(M.C[id]); let v = 0; const m = G.evalua([...c, ...com]); M.jd[id] = G.nomJugada(m); if (M.dec[id] === 'ir') v += G.pagaHoldem(A.a, m, d); if (A.x) v += G.pagaAses(A.x, [...c, ...com.slice(0, 3)]); P[id] = { v, a: suma(A), j: M.jd[id] }; } this.cierra('h', P, 8500); }); })); }

  /* ----- lo que se manda a cada quien ----- */
  vista(m, id) {
    const M = this.M[m], o = {}; for (const k in M) if (k[0] !== '_') o[k] = M[k]; const tapa = l => l.map(c => [-1, c[1]]);
    if (m === 'b') { o.zap = this.zap.b.length; if (M.tapada) o.D = M.D.map((c, i) => i ? [-1, c[1]] : c); o.pu = this.J[id] ? this.puedeBJ(id) : {}; }
    if (m === 'h') { if (M.tapada) o.D = tapa(M.D); o.C = {}; for (const k in M.C) o.C[k] = k === id || M.fase === 'pago' || (M.fase === 'final' && !M.tapada && M.dec[k] === 'ir') ? M.C[k] : tapa(M.C[k]); }
    if (m === 'c') o.zap = this.zap.c.length; return o;
  }
  gente() { return { J: Object.values(this.J).map(j => ({ ...j, ej: this.enJuego(j.id) })), dueno: this.dueno, ped: this.ped }; }
  /** Otro aparato toma la partida: se devuelve lo que estaba en juego y se limpian las mesas */
  static hereda(gente, mesas, t) { const p = new Partida(t); p.dueno = gente.dueno; for (const { ej, ...j } of gente.J) { p.J[j.id] = { ...j, fichas: j.fichas + (ej || 0), t0: j.trab ? t - 60000 : 0 }; } for (const k in mesas || {}) if (mesas[k]) { p.M[k].as = mesas[k].as; p.M[k].hist = mesas[k].hist; } return p; }
}
