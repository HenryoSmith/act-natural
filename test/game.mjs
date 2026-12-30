/* the real game in a phone-sized browser: it loads, every menu opens, every map plays through to the results, and the tutorial can be finished */
import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const dir = fileURLToPath(new URL('../app/src/main/assets/game/', import.meta.url));
const require = createRequire(import.meta.url); require(dir + 'sim.js'); require(dir + 'maps.js'); const PLANETS = Object.keys(globalThis.PlanetSim.PLANETS).map(Number);
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' };
const server = http.createServer((q, r) => { const file = dir + (q.url.split('?')[0].slice(1) || 'index.html'); if (!fs.existsSync(file)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(file)); });
await new Promise(ok => server.listen(0, ok));
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const bot = fs.readFileSync(fileURLToPath(new URL('./bot.js', import.meta.url)), 'utf8');
let failed = 0;

async function test(name, run) {
  if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return;      // ONLY='hats|locker' node test/game.mjs runs just those
  const page = await browser.newPage({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() === 404 && !r.url().endsWith('favicon.ico') && !r.url().includes('supabase.co')) errors.push('missing file ' + r.url()); });
  await page.route('https://*.supabase.co/**', r => r.fulfill({ json: [] }));
  try {
    await page.goto(`http://localhost:${server.address().port}/`);
    await page.waitForFunction(() => window.game && !document.getElementById('boot'), null, { timeout: 60000 });
    await page.addScriptTag({ content: '(() => {' + bot + ';window.mkbot = bot; })();' });
    await run(page);
    errors.push(...await page.evaluate(() => errLog.map(e => e.msg)));
    if (errors.length) throw new Error(errors.slice(0, 3).join(' | '));
    console.log('ok   ' + name);
  } catch (e) { failed++; console.log(`FAIL ${name}: ${e.message.split('\n')[0]}${errors.length ? ' | ' + errors.slice(0, 3).join(' | ') : ''}`); }
  await page.close();
}
const check = (ok, what) => { if (!ok) throw new Error(what); };
/* play fast: the screen is only drawn once at the end */
const play = (page, seconds) => page.evaluate(seconds => {
  const G = window.game, render = G.gl.render; G.gl.render = () => {}; G.sim.auto = window.mkbot(G.sim, 1);
  for (let i = 0; i < 60 * seconds; i++) { G.steer([0, 1]); G.tick(1 / 60); }
  G.gl.render = render; G.snap(); G.tick(1 / 60);
  return { mode: G.mode, count: G.sim.swarms[1].count };
}, seconds);

/* the big movement circle: how far you push is how fast you go, you keep running when you let go, and the circle stays where you put your thumb */
await test('movement: the big circle walks, runs and stops, and the normal one still runs flat out', async page => {
  await page.evaluate(() => store.set('an-tut', '1')); await page.tap('#mset'); await page.waitForTimeout(300); await page.tap('#s-stick [data-v="big"]'); check(await page.evaluate(() => JSON.parse(store.get('an-settings')).stick === 'big'), 'the choice is not saved'); await page.tap('#setclose');
  const got = await page.evaluate(() => {
    game.halt(); game.choose(1); game.start(); game.halt(); game.gl.render = () => {}; for (let i = 0; i < 1200 && mode !== 'play'; i++) game.tick(1 / 60);
    const T = $('touch'), send = (type, x, y) => T.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: x, clientY: y, bubbles: true })), me = () => sim.swarms[1], run = n => { let top = 0; for (let i = 0; i < n; i++) { me().docked = false; game.tick(1 / 60); top = Math.max(top, me().speed); } return me().speed; }, at = () => $('stick').style.transform, out = {};
    out.waits = run(20); send('pointerdown', 195, 500); out.touch = run(20); const spot = at(); out.size = $('stick').offsetWidth;
    send('pointermove', 195, 482); out.walk = run(50); send('pointermove', 195, 452); out.jog = run(50); send('pointermove', 195, 405); out.sprint = run(50); out.stayed = at() === spot; send('pointermove', 195, 512); out.back = run(50); out.turned = aim[1] < 0;
    send('pointermove', 195, 502); out.middle = run(60); send('pointermove', 195, 452); run(60); send('pointerup', 195, 452); out.lift = run(90); send('pointerdown', 150, 560); out.again = run(60); send('pointerup', 150, 560); SET.stick = 'small'; send('pointerdown', 195, 500); send('pointermove', 195, 485); out.normal = run(50); out.small = $('stick').offsetWidth; send('pointerup', 195, 485); out.keeps = run(30); return out;
  });
  console.log('     ' + JSON.stringify(got)); check(got.waits === 0 && got.touch === 0, 'moved before being asked to'); check(got.walk > .5 && got.walk < got.jog * .8 && got.jog < got.sprint * .85, 'pushing further does not go faster'); check(got.stayed, 'the circle moved'); check(got.size > got.small * 1.6, 'the circle is not bigger'); check(got.turned && got.back > 0, 'cannot turn back'); check(got.middle === 0, 'the middle of the circle does not stop you'); check(Math.abs(got.lift - got.jog) < .3, 'does not keep running when you let go'); check(Math.abs(got.again - got.lift) < .3, 'touching the screen again changes the speed'); check(got.normal > got.sprint * .85 && got.keeps > 0, 'the normal circle has changed');
});

/* phones put the sound to sleep (another app, a call, a locked screen): it has to come back, and this listens to what is really playing */
await test('sound works from the first touch, and comes back after leaving the game', async page => {
  await page.evaluate(() => { window.away = false; Object.defineProperty(document, 'hidden', { get: () => window.away, configurable: true }); store.set('an-tut', '1'); });
  const loud = () => page.evaluate(async () => { let an = null, src = null, top = 0; for (let k = 0; k < 25; k++) { popSound(); if (bus && src !== bus) { src = bus; an = ac.createAnalyser(); bus.connect(an); } await new Promise(ok => setTimeout(ok, 30)); if (an) { const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); for (const v of d) top = Math.max(top, Math.abs(v)); } } return top > .01; });
  const leave = lie => page.evaluate(async lie => { window.away = true; document.dispatchEvent(new Event('visibilitychange')); await ac.suspend(); if (lie) Object.defineProperty(ac, 'state', { get: () => 'running', configurable: true }); }, lie);
  const comeBack = async () => { await page.evaluate(() => { window.away = false; document.dispatchEvent(new Event('visibilitychange')); mode = 'play'; pause(); }); await page.waitForTimeout(300); await page.tap('#resume'); };
  await page.tap('#mset'); await page.waitForTimeout(300); check(await loud(), 'no sound in the menu before the first game'); await page.tap('#setclose');
  await page.evaluate(() => { start(1); game.gl.render = () => {}; }); await page.waitForTimeout(800); check(await loud(), 'no sound in a game');
  await leave(false); await comeBack(); await page.waitForTimeout(400); check(await loud(), 'no sound after leaving the game and pressing Resume');
  await leave(true); await comeBack(); await page.waitForTimeout(2600); check(await loud(), 'no sound when the phone says it is on but it is not');
  await page.evaluate(() => ac.suspend()); await page.waitForTimeout(1200); check(await loud(), 'no sound after it was cut off during play');
});
await test('every sound opens, every name the game asks for exists, and each map has its own background', async page => {
  const names = fs.readdirSync(dir + 'js').filter(f => f !== 'sounds.js').flatMap(f => [...fs.readFileSync(dir + 'js/' + f, 'utf8').matchAll(/(?:(?:sfx|tune)\(|keep\('\w+', )'(\w+)'[,)]/g)].map(m => m[1]));
  const bad = await page.evaluate(async names => {
    const ok = n => HOW[n] ? Array.from({ length: HOW[n] }, (_, i) => n + (i + 1)).every(k => SND[k]) : !!SND[n], bad = [...new Set(names)].filter(n => !ok(n));
    for (const v of Object.values(FLYBY)) for (const n of [v[0], v[2]]) if (n && n !== 'whooshing' && !ok(n)) bad.push('overhead ' + n); for (const n of Object.keys(PLACES)) if (!ok(n)) bad.push('place ' + n); for (const l of Object.values(AFAR)) for (const [n] of l) if (!ok(n)) bad.push('afar ' + n);
    for (const p in PlanetSim.PLANETS) if (!SND['bg' + p]) bad.push('no background for map ' + p);
    for (const n in SND) want(n); for (let i = 0; i < 400 && Object.keys(SND).some(n => !packed[n]); i++) await new Promise(r => setTimeout(r, 50)); for (const n in SND) if (!packed[n]) bad.push('will not open: ' + n); else if (packed[n].duration < SND[n][0] - .002) bad.push('cut short: ' + n); return bad;
  }, names);
  check(names.length > 25, 'the sounds are not wired in'); check(!bad.length, bad.slice(0, 5).join(', '));
});
await test('the sound button silences everything, and turns it back on', async page => {
  await page.evaluate(() => store.set('an-tut', '1')); await page.tap('#mset'); await page.tap('#setclose'); await page.evaluate(() => { start(10); game.gl.render = () => {}; });
  /* the landing plays in real time, and a busy build machine can take well over half a minute to draw it */
  await page.waitForFunction(() => mode === 'play' && going.size > 1, null, { timeout: 100000 }).catch(async () => { throw new Error('the game or its sounds did not start: ' + await page.evaluate(() => `${mode}, ${going.size} sounds going, sound engine ${ac && ac.state}`)); });
  const level = () => page.evaluate(async () => { const an = ac.createAnalyser(); bus.connect(an); let top = 0; for (let k = 0; k < 25; k++) { popSound(); await new Promise(ok => setTimeout(ok, 30)); const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); for (const v of d) top = Math.max(top, Math.abs(v)); } return top; });
  check(await level() > .01, 'nothing playing in a game'); await page.evaluate(() => setMute(true)); await page.waitForTimeout(500); check(await level() < .001, 'still making a noise with the sound off'); await page.evaluate(() => setMute(false)); await page.waitForTimeout(400); check(await level() > .01, 'the sound did not come back on');
});
await test('the music picks up as the round goes on, and has its own switch', async page => {
  const files = fs.readdirSync(dir + 'music'), want = await page.evaluate(() => { store.set('an-tut', '1'); return { all: Object.keys(TUNES).flatMap(k => TUNES[k].map((_, i) => k + '-' + i + '.mp3')) }; });
  check(want.all.length === 5 && files.length === 5 && want.all.every(f => files.includes(f)), 'a tune is missing');
  const on = () => page.evaluate(() => tuneOn ? tuneOn.song + '-' + tuneOn.st : ''), until = (k, secs) => page.waitForFunction(k => (tuneOn ? tuneOn.song + '-' + tuneOn.st : '') === k && ac.currentTime >= (tuneOn ? tuneOn.at : 0), k, { timeout: secs * 1000 }).catch(async () => { throw new Error(`waited ${secs} s for ${k}: ` + JSON.stringify(await page.evaluate(() => ({ mode, over: sim.over, why: sim.why, t: sim.t, limit: sim.limit, on: tuneOn && tuneOn.st, ac: ac.state, now: ac.currentTime, at: tuneOn && tuneOn.at, files: Object.entries(tuneFiles).map(([k, v]) => k + (v ? '+' : '-')), crowd: sim.swarms[1].count })))); });
  const loud = () => page.evaluate(async () => { const an = ac.createAnalyser(); tunes.connect(an); let top = 0; for (let k = 0; k < 20; k++) { await new Promise(ok => setTimeout(ok, 40)); const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); for (const v of d) top = Math.max(top, Math.abs(v)); } return top; });
  await page.tap('#mset'); await page.tap('#setclose'); await until('visitors-0', 20); check(await loud() > .005, 'no music on the menu');
  await page.evaluate(() => { start(2); sim.swarms[1].stored = 90000; game.gl.render = () => {}; });      // too big for anyone to swallow while the test stands still
  await page.waitForFunction(() => mode === 'intro' && !tuneOn, null, { timeout: 10000 }); await page.waitForFunction(() => mode === 'play', null, { timeout: 30000 }); await until('visitors-0', 20);
  for (const [t, k] of [[46, 'visitors-1'], [96, 'visitors-2'], [146, 'visitors-3'], [196, 'visitors-4']]) { await page.evaluate(t => { clearInterval(window.holdClock); sim.t = t; window.holdClock = setInterval(() => { sim.t = t; }, 50); }, t); await until(k, 45); } check(await loud() > .005, 'no music in the last 45 seconds');
  /* the clock is held at each point, so a slow computer cannot run out of round while it waits for the next bar */
  await page.evaluate(() => sim.more(120)); await until('visitors-3', 45);
  await page.evaluate(() => setMute(true)); await page.waitForTimeout(400); check(await loud() > .005, 'turning the sound effects off stopped the music'); await page.evaluate(() => setMusic(false)); await page.waitForTimeout(1500); check(await on() === '' && await loud() < .001, 'the music switch did not stop the music');
  await page.evaluate(() => { setMute(false); setMusic(true); }); await until('visitors-3', 45); await page.evaluate(() => { clearInterval(window.holdClock); goMenu(); }); await until('visitors-0', 20);
});
await test('menus open and stay on screen', async page => {
  for (const [open, panel, close] of [['mset', 'settings', 'setclose'], ['mstore', 'store', 'lkclose'], ['mcash', 'space cash', 'lkclose'], ['mboard', 'board', 'lbclose'], ['mgoals', 'missions', 'glclose'], ['mhow', 'how to play', 'hoclose']]) {
    await page.evaluate(id => document.getElementById(id).click(), open);
    await page.waitForTimeout(600);
    const wide = await page.evaluate(() => document.scrollingElement.scrollWidth);
    check(wide <= 390, `${panel} is wider than the screen (${wide}px)`);
    await page.evaluate(id => document.getElementById(id).click(), close);
  }
  /* the Store: every pack has its logo and planets, the three cash packs are there, and nothing hangs over an edge. The planets are in Missions */
  await page.evaluate(() => { document.getElementById('mstore').click(); document.getElementById('shb-maps').click(); }); await page.waitForTimeout(900);
  const maps = await page.evaluate(() => ({ n: document.querySelectorAll('.pk').length, broken: [...document.querySelectorAll('.pk img')].filter(i => !i.naturalWidth).map(i => i.getAttribute('src')), over: [...document.querySelectorAll('.pk small')].filter(e => e.getBoundingClientRect().right > e.parentElement.querySelector('.gbuy,em').getBoundingClientRect().left + 2 || e.scrollHeight > 40).map(e => e.textContent), same: !document.getElementById('shlock').offsetHeight }));
  check(maps.n === 6 && !maps.broken.length && !maps.over.length && maps.same, 'the Maps tab is wrong: ' + JSON.stringify(maps));
  check(await page.evaluate(() => { document.getElementById('cashadd').click(); return document.querySelectorAll('.cs .gbuy').length === 3 && !document.getElementById('shmaps').offsetHeight; }), 'the Space Cash tab should have three packs');
  await page.evaluate(() => { document.getElementById('lkclose').click(); store.set('an-locked', '1'); document.getElementById('mgoals').click(); document.querySelector('#gltabs [data-t=pla]').click(); });
  check(await page.evaluate(() => document.querySelectorAll('.galist li').length) === PLANETS.length, 'the Planets tab should list every planet'); check(await page.evaluate(() => { const t = document.getElementById('gltabs'); return t.scrollWidth <= t.clientWidth + 1 && [...t.children].every(b => b.scrollWidth <= b.clientWidth + 1); }), 'the Missions tabs do not fit');
  check(await page.evaluate(() => { document.querySelector('.gosee').click(); const ok = document.getElementById('goalsp').classList.contains('hide') && !!document.getElementById('shmaps').offsetHeight; document.getElementById('lkclose').click(); store.set('an-locked', ''); return ok; }), 'In the Store should open the Maps tab');
  /* the test version's map list: every planet is on it and can be reached */
  await page.evaluate(() => { document.getElementById('mset').click(); document.getElementById('tpick').click(); });
  const picker = await page.evaluate(() => { const L = document.getElementById('maplist'), r = L.getBoundingClientRect(), b = [...L.querySelectorAll('button')]; return { top: r.top, over: r.bottom - innerHeight, n: b.length - 1, wide: b.filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent) }; });
  check(picker.top >= 0 && picker.over <= 0, `the map list goes off the screen (${JSON.stringify(picker)})`); check(picker.n === PLANETS.length, `only ${picker.n} maps on the list`); check(!picker.wide.length, `map names cut off: ${picker.wide}`);
  await page.evaluate(() => document.getElementById('maplist').classList.add('hide'));
  await page.evaluate(() => { document.getElementById('mset').click(); document.getElementById('howbtn').click(); document.getElementById('hoclose').click(); document.getElementById('setclose').click(); });
});

for (const planet of PLANETS) await test(`map ${planet} plays through to the results`, async page => {
  await page.evaluate(p => { localStorage.setItem('an-tut', '1'); const G = window.game; G.halt(); G.choose(p); G.start(); }, planet); await page.evaluate(() => { ADS.ready = false; });
  const bare = await page.evaluate(() => [...new Set(window.game.sim.props.filter(p => !(p.look in shapes)).map(p => p.kind))]);
  check(!bare.length, `nothing drawn for: ${bare.join(', ')}`);
  const mid = await play(page, 40);
  check(mid.mode === 'play', `expected to be playing, was ${mid.mode}`);
  check(mid.count > 2, `only ${mid.count} gathered in 40 seconds`);   // the balance itself is checked in rules.mjs
  check(await page.evaluate(() => window.game.sim.TUNE.time) === 240, 'a game should be four minutes');
  await page.evaluate(() => { const S = window.game.sim; S.t = S.TUNE.time - S.TUNE.rush.time; });
  await play(page, 4);
  check(await page.evaluate(() => /^(\d+\/\d+|Full!)$/.test(document.getElementById('held').textContent)), 'the carry limit should stay on in the last 45 seconds');
  await page.evaluate(() => { const S = window.game.sim; S.swarms[1].stored += 2500; S.t = S.TUNE.time - .1; });
  await play(page, 5);
  await page.waitForFunction(() => !document.getElementById('end').classList.contains('hide'), null, { timeout: 45000 }).catch(() => { throw new Error('the results screen never appeared'); });
});

await test('every locker item can be worn and played with', async page => {
  await page.evaluate(() => { localStorage.setItem('an-cash', '9999999'); localStorage.setItem('an-xp', '9999999'); localStorage.setItem('an-tut', '1'); localStorage.setItem('an-three', JSON.stringify({ 1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 10, 7: 10, 8: 10 })); localStorage.setItem('an-runbest', '99'); document.getElementById('mstore').click(); });
  const wide = await page.evaluate(() => { for (const tab of document.querySelectorAll('#lktabs button')) { tab.click(); const ids = [...document.querySelectorAll('#lkgrid [data-id]')].map(b => b.dataset.id); for (const id of ids) { document.querySelector(`#lkgrid [data-id="${id}"]`).click(); document.getElementById('lkbuy').click(); if (!document.querySelector(`#lkgrid [data-id="${id}"]`).classList.contains('worn')) throw new Error('could not wear ' + tab.dataset.t + ' ' + id); } } return document.scrollingElement.scrollWidth; });
  check(wide <= 390, `locker is wider than the screen (${wide}px)`);
  await page.evaluate(() => { document.getElementById('lkclose').click(); const G = window.game; G.halt(); G.choose(1); G.start(); });
  await play(page, 15);
});

await test('the red dot on Missions shows what it is about', async page => {
  const got = await page.evaluate(() => {
    const day = new Date().toDateString(), out = [], dot = () => { const d = document.getElementById('goaldot'); return d.classList.contains('hide') ? 0 : +d.textContent; }, rows = () => [...document.querySelectorAll('#gllist .glrow')], fresh = () => rows().filter(r => r.querySelector('.glnew')).length, tab = () => document.querySelector('#gltabs .on').dataset.t, tabDot = t => +(document.querySelector(`#gltabs [data-t=${t}] i`)?.textContent || 0), click = q => document.querySelector(q).click();
    jset('an-mis', { day, list: [{ id: 'crews', have: 5, done: false }, { id: 'halls', have: 0, done: false }, { id: 'hyp', have: 0, done: false }] });
    goalsAfter({ hyp: 250, crews: 3, halls: 2, mega: 0, secs: 240, sweep: false, streak: 1, finds: 0, win: true, planet: 1, score: 900 });
    out.push(['home', dot()]); click('#mgoals'); out.push(['opened', tab(), fresh(), rows()[0].classList.contains('done'), dot(), tabDot('mis'), tabDot('ach')]);
    click('#gltabs [data-t=ach]'); out.push(['awards', fresh(), rows().slice(0, fresh()).every(r => r.classList.contains('fresh')), dot(), tabDot('ach')]); click('#glclose'); click('#mgoals'); click('#gltabs [data-t=ach]'); out.push(['again', fresh(), dot()]); click('#glclose'); return out;
  });
  const [home, opened, awards, again] = got, n = home[1] - 1; check(n > 0 && opened[1] === 'mis' && opened[2] === 1 && opened[3] && opened[4] === n && !opened[5] && opened[6] === n, 'opening from the dot is wrong: ' + JSON.stringify(got));
  check(awards[1] === n && awards[2] && !awards[3] && !awards[4] && !again[1] && !again[2], 'the new awards are wrong: ' + JSON.stringify(got));
});
await test('a finished game counts towards goals, and a backup can be restored', async page => {
  let saved = null;
  await page.route('https://*.supabase.co/**', r => { const fn = r.request().url().split('/').pop(); if (fn === 'save_backup') { saved = r.request().postDataJSON().p_data; return r.fulfill({ status: 204, body: '' }); } r.fulfill({ json: fn === 'load_backup' ? saved : [] }); });
  await page.evaluate(() => { localStorage.setItem('an-tut', '1'); ADS.ready = false; const G = window.game; G.halt(); G.choose(1); G.start(); });
  await play(page, 40);
  await page.evaluate(() => { const S = window.game.sim; S.swarms[1].stored += 2500; S.t = S.TUNE.time - .1; });
  await play(page, 5);
  await page.waitForFunction(() => !document.getElementById('end').classList.contains('hide'), null, { timeout: 45000 });
  await page.waitForSelector('#prize:not(.hide)', { timeout: 30000 }).catch(() => { throw new Error('the first win should show its award card'); });
  await page.waitForFunction(() => document.getElementById('prize').classList.contains('hide'), null, { timeout: 30000 });
  const got = await page.evaluate(() => { document.getElementById('mgoals').click(); document.querySelector('#gltabs [data-t=mis]').click(); const missions = document.querySelectorAll('#gllist .glrow').length; document.querySelector('#gltabs [data-t=ach]').click(); const awards = document.querySelectorAll('#gllist .glrow.done').length; document.querySelector('#gltabs [data-t=sta]').click(); const stats = document.getElementById('gllist').textContent; document.getElementById('glclose').click(); document.getElementById('mset').click(); document.getElementById('bkmake').click(); return { missions, awards, stats }; });
  check(got.missions === 3, `expected 3 daily missions, saw ${got.missions}`);
  check(got.awards >= 1, 'winning a first game should earn an award');
  check(got.stats.includes('Games played1'), 'the stats did not count the game');
  await page.waitForFunction(() => document.getElementById('bkcode').textContent.length === 19, null, { timeout: 10000 });
  const before = await page.evaluate(() => { const cash = localStorage.getItem('an-cash'), code = document.getElementById('bkcode').textContent; localStorage.setItem('an-cash', '1'); document.getElementById('bkin').value = code; document.getElementById('bkload').click(); document.getElementById('bkload').click(); return cash; });
  await page.waitForTimeout(2500);
  await page.waitForFunction(() => window.game && !document.getElementById('boot'), null, { timeout: 60000 });
  check(await page.evaluate(() => localStorage.getItem('an-cash')) === before, 'restoring did not bring the Space Cash back');
});

await test('the number that counts people up never gets big, even with a whole crew at once', async page => {
  await page.setViewportSize({ width: 320, height: 640 }); await page.evaluate(() => { store.set('an-tut', '1'); const G = window.game; G.halt(); G.choose(1); G.start(); }); await play(page, 6);
  const most = await page.evaluate(() => { swept = 0; let wide = 0, tall = 0; for (const n of [40, 160, 800]) { for (let i = 0; i < n; i++) sweepAdd(); const b = SWEEP.firstChild; for (const a of b.getAnimations()) a.currentTime = 1; const r = b.getBoundingClientRect(); wide = Math.max(wide, r.width); tall = Math.max(tall, r.height); } return { text: SWEEP.firstChild.textContent, wide: Math.round(wide), tall: Math.round(tall), running: SWEEP.firstChild.getAnimations().length }; });
  check(most.text === '+1000' && most.running <= 2 && most.wide < 170 && most.tall < 62, 'the number is too big: ' + JSON.stringify(most));
});
await test('a hidden thing sparkles and chimes once when you come close', async page => {
  await page.evaluate(() => { localStorage.setItem('an-tut', '1'); localStorage.setItem('an-name', 'Tester'); const G = window.game; G.halt(); G.choose(1); G.start(); }); await play(page, 4);
  const got = await page.evaluate(() => {
    const me = sim.swarms[1], l = me.lead * 3, f = sim.finds[0], real = window.tune, u = f.d, side = Math.abs(u[1]) < .9 ? [u[2], 0, -u[0]] : [0, -u[2], u[1]], m = Math.hypot(...side), put = far => { const q = u.map((v, k) => v * R + side[k] / m * far), g = R / Math.hypot(...q); for (let k = 0; k < 3; k++) sim.P[l + k] = me.c[k] = q[k] * g; findStep(); };
    put(40); const away = !!f.by; put(12); const near = f.by, heard = f.heard; put(40); put(12); return { away, near, once: f.heard === heard || clockT - heard < 15, left: !f.got };
  });
  check(!got.away && got.near && got.once && got.left, 'the hint is wrong: ' + JSON.stringify(got));
});

await test('a planet is only 100% mastered by doing everything in one game', async page => {
  await page.evaluate(() => { localStorage.setItem('an-tut', '1'); localStorage.setItem('an-name', 'Tester'); localStorage.setItem('an-stars', JSON.stringify({ 1: 3 })); });
  const go = async n => { await page.evaluate(() => { const G = window.game; G.halt(); G.choose(1); G.start(); }); await play(page, 6); await page.evaluate(n => { const me = sim.swarms[1], l = me.lead * 3; for (const f of sim.finds.slice(0, n)) { for (let i = 0; i < 3; i++) sim.P[l + i] = f.p[i]; game.tick(1 / 60); } RS.crews = 2; RS.caught = 300; for (const q of sim.stations) if (q.alive) { q.alive = false; sim.fell++; } me.stored += 900; sim.ask = null; sim.t = sim.limit - .02; for (let i = 0; i < 20 && !sim.over; i++) game.tick(1 / 60); }, n); await page.waitForFunction(() => mode === 'end', null, { timeout: 15000 }); await page.waitForTimeout(300); return page.evaluate(() => ({ full: fullDone(), best: findBest()[1], shown: document.querySelectorAll('#endfinds .got').length, all: document.querySelectorAll('#endfinds .fdi').length, count: document.querySelector('#finds b').textContent, stars: prog.stars()[1], hats: threes()[1] })); };
  const start = await page.evaluate(() => { localStorage.setItem('an-full', '[2]'); const s = prog.stars(); localStorage.setItem('an-full', '[]'); return [s[1], s[2]].join(); }); check(start === '3,5', 'planets mastered before there were five stars should have all five: ' + start);
  const table = await page.evaluate(() => { const was = sim, out = [[1, 1, 2, 0], [1, 1, 1, 2], [1, 1, 2, 3], [1, 1, 3, 5], [1, 0, 0, 5], [0, 1, 2, 5]].map(([w, h, c, n]) => { sim = { found: n, finds: Array(5) }; return starsNow(!!w, !!h, c).filter(Boolean).length; }).join(); sim = was; return out; }); check(table === '3,2,4,5,3,0', 'the five stars are counted wrong: ' + table);
  const four = await go(4); check(four.stars === 4, 'four of the hidden five should be four stars, not ' + four.stars); check(!four.full.length && four.best === 4 && four.shown === 4 && four.all === 5 && four.count === '4/5', 'four of five should not be 100%: ' + JSON.stringify(four));
  const five = await go(5); check(five.stars === 5 && five.hats === four.hats + 1, 'everything in one game should be five stars: ' + JSON.stringify(five)); check(five.full.join() === '1' && five.best === 5 && five.shown === 5, 'all five with a win, the halls and a crew should be 100%: ' + JSON.stringify(five));
  await page.waitForFunction(() => /100% mastered/.test(document.getElementById('prize').innerText), null, { timeout: 60000 });
  check(await page.evaluate(() => { glTab = 'pla'; goalsPaint(); return document.querySelectorAll('.galist .full i.on').length === 5 && /100% mastered/.test(document.querySelector('.galist').textContent); }), 'the planet should show five stars and 100% mastered');
});
await test('long-term awards: anything already done is paid once when they arrive, and the list fits', async page => {
  const easy = await page.evaluate(() => ['first', 'crowd', 'stadium', 'hungry', 'land', 'gotcha', 'streak', 'tourist', 'perfect', 'overlord', 'house0', 'score0', 'feast0'].map(id => AWARDS.find(a => a.id === id).pay).reduce((a, b) => a + b)); check(easy <= 1200, 'the awards a good player gets in four games should not buy anything by themselves: ' + easy);
  await page.evaluate(() => { for (const [k, v] of Object.entries({ 'an-games': '95', 'an-wins': '70', 'an-cash': '1000', 'an-ach': '["first","overlord"]', 'an-stats': JSON.stringify({ hyp: 64249, crews: 137, halls: 174, mega: 62, streak: 15 }) })) localStorage.setItem(k, v); }); await page.reload(); await page.waitForFunction(() => window.game && !document.getElementById('boot'), null, { timeout: 60000 });
  const a = await page.evaluate(() => { const c = prog.cash, n = jget('an-ach', []).length; awardCheck(); return { c, n, again: prog.cash, ids: new Set(AWARDS.map(q => q.id)).size, all: AWARDS.length, broken: AWARDS.filter(q => !(q.need > 0) || !(q.pay > 0) || !Number.isFinite(+q.have(stats()))).map(q => q.id) }; });
  check(a.n > 8 && a.c > 1000 && a.again === a.c, 'the new awards were not paid once: ' + JSON.stringify(a)); check(a.ids === a.all && a.all > 60 && !a.broken.length, 'an award is broken or repeated: ' + a.broken);
  const wide = await page.evaluate(() => { document.getElementById('mgoals').click(); document.querySelector('#gltabs [data-t=ach]').click(); const L = document.getElementById('gllist'); return { rows: L.querySelectorAll('.glrow').length, over: [...L.querySelectorAll('.glrow')].some(e => e.scrollWidth > e.clientWidth + 1), page: document.documentElement.scrollWidth }; });
  check(wide.rows === a.all && !wide.over && wide.page <= 390, 'the awards list does not fit: ' + JSON.stringify(wide));
});
await test('after a game it shows something new you can afford, and the Store opens on it', async page => {
  await page.evaluate(() => { for (const [k, v] of Object.entries({ 'an-tut': '1', 'an-name': 'Tester', 'an-cash': '9000', 'an-games': '9', 'an-wins': '4', 'an-asked': '9' })) store.set(k, v); jset('an-ach', AWARDS.map(a => a.id)); });
  const over = async () => { await page.evaluate(() => { const m = missions(); m.list.forEach(q => q.done = true); jset('an-mis', m); ADS.ready = false; const G = window.game; G.halt(); G.choose(1); G.start(); }); await play(page, 12); await page.evaluate(() => { sim.swarms[1].stored += 900; count2.played = 1; sim.ask = null; sim.t = sim.limit - .1; }); await play(page, 5); await page.waitForFunction(() => count2.timer, null, { timeout: 60000 }); return page.evaluate(() => $('endstore').classList.contains('hide') ? '' : $('endstore').innerText); };
  const one = await over(); check(/you can afford/i.test(one) && /party hat/i.test(one), 'the results should show a hat to buy: ' + one);
  await page.click('#endstore'); await page.waitForTimeout(900); const there = await page.evaluate(async () => { const t = count2.t; await new Promise(r => setTimeout(r, 900)); return { hat: lkSel.hat, buy: $('lkbuy').innerText, held: Math.abs(count2.t - t) < .3 }; }); check(there.hat === 'party' && /buy/i.test(there.buy) && there.held, 'the Store should open on that hat, with the next game waiting: ' + JSON.stringify(there));
  await page.evaluate(() => storeClose()); check(await page.evaluate(() => mode === 'end' && $('endstore').classList.contains('hide')), 'once looked at, it should go'); check(await over() === '', 'it should not nag about the same things'); await page.evaluate(() => { prog.cash = 15500; }); check(/stealth/i.test(await over()), 'more cash should bring it back with something new');
});
await test('nothing is drawn behind the home screen or the Store, and the planet comes back afterwards', async page => {
  await page.evaluate(() => { store.set('an-tut', '1'); const G = window.game; G.choose(1); G.start(); }); await page.waitForFunction(() => mode === 'play', null, { timeout: 60000 });
  const drawn = () => page.evaluate(async () => { const was = gl.info.render.frame; await new Promise(r => setTimeout(r, 1500)); return { n: gl.info.render.frame - was, seen: getComputedStyle($('view')).visibility }; });
  const play1 = await drawn(); check(play1.n > 2 && play1.seen === 'visible', 'the game should be drawn while you play: ' + JSON.stringify(play1)); await page.evaluate(() => goMenu()); await page.waitForTimeout(400); const home = await drawn(); check(home.n === 0 && home.seen === 'hidden', 'the planet is still drawn behind the home screen: ' + JSON.stringify(home));
  await page.evaluate(() => { game.choose(2); game.start(); }); await page.waitForFunction(() => mode === 'play', null, { timeout: 60000 }); const again = await drawn(); check(again.n > 2 && again.seen === 'visible', 'the planet did not come back: ' + JSON.stringify(again));
});
await test('the results and the pause page are drawn less often, the badge fits, and losing the graphics pauses the game', async page => {
  await page.evaluate(() => { store.set('an-tut', '1'); ADS.ready = false; const G = window.game; G.halt(); G.choose(2); G.start(); }); await play(page, 10);
  const r = await page.evaluate(async () => { const G = window.game, out = {}; let n = 0; const real = gl.render; gl.render = () => { n++; }; const count = secs => { n = 0; for (let i = 0; i < 60 * secs; i++) G.tick(1 / 60); return n / secs; };
    out.play = count(1); logErr = () => {}; gl.domElement.dispatchEvent(new Event('webglcontextlost', { cancelable: true })); out.lost = mode; out.rest = count(2); resume(); out.back = mode; sim.swarms[1].stored += 900; RS.caught = 900; sim.t = sim.limit - .01; G.tick(1 / 60); gl.render = real; return out; });
  check(r.play === 60 && r.lost === 'rest' && r.back === 'play' && r.rest > 2 && r.rest < 8, 'the pause page is drawn at the wrong rate: ' + JSON.stringify(r));
  await page.waitForFunction(() => mode === 'end', null, { timeout: 30000 }); await page.waitForFunction(() => { if (!document.getElementById('prize').classList.contains('hide')) document.getElementById('prize').click(); return document.getElementById('newbest').className === 'on'; }, null, { timeout: 60000, polling: 200 });
  const n = await page.evaluate(() => { let n = 0; const real = gl.render; gl.render = () => { n++; }; for (let i = 0; i < 300; i++) window.game.tick(1 / 60); n = 0; for (let i = 0; i < 120; i++) window.game.tick(1 / 60); gl.render = real; return n / 2; }); check(n > 20 && n <= 32, 'the results should be drawn about 30 times a second, not ' + n);
  for (const [w, h] of [[320, 568], [360, 780], [412, 915]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(500); await page.evaluate(() => document.getElementById('newbest').getAnimations().forEach(a => a.finish())); const b = await page.evaluate(() => { const q = document.getElementById('newbest').getBoundingClientRect(); return [q.left, q.right, innerWidth].map(Math.round); }); check(b[0] > 0 && b[1] <= b[2], `the New best badge goes off a ${w} wide screen: ` + b); }
});
await test("the phone's Back button closes the page on top, pauses a game, and otherwise leaves the app", async page => {
  const steps = await page.evaluate(async () => { const wait = t => new Promise(r => setTimeout(r, t)), hid = id => document.getElementById(id).classList.contains('hide'), click = id => document.getElementById(id).click(), out = []; store.set('an-tut', '1'); await wait(2500); out.push(['home', backKey(), 1]);
    for (const [open, page] of [['mset', 'setscreen'], ['mhow', 'howto'], ['mstore', 'locker'], ['mgoals', 'goalsp']]) { click(open); await wait(500); const was = !hid(page); out.push([page, was && backKey(), hid(page)]); await wait(200); }
    click('mboard'); await wait(600); const was = !hid('lbscreen'); out.push(['top 10', was && backKey(), hid('lbscreen')]); out.push(['home again', backKey(), 1]); game.halt(); game.choose(1); game.start(); return out; });
  await play(page, 10); steps.push(...await page.evaluate(() => [['playing', backKey(), mode === 'rest'], ['paused', backKey(), mode === 'rest']]));
  const want = { home: 0, 'home again': 0, paused: 0 }; for (const [name, did, shut] of steps) check(did === (want[name] ?? 1) && shut, `Back did the wrong thing on ${name}: ` + JSON.stringify(steps));
});
await test('signs over crews stay below the clock, and the numbers at the edge never hide behind an arrow', async page => {
  await page.evaluate(() => { store.set('an-tut', '1'); const G = window.game; G.halt(); G.choose(3); G.start(); }); await play(page, 6);
  const r = await page.evaluate(() => { const G = window.game, real = gl.render, clock = performance.now.bind(performance); let now = clock(); performance.now = () => now; gl.render = () => {}; for (let i = 0; i < 60 * 24; i++) sim.step(1 / 60); sim.events.length = 0; let over = 0, n = 0, longest = 0; const run = {}, box = e => e.getBoundingClientRect(), vis = e => !e.classList.contains('hide');
    for (let f = 0; f < 1200; f++) { now += 1000 / 60; G.steer([Math.sin(f / 90), Math.cos(f / 140)]); if (sim.swarms[1].alive && f % 200 === 0) sim.swarms[1].stored += 60; G.tick(1 / 60); sim.t = Math.min(sim.t, 200); if (f < 60) continue; const top = box(document.getElementById('top')).bottom, el = [...peeks.filter(Boolean), ...ways].map((e, i) => vis(e) && [i, box(e)]).filter(Boolean);
      if (f % 5 === 0) for (const t of tags) if (t && vis(t) && !t.classList.contains('mine') && box(t).top < top - 4) over++; for (let i = 0; i < el.length; i++) for (let j = i + 1; j < el.length; j++) { const [x, a] = el[i], [y, b] = el[j], k = x + ' ' + y; n++; const hid = Math.min(a.right, b.right) - Math.max(a.left, b.left) > 14 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 14; run[k] = hid ? (run[k] || 0) + 1 : 0; longest = Math.max(longest, run[k]); } }
    performance.now = clock; gl.render = real; return { n, longest, over }; });
  check(r.longest < 36 && r.over < 6, 'markers cover each other or the clock: ' + JSON.stringify(r));      // sliding past each other for a moment is fine
});
await test('only what can be seen is drawn, and the picture is exactly the same as drawing everything', async page => {
  for (const map of [3, 4]) {
    await page.evaluate(map => { store.set('an-tut', '1'); if (mode !== 'menu') goMenu(); const G = window.game; stop = false; G.choose(map); G.start(); }, map); await page.waitForFunction(() => mode === 'play', null, { timeout: 90000 });
    const r = await page.evaluate(() => { stop = true; const real = gl.render, ctx = gl.getContext(), w = gl.domElement.width, h = gl.domElement.height, A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4), out = { tested: 0, odd: 0, some: 0, all: 0, far: 0 }; gl.render = () => {};
      for (let i = 0; i < 60 * 24; i++) sim.step(1 / 60); sim.events.length = 0;
      const look = () => { real.call(gl, scene, cam); out.some += gl.info.render.triangles; ctx.readPixels(0, 0, w, h, ctx.RGBA, ctx.UNSIGNED_BYTE, A);
        for (const m of propMeshes) { const v = m.view; v.instanceMatrix.array.set(m.instanceMatrix.array); v.instanceColor.array.set(m.instanceColor.array); v.slots.fill(-1); v.count = m.count; v.visible = true; for (const a of [v.instanceMatrix, v.instanceColor]) { a.clearUpdateRanges(); a.needsUpdate = true; } }
        real.call(gl, scene, cam); out.all += gl.info.render.triangles; ctx.readPixels(0, 0, w, h, ctx.RGBA, ctx.UNSIGNED_BYTE, B); let d = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) d++; out.odd = Math.max(out.odd, d); out.tested++; };
      for (let f = 0; f < 480 && sim.swarms[1].alive; f++) { window.game.steer([Math.sin(f / 90), 1]); window.game.tick(1 / 60); out.far = Math.max(out.far, lights.reduce((a, l) => a + l.count, 0)); if (f % 60 === 0) look(); }
      mode = 'end'; far = 1; for (let f = 0; f < 60; f++) { resting = 1; window.game.tick(1 / 30); if (f % 30 === 0) look(); } mode = 'play'; gl.render = real; stop = false; return out; });
    check(r.tested > 5 && r.odd < 9 && r.some < r.all * .5, `scenery is missing or too much is drawn on map ${map}: ` + JSON.stringify(r)); check(r.far > 0, 'nobody far away uses the light copy');
  }
  const kinds = await page.evaluate(() => people.map(m => { const g = m.geometry, l = lighter(g.parts), n = glue(l).index.count / g.index.count; g.computeBoundingBox(); const q = glue(l); q.computeBoundingBox(); return { n, taller: Math.abs(q.boundingBox.max.y - g.boundingBox.max.y) }; })); check(kinds.every(k => k.n < .6 && k.taller < .04), 'the light copies are not light, or a different size: ' + JSON.stringify(kinds));
});
await test('the screen stays on for a game and can go dark on the menus, the Store and the pause page', async page => {
  const r = await page.evaluate(async () => { const said = [], wait = t => new Promise(r => setTimeout(r, t)); window.AndroidPhone = { awake: on => said.push(on), exits: () => '' }; awakeIs = null; store.set('an-tut', '1'); ADS.ready = false; const last = async () => { await wait(300); return said[said.length - 1]; }, out = {}; out.home = await last(); storeOpen('lock'); out.store = await last(); storeClose();
    game.choose(1); game.start(); for (let i = 0; i < 300 && mode !== 'play'; i++) await wait(100); out.play = await last(); pause(); out.paused = await last(); resume(); out.again = await last(); count2.played = 1; sim.t = sim.limit - .01; for (let i = 0; i < 400 && !count2.timer; i++) { await wait(100); if (!document.getElementById('prize').classList.contains('hide')) document.getElementById('prize').click(); for (const b of document.querySelectorAll('button')) if (/^(Close|Maybe later)$/.test(b.textContent.trim()) && b.offsetWidth) b.click(); }
    out.counting = await last(); nextStop(); out.results = await last(); goMenu(); out.menu = await last(); delete window.AndroidPhone; return { ...out, times: said.length }; });
  check(!r.home && !r.store && r.play === true && r.paused === false && r.again === true && r.counting === true && r.results === false && r.menu === false && r.times < 10, 'the screen is kept on at the wrong times: ' + JSON.stringify(r));
});
await test('the report still knows what happened after a crash', async page => {
  await page.evaluate(() => { const G = window.game; store.set('an-tut', '1'); G.halt(); G.choose(1); G.start(); logErr('error', 'test trouble', 'x\n at somewhere'); }); await page.waitForTimeout(4600); await page.evaluate(() => { store.set = () => {}; });      // as if the app had been killed there and then
  await page.reload(); await page.waitForFunction(() => window.game && !document.getElementById('boot'), null, { timeout: 60000 });
  const r = await page.evaluate(() => report()); check(/STOPPED WITHOUT WARNING/.test(r) && /test trouble/.test(r) && /building Earth-ish/.test(r) && /longest frame/.test(r), 'the last game is missing from the report: ' + r.slice(-700));
});
await test('every game raises your level, and levels open things in the Store', async page => {
  const maths = await page.evaluate(() => { const bad = []; for (let n = 1; n < 300; n++) { if (lvOf(lvAt(n)) !== n) bad.push(n); if (n > 1 && lvOf(lvAt(n) - 1) !== n - 1) bad.push(-n); } const empty = []; for (let n = 2; n <= 50; n++) if (!lvOpens(n).length) empty.push(n); return { bad, empty, four: lvOf(6962), one: lvNow(), above: Object.values(LVNEED).filter(n => n > 50).length, free: Object.keys(SHOP).every(t => Object.keys(SHOP[t]).some(i => SHOP[t][i].price > 0 && lvNeed(t, i) === 1)), wrong: Object.keys(LVNEED).filter(k => { const [t, i] = k.split(':'); return SHOP[t][i].earn || SHOP[t][i].sku; }) }; });
  check(!maths.bad.length && !maths.empty.length && maths.one === 1 && maths.four === 3 && !maths.above && maths.free && !maths.wrong.length, 'the levels do not add up: ' + JSON.stringify(maths));
  /* locked until the level, then bought with cash as before, and anything already bought stays */
  const shop = await page.evaluate(() => { prog.cash = 90000; jset('an-own', ['none', 'classic', 'duck']); storeOpen('lock'); lkShow('hat'); const pickIt = id => document.querySelector(`#lkgrid [data-id=${id}]`).click(), buy2 = document.getElementById('lkbuy'); pickIt('cake'); const shut = [buy2.disabled, buy2.textContent, document.querySelector('#lkgrid [data-id=cake]').textContent]; lkBuy(); const kept = has('hat', 'duck') && !lvLocked('hat', 'duck'), sneaky = has('hat', 'cake'); store.set('an-xp', String(lvAt(lvNeed('hat', 'cake')))); lkPaint(); const open = [buy2.disabled, buy2.textContent]; lkBuy(); const got = has('hat', 'cake'), left = prog.cash; storeClose(); return { shut, kept, sneaky, open, got, left }; });
  check(shop.shut[0] && /Reach level \d+ to unlock/.test(shop.shut[1]) && /Level \d+/.test(shop.shut[2]) && shop.kept && !shop.sneaky, 'locked things should say which level they need: ' + JSON.stringify(shop)); check(!shop.open[0] && shop.got && shop.left === 55000, 'the right level should let you buy it with cash: ' + JSON.stringify(shop));
  /* a game played before levels existed counts, a game played now adds its score, and going up shows on the results */
  const old = await page.evaluate(() => { localStorage.removeItem('an-xp'); store.set('an-wins', '10'); jset('an-stats', { ...stats(), hyp: 9000, crews: 40, halls: 20 }); return xpNow(); }); check(old === 13000, 'earlier games should count: ' + old);
  await page.evaluate(() => { store.set('an-xp', String(lvAt(10) - 100)); store.set('an-tut', '1'); store.set('an-name', 'Tester'); ADS.ready = false; const G = window.game; G.halt(); G.choose(1); G.start(); }); await play(page, 12);
  await page.evaluate(() => { sim.swarms[1].stored += 2500; RS.caught = 640; sim.t = sim.limit - .1; }); await play(page, 5); await page.waitForSelector('#xprow.up', { timeout: 60000 }).catch(() => { throw new Error('going up a level never showed'); });
  const up = await page.evaluate(() => { const sc = +document.getElementById('score').textContent; return { row: document.getElementById('xprow').textContent, right: xpNow() === lvAt(10) - 100 + sc, sc }; }); check(/Level 1\d!/.test(up.row) && /Now in the Store/.test(up.row) && up.right, 'the level row is wrong: ' + JSON.stringify(up));
  /* the Top 10 shows levels when the server has them and still works when it doesn't */
  let has3 = false; await page.route('https://*.supabase.co/**', r => { const fn = r.request().url().split('/').pop(); if (fn === 'leaderboard_v3' && !has3) return r.fulfill({ status: 404, json: { code: 'PGRST202' } }); r.fulfill({ json: /^leaderboard/.test(fn) ? [1, 2, 3, 4].map(n => ({ rank: n, name: 'P' + n, score: 900 - n, me: false, hat: null, ...(has3 ? { level: 30 + n } : {}) })) : [] }); });
  const board = () => page.evaluate(async () => { lbShow(1); await new Promise(r => setTimeout(r, 900)); return [document.querySelectorAll('#lbrows li').length, [...document.querySelectorAll('#lbpod .xpb,#lbrows .xpb')].map(e => e.textContent).join()]; });
  const none = await board(); check(none[0] >= 1 && none[1] === '', 'the Top 10 should work before the database has levels: ' + none); has3 = true; await page.evaluate(() => { lbOld = false; }); const four = await board(); check(four[1].split(',').sort().join() === '31,32,33,34', 'the Top 10 should show levels: ' + four);
});
await test('the home screen buttons are clear of the logo, the character and each other', async page => {
  for (const [width, height] of [[320, 568], [360, 640], [360, 780], [390, 844], [412, 915]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(2500);
    const hits = await page.evaluate(() => {
      const ids = ['mstore', 'mgoals', 'mboard', 'mplay', 'mset', 'logo', 'hero', 'mhow', 'mlevel', 'mcash'], box = ids.map(id => [id, document.getElementById(id).getBoundingClientRect()]), out = [];
      const h = document.getElementById('hero').getBoundingClientRect(); if (Math.abs((h.left + h.right) / 2 - innerWidth / 2) > 9) out.push('the character is not in the middle');
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < box.length; j++) { const [a, p] = box[i], [b, q] = box[j]; if (p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom) out.push(a + ' over ' + b); }
      return out;
    });
    check(!hits.length, `at ${width}x${height}: ${hits.join(', ')}`);
  }
  /* a player with a fortune: the level, the cash and the two corner buttons still have a gap between them */
  for (const width of [320, 360]) { await page.setViewportSize({ width, height: 640 }); const gaps = await page.evaluate(() => { prog.cash = 1284500; paintCash(); const b = ['mlevel', 'mcash', 'mhow', 'mset'].map(id => document.getElementById(id).getBoundingClientRect()); return [1, 2, 3].map(i => Math.round(b[i].left - b[i - 1].right)); }); check(gaps.every(g => g >= 1), `at ${width} wide the top row is squashed: ${gaps}`); }
  /* phones with a camera cut-out push the top row down, and the logo has to follow. Its letters start 13% of the way down: above that there are only the two antennas in the middle */
  const cdp = await page.context().newCDPSession(page);
  for (const [width, height, top] of [[360, 780, 0], [360, 780, 28], [360, 780, 48], [390, 844, 59], [320, 568, 0]]) {
    await page.setViewportSize({ width, height }); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top } }); await page.waitForTimeout(600);
    const over = await page.evaluate(() => { dispatchEvent(new Event('resize')); const L = document.getElementById('logo'), t = L.offsetTop, w = L.offsetWidth, h = L.offsetHeight, x = innerWidth / 2 - w / 2, up = 7, out = [], parts = [[.4, 0, .6, .14], [.255, .13, .745, .56], [.01, .5, 1, 1]].map(p => [x + p[0] * w, t + p[1] * h - up, x + p[2] * w, t + p[3] * h]);
      for (const id of ['mhow', 'mset', 'mcash', 'mlevel', 'mstore']) { const e = document.getElementById(id), r = id === 'mcash' ? 0 : 4, a = [e.offsetLeft - r, e.offsetTop - r, e.offsetLeft + e.offsetWidth + r, e.offsetTop + e.offsetHeight + r]; if (parts.some(q => q[0] < a[2] && a[0] < q[2] && q[1] < a[3] && a[1] < q[3])) out.push(id); } return out; });
    check(!over.length, `at ${width}x${height} with a ${top}px cut-out the logo covers: ${over}`);
  }
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: {} });
  /* and they all behave alike */
  const alike = await page.evaluate(() => { const svg = id => getComputedStyle(document.querySelector('#' + id + ' svg')), all = ['mstore', 'mgoals', 'mboard', 'mhow', 'mset'], one = l => new Set(l).size === 1, sky = ['locker', 'goalsp', 'lbscreen', 'howto', 'setscreen'].map(id => getComputedStyle(document.getElementById(id)).backgroundImage);
    return { wiggle: one(all.map(id => svg(id).animation)), side: one(['mstore', 'mgoals', 'mboard'].map(id => svg(id).width + svg(id).marginTop)), corner: one(['mhow', 'mset'].map(id => svg(id).width + svg(id).marginTop)), sky: one(sky) }; });
  check(Object.values(alike).every(Boolean), 'the buttons or pages do not match: ' + JSON.stringify(alike));
});

/* buying things, with the pretend store the test version has */
await test('a map pack and Space Cash can be bought, each payment pays out once, and a refund takes the pack back', async page => {
  await page.evaluate(() => { store.set('an-tut', '1'); store.set('an-locked', '1'); store.set('an-cash', '100'); });
  check(await page.evaluate(() => !openMaps().includes(7)), 'a locked pack should not be in the tour');
  await page.waitForFunction(() => TILL.prices.pack_horror); await page.click('#mstore'); await page.click('#shb-maps'); await page.click('.gbuy[data-id=horror]'); await page.waitForFunction(() => openMaps().includes(7) && openMaps().includes(13), null, { timeout: 5000 }); check(await page.evaluate(() => document.querySelectorAll('.pk .got').length) === 1, 'the pack does not say Owned');
  await page.click('#shb-lock'); await page.evaluate(() => document.querySelector('#lkgrid [data-id=party]').click()); await page.click('#lkbuy'); await page.click('.gbuy[data-id=cash_small]'); await page.waitForFunction(() => prog.cash === 5100, null, { timeout: 5000 });
  check(await page.evaluate(() => { const t = jget('an-paid', [])[0]; appEvent({ type: 'cash', id: 'cash_small', token: t }); return prog.cash; }) === 5100, 'the same payment paid out twice');
  await page.click('#shb-lock'); await page.click('#lkbuy'); check(await page.evaluate(() => has('hat', 'party') && prog.cash === 100), 'could not spend what was bought');
  check(await page.evaluate(() => { appEvent({ type: 'owned', ids: [] }); return !openMaps().includes(7); }), 'a refunded pack should lock again');
  check(await page.evaluate(() => !/an-packs|an-paid/.test(saveData())), 'paid packs should not be in a backup code');
});
await test('hats have to be earned the hard way, get their own show after the game, and the Crown can be bought', async page => {
  await page.evaluate(() => { store.set('an-tut', '1'); store.set('an-name', 'Tester'); store.set('an-stars', JSON.stringify({ 1: 3 })); localStorage.removeItem('an-three'); ADS.ready = false; });
  check(await page.evaluate(() => threes()[1] === 1 && !has('hat', 'hardhat') && !has('hat', 'crown')), 'one good game should not be enough for a hat');
  await page.evaluate(() => { store.set('an-three', JSON.stringify({ 1: 4 })); store.set('an-run', String(CROWNRUN - 1)); store.set('an-runbest', String(CROWNRUN - 1)); const G = window.game; G.halt(); G.choose(1); G.start(); }); await play(page, 34); check(await page.evaluate(() => store.get('an-live')) === '1', 'a game in progress is not marked');
  await page.evaluate(() => { const S = window.game.sim; S.swarms[1].stored += 2500; S.fell = S.stations.length; RS.crews = 2; S.t = S.TUNE.time - .1; }); await play(page, 5);
  for (const [id, name] of [['hardhat', 'Council hard hat'], ['crown', 'Crown']]) {
    await page.waitForFunction(n => !document.getElementById('unlock').classList.contains('hide') && document.getElementById('ulname').textContent === n, name, { timeout: 60000 }); await page.waitForFunction(() => document.getElementById('unlock').classList.contains('worn'), null, { timeout: 30000 }); await page.waitForTimeout(700);
    const b = await page.evaluate(() => { const r = document.getElementById('ullater').getBoundingClientRect(); return [r.bottom, innerHeight]; }); check(b[0] <= b[1], 'the buttons are off the screen'); await page.click('#ulwear'); await page.waitForFunction(id => wear().hat === id, id, { timeout: 5000 });
  }
  check(await page.evaluate(() => jget('an-show', []).length === 0 && countOf('an-run') === CROWNRUN && CROWNRUN === 25 && threes()[1] === 5), 'the counts are wrong after the game');
  await page.evaluate(() => { store.set('an-live', '1'); }); check(await page.evaluate(() => runNow()) === 0, 'quitting a game should end the run');
  await page.evaluate(() => { store.set('an-runbest', '0'); goMenu(); }); check(await page.evaluate(() => !has('hat', 'crown') && wear().hat === 'none'), 'the Crown should be locked again');
  await page.waitForTimeout(300); await page.click('#mstore'); await page.waitForFunction(() => TILL.prices.hat_crown); await page.evaluate(() => { lkPaint(); document.querySelector('#lkgrid [data-id=crown]').click(); }); await page.click('#lkbuy'); await page.waitForFunction(() => document.getElementById('unlock').classList.contains('worn'), null, { timeout: 40000 }); await page.waitForTimeout(700); await page.click('#ulwear'); check(await page.evaluate(() => wear().hat) === 'crown', 'the Crown was paid for but not given');
  check(await page.evaluate(() => { appEvent({ type: 'owned', ids: ['hat_crown'] }); const kept = wear().hat; appEvent({ type: 'owned', ids: [] }); return kept + ' ' + wear().hat; }) === 'crown none', 'a refund should take the Crown back'); check(await page.evaluate(() => !/an-bought/.test(saveData())), 'a paid Crown should not be in a backup code');
});
await test('the store version has no test tools and gives nothing away', async page => {
  await page.route('**/js/build.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(fileURLToPath(new URL('../app/src/store/assets/game/js/build.js', import.meta.url)), 'utf8') })); await page.reload(); await page.waitForFunction(() => window.game && !document.getElementById('boot'), null, { timeout: 60000 });
  const got = await page.evaluate(() => ({ tools: !!document.getElementById('testing'), open: openMaps(), ad: adReady(), shop: canShop(), buttons: document.querySelectorAll('.gbuy').length })); check(!got.tools, 'the testing tools are still there'); check(got.open.join() === '1', 'a new player should start with Earth-ish only, has ' + got.open); check(!got.ad && !got.shop, 'nothing should be offered without a store behind it');
  await page.evaluate(() => { window.sent = []; window.AndroidShop = new Proxy({}, { get: (o, k) => id => { window.sent.push([k, id]); } }); buy('pack_neon'); }); check(await page.evaluate(() => sent[0].join()) === 'buy,pack_neon', 'the app was not asked to take the payment');
  await page.evaluate(() => appEvent({ type: 'bought', id: 'pack_neon' })); check(await page.evaluate(() => openMaps().includes(10)), 'the pack did not unlock');
});
await test('watching an ad doubles the cash, and gives two more minutes once', async page => {
  await page.evaluate(() => { store.set('an-tut', '1'); store.set('an-name', 'Tester'); const G = window.game; G.halt(); G.choose(1); G.start(); }); await play(page, 12);
  await page.evaluate(() => { sim.t = sim.limit - .1; }); await play(page, 1); check(await page.evaluate(() => mode === 'offer' && !sim.over), 'no offer when the clock ran out');
  await page.click('#offyes'); await page.waitForFunction(() => mode === 'play', null, { timeout: 15000 }); check(await page.evaluate(() => sim.limit === 360 && !sim.over && RS.par > 0), 'two minutes were not added');
  await play(page, 3); check(await page.evaluate(() => !sim.rush && /^1:5/.test(document.getElementById('timer').textContent)), 'the clock should show just under two minutes');
  await page.evaluate(() => { sim.swarms[1].stored += 2500; RS.caught += 400; sim.t = sim.limit - .1; }); await play(page, 5); check(await page.evaluate(() => sim.over === 1), 'extra time should only be offered once');
  await page.waitForFunction(() => !document.getElementById('dbl').classList.contains('hide'), null, { timeout: 60000 }); const was = await page.evaluate(() => [prog.cash, parseInt(document.getElementById('cashgot').textContent.replace(/\D/g, '')) - +(document.getElementById('cashwhy').textContent.match(/Missions \+(\d+)/)?.[1] || 0), bestOf(1), RS.par, parseInt(document.querySelector('#dbl em').textContent.replace(/\D/g, '')), document.getElementById('cashwhy').textContent]); check(was[1] === was[4] && /Missions/.test(was[5]), 'the ad should offer the cash from the game without the missions: ' + JSON.stringify(was));
  check(was[2] === was[3], 'the best score should be the one from four minutes'); await page.click('#dblyes'); await page.waitForFunction(n => prog.cash === n, was[0] + was[1], { timeout: 15000 }); check(await page.evaluate(() => !dblOpen() && mode === 'end'), 'the pop-up should close once the ad has paid out');
  const no = await page.evaluate(async () => { ADS.ready = true; ADS.then = null; const cash = prog.cash; let after = 0; offerDouble(150, 150, () => after++); const open = dblOpen(); document.getElementById('dblno').click(); const shut = !dblOpen() && after === 1 && prog.cash === cash;
    offerDouble(150, 150, () => after++); const was2 = window.appAsk; ADS.then = null; document.getElementById('dblyes').click(); const mine = ADS.then; if (mine) adEvent({ type: 'adDone', got: false }); const told = dblOpen() && /didn't finish/.test(document.getElementById('dbl').textContent) && prog.cash === cash; document.getElementById('dblno').click(); offerDouble(150, 150, () => after++); if (!dblOpen()) { ADS.ready = true; offerDouble(150, 150, () => {}); } show('menu'); const gone = !dblOpen(); return { open, shut, told: told || !mine, gone }; });
  check(no.open && no.shut && no.told && no.gone, 'the pop-up can be turned down: ' + JSON.stringify(no));
});

await test('a win can be shared as a picture, and asks for a rating only now and then', async page => {
  await page.evaluate(() => { store.set('an-tut', '1'); store.set('an-name', 'Tester'); store.set('an-games', '20'); store.set('an-wins', '9'); ADS.ready = false; const G = window.game; G.halt(); G.choose(1); G.start(); }); await play(page, 15);
  await page.evaluate(() => { sim.swarms[1].stored += 2500; sim.t = sim.limit - .1; }); await play(page, 5); await page.waitForSelector('.rate', { timeout: 60000 }).catch(() => { throw new Error('the rating box never came'); }); await page.click('.rate button');
  await page.click('#share'); await page.waitForSelector('#sharebox img', { timeout: 10000 }); check(await page.evaluate(async () => { const i = document.querySelector('#sharebox img'); await i.decode(); return i.naturalWidth === 1080 && i.naturalHeight === 1350; }), 'the picture is the wrong size'); await page.click('#sharebox button');
  check(await page.evaluate(() => { askRating(true, 11); return num('an-asked') === 1; }), 'it should not ask again straight away');
});
await test('the other crews get better or gentler to suit each player, but only between games', async page => {
  const got = await page.evaluate(() => {
    game.halt(); const fresh = n => { for (const k of ['an-lvl', 'an-live']) store.set(k, ''); store.set('an-games', String(n)); }, at = () => { setup(5, 1, []); return sim.level; }, out = {};
    fresh(0); out.new = at(); fresh(30); out.old = at(); for (let k = 0; k < 6; k++) skillAfter(true, 300, 150); out.wins = at(); out.sharp = Math.min(...sim.wits); for (let k = 0; k < 60; k++) skillAfter(true, 900, 100); out.top = at(); out.pay = toughPay(sim.level); fresh(30); store.set('an-lvl', JSON.stringify({ l: 1, n: 40, bad: 0, v: 2 })); const steps = []; for (let k = 0; k < 5; k++) { const a = skillNow().l; skillAfter(true, 150, 120); steps.push(skillNow().l - a); } out.steps = steps; store.set('an-games', '95'); store.set('an-wins', '70'); store.set('an-lvl', JSON.stringify({ l: 2, n: 40, bad: 0 })); out.moved = skillNow().l; out.once = skillNow().l; store.set('an-wins', '20'); store.set('an-lvl', JSON.stringify({ l: -1, n: 40, bad: 0 })); out.stays = skillNow().l;
    fresh(30); skillAfter(false, 100, 105); const one = skillNow().l; out.close = one; skillAfter(false, 50, 200); out.loss = skillNow().l; out.relief = at(); skillAfter(true, 200, 190); out.after = skillNow().bad; for (let k = 0; k < 60; k++) skillAfter(false, 10, 300); out.low = at(); fresh(30); store.set('an-live', '1'); start(1); const L = sim.level; skillAfter(true, 900, 100); out.same = sim.level === L; out.quit = L; return out;
  });
  check(got.new === -2 && got.old === 0, 'a new player should start gently: ' + got.new + ', ' + got.old); check(got.wins > .8 && got.sharp > .58, 'winning by a lot should bring better rivals'); check(got.top === 10 && got.low === -3, 'the level should stay on its scale'); check(got.pay === 90, 'the best rivals should pay 90% more'); check(got.steps[4] > got.steps[0] * 1.8, 'a winning run should bring tougher rivals faster: ' + got.steps); check(got.moved > 2.8 && got.moved < 3.6 && got.once === got.moved && got.stays === -1, 'someone who has kept winning should be moved up once: ' + [got.moved, got.once, got.stays]);
  const rise = await page.evaluate(() => { const keep = ['an-lvl', 'an-games', 'an-wins'].map(k => [k, store.get(k)]), go = list => { for (const [k] of keep) localStorage.removeItem(k); const out = [rivalLevel()]; list.forEach(([me, top], i) => { store.set('an-games', String(i + 1)); store.set('an-wins', String(i + 1)); skillAfter(true, me, top); out.push(rivalLevel()); }); return out; }, big = go([[1625, 515], [1587, 1022], [1535, 635], [1105, 934]]), close = go([[520, 500], [520, 500], [520, 500]]); for (const [k, v] of keep) if (v == null) localStorage.removeItem(k); else store.set(k, v); return { big, close }; }); check(rise.big[0] === -2 && rise.big[3] > 3.8 && rise.big[3] < 4.4 && rise.close[3] < 1, 'winning by miles should bring a fair fight by game four, and close wins should not: ' + JSON.stringify(rise));
  const moved = await page.evaluate(() => { const keep = store.get('an-lvl'), to = l => { jset('an-lvl', { l, n: 19, bad: 0, v: 2, run: 2 }); return [rivalLevel(), rivalLevel()].join(); }, out = [to(5.9), to(3), to(-2)]; if (keep) store.set('an-lvl', keep); else localStorage.removeItem('an-lvl'); return out.join(' '); }); check(moved === '7.5,7.5 3,3 -2,-2', 'only someone at the old limit should be moved up, once: ' + moved);
  const lost = await page.evaluate(() => { const keep = [store.get('an-lvl'), store.get('an-games')]; localStorage.removeItem('an-lvl'); store.set('an-games', '1'); skillAfter(false, 150, 400); const l = rivalLevel(); localStorage.removeItem('an-lvl'); skillAfter(true, 400, 150); const w = rivalLevel(); if (keep[0]) store.set('an-lvl', keep[0]); store.set('an-games', keep[1] || '0'); return [l, w]; }); check(lost[0] < -2 && lost[1] > 0, 'losing the very first game should make the next one easier, and winning it by miles harder: ' + lost);
  check(got.close < 0 && got.close > -.6 && got.loss < got.close, 'a loss should ease things off a little'); check(got.relief < got.loss - .4 && got.after === 0, 'two losses in a row should make the next game easier still'); check(got.same, 'the level changed during a game'); check(got.quit < 0, 'walking out should count a little');
});

await test('pause and resume', async page => {
  await page.evaluate(() => { localStorage.setItem('an-tut', '1'); const G = window.game; G.halt(); G.choose(1); G.start(); });
  await play(page, 10);
  const r = await page.evaluate(() => { const G = window.game, el = id => document.getElementById(id); el('pause').click(); const t = G.sim.t; for (let i = 0; i < 120; i++) G.tick(1 / 60); const still = G.sim.t === t; el('resume').click(); return { still, mode: G.mode }; });
  check(r.still, 'the round kept running while paused');
  check(r.mode === 'play', 'resume did not return to the round');
});

await test('the next game starts by itself 25 seconds after the results, unless you are busy or were never there', async page => {
  await page.evaluate(() => { store.set('an-tut', '1'); store.set('an-name', 'Tester'); store.set('an-games', '9'); jset('an-ach', AWARDS.map(a => a.id)); ADS.ready = false; });
  const end = async (win, there) => { await page.evaluate(([win, there]) => { game.halt(); start(1); for (let i = 0; i < 60 * 9 && mode !== 'play'; i++) game.tick(1 / 60); if (there) { aim = [0, 1]; game.tick(1 / 60); aim = null; } RS.caught = 60; if (win) sim.swarms[1].stored += 900; else sim.swarms[3].stored += 700; sim.ask = null; sim.t = sim.limit - .02; for (let i = 0; i < 20 && !sim.over; i++) game.tick(1 / 60); }, [win, there]); await page.waitForFunction(() => mode === 'end' && document.getElementById('lbline').textContent !== '', null, { timeout: 60000 }); await page.waitForTimeout(500); };
  const left = () => page.evaluate(() => document.getElementById('nextin').classList.contains('on') ? +document.querySelector('#nextin b').textContent : 0);
  await end(false, true); check(await left() >= 24, 'no count to the next game: ' + await left()); await page.waitForTimeout(3000); const a = await left(); check(a < 24 && a > 15, 'the count is not running: ' + a);
  await page.evaluate(() => document.getElementById('end').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await page.waitForTimeout(400); check(await left() >= 24, 'touching the screen should start the count again');
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'sharebox'; document.body.append(d); }); await page.waitForTimeout(400); const b = await left(); await page.waitForTimeout(2200); check(await left() === b, 'the count should wait while something is open'); await page.evaluate(() => document.getElementById('sharebox').remove());
  await page.evaluate(() => { count2.t = .5; }); await page.waitForFunction(() => mode === 'intro', null, { timeout: 20000 });
  check(await page.evaluate(() => { game.gl.render = () => {}; for (let i = 0; i < 60 * 30 && mode !== 'rest'; i++) game.tick(1 / 60); return mode === 'rest' && sim.t < 15 && store.get('an-live') !== '1'; }), 'a game nobody turns up for should pause before it counts');
  const notes = await page.evaluate(() => { goMenu(); return diaryText(); }); check(/fun: took the lead \d+x, lost it \d+x, in front \d+% of the time, came back from \d+ behind; chased \d+: caught \d+/.test(notes) && /finish (close|not close) \([+-]?\d+\)/.test(notes), 'the fun side is missing from the gameplay notes'); check(/LOST/.test(notes) && /started by itself/.test(notes) && /went to the menu/i.test(notes) && !/undefined|NaN/.test(notes), 'the gameplay notes are missing something: ' + notes.slice(0, 2500));
  await end(true, false); check(await left() === 0, 'it should not carry on for someone who never touched the last game');
});
/* the training level: a player who runs at whatever the arrow points to */
const lessons = (page, max) => page.evaluate(max => {
  const R0 = game.gl.render; game.gl.render = () => {}; const took = []; let was = -1, t = 0;
  for (let k = 0; k < 60 * max && coach; k++) {
    if (coach.wait) { coach.born = -1e4; coachGo(); game.tick(1 / 60); k--; if (!coach) break; continue; }
    if (coach.i !== was) { if (was >= 0) took.push(+t.toFixed(1)); was = coach.i; t = 0; } t += 1 / 60; const L = LESSONS[coach.i], y = youAt(), q = coach.ok ? null : L.icon === 'danger' ? y.map((v, n) => 2 * v - sim.swarms[3].c[n]) : L.icon === 'finds' ? coach.f.p : L.at?.(coach);
    if (q) { const v = L.icon !== 'smash' && away(q) > 5 ? sim.nav(y, q) : q, a = v.map((c, n) => c - y[n]), x = a[0] * Rt.x + a[1] * Rt.y + a[2] * Rt.z, z = a[0] * F.x + a[1] * F.y + a[2] * F.z, m = Math.hypot(x, z) || 1, stuck = t > 8 && (t % 1.6) < .8 ? Math.floor(t / 1.6) % 4 * 1.5708 : 0, c = Math.cos(stuck), d = Math.sin(stuck); aim = [(x * c - z * d) / m, (x * d + z * c) / m]; } else aim = null;      // steps to the side now and then if something is in the way
    game.tick(1 / 60);
  }
  game.gl.render = R0; return { left: coach ? LESSONS[coach.i].title : '', took, mode };
}, max);
const intoTraining = async page => { await page.waitForFunction(() => mode === 'intro' && !hyper.busy, null, { timeout: 40000 }); await page.evaluate(() => { game.halt(); for (let i = 0; i < 60 * 9 && mode !== 'play'; i++) game.tick(1 / 60); }); };
await test('the training level: a new player starts there, can finish every lesson, and it counts for nothing', async page => {
  /* the setup comes first */
  await page.evaluate(() => { ADS.ready = false; store.set('an-run', '4'); }); await page.evaluate(() => document.getElementById('mplay').click()); check(await page.evaluate(() => !document.getElementById('setup').classList.contains('hide')), 'a new player should be asked to set up first');
  await page.fill('#stname', 'New Player'); for (let i = 0; i < 4; i++) { await page.waitForTimeout(500); check(await page.evaluate(n => stepAt === n && document.getElementById('setup').scrollWidth <= innerWidth && document.getElementById('stnext').getBoundingClientRect().bottom <= innerHeight, i), 'step ' + i + ' of the setup is wrong or does not fit'); if (i === 1) await page.evaluate(() => document.querySelectorAll('.stopt')[1].click()); if (i === 2) await page.evaluate(() => document.querySelectorAll('.stopt')[2].click()); await page.evaluate(() => document.getElementById('stnext').click()); }
  check(await page.evaluate(() => store.get('an-name') === 'New Player' && SET.stick === 'big' && SET.cam === 1.16 && SET.gfx === 'high' && JSON.parse(store.get('an-settings')).stick === 'big'), 'the setup did not save what was chosen'); await intoTraining(page);
  /* each new thing stops the world until you tap */
  const stop = await page.evaluate(() => { for (let i = 0; i < 40; i++) game.tick(1 / 60); const t = sim.t; for (let i = 0; i < 60; i++) game.tick(1 / 60); return { moved: sim.t - t, wait: coach.wait, spot: !document.getElementById('cospot').classList.contains('hide'), card: document.getElementById('coach').getBoundingClientRect().bottom <= innerHeight }; }); check(stop.moved === 0 && stop.wait && stop.spot && stop.card, 'the world should wait while something is explained: ' + JSON.stringify(stop));
  await page.waitForTimeout(500); await page.touchscreen.tap(195, 300); check(await page.evaluate(() => coach.pg === 1), 'a tap should move on to the next card');
  const first = await page.evaluate(() => ({ training, lesson: coach && coach.i, crews: sim.swarms.slice(2).filter(w => w.alive).length, limit: sim.limit, planet, listed: Object.keys(PlanetSim.PLANETS).includes('99') })); check(first.planet === 99 && !first.listed, 'training should be on its own planet, which is in no list'); check(first.training === 1 && first.lesson === 0 && !first.crews && first.limit > 1e6, 'a new player should start in a quiet training level: ' + JSON.stringify(first));
  const off = () => page.evaluate(() => { const out = []; for (const id of ['coach', 'coskip', 'pause', 'mine']) { const q = document.getElementById(id).getBoundingClientRect(); if (q.width && (q.left < 0 || q.right > innerWidth || q.top < 0)) out.push(id); } const a = document.getElementById('coach').getBoundingClientRect(), b = document.getElementById('pause').getBoundingClientRect(), c = document.getElementById('coskip').getBoundingClientRect(), m = document.getElementById('mine').getBoundingClientRect(); if (a.right > b.left || a.right > c.left) out.push('card over the buttons'); if (m.width && m.top < a.bottom) out.push('card over the crowd bar'); return out; });
  await page.evaluate(() => { while (coach.wait) { coach.born = -1e4; coachGo(); } for (let i = 0; i < 40; i++) game.tick(1 / 60); }); for (let i = 0; i < 40 && (await off()).length; i++) await page.waitForTimeout(250); check(!(await off()).length, 'the lesson card is off the screen or over something: ' + await off());
  const all = await lessons(page, 240); check(!all.left && all.mode === 'done', `stuck on "${all.left}" after ${all.took}`); const notes = await page.evaluate(() => diaryText()); check(/first time, finished: run [\d.]+\/[\d.]+, people/.test(notes) && /setup: gave a name, circle big, camera 1.16/.test(notes) && !/undefined|NaN/.test(notes), 'the gameplay notes are missing something: ' + notes.slice(0, 1500));
  const after = await page.evaluate(() => ({ tut: store.get('an-tut'), games: num('an-games'), cash: prog.cash, live: store.get('an-live'), run: store.get('an-run'), hyp: stats().hyp, shown: !document.getElementById('graduate').classList.contains('hide'), fits: document.getElementById('grmenu').getBoundingClientRect().bottom <= innerHeight }));
  check(after.tut === '1' && !after.games && !after.cash && after.live !== '1' && after.run === '4' && !after.hyp, 'training should not count as a game: ' + JSON.stringify(after)); check(after.shown && after.fits, 'the finish screen is missing or too tall');
  await page.evaluate(() => document.getElementById('grplay').click()); await page.waitForFunction(() => mode === 'intro' && !sim.train, null, { timeout: 40000 }); check(await page.evaluate(() => planet === 1 && !training && sim.limit < 1e6 && sim.swarms.slice(2, 8).every(w => w.alive)), 'the first real game is not a normal one');
});
await test('training can be skipped, restarted and played again, and How to play shows its pictures', async page => {
  await page.evaluate(() => { ADS.ready = false; store.set('an-setup', '1'); }); await page.evaluate(() => document.getElementById('mplay').click()); await intoTraining(page);
  await page.evaluate(() => { for (let i = 0; i < 60; i++) game.tick(1 / 60); pause(); document.getElementById('restart').click(); document.getElementById('restart').click(); }); check(await page.evaluate(() => training === 1 && sim.train === 1 && mode === 'intro'), 'restart should start the training again'); await intoTraining(page);
  await page.evaluate(() => { document.getElementById('coskip').click(); document.getElementById('coskip').click(); }); await page.waitForFunction(() => mode === 'intro' && !sim.train, null, { timeout: 40000 }); check(await page.evaluate(() => store.get('an-tut') === '1' && !coach), 'skipping should lead to a real game');
  await page.evaluate(() => { game.halt(); game.gl.render = () => {}; goMenu(); document.getElementById('mhow').click(); });
  for (const t of ['bas', 'big', 'pri']) { await page.evaluate(t => helpTab(t), t); await page.waitForFunction(() => [...document.querySelectorAll('#holist img')].length === 4 && [...document.querySelectorAll('#holist img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 60000 }); await page.waitForFunction(() => document.getElementById('howto').scrollWidth <= innerWidth, null, { timeout: 60000 }).catch(() => { throw new Error('How to play is wider than the screen'); }); }      // the cards slide in, so give them time to settle
  await page.evaluate(() => document.getElementById('hoagain').click()); await intoTraining(page); check(await page.evaluate(() => training === 2 && coach.i === 0), 'the training level did not start from How to play');
  await page.evaluate(() => { document.getElementById('coskip').click(); document.getElementById('coskip').click(); }); check(await page.evaluate(() => mode === 'menu' && !training), 'leaving a replay should go back to the menu');
});

await browser.close();
server.close();
process.exit(failed ? 1 : 0);
