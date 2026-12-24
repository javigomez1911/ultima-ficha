import { build } from 'esbuild'; const c = { bundle: true, minify: true, format: 'esm', target: ['es2022'], logLevel: 'warning', loader: { '.json': 'json' } };
const [, , a, b] = process.argv; await build({ ...c, entryPoints: [a || 'src/app.js'], outfile: b || 'publico/app.js' });
