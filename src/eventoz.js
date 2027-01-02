// Los eventos de quince minutos en pantalla: la tarjeta que los anuncia y la cuenta regresiva junto a tu dinero.
import { evento, sigue, reloj, dibE, mins, nomE, diceE, DURA, EV, CUAL, CUANTO } from './evento.js'; import { Ruleta, TONO } from './ruletaz.js'; import { PREMIO } from './torneo.js'; const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, n = x => Math.floor(x).toLocaleString('es-MX');
/** Lo que va en la cuenta: nombre corto y cuánto */
const COR = { casino: 'Casino ', turnos: 'Turnos ', ropa: 'La Percha ', torneo: 'Torneo ' }, cuanto = e => e.k === 'ropa' ? `−${e.d} %` : 'x' + e.x, FOTO = { casino: 'casino', torneo: 'casino', ropa: 'ropa', turnos: 'tacos' };
/** torneo: { cuenta(), abierto(), entra(), abre() }, lo de ./torneoz.js. o: { ahora(), yo(), libre(): sin ventanas encima, mesa(): sentado en una mesa, trab(): en un turno, aviso, son } */
export class Eventos {
  constructor(pill, anu, o) { Object.assign(this, o); this.p = pill; this.a = anu; this.i = undefined; this.pe = null; this.u = null; this.tx = el('span'); this.td = el('time'); this.x2 = el('b'); this.no = el('b', 'nov'); this.ba = el('i', 'bar'); this.td.setAttribute('aria-hidden', 'true'); pill.replaceChildren(this.tx, this.no, this.td, this.ba); this.q = null; }
  /** Se llama varias veces por segundo */
  tic() {
    const t = this.ahora(), e = evento(t), i = e ? e.i : null;
    if (i !== this.i) { const a = this.u; this.i = i; if (e) { this.u = e; this.pe = e; this.tx.innerHTML = dibE(e.k); this.tx.append(el('em', '', COR[e.k]), this.x2); this.x2.textContent = e.k === 'torneo' ? '' : cuanto(e); } else if (a) { this.fin = a; this.u = null; this.pe = null; this.quita(); } }
    if (this.fin?.k === 'torneo') this.fin = null; /* ese termina con su podio */ if (this.fin && this.libre() && !this.trab()) { this.aviso(`Terminó el evento ${nomE(this.fin)}. En ${mins(sigue(t).ini - t)} vuelve a girar la ruleta`); this.fin = null; }
    if (this.pe && (this.mesa() || !this.trab()) && this.libre()) { const x = this.pe; this.pe = null; if (x.fin - t > 20000 && (x.k !== 'torneo' || DURA - x.fin + t < 30000 || this.torneo.abierto())) this.anuncia(x, t); else if (x.k === 'torneo' && !this.torneo.cuenta()) this.pe = x; /* quien reparte todavía no lo abre */ }
    const T = e?.k === 'torneo' ? this.torneo.cuenta() : null, no = !e || this.gi || e.k === 'torneo' && !T, c = no ? '' : 'evt ' + e.k + ' v' + e.x + (T ? T.ll ? ' lla' : T.r < 60000 ? ' ya' : '' : e.fin - t < 60000 ? ' ya' : ''); if (this.k !== c) { this.k = c; this.p.className = c; } if (this.p.hidden !== no) this.p.hidden = no; if (no) return;
    const q_ = T ? T.r : e.fin - t, r = T && !T.r ? '' : reloj(q_); if (r !== this.r) { this.r = r; this.td.textContent = r; this.ba.style.transform = `scaleX(${Math.min(1, Math.max(0, T ? T.f : q_ / DURA)).toFixed(4)})`; this.no.textContent = r && ', quedan ' + r; }
    const q = T ? T.b : cuanto(e); if (this.x2.textContent !== q) this.x2.textContent = q;
  }
  /** El letrero grande sale una vez por evento en cada aparato. Sentado en una mesa no tapa nada: sólo brilla la cuenta junto al dinero */
  anuncia(e, t) {
    const N = nomE(e), q = e.fin - t, nu = DURA - q < 60000; if (this.visto() === e.i) return; try { localStorage.setItem('uf-evento', e.i); } catch { /* sin guardar sale otra vez, nada más */ }
    if (this.mesa() || this.trab()) { this.son('campana', .6); this.brilla(); return this.aviso(e.k === 'torneo' ? `La ruleta cayó en ${N}. Toca la cuenta junto a tus fichas para entrar` : nu ? `La ruleta cayó en ${N}` : `${N}: quedan ${mins(q)}`); }
    clearTimeout(this.q); this.son('fanfarria', .8); if (nu) this.ruleta(e); else this.tarjeta(e, t); 
  }
  /** Ya empezado: la tarjeta con lo que salió */
  tarjeta(e, t) {
    const to = e.k === 'torneo', m = el('div', 'evc'), f = el('div', 'evf'), fo = el('img'), ba = el('i'), d = el('em', e.k === 'ropa' ? 'por' : ''); fo.src = `locales/${FOTO[e.k]}.webp`; fo.alt = ''; d.setAttribute('aria-hidden', 'true'); ba.style.setProperty('--q', Math.max(.02, (e.fin - t) / DURA).toFixed(3)); if (e.k === 'ropa') d.append(`−${e.d}`, el('small', '', '%')); else d.append('x' + e.x);
    f.append(el('b', '', nomE(e)), el('span', '', diceE(e)), ba, el('small', '', this.abajo(e) || `Quedan ${mins(e.fin - t)}`)); m.append(fo, f); if (to) { ba.remove(); m.append(this.entrar()); } else m.append(d); this.muestra(m, e); this.q = setTimeout(() => this.vete(), to ? 9000 : 5200);
  }
  abajo(e) { return e.k === 'torneo' ? `Hasta $${n(PREMIO[0] * e.x)} de premio. Tus fichas no se arriesgan` : ''; }
  entrar() { const b = el('button', 'oro', 'Entrar'); b.onclick = () => { this.quita(); this.torneo.entra(); }; return b; }
  muestra(m, e) { this.a.replaceChildren(m); this.a.className = e ? `${e.k} v${e.x}` : 'rue'; this.a.hidden = false; this.m = m; }
  /** Recién empezado: una ruleta dice qué toca y otra por cuánto. La cuenta junto al dinero espera para no adelantar lo que salió */
  ruleta(e) {
    const D = innerHeight <= 520 ? 290 : 520, m = el('div', 'evc rul'), f = el('div', 'evf'), h = el('b', '', 'Ruleta de eventos'), s = el('span', '', '¿Qué toca esta vez?'), pi = el('small'), no = quieto(), vivo = () => this.m === m; f.setAttribute('aria-live', 'polite'); f.append(h, s, pi); m.append(f); this.gi = true; this.muestra(m, null);
    const pone = (C, i, ms, fin) => { const r = new Ruleta(C, D), v = m.querySelector('.rdi'); if (v) { v.classList.add('fue'); setTimeout(() => v.remove(), 420); } m.append(r.dom); this.q = setTimeout(() => vivo() && r.gira(i, no ? 0 : ms, this.son, () => vivo() && fin()), no ? 0 : 380); }, texto = (a, b, c = '') => { h.textContent = a; s.textContent = b; pi.textContent = c; f.classList.remove('nv'); void f.offsetWidth; f.classList.add('nv'); };
    pone(CUAL.map(k => ({ t: { torneo: 'Torneo' }[k] || EV[k].n, k, f: TONO[k][0] })), e.a, 3600, () => {
      this.son('campana', .6); texto(EV[e.k].n, e.k === 'ropa' ? 'Ahora, de cuánto es el descuento' : e.k === 'torneo' ? 'Ahora, por cuánto se multiplican los premios' : 'Ahora, por cuánto'); this.q = setTimeout(() => { if (!vivo()) return; this.a.className = `rue ${e.k} v${e.x}`; const L = CUANTO[e.k], mx = Math.max(...L);
        pone(L.map((x, i) => ({ t: e.k === 'ropa' ? x + ' %' : 'x' + x, f: x === mx ? '#dcae55' : TONO[e.k][i % 2], raro: x === mx })), e.c, 3200, () => { this.son(e.x > 2 || e.d >= 40 ? 'grande' : 'fanfarria', .8); texto(nomE(e), diceE(e), this.abajo(e) || `Dura ${mins(DURA)}`); m.classList.add('ya'); if (e.k === 'torneo' && this.torneo.abierto()) f.append(this.entrar()); this.q = setTimeout(() => this.vete(), e.k === 'torneo' ? 9000 : 5200); }); }, no ? 0 : 1300);
    });
  }
  visto() { try { return +localStorage.getItem('uf-evento') || null; } catch { return null; } }
  /** Se encoge y vuela a la cuenta regresiva: así se sabe dónde quedó */
  vete() {
    this.gi = false; this.tic(); const m = this.m, a = m?.getBoundingClientRect(), b = this.p.getBoundingClientRect(); if (!a?.width || !b.width || quieto() || document.hidden) return this.quita(); this.a.classList.add('va');
    const A = m.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${(b.width / a.width).toFixed(3)})`, opacity: .15 }], { duration: 560, easing: 'cubic-bezier(.6,0,.75,.5)', fill: 'forwards' }); A.onfinish = A.oncancel = () => { if (this.m === m) { this.quita(); this.brilla(); } };
  }
  brilla() { this.p.classList.remove('bri'); void this.p.offsetWidth; this.p.classList.add('bri'); setTimeout(() => this.p.classList.remove('bri'), 1500); }
  quita() { clearTimeout(this.q); this.gi = false; this.m = null; this.a.hidden = true; this.a.replaceChildren(); }
}
/** Lo ganado en la mesa durante el evento: primero lo que pagó la mesa, cae el x2 y el número sube. r: la tira del resultado; d: ganancia; x: lo que agregó el evento; v: por cuánto */
export function gananciaX2(r, d, x, v, son) {
  const b = el('b', 'rxn', `Ganaste ${n(d + x)}`), s = el('i', 'x2s', 'x' + v), f = el('span', 'rx2'); f.append(b, s); r.prepend(f); if (quieto()) return; b.textContent = `Ganaste ${n(d)}`; b.style.minWidth = b.offsetWidth + 'px'; const t0 = performance.now(); let ya = false;
  const c = t => { if (!b.isConnected) return; const u = Math.min(1, Math.max(0, (t - t0 - 620) / 480)); if (!ya && t - t0 > 520) { ya = true; son('traba', .7); } if (u > 0) b.textContent = `Ganaste ${n(d + x * (1 - (1 - u) ** 3))}`; if (u < 1) requestAnimationFrame(c); else b.textContent = `Ganaste ${n(d + x)}`; }; requestAnimationFrame(c);
}
