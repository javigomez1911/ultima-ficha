// Los eventos de quince minutos en pantalla: la marquesina que los anuncia y la cuenta regresiva junto a tu dinero.
import { evento, sigue, reloj, quedaC, dibE, mins, nomE, diceE, DURA } from './evento.js'; import { Tarjetas, vuela } from './anima.js'; const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, n = x => Math.floor(x).toLocaleString('es-MX');
/** o: { ahora(), yo(), libre(): sin ventanas encima, mesa(): sentado en una mesa, trab(): en un turno, aviso, son } */
export class Eventos {
  constructor(pill, anu, o) { Object.assign(this, o); this.p = pill; this.a = anu; this.i = undefined; this.pe = null; this.u = null; this.tx = el('span'); this.td = el('span', 'tars'); this.x2 = el('b'); this.no = el('b', 'nov'); this.td.setAttribute('aria-hidden', 'true'); pill.replaceChildren(this.tx, this.no, this.td); this.ta = new Tarjetas(this.td); this.q = null; }
  /** Se llama varias veces por segundo */
  tic() {
    const t = this.ahora(), e = evento(t), i = e ? e.i : null;
    if (i !== this.i) { const a = this.u; this.i = i; if (e) { this.u = e; this.pe = e; this.tx.innerHTML = dibE(e.k); this.tx.append(el('em', '', e.k === 'casino' ? 'Casino ' : 'Turnos '), this.x2); this.x2.textContent = 'x' + e.x; } else if (a) { this.fin = a; this.u = null; this.pe = null; this.quita(); } }
    if (this.fin && this.libre() && !this.trab()) { this.aviso(`Terminó el evento ${nomE(this.fin)}. En ${mins(sigue(t).ini - t)} empieza otro`); this.fin = null; }
    if (this.pe && (this.mesa() || !this.trab()) && this.libre()) { const x = this.pe; this.pe = null; if (x.fin - t > 20000) this.anuncia(x, t); }
    const c = e ? 'evt ' + e.k + ' v' + e.x + (e.fin - t < 60000 ? ' ya' : '') : ''; if (this.k !== c) { this.k = c; this.p.className = c; } if (this.p.hidden !== !e) this.p.hidden = !e; if (!e) return;
    const r = reloj(e.fin - t); if (r !== this.r) { this.r = r; this.ta.pon(r); this.no.textContent = ', quedan ' + r; }
    const q = e.k === 'casino' && quedaC(this.yo(), t) <= 0 ? 'al tope' : 'x' + e.x; if (this.x2.textContent !== q) this.x2.textContent = q;
  }
  /** El letrero grande sale una vez por evento en cada aparato. Sentado en una mesa no tapa nada: sólo brilla la cuenta junto al dinero */
  anuncia(e, t) {
    const N = nomE(e), q = e.fin - t, nu = DURA - q < 60000, ca = e.k === 'casino'; if (this.visto() === e.i) return; try { localStorage.setItem('uf-evento', e.i); } catch { /* sin guardar sale otra vez, nada más */ }
    if (this.mesa() || this.trab()) { this.son('campana', .6); this.brilla(); return this.aviso(`${N}: quedan ${mins(q)}`); }
    const x = diceE(e), m = el('div', 'mar'), f = el('div', 'mfo'), h = el('b'), d = el('em', ca ? 'rod' : 'sel');
    /* los focos, los rayos de atrás y las cadenas de donde cuelga */ for (const l of 'abcd') m.append(el('i', 'f' + l)); m.style.setProperty('--g', e.i % 4 < 2 ? 1 : -1);
    /* el título entra letra por letra; quien lo oye lo recibe entero */ h.append(el('span', 'nov', N)); let k = 0; for (const w of N.split(' ')) { const p = el('span', 'pal'); p.setAttribute('aria-hidden', 'true'); for (const c of w) { const u = el('u', '', c); u.style.setProperty('--i', k++); p.append(u); } h.append(p, ' '); }
    /* en el casino el número gira como carrete; en los turnos cae como sello */ if (ca) { const r = el('span'); for (const c of '7593768' + e.x) r.append(el('u', '', c)); const v = el('i', 'ven'); v.append(r); d.append('x', v); } else d.append('x2'); d.setAttribute('aria-hidden', 'true');
    f.append(h, el('span', 'mtx', x), el('small', '', nu ? `Empieza ahora y dura ${mins(DURA)}` : `Quedan ${mins(q)}`)); const es = el('div', 'mes'); for (let j = 0; j < 7; j++) { const s = el('i'); s.style.cssText = `--x:${[3, 96, 30, 72, 88, 50, 12][j]}%;--y:${[12, 20, 94, 4, 92, 98, 84][j]}%;--t:${(1.1 + j * .27).toFixed(2)}s;--z:${[1, .8, .6, .9, 1, .7, .8][j]}`; es.append(s); }
    m.append(d, f, es); this.a.replaceChildren(el('div', 'osc'), el('div', 'ray'), m); this.a.className = `${e.k} v${e.x}`; this.a.hidden = false; this.son('fanfarria', .8); this.m = m; clearTimeout(this.q);
    /* el momento en que el x2 cae en su lugar */ this.q = setTimeout(() => { this.golpe(d); this.q = setTimeout(() => this.vete(ca, e.x), 4300); }, quieto() ? 0 : ca ? 1480 : 1020);
  }
  visto() { try { return +localStorage.getItem('uf-evento') || null; } catch { return null; } }
  /** Chispas alrededor del número y el letrero acusa el golpe */
  golpe(d) {
    this.son('traba'); if (quieto()) return; this.m.classList.add('gol'); const r = d.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let i = 0; i < 16; i++) { const s = el('i', 'chi_'), a = i / 16 * 6.283, l = r.width * (.8 + (i * 7 % 5) * .17); s.style.cssText = `left:${x}px;top:${y}px`; document.body.append(s); const A = s.animate([{ transform: `rotate(${a}rad) translateX(${r.width * .3}px) scaleX(.3)`, opacity: 1 }, { transform: `rotate(${a}rad) translateX(${l}px) scaleX(1)`, opacity: 1, offset: .45 }, { transform: `rotate(${a}rad) translateX(${l * 1.35}px) scaleX(0)`, opacity: 0 }], { duration: 560 + i % 4 * 70, easing: 'cubic-bezier(.1,.8,.3,1)' }); A.onfinish = A.oncancel = () => s.remove(); }
  }
  /** Se encoge y vuela a la cuenta regresiva: así se sabe dónde quedó */
  vete(ca, x) {
    const m = this.m, a = m?.getBoundingClientRect(), b = this.p.getBoundingClientRect(); if (!a?.width || !b.width || quieto() || document.hidden) return this.quita(); this.a.classList.add('va');
    vuela(this.p, { de: [a.left + a.width * .5, a.top + a.height * .5], n: 4 + x * 2, ficha: ca, toca: () => this.son('ficha', .35) }); const A = m.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.04)', opacity: 1, offset: .18 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${(b.width / a.width).toFixed(3)})`, opacity: .15 }], { duration: 560, easing: 'cubic-bezier(.6,0,.75,.5)', fill: 'forwards' }); A.onfinish = A.oncancel = () => { if (this.m === m) { this.quita(); this.brilla(); } };
  }
  brilla() { this.p.classList.remove('bri'); void this.p.offsetWidth; this.p.classList.add('bri'); setTimeout(() => this.p.classList.remove('bri'), 1500); }
  quita() { clearTimeout(this.q); this.m = null; this.a.hidden = true; this.a.replaceChildren(); }
}
/** Lo ganado en la mesa durante el evento: primero lo que pagó la mesa, cae el x2 y el número sube. r: la tira del resultado; d: ganancia; x: lo que agregó el evento; v: por cuánto */
export function gananciaX2(r, d, x, v, son) {
  const b = el('b', 'rxn', `Ganaste ${n(d + x)}`), s = el('i', 'x2s', x === d * (v - 1) ? 'x' + v : `+${n(x)}`), f = el('span', 'rx2'); f.append(b, s); r.prepend(f); if (quieto()) return; b.textContent = `Ganaste ${n(d)}`; b.style.minWidth = b.offsetWidth + 'px'; const t0 = performance.now(); let ya = false;
  const c = t => { if (!b.isConnected) return; const u = Math.min(1, Math.max(0, (t - t0 - 620) / 480)); if (!ya && t - t0 > 520) { ya = true; son('traba', .7); } if (u > 0) b.textContent = `Ganaste ${n(d + x * (1 - (1 - u) ** 3))}`; if (u < 1) requestAnimationFrame(c); else b.textContent = `Ganaste ${n(d + x)}`; }; requestAnimationFrame(c);
}
