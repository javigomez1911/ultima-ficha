// Las propinas nunca bajan a medio turno, y ningún trabajo guarda un tope viejo
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
test('ningún trabajo recorta las propinas con un tope propio', () => { for (const f of ['nieve', 'banda', 'pesca', 'taxi', 'trabajos', 'taqueria', 'luz', 'pits']) { const s = fs.readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /this\.pts\s*(\+=|=\s*Math\.min)/, f); } });
