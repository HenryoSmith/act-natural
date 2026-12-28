/* the same game in the engine iPhones use: every planet is built and played for a moment. Chrome forgives some things that Safari does not */
import { webkit } from 'playwright';
import http from 'http';
import fs from 'fs';
import { fileURLToPath } from 'url';
const dir = process.argv[2] ? process.argv[2].replace(/\/?$/, '/') : fileURLToPath(new URL('../app/src/main/assets/game/', import.meta.url)), TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', jpg: 'image/jpeg' };
const server = http.createServer((q, r) => { const file = dir + (q.url.split('?')[0].slice(1) || 'index.html'); if (!fs.existsSync(file)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(file)); });
await new Promise(ok => server.listen(0, ok));
const browser = await webkit.launch(), page = await browser.newPage({ viewport: { width: 390, height: 760 } }); let bad = 0; const say = t => { bad++; console.log('::error title=Safari::' + t.replace(/\n/g, '%0A').slice(0, 1500)); };
page.on('pageerror', e => say('page error: ' + e.message + '\n' + e.stack)); await page.route('https://*.supabase.co/**', r => r.fulfill({ json: [] }));
await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction(() => window.game && !document.getElementById('boot'), null, { timeout: 90000 });
console.log('webgl', await page.evaluate(() => !!document.createElement('canvas').getContext('webgl')));
const maps = await page.evaluate(() => { store.set('an-tut', '1'); game.halt(); return [...Object.keys(PlanetSim.PLANETS).map(Number), 99]; });      // 99: the Training Moon
for (const p of maps) {
  const got = await page.evaluate(p => { try { game.halt(); game.choose(p); game.start(); const R = game.gl.render; game.gl.render = () => {}; for (let i = 0; i < 700; i++) { game.steer([0, 1]); game.tick(1 / 60); } game.gl.render = R; game.tick(1 / 60); return { mode, count: sim.swarms[1].count, errs: errLog.splice(0).map(e => e.msg + '\n' + e.stack) }; } catch (e) { return { fail: e.message + '\n' + e.stack }; } }, p);
  if (got.fail) say(`map ${p}: ${got.fail}`); else if (got.errs.length || got.mode !== 'play') say(`map ${p}: ${JSON.stringify(got)}`); else console.log('ok   map ' + p, got.count);
  if (bad > 4) break;
}
for (const id of ['mset', 'mstore', 'shb-maps', 'shb-cash', 'mgoals', 'mlead']) await page.evaluate(id => { game.halt(); show('menu'); mode = 'menu'; document.getElementById(id)?.click(); }, id);
await browser.close(); server.close(); console.log(bad ? bad + ' problems' : 'all good in Safari'); process.exit(bad ? 1 : 0);
