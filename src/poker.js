// Una mano de Texas Hold'em sin límite entre varias personas. Sólo reglas: no sabe de pantallas, relojes ni red.
// h: { ord: ids desde la izquierda del botón, P: { id: { c, ap: lo puesto en esta ronda, tot, f: se retiró, ai: puso todo, ya: ya habló } }, st: fichas de cada quien, sub: apuesta a igualar, inc: última subida completa, et, com, cg }
export const RONDAS = ['pre', 'flop', 'turn', 'river'], UNI = 5;
const pon = (h, id, v) => { const p = h.P[id], x = Math.min(v, h.st[id]); h.st[id] -= x; p.ap += x; p.tot += x; if (!h.st[id]) p.ai = 1; return x; };
/** ord: quienes juegan, del primero a la izquierda del botón hasta el botón. saca(): una carta del mazo */
export function inicia({ ord, st, cg, saca }) {
  const h = { ord, st, cg, et: 'pre', com: [], sub: cg, inc: cg, P: {}, tu: null, ult: {} }; for (const id of ord) h.P[id] = { c: [], ap: 0, tot: 0 };
  const dos = ord.length === 2, ch = dos ? ord[1] : ord[0], gr = dos ? ord[0] : ord[1]; pon(h, ch, cg / 2); pon(h, gr, cg); h.ult[ch] = 'Ciega chica'; h.ult[gr] = 'Ciega grande'; for (let v = 0; v < 2; v++) for (const id of ord) h.P[id].c.push(saca()); h.tu = sigue(h, gr); return h;
}
export const vivos = h => h.ord.filter(id => !h.P[id].f);
const puede = (h, id) => { const p = h.P[id]; return !p.f && !p.ai; };
/** ¿Le falta hablar? Quien ya habló sólo vuelve si debe fichas */
const falta = (h, id) => { const p = h.P[id]; if (!puede(h, id)) return false; if (p.ap < h.sub) return true; return !p.ya && h.ord.some(q => q !== id && puede(h, q)); };
/** El siguiente que habla después de `de`. Nulo si la ronda terminó */
export function sigue(h, de) { if (vivos(h).length < 2) return null; const n = h.ord.length, i = de === null ? n - 1 : h.ord.indexOf(de); for (let k = 1; k <= n; k++) { const id = h.ord[(i + k) % n]; if (falta(h, id)) return id; } return null; }
/** Lo que puede hacer quien tiene el turno. min y max: hasta cuánto puede subir, contando lo que ya puso */
export function opciones(h, id) {
  if (h.tu !== id) return null; const p = h.P[id], de = Math.max(0, h.sub - p.ap), st = h.st[id], o = { pasa: !de, paga: Math.min(de, st), tope: p.ap + st }; // quien ya habló y sólo le faltó completar un all-in corto no puede volver a subir
  if (!p.ya && st > de && h.ord.some(q => q !== id && puede(h, q))) { o.min = Math.min(o.tope, h.sub + h.inc); o.max = o.tope; } return o;
}
/** x: 'fuera', 'pasa', 'paga' o 'sube' (v: total de la ronda). Regresa falso si no se vale */
export function actua(h, id, x, v) {
  const o = opciones(h, id), p = h.P[id]; if (!o) return false;
  if (x === 'fuera') { p.f = 1; h.ult[id] = 'Se retira'; }
  else if (x === 'pasa') { if (!o.pasa) return false; h.ult[id] = 'Pasa'; }
  else if (x === 'paga') { if (o.pasa) return false; pon(h, id, o.paga); h.ult[id] = p.ai ? 'Va con todo' : 'Paga'; }
  else if (x === 'sube') { if (o.min === undefined || !Number.isFinite(v)) return false; v = v >= o.max ? o.max : Math.max(o.min, Math.floor(v / UNI) * UNI); const antes = h.sub; pon(h, id, v - p.ap); const d = v - antes; h.sub = v; if (d >= h.inc) { h.inc = d; for (const q of h.ord) if (q !== id) h.P[q].ya = 0; } h.ult[id] = p.ai ? 'Va con todo' : antes ? 'Sube' : 'Apuesta'; }
  else return false; p.ya = 1; h.tu = sigue(h, id); return true;
}
/** Alguien se levanta. Si ya fue con todo, o si ya sólo queda él, su mano sigue y cobra lo que gane */
export function abandona(h, id) { const p = h.P[id]; if (!p || p.f || p.ai || vivos(h).length < 2) return; if (h.tu === id) actua(h, id, 'fuera'); else { p.f = 1; h.ult[id] = 'Se retira'; if (vivos(h).length < 2) h.tu = null; else if (h.tu && !falta(h, h.tu)) h.tu = sigue(h, h.tu); } }
/** Regresa a quien apostó de más lo que nadie le igualó */
export function devuelve(h) { const l = h.ord.map(id => h.P[id].tot).sort((a, b) => b - a), d = l[0] - (l[1] || 0); if (d <= 0) return null; const id = h.ord.find(q => h.P[q].tot === l[0]), p = h.P[id]; p.tot -= d; p.ap = Math.max(0, p.ap - d); h.st[id] += d; p.ai = 0; return { id, v: d }; }
/** Junta las apuestas y abre la siguiente ronda. Falso si ya se jugó el river */
export function ronda(h, saca) { const i = RONDAS.indexOf(h.et); if (i === 3) return false; h.et = RONDAS[i + 1]; for (let k = 0; k < (i ? 1 : 3); k++) h.com.push(saca()); for (const id of h.ord) { h.P[id].ap = 0; h.P[id].ya = 0; if (!h.P[id].f && !h.P[id].ai) delete h.ult[id]; } h.sub = 0; h.inc = h.cg; h.tu = sigue(h, null); return true; }
export const bote = h => h.ord.reduce((s, id) => s + h.P[id].tot, 0);
/** Bote principal y laterales: { v, q: quienes lo pelean } */
export function botes(h) { const L = [...new Set(vivos(h).map(id => h.P[id].tot))].sort((a, b) => a - b), r = []; let ant = 0; for (const n of L) { let v = 0; for (const id of h.ord) v += Math.max(0, Math.min(h.P[id].tot, n) - ant); const q = vivos(h).filter(id => h.P[id].tot >= n); ant = n; if (v) r.push({ v, q }); } const so = h.ord.reduce((s, id) => s + Math.max(0, h.P[id].tot - ant), 0); if (so) r.length ? r.at(-1).v += so : r.push({ v: so, q: vivos(h) }); return r; }
/** Reparte los botes. fuerza(id): valor de su mejor mano. Regresa { id: ganado } y lo suma a sus fichas */
export function reparte(h, fuerza) { const g = {}; for (const b of botes(h)) { let q = b.q; if (q.length > 1) { const F = q.map(fuerza), m = Math.max(...F); q = q.filter((_, i) => F[i] === m); } const c = Math.floor(b.v / q.length / UNI) * UNI; let so = b.v - c * q.length; for (const id of q) { const x = Math.min(so, UNI); so -= x; g[id] = (g[id] || 0) + c + x; } } for (const id in g) h.st[id] += g[id]; return g; }
