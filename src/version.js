// El juego se actualiza solo. Cada publicación lleva una marca en version.json y en los enlaces de index.html (la pone herramientas/construye.mjs).
// Importa porque quien abre el pueblo reparte con SUS reglas: con versiones mezcladas, todos juegan con las viejas.
const mia = new URL(import.meta.url).searchParams.get('v'), K = 'uf-vuelve';
export const version = {
  mia, nueva: null,
  /** ¿Ya hay otra publicada? */
  async mira(ms = 5000) { if (!mia) return false; try { const v = (await (await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(ms) })).json()).v; this.nueva = typeof v === 'string' && v && v !== mia ? v : null; } catch { } return !!this.nueva; },
  /** Recarga sólo si la página nueva de verdad ya llegó; si no, regresa false y se intenta después. a: a dónde volver */
  async carga(a) { try { const t = await (await fetch(location.pathname, { cache: 'reload', signal: AbortSignal.timeout(6000) })).text(); if (!this.nueva || !t.includes('app.js?v=' + this.nueva)) return false; if (a) sessionStorage.setItem(K, a); } catch { return false; } location.reload(); return true; },
  /** Si el teléfono cierra la página mientras está en otra app, al volver regresa a donde estaba. a: el pueblo, o nada para olvidarlo */
  anota(a) { try { a ? sessionStorage.setItem(K + '-t', JSON.stringify([a, Date.now()])) : sessionStorage.removeItem(K + '-t'); } catch { } },
  /** A dónde iba antes de recargar (una sola vez) */
  vuelve() { try { const a = sessionStorage.getItem(K), t = JSON.parse(sessionStorage.getItem(K + '-t')); sessionStorage.removeItem(K); this.anota(); return a || (t && Date.now() - t[1] < 12e5 ? t[0] : null); } catch { return null; } },
};
