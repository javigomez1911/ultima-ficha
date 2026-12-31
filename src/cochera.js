// El garage de tu casa: ahí duermen los carros que ya compraste. Se baja al entrar y se suelta al salir, igual que la casa.
import { T, PI, LIG } from './mundo.js'; import { carro } from './costa.js'; import { AUTOS, COCHERA, formados } from './garaje.js'; import { manchaT } from './hogar.js';
/** Queda abajo del pueblo, para que nada de la calle se cuele */
const SITIO = [-10, -34, 36], CARGAN = LIG.poco ? 3 : LIG.si ? 6 : 8;
export class Cochera {
  constructor(w) { this.w = w; this.c = null; this.n = 0; this.L = []; }
  /** k: la casa. au: los carros del dueño */
  async abre(k, au, fuera) {
    const n = ++this.n, z = await this.w.traeCasa(COCHERA[k], SITIO); if (n !== this.n) { this.w.sueltaCasa(z); return null; } this.quita(); this.c = z; this.k = k; this.fijos = z.D.col; this.L = []; await this.w.compila(z.g); if (n !== this.n) return null; const va = this.pon(au, fuera); await Promise.race([va, new Promise(r => setTimeout(r, 2600))]); return n === this.n ? z : null;
  }
  /** Acomoda los carros. Se vuelve a llamar si compras, pintas o vendes estando adentro */
  async pon(au, fuera) {
    const z = this.c; if (!z) return; const S = z.D.spot.lugar, l = formados(au, Math.min(S.length, CARGAN), fuera), id = l.map(k => k + au.c[k]).join(); if (id === this.id) return; this.id = id; const viejos = this.L; this.L = [];
    // los lugares se llenan del centro a las orillas, para que el primero quede a la vista
    const or = S.map((s, i) => [i, Math.abs(s[0] + (S.length > 4 ? 1.2 : 0)) + (s[1] > 0 ? .5 : 0)]).sort((a, b) => a[1] - b[1]).map(q => q[0]); const col = [...this.fijos]; this.lu = {}; l.forEach((k, i) => { const [x, y, g] = S[or[i]]; this.lu[k] = { x: x + SITIO[0], z: y + SITIO[2], g }; col.push([x + SITIO[0] - 1.02, y + SITIO[2] - 2.45, x + SITIO[0] + 1.02, y + SITIO[2] + 2.45, 1.2]); }); z.D.col = col; for (const q of viejos) q.c.suelta();
    for (let i = 0; i < l.length; i++) { const k = l[i], [x, y, g] = S[or[i]]; let c; try { c = await carro(this.w, k, au.c[k], true); } catch { continue; } if (this.id !== id || this.c !== z) { c.suelta(); return; } c.g.position.set(x, .02, y); c.g.rotation.y = g; const s = new T.Mesh(this.ps ||= new T.PlaneGeometry(1, 1).rotateX(-PI / 2), this.ms ||= new T.MeshBasicMaterial({ map: manchaT(), color: '#000', transparent: true, opacity: .8, depthWrite: false })); s.scale.set(c.C.W * 2 + .5, 1, c.C.L * 2 + .5); s.position.y = .008; s.renderOrder = 1; c.g.add(s); const su = c.suelta; c.suelta = () => { s.removeFromParent(); su(); }; z.g.add(c.g); c.g.updateMatrixWorld(true); this.L.push({ k, c, x: x + SITIO[0], z: y + SITIO[2], g }); }
  }
  en(x, z) { return [x + SITIO[0], z + SITIO[2]]; }
  puerta() { const [x, z, g] = this.c.D.spot.puerta, p = this.en(x + Math.sin(g) * .8, z + Math.cos(g) * .8); return { x: p[0], z: p[1], g }; }
  salida() { const [x, z, g] = this.c.D.spot.cortina, p = this.en(x + Math.sin(g) * .9, z + Math.cos(g) * .9); return { x: p[0], z: p[1], g }; }
  /** Junto a un carro, viéndolo: ahí quedas al guardarlo */
  junto(k) { const q = this.lu?.[k]; return q ? { x: q.x + Math.sin(q.g) * 3.4 + Math.cos(q.g) * .6, z: q.z + Math.cos(q.g) * 3.4, g: q.g + PI } : this.puerta(); }
  /** El carro que tienes más cerca */
  cerca(x, z) { let m = null, d = 1.5; for (const q of this.L) { const s = Math.sin(q.g), c = Math.cos(q.g), dx = x - q.x, dz = z - q.z, f = Math.max(0, Math.abs(dx * s + dz * c) - 2.4), l = Math.max(0, Math.abs(dx * c - dz * s) - 1), e = Math.hypot(f, l); if (e < d) { d = e; m = q; } } return m; }
  quita() { for (const q of this.L) q.c.suelta(); this.L = []; this.id = null; const z = this.c; this.c = null; if (z) this.w.sueltaCasa(z); }
  cierra() { this.n++; this.quita(); }
}
export const nomA = k => AUTOS[k]?.n || 'Carro';
