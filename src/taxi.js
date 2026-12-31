// Sitio Mirador: el taxi se maneja con la misma física de los carros, hay tráfico y cada pasajero pide otra cosa.
import { T, V, PI, lim, mez, amort, gira } from './mundo.js'; import { PUEBLO, PUERTAS } from './planos.js'; import { Persona } from './gente.js'; import { AUTOS } from './garaje.js'; import { Manejo, Auto } from './manejo.js'; import { R, Rumbo, barra, flecha, marca, quien, ROPA, Turno } from './piezas.js'; import { letreroTaxi } from './trabajos.js';
const LUG = [['Taquería', 9.5, 4.0], ['Autolavado', 25, -4.0], ['Paquetería', -10, 4.0], ['Casino Mirador', -5.5, -4.0]];
/** La vuelta de los otros carros: calle, avenida y regreso, cada quien por su carril. Un punto cada medio metro: x, z, giro */
export const VIA = (() => {
  const l = [], rec = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .5); for (let i = 0; i < n; i++) l.push([mez(x0, x1, i / n), mez(z0, z1, i / n)]); }, arco = (cx, cz, r, a0, a1) => { const n = Math.max(6, Math.round(Math.abs(a1 - a0) * r / .5)); for (let i = 0; i < n; i++) { const a = mez(a0, a1, i / n); l.push([cx + Math.sin(a) * r, cz + Math.cos(a) * r]); } };
  rec(-52, 2.5, -6.4, 2.5); arco(-6.4, 6.5, 4, PI, PI / 2); rec(-2.4, 6.5, -2.4, 49); arco(0, 49, 2.4, -PI / 2, PI / 2); rec(2.4, 49, 2.4, 6.5); arco(6.4, 6.5, 4, -PI / 2, -PI); rec(6.4, 2.5, 52, 2.5); arco(52, 0, 2.5, 0, PI); rec(52, -2.5, -52, -2.5); arco(-52, 0, 2.5, PI, 2 * PI);
  return l.map(([x, z], i) => { const q = l[(i + 1) % l.length]; return [x, z, Math.atan2(q[0] - x, q[1] - z)]; });
})();
const NV = VIA.length, via = s => { const q = ((s * 2) % NV + NV) % NV, i = Math.floor(q), f = q - i, a = VIA[i], b = VIA[(i + 1) % NV]; return [mez(a[0], b[0], f), mez(a[1], b[1], f), a[2] + Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2])) * f]; }, LV = NV / 2;
/** El camino por la calle, no en línea recta. Entre la calle Mirador y la avenida se pasa por la esquina */
export function camino(a, b) { const av = p => p.z > 6.5, e = { x: 0, z: 0 }; return av(a) === av(b) || Math.hypot(a.x, a.z) < 5.5 || Math.hypot(b.x, b.z) < 7 ? [a, b] : [a, e, b]; }
/** Hacia dónde queda un punto para quien mira a gi: 0 adelante, + a la derecha, − a la izquierda */
export const lado = (a, b, gi) => { const g = Math.atan2(b.x - a.x, b.z - a.z), d = gi - g; return Math.atan2(Math.sin(d), Math.cos(d)); };
/** La indicación, como la diría un copiloto */
export function indica(P, gi) {
  const d = lado(P[0], P[1], gi), a = Math.abs(d), der = d > 0 ? 'derecha' : 'izquierda'; if (a > 2.2) return 'Da la vuelta'; if (a > .7) return `A la ${der}`; if (P.length < 3) return 'Sigue derecho';
  return `En la esquina, a la ${lado(P[1], P[2], Math.atan2(P[1].x - P[0].x, P[1].z - P[0].z)) > 0 ? 'derecha' : 'izquierda'}`;
}
const largoC = P => P.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - P[i].x, p.z - P[i].z), 0), u1 = V(), u2 = V(), u3 = V(), u4 = V(), M4 = new T.Matrix4();
/** Dónde queda en la vuelta el punto más cercano */
const enVia = (x, z) => { let m = 1e9, k = 0; VIA.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < m) { m = d; k = i; } }); return k / 2; };
/** Un carro del tráfico: guarda su distancia, frena, rodea al que está parado y toca el claxon si lo tapan */
class Otro {
  constructor(w, k, n, s) { this.a = new Auto(w, k, n, k + n); this.a.prende(true); this.s = s; this.v = 5; this.u = 0; this.vm = 6.4 + R() * 1.2; this.pos(); this.tq = 0; }
  pos() { const [x, z, g] = via(this.s); this.x = x + Math.cos(g) * this.u; this.z = z - Math.sin(g) * this.u; this.g = g; }
  tic(dt, w, otros, yo, meta, bocina) {
    const s = Math.sin(this.g), c = Math.cos(this.g); let vm = meta || this.vm, roz = false; for (const o of otros) if (o !== this) { const d = ((o.s - this.s) % LV + LV) % LV; if (d < 11) vm = Math.min(vm, Math.max(0, (d - 5.6) * 1.6)); }
    { const dx = yo.x - this.x, dz = yo.z - this.z, f = dx * s + dz * c, l = dx * c - dz * s; if (f > 0 && f < 12 && Math.abs(l) < 2.0) { roz = true; if (Math.abs(yo.v) > 2 || Math.abs(this.u) < 1.2) vm = Math.min(vm, Math.max(0, (f - 5) * 1.5)); if (vm < .5 && (this.tq += dt) > 2.6) { this.tq = -4; bocina(this); } } else this.tq = Math.max(0, this.tq - dt); this.ro = roz && Math.abs(yo.v) < 2 ? 2.2 : f > -5 && f < 12 && this.u > .3 && Math.abs(yo.v) < 2 ? 2.2 : 0; }
    this.v += lim(vm - this.v, -14 * dt, 4.5 * dt); if (this.ro && this.v < 2) this.v = Math.min(3, this.v + 5 * dt); this.u = mez(this.u, this.ro, amort(1.6, dt)); this.s = (this.s + this.v * dt) % LV; const g0 = this.g; this.pos(); const m = this.a.g; m.position.set(this.x, mez(m.position.y, w.piso(this.x, this.z) + .02, .3), this.z); m.rotation.y = this.g; this.a.frena(vm < this.v - .6); this.a.tic(dt, this.v, lim(Math.atan2(Math.sin(g0 - this.g), Math.cos(g0 - this.g)) / Math.max(dt, .004) * .5, -1, 1));
  }
}
/** Los pasajeros. d: lo que dicen al subir; m: el medidor */
export const TIPOS = {
  prisa: { t: 'Tiene prisa', d: ['¡Písele, que ya empezó el torneo!', '¡Voy tardísimo, no me falle!', '¡Mi cita es en un minuto!'], m: 'Tiempo', f: '¡Llegamos a tiempo!' },
  suave: { t: 'Va mareado', d: ['Despacito, que acabo de comer', 'Suavecito en las curvas, por favor', 'Traigo un pastel en las piernas'], m: 'Calma', f: 'Ni lo sentí' },
  emocion: { t: 'Quiere emoción', d: ['¡Derrape tantito, ande!', '¡A ver qué trae este vocho!', '¡Como en las películas!'], m: 'Emoción', f: '¡Otra vuelta!' },
  parada: { t: 'Con parada', d: ['Primero paso por unos tacos', 'Recogemos algo y seguimos', 'Una paradita rápida y ya'], m: 'Tiempo', f: 'Qué paciencia, gracias' },
  sigue: { t: '¡Siga a ese carro!', d: ['¡Siga a ese carro!', '¡Que no se nos escape!'], m: 'Persecución', f: '¡Lo tenemos!' }
};
export class Taxi extends Turno {
  mando = 'auto';
  constructor(w, i, h, niv = 0) {
    super(); this.turno(h, niv, 150, 90); this.w = w; const [x, z] = PUEBLO.taxi.co; this.tr = []; this.gol = 0; this.n = 0; this.pa = 0; this.bol = []; this.ult = ''; this.rz = new Map();
    const m = this.m = new Manejo(w, 'vocho', 6, [x + i * 5, z, -PI / 2], { de: 'taxi' + i, son: (n, v) => { h.son(n, v); if (n === 'golpe') this.golpe(); }, nivel: h.nivel, aviso: () => { }, vuelta() { }, record: () => 0, gente: () => h.gente?.() || [], carros: () => [...this.tr.map(o => [o.x, o.z, o.g]), ...(h.carros?.() || [])] }); m.A = { ...AUTOS.vocho, vm: 16.5, ac: 7.4, ag: 5.8 }; m.a.g.add(this.let_ = letreroTaxi());
    this.fl = flecha(); this.f2 = flecha(); this.f2.scale.setScalar(.95); this.ma = marca(2.3); this.ru = new Rumbo(w.Z.pueblo.g); w.Z.pueblo.g.add(this.fl, this.f2, this.ma); this.pos = [...LUG.map(([n, a, b]) => ({ n, x: a, z: b })), ...PUERTAS.map(p => { const r = p.calle === 'Calle Mirador'; return { n: `${p.calle} ${p.num}`, x: r ? lim(p.p[0], -53.5, 53.5) : Math.sign(p.p[0]) * 2.4, z: r ? Math.sign(p.p[1]) * 3.9 : p.p[1] }; })].map(p => this.despeja(p)); this.pide();
    const s0 = enVia(this.x, this.z); [['sedan', 3], ['pickup', 8], ['familiar', 4], ['vocho', 5]].forEach(([k, n], q) => setTimeout(() => { if (!this.muerto) this.tr.push(new Otro(w, k, n, (s0 + 30 + q * LV / 4.3) % LV)); }, 500 + q * 900));
  }
  get x() { return this.m.x; } get z() { return this.m.z; } get v() { return this.m.v; } get gi() { return this.m.gi; }
  /** Si hay un coche estacionado en la parada, la parada se corre hacia el carril */
  despeja(p) { const av = Math.abs(p.x) < 3 && Math.abs(p.z) > 6, cabe = (x, z) => { for (let q = -3.4; q <= 3.4; q += .85) { const o = av ? { x, z: z + q } : { x: x + q, z }, a = o.x, b = o.z; this.w.choca(o, .95); if (Math.hypot(o.x - a, o.z - b) > .002) return false; } return true; }; for (const k of [1, .75, .55, .4, .25]) { const x = av ? p.x * k : p.x, z = av ? p.z : p.z * k; if (cabe(x, z)) return { ...p, x, z }; } return p; }
  lejos(a, d0, d1) { const l = this.pos.filter(p => { const d = Math.hypot(p.x - a.x, p.z - a.z); return p !== a && d > d0 && d < d1; }); return l[R() * l.length | 0] || this.pos.find(p => p !== a); }
  /** Pasajero nuevo. Los cinco modos salen en bolsa revuelta: nunca dos iguales seguidos */
  pide() {
    this.con = null; this.va = null; if (this.queda <= 4) { this.termina(); return; } this.n++; if (!this.bol.length) this.bol = Object.keys(TIPOS).sort(() => R() - .5); if (this.n === 1) this.bol.sort((a, b) => (b === 'prisa') - (a === 'prisa')); let k = this.bol.findIndex(t => t !== this.ult && !(t === 'sigue' && !this.tr.length)); this.k = this.bol.splice(Math.max(0, k), 1)[0]; this.ult = this.k; this.T = TIPOS[this.k];
    const a = this.de = this.lejos(this, 12, 40), s = Math.abs(a.x) < 3 && Math.abs(a.z) > 6, x = s ? Math.sign(a.x) * 4.6 : a.x, z = s ? a.z : Math.sign(a.z) * 6, q = this.q = new Persona(quien(), ROPA[R() * 5 | 0]); q.position.set(x, .13, z); q.rotation.y = Math.atan2(a.x - x, a.z - z); q.pon('saluda'); this.w.Z.pueblo.g.add(q); this.w.luzEn(x, 1.2, z, 'pueblo', q.amb); this.t0 = this.t; this.ide = this.tarda(this, a);
  }
  /** Segundos que toma llegar manejando tranquilo */
  tarda(a, b) { const d = Math.abs(a.x - b.x) + Math.abs(a.z - b.z); return d / 8.2 + 7; }
  sube_() {
    this.h.son('puerta'); this.q?.suelta(); this.q = null; this.con = true; const l = this.T.d; this.h.aviso(`“${l[R() * l.length | 0]}”`); this.t0 = this.t; this.me = this.k === 'emocion' ? .15 : this.k === 'sigue' ? .5 : 1; this.g0 = this.gol;
    if (this.k === 'sigue') { const o = this.va = this.tr.map(o => ({ o, d: ((o.s - enVia(this.x, this.z)) % LV + LV) % LV })).sort((a, b) => a.d - b.d)[0].o; const s = enVia(this.x, this.z), d = ((o.s - s) % LV + LV) % LV; if (d > 26 || d < 8) o.s = (s + 16) % LV; o.u = 0; this.a = null; this.p0 = 24; return; }
    this.a = this.lejos(this.de, 26, 74); this.par = this.k === 'parada' ? this.lejos(this.de, 14, 40) : null; if (this.par === this.a) this.a = this.lejos(this.par, 20, 74); this.ide = this.par ? this.tarda(this.de, this.par) + this.tarda(this.par, this.a) + 3 : this.tarda(this.de, this.a); this.p0 = Math.round(15 + Math.min(11, this.ide * .55) + (this.par ? 4 : 0));
  }
  golpe() { this.gol++; if (this.con && this.k !== 'emocion') this.me = Math.max(0, this.me - (this.k === 'suave' ? .28 : .1)); if (this.combo) { this.combo = 0; } this.di(this.con ? ['¡Cuidado!', '¡Mi café!', '¡Ay, mamá!'][R() * 3 | 0] : '¡Auch!', V(this.x, 2.4, this.z), 'no'); }
  /** La propina de este viaje, como va ahorita */
  get prop() { return this.con ? Math.max(5, Math.round(this.p0 * (this.k === 'emocion' ? .5 + this.me * .85 : .25 + this.me * .95))) : 0; }
  get meta() { return !this.con ? this.de : this.va ? this.va : this.par || this.a; }
  tecla(k, on) { this.m.tecla(k, on); } ejes(x, y) { this.m.ejes(x, y); } mueve() { return null; } baja() { } sube() { }
  hud() {
    const m = this.meta, P = camino(this, m), d = Math.round(largoC(P)), g = lado(P[0], P[1], this.gi), q = Math.abs(g) < .4 ? 0 : Math.round(g * 12 / PI) * 15; return `${this.tira()}<div class="nota chica viaje"><h3>${!this.con ? 'Recoge en' : this.va ? 'No lo pierdas' : this.par ? 'Primero a' : 'Lleva a'}</h3><b>${this.va ? 'El carro de la flecha' : m.n}</b><span class="rum"><svg viewBox="0 0 24 24" style="transform:rotate(${q}deg)" aria-hidden="true"><path d="M12 2 21 12.5h-5.2V22H8.2v-9.5H3z"/></svg>${d < 8 ? 'Párate aquí' : indica(P, this.gi)}</span>${this.con ? `<span class="medi"><em>${this.T.m}</em>${barra(this.me)}</span>` : ''}<small>${d} m${this.con ? `<strong>Propina $${this.deja(Math.round(this.prop * (this.me > (this.k === 'emocion' ? .3 : .35) ? this.mult : 1)))}</strong>` : `<strong>${this.T.t}</strong>`}</small></div><div class="vel"><b>${Math.round(Math.abs(this.v) * 4.6)}</b>km/h</div>`;
  }
  pr() { return lim(this.t / this.dur); } yo() { return { x: this.x, z: this.z, g: this.gi }; } cam() { return this.m.cam(); }
  tic(dt) {
    const M = this.m; this.corre(dt, this.con && this.t < this.dur + 28); if (this.fin_) { M.suelta(); M.v *= Math.exp(-3 * dt); } M.tic(dt); M.x = Math.min(M.x, 57.5);
    for (const o of this.tr) o.tic(dt, this.w, this.tr, { x: M.x, z: M.z, v: o === this.va ? 99 : M.v }, this.va ? (o === this.va ? 9.6 : 11.5) : 0, c => { if (Math.hypot(c.x - M.x, c.z - M.z) < 14) this.h.son('claxon', .5); }); this.roza(dt); if (this.fin_) return;
    const m = this.meta, dx = m.x - M.x, dz = m.z - M.z, d = Math.hypot(dx, dz), ab = Math.abs(M.v); this.ma.visible = !this.va; if (!this.va) this.ma.position.set(m.x, 0, m.z); this.ma.children[0].scale.setScalar(1 + Math.sin(this.t * 4) * .04);
    this.apunta(m, d);
    if (this.q) { this.q.tic(dt); if (this.q.acabo) this.q.pon('saluda'); } if (this.con) this.humor(dt, d, ab); if (!this.con && this.t - this.t0 > 75) { this.q?.suelta(); this.q = null; this.pide(); return; } // si alguien se quedó atorado, llega otro pasajero
    if (this.va || d > 2.9 || ab > 1.3) { this.pa = 0; return; } if ((this.pa += dt) < .55) return; this.pa = 0; if (!this.con) this.sube_(); else if (this.par) { this.par = null; this.h.son('puerta'); this.h.aviso('“¡Listo, vámonos! Le traje algo”'); this.gana(4, V(M.x, 2.3, M.z), 'Taco de cortesía'); } else this.llega();
  }
  /** La flecha del techo se inclina hacia la cámara: adelante apunta arriba, a los lados apunta a los lados y atrás apunta abajo */
  apunta(m, d) {
    const M = this.m, c = this.w.cam.position, P = camino(M, m), al = M.a.c?.C.te || 1.5, f = u1.set(M.x - c.x, 0, M.z - c.z); if (f.lengthSq() < .01) f.set(Math.sin(M.gi), 0, Math.cos(M.gi)); f.normalize(); const r = u2.set(-f.z, 0, f.x), q = P[1], gx = q.x - M.x, gz = q.z - M.z, l = Math.hypot(gx, gz) || 1, ad = (gx * f.x + gz * f.z) / l, de = (gx * r.x + gz * r.z) / l, k = 1.05, o = Math.sin(this.t * 5) * .07;
    const p = u3.copy(f).multiplyScalar(Math.cos(k) * ad).addScaledVector(r, de); p.y = Math.sin(k) * ad; p.normalize(); const n = u4.copy(f).multiplyScalar(-Math.sin(k)); n.y = Math.cos(k); this.fl.visible = d > 6; this.fl.position.set(M.x, al + 1.28, M.z).addScaledVector(p, o); this.fl.quaternion.setFromRotationMatrix(M4.makeBasis(u2.crossVectors(p, n), p, n)); this.fl.scale.setScalar(1.02);
    this.f2.visible = !!this.va; if (this.va) { this.f2.position.set(m.x, 3.1 + Math.sin(this.t * 5) * .14, m.z); this.f2.rotation.set(0, Math.atan2(c.x - m.x, c.z - m.z), PI, 'YXZ'); }
    this.ru.m.visible = !this.va && d > 9; if (this.ru.m.visible) this.ru.pon(P, this.t * 1.6);
  }
  humor(dt, d, ab) {
    const M = this.m; if (this.k === 'prisa' || this.k === 'parada') { const u = this.t - this.t0 - this.ide * 1.05; if (u > 0) this.me = Math.max(0, this.me - dt / (this.ide * .9)); }
    else if (this.k === 'suave') { const f = Math.max(0, Math.abs(M.l) - 1.7) * .22 + Math.max(0, ab - 13.5) * .05 + (Math.abs(M.ac) > 15 && ab > 3 ? .3 : 0); this.me = lim(this.me + (f ? -f : .035) * dt); if (f > .1 && this.t - (this.tm || -9) > 5) { this.tm = this.t; this.di('Más suavecito…', V(this.x, 2.4, this.z)); } }
    else if (this.k === 'emocion') this.me = lim(this.me + ((M.re ? .34 : 0) + (ab > 13 ? .07 : 0) - .008) * dt);
    else if (this.va) { this.me = lim(this.me + (d < 19 ? .062 : d < 27 ? 0 : -.075) * dt); if (this.me >= 1) this.llega(); else if (this.me <= 0) { this.h.aviso('“Se nos fue… aquí me bajo”'); this.falla(V(this.x, 2.4, this.z), 'Se escapó'); this.suma(5); this.pide(); } }
  }
  llega() { const p = V(this.x, 2.4, this.z), u = this.me; this.h.son('campana'); this.hizo('viaje'); if (u > .7) this.hizo('feliz'); if (this.k === 'emocion' ? u > .3 : u > .35) this.gana(this.prop, p, u > .8 ? this.T.f : 'Gracias'); else { this.combo = 0; this.premia('Bueno, llegamos', this.prop, p, ''); } this.pide(); }
  /** Pasar rozando a otro carro, rápido y sin tocarlo, da propina */
  roza() { const M = this.m; for (const o of this.tr) { const dx = o.x - M.x, dz = o.z - M.z, f = dx * Math.sin(M.gi) + dz * Math.cos(M.gi), l = Math.abs(dx * Math.cos(M.gi) - dz * Math.sin(M.gi)), r = this.rz.get(o); if (Math.abs(f) < 2.2 && l < 2.75 && Math.abs(M.v) > 8.5) { if (!r) this.rz.set(o, { g: this.gol, t: this.t }); } else if (r) { this.rz.delete(o); if (this.gol === r.g && this.t - (this.tz || -9) > 1.4) { this.tz = this.t; if (this.con && this.k === 'emocion') this.me = lim(this.me + .2); if (this.con && this.k === 'suave') continue; this.hizo('roce'); this.gana(3, V(M.x, 2.3, M.z), '¡Rozando!'); } } } }
  quita() { this.muerto = true; this.m.quita(); for (const o of this.tr) o.a.quita(); this.tr = []; this.q?.suelta(); this.ru.quita(); for (const o of [this.let_, this.fl, this.f2, this.ma]) { o.removeFromParent(); o.traverse(m => { m.geometry?.dispose(); for (const q of [m.material].flat()) { q?.map?.dispose(); q?.dispose(); } }); } }
}
