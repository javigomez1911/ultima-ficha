import { build } from 'esbuild'; import fs from 'fs'; import { createHash } from 'crypto'; const c = { bundle: true, minify: true, format: 'esm', target: ['es2022'], logLevel: 'warning', loader: { '.json': 'json' } };
const [, , a, b] = process.argv; await build({ ...c, entryPoints: [a || 'src/app.js'], outfile: b || 'publico/app.js' });
if (!a) { // marca de la versión: así los teléfonos se enteran de que hay otra y no usan archivos guardados
  const lee = f => fs.readFileSync('publico/' + f, 'utf8').replace(/\r\n/g, '\n'), v = createHash('sha256').update(lee('app.js') + lee('estilo.css')).digest('hex').slice(0, 10); fs.writeFileSync('publico/version.json', JSON.stringify({ v }) + '\n');
  fs.writeFileSync('publico/index.html', lee('index.html').replace(/(src="app\.js|href="estilo\.css)(\?v=\w+)?"/g, `$1?v=${v}"`));
}
