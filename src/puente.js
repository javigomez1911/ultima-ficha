// El puente: cuando la red de alguien no deja la conexión directa (datos celulares, escuela, oficina), sus mensajes pasan por el proyecto del casino.
// Un Paso se usa igual que una conexión de PeerJS, así Red no nota la diferencia. Cada mensaje cuenta para el límite gratuito: por eso se juntan y sólo viaja lo que cambió.
const URLP = 'wss://jozrxqiiojqfxahgbphb.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=sb_publishable_-MMMkzFHLR2PsRCYTdMmkQ_kNqlFY16'; // la misma llave pública de las cuentas
/** Milisegundos: lo menos entre dos envíos, lo que esperan las posiciones y cada cuánto se avisa que seguimos aquí */
export const RITMO = { min: 120, pos: 330, lat: 4000 };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), CUR = { name: 'ECDH', namedCurve: 'P-256' }, sorteo = () => hex(crypto.getRandomValues(new Uint8Array(12)));
/** Lo que espera su turno. Las posiciones se reemplazan: sólo importa la última de cada quien, y si es igual a la que ya salió no viaja */
export class Fila {
  constructor() { this.l = []; this.po = new Map(); this.ya = new Map(); this.ur = false; this.la = false; }
  mete(d) { if (d.t === 'lat') { this.la = true; return; } const v = d.t === 'via' ? d.d : d; if (v?.t === 'p') { const k = d.t === 'via' ? d.de : ''; if (this.ya.get(k) === JSON.stringify(v)) this.po.delete(k); else this.po.set(k, d); return; } this.l.push(d); this.ur = true; }
  /** ¿Toca mandar? p: milisegundos desde el último envío */
  toca(p, len = 1) { return this.ur ? p >= RITMO.min : this.po.size ? p >= RITMO.pos * len : this.la && p >= RITMO.lat; }
  saca() { const r = [...this.l]; for (const [k, d] of this.po) { this.ya.set(k, JSON.stringify(d.t === 'via' ? d.d : d)); r.push(d); } if (!r.length) r.push({ t: 'lat' }); this.l = []; this.po.clear(); this.ur = this.la = false; return r; }
}
/** Una conexión por el puente. Avisa open, data, close y hueco (se perdió algo en el camino) */
class Paso {
  constructor(pu, peer, metadata) { this.pu = pu; this.peer = peer; this.metadata = metadata; this.on_ = {}; this.open = false; this.puente = true; this.f = new Fila(); this.n = 0; this.r = 0; this.u = 0; }
  on(e, f) { (this.on_[e] ||= []).push(f); return this; }
  emite(e, x) { for (const f of this.on_[e] || []) f(x); }
  send(d) { if (this.open) this.f.mete(d); }
  abre() { if (this.open || this.fin) return; this.open = true; this.emite('open'); }
  recibe({ n, l }) { if (this.fin || !Array.isArray(l)) return; this.abre(); if (n < this.r) return; const falta = n > this.r; this.r = n + 1; for (const d of l) { if (d?.t === '_fin') return this.close(true); if (d?.t !== '_ya') this.emite('data', d); } if (falta) this.emite('hueco'); }
  tic(t) { if (this.open && this.S && t - this.u >= RITMO.min && this.f.toca(t - this.u, this.pu.len) && this.pu.listo(this.S)) { this.u = t; this.pu.manda(this.S, 'm', { n: this.n++, l: this.f.saca() }); } }
  close(ya) { if (this.fin) return; this.fin = true; clearInterval(this.i); clearTimeout(this.tf); if (this.S) { if (!ya && this.open) this.pu.manda(this.S, 'm', { n: this.n++, l: [...this.f.l, { t: '_fin' }] }); this.pu.deja(this.S); } this.open = false; this.pu.P.delete(this); this.emite('close'); }
}
export class Puente {
  /** llega(paso): alguien quiere entrar por aquí */
  constructor(pre, llega) { this.pre = pre; this.llega = llega; this.T = new Map(); this.P = new Set(); this.nr = 0; this.vis = new Map(); this.oi = new Set(); this.esp = 500; }
  /* ---------- el cable ---------- */
  conecta() {
    if (this.w || this.fin || typeof WebSocket === 'undefined') return; let w; try { w = this.w = new WebSocket(URLP); } catch { return; }
    w.onopen = () => { this.esp = 500; for (const t of this.T.keys()) this.une(t); clearInterval(this.ih); this.ih = setInterval(() => { if (this.ph && this.w === w) return w.close(); this.ph = this.ref(); this.crudo('phoenix', 'heartbeat', {}, this.ph); }, 20000); };
    w.onmessage = e => { let d; try { d = JSON.parse(e.data); } catch { return; } if (d.topic === 'phoenix') { this.ph = null; return; } const t = String(d.topic).slice(9), o = this.T.get(t); if (!o) return; if (d.event === 'phx_reply' && d.ref === o.ref) { o.ok = d.payload?.status === 'ok'; if (!o.ok) setTimeout(() => this.une(t), 2500); else o.al?.(); } else if (d.event === 'broadcast') o.f(d.payload?.event, d.payload?.payload || {}); else if (d.event === 'phx_error' || d.event === 'phx_close') { if (d.ref && d.ref !== o.ref) return; o.ok = false; setTimeout(() => this.une(t), 1500); } };
    w.onclose = () => { if (this.w !== w) return; this.w = this.ph = null; clearInterval(this.ih); for (const o of this.T.values()) o.ok = false; if (!this.fin) setTimeout(() => this.conecta(), this.esp = Math.min(8000, this.esp * 2)); };
  }
  ref() { return String(++this.nr); }
  crudo(topic, event, payload, ref = null, join_ref = null) { if (this.w?.readyState === 1) this.w.send(JSON.stringify({ topic, event, payload, ref, join_ref })); }
  une(t) { const o = this.T.get(t); if (!o || this.w?.readyState !== 1) return; o.ref = this.ref(); this.crudo('realtime:' + t, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, private: false } }, o.ref, o.ref); }
  sube(t, f, al) { this.T.set(t, { f, al, ok: false }); this.conecta(); this.une(t); }
  deja(t) { const o = this.T.get(t); if (!o) return; this.T.delete(t); this.crudo('realtime:' + t, 'phx_leave', {}, this.ref(), o.ref); }
  listo(t) { return this.w?.readyState === 1 && !!this.T.get(t)?.ok; }
  manda(t, event, payload) { this.crudo('realtime:' + t, 'broadcast', { type: 'broadcast', event, payload }, this.ref(), this.T.get(t)?.ref); }
  /** Lo llama Red veinte veces por segundo, con un reloj que no se duerme aunque la pestaña quede atrás. Con muchos pasos, las posiciones van más despacio */
  tic(t = performance.now()) { this.len = Math.max(1, this.P.size / 3); for (const p of this.P) p.tic(t); }
  /* ---------- el saludo: por el canal conocido sólo pasan llaves públicas; de ahí sale un canal que nadie más puede adivinar ---------- */
  async par() { return this.kp ||= await crypto.subtle.generateKey(CUR, false, ['deriveBits']); }
  async mia() { return hex(await crypto.subtle.exportKey('raw', (await this.par()).publicKey)); }
  async canal(pub, n) { const b = new Uint8Array(String(pub).match(/../g).map(x => parseInt(x, 16))), k = await crypto.subtle.importKey('raw', b, CUR, false, []), s = await crypto.subtle.deriveBits({ name: 'ECDH', public: k }, (await this.par()).privateKey, 256); return 'uf-p-' + hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(hex(s) + n))).slice(0, 40); }
  /** Contesta a quien toque la puerta de este nombre */
  oye(id) {
    const t = this.pre + id; if (this.fin || this.oi.has(id) || !globalThis.crypto?.subtle) return; this.oi.add(id); this.sube(t, async (e, d) => {
      if (e !== 'h' || typeof d.n !== 'string' || d.n.length > 40 || typeof d.id !== 'string' || d.id.length > 90 || !/^[0-9a-f]{130}$/.test(d.p)) return; const v = this.vis.get(d.n); if (v) return v !== 1 && this.manda(t, 'r', v); if (this.P.size > 24) return; this.vis.set(d.n, 1); if (this.vis.size > 200) this.vis.delete(this.vis.keys().next().value);
      try { const S = await this.canal(d.p, d.n), p = new Paso(this, d.id, d.m && typeof d.m === 'object' ? d.m : undefined); p.S = S; this.P.add(p); this.sube(S, (_, x) => { const era = p.open; if (!era) this.llega(p); p.recibe(x); if (!era) p.f.ur = true; }, () => { const r = { n: d.n, p: this.pu_ }; this.vis.set(d.n, r); this.manda(t, 'r', r); }); this.pu_ = await this.mia(); p.tf = setTimeout(() => { if (!p.open) p.close(true); }, 15000); if (this.listo(S)) { const r = { n: d.n, p: this.pu_ }; this.vis.set(d.n, r); this.manda(t, 'r', r); } } catch { this.vis.delete(d.n); }
    });
  }
  /** Toca la puerta de otro. Regresa el paso; avisa open cuando contesta */
  llama(id, yo, metadata) {
    const p = new Paso(this, id, metadata), n = sorteo(), t = this.pre + id, mio = this.T.get(t); this.P.add(p); if (mio || !globalThis.crypto?.subtle) { setTimeout(() => p.close(true)); return p; }
    const toca = async () => { if (!p.S && !p.fin && this.listo(t)) this.manda(t, 'h', { n, p: await this.mia(), id: yo, m: metadata }); }; p.i = setInterval(toca, 1500); p.tf = setTimeout(() => { if (!p.open) p.close(true); }, 9000);
    this.sube(t, async (e, d) => { if (e !== 'r' || d.n !== n || p.S || p.fin || !/^[0-9a-f]{130}$/.test(d.p)) return; clearInterval(p.i); let S; p.S = 1; try { S = await this.canal(d.p, n); } catch { p.S = null; return p.close(true); } p.S = S; this.deja(t); if (p.fin) return; this.sube(S, (_, x) => p.recibe(x), () => { if (!p.open) this.manda(S, 'm', { n: p.n++, l: [{ t: '_ya' }] }); }); }, toca); const c = p.close.bind(p); p.close = x => { if (!p.fin && this.T.has(t)) this.deja(t); if (p.S === 1) p.S = null; c(x); }; return p;
  }
  cierra() { for (const p of [...this.P]) p.close(); this.fin = true; clearInterval(this.ih); const w = this.w; setTimeout(() => w?.close(), 150); }
}
