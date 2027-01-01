// Los carros en la calle: el tuyo, el de tus amigos, subirse, bajarse, ir de copiloto y dónde queda estacionado.
import { PI, V, lim, mez, amort, gira } from './mundo.js'; import { Auto, Manejo, camara, salida } from './manejo.js'; import { Costera } from './costa.js'; import { Barrio } from './barrio.js'; import { Sede } from './sede.js'; import { AUTOS } from './garaje.js'; import { COSTA } from './planos.js';
const ok = (a, n) => Array.isArray(a) && a.length >= n && a.slice(0, n).every(x => Number.isFinite(x) && Math.abs(x) < 400);
export class Calle {
  /** o: { J(), yo(), Y, otros, npc, son, aviso, ac, entra(), sale() } */
  constructor(w, o) { Object.assign(this, o); this.w = w; this.costa = new Costera(w); this.barrio = new Barrio(w); w.barrio = this.barrio; this.sede = w.sede = new Sede(w); this.fa = new Map(); this.man = null; this.mio = null; this.cop = null; this.de = new Map(); this.t = 0; }
  /** La Costera se baja sola unos segundos después de llegar al pueblo */
  /** Primero baja lo que te queda más cerca: si vas al poniente, el barrio; si no, La Costera. Una a la vez, para no dar tirones */
  baja_(dt) { if (this.w.zona !== 'pueblo' || this.costa.lista && this.barrio.lista && this.sede.lista || this.baj) return; if ((this.t += dt) < 3) return; this.t = 1; const l = (this.Y.x < -18 ? [this.barrio, this.sede, this.costa] : [this.sede, this.costa, this.barrio]).filter(z => !z.lista).sort((a, b) => (this.fa.get(a) || 0) - (this.fa.get(b) || 0)), z = l[0]; this.baj = true; /* el banco va antes que La Costera, que es la que abre el paso: nadie ve aparecer un edificio encima. Si una falla, sigue la otra */ z.carga().catch(() => { this.fa.set(z, (this.fa.get(z) || 0) + 1); this.t = -20; }).finally(() => { this.baj = false; }); }
  get au() { return this.J()[this.yo()]?.au; }
  /** Todos los carros que estorban. sin: el id del que no cuenta */
  carros(sin) { const l = []; if (this.mio && sin !== this.yo()) l.push([this.mio.x, this.mio.z, this.mio.g]); for (const [id, o] of this.de) if (id !== sin && o.v) l.push([o.x, o.z, o.g]); return l; }
  gente() { const l = [], n = this.Y; for (const p of this.npc) if (p.zo === 'pueblo' && p.visible) l.push([p.position.x, p.position.z]); for (const [id, o] of this.otros) if (o.p.visible && this.J()[id]?.lugar === 'pueblo' && !this.J()[id]?.trab) l.push([o.p.position.x, o.p.position.z]); return l; }
  /** Trae el carro a la calle, cerca de ti, y te sube */
  trae(k = this.au?.e, n = this.au?.c[k]) { if (!k || this.man || !Object.hasOwn(AUTOS, k)) return; const s = salida(this.w, this.Y.x, this.Y.z, this.carros(this.yo())); this.guarda(); this.maneja(k, n, s); }
  maneja(k, n, s) {
    this.cop = null; const yo = () => this.J()[this.yo()]; this.man = new Manejo(this.w, k, n, s, { de: this.yo(), son: (a, v) => this.son.toca(a, v), nivel: (a, v, f) => this.son.nivel(a, v, f), aviso: this.aviso, vuelta: v => this.ac({ a: 'vuelta', v }), record: () => yo()?.vu || 0, gente: () => this.gente(), carros: () => this.carros(this.yo()) }); this.man.n = n; this.entra();
  }
  /** Subirte al carro que dejaste estacionado */
  sube() { const m = this.mio; if (!m) return; const s = [m.x, m.z, m.g]; this.guarda(); this.maneja(m.k, m.n, s); }
  /** Se baja del lado del chofer; si hay pared, del otro */
  baja() {
    if (this.man?.carrera) return this.corre?.(); if (this.cop) { const o = this.de.get(this.cop); this.cop = null; if (o) this.junto(o.x, o.z, o.g, 1.0); this.sale(); return; } const m = this.man; if (!m) return; if (Math.abs(m.v) > 5) { this.aviso('Frena un poco para bajarte'); return; }
    this.man = null; m.quita(true); m.a.prende(false); m.a.tic(1, 0, 0); this.mio = { a: m.a, x: m.x, z: m.z, g: m.gi, k: m.k, n: m.n }; this.junto(m.x, m.z, m.gi, m.a.c?.C.W || .95); this.sale();
  }
  junto(x, z, g, W) { const Y = this.Y; for (const l of [1, -1]) for (const f of [.2, -1.6, 1.8]) { const p = { x: x + Math.cos(g) * l * (W + .75) + Math.sin(g) * f, z: z - Math.sin(g) * l * (W + .75) + Math.cos(g) * f }, a = p.x, b = p.z; this.w.choca(p); this.empuja(p); if (Math.hypot(p.x - a, p.z - b) < .5 || l < 0 && f > 1) { Y.x = p.x; Y.z = p.z; Y.g = g; Y.yaw = g + PI; Y.vx = Y.vz = 0; return; } } }
  /** Quita tu carro de la calle */
  guarda() { this.mio?.a.quita(); this.mio = null; }
  /** Cuando entras a trabajar, sales al menú o se cae la conexión */
  corta() { if (this.man) { const m = this.man; this.man = null; m.quita(); this.sale(); } if (this.cop) { this.cop = null; this.sale(); } }
  limpia() { this.corta(); this.guarda(); for (const o of this.de.values()) o.a?.quita(); this.de.clear(); }
  /** A pie, los carros también son pared */
  empuja(p, r = .34) { for (const [x, z, g] of this.carros()) { if (Math.abs(x - p.x) + Math.abs(z - p.z) > 6) continue; const s = Math.sin(g), c = Math.cos(g), dx = p.x - x, dz = p.z - z, f = dx * s + dz * c, l = dx * c - dz * s, F = 2.35 + r, L = .98 + r; if (Math.abs(f) >= F || Math.abs(l) >= L) continue; let nf = f, nl = l; if (F - Math.abs(f) < L - Math.abs(l)) nf = Math.sign(f || 1) * F; else nl = Math.sign(l || 1) * L; p.x = x + s * nf + c * nl; p.z = z + c * nf - s * nl; } }
  /** El carro de un amigo: d.ca si va manejando, d.cp si está estacionado. Regresa si va adentro */
  amigo(id, j, d, dt) {
    let o = this.de.get(id); const au = j?.au, k = au?.e, n = au?.c?.[k], va = ok(d?.ca, 4), es = !va && ok(d?.cp, 3), hay = k && Object.hasOwn(AUTOS, k) && (va || es) && j.aqui; if (!hay) { if (o) { o.a.quita(); this.de.delete(id); if (this.cop === id) { this.cop = null; this.junto(o.x, o.z, o.g, 1); this.sale(); } } return ok(d?.ca, 4) && !!k; }
    if (o && o.a.id !== k + n) { o.a.quita(); o = { ...o, a: new Auto(this.w, k, n, id) }; this.de.set(id, o); } if (!o) { o = { a: new Auto(this.w, k, n, id), x: d.x, z: d.z, g: d.g, st: 0 }; this.de.set(id, o); }
    if (va) { if (o.d !== d) { o.d = d; o.e = 0; } o.e += dt; const [vx, vz, st, v, re] = d.ca, q = Math.min(o.e, .7), X = d.x + vx * q, Z = d.z + vz * q; if (Math.hypot(X - o.x, Z - o.z) > 30) { o.x = X; o.z = Z; o.g = d.g; } o.x += vx * dt * (o.e < .7 ? 1 : 0); o.z += vz * dt * (o.e < .7 ? 1 : 0); const u = amort(6, dt); o.x = mez(o.x, X, u); o.z = mez(o.z, Z, u); o.g = gira(o.g, d.g, amort(9, dt)); o.st = mez(o.st, lim(st, -1, 1), amort(9, dt)); o.va = v; if (!o.on) { o.on = true; o.a.prende(true); } o.a.tic(dt, v, o.st, 0, re ? 3 : 0); }
    else { [o.x, o.z, o.g] = d.cp; o.va = 0; if (o.on !== false) { o.on = false; o.a.prende(false); } o.a.tic(dt, 0, 0); }
    o.v = this.w.zona === 'pueblo'; const g = o.a.g, y = o.v ? this.w.piso(o.x, o.z) + .02 : 0; g.position.set(o.x, mez(g.position.y, y, .3), o.z); g.rotation.y = o.g; g.visible = g.position.distanceTo(this.w.cam.position) < 120; return va;
  }
  /** Lo que se puede hacer aquí con carros */
  cerca() {
    const Y = this.Y, d = (x, z) => Math.hypot(Y.x - x, Y.z - z); if (this.costa.lista) { if (d(...COSTA.agencia.p) < 3.2) return 'agencia'; if (d(...COSTA.curva.p) < 2.8) return 'curva'; } if (this.mio && d(this.mio.x, this.mio.z) < 3) return 'sube';
    if (!this.man) for (const [id, o] of this.de) if (o.va !== undefined && o.on && Math.abs(o.va) < 1.5 && d(o.x, o.z) < 3) return id; return null;
  }
  copiloto(id) { this.cop = id; this.entra(true); }
  tic(dt) {
    this.baja_(dt); const Y = this.Y; if (this.man) { this.man.tic(dt); Y.x = this.man.x; Y.z = this.man.z; Y.g = this.man.gi; } else if (this.cop) { const o = this.de.get(this.cop); if (o) { Y.x = o.x; Y.z = o.z; Y.g = o.g; this.cg = gira(this.cg ?? o.g, o.g, amort(4, dt)); } }
    if (this.w.zona === 'pueblo') this.costa.tic(dt, Y.x, Y.z); if ((this.tt = (this.tt || 0) + dt) > 1) { this.tt = 0; const J = Object.values(this.J()).filter(j => j.vu > 0 && !j.bot).sort((a, b) => a.vu - b.vu); this.costa.tiempos(J.map(j => [j.nom, j.vu])); }
  }
  get dentro() { return !!(this.man || this.cop); }
  cam() { if (this.man) return this.man.cam(); const o = this.de.get(this.cop); return camara(this.w, o.x, o.z, (this.cg ?? o.g) + (this.oy || 0), o.va || 0, o.a.c?.C.L || 2.2, o.a.c?.C.te || 1.4); }
  /** Al mover el ratón o el dedo la cámara mira alrededor */
  mira(dx) { if (this.man) this.man.oy = lim(this.man.oy - dx, -2.9, 2.9); else this.oy = (this.oy || 0) - dx; }
  hud() { return this.man ? this.man.hud() : `<div class="vel"><b>${Math.round(Math.abs(this.de.get(this.cop)?.va || 0) * 4.6)}</b>km/h</div>`; }
  red(d) { if (this.man?.carrera) d.ra = this.man.red(); else if (this.man) d.ca = this.man.red(); else if (this.mio) d.cp = [+this.mio.x.toFixed(2), +this.mio.z.toFixed(2), +this.mio.g.toFixed(2)]; if (this.cop) d.co = this.cop; }
}
