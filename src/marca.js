// Cada modelo, foto y luz se pide con una marca de su contenido (src/marcas.json, la escribe herramientas/construye.mjs).
// Sin ella, un teléfono que se actualiza solo juntaba el código nuevo con el pueblo que ya tenía guardado, y lo nuevo salía invisible.
import M from './marcas.json' with { type: 'json' };
export const con = u => M[u] ? `${u}?v=${M[u]}` : u;
