// Draws the plain, calm picture of everyone on the Wind Road for the pages that need a file: node scripts/cast-stills.mjs
// The drawings are code (src/beybattle/cast/). Run it again after any change to them; PLAYWRIGHT may name the package.
import {createRequire} from 'module';
import {buildSync} from 'esbuild';
import {writeFileSync} from 'fs';
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const js = buildSync({stdin:{contents:`import {CAST, portrait} from './src/beybattle/cast/rig.js';import {brush} from './src/beybattle/cast/brush.js';
 window.all = () => Object.keys(CAST).map(id => { const c = document.createElement('canvas'); c.width = 660; c.height = 880; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.scale(660/900, 660/900); brush(x, portrait(id, 'calm')); return [id, c.toDataURL('image/webp', .86)]; });`, resolveDir:process.cwd()}, bundle:true, format:'iife', write:false}).outputFiles[0].text;
const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<body></body>'); await p.addScriptTag({content:js});
for (const [id, url] of await p.evaluate('all()')) { const f = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(`assets/trainers/${id}.webp`, f); console.log(id, f.length); }
await b.close();
