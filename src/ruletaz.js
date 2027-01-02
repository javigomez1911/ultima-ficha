// La ruleta de los eventos: un disco dibujado una sola vez que gira frente a una flecha. Las casillas son las de verdad (ver ./evento.js).
const TAU = Math.PI * 2, lim = x => Math.min(1, Math.max(0, x));
/** Los colores de cada evento: fondo, el mismo más claro */
export const TONO = { turnos: ['#1e5a41', '#2c7a58'], casino: ['#7a1a26', '#9d2735'], ropa: ['#8a3f12', '#ad551d'], torneo: ['#0e4250', '#176478'] };
const DIB = { turnos: 'M14.500 5.500a4.500 4.500 0 0 0-5.700 5.700L3 17l4 4 5.800-5.800a4.500 4.500 0 0 0 5.700-5.700l-2.900 2.900-2.700-.8-.8-2.700z', ropa: 'M20.500 12.500 12 21l-8.500-8.500V4h8.500zM8 7a1.500 1.500 0 1 0 .01 0', torneo: 'M7.500 4h9v6a4.500 4.500 0 0 1-9 0zM7.500 5.500H4a3.500 3.500 0 0 0 3.800 4.500M16.500 5.500H20a3.500 3.500 0 0 1-3.800 4.500M12 14.500V18M8 20.500h8M9.500 18h5v2.500h-5z', casino: 'M12 3a9 9 0 1 0 .01 0M12 7.800a4.200 4.200 0 1 0 .01 0M12 3v4.800M12 16.200V21M3 12h4.800M16.200 12H21' };
export class Ruleta {
  /** C: casillas { t: texto, k: dibujo o nada, f: fondo, raro: 1 si es de las difíciles }. D: diámetro en pantalla */
  constructor(C, D) {
    this.C = C; this.D = D; this.g = 0; this.dom = document.createElement('div'); this.dom.className = 'rdi'; this.c = document.createElement('canvas'); const r = Math.min(3, Math.max(1.5, devicePixelRatio || 1)); this.c.width = this.c.height = Math.round(D * r); this.c.style.width = this.c.style.height = D + 'px'; this.r = this.c.width / 2; this.fl = document.createElement('i'); this.fl.className = 'rfl'; this.dom.append(this.c, this.fl); this.pinta(-1);
  }
  /** gana: la casilla que salió; las demás se apagan */
  pinta(gana) {
    const g = this.c.getContext('2d'), R = this.r, n = this.C.length, a = TAU / n, r = R * .9, k = R / 150; g.setTransform(1, 0, 0, 1, R, R); g.clearRect(-R, -R, 2 * R, 2 * R);
    { const m = g.createRadialGradient(0, 0, R * .88, 0, 0, R); m.addColorStop(0, '#6e4a18'); m.addColorStop(.25, '#f1d28c'); m.addColorStop(.55, '#c9973f'); m.addColorStop(1, '#5a3a10'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, R * .995, 0, TAU); g.fill(); }
    this.C.forEach((c, i) => {
      const m = i * a; g.save(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, m - a / 2, m + a / 2); g.closePath(); const q = g.createRadialGradient(0, 0, R * .2, 0, 0, r); q.addColorStop(0, '#00000066'); q.addColorStop(.55, '#00000014'); q.addColorStop(1, '#0000003a'); g.fillStyle = c.f; g.fill(); g.fillStyle = q; g.fill(); g.strokeStyle = '#e9c67a'; g.lineWidth = 1.4 * k; g.stroke();
      /* el texto se lee derecho cuando la casilla queda a la izquierda, frente a la flecha */ g.rotate(m + Math.PI); g.textBaseline = 'middle'; g.fillStyle = c.raro ? '#22150a' : '#fff4dc'; if (c.k) { const s = 22 * k / 24; g.save(); g.translate(-r + 9 * k, -11 * k); g.scale(s, s); g.strokeStyle = '#ffdf9a'; g.lineWidth = 1.9; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(DIB[c.k])); g.restore(); g.font = `800 ${15.5 * k}px Letra`; g.textAlign = 'left'; g.fillText(c.t, -r + 36 * k, 1 * k); } else { g.font = `400 ${(n > 12 ? 30 : 36) * k}px Titulo`; g.textAlign = 'left'; g.fillText(c.t, -r + 15 * k, 1 * k); } g.restore();
      if (gana >= 0 && i !== gana) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, m - a / 2, m + a / 2); g.closePath(); g.fillStyle = '#05100cb8'; g.fill(); }
    });
    if (gana >= 0) { const m = gana * a; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, m - a / 2, m + a / 2); g.closePath(); g.strokeStyle = '#ffe7ad'; g.lineWidth = 4 * k; g.lineJoin = 'round'; g.stroke(); }
    for (let i = 0; i < n; i++) { const m = (i + .5) * a; g.beginPath(); g.arc(Math.cos(m) * R * .945, Math.sin(m) * R * .945, 3.6 * k, 0, TAU); g.fillStyle = '#fff1cf'; g.fill(); g.strokeStyle = '#4a2f0c'; g.lineWidth = k; g.stroke(); }
    { const m = g.createRadialGradient(-R * .05, -R * .06, 0, 0, 0, R * .16); m.addColorStop(0, '#fbe6b4'); m.addColorStop(.6, '#c9973f'); m.addColorStop(1, '#6e4a18'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, R * .155, 0, TAU); g.fill(); g.strokeStyle = '#3a2408'; g.lineWidth = 1.5 * k; g.stroke(); }
  }
  pon(g) { this.g = g; this.c.style.transform = `rotate(${g}rad)`; }
  /** Gira y cae en la casilla i. Cada vez que pasa una suena y mueve la flecha. fin() cuando ya se detuvo */
  gira(i, ms, son, fin) {
    const a = TAU / this.C.length, des = (Math.random() - .5) * a * .62, z = Math.PI - i * a + des, v = Math.round(ms / 900), de = z - TAU * v - 1.1, t0 = performance.now(); let u_ = null, ul = 0, ya = false; const acaba = () => { if (ya) return; ya = true; this.pon(z); this.pinta(i); this.dom.classList.add('ya'); fin(); };
    if (ms <= 0) { this.pon(z); return acaba(); } this.pon(de); setTimeout(acaba, ms + 120); /* aunque la pestaña no esté a la vista */
    const c = t => { if (ya || !this.dom.isConnected) return; const u = lim((t - t0) / ms), g = de + (z - de) * (1 - (1 - u) ** 3.4); this.pon(g); const p = Math.floor((g + a / 2 - Math.PI) / a); if (u_ !== null && p !== u_) { if (t - ul > 55) { ul = t; son('traba', .28); } this.fl.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-17deg)' }, { transform: 'rotate(0)' }], { duration: 130, easing: 'ease-out' }); } u_ = p; if (u >= 1) return acaba(); requestAnimationFrame(c); }; requestAnimationFrame(c);
  }
}
