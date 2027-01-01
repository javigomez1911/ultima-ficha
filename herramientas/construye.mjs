import { build } from 'esbuild'; import fs from 'fs'; import { createHash } from 'crypto'; const c = { bundle: true, minify: true, format: 'esm', target: ['es2022'], logLevel: 'warning', loader: { '.json': 'json' } };
const [, , a, b] = process.argv, marca = d => createHash('sha256').update(d).digest('hex').slice(0, 7);
{ // cada archivo con la marca de su contenido: si cambia, el teléfono pide el nuevo aunque tenga guardado el viejo
  const M = {}, ve = d => { for (const e of fs.readdirSync('publico/' + d, { withFileTypes: true })) { const f = d + '/' + e.name; if (e.isDirectory()) ve(f); else { const t = fs.readFileSync('publico/' + f); M[f] = marca(/\.(json|svg|txt)$/.test(f) ? t.toString().replace(/\r\n/g, '\n') : t); } } }; for (const d of ['cielo', 'cofres', 'cuadros', 'gente', 'lig', 'locales', 'mat', 'menu', 'min', 'objetivos', 'premios', 'zonas']) ve(d);
  fs.writeFileSync('src/marcas.json', JSON.stringify(M)); if (!a) { const e = fs.readFileSync('publico/estilo.css', 'utf8'); fs.writeFileSync('publico/estilo.css', e.replace(/url\((\w+\/[\w/.-]+?)(\?v=\w+)?\)/g, (t, u) => M[u] ? `url(${u}?v=${M[u]})` : t)); }
}
 await build({ ...c, entryPoints: [a || 'src/app.js'], outfile: b || 'publico/app.js' });
if (!a) { // marca de la versión: así los teléfonos se enteran de que hay otra y no usan archivos guardados
  const lee = f => fs.readFileSync('publico/' + f, 'utf8').replace(/\r\n/g, '\n'), v = createHash('sha256').update(lee('app.js') + lee('estilo.css')).digest('hex').slice(0, 10); fs.writeFileSync('publico/version.json', JSON.stringify({ v }) + '\n');
  fs.writeFileSync('publico/index.html', lee('index.html').replace(/(src="app\.js|href="estilo\.css)(\?v=\w+)?"/g, `$1?v=${v}"`));
}
