// El torneo relámpago del casino: todos reciben las mismas fichas, que no son las suyas, y en diez minutos gana quien junte más. Sólo reglas; corre en quien reparte.
// Las fichas del torneo viven en `this.to`, aparte de la cuenta. Mientras alguien compite, sus mesas cobran y pagan de ahí y sus fichas de verdad no se mueven.
import { evento, reloj } from './evento.js'; import { ahora } from './guardia.js';
const SEG = 1000, MIN = 60 * SEG;
/** Fichas con las que empiezan todos, las de la segunda oportunidad y las manos que hay que jugar para contar */
export const FICHAS = 5000, OTRA = 2500, MANOS_T = 5;
/** Tiempo para apuntarse, lo que dura, hasta cuándo se puede entrar tarde y la cuenta cuando ya están todos */
export const APUNTA = 2 * MIN, JUEGA = 10 * MIN, TARDE = 3 * MIN, PRONTO = 15 * SEG, VER = 4 * SEG;
/** Premios en dinero. Con dos personas hay dos lugares; los demás que jugaron se llevan el de participar */
export const PREMIO = [35000, 5000, 2500], DOS = [35000, 5000], TODOS = 1000, SOLO = { meta: 10000, v: 2000 };
/** Mesas que entran: todas menos las de póker, donde se juega contra las fichas de otros */
export const vale = m => typeof m === 'string' && !/^[ph]/.test(m);
/** Lo que trae alguien en el torneo, contando lo que está en la mesa */
export const marcaT = q => (q.f || 0) + (q.e || 0);
/** Los que siguen compitiendo, del que lleva más al que lleva menos. Con las mismas fichas comparten lugar */
export function tabla(to) { const L = Object.entries(to?.J || {}).filter(([, q]) => !q.x).map(([id, q]) => ({ id, nom: q.nom, v: marcaT(q), n: q.n })).sort((a, b) => b.v - a.v || a.nom.localeCompare(b.nom)); L.forEach((x, i) => { x.l = i && L[i - 1].v === x.v ? L[i - 1].l : i + 1; }); return L; }
/** Quién gana qué. L: [{ id, v, n }]. Un empate se reparte lo de los lugares que ocupa. Quien casi no jugó no cuenta. x: lo que salió en la ruleta, multiplica todos los premios */
export function premia(L, x = 1) {
  const J = L.filter(x => x.n >= MANOS_T).map(x => ({ ...x })).sort((a, b) => b.v - a.v); if (J.length === 1) return [{ ...J[0], l: 1, p: J[0].v >= SOLO.meta ? SOLO.v * x : 0, solo: 1 }];
  const P = J.length === 2 ? DOS : PREMIO; for (let i = 0; i < J.length;) { let k = i; while (k < J.length && J[k].v === J[i].v) k++; let s = 0; for (let q = i; q < k; q++) s += (P[q] ?? TODOS) * x; for (let q = i; q < k; q++) { J[q].l = i + 1; J[q].p = J[q].v < 10 ? TODOS * x : Math.floor(s / (k - i)); } /* quien se quedó sin nada sólo se lleva lo de participar */ i = k; } return J;
}
export const SalaT = {
  /** Lo del torneo de alguien que está compitiendo, o null */
  tor(id) { const to = this.to, q = to && to.e !== 'fin' ? to.J[id] : null; return q && !q.x ? q : null; },
  /** Las fichas con las que juega en este momento: las del torneo o las suyas */
  trae(id) { const q = this.tor(id); return q ? q.f : this.J[id].fichas; },
  mueve(id, d) { const q = this.tor(id); if (q) q.f += d; else this.J[id].fichas += d; },
  /** ¿Puede sentarse o apostar ahí? Regresa por qué no */
  niegaT(id, m, ap) { if (!this.tor(id)) return; const t = ahora(), to = this.to; if (!vale(m)) return 'En el torneo no cuentan las mesas de póker ni Hold\'em. Prueba cualquier otra.'; if (!ap) return; if (to.e === 'abre') return `El torneo empieza en ${reloj(to.ini - t)}.`; if (to.e === 'cierra') return 'Se acabó el tiempo. Sólo faltan las manos que ya estaban en juego.'; },
  /** Quita lo apostado que todavía no se juega */
  limpiaT(id) { for (const m in this.M) if (vale(m)) this.borra(id, m); },
  torneo(id, a) {
    const to = this.to, j = this.J[id], t = ahora(); if (a.o === 'sale') { const q = this.tor(id); if (!q) return; this.limpiaT(id); if (this.enMesa(id)) return 'Termina tu ronda y vuelve a tocar.'; this.para(id); if (to.e === 'abre') delete to.J[id]; else q.x = 1; this.marca('J'); return; }
    if (a.o !== 'entra') return; if (!to || to.e === 'cierra' || to.e === 'fin') return 'Ahora no hay torneo.'; if (to.J[id]) return to.J[id].x ? 'Ya te saliste de este torneo. Te esperamos en el siguiente.' : undefined; if (to.fin - t < TARDE) return 'Ya falta muy poco para que termine. Te esperamos en el siguiente.'; if (j.trab) return 'Primero termina tu turno.'; if (this.correA(id)) return 'Primero termina la carrera.'; if (esP(j.mesa)) return 'Levántate de la mesa de póker para entrar al torneo.';
    this.limpiaT(id); if (this.enMesa(id)) return 'Termina tu ronda y vuelve a tocar.'; this.para(id); to.J[id] = { nom: j.nom, f: FICHAS, n: 0, v: 0, x: 0 }; this.avisa({ e: 'torneo', o: 'entra', id, n: Object.values(to.J).filter(q => !q.x).length }); this.marca('J');
  },
  /** Una mano jugada. Quien se queda sin fichas recibe otras, una sola vez */
  manoT(id) { const q = this.tor(id); if (!q) return; q.n++; this.marca('J'); },
  otraT() { for (const id in this.to.J) { const q = this.tor(id); if (!q || q.f >= 10 || this.enMesa(id) || this.to.e !== 'juega') continue; if (q.v) { if (!q.o) { q.o = 1; this.avisa({ e: 'torneo', o: 'fuera', id }); this.marca('J'); } continue; } q.v = 1; q.f += OTRA; this.avisa({ e: 'torneo', o: 'otra', id, v: OTRA }); this.marca('J'); } },
  /** Una vez por segundo */
  ticT() {
    const t = ahora(), e = evento(t); if (this.to && (t > this.to.cae || t < this.to.de - MIN)) { this.acabaT(true); this.to = null; this.marca('J'); }
    if (!this.to && e?.k === 'torneo' && e.fin - t > JUEGA / 2) { const ini = Math.max(e.ini + APUNTA, t + PRONTO); this.to = { i: e.i, x: e.x || 1, e: 'abre', de: e.ini, ini, fin: Math.min(ini + JUEGA, e.fin - MIN), cae: e.fin + 2 * MIN, J: {} }; this.marca('J'); } const to = this.to; if (!to) return;
    if (to.e === 'abre') { const G = this.gentes(); if (G.length > 1 && to.ini - t > PRONTO && G.every(j => to.J[j.id])) { to.ini = t + PRONTO; to.fin = to.ini + JUEGA; this.avisa({ e: 'torneo', o: 'todos' }); this.marca('J'); } if (t >= to.ini) { to.e = 'juega'; this.avisa({ e: 'torneo', o: 'empieza', q: Object.keys(to.J) }); this.marca('J'); } }
    if (to.e === 'juega') { this.otraT(); if (t >= to.fin) { to.e = 'cierra'; for (const id in to.J) this.limpiaT(id); this.avisa({ e: 'torneo', o: 'cierra', q: Object.keys(to.J).filter(id => !to.J[id].x) }); this.marca('J'); } }
    if (to.e === 'cierra') { if (Object.keys(to.J).some(id => this.tor(id) && this.enMesa(id))) to.li = 0; else if (!to.li) to.li = t + (to.J && Object.keys(to.J).some(id => this.J[id]?.mesa) ? VER : 0); if (to.li && t >= to.li) this.acabaT(); }
  },
  /** Premios y a otra cosa: todos se levantan para que nadie siga apostando sin darse cuenta, ya con sus fichas */
  acabaT(ya) {
    const to = this.to; if (to.e === 'fin') return; if (ya) for (const id in to.J) this.limpiaT(id); const L = tabla(to), pod = premia(L, to.x || 1); for (const id in to.J) if (this.tor(id)) this.para(id); to.e = 'fin'; to.pod = pod.map(({ id, nom, v, l, p, solo }) => ({ id, nom, v, l, p, solo }));
    for (const x of pod) if (x.p && this.J[x.id]) this.ingresa(this.J[x.id], x.p); if (L.length) this.avisa({ e: 'torneo', o: 'fin', q: L.map(x => x.id), pod: to.pod }); this.marca('J');
  },
  /** Lo que se manda a todos */
  vistaT() { const to = this.to; if (!to) return null; const J = {}; for (const id in to.J) J[id] = { ...to.J[id], e: to.e === 'fin' ? 0 : this.enMesa(id) }; return { ...to, J }; },
  /** Otro aparato toma la partida: lo que estaba en la mesa regresa a sus fichas de torneo */
  heredaT(to) { if (!to?.J) return; const J = {}; for (const id in to.J) { const { e, ...q } = to.J[id]; J[id] = { ...q, f: (+q.f || 0) + (+e || 0) }; } this.to = { ...to, J }; },
};
const esP = m => m?.[0] === 'p';
