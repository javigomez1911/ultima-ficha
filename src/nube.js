// La cuenta en línea: fichas, pesos y experiencia te siguen a cualquier aparato.
// Un solo aparato a la vez tiene el turno de guardar; así no se duplican fichas. Las funciones están en base/cuentas.sql.
const URLB = 'https://jozrxqiiojqfxahgbphb.supabase.co/rest/v1/rpc/cuenta_', LLAVE = 'sb_publishable_-MMMkzFHLR2PsRCYTdMmkQ_kNqlFY16'; // llave pública: sólo abre esas funciones
import { ponHora } from './guardia.js'; import { APARTE } from './candado.js';
const K = 'uf-nube', lee = () => { if (APARTE) return null; try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
async function pide(fn, d, keepalive = false) {
  const r = await fetch(URLB + fn, { method: 'POST', keepalive, signal: keepalive ? undefined : AbortSignal.timeout(12000), headers: { apikey: LLAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
  if (!r.ok) throw new Error('red ' + r.status); return r.json();
}
export const nube = {
  N: lee(), mio: null, /** se llama con 'otro' o 'sesion' cuando esta sesión ya no puede seguir */ fuera: null,
  get on() { return !!this.N?.token; }, get usuario() { return this.N?.usuario; }, get clave() { return this.N?.clave; }, get est() { return this.N?.est || null; },
  escribe() { try { this.N ? localStorage.setItem(K, JSON.stringify(this.N)) : localStorage.removeItem(K); } catch { } },
  /** Toma el turno y trae lo guardado. 'ok', 'sesion' si hay que volver a entrar, o 'red' si no hay internet */
  async abre() {
    const N = this.N = lee() || this.N; let r; try { r = await pide('abrir', { token: N.token, antes: N.pend ? N.turno : null, estado: N.pend ? N.est : null }); } catch { if (!N.clave) return 'red'; this.mio = N.turno; this.late(); return 'sinred'; } ponHora(r.ahora);
    if (r.error) { this.olvida(); return 'sesion'; } Object.assign(N, { usuario: r.usuario, clave: r.clave, turno: r.turno, est: r.estado, pend: false }); this.mio = r.turno; this.escribe(); this.late(); return 'ok';
  },
  /** Cambió lo que traes: queda aquí de inmediato y sube en unos segundos */
  pon(e) { if (!this.on || !this.mio || this.mio !== this.N.turno) return; this.N.est = e; this.N.pend = true; this.escribe(); this.t ??= setTimeout(() => { this.t = null; this.sube(); }, 3000); },
  async sube() {
    const N = this.N, tu = this.mio; if (!N || !tu || this.va) return; this.va = true; const e = N.pend ? N.est : null; let r = null; try { r = await pide('guardar', { token: N.token, turno: tu, estado: e }); } catch { } this.va = false;
    if (this.N !== N || this.mio !== tu || !r) return; if (r.error) return this.pierde(r.error); ponHora(r.ahora); if (e && N.est === e) { N.pend = false; this.escribe(); } else if (N.pend) this.t ??= setTimeout(() => { this.t = null; this.sube(); }, 3000);
  },
  late() { clearInterval(this.i); this.i = setInterval(() => this.sube(), 10000); },
  /** Deja de jugar: sube lo pendiente. Con prisa es true si la página se está cerrando */
  suelta(prisa) { clearInterval(this.i); clearTimeout(this.t); this.t = null; const N = this.N; if (!N?.pend || !this.mio) return; if (prisa) pide('guardar', { token: N.token, turno: this.mio, estado: N.est }, true).catch(() => { }); else this.sube(); },
  pierde(m) { clearInterval(this.i); clearTimeout(this.t); this.t = null; this.mio = null; if (m === 'sesion') this.olvida(); this.fuera?.(m); },
  /** El pase para un pueblo: quien reparte comprueba con él que hay una cuenta. null si no hay internet */
  async pase(llave) { if (!this.on) return ''; try { return (await pide('pase', { token: this.N.token, llave })).pase || ''; } catch { return null; } },
  /** ¿Ese pase es de una cuenta viva? null si no se pudo preguntar */
  async ve(llave, pase) { try { return await pide('ve', { llave, pase }) === true; } catch { return null; } },
  /** Quien reparte pregunta antes de mover un regalo: la base lleva el límite del día y lo anota. null si no hay internet */
  async regala(de, a, que, cuanto) { try { return await pide('regala', { llave_de: de.k, pase_de: de.pa, llave_a: a.k, pase_a: a.pa, que, cuanto }); } catch { return null; } },
  /** Cuánto puedes dar todavía hoy. null si no se sabe */
  async queda() { if (!this.on) return null; try { const n = await pide('queda', { token: this.N.token }); return Number.isFinite(n) ? n : null; } catch { return null; } },
  olvida() { clearInterval(this.i); clearTimeout(this.t); this.t = null; this.mio = null; this.N = null; this.escribe(); },
  async pone(fn, d) { if (APARTE) return { error: 'En modo de prueba no se abren cuentas.' }; let r; try { r = await pide(fn, d); } catch { return { error: 'No hay conexión con las cuentas. Revisa tu internet e intenta otra vez.' }; } if (r.token) { this.N = { token: r.token, usuario: r.usuario }; this.escribe(); } return r; },
  crea(usuario, contrasena, invitacion) { return this.pone('nueva', { usuario, contrasena, invitacion }); }, entra(usuario, contrasena) { return this.pone('entrar', { usuario, contrasena }); }, recupera(usuario, codigo, contrasena) { return this.pone('recuperar', { usuario, codigo, contrasena }); },
  /** Falso si aún falta subir algo: no se cierra la sesión para no perderlo */
  async sale() { const N = this.N; if (N.pend && N.turno) { let r = null; try { r = await pide('guardar', { token: N.token, turno: N.turno, estado: N.est }); } catch { } if (!r) return false; } pide('salir', { token: N.token }).catch(() => { }); this.olvida(); return true; },
  async borra(contrasena) { const r = await this.pone('borrar', { token: this.N.token, contrasena }); if (r.ok || r.error === 'sesion') this.olvida(); return r; },
};
addEventListener('storage', e => { if (e.key === K && nube.mio && lee()?.turno !== nube.mio) nube.pierde('otro'); }); // otra pestaña de este navegador tomó la cuenta
