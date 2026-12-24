// Los clientes del casino: se sientan, apuestan y deciden con sentido común. Nunca hacen esperar a una persona.
import * as G from './reglas.js'; import { TIPOS } from './crazymath.js'; import { evaluateBestHand7Cards } from './holdem.js';
const NOM = ['Don Chuy', 'Lupita', 'El Güero', 'Doña Mary', 'Toño', 'Paty', 'Beto R.', 'Chayo', 'Licha', 'El Profe', 'Nacho', 'Karla', 'Memo', 'Silvia', 'Rubén'], PER = [16, 3, 12, 5, 17, 1, 13, 7, 0, 18, 9, 6, 15, 4, 19];
/** Cuántos caben en cada mesa. Siempre quedan sillas libres para la gente. */
export const CUPO = { r: 3, b: 2, c: 2, h: 2, r2: 1, b2: 1, c2: 1, h2: 1, z: 2 };
const elige = l => l[G.azar(l.length)], prob = p => G.azar(100) < p, ms = (a, b) => a + G.azar(b - a);
export const nuevos = () => { const o = {}; let i = 0; for (const m in CUPO) for (let k = 0; k < CUPO[m]; k++) { o['bot' + i] = { nom: NOM[i], per: PER[i], col: (i * 3 + 1) % 8, m, t: ms(200, 2500) }; i++; } return o; };
/** Se llama varias veces por segundo desde la partida */
export function mueve(P) {
  if (!P.bots) return; const t = P.t; for (const id in P.bots) {
    const b = P.bots[id]; if (t < b.t) continue; b.t = t + ms(500, 900); let j = P.J[id]; const zo = P.mesas[b.m].zo, hay = P.gentes().some(x => x.lugar === zo);
    if (!j) { j = P.J[id] = { id, bot: 1, nom: b.nom, per: b.per, col: b.col, fichas: 0, pesos: 0, lugar: zo, mesa: null, trab: null, aqui: true, racha: 0, exp: {}, max: 0 }; P.marca('J'); }
    const C = P.mesas[b.m], M = P.M[b.m]; if (j.fichas < C.min * 25) { j.fichas = C.min * (60 + G.azar(140)); P.marca('J'); } if (!hay) continue;
    if (!j.mesa) { const l = M.as.map((x, i) => x ? -1 : i).filter(i => i >= 0 && i !== Math.floor(M.as.length / 2)); if (l.length < 4 || (b.fuera && t < b.fuera)) continue; if (!P.accion(id, { a: 'sienta', m: b.m, i: elige(l) })) b.t = t + ms(1500, 4000); continue; }
    if (M.fase === 'espera' || M.fase === 'apuesta') { if (M.ap[id]) continue; const personas = M.as.filter(x => x && !P.J[x]?.bot), libres = M.as.filter(x => !x).length; if (personas.length && libres < 2) { P.para(id); b.fuera = t + 90000; continue; } if (personas.length && M.fase === 'espera' && b.m !== 'z') continue; if (!personas.length && !b.lista) { b.lista = 1; b.t = t + ms(1500, 5000); continue; } b.lista = 0; if (prob(3)) { P.para(id); b.fuera = t + ms(20000, 60000); continue; } apuesta(P, id, b.m, C, M); P.accion(id, { a: 'listo', m: b.m }); }
    else decide(P, id, b.m, M);
  }
}
function apuesta(P, id, m, C, M) {
  const k = m[0], u = C.min * elige([1, 1, 2, 2, 5]), pon = (z, v) => P.accion(id, { a: 'apuesta', m, z, v });
  if (k === 'r') { const n = 1 + G.azar(3); for (let i = 0; i < n; i++) pon(prob(45) ? elige(['rojo', 'negro', 'par', 'impar', 'bajo', 'alto', 'd1', 'd2', 'd3', 'c1', 'c2']) : elige(Object.keys(G.APR)), u); }
  if (k === 'b') { pon('a', u); if (prob(35)) pon('pp', C.lado.min); if (prob(30)) pon('t3', C.lado.min); }
  if (k === 'c') { pon(prob(55) ? 'b' : 'j', u); if (prob(15)) pon('e', C.min); if (prob(15)) pon(elige(['pj', 'pb', 's6']), C.min); }
  if (k === 'h') { pon('a', u); if (prob(45)) pon('t', C.min); }
  if (k === 'z') for (const z of G.barajas(1).slice(0, 2 + G.azar(3)).map(c => TIPOS[c % 8]).filter((z, i, l) => l.indexOf(z) === i)) pon(z, elige([5, 10, 25]));
}
function decide(P, id, m, M) {
  const k = m[0]; if (k === 'b') { const p = P.puedeBJ(id, m); if (p.sinseguro) return P.accion(id, { a: 'bj', x: 'sinseguro' }); if (p.pide) { const h = M.H[M.tu.q][M.tu.k], c = P.vals(h.c), s = G.sumaBJ(c), d = G.vbj(M.D[0][0]); let x = s.suave ? s.t <= 17 || (s.t === 18 && d >= 9) ? 'pide' : 'planta' : s.t <= 11 || (s.t <= 16 && d >= 7) || (s.t === 12 && d < 4) ? 'pide' : 'planta'; if (p.dobla && (s.t === 11 || (s.t === 10 && d < 10)) && !s.suave) x = 'dobla'; if (p.divide && (G.vbj(c[0]) === 11 || G.vbj(c[0]) === 8)) x = 'divide'; P.accion(id, { a: 'bj', x }); } }
  if (k === 'h' && P.tocaHe(id, m)) { const c = P.vals(M.C[id]), v = c.map(G.valor).sort((a, b) => b - a), com = P.vals(M.com), par = v[0] === v[1]; let x = 'pasa'; if (M.et === 'pre') x = (par && v[0] > 0) || v[0] === 12 || (v[0] === 11 && v[1] >= 3) || (v[0] === 10 && v[1] >= 6) ? 'x4' : 'pasa'; else if (M.et === 'flop') x = G.jugada(G.evalua([...c, ...com])) > G.jugada5(com) ? 'x2' : 'pasa'; else { const mia = evaluateBestHand7Cards([...c, ...com]); x = mia.handRank > G.jugada5(com) || v[0] >= 10 ? 'x1' : 'fuera'; } P.accion(id, { a: 'he', x }); }
  if (k === 'z' && M.fase === 'bono' && M.b?.et === 'elige' && M.b.el[id] === undefined) P.accion(id, { a: 'cz', x: M.b.t === 'ch' ? G.azar(108) : elige(['v', 'a', 'm']) });
}
