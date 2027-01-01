// Los arrancones del lado de quien reparte: retos, dinero apartado, la luz verde y quién ganó. Se le agrega a Partida.
import { LISTA, PAREJO, CAMBIOS, tiempoDe, minimo, rival, limpiaRec } from './arrancon.js'; import { AUTOS } from './garaje.js'; import { paga, dinero } from './pago.js'; import { suyo } from './banco.js'; import { azar } from './reglas.js'; import { hambre } from './comida.js'; import { levanta } from './servicio.js';
/** Milisegundos: para contestar un reto, para llegar a la línea, entre que están listos y el primer foco, entre focos, para terminar y para ver el resultado */
export const TA = { reto: 25000, llega: 26000, junta: 2600, foco: 500, corre: 48000, fin: 9000 };
const num = v => Math.floor(v).toLocaleString('es-MX');
export const SalaR = {
  /** ¿Está corriendo o a punto? Un reto sin contestar no amarra a nadie */
  correA(id) { const r = this.ar; return !!r && r.es !== 'reto' && r.es !== 'fin' && r.q.includes(id); },
  /** Lo apartado de alguien, mientras todavía se le puede regresar */
  apartado(id) { const r = this.ar; return r && r.pag && r.q.includes(id) && r.es === 'llega' ? r.v : 0; },
  libreA(j) { if (!j?.aqui || j.bot) return 'Esa persona no está en el pueblo.'; if (j.lugar !== 'pueblo' || j.trab || j.mesa) return 'está ocupado'; if (j.du) return 'está durmiendo'; if (hambre(j) <= 0) return 'tiene demasiada hambre'; return null; },
  /** Con qué carro corre: el suyo, o uno prestado si no tiene */
  carroA(j) { const k = j.au?.e; return k && Object.hasOwn(AUTOS, k) ? [k, j.au.c[k]] : ['vocho', 0]; },
  arma(q, o) { const [a, b] = q; this.ar = { id: (this.nar = (this.nar || 0) + 1), es: 'llega', q: [a, b].filter(x => typeof x === 'string'), v: 0, par: 0, sem: azar(1e6), T: {}, c: {}, ya: {}, res: {}, f: this.t + TA.llega, ...o }; const r = this.ar; if (r.q.length > 1 && r.q.some(id => !this.J[id].au?.e)) r.par = 1; for (const id of r.q) { const j = this.J[id], c = this.carroA(j); r.c[id] = c; r.T[id] = r.par ? PAREJO : tiempoDe(c[0]); levanta(j); } this.marca('J'); },
  arrancon(id, a) {
    const j = this.J[id], r = this.ar, ocup = () => this.ar && this.ar.es !== 'fin' ? (this.ar.q.includes(id) || this.ar.b === id ? 'Ya tienes una carrera.' : 'Hay una carrera en este momento. Espera a que termine.') : null;
    switch (a.o) {
      case 'reta': { const o = this.J[a.q]; if (!o || o.id === id || o.bot || !o.aqui) return 'Esa persona no está en el pueblo.'; const n = ocup() || this.yoA(j); if (n) return n; const l = this.libreA(o); if (l) return /^Esa/.test(l) ? l : `${o.nom} ${l}.`;
        const v = Math.floor(+a.v) || 0; if (v < 0) return; if (v > dinero(j)) return `Sólo traes $${num(dinero(j))}.`; if (v > suyo(j)) return `Lo prestado no se apuesta contra amigos. Puedes apostar hasta $${num(suyo(j))}.`; if (v > suyo(o)) return `${o.nom} le debe al banco y no puede apostar tanto.`; if (v > dinero(o)) return `${o.nom} sólo trae $${num(dinero(o))}.`; this.ar = { id: (this.nar = (this.nar || 0) + 1), es: 'reto', a: id, b: o.id, q: [], v, par: a.par || !j.au?.e || !o.au?.e ? 1 : 0, f: this.t + TA.reto }; this.avisa({ e: 'ar', o: 'reto', id, q: o.id, v, par: this.ar.par, n: this.ar.id }); this.marca('J'); return; }
      case 'no': if (r?.es !== 'reto' || (r.b !== id && r.a !== id)) return; this.avisa({ e: 'ar', o: 'no', id, q: r.b === id ? r.a : r.b, c: r.a === id ? 1 : 0 }); this.ar = null; this.marca('J'); return;
      case 'si': { if (r?.es !== 'reto' || r.b !== id || a.n !== r.id) return 'Ese reto ya no está.'; const o = this.J[r.a], n = this.yoA(j); if (n) return n; const l = this.libreA(o); if (l) { this.ar = null; this.marca('J'); return `${o?.nom || 'Tu rival'} ya no puede correr.`; } if (dinero(o) < r.v || dinero(j) < r.v) { this.ar = null; this.marca('J'); return 'A alguien ya no le alcanza para la apuesta.'; }
        paga(o, r.v); paga(j, r.v); this.arma([r.a, id], { v: r.v, pag: r.v ? 1 : 0, par: r.par }); this.avisa({ e: 'ar', o: 'va', q: [...this.ar.q] }); return; }
      case 'lista': { const i = +a.i, L = LISTA[i], n = ocup() || this.yoA(j); if (!L) return; if (n) return n; if (i > j.ar.n) return `Primero gánale a ${LISTA[j.ar.n].n}.`; if (!j.au?.e) return 'Para La Lista necesitas tu propio carro.'; const v = i < j.ar.n ? 0 : L.v; { const no = paga(j, v); if (no) return no; } this.arma([id], { v, pag: v ? 1 : 0, li: i }); return; }
      case 'prac': { const n = ocup() || this.yoA(j); if (n) return n; this.arma([id], { sol: 1 }); return; }
      case 'llego': if (r?.es !== 'llega' || !r.q.includes(id) || a.n !== r.id) return; r.ya[id] = 1; if (r.q.every(x => r.ya[x])) this.verde(); this.marca('J'); return;
      case 'meta': { if (r?.es !== 'corre' || !r.q.includes(id) || a.n !== r.id || r.res[id]) return; const rx = Math.round(+a.rx), et = Math.round(+a.et), ta = this.t - r.t0; if (!Number.isFinite(rx) || !Number.isFinite(et) || rx < -9000 || rx > 20000 || et > 60000) return; if (et < minimo(r.T[id]) * 1000 || rx + et > ta + 700) return 'Ese tiempo no es posible.'; r.res[id] = { rx, et, k: Math.min(999, Math.max(0, Math.round(+a.k) || 0)), p: Math.min(CAMBIOS, Math.max(0, Math.round(+a.p) || 0)) }; if (r.q.every(x => r.res[x])) this.cierraA(); else this.marca('J'); return; }
      case 'deja': this.dejaA(id); return;
    }
  },
  yoA(j) { if (j.lugar !== 'pueblo') return 'Primero sal al pueblo.'; if (j.trab) return 'Primero termina tu turno.'; if (j.du) return 'Primero despierta.'; if (hambre(j) <= 0) return 'Tienes demasiada hambre. Come algo primero.'; return null; },
  /** Los dos en la línea: se fija la hora exacta del verde. La espera cambia para que nadie la adivine */
  verde() { const r = this.ar; r.es = 'corre'; r.t0 = Math.round(this.t + TA.junta + azar(1400) + TA.foco * 3); r.f = r.t0 + TA.corre; if (r.li !== undefined) { const v = rival(r.li, r.sem); r.res['~r'] = { rx: Math.round(v.rx * 1000), et: Math.round(v.et * 1000), k: v.kmh, p: 0 }; } this.marca('J'); },
  regresaA() { const r = this.ar; if (!r?.pag) return; for (const id of r.q) if (this.J[id]) this.J[id].pesos += r.v; r.pag = 0; },
  /** Alguien se va. Antes del verde nadie pierde; después, pierde quien se fue */
  dejaA(id) {
    const r = this.ar; if (!r) return; if (r.es === 'reto' && (r.a === id || r.b === id)) { this.ar = null; this.marca('J'); return; } if (!r.q.includes(id) || r.es === 'fin') return;
    if (r.es === 'llega' || this.t < r.t0) { this.regresaA(); this.avisa({ e: 'ar', o: 'cancela', id, q: r.q.filter(x => x !== id) }); this.ar = null; this.marca('J'); return; }
    if (r.res[id]) return; r.res[id] = { x: 1 }; if (r.q.every(x => r.res[x])) this.cierraA(); else this.marca('J');
  },
  /** El tiempo que cuenta: reacción más recorrido. Adelantarse o no llegar es perder */
  cierraA() {
    const r = this.ar, R = r.res, tot = id => { const q = R[id]; return !q || q.x ? Infinity : q.rx < 0 ? 1e7 - q.rx : q.rx + q.et; }, L = r.li !== undefined ? [r.q[0], '~r'] : r.q; r.es = 'fin'; r.f = this.t + TA.fin; let g = null; if (L.length > 1) { const a = tot(L[0]), b = tot(L[1]); if (!(a >= 1e7 && b >= 1e7) && a !== b) g = a < b ? L[0] : L[1]; } r.g = g; let d = 0;
    if (r.pag) { if (r.li !== undefined) { if (g === r.q[0]) { d = r.v; this.J[g].pesos += r.v * 2; } else if (!g) { this.regresaA(); } } else if (g) { d = r.v; this.J[g].pesos += r.v * 2; } else this.regresaA(); r.pag = 0; }
    for (const id of r.q) { const j = this.J[id], q = R[id], x = j.ar || limpiaRec(null).ar, bien = q && !q.x && q.rx >= 0, m = bien && (!x.m || q.et < x.m) && r.T[id] !== PAREJO ? q.et : x.m; if (bien && m !== x.m) r.rec = { ...(r.rec || {}), [id]: 1 }; j.ar = { n: r.li !== undefined && g === id ? Math.max(x.n, r.li + 1) : x.n, m, g: x.g + (g === id ? 1 : 0), p: x.p + (L.length > 1 && g && g !== id ? 1 : 0) }; if (r.li !== undefined && g === id && j.ar.n > x.n) this.fama(id, 5); }
    r.d = d; this.avisa({ e: 'ar', o: 'fin', q: [...r.q], g, d, li: r.li, v: r.v, sol: r.sol || 0 }); this.marca('J');
  },
  ticA() {
    const r = this.ar; if (!r || this.t < r.f) return; if (r.es === 'reto') { this.avisa({ e: 'ar', o: 'no', id: r.b, q: r.a, t: 1 }); this.ar = null; } else if (r.es === 'llega') { this.regresaA(); this.avisa({ e: 'ar', o: 'cancela', id: r.q.find(x => !r.ya[x]), q: [...r.q] }); this.ar = null; } else if (r.es === 'corre') { for (const id of r.q) r.res[id] ||= { x: 1 }; return this.cierraA(); } else this.ar = null; this.marca('J');
  }
};
