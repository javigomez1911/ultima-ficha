// Dados (Sic Bo): tres dados bajo una cúpula. Casillas, probabilidades y pagos. No sabe de pantallas ni de red.
/** Pagos a 1 de cada total */
export const TOT = { 4: 60, 5: 30, 6: 18, 7: 12, 8: 8, 9: 7, 10: 6, 11: 6, 12: 7, 13: 8, 14: 12, 15: 18, 16: 30, 17: 60 };
const trio = d => d[0] === d[1] && d[1] === d[2], sum = d => d[0] + d[1] + d[2], cuantos = (d, n) => d.filter(x => x === n).length;
/** Cada casilla: g(dados) regresa cuánto paga a 1, o -1 si pierde */
export const CAS = (() => {
  const C = {}, uno = f => d => !trio(d) && f(sum(d)) ? 1 : -1; C.ch = { n: 'Chico', g: uno(s => s <= 10) }; C.gr = { n: 'Grande', g: uno(s => s >= 11) }; C.par = { n: 'Par', g: uno(s => s % 2 === 0) }; C.imp = { n: 'Impar', g: uno(s => s % 2 === 1) };
  for (const s in TOT) C['s' + s] = { n: 'Total ' + s, g: d => sum(d) === +s ? TOT[s] : -1 };
  for (let a = 1; a <= 6; a++) { C['n' + a] = { n: 'Un ' + a, g: d => cuantos(d, a) || -1 }; C['p' + a] = { n: `Doble ${a}`, g: d => cuantos(d, a) >= 2 ? 10 : -1 }; C['t' + a] = { n: `Triple ${a}`, g: d => cuantos(d, a) === 3 ? 180 : -1 }; for (let b = a + 1; b <= 6; b++) C[`c${a}${b}`] = { n: `${a} y ${b}`, g: d => d.includes(a) && d.includes(b) ? 5 : -1 }; }
  C.tt = { n: 'Cualquier triple', g: d => trio(d) ? 30 : -1 }; return C;
})();
export const PRIN = { ch: 1, gr: 1, par: 1, imp: 1 };
/** Lo que regresa a la mano del jugador (incluye su apuesta) */
export const paga = (z, v, d) => v * (CAS[z].g(d) + 1);
export const total = sum, esTrio = trio;
/** Casillas que ganaron, para encenderlas */
export const ganan = d => Object.keys(CAS).filter(z => CAS[z].g(d) > 0);
