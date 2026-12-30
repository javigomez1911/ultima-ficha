// Pasa la lista de autos a herramientas/autos.json, que es lo que lee Blender: node herramientas/autos.mjs
import fs from 'fs'; import { NUEVOS, MOLDE } from '../src/autos.js'; fs.writeFileSync('herramientas/autos.json', JSON.stringify(Object.fromEntries(NUEVOS.map(q => [q.id, { m: q.m, f: q.f, fr: q.fr, tr: q.tr, yb: MOLDE[q.m].yb, bf: MOLDE[q.m].bf, bt: MOLDE[q.m].bt }]))));
const ids = NUEVOS.map(q => q.id), n = NUEVOS.map(q => q.n); console.log(ids.length, 'autos', new Set(ids).size === ids.length && new Set(n).size === n.length ? 'sin repetir' : 'REPETIDOS', ids.join(' '));
