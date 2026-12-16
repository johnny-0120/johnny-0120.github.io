// 打包 3D 程式：把 three.js 用到的部分和 src/ 打成 js/stage3d.js、js/model3d.js。
// 需要的套件不放在網站裡：在任一個資料夾 npm install three@0.187.0 esbuild@0.25.10，
// 再從那個資料夾執行：node <網站>/tools/three3d/build.mjs
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..', '..');
await build({
  entryPoints: { stage3d: path.join(here, 'src/stage3d.js'), model3d: path.join(here, 'src/model3d.js') },
  outdir: path.join(site, 'js'), bundle: true, splitting: true, format: 'esm', minify: true,
  target: 'es2020', chunkNames: 'three-[hash]', legalComments: 'eof',
  nodePaths: [path.join(process.cwd(), 'node_modules')], logLevel: 'info',
});
