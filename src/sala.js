// El pueblo: quien lo abre lleva la partida; los demás piden y dibujan. Si se va, otra persona la toma.
// Cada quien guarda su cuenta en su propio aparato y la trae consigo a donde vaya.
import { nube } from './nube.js'; import { APARTE, PIDE } from './candado.js'; import { Red } from './red.js'; import { Partida, idDe, MESAS, sinHtml } from './sim.js'; import { AJUSTE, ajusta } from './ajuste.js'; import { marca, vetado } from './veto.js';
const copia = x => structuredClone(x), KC = APARTE ? 'uf-prueba-cuenta' : 'uf-cuenta-2', KM = APARTE ? 'uf-prueba-mundo-' : 'uf-mundo-', lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
/* antes de leer nada: si hay un ajuste para quien juega sin cuenta en este aparato, se aplica una vez */
if (globalThis.localStorage && !nube.on && lee('uf-ajuste') !== AJUSTE.n) { const e = ajusta(lee(KC), lee('uf-aj')?.nom, Date.now()); if (e) { pon(KC, e); pon('uf-ajuste', AJUSTE.n); } }
/** Este aparato ya no puede jugar */
export const FUERA = globalThis.localStorage ? marca(lee, pon) : false;
/** Reloj que no se duerme aunque la pestaña quede atrás */
const latido = f => { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'], { type: 'text/javascript' }))); w.onmessage = f; return () => w.terminate(); };
/** Fichas, pesos y experiencia guardados en este aparato */
export function cuenta(clave) { if (nube.on) return nube.est; return lee(KC); } // el 2 marca el nuevo comienzo: lo guardado antes, sin cuenta, ya no se lee
/** Nombre válido para un pueblo */
export const nombreMundo = x => { const n = String(x || '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 14); return n.length >= 4 ? n : null; };
export class Sala {
  /** on: { yo(id), gente(g), mesa(m, v, ya), evento(e), aviso(txt), pos(j, d), chat(j, x), gesto(j, n), red(l), voz(j, flujo), fuera(motivo) } */
  constructor(clave, ficha, on) { this.clave = clave; this.nub = nube.on; this.ficha = ficha; this.on = on; this.v = {}; this.g = null; this.off = 0; this.mejor = -1e15; this.red = null; this.P = null; this.cod = null; this.pases = new Map(); this.para = latido(() => this.tic()); this.ult = 0; }
  reloj() { return performance.now() + this.off; }
  /** La clave se mezcla con el nombre del pueblo: quien reparte en uno no puede usarla en otro */
  llave(cod) { return idDe(this.clave + '|' + cod) + idDe(cod + '|' + this.clave + 'x'); }
  soy(cod) { if (cod !== this.cod) this.pa = null; this.cod = cod; this.k = this.llave(cod); this.yo = idDe(this.k); this.on.yo?.(this.yo); }
  solo() { this.soy('SOLO'); this.abre(); }
  abre() { this.off = -performance.now(); this.P = new Partida(0, { hist: true, mundo: lee(KM + this.cod) }); this.P.entra(this.yo, this.ficha, cuenta(this.clave)); }
  /** Entra al pueblo con ese nombre. Si nadie lo tiene abierto, lo abre. */
  async mundo(cod, ids) { this.soy(cod); const r = this.pega(new Red(this.yo)); const q = await r.mundo(cod, ids); if (this.fin) return r.cierra(); if (q === 'abre') { this.abre(); this.on.red?.(r.lista); } else this.hola(); return q; }
  async hola() { if (this.fin || this.P) return; const r = this.red; if (PIDE && !this.pa) { this.pa = await nube.pase(this.k); if (this.fin || this.P || this.red !== r) return; } r.manda({ t: 'hola', k: this.k, pa: this.pa || '', c: cuenta(this.clave), ...this.ficha }, r.anf); clearTimeout(this.th); this.th = setTimeout(() => { if (this.red === r && !this.g) this.hola(); }, 2000); }
  get codigo() { return this.red ? this.cod : null; } get soyAnf() { return !!this.P; }
  pega(r) {
    this.red = r; r.on.lista = () => { if (this.P) for (const x of r.lista) if (x.id === r.id) x.j = this.yo; this.on.red?.(r.lista); };
    r.on.msj = (id, d) => this.recibe(id, d); r.on.voz = (id, f) => this.on.voz?.(id, f); r.on.muda = () => this.muda(); r.on.duerme = () => { this.vol = Date.now() + 30000; this.muda(true); }; r.on.hueco = id => { if (id === r.anf) this.hola(); }; /* se perdió un mensaje en el puente: se pide todo otra vez */
    r.on.cambio = (j, soy) => { this.mejor = -1e15; if (soy) { const t = this.reloj(), P = this.P = Partida.hereda(this.g || { J: [], dueno: null }, this.v, t); if (!P.J[this.yo]) P.entra(this.yo, this.ficha, cuenta(this.clave)); const viv = new Set(r.lista.map(x => x.j)); viv.add(this.yo); for (const k in P.J) { if (P.J[k].bot) continue; if (!viv.has(k)) P.sale(k); else P.J[k].aqui = true; } } this.on.aviso?.('Quien repartía se fue. Sigue la noche; lo apostado se devolvió.'); };
    r.on.sale = j => { if (this.P && j) this.P.sale(j); if (j) this.on.sale?.(j); }; return r;
  }
  /** Se abrió otro pueblo con el mismo nombre: hay que juntarse */
  async muda(v) {
    if (this.mu || this.fin) return; this.mu = true; const cod = this.cod, R = this.red, ids = v ? [R.anf, ...R.lista.map(x => x.id)].filter((x, i, l) => x && x !== R.id && l.indexOf(x) === i) : null; this.guarda(true); R.cierra(); this.P = null; this.g = null; this.v = {}; this.mejor = -1e15; this.nd = 0; this.on.aviso?.(v ? 'Volviendo con tus amigos' : 'Juntándote con los demás del pueblo');
    for (let n = 0; ; n++) { try { await this.mundo(cod, n < 2 ? ids : null); break; } catch (e) { if (this.fin) break; this.red?.cierra(); if (!v || n > 7 || e.message === 'llena') { this.cierra(); this.on.fuera?.('red'); break; } await new Promise(r => setTimeout(r, 1200)); } } /* al volver de otra app el internet tarda unos segundos: se insiste antes de sacarlo al menú */
    this.mu = false;
  }
  /** Quien reparte comprueba que quien llega tiene cuenta. Si las cuentas no contestan, lo deja pasar: no es culpa suya */
  async revisa(id, k, d) {
    const r = this.red, j = idDe(k); if ((this.viendo ||= new Set()).has(id)) return; this.viendo.add(id); const q = await nube.ve(k, String(d.pa || '').slice(0, 200)); this.viendo.delete(id); if (this.fin || this.red !== r || !this.P) return;
    if (q === false) { r.manda({ t: 'sincuenta' }, id); setTimeout(() => { if (this.red === r && !this.fin) r.cae(id, true); }, 800); return; } (this.vale ||= new Set()).add(j); this.recibe(id, d);
  }
  recibe(id, d) {
    const r = this.red;
    if (this.P) { // lo que le toca a quien reparte
      if (d.t === 'hola') { const k = String(d.k || ''); if (k.length < 12 || k.length > 80) return; if (vetado(d.nom)) return r.cae(id, true); if (PIDE && !this.vale?.has(idDe(k))) { this.revisa(id, k, d); return; } const j = idDe(k), e = r.lista.find(x => x.id === id); if (!e) return; const vi = r.lista.find(x => x.j === j && x.id !== id); if (vi && r.callado(vi.id)) r.cae(vi.id, true); /* es la misma persona que vuelve: su conexión de antes ya no contesta */ if (j === this.yo || r.lista.some(x => x.j === j && x.id !== id)) return r.manda({ t: 'doble' }, id); const ya = e.j === j; e.j = j; if (!ya) this.P.entra(j, d, d.c); r.difunde(); this.ms(j, id, true); return; }
      if (d.t === 'pase') { const j = r.de(id); if (j && idDe(String(d.k || '')) === j && d.pa) this.pases.set(j, { k: d.k, pa: String(d.pa).slice(0, 200) }); return; }
      if (d.t === 'a') { const j = r.de(id); if (!j) return; if (PIDE && d.a?.a === 'da') { this.regala(j, d.a, x => r.manda({ t: 'avi', x }, id)); return; } const x = this.P.accion(j, d.a); if (x) r.manda({ t: 'avi', x }, id); return; }
    } else if (id === r.anf) { if (d.t === 'e' || d.t === 'av') d = sinHtml(d);
      if (d.t === 'e') { const o = d.h - performance.now(); if (o > this.mejor || Math.abs(o - this.mejor) > 1500) this.mejor = o; else this.mejor -= .5; this.off = this.mejor; if (d.g) { this.g = d.g; this.guarda(); this.on.gente(d.g); } for (const m in d.m || {}) { this.v[m] = d.m[m]; this.on.mesa(m, d.m[m], d.ya); } return; }
      if (d.t === 'av') { for (const e of d.l) this.on.evento(e); return; } if (d.t === 'avi') return this.on.aviso?.(String(d.x)); if (d.t === 'pase') { this.miPase().then(pa => { if (pa && this.red === r) r.manda({ t: 'pase', k: this.k, pa }, id); }); return; } if (d.t === 'sincuenta') { this.cierra(); return this.on.fuera?.('cuenta'); } if (d.t === 'doble') { const vu = Date.now() < (this.vol || 0); if ((nube.on || vu) && (this.nd = (this.nd || 0) + 1) < 14) { if (this.nd === 1 && !vu) this.on.aviso?.('Cerrando tu cuenta en el otro aparato'); return; } /* el otro aparato suelta la cuenta en unos segundos y hola() insiste */ this.cierra(); return this.on.fuera?.('doble'); }
    }
    const j = r.de(id); if (!j) return; if (d.t === 'p' && [d.x, d.z, d.g].every(Number.isFinite)) this.on.pos?.(j, sinHtml(d)); if (d.t === 'chat') this.on.chat?.(j, String(d.x).slice(0, 140)); if (d.t === 'gesto') this.on.gesto?.(j, d.n | 0);
  }
  async miPase() { const k = this.k; return this.pa || (this.pa = await nube.pase(k)) || ''; }
  /** El pase de alguien del pueblo. Si no se tiene, se le pide: quien reparte pudo cambiar */
  async paseDe(j) {
    if (j === this.yo) { const pa = await this.miPase(); return pa ? { k: this.k, pa } : null; } const r = this.red, e = r?.lista.find(x => x.j === j); if (!e) return null;
    if (!this.pases.has(j)) { r.manda({ t: 'pase' }, e.id); for (let i = 0; i < 40 && !this.pases.has(j) && !this.fin; i++) await new Promise(f => setTimeout(f, 100)); } return this.pases.get(j) || null;
  }
  /** Un regalo entre cuentas: primero la base dice si cabe en el límite del día y lo anota; luego se mueve. Sin respuesta no se mueve nada */
  async regala(j, a, di) {
    const P = this.P, v = P.puedeDar(j, a); if (typeof v !== 'number') return di(v); if ((this.dando ||= new Set()).has(j)) return; this.dando.add(j); const NO = 'No se pudo avisar a las cuentas. Intenta otra vez en un momento.';
    try { const [de, pa] = await Promise.all([this.paseDe(j), this.paseDe(a.id)]); if (!de || !pa) return di(NO); const q = await nube.regala(de, pa, a.q === 'pesos' ? 'pesos' : 'fichas', v); if (this.P !== P || this.fin) return; if (!q?.ok) return di(q?.error || NO); const x = P.accion(j, { ...a, v }); if (x) di(x); this.tic(); } finally { this.dando.delete(j); }
  }
  accion(a) { if (this.P && PIDE && a.a === 'da') return void this.regala(this.yo, a, x => this.on.aviso?.(x)); if (this.P) { const x = this.P.accion(this.yo, a); if (x) this.on.aviso?.(x); this.tic(); } else this.red?.manda({ t: 'a', a }, this.red.anf); }
  /** Manda la partida completa a alguien que acaba de llegar */
  ms(j, id, ya) { const m = {}; for (const k in MESAS) m[k] = this.P.vista(k, j); this.red.manda({ t: 'e', h: this.P.t, g: this.P.gente(), m, ya }, id); }
  /** Lo tuyo se guarda en este aparato: sirve en cualquier pueblo y la próxima vez que entres */
  guarda(ya) { const n = performance.now(); if (!ya && n - (this.tg || -9e9) < 900) { this.pend ??= setTimeout(() => { this.pend = null; this.guarda(true); }, 950); return; } this.tg = n; const g = this.P ? this.P.gente() : this.g, j = g?.J.find(x => x.id === this.yo); if (!j) return; const e = { fichas: j.fichas + (j.ej || 0), pesos: j.pesos + (j.ep || 0), exp: j.exp, racha: j.racha, turnos: j.turnos, max: j.max, rev: j.rev, rg: j.rg ?? 0, pr: j.pr ?? null, hc: j.hc ?? 0, qb: j.qb ?? 0, fa: j.fa ?? cuenta()?.fa, cl: j.cl ?? cuenta()?.cl, neg: j.neg, ca: j.ca, nc: j.nc, nk: j.nk, nx: j.nx, dx: j.dx, rp: j.rp || cuenta()?.rp, ha: j.ha ?? cuenta()?.ha, au: j.au || cuenta()?.au, vu: j.vu ?? cuenta()?.vu, ho: j.ho || cuenta()?.ho, de: j.de ?? cuenta()?.de, ul: j.ul || cuenta()?.ul, hu: j.hu || cuenta()?.hu, ar: j.ar || cuenta()?.ar, cu: Date.now() }; if (nube.on) nube.pon(e); else if (!this.nub) pon(KC, e); pon(KM + this.cod, { dueno: g.dueno, pozo: g.pozo }); }
  tic() {
    this.red?.latido(); const P = this.P; if (!P) return; P.tic(this.reloj()); const s = P.sucio, now = performance.now();
    if (s.size || now - this.ult > 2000) { this.ult = now; const l = [...s].filter(k => k !== 'J'), hj = s.has('J'), g = hj ? P.gente() : null; s.clear(); if (hj) { this.g = copia(g); this.guarda(); this.on.gente(this.g); } for (const k of l) { this.v[k] = copia(P.vista(k, this.yo)); this.on.mesa(k, this.v[k], false); }
      if (this.red) for (const x of this.red.lista) if (x.id !== this.red.id && x.j) { const m = {}; for (const k of l) m[k] = P.vista(k, x.j); this.red.manda({ t: 'e', h: P.t, ...(g ? { g } : {}), m }, x.id); } }
    if (P.ev.length) { const l = P.ev.splice(0); this.red?.manda({ t: 'av', l: copia(l) }); for (const e of l) this.on.evento(e); }
  }
  cierra() { if (this.fin) return; this.guarda(true); clearTimeout(this.pend); clearTimeout(this.th); this.para(); this.red?.cierra(); this.fin = true; }
}
