// Conexión directa entre computadoras (malla WebRTC). Quien crea la sala reparte; si se va, la toma el siguiente.
import { Peer } from 'peerjs'; const PRE = 'ultima-ficha-v2-', ABC = 'BCDFGHJKLMNPRSTVWXZ'; export const codigo = () => Array.from(crypto.getRandomValues(new Uint32Array(5)), x => ABC[x % 19]).join('');
export class Red {
  constructor(jid) { this.jid = jid; this.con = {}; this.lista = []; this.on = {}; this.flujo = null; this.lla = new Set(); this.max = 8; }
  emite(e, ...a) { this.on[e]?.(...a); }
  op() { const q = new URLSearchParams(location.search).get('senal'); return { debug: 0, ...(q && /^localhost|^127\./.test(location.hostname) ? { host: 'localhost', port: +q, path: '/', config: { iceServers: [] } } : {}) }; }
  par(id) { return new Promise((ok, no) => { const p = id ? new Peer(id, this.op()) : new Peer(this.op()), t = setTimeout(() => { p.destroy(); no(new Error('tiempo')); }, 15000); p.on('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { if (!p.open) { clearTimeout(t); no(e); } }); }); }
  escucha(p) { p.on('connection', c => this.liga(c, false)); p.on('call', m => { m.answer(this.flujo || undefined); this.voz(m); }); p.on('disconnected', () => { if (!this.fin) setTimeout(() => { try { p.reconnect(); } catch { } }, 1500); }); }
  async crea() { for (let i = 0; ; i++) { this.cod = codigo(); try { this.p = await this.par(PRE + this.cod); break; } catch (e) { if (e.type !== 'unavailable-id' || i > 4) throw e; } } this.id = this.anf = this.p.id; this.escucha(this.p); this.lista = [{ id: this.id, j: this.jid }]; return this.cod; }
  async entra(cod) { this.cod = cod; this.p = await this.par(); this.id = this.p.id; this.escucha(this.p); this.anf = PRE + cod; for (let i = 0; ; i++) try { await new Promise((ok, no) => { let c; const t = setTimeout(() => { try { c.close(); } catch { } no(new Error('red')); }, 15000), f = e => { if (e.type === 'peer-unavailable') { clearTimeout(t); no(new Error('no-existe')); } }; this.p.on('error', f); this.bien = r => { clearTimeout(t); this.p.off('error', f); r ? no(new Error(r)) : ok(); }; c = this.p.connect(this.anf, { reliable: true, metadata: { j: this.jid } }); this.liga(c, true); }); return; } catch (e) { if (i || /llena|doble/.test(e.message)) throw e; await new Promise(r => setTimeout(r, 2500)); } }
  liga(c, mia) {
    const id = c.peer; c.on('open', () => { this.con[id] = c; c.vis = performance.now(); if (this.soyAnf() && !mia) { if (c.metadata?.malla) return; const no = this.lista.length >= this.max ? 'llena' : null; if (no) { c.send({ t: 'no', r: no }); return setTimeout(() => c.close(), 400); } this.lista.push({ id, j: null }); this.difunde(); } });
    c.on('data', d => { c.vis = performance.now(); if (!d || typeof d !== 'object') return; if (d.t === 'lista') { if (id !== this.anf && this.lista.length && d.a !== id) return; const v = this.lista.map(x => x.id); this.lista = d.l; this.anf = d.a; this.cod = d.c; if (this.bien) { this.bien(); this.bien = null; this.emite('dentro'); } for (const x of d.l) if (x.id !== this.id && !this.con[x.id] && x.id !== id && !v.includes(this.id)) { this.liga(this.p.connect(x.id, { reliable: true, metadata: { malla: 1 } }), true); if (this.flujo) this.llama(x.id); } this.emite('lista'); } else if (d.t === 'no') this.bien?.(d.r); else if (d.t !== 'lat') this.emite('msj', id, d); });
    c.on('close', () => { if (this.con[id] === c) this.cae(id); }); c.on('error', () => { });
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
  /** Para que la sala se siga encontrando con el mismo código */
  async recupera() { for (let i = 0; i < 14 && !this.fin && this.soyAnf(); i++) { await new Promise(r => setTimeout(r, 5000)); try { this.p2 = await this.par(PRE + this.cod); this.escucha(this.p2); return; } catch { } } }
  cierra() { this.fin = true; for (const k in this.con) try { this.con[k].close(); } catch { } this.con = {}; this.p?.destroy(); this.p2?.destroy(); for (const t of this.flujo?.getTracks() || []) t.stop(); }
}
