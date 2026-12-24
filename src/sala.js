// La sala: quien la crea lleva la partida; los demás piden y dibujan. Si se va, otra persona la toma.
import { Red } from './red.js'; import { Partida, idDe, MESAS } from './sim.js';
const copia = x => structuredClone(x), KN = 'uf-noche';
/** Reloj que no se duerme aunque la pestaña quede atrás */
const latido = f => { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'], { type: 'text/javascript' }))); w.onmessage = f; return () => w.terminate(); };
export const nocheGuardada = () => { try { const n = JSON.parse(localStorage.getItem(KN)); return n && Date.now() - n.cu < 6048e5 ? n : null; } catch { return null; } };
export class Sala {
  /** on: { gente(g), mesa(m, v, ya), evento(e), aviso(txt), pos(j, d), chat(j, x), gesto(j, n), red(l), voz(j, flujo), fuera(motivo) } */
  constructor(clave, ficha, on) { this.clave = clave; this.yo = idDe(clave); this.ficha = ficha; this.on = on; this.v = {}; this.g = null; this.off = 0; this.mejor = -1e15; this.red = null; this.P = null; this.para = latido(() => this.tic()); this.ult = 0; this.ini = true; }
  reloj() { return performance.now() + this.off; }
  solo(noche) { this.abre(noche); this.P.entra(this.yo, this.ficha); }
  abre(noche) { this.off = -performance.now(); this.P = noche ? Partida.hereda({ ...noche.g, J: noche.g.J.map(j => ({ ...j, aqui: false, lugar: 'pueblo', mesa: null, trab: null })) }, null, 0) : new Partida(0); }
  async crea(noche) { const r = this.pega(new Red(this.yo)); const c = await r.crea(); this.abre(noche); this.P.entra(this.yo, this.ficha); this.on.red?.(r.lista); return c; }
  async entra(cod) { const r = this.pega(new Red(this.yo)); await r.entra(cod); this.hola(); }
  hola() { this.red.manda({ t: 'hola', k: this.clave, ...this.ficha }, this.red.anf); }
  get codigo() { return this.red?.cod || null; } get soyAnf() { return !!this.P; }
  pega(r) {
    this.red = r; r.on.lista = () => { if (this.P) for (const x of r.lista) if (x.id === r.id) x.j = this.yo; this.on.red?.(r.lista); };
    r.on.msj = (id, d) => this.recibe(id, d); r.on.voz = (id, f) => this.on.voz?.(id, f);
    r.on.cambio = (j, soy) => { this.mejor = -1e15; if (soy) { const t = this.reloj(), P = this.P = Partida.hereda(this.g || { J: [], dueno: null }, this.v, t); if (!P.J[this.yo]) P.entra(this.yo, this.ficha); const viv = new Set(r.lista.map(x => x.j)); viv.add(this.yo); for (const k in P.J) { if (!viv.has(k)) P.sale(k); else { P.J[k].aqui = true; } } this.on.aviso?.('Quien repartía se fue. Ahora la sala corre en tu computadora.'); } else this.on.aviso?.('Quien repartía se fue. Sigue la noche; lo apostado se devolvió.'); };
    r.on.sale = j => { if (this.P && j) this.P.sale(j); if (j) this.on.sale?.(j); }; return r;
  }
  recibe(id, d) {
    const r = this.red;
    if (this.P) { // lo que le toca a quien reparte
      if (d.t === 'hola') { const k = String(d.k || ''); if (k.length < 12 || k.length > 80) return; const j = idDe(k), e = r.lista.find(x => x.id === id); if (!e) return; if (j === this.yo || r.lista.some(x => x.j === j && x.id !== id)) return r.manda({ t: 'doble' }, id); e.j = j; this.P.entra(j, d); r.difunde(); this.ms(j, id, true); this.ini = false; return; }
      if (d.t === 'a') { const j = r.de(id); if (!j) return; const x = this.P.accion(j, d.a); if (x) r.manda({ t: 'avi', x }, id); return; }
    } else if (id === r.anf) {
      if (d.t === 'e') { const o = d.h - performance.now(); if (o > this.mejor || Math.abs(o - this.mejor) > 1500) this.mejor = o; else this.mejor -= .5; this.off = this.mejor; if (d.g) { this.g = d.g; this.on.gente(d.g); } for (const m in d.m || {}) { this.v[m] = d.m[m]; this.on.mesa(m, d.m[m], d.ya); } return; }
      if (d.t === 'av') { for (const e of d.l) this.on.evento(e); return; } if (d.t === 'avi') return this.on.aviso?.(String(d.x)); if (d.t === 'doble') { this.cierra(); return this.on.fuera?.('doble'); }
    }
    const j = r.de(id); if (!j) return; if (d.t === 'p') this.on.pos?.(j, d); if (d.t === 'chat') this.on.chat?.(j, String(d.x).slice(0, 140)); if (d.t === 'gesto') this.on.gesto?.(j, d.n | 0);
  }
  accion(a) { if (this.P) { const x = this.P.accion(this.yo, a); if (x) this.on.aviso?.(x); this.tic(); } else this.red?.manda({ t: 'a', a }, this.red.anf); }
  /** Manda la partida completa a alguien que acaba de llegar */
  ms(j, id, ya) { const m = {}; for (const k in MESAS) m[k] = this.P.vista(k, j); this.red.manda({ t: 'e', h: this.P.t, g: this.P.gente(), m, ya }, id); }
  tic() {
    this.red?.latido(); const P = this.P; if (!P) return; P.tic(this.reloj()); const s = P.sucio, now = performance.now();
    if (s.size || now - this.ult > 2000) { this.ult = now; const l = [...s].filter(k => k !== 'J'), hj = s.has('J'), g = hj ? P.gente() : null; s.clear(); if (hj) { this.g = copia(g); this.on.gente(this.g); } for (const k of l) { this.v[k] = copia(P.vista(k, this.yo)); this.on.mesa(k, this.v[k], false); }
      if (this.red) for (const x of this.red.lista) if (x.id !== this.red.id && x.j) { const m = {}; for (const k of l) m[k] = P.vista(k, x.j); this.red.manda({ t: 'e', h: P.t, ...(g ? { g } : {}), m }, x.id); } }
    if (P.ev.length) { const l = P.ev.splice(0); this.red?.manda({ t: 'av', l: copia(l) }); for (const e of l) this.on.evento(e); } if (now - (this.tg || 0) > 4000 && this.g) { this.tg = now; try { localStorage.setItem(KN, JSON.stringify({ cu: Date.now(), g: P.gente() })); } catch { } }
  }
  cierra() { this.para(); this.red?.cierra(); this.fin = true; }
}
