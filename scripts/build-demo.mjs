/**
 * Makes the demo copies of the real kiosk and kitchen pages in client/public/demo.
 * Run it after changing kitchen-display/ or client/src/demo/menu.js:   node scripts/build-demo.mjs
 *
 * The pages stay as they are except for: the menu (made up for the demo), the manager PIN (skipped),
 * two buttons that make no sense in a demo, and shim.js, which replaces the server.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MENU } from '../client/src/demo/menu.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const FROM = path.join(ROOT, 'kitchen-display', 'public');
const TO = path.join(ROOT, 'client', 'public', 'demo');

function page(from, to, edits) {
  let html = fs.readFileSync(path.join(FROM, from), 'utf8').replaceAll('\r\n', '\n');
  const all = [
    [/<head>/, '<head>\n<meta name="robots" content="noindex">'],
    [/<script>/, '<script src="shim.js"></script>\n<script>'],
    ...edits,
  ];
  for (const [find, put] of all) {
    if (!find.test(html)) throw new Error(`${from} has changed: can't find ${find}`);
    html = html.replace(find, () => put);
  }
  const left = html.split('\n').findIndex((l) => /tesco/i.test(l));
  if (left >= 0) throw new Error(`${to} line ${left + 1} still mentions Tesco`);
  fs.writeFileSync(path.join(TO, to), html);
}

page('index.html', 'kitchen.html', [
  [/\/\/ Tesco Café menu[^\n]*\nlet MENU=\[\n[\s\S]*?\n\];/, 'let MENU=[]; // loaded from the demo menu'],
  [/const names=\['The Big Breakfast'[^\n]*\];/, 'const names=[];'],
  [/if\(!viaServer\)return then\(\);/, 'return then();'],
  [/SKEY='kds-screen-v1'/, "SKEY='demo-kitchen'"],
  [/<\/style>/, '#bSet,#bFull{display:none!important}\n</style>'],
]);
page('order.html', 'order.html', [
  [/\/\/ ===== Menu: the Tesco[^\n]*/, '// ===== Menu: loaded from the demo menu ====='],
  [/let ITEMS=\[\n[\s\S]*?\n\];/, 'let ITEMS=[];'],
  [/let SECTIONS=\[\n[\s\S]*?\n\];/, 'let SECTIONS=[];'],
  [/let KIDSMEAL=new Set\(\[[^\n]*\]\);/, 'let KIDSMEAL=new Set();'],
]);

// Fonts, and one photo per menu item. The kiosk looks for images/<item-name>.jpg.
fs.cpSync(path.join(FROM, 'fonts'), path.join(TO, 'fonts'), { recursive: true });
fs.rmSync(path.join(TO, 'images'), { recursive: true, force: true });
fs.mkdirSync(path.join(TO, 'images'));
for (const { name, photo } of MENU.items) {
  const file = name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-') + '.jpg';
  fs.copyFileSync(path.join(FROM, 'images', photo + '.jpg'), path.join(TO, 'images', file));
}
console.log(`Demo pages written to ${path.relative(process.cwd(), TO)}`);
