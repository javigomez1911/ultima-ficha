// Los eventos de quince minutos en pantalla: la tarjeta que los anuncia y la cuenta regresiva junto a tu dinero.
import { evento, sigue, reloj, dibE, mins, nomE, diceE, DURA } from './evento.js'; const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, n = x => Math.floor(x).toLocaleString('es-MX');
/** o: { ahora(), yo(), libre(): sin ventanas encima, mesa(): sentado en una mesa, trab(): en un turno, aviso, son } */
export class Eventos {
  constructor(pill, anu, o) { Object.assign(this, o); this.p = pill; this.a = anu; this.i = undefined; this.pe = null; this.u = null; this.tx = el('span'); this.td = el('time'); this.x2 = el('b'); this.no = el('b', 'nov'); this.ba = el('i', 'bar'); this.td.setAttribute('aria-hidden', 'true'); pill.replaceChildren(this.tx, this.no, this.td, this.ba); this.q = null; }
  /** Se llama varias veces por segundo */
  tic() {
    const t = this.ahora(), e = evento(t), i = e ? e.i : null;
    if (i !== this.i) { const a = this.u; this.i = i; if (e) { this.u = e; this.pe = e; this.tx.innerHTML = dibE(e.k); this.tx.append(el('em', '', e.k === 'casino' ? 'Casino ' : 'Turnos '), this.x2); this.x2.textContent = 'x' + e.x; } else if (a) { this.fin = a; this.u = null; this.pe = null; this.quita(); } }
    if (this.fin && this.libre() && !this.trab()) { this.aviso(`Terminó el evento ${nomE(this.fin)}. En ${mins(sigue(t).ini - t)} empieza otro`); this.fin = null; }
    if (this.pe && (this.mesa() || !this.trab()) && this.libre()) { const x = this.pe; this.pe = null; if (x.fin - t > 20000) this.anuncia(x, t); }
    const c = e ? 'evt ' + e.k + ' v' + e.x + (e.fin - t < 60000 ? ' ya' : '') : ''; if (this.k !== c) { this.k = c; this.p.className = c; } if (this.p.hidden !== !e) this.p.hidden = !e; if (!e) return;
    const r = reloj(e.fin - t); if (r !== this.r) { this.r = r; this.td.textContent = r; this.ba.style.transform = `scaleX(${((e.fin - t) / DURA).toFixed(4)})`; this.no.textContent = ', quedan ' + r; }
    const q = 'x' + e.x; if (this.x2.textContent !== q) this.x2.textContent = q;
  }
  /** El letrero grande sale una vez por evento en cada aparato. Sentado en una mesa no tapa nada: sólo brilla la cuenta junto al dinero */
  anuncia(e, t) {
    const N = nomE(e), q = e.fin - t, nu = DURA - q < 60000, ca = e.k === 'casino'; if (this.visto() === e.i) return; try { localStorage.setItem('uf-evento', e.i); } catch { /* sin guardar sale otra vez, nada más */ }
    if (this.mesa() || this.trab()) { this.son('campana', .6); this.brilla(); return this.aviso(`${N}: quedan ${mins(q)}`); }
    const m = el('div', 'evc'), f = el('div', 'evf'), h = el('b', '', N), d = el('em'), fo = el('img'), ba = el('i'), pi = el('small', '', nu ? `Empieza ahora y dura ${mins(DURA)}` : `Quedan ${mins(q)}`); fo.src = ca ? 'locales/casino.webp' : 'locales/tacos.webp'; fo.alt = ''; d.setAttribute('aria-hidden', 'true'); ba.style.setProperty('--q', Math.max(.02, q / DURA).toFixed(3));
    /* en el casino el número gira antes de quedarse: puede ser x2, x3 o x5 */ d.append('x'); if (ca) { const v = el('i'), r = el('span'); for (const c of '23532' + e.x) r.append(el('u', '', c)); v.append(r); d.append(v); } else d.append('2');
    f.append(h, el('span', '', diceE(e)), ba, pi); m.append(fo, f, d); this.a.replaceChildren(m); this.a.className = `${e.k} v${e.x}`; this.a.hidden = false; this.son('fanfarria', .8); this.m = m; clearTimeout(this.q);
    this.q = setTimeout(() => { this.son('traba', .8); this.q = setTimeout(() => this.vete(), 4600); }, quieto() ? 0 : ca ? 1250 : 620);
  }
  visto() { try { return +localStorage.getItem('uf-evento') || null; } catch { return null; } }
  /** Se encoge y vuela a la cuenta regresiva: así se sabe dónde quedó */
  vete() {
    const m = this.m, a = m?.getBoundingClientRect(), b = this.p.getBoundingClientRect(); if (!a?.width || !b.width || quieto() || document.hidden) return this.quita(); this.a.classList.add('va');
    const A = m.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${(b.width / a.width).toFixed(3)})`, opacity: .15 }], { duration: 560, easing: 'cubic-bezier(.6,0,.75,.5)', fill: 'forwards' }); A.onfinish = A.oncancel = () => { if (this.m === m) { this.quita(); this.brilla(); } };
  }
  brilla() { this.p.classList.remove('bri'); void this.p.offsetWidth; this.p.classList.add('bri'); setTimeout(() => this.p.classList.remove('bri'), 1500); }
  quita() { clearTimeout(this.q); this.m = null; this.a.hidden = true; this.a.replaceChildren(); }
}
/** Lo ganado en la mesa durante el evento: primero lo que pagó la mesa, cae el x2 y el número sube. r: la tira del resultado; d: ganancia; x: lo que agregó el evento; v: por cuánto */
export function gananciaX2(r, d, x, v, son) {
  const b = el('b', 'rxn', `Ganaste ${n(d + x)}`), s = el('i', 'x2s', 'x' + v), f = el('span', 'rx2'); f.append(b, s); r.prepend(f); if (quieto()) return; b.textContent = `Ganaste ${n(d)}`; b.style.minWidth = b.offsetWidth + 'px'; const t0 = performance.now(); let ya = false;
  const c = t => { if (!b.isConnected) return; const u = Math.min(1, Math.max(0, (t - t0 - 620) / 480)); if (!ya && t - t0 > 520) { ya = true; son('traba', .7); } if (u > 0) b.textContent = `Ganaste ${n(d + x * (1 - (1 - u) ** 3))}`; if (u < 1) requestAnimationFrame(c); else b.textContent = `Ganaste ${n(d + x)}`; }; requestAnimationFrame(c);
}
