// Conexión directa entre computadoras (malla WebRTC). Cada pueblo tiene un nombre: el primero en llegar lo abre y reparte; si se va, lo toma el siguiente.
import { Peer } from 'peerjs'; import { APARTE } from './candado.js'; const PRE = APARTE ? 'ultima-ficha-prueba-v21-' : 'ultima-ficha-v21-', RELEVO = '-R', espera = ms => new Promise(r => setTimeout(r, ms));
export class Red {
  constructor(jid) { this.jid = jid; this.con = {}; this.lista = []; this.on = {}; this.flujo = null; this.lla = new Set(); this.max = 8; }
  emite(e, ...a) { this.on[e]?.(...a); }
  op() { const q = new URLSearchParams(location.search).get('senal'); return { debug: 0, ...(q && /^localhost|^127\./.test(location.hostname) ? { host: 'localhost', port: +q, path: '/', config: { iceServers: [] } } : {}) }; }
  par(id) { return new Promise((ok, no) => { const p = id ? new Peer(id, this.op()) : new Peer(this.op()), t = setTimeout(() => { p.destroy(); no(new Error('tiempo')); }, 15000); p.on('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { if (!p.open) { clearTimeout(t); no(e); } }); }); }
  escucha(p) { p.on('connection', c => this.liga(c, false)); p.on('error', e => { if (e.type === 'unavailable-id' && p.lastServerId !== undefined && !this.fin && this.soyAnf() && !this.mz) { this.mz = true; this.manda({ t: 'muda' }); setTimeout(() => this.emite('muda'), 300); } }); /* este teléfono se durmió y otro ya abrió el pueblo: a juntarse */ p.on('call', m => { m.answer(this.flujo || undefined); this.voz(m); }); p.on('disconnected', () => { if (!this.fin) setTimeout(() => { try { p.reconnect(); } catch { } }, 1500); }); }
  /** Entra al pueblo; si no hay nadie, lo abre. Regresa 'abre' o 'entra'.
   *  Si el nombre lo tiene un teléfono congelado que no contesta, todos se juntan en el relevo; quien lo abre recupera el nombre en cuanto se libera. */
  async mundo(cod) {
    let red = 0, rel = ''; for (let i = 0; i < 9; i++) {
      try { await this.entra(cod, rel); return 'entra'; } catch (e) { this.p?.destroy(); this.p = null; this.con = {}; this.lista = []; if (/llena|doble/.test(e.message)) throw e; if (e.message !== 'no-existe') { if (++red > 3) throw e; rel = rel ? '' : RELEVO; await espera(300); continue; } }
      try { this.p = await this.par(PRE + cod + rel); this.cod = cod; this.id = this.anf = this.p.id; this.escucha(this.p); this.lista = [{ id: this.id, j: this.jid }]; if (rel) this.recupera(); return 'abre'; } catch (e) { if (e.type !== 'unavailable-id') throw e; await espera(1800 + Math.random() * 1500); } // alguien lo abrió al mismo tiempo
    } throw new Error('red');
  }
  async entra(cod, rel = '') {
    this.cod = cod; const p = this.p = await this.par(); this.id = p.id; this.escucha(p); this.anf = PRE + cod + rel;
    await new Promise((ok, no) => { let c; const t = setTimeout(() => fin(new Error('red')), 9000), f = e => { if (e.type === 'peer-unavailable') fin(new Error('no-existe')); }, fin = e => { clearTimeout(t); p.off('error', f); this.bien = null; if (e) { try { c?.close(); } catch { } no(e); } else ok(); }; p.on('error', f); this.bien = r => fin(r ? new Error(r) : null); c = p.connect(this.anf, { reliable: true }); this.liga(c, true); });
  }
  liga(c, mia) {
    c.rid = c.peer; if (c.metadata?.sonda) return; // alguien sólo pregunta si aquí hay un pueblo abierto
    c.on('open', () => { const id = c.rid; this.con[id] = c; c.vis = performance.now(); if (this.soyAnf() && !mia) { if (c.metadata?.malla) return; if (this.lista.length >= this.max) { c.send({ t: 'no', r: 'llena' }); return setTimeout(() => c.close(), 400); } if (!this.lista.some(x => x.id === id)) this.lista.push({ id, j: null }); this.difunde(); } });
    c.on('data', d => {
      c.vis = performance.now(); if (!d || typeof d !== 'object') return; const id = c.rid;
      if (d.t === 'lista') { if (!Array.isArray(d.l) || (id !== this.anf && this.lista.length && d.a !== id)) return; if (id !== d.a) { delete this.con[id]; c.rid = d.a; this.con[d.a] = c; } // se llegó por el nombre del pueblo: de aquí en adelante se usa el de quien reparte
        const nuevo = !this.lista.some(x => x.id === this.id); this.lista = d.l; this.anf = d.a; this.cod = d.c; if (this.bien) { this.bien(); this.emite('dentro'); } if (nuevo) for (const x of d.l) if (x.id !== this.id && !this.con[x.id]) { this.liga(this.p.connect(x.id, { reliable: true, metadata: { malla: 1 } }), true); if (this.flujo) this.llama(x.id); } this.emite('lista'); }
      else if (d.t === 'no') this.bien?.(d.r); else if (d.t === 'muda' && id === this.anf) this.emite('muda'); else if (d.t !== 'lat') this.emite('msj', id, d); });
    c.on('close', () => { if (this.con[c.rid] === c) this.cae(c.rid); }); c.on('error', () => { });
  }
  /** Voz: se llama a todos cuando alguien prende su micrófono */
  enciende(f) { this.flujo = f; for (const x of this.lista) if (x.id !== this.id) this.llama(x.id); } calla(si) { for (const t of this.flujo?.getAudioTracks() || []) t.enabled = !si; }
  llama(id) { const m = this.p.call(id, this.flujo); if (m) this.voz(m); }
  voz(m) { this.lla.add(m); m.on('stream', s => this.emite('voz', m.peer, s)); m.on('close', () => this.lla.delete(m)); }
  difunde() { this.manda({ t: 'lista', l: this.lista, a: this.anf, c: this.cod }); this.emite('lista'); }
  soyAnf() { return this.anf === this.id; }
  de(id) { return this.lista.find(x => x.id === id)?.j; }
  manda(d, a) { if (a) { const c = this.con[a]; if (c?.open) c.send(d); } else for (const k in this.con) if (this.con[k].open) this.con[k].send(d); }
  latido() { const t = performance.now(); if (t - (this.tl || 0) < 1000) return; if (this.tl && t - this.tl > 3000) for (const k in this.con) this.con[k].vis = t; this.tl = t; this.manda({ t: 'lat' }); if (this.p?.disconnected && !this.p.destroyed && t - (this.tr || 0) > 4000) { this.tr = t; try { this.p.reconnect(); } catch { } } for (const k in this.con) if (t - this.con[k].vis > 12000) { try { this.con[k].close(); } catch { } this.cae(k); } }
  cae(id) { if (!this.con[id]) return; delete this.con[id]; const era = this.lista.find(x => x.id === id); this.lista = this.lista.filter(x => x.id !== id); if (!era || this.fin) return; if (id === this.anf) { this.anf = this.lista[0]?.id; this.emite('cambio', era.j, this.soyAnf()); if (this.soyAnf()) { this.difunde(); this.recupera(); } } else if (this.soyAnf()) this.difunde(); this.emite('sale', era.j); }
  /** ¿Hay otra persona repartiendo en un pueblo con este mismo nombre? */
  sonda() { return new Promise(ok => { let c; const t = setTimeout(() => { try { c.close(); } catch { } ok(false); }, 6000); c = this.p.connect(PRE + this.cod, { reliable: true, metadata: { sonda: 1 } }); c?.on('open', () => { clearTimeout(t); setTimeout(() => c.close(), 200); ok(true); }); c?.on('error', () => { }); }); }
  /** Quien toma el reparto recupera el nombre del pueblo. Si mientras tanto alguien abrió otro igual, todos se mudan allá. */
  async recupera() { for (let i = 0; i < 40 && !this.fin && this.soyAnf(); i++) { await espera(i < 14 ? 4000 : 15000); if (this.fin || !this.soyAnf()) return; try { const p = await this.par(PRE + this.cod); if (this.fin) return p.destroy(); this.p2 = p; this.escucha(p); return; } catch (e) { if (e.type === 'unavailable-id' && i > 1 && await this.sonda()) { if (this.fin || !this.soyAnf()) return; this.manda({ t: 'muda' }); return setTimeout(() => this.emite('muda'), 300); } } } }
  cierra() { this.fin = true; for (const k in this.con) try { this.con[k].close(); } catch { } this.con = {}; this.p?.destroy(); this.p2?.destroy(); for (const t of this.flujo?.getTracks() || []) t.stop(); }
}
