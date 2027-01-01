// Las mesas de póker: quién se sienta, los NPCs, los turnos y el reloj. Se le agrega a Partida y corre sólo en el anfitrión.
import { azar, barajas, evalua, nomJugada } from './reglas.js'; import * as PK from './poker.js'; import { CADA, GRACIA } from './guardia.js'; import { NPCS, decide } from './npc.js'; import { suyo } from './banco.js';
export const TP = { carta: 230, turno: 25000, pago: 6500, solo: 2600, entre: 1400 };
/** Los NPCs se llaman ~0, ~1… Nunca están en la lista de personas */
export const esNpc = id => typeof id === 'string' && id[0] === '~', npc = id => NPCS[+id.slice(1)], esPk = m => m?.[0] === 'p';
const num = x => x.toLocaleString('es-MX');
export const SalaP = {
  nuevaP(m) { return { st: {}, bt: -1, C: {}, com: [], fal: {}, abre: 0, gan: null }; },
  /** Cuántos NPCs tocan: los que falten para seis, contando a todas las personas conectadas */
  cuposP() { return Math.max(0, 6 - this.gentes().length); },
  /** Acomoda a los NPCs. Sólo entre manos: el que se va ya terminó la suya */
  npcsP(m) {
    const M = this.M[m], n = this.cuposP(), son = M.as.filter(esNpc), fuera = id => { M.as[M.as.indexOf(id)] = null; delete M.st[id]; this.marca(m); }; const C = this.mesas[m];
    for (const id of son.filter(x => !(M.st[x] >= C.cg))) { fuera(id); son.splice(son.indexOf(id), 1); } while (son.length > n) fuera(son.splice(azar(son.length), 1)[0]);
    while (son.length < n) { const li = M.as.map((x, i) => x ? -1 : i).filter(i => i >= 0), de = m === 'p' ? 0 : 6, q = [0, 1, 2, 3, 4, 5].map(k => '~' + (k + de)).filter(x => !M.as.includes(x) && x !== M._sale); if (!li.length || !q.length) { M._sale = null; if (!li.length) break; continue; } const id = q[azar(q.length)]; M.as[li[azar(li.length)]] = id; M.st[id] = C.cg * (60 + azar(100)); son.push(id); this.marca(m); }
    /* en la mesa alta los NPCs igualan a quien trae mucho: si no, el tope más alto no serviría de nada */ if (C.min >= 40000) { const g = Math.max(0, ...M.as.map(x => x && !esNpc(x) ? M.st[x] || 0 : 0)); for (const id of son) if (M.st[id] < g / 2) { M.st[id] = Math.floor(g * (50 + azar(50)) / 100 / C.cg) * C.cg; this.marca(m); } }
  },
  ticP() { for (const m in this.M) if (esPk(m)) { const M = this.M[m]; if (M.fase !== 'espera') continue; this.npcsP(m); if (!M._f && this.listosP(m).length > 1 && this.realesP(m)) { this.fase(m, 'espera', TP.entre + 600); this.en(m, TP.entre + 600, () => this.manoP(m)); } } },
  listosP(m) { const M = this.M[m]; return M.as.filter(id => id && M.st[id] > 0); }, realesP(m) { const M = this.M[m]; return M.as.some(id => id && !esNpc(id) && M.st[id] > 0); },
  sientaP(id, m, i, v) {
    const j = this.J[id], M = this.M[m], C = this.mesas[m]; if (M.as[i] === id) return; if (M.as[i]) return 'Ese lugar está ocupado.'; if (j.mesa === m) return 'Para cambiar de lugar, primero levántate.'; if (M._h?.P[id]) return 'Espera a que termine la mano que dejaste.';
    v = Math.floor(+v / 5) * 5; if (!(v >= C.min)) return `Para sentarte necesitas al menos ${num(C.min)} fichas.`; v = Math.min(v, C.max); if (C.max === Infinity && v > Math.max(C.min, suyo(j))) return `Lo prestado no se juega contra otras personas. Puedes sentarte con ${num(Math.max(C.min, Math.floor(suyo(j) / 5) * 5))}.`; if (j.fichas < v) return 'No te alcanzan las fichas.'; if (j.mesa) this.para(id); if (!this.gasta(id, v)) return; M.as[i] = id; M.pri[id] = i; M.st[id] = v; M.fal[id] = 0; j.mesa = m; this.marca(m, 'J');
  },
  recargaP(id, v) { const m = this.J[id].mesa; if (!esPk(m)) return; const M = this.M[m], C = this.mesas[m], p = M._h?.P[id], ya = M.st[id] || 0; if (p && !p.f) return 'Espera a que termine la mano.'; v = Math.min(Math.floor(+v / 5) * 5, C.max - ya); if (!(v > 0)) return `Ya tienes el máximo de esta mesa: ${num(C.max)}.`; if (C.max === Infinity && v > suyo(this.J[id])) return 'Lo prestado no se juega contra otras personas.'; if (ya + v < C.min) return `Necesitas al menos ${num(C.min)} en la mesa.`; if (!this.gasta(id, v)) return 'No te alcanzan las fichas.'; M.st[id] = ya + v; M.fal[id] = 0; this.marca(m); },
  /** Se levanta: sus fichas de la mesa regresan a su bolsa. Si ya había ido con todo, su mano se termina sin él */
  dejaP(id, m) {
    const M = this.M[m], h = M._h, v = M.st[id] || 0; if (h?.P[id]) { M.st[id] = 0; const tu = h.tu; if (M.fase !== 'final') PK.abandona(h, id); if (h.tu !== tu && M.fase === 'turno') this.en(m, 400, () => this.turnoP(m)); } else delete M.st[id]; delete M.fal[id]; this.cobra(id, v); this.marca(m);
  },
  enJuegoP(id, m) { const M = this.M[m], p = M._h?.P[id]; return (M.st[id] || 0) + (p && !p.f ? p.tot : 0); },
  manoP(m) {
    const M = this.M[m], C = this.mesas[m]; this.npcsP(m); for (const id of M.as) if (id && !esNpc(id) && !(M.st[id] > 0)) { M.fal[id] = (M.fal[id] || 0) + 1; if (M.fal[id] > 3) this.para(id); }
    for (const id of [...M.as]) if (id && !esNpc(id) && (this.J[id]?.hu?.s || 0) >= CADA + GRACIA) this.para(id); // no ha checado: sus fichas regresan con él
    const n = M.as.length, ok = i => M.as[i] && M.st[M.as[i]] > 0; if (this.listosP(m).length < 2 || !this.realesP(m)) return this.fase(m, 'espera'); // se reparte en el sentido del reloj: del lugar i sigue el i-1
    do M.bt = ((M.bt < 0 ? azar(n) : M.bt) + n - 1) % n; while (!ok(M.bt)); const ord = []; for (let k = 1; k <= n; k++) { const i = (M.bt + n - k) % n; if (ok(i)) ord.push(M.as[i]); }
    M._z = barajas(1); M._h = PK.inicia({ ord, st: M.st, cg: C.cg, saca: () => M._z.pop() }); M.ron++; M.res = {}; M.com = []; M.abre = 0; M.gan = null; M.sil = Object.fromEntries(ord.map(id => [id, M.as.indexOf(id)])); M.C = {}; for (const id of ord) M.C[id] = []; for (let v = 0; v < 2; v++) for (const id of ord) M.C[id].push(this.carta(M._h.P[id].c[v]));
    this.fase(m, 'reparto'); this.en(m, ord.length * 2 * TP.carta + 900, () => this.turnoP(m));
  },
  turnoP(m) {
    const M = this.M[m], h = M._h, id = h.tu; if (!id) { this.fase(m, 'junta'); return this.en(m, 650, () => this.calleP(m)); }
    if (esNpc(id)) { const t = 650 + azar(950); this.fase(m, 'turno', t); return this.en(m, t, () => { const p = h.P[id], q = PK.vivos(h), [x, v] = decide(npc(id), { c: [...p.c], com: [...h.com], bote: PK.bote(h), op: PK.opciones(h, id), ap: p.ap, sub: h.sub, cg: h.cg, st: h.st[id], riv: q.length - 1, pos: h.ord.indexOf(id) / Math.max(1, h.ord.length - 1) }); this.hazP(m, id, x, v); }); }
    this.fase(m, 'turno', TP.turno); this.avisa({ e: 'turno', m, id }); this.en(m, TP.turno, () => { M.fal[id] = (M.fal[id] || 0) + 1; const o = PK.opciones(h, id); this.hazP(m, id, o.pasa ? 'pasa' : 'fuera'); if (M.fal[id] > 1) this.para(id); });
  },
  /** Si algo no se vale, quien decide pasa o se retira: la mesa nunca se queda parada */
  hazP(m, id, x, v) { const M = this.M[m], h = M._h; if (!h || h.tu !== id) return; if (!PK.actua(h, id, x, v)) { if (!esNpc(id)) return 'Esa jugada no se puede.'; const o = PK.opciones(h, id); PK.actua(h, id, o.pasa ? 'pasa' : 'fuera'); } this.avisa({ e: 'pk', m, id, x: h.ult[id] }); this.fase(m, 'turno'); this.en(m, 420, () => this.turnoP(m)); },
  /** ve: { et, sub, n } lo que veía quien tocó: un toque atrasado no cuenta */
  jugadaP(id, a) { const m = this.J[id].mesa, M = esPk(m) && this.M[m]; if (!M || M.fase !== 'turno' || M._h?.tu !== id) return; if (a.ron !== undefined && (a.ron !== M.ron || a.et !== M._h.et || a.sub !== M._h.sub)) return; if (!['fuera', 'pasa', 'paga', 'sube'].includes(a.x)) return; M.fal[id] = 0; return this.hazP(m, id, a.x, +a.v); },
  calleP(m) {
    const M = this.M[m], h = M._h; PK.devuelve(h); if (PK.vivos(h).length < 2) return this.pagaP(m); const n = h.com.length; if (!PK.ronda(h, () => M._z.pop())) { M.abre = 1; this.fase(m, 'final'); return this.en(m, 1500, () => this.pagaP(m)); }
    if (!h.tu) M.abre = 1; for (const c of h.com.slice(n)) M.com.push(this.carta(c)); this.fase(m, 'calle'); this.en(m, (h.com.length - n) * 260 + (h.tu ? 700 : 1500), () => this.turnoP(m));
  },
  pagaP(m) {
    const M = this.M[m], h = M._h, v = PK.vivos(h), solo = v.length < 2, f = {}; if (!solo) for (const id of v) f[id] = evalua([...h.P[id].c, ...h.com]); const total = PK.bote(h), g = PK.reparte(h, id => f[id]), P = {}; for (const id of h.ord) { M.res[id] = { v: g[id] || 0, a: h.P[id].tot, ...(f[id] ? { j: nomJugada(f[id]) } : {}) }; if (!esNpc(id)) { P[id] = M.res[id]; this.cobra(id, this.extra(id, P[id])); /* lo del evento va directo a su bolsa, no a la mesa */ } }
    M.gan = { ids: Object.keys(g), v: total, solo }; M.ult = { ...h.ult }; M.fin_ = Object.fromEntries(h.ord.map(id => [id, { f: h.P[id].f ? 1 : 0 }])); M._h = null; for (const id of h.ord) if (!M.as.includes(id)) { if (!esNpc(id)) this.cobra(id, M.st[id] || 0); delete M.st[id]; }
    const ms = solo ? TP.solo : TP.pago; this.fase(m, 'pago', ms); this.avisa({ e: 'pago', m, p: P }); this.en(m, ms, () => { M.C = {}; M.com = []; M.res = {}; M.gan = null; M.fin_ = null; M.abre = 0; this.fase(m, 'espera'); this.revisaQuiebra(Object.keys(P)); this.npcsP(m); this.fase(m, 'espera', TP.entre); this.en(m, TP.entre, () => this.manoP(m)); });
  },
  /** Cada persona ve sus cartas; las demás van tapadas hasta que se enseñan */
  vistaP(M, m, id, o) {
    const h = M._h, tapa = l => l.map(c => [-1, c[1]]); o.st = { ...M.st }; o.cg = this.mesas[m].cg; o.C = {}; for (const q in M.C) { const f = h ? h.P[q].f : M.fin_?.[q]?.f; o.C[q] = q === id || (M.abre && !f) ? M.C[q] : f ? [] : tapa(M.C[q]); } if (h) { o.et = h.et; o.sub = h.sub; o.tu = M.fase === 'turno' && M.fin ? h.tu : null; o.ult = { ...h.ult }; o.P = Object.fromEntries(h.ord.map(q => [q, { ap: h.P[q].ap, tot: h.P[q].tot, f: h.P[q].f ? 1 : 0, ai: h.P[q].ai ? 1 : 0 }])); o.bote = PK.bote(h); o.op = o.tu === id ? PK.opciones(h, id) : null; }
    o.falta = Math.max(0, 2 - this.listosP(m).length); return o;
  },
};
