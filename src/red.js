// Conexión directa entre aparatos (malla WebRTC), y por el puente cuando la red de alguien no la permite. Cada pueblo tiene un nombre: el primero en llegar lo abre y reparte; si se va, lo toma el siguiente.
import { Peer } from 'peerjs'; import { APARTE, TALLER } from './candado.js'; import { Puente } from './puente.js'; const PRE = APARTE || TALLER ? 'ultima-ficha-prueba-v30-' : 'ultima-ficha-v30-', RELEVO = '-R', espera = ms => new Promise(r => setTimeout(r, ms));
/** Lo que cada quien le manda a todos. Si dos no se alcanzan, quien reparte se los pasa */
const PASA = new Set(['p', 'chat', 'gesto']);
export class Red {
  constructor(jid) { this.jid = jid; this.con = {}; this.lista = []; this.on = {}; this.flujo = null; this.lla = new Set(); this.max = 8; this.fa = {}; this.sin = {}; this.td = Date.now(); this.dor = 0; this.debe = new Set(); this.tod = new Set(); }
  emite(e, ...a) { this.on[e]?.(...a); }
  op() { const q = new URLSearchParams(location.search).get('senal'); return { debug: 0, ...(q && /^localhost|^127\./.test(location.hostname) ? { host: 'localhost', port: +q, path: '/', config: { iceServers: [] } } : {}) }; }
  par(id) { return new Promise((ok, no) => { const p = id ? new Peer(id, this.op()) : new Peer(this.op()), t = setTimeout(() => { p.destroy(); no(new Error('tiempo')); }, 15000); p.on('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { if (!p.open) { clearTimeout(t); no(e); } }); }); }
  /** Desde aquí también se puede llegar a este aparato por el puente */
  abrePu(id) { if (this.fin || this.op().host) return; this.pu ||= new Puente('uf-b-', c => this.liga(c, false)); this.pu.oye(id); }
  escucha(p) { this.abrePu(p.id); p.on('connection', c => this.liga(c, false)); p.on('error', e => { if (e.type === 'unavailable-id' && p.lastServerId !== undefined && !this.fin && this.soyAnf() && !this.mz) { this.mz = true; this.manda({ t: 'muda' }); setTimeout(() => this.emite('muda'), 300); } }); /* este teléfono se durmió y otro ya abrió el pueblo: a juntarse */ p.on('call', m => { m.answer(this.flujo || undefined); this.voz(m); }); p.on('disconnected', () => { if (!this.fin) setTimeout(() => { try { p.reconnect(); } catch { } }, 1500); }); }
  /** Entra al pueblo; si no hay nadie, lo abre. Regresa 'abre' o 'entra'.
   *  Si el nombre lo tiene un teléfono congelado que no contesta, todos se juntan en el relevo; quien lo abre recupera el nombre en cuanto se libera. */
  async mundo(cod, ids) {
    if (ids?.length) try { await this.busca(cod, ids); return 'entra'; } catch (e) { this.pu?.cierra(); this.pu = null; this.p?.destroy(); this.p = null; this.con = {}; this.lista = []; if (/llena/.test(e.message) || this.fin) throw e; }
    let red = 0, rel = ''; for (let i = 0; i < 9; i++) {
      try { await this.entra(cod, rel); return 'entra'; } catch (e) { this.pu?.cierra(); this.pu = null; this.p?.destroy(); this.p = null; this.con = {}; this.lista = []; if (/llena|doble/.test(e.message)) throw e; if (e.message !== 'no-existe') { if (++red > 3) throw e; rel = rel ? '' : RELEVO; await espera(300); continue; } }
      try { this.p = await this.par(PRE + cod + rel); this.cod = cod; this.id = this.anf = this.p.id; this.escucha(this.p); this.lista = [{ id: this.id, j: this.jid }]; if (rel) this.recupera(); return 'abre'; } catch (e) { if (e.type !== 'unavailable-id') throw e; await espera(1800 + Math.random() * 1500); } // alguien lo abrió al mismo tiempo
    } throw new Error('red');
  }
  /** Vuelve con quienes estaba: toca a todos a la vez y se queda con quien reparta ahora, que pudo cambiar mientras este aparato dormía */
  async busca(cod, ids) {
    this.cod = cod; const p = this.p = await this.par(); this.id = p.id; this.anf = null; this.escucha(p);
    await new Promise((ok, no) => { let n = 0; const C = new Map(), fin = e => { clearTimeout(t); clearTimeout(t2); p.off('error', f); this.bien = null; e ? no(e) : ok(); }, f = e => { if (e.type === 'peer-unavailable' && ++n >= ids.length) fin(new Error('nadie')); }, t = setTimeout(() => fin(new Error('nadie')), 6500), t2 = setTimeout(() => { for (const id of ids) if (!C.get(id)?.open && this.pu) this.liga(this.pu.llama(id, this.id), true); }, 1500); p.on('error', f); this.bien = r => fin(r ? new Error(r) : null); for (const id of ids) { const c = p.connect(id, { reliable: true }); if (c) { C.set(id, c); this.liga(c, true); } } });
  }
  async entra(cod, rel = '') {
    this.cod = cod; const p = this.p = await this.par(); this.id = p.id; this.escucha(p); this.anf = PRE + cod + rel;
    await new Promise((ok, no) => { let c, q; const t = setTimeout(() => fin(new Error('red')), 10500), t2 = setTimeout(() => { if (c?.open || !this.pu) return; q = this.pu.llama(this.anf, this.id); this.liga(q, true); }, 2500), /* si en dos segundos y medio no hay conexión directa, se intenta por el puente; gana la primera */ f = e => { if (e.type === 'peer-unavailable') fin(new Error('no-existe')); }, fin = e => { clearTimeout(t); clearTimeout(t2); p.off('error', f); this.bien = null; if (e) { try { c?.close(); q?.close(); } catch { } no(e); } else { if (q) { if (c?.open) { c.rid = this.anf; this.con[this.anf] = c; q.close(); } else c?.close(); } ok(); } }; p.on('error', f); this.bien = r => fin(r ? new Error(r) : null); c = p.connect(this.anf, { reliable: true }); this.liga(c, true); });
  }
  liga(c, mia) {
    c.rid = c.peer; if (c.metadata?.sonda) return; this.tod.add(c); // alguien sólo pregunta si aquí hay un pueblo abierto
    c.on('open', () => { const id = c.rid, ya = this.con[id]; if (c.puente && !mia && ya?.open && performance.now() - ya.vis < 5000) return c.close(); /* ya está conectado de otra forma */ if (c.puente && mia && ya?.open && !ya.puente) return c.close(); this.con[id] = c; c.vis = performance.now(); if (this.soyAnf() && !mia) { if (c.metadata?.malla) return; if (this.lista.length >= this.max) for (const x of [...this.lista]) if (this.callado(x.id)) this.cae(x.id, true); if (this.lista.length >= this.max) { c.send({ t: 'no', r: 'llena' }); return setTimeout(() => c.close(), 400); } if (!this.lista.some(x => x.id === id)) this.lista.push({ id, j: null }); this.difunde(); } });
    c.on('data', d => {
      c.vis = c.oyo = performance.now(); if (!d || typeof d !== 'object') return; const id = c.rid;
      if (d.t === 'lista') { if (!Array.isArray(d.l) || (id !== this.anf && this.lista.length && d.a !== id)) return; if (id !== d.a) { delete this.con[id]; c.rid = d.a; this.con[d.a] = c; } // se llegó por el nombre del pueblo: de aquí en adelante se usa el de quien reparte
        const nuevo = !this.lista.some(x => x.id === this.id); this.lista = d.l; this.anf = d.a; this.cod = d.c; if (this.bien) { this.bien(); this.emite('dentro'); } if (nuevo) for (const x of d.l) if (x.id !== this.id && !this.con[x.id]) { this.liga(this.p.connect(x.id, { reliable: true, metadata: { malla: 1 } }), true); if (this.flujo) this.llama(x.id); } this.emite('lista'); }
      else if (d.t === 'falta') { if (Array.isArray(d.l)) this.fa[id] = d.l.slice(0, 8); } else if (d.t === 'via') { if (id === this.anf && PASA.has(d.d?.t)) this.emite('msj', d.de, d.d); } else if (d.t === 'no') this.bien?.(d.r); else if (d.t === 'muda' && id === this.anf) this.emite('muda'); else if (d.t !== 'lat') { if (this.soyAnf() && PASA.has(d.t)) for (const x of this.lista) if (x.id !== id && this.fa[x.id]?.includes(id)) this.manda({ t: 'via', de: id, d }, x.id); this.emite('msj', id, d); } });
    c.on('close', () => { this.tod.delete(c); const id = c.rid; if (this.con[id] !== c) return; /* si hay otro camino a la misma persona, sigue conectada */ const o = [...this.tod].filter(x => x.rid === id || x.peer === c.peer), q = o.find(x => x.open); if (q) { q.rid = id; q.vis = performance.now(); this.con[id] = q; return; } if (o.length && !this.fin) { delete this.con[id]; setTimeout(() => { if (!this.fin && !this.con[id]) this.cae(id, true); }, 1500); return; } this.cae(id); }); c.on('error', () => { }); c.on('hueco', () => this.emite('hueco', c.rid));
  }
  /** Voz: se llama a todos cuando alguien prende su micrófono */
  enciende(f) { this.flujo = f; for (const x of this.lista) if (x.id !== this.id) this.llama(x.id); } calla(si) { for (const t of this.flujo?.getAudioTracks() || []) t.enabled = !si; }
  llama(id) { const m = this.p.call(id, this.flujo); if (m) this.voz(m); }
  voz(m) { this.lla.add(m); m.on('stream', s => this.emite('voz', m.peer, s)); m.on('close', () => this.lla.delete(m)); }
  difunde() { this.manda({ t: 'lista', l: this.lista, a: this.anf, c: this.cod }); this.emite('lista'); }
  soyAnf() { return this.anf === this.id; }
  de(id) { return this.lista.find(x => x.id === id)?.j; }
  manda(d, a) { if (a) { const c = this.con[a]; if (c?.open) c.send(d); } else for (const k in this.con) if (this.con[k].open) this.con[k].send(d); }
  latido() { this.durmio(); this.td = Date.now(); const t = performance.now(); this.pu?.tic(t); if (t - (this.tl || 0) < 1000) return; if (this.tl && t - this.tl > 3000) for (const k in this.con) this.con[k].vis = t; this.tl = t; this.manda({ t: 'lat' }); this.enlaza(t); if (this.p?.disconnected && !this.p.destroyed && t - (this.tr || 0) > 4000) { this.tr = t; try { this.p.reconnect(); } catch { } } for (const k in this.con) if (t - this.con[k].vis > 12000) { try { this.con[k].close(); } catch { } this.cae(k); } }
  /** Todos deben alcanzar a quien reparte: si no hay conexión, se llega por el puente. Y le dicen a quiénes no alcanzan */
  enlaza(t) {
    if (!this.p || !this.anf || !this.lista.length || this.bien) return;
    if (this.soyAnf()) { for (const x of [...this.lista]) { if (x.id === this.id || this.con[x.id]) { delete this.sin[x.id]; continue; } this.sin[x.id] ??= t; if (t - this.sin[x.id] > 25000) { delete this.sin[x.id]; this.con[x.id] = { open: false }; this.cae(x.id); } } return; }
    if (!this.con[this.anf]) { if (!this.pe && this.pu && t - (this.tpe || -9e9) > 2500) { this.tpe = t; const c = this.pe = this.pu.llama(this.anf, this.id); this.liga(c, true); c.on('close', () => { if (this.pe === c) this.pe = null; }); } return; }
    const l = this.lista.map(x => x.id).filter(x => x !== this.id && x !== this.anf && !this.con[x]?.open), k = this.anf + '|' + l; if (k !== this.kf) { this.kf = k; this.manda({ t: 'falta', l }, this.anf); }
  }
  /** El teléfono estuvo en otra app: el hilo se congeló y los demás lo dieron por ido. Él no debe creer que se fueron ellos */
  durmio() { const h = Date.now(), g = h - this.td; if (g > 3000) { this.td = h; this.dor = h + 6000; this.vw = performance.now(); clearTimeout(this.tw); this.tw = setTimeout(() => this.revisa(g > 13000), g > 13000 ? 0 : this.con[this.anf]?.puente ? 5200 : 1600); } return h < this.dor; }
  revisa(ya) {
    if (this.fin || this.bien || !this.anf) return; const ot = this.lista.filter(x => x.id !== this.id), vive = x => this.con[x.id]?.open && this.con[x.id].oyo > this.vw;
    if (ot.length && (ya || (this.soyAnf() ? !ot.some(vive) : !ot.some(x => x.id === this.anf && vive(x))))) { this.dor = 0; return this.emite('duerme'); } this.dor = 0; for (const id of this.debe) if (!this.con[id]) this.cae(id, true); this.debe.clear();
  }
  /** Hace rato que no se oye a ese aparato */
  callado(id) { const c = this.con[id]; return id !== this.id && !(c?.open && performance.now() - c.vis < (c.puente ? 9000 : 3000)); }
  cae(id, ya) { if (ya) this.con[id] ||= { open: false }; if (!this.con[id]) return; if (!ya && !this.fin && !this.bien && this.durmio() && this.lista.some(x => x.id === id)) { delete this.con[id]; this.debe.add(id); clearTimeout(this.tw); this.tw = setTimeout(() => this.revisa(), 250); return; } delete this.con[id]; delete this.fa[id]; const era = this.lista.find(x => x.id === id); this.lista = this.lista.filter(x => x.id !== id); if (!era || this.fin) return; if (id === this.anf) { this.anf = this.lista[0]?.id; this.emite('cambio', era.j, this.soyAnf()); if (this.soyAnf()) { this.difunde(); this.recupera(); } } else if (this.soyAnf()) this.difunde(); this.emite('sale', era.j); }
  /** ¿Hay otra persona repartiendo en un pueblo con este mismo nombre? */
  sonda() { return new Promise(ok => { let c, q; const t = setTimeout(() => { try { c.close(); q?.close(); } catch { } ok(false); }, 7000); setTimeout(() => { if (c?.open || this.fin || !this.pu) return; q = this.pu.llama(PRE + this.cod, this.id, { sonda: 1 }); q.on('open', () => { clearTimeout(t); q.close(); ok(true); }); }, 2500); c = this.p.connect(PRE + this.cod, { reliable: true, metadata: { sonda: 1 } }); c?.on('open', () => { clearTimeout(t); setTimeout(() => c.close(), 200); ok(true); }); c?.on('error', () => { }); }); }
  /** Quien toma el reparto recupera el nombre del pueblo. Si mientras tanto alguien abrió otro igual, todos se mudan allá. */
  async recupera() { for (let i = 0; i < 40 && !this.fin && this.soyAnf(); i++) { await espera(i < 14 ? 4000 : 15000); if (this.fin || !this.soyAnf()) return; try { const p = await this.par(PRE + this.cod); if (this.fin) return p.destroy(); this.p2 = p; this.escucha(p); return; } catch (e) { if (e.type === 'unavailable-id' && i > 1 && await this.sonda()) { if (this.fin || !this.soyAnf()) return; this.manda({ t: 'muda' }); return setTimeout(() => this.emite('muda'), 300); } } } }
  cierra() { this.fin = true; clearTimeout(this.tw); for (const k in this.con) try { this.con[k].close(); } catch { } this.con = {}; this.pu?.cierra(); this.p?.destroy(); this.p2?.destroy(); for (const t of this.flujo?.getTracks() || []) t.stop(); }
}
