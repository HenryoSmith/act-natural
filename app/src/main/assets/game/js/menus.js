// menus, progression, locker, map logos, tutorial and results
/* ---------- screens ---------- */
let mode = 'menu', far = 1;
const menuLayout = () => { const W = innerWidth, H = innerHeight, k = 756 / 1344, logo = $('logo'), hero = $('hero'), sh = $('mshadow'), bg = $('mbg'), btn = $('mplay'); if (!logo) return; const lr = 494 / 900;
  if (W <= H * 1.05) { bg.style.objectPosition = '50% 100%'; const ih = Math.max(H, W / k), top = H - ih, lw = Math.min(W * .86, 460, H * .25 / lr), lt = Math.max(28, H * .06); Object.assign(logo.style, { width: lw + 'px', top: lt + 'px', left: '50%' });
    const feet = top + ih * .79, room = feet - (lt + lw * lr + 4), hh = Math.min(ih * .43, H * .5, room, (H - (H - feet) - 0)); Object.assign(hero.style, { height: hh + 'px', top: feet - hh + 'px', left: '50%' }); Object.assign(sh.style, { width: hh * .62 + 'px', height: hh * .1 + 'px', top: feet - hh * .05 + 'px', left: '50%' }); Object.assign(btn.style, { left: '50%', bottom: 'calc(max(5vh, 30px) + 34px)', top: '' }); }
  else { bg.style.objectPosition = '50% 72%'; const lw = Math.min(W * .4, 500, H * .48 / lr); Object.assign(logo.style, { width: lw + 'px', top: H * .1 + 'px', left: W * .28 + 'px' }); const hh = H * .8; Object.assign(hero.style, { height: hh + 'px', top: H * .13 + 'px', left: W * .72 + 'px' }); Object.assign(sh.style, { width: hh * .62 + 'px', height: hh * .1 + 'px', top: H * .91 + 'px', left: W * .72 + 'px' }); Object.assign(btn.style, { left: W * .28 + 'px', top: H * .1 + lw * lr + 26 + 'px', bottom: 'auto' }); } menuFx(); };
const menuFx = () => { const logo = $('logo'), hero = $('hero'), sh = $('mshadow'), sn = $('mshine'), bm = $('mbeam'), pf = $('mpuff'); if (!sn) return; const lw = parseFloat(logo.style.width), ht = parseFloat(hero.style.top), hh = parseFloat(hero.style.height);
  Object.assign(sn.style, { width: lw + 'px', height: lw * 494 / 900 + 'px', top: logo.style.top, left: logo.style.left });
  Object.assign(bm.style, { left: hero.style.left, width: hh * .95 + 'px', height: ht + hh * .98 + 'px' }); hero.style.setProperty('--drop', ht + hh + 40 + 'px');
  Object.assign(pf.style, { left: sh.style.left, top: parseFloat(sh.style.top) + parseFloat(sh.style.height) * .4 + 'px' }); pf.style.scale = Math.max(.6, Math.min(1.4, hh / 300)); };
{ const tw = $('mtw'); if (tw) for (let i = 0; i < 9; i++) { const e = document.createElement('i'); e.style.cssText = `left:${(4 + Math.random() * 92).toFixed(1)}%;top:${(4 + Math.random() * 90).toFixed(1)}%;--z:${(6 + Math.random() * 9).toFixed(0)}px;--d:${(Math.random() * 2.6).toFixed(2)}s`; tw.append(e); } }
let introT = 0;
window.menuIntro = () => { const m = $('menu'); if (!m || m.classList.contains('hide')) return; menuLayout(); m.classList.remove('intro'); void m.offsetWidth; m.classList.add('intro'); introT = performance.now();
  const skip = () => { if (performance.now() - introT > 2000) return; for (const a of m.getAnimations ? m.getAnimations({ subtree: true }) : []) { const t = a.effect && a.effect.getTiming && a.effect.getTiming(); if (t && t.iterations !== Infinity) try { a.finish(); } catch (e) {} } };
  m.addEventListener('pointerdown', skip, { once: true, capture: true }); };
addEventListener('resize', menuLayout);
const show = id => { if (id === 'menu') { menuLayout(); paintNext(); paintCash(); } else $('menu').classList.remove('intro'); if (id === 'levels') $('levels').classList.remove('warp'); for (const s of ['menu', 'levels', 'rest', 'end', 'crew']) $(s).classList.toggle('hide', s !== id); $('hud').classList.toggle('hide', outside()); if (id !== 'end') $('end').classList.remove('on'); };
const clock = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const held = () => { try { return JSON.parse(store.get('planet-held') || '[]'); } catch { return []; } }, perkOf = () => [];
const wakeSound = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} };
function choose(p) { planet = p; setup(20261217 + p, p); C.set(.3, .35, 1).normalize(); frameUp(true); }

let intro = null, introHide = false;

/* ---------- progression: Space Cash, the Galaxy Tour and the Locker ---------- */
const CASH_SVG = '<svg class="cash" viewBox="0 0 32 20" aria-hidden="true"><rect x="1.2" y="1.2" width="29.6" height="17.6" rx="3" fill="#3ddc6a" stroke="#0d3b22" stroke-width="2.2"/><rect x="4.5" y="4.2" width="23" height="11.6" rx="2" fill="none" stroke="#b8f5c8" stroke-width="1.300"/><ellipse cx="16" cy="11.6" rx="7.2" ry="2.300" fill="#0d3b22"/><path d="M12.2 11.1a3.8 3.4 0 0 1 7.6 0z" fill="#b8f5c8" stroke="#0d3b22" stroke-width="1.100"/></svg>';
const PNAME = p => PlanetSim.PLANETS[p].name;
/* four free maps make up the Home Galaxy (won one at a time); every other map lives in a pack */
const FREE = [1, 2, 3, 6];
const PACKS = [
  { id: 'horror', name: 'Horror', maps: [7], soon: ['Halloween Land'] },
  { id: 'neon', name: 'Neon', maps: [4], soon: ['Arcade World'] },
  { id: 'time', name: 'Time Travel', maps: [5], soon: ['Jurassic Jungle'] },
  { id: 'show', name: 'Showtime', maps: [8], soon: ['Festival Planet'] }
];
const OWNER = true;   // test build: every pack is unlocked. Set to false before release.
const ownsPack = id => store.get('an-locked') !== '1' && (OWNER || jget('an-packs', []).includes(id));
const openMaps = () => [...FREE.slice(0, prog.n), ...PACKS.filter(k => ownsPack(k.id)).flatMap(k => k.maps)];
const jget = (k, d) => { try { const v = JSON.parse(store.get(k)); return v == null ? d : v; } catch { return d; } }, jset = (k, v) => store.set(k, JSON.stringify(v));
const fmt = n => Math.round(n).toLocaleString('en-GB');
const prog = {
  get cash() { return +store.get('an-cash') || 0; }, set cash(v) { store.set('an-cash', String(Math.max(0, Math.round(v)))); paintCash(); },
  get n() { const v = +store.get('an-free') || FREE.filter(p => p <= (+store.get('an-tour') || 1)).length; return Math.max(1, Math.min(FREE.length, v)); }, set n(v) { store.set('an-free', String(Math.max(1, Math.min(FREE.length, v)))); },
  stars: () => jget('an-stars', {}), played: () => jget('an-played', {})
};
function paintCash() { for (const e of document.querySelectorAll('.cashn')) e.textContent = fmt(prog.cash); }
/* the game picks your next planet: a new discovery first, then the ones you have not mastered, never the same twice running */
function tourPlan(fresh = false) {
  const open = openMaps(), fr = +store.get('an-fresh'); if (fr && open.includes(fr)) return fr;
  const pl = prog.played(); if (!Object.keys(pl).length) return FREE[0];
  const last = +store.get('an-last'), want = +store.get('an-next');
  if (!fresh && want && open.includes(want) && (want !== last || open.length === 1)) return want;
  if (open.length === 1) return open[0];
  const st = prog.stars(), front = prog.n < FREE.length ? FREE[prog.n - 1] : 0, c = open.filter(p => p !== last), w = c.map(p => 1 + (3 - (st[p] || 0)) * 1.4 + (pl[p] ? 0 : 2) + (p === front ? 2.5 : 0));
  let r = Math.random() * w.reduce((a, b) => a + b, 0), pick = c[0]; for (let k = 0; k < c.length; k++) if ((r -= w[k]) <= 0) { pick = c[k]; break; }
  store.set('an-next', String(pick)); return pick;
}
function tourBegin(p) { store.set('an-last', String(p)); if (+store.get('an-fresh') === p) store.set('an-fresh', ''); store.set('an-next', ''); const pl = prog.played(); pl[p] = (pl[p] || 0) + 1; jset('an-played', pl); }
function reward(win, score, record, prev, boss, earned) {
  const why = []; let c = Math.round(score / 10);
  const today = new Date().toDateString(); if (win && store.get('an-day') !== today) { store.set('an-day', today); c *= 2; why.push('First win today ×2'); }
  if (record && prev) { c += 50; why.push('New best +50'); }
  if (boss) { c += 50; why.push('Boss caught +50'); }
  const st = prog.stars(), got = win ? earned.filter(Boolean).length : 0; if (got > (st[planet] || 0)) { st[planet] = got; jset('an-stars', st); }
  let found = 0; if (win && planet === FREE[prog.n - 1] && prog.n < FREE.length) { prog.n = prog.n + 1; found = FREE[prog.n - 1]; store.set('an-fresh', String(found)); c += 100; why.push('New planet +100'); }
  c = Math.max(win ? 20 : 5, c); prog.cash = prog.cash + c; return { c, why, found, next: tourPlan(true) };
}
function paintNext() { const p = tourPlan(), b = $('mnext'); if (!b) return; b.style.setProperty('--c', MAPC[p] || '#fff'); b.querySelector('b').textContent = PNAME(p); b.classList.toggle('new', +store.get('an-fresh') === p); }
function galaxyShow() {
  const n = prog.n, st = prog.stars(), nx = tourPlan(), open = openMaps(), fresh = +store.get('an-fresh');
  let i = 0;
  const item = (cls, col, orb, title, sub, stars = -1) => `<li class="${cls}" style="--c:${col};--i:${i++}"><i class="orb">${orb}</i><div><b>${title}</b><small>${sub}</small></div><span class="gst">${stars < 0 ? '' : [0, 1, 2].map(k => `<i class="${k < stars ? 'on' : ''}"></i>`).join('')}</span></li>`;
  const planetRow = p => { const s = st[p] || 0; return item(p === nx ? 'nx' : '', MAPC[p] || '#fff', '', PNAME(p), fresh === p ? 'Just discovered!' : p === nx ? 'Next stop' : s === 3 ? 'Mastered' : `${s} of 3 stars`, s); };
  const section = (title, tag, on, rows) => `<h3 class="ghead"><span>${title}</span><em class="${on ? 'on' : ''}">${tag}</em></h3><ol>${rows}</ol>`;
  let html = section('Home Galaxy', 'Free', true, FREE.map((p, k) => k < n ? planetRow(p) : item('lock', '#fff', '?', 'Undiscovered', k === n ? `Win on ${PNAME(FREE[n - 1])} to discover` : 'Further out in the galaxy')).join(''));
  for (const k of PACKS) { const has = ownsPack(k.id); html += section(`${k.name} pack`, has ? 'Unlocked' : 'Locked', has, k.maps.map(p => has ? planetRow(p) : item('lock', '#fff', LOCK_SVG, PNAME(p), 'In this pack')).join('') + k.soon.map(t => item('lock soon', '#fff', '?', t, 'Coming soon')).join('')); }
  html += section('Mega City', 'Coming soon', false, item('lock soon mega', '#ffd23f', '?', 'Mega City', 'A much bigger map, with extras'));
  $('galist').innerHTML = html;
  $('gasum').textContent = `${open.length} planet${open.length === 1 ? '' : 's'} in your tour · ${open.reduce((a, p) => a + (st[p] || 0), 0)} of ${open.length * 3} stars`;
}
const LOCK_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#cfc8ff" stroke-width="2.6" stroke-linecap="round"/><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#cfc8ff"/></svg>';

/* the Locker: hats and coats for your three aliens */
const TIER = ['Default', 'Common', 'Rare', 'Legendary'], TIERC = ['#8f86c8', '#3fc8ff', '#b26bff', '#ffc81f'];
const HATS = { none: { name: 'No hat', price: 0, tier: 0 }, party: { name: 'Party hat', price: 300, tier: 1 }, cone: { name: 'Traffic cone', price: 300, tier: 1 }, cowboy: { name: 'Cowboy hat', price: 300, tier: 1 }, chef: { name: "Chef's hat", price: 800, tier: 2 }, pilot: { name: 'Pilot cap', price: 800, tier: 2 }, tophat: { name: 'Top hat', price: 800, tier: 2 }, viking: { name: 'Viking helmet', price: 800, tier: 2 }, crown: { name: 'Crown', price: 2000, tier: 3 } };
const COATS = { classic: { name: 'Classic', c: ['#d9b484', '#c49b68', '#a67c48'], price: 0, tier: 0 }, noir: { name: 'Noir', c: ['#45454f', '#33333d', '#22222a'], price: 300, tier: 1 }, grey: { name: 'Detective', c: ['#a3a9b1', '#878d96', '#6a6f78'], price: 300, tier: 1 }, army: { name: 'Army', c: ['#84934f', '#6c7a40', '#565f33'], price: 300, tier: 1 }, royal: { name: 'Royal', c: ['#8b4fd6', '#7239b8', '#56289a'], price: 800, tier: 2 }, bubble: { name: 'Bubblegum', c: ['#ff8fc0', '#f06aa6', '#d4508a'], price: 800, tier: 2 }, hivis: { name: 'Hi-vis', c: ['#ffd21f', '#f2b705', '#d49a00'], price: 800, tier: 2 }, gold: { name: 'Solid gold', c: ['#f6cf55', '#ddb032', '#b98d1c'], price: 2000, tier: 3 } };
const HATPARTS = {
  none: () => [],
  party: () => [on(new T.ConeGeometry(.21, .58, 18), '#ff3d9a', M4(.02, .8, 0)), on(new T.TorusGeometry(.19, .035, 6, 18), '#ffd23f', M4(.02, .55, 0, 1, 1, 1, 1.5708)), on(ball(8, 6), '#ffd23f', M4(.02, 1.1, 0, .075)), ...[0, 1, 2, 3].map(k => on(ball(5, 4), ['#3fc8ff', '#ffffff', '#3ddc6a', '#ffd23f'][k], M4(.02 + Math.sin(k * 1.7) * (.15 - k * .025), .64 + k * .1, .02 + Math.cos(k * 1.7) * (.15 - k * .025), .032)))],
  cone: () => [on(box(.5, .05, .5), '#1d1d22', M4(.02, .53, 0)), on(new T.ConeGeometry(.19, .66, 18), '#ff7a1a', M4(.02, .87, 0)), on(cyl(.125, .14, .1, 18), '#ffffff', M4(.02, .82, 0)), on(cyl(.07, .085, .07, 18), '#ffffff', M4(.02, 1.0, 0))],
  cowboy: () => [on(cyl(.5, .5, .035, 28), '#8b5a2b', M4(.02, .56, 0, 1, 1, .92)), on(cyl(.23, .27, .28, 18), '#8b5a2b', M4(.02, .71, 0)), on(cyl(.272, .272, .055, 18), '#3a2418', M4(.02, .61, 0)), on(ball(10, 6), '#7a4a22', M4(.02, .85, 0, .22, .05, .2))],
  chef: () => [on(cyl(.29, .28, .18, 20), '#ffffff', M4(.02, .6, 0)), on(ball(12, 8), '#ffffff', M4(.02, .8, 0, .36, .22, .36)), ...[0, 1, 2, 3].map(k => on(ball(8, 6), '#f4f6fb', M4(.02 + Math.cos(k * 1.57) * .2, .84, Math.sin(k * 1.57) * .2, .16)))],
  pilot: () => [on(cyl(.31, .29, .17, 20), '#1d2a4a', M4(.02, .6, 0)), on(cyl(.35, .32, .06, 20), '#ffffff', M4(.02, .71, 0)), on(cyl(.295, .295, .04, 20), '#ffc81f', M4(.02, .56, 0)), on(box(.34, .03, .22), '#111318', M4(.02, .53, .27, 1, 1, 1, .3)), on(ball(8, 6), '#ffc81f', M4(.02, .64, .3, .05, .05, .02)), on(box(.16, .025, .02), '#ffc81f', M4(.02, .64, .31))],
  tophat: () => [on(cyl(.42, .42, .035, 26), '#1a1a1e', M4(.02, .55, 0)), on(cyl(.25, .25, .58, 20), '#1a1a1e', M4(.02, .85, 0)), on(cyl(.255, .255, .09, 20), '#d62839', M4(.02, .63, 0)), on(cyl(.26, .26, .02, 20), '#2a2a30', M4(.02, 1.14, 0))],
  viking: () => [on(new T.SphereGeometry(1, 16, 8, 0, 6.2832, 0, 1.6), '#9aa2b2', M4(.02, .48, 0, .34, .3, .32)), on(cyl(.345, .345, .07, 20), '#7a5a3a', M4(.02, .5, 0)), on(box(.06, .3, .06), '#7a5a3a', M4(.02, .64, .29, 1, 1, 1, .35)), ...[-1, 1].map(s => on(new T.ConeGeometry(.075, .36, 12), '#f1e4c4', M4(.02 + s * .38, .7, 0, 1, 1, 1, 0, -s * .75))), ...[-1, 1].map(s => on(cyl(.08, .08, .06, 12), '#c9a36a', M4(.02 + s * .3, .58, 0, 1, 1, 1, 0, -s * 1.3)))],
  crown: () => [on(cyl(.28, .26, .16, 22), '#ffc81f', M4(.02, .6, 0)), on(ball(10, 8), '#c0182c', M4(.02, .66, 0, .25, .13, .25)), ...Array.from({ length: 6 }, (_, k) => { const a = k / 6 * 6.2832; return on(new T.ConeGeometry(.055, .16, 6), '#ffc81f', M4(.02 + Math.sin(a) * .25, .74, Math.cos(a) * .25)); }), ...Array.from({ length: 6 }, (_, k) => { const a = k / 6 * 6.2832; return on(ball(6, 5), '#ffe58a', M4(.02 + Math.sin(a) * .25, .83, Math.cos(a) * .25, .03)); }), on(ball(8, 6), '#3fc8ff', M4(.02, .6, .27, .05, .05, .02)), ...[-1, 1].map(s => on(ball(6, 5), '#e5383b', M4(.02 + s * .19, .6, .19, .035, .035, .02)))]
};
const own = () => jget('an-own', ['none', 'classic']), wear = () => { const w = jget('an-wear', {}); return { hat: HATS[w.hat] ? w.hat : 'none', coat: COATS[w.coat] ? w.coat : 'classic' }; };
const makeCoat = look => glue([...coatParts(COATS[look.coat].c), ...HATPARTS[look.hat]()]);
function applyLook() { const g = makeCoat(wear()), o = coat.geometry; for (const n of ['gait', 'smash']) if (o.attributes[n]) g.setAttribute(n, o.attributes[n]); coat.geometry = g; o.dispose(); }
let pv = null, lkSel = null, lkTab = 'hat', thumbs = {};
function preview() {
  if (pv) return pv; const cv = $('lkcv'), r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setClearColor(0x000000, 0);
  const sc = new T.Scene(), cm = new T.PerspectiveCamera(28, 1, .05, 60), mesh = new T.Mesh(makeCoat(wear()), toon(.28, { run: 1 })); sc.add(mesh); pv = { r, sc, cm, mesh, t: 0, raf: 0 }; return pv;
}
const aim3 = (cm, g, dist = 3.1, lift = .15) => { g.computeBoundingSphere(); const b = g.boundingSphere, c = b.center; cm.position.set(c.x + b.radius * dist * .3, c.y + b.radius * (dist * .22 + lift), c.z + b.radius * dist); cm.lookAt(c.x, c.y, c.z); };
function pvRender() { const { r, sc, cm } = pv, e0 = eye.value.clone(), s0 = sun.value.clone(), n0 = nightU.value; eye.value.copy(cm.position); sun.value.set(.45, .8, .6).normalize(); nightU.value = 0; r.render(sc, cm); eye.value.copy(e0); sun.value.copy(s0); nightU.value = n0; }
function makeThumbs() {
  const p = preview(), { r, cm, mesh } = p, cv = r.domElement, keep = mesh.geometry; r.setPixelRatio(1); r.setSize(160, 160, false); cm.aspect = 1; cm.updateProjectionMatrix(); mesh.rotation.set(0, -.35, 0);
  for (const id in HATS) { if (id === 'none') continue; const g = glue(HATPARTS[id]()); mesh.geometry = g; aim3(cm, g, 3.2); pvRender(); thumbs['hat:' + id] = cv.toDataURL(); g.dispose(); }
  for (const id in COATS) { const g = glue(coatParts(COATS[id].c)); mesh.geometry = g; aim3(cm, g, 3.7, -.05); pvRender(); thumbs['coat:' + id] = cv.toDataURL(); g.dispose(); }
  mesh.geometry = keep;
}
function lkSize() { const p = preview(), st = $('lkstage'), w = st.clientWidth, h = st.clientHeight; p.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); p.r.setSize(w, h, false); p.cm.aspect = w / h; p.cm.updateProjectionMatrix(); }
function lkShowLook() { const p = preview(), old = p.mesh.geometry; p.mesh.geometry = makeCoat(lkSel); old.dispose(); const g = glue(coatParts(COATS.classic.c)); aim3(p.cm, g, 4.6, .05); g.dispose(); p.cm.position.y += .25; p.cm.lookAt(0, 1.3, 0); }
function lkLoop(now) { if (!pv || $('locker').classList.contains('hide')) { if (pv) pv.raf = 0; return; } pv.raf = requestAnimationFrame(lkLoop); const t = now / 1000; pv.mesh.rotation.y = Math.sin(t * .6) * .55; pv.mesh.position.y = Math.abs(Math.sin(t * 2.2)) * .04; pvRender(); }
function lkPaint() {
  const list = lkTab === 'hat' ? HATS : COATS, o = own(), w = wear(), cur = lkSel[lkTab];
  for (const b of $('lktabs').children) { const on = b.dataset.t === lkTab; b.classList.toggle('on', on); b.classList.toggle('soft', !on); }
  $('lkgrid').innerHTML = Object.entries(list).map(([id, it]) => { const has = o.includes(id), worn = w[lkTab] === id, img = thumbs[lkTab + ':' + id]; return `<button class="lk${id === cur ? ' sel' : ''}${worn ? ' worn' : ''}" data-id="${id}" style="--tc:${TIERC[it.tier]}">${img ? `<img src="${img}" alt="">` : '<i class="nohat"></i>'}<b>${it.name}</b><span class="pr">${worn ? 'Wearing' : has ? 'Owned' : CASH_SVG + fmt(it.price)}</span></button>`; }).join('');
  for (const b of $('lkgrid').children) b.onclick = () => { lkSel[lkTab] = b.dataset.id; lkShowLook(); lkPaint(); note(880, 0, .06, 'sine', .06); };
  const it = list[cur], has = o.includes(cur), worn = w[lkTab] === cur, btn = $('lkbuy');
  $('lkname').querySelector('b').textContent = it.name; const t = $('lkname').querySelector('small'); t.textContent = TIER[it.tier]; t.style.background = TIERC[it.tier];
  btn.disabled = worn || (!has && prog.cash < it.price); btn.innerHTML = worn ? 'Wearing' : has ? 'Wear' : prog.cash >= it.price ? `Buy for ${CASH_SVG}${fmt(it.price)}` : `Need ${CASH_SVG}${fmt(it.price - prog.cash)} more`;
}
function lkBuy() {
  const list = lkTab === 'hat' ? HATS : COATS, id = lkSel[lkTab], it = list[id], o = own(); if (!o.includes(id)) { if (prog.cash < it.price) return; prog.cash = prog.cash - it.price; o.push(id); jset('an-own', o); [523, 659, 784, 1047].forEach((f, i) => note(f, i * .07, .2, 'triangle', .14)); buzz([20, 30, 60]); const st = $('lkstage'); st.classList.remove('pop'); void st.offsetWidth; st.classList.add('pop'); }
  const w = wear(); w[lkTab] = id; jset('an-wear', w); applyLook(); lkPaint();
}
function lockerOpen() { const L = $('locker'); L.classList.remove('hide'); paintCash(); if (!Object.keys(thumbs).length) makeThumbs(); lkSel = wear(); lkTab = 'hat'; lkSize(); lkShowLook(); lkPaint(); if (!pv.raf) pv.raf = requestAnimationFrame(lkLoop); }
function lockerClose() { $('locker').classList.add('hide'); lkSel = null; }

/* ---------- map logos ---------- */
const LOGOS = {
  1: () => `<div class="lgx lg1"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="22" fill="#3fa7ff" stroke="#123a6b" stroke-width="3"/><path d="M15 22c6-4 9 2 14-1s4 8 10 6 4 8-3 10-6-6-12-3-10-4-9-12z" fill="#3ddc6a" stroke="#123a6b" stroke-width="2"/><path d="M36 14c4 0 6 3 4 5s-6 0-4-5z" fill="#3ddc6a"/><ellipse cx="30" cy="30" rx="29" ry="9" fill="none" stroke="#ffd23f" stroke-width="3" transform="rotate(-18 30 30)"/></svg><b><span>EARTH<em>-ISH</em></span></b></div>`,
  2: () => `<div class="lg2"><svg viewBox="0 0 300 54">${[[0,30,22],[24,18,30],[56,8,20],[78,24,26],[106,2,18],[126,20,34],[162,12,20],[184,26,28],[214,6,22],[238,22,26],[266,14,34]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${54 - y}" fill="#24305a" stroke="#14204a" stroke-width="2"/>` + Array.from({ length: Math.floor((48 - y) / 9) }, (_, r) => [0, 1].map(c => (r + c + x) % 3 ? `<rect x="${x + 4 + c * (w / 2)}" y="${y + 5 + r * 9}" width="${w / 2 - 7}" height="4" fill="#ffe36b"/>` : '').join('')).join('')).join('')}</svg><b data-t="METROPOLIS"><span>METROPOLIS</span></b></div>`,
  3: () => `<div class="lg3"><svg viewBox="0 0 300 40"><path d="M4 6 Q150 30 296 6" fill="none" stroke="#7a3f22" stroke-width="3"/>${Array.from({ length: 11 }, (_, k) => { const x = 14 + k * 27, y = 6 + 22 * (1 - ((x - 150) / 146) ** 2) * .9; return `<path d="M${x - 11} ${y - 2} L${x + 11} ${y - 2} L${x} ${y + 16} Z" fill="${['#ff3d9a', '#ffd23f', '#3fc8ff', '#3ddc6a'][k % 4]}" stroke="#1d1640" stroke-width="2" stroke-linejoin="round"/>`; }).join('')}</svg><b>${[...'FUNLAND'].map((c, k) => `<i style="--i:${k};--c:${['#ff3d9a', '#ffd23f', '#3fc8ff', '#3ddc6a', '#ff8a1f', '#b26bff', '#ff3d9a'][k]}">${c}</i>`).join('')}</b></div>`,
  4: () => `<div class="lg4"><b>NEON</b><b>NIGHTS</b></div>`,
  5: () => `<div class="lg5"><svg class="crown" viewBox="0 0 48 34"><path d="M5 12l9 8 10-16 10 16 9-8-4 19H9z" fill="#ffd23f" stroke="#5a2e14" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="22" r="3" fill="#e5383b"/></svg><div class="rib"><svg viewBox="0 0 320 70"><path d="M4 22 L40 22 L40 62 L4 62 L18 42 Z" fill="#c9a35e" stroke="#5a2e14" stroke-width="3" stroke-linejoin="round"/><path d="M316 22 L280 22 L280 62 L316 62 L302 42 Z" fill="#c9a35e" stroke="#5a2e14" stroke-width="3" stroke-linejoin="round"/><path d="M30 10 Q160 -4 290 10 L290 54 Q160 40 30 54 Z" fill="#f4e3b5" stroke="#5a2e14" stroke-width="3" stroke-linejoin="round"/><path d="M40 16 Q160 4 280 16" fill="none" stroke="#d9bf86" stroke-width="2"/></svg><b>OLD TOWN</b></div></div>`,
  6: () => `<div class="lg6"><small><svg viewBox="0 0 24 24"><path d="M2 14l20-7-3 6-8 1-3 5H6l1-5z" fill="#ffd21f"/></svg>DEPARTURES</small><div class="fl">${[...'AIRPORT'].map((c, k) => `<i style="--i:${k}">${c}</i>`).join('')}</div></div>`,
  7: () => `<div class="lg7"><div class="top"><svg class="bio" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#ffc81f" stroke="#1a1a1a" stroke-width="3"/>${[0, 120, 240].map(a => `<circle cx="24" cy="14" r="8" fill="none" stroke="#1a1a1a" stroke-width="4" transform="rotate(${a} 24 24)"/>`).join('')}<circle cx="24" cy="24" r="4" fill="#1a1a1a"/></svg><b data-t="APOCALYPSE"><span>APOCALYPSE</span></b></div><svg class="drip" viewBox="0 0 300 18" preserveAspectRatio="none">${[18, 52, 91, 130, 168, 206, 247, 279].map((x, k) => `<path d="M${x - 5} 0 Q${x} ${6 + (k % 3) * 4} ${x} ${9 + (k % 3) * 4} Q${x + 1} ${14 + (k % 3) * 3} ${x + 5} 0 Z" fill="${k % 2 ? '#b8441c' : '#6a2410'}"/>`).join('')}</svg><em><span>CITY</span></em></div>`,
  8: () => `<div class="lg8"><svg viewBox="0 0 48 48"><path d="M4 18h40v24H4z" fill="#1d1d22" stroke="#ffc81f" stroke-width="2.500"/><path d="M4 10l38-6 2 10-38 6z" fill="#1d1d22" stroke="#ffc81f" stroke-width="2.500" stroke-linejoin="round"/>${[0, 1, 2, 3].map(k => `<path d="M${10 + k * 9} ${8.6 - k * 1.4}l6-1-4 9-6 1z" fill="#fff"/>`).join('')}<path d="M10 28h28M10 34h20" stroke="#fff" stroke-width="2.500"/></svg><b>STUDIO LOT</b>${Array.from({ length: 30 }, (_, k) => { const n = k < 12 ? ['top', k / 11] : k < 24 ? ['bot', (k - 12) / 11] : k < 27 ? ['l', (k - 24 + 1) / 4] : ['r', (k - 27 + 1) / 4]; const [s, t] = n, st = s === 'top' ? `left:${4 + t * 92}%;top:5px` : s === 'bot' ? `left:${4 + t * 92}%;bottom:-4px` : s === 'l' ? `left:6px;top:${t * 100}%` : `right:-3px;top:${t * 100}%`; return `<i class="bl${k % 2 ? ' k' : ''}" style="${st}"></i>`; }).join('')}</div>`
};
let logoT = 0;
function showLogo(p) { const el = $('maplogo'); if (!el || !LOGOS[p]) return; clearTimeout(logoT); el.innerHTML = LOGOS[p](); el.className = ''; void el.offsetWidth; el.className = 'on'; }
function hideLogo(now) { const el = $('maplogo'); if (!el) return; clearTimeout(logoT); if (now) { el.className = ''; return; } el.className = 'off'; logoT = setTimeout(() => { el.className = ''; }, 500); }
function landIn() {
  mode = 'intro'; aim = null; show(''); $('hud').classList.add('hide'); introHide = true; sim.pads[0].drop = 0; showLogo(planet);
  const me = sim.swarms[1], l = me.lead * 3; intro = { t: 0, start: [sim.P[l], sim.P[l + 1], sim.P[l + 2]], beat: -1 };
}
function cue(text, go) { const c = $('count3'); c.textContent = text; c.classList.toggle('go', !!go); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }
function introStep(dt) {
  const I = intro, pad = sim.pads[0]; if (hyper.busy) { pad.drop = 0; return; }
  I.t += dt; const me = sim.swarms[1], l = me.lead * 3, q = pad.p;
  if (!I.down && pad.drop >= 1) { I.down = I.t; burst(q[0], q[1], q[2], 3, 30, 1.5); shake = .3; note(70, 0, .35, 'sine', .2, 40); hiss(0, .35, 300, 1, .12, 120); buzz(45); }
  if (I.down) {
    const k = I.t - I.down, beat = Math.floor((k - .35) / .8);
    if (beat !== I.beat && beat >= 0 && beat <= 3) { I.beat = beat; if (beat < 3) { cue(String(3 - beat)); note(660, 0, .14, 'sine', .14); buzz(15); } else { cue('Go!', 1); setTimeout(() => $('count3').classList.remove('on'), 650); note(990, 0, .3, 'triangle', .16); note(1320, .08, .3, 'triangle', .1); buzz([20, 20, 40]); setTimeout(() => hideLogo(), 700); const a = I.start; for (let k2 = 0; k2 < 3; k2++) { sim.P[l + k2] = a[k2]; me.c[k2] = a[k2]; } I.pose = null; intro = null; introHide = false; begin(); $('hud').classList.remove('hide'); if (!coach) feed('Drag anywhere to start running', 2600); return; } }
    const T0 = .5, T1 = 1.12, T2 = 1.9, T3 = 2.45;
    if (!I.spot) { const u = [q[0] / R, q[1] / R, q[2] / R], v = [Rt.x * .45 - F.x * .9, Rt.y * .45 - F.y * .9, Rt.z * .45 - F.z * .9], dd = v[0] * u[0] + v[1] * u[1] + v[2] * u[2], t = [v[0] - u[0] * dd, v[1] - u[1] * dd, v[2] - u[2] * dd], tl = Math.hypot(...t) || 1, p = [0, 1, 2].map(k2 => u[k2] + t[k2] / tl * 3.9 / R), pl = Math.hypot(...p); I.spot = p.map(c => c / pl * R); I.start = I.spot; }
    const a = I.spot;
    if (k >= T0) {
      if (!I.out) { I.out = 1; introHide = false; hiss(0, .45, 700, .9, .16, 2600); note(520, 0, .4, 'sine', .1, 1300); buzz(20); }
      const dir = [a[0] - q[0], a[1] - q[1], a[2] - q[2]], dl = Math.hypot(...dir) || 1; for (let k2 = 0; k2 < 3; k2++) sim.D[l + k2] = dir[k2] / dl;
      let p = a, pitch0 = 0, lift = 0, kick = 0;
      if (k < T1) { const h = (k - T0) / (T1 - T0), up = 1 + (Math.sin(Math.PI * h) * 3.4 + (1 - h) * 1.1) / R; p = [0, 1, 2].map(k2 => (q[k2] + (a[k2] - q[k2]) * h) * up); pitch0 = -h * Math.PI * 2.5; }
      else {
        if (!I.landed) { I.landed = 1; burst(a[0], a[1], a[2], 3, 22, 1.1); shake = .32; note(90, 0, .25, 'sine', .22, 45); hiss(0, .25, 400, 1, .16, 150); setTimeout(() => { note(300, 0, .35, 'triangle', .1, 180); }, 260); buzz([50, 30, 20]); }
        if (k < T2) { const w = k - T1; pitch0 = -Math.PI / 2 + Math.sin(w * 30) * .06 * Math.exp(-w * 6); lift = .2; kick = w > .3 ? 1 : 0; }
        else { const h = Math.min(1, (k - T2) / (T3 - T2)), c = 1.7, b = 1 + (c + 1) * (h - 1) ** 3 + c * (h - 1) ** 2; pitch0 = -Math.PI / 2 * (1 - b); lift = .2 * (1 - h); if (!I.up) { I.up = 1; note(440, 0, .12, 'triangle', .1, 660); burst(a[0], a[1], a[2], 3, 8, .6); } }
      }
      for (let k2 = 0; k2 < 3; k2++) sim.P[l + k2] = p[k2]; const g = R / Math.hypot(...p); for (let k2 = 0; k2 < 3; k2++) me.c[k2] = p[k2] * g;
      I.pose = { pitch: pitch0, lift, kick, wob: k >= T3 ? Math.sin((k - T3) * 9) * .1 * Math.max(0, 1 - (k - T3) * 2) : 0 };
    }
  }
}

/* ---------- tutorial: a coached first round ---------- */
const COACH = [
  { text: () => 'Drag anywhere to walk', done: C => C.moved > 6 },
  { text: () => 'Walk into people to hypnotise them', done: C => C.gulped || sim.swarms[1].carry >= 8 },
  { text: () => 'Now run them back to your ship. Swallowing them makes you stronger', done: C => C.gulped, min: 2.6 },
  { text: () => 'Your number is your strength. Eat smaller crowds, avoid bigger ones', wait: 7 },
  { text: () => `Reach ${sim.TUNE.stations[0]} to take over a town hall. Glowing orbs make you huge`, wait: 8 },
  { text: () => 'Have the most aliens when the clock hits zero!', wait: 5 }
];
let coach = null;
function coachPaint() {
  const b = $('coach'); b.classList.remove('hide', 'ok'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  $('cotext').textContent = COACH[coach.i].text(); $('codots').innerHTML = COACH.map((_, i) => `<i class="${i <= coach.i ? 'on' : ''}"></i>`).join('');
  $('coachdrag').classList.toggle('hide', coach.i !== 0);
}
function coachStart() { coachOff(); if (store.get('an-tut') === '1') return; coach = { i: 0, t: 0, ok: 0, moved: 0, at: null, gulped: 0 }; document.body.classList.add('coaching'); coachPaint(); }
function coachOff(done) { if (done) store.set('an-tut', '1'); coach = null; document.body.classList.remove('coaching', 'coachaway'); $('coach').classList.add('hide'); $('coachdrag').classList.add('hide'); }
function coachStep(dt) {
  const C = coach, me = sim.swarms[1], l = me.lead * 3, at = [sim.P[l], sim.P[l + 1], sim.P[l + 2]];
  if (C.at && aim) { C.moved += Math.hypot(at[0] - C.at[0], at[1] - C.at[1], at[2] - C.at[2]); if (C.moved > 1) $('coachdrag').classList.add('hide'); } C.at = at; C.t += dt;
  if (C.ok) { if ((C.ok -= dt) <= 0) { C.ok = 0; C.t = 0; if (++C.i >= COACH.length) return coachOff(true); coachPaint(); } return; }
  const S = COACH[C.i];
  if (S.wait) { if (C.t > S.wait) C.ok = .01; } else if (C.t > (S.min || 1.4) && S.done(C)) { C.ok = 1; $('coach').classList.add('ok'); note(660, 0, .1, 'triangle', .1); note(990, .09, .18, 'triangle', .1); buzz(20); }
}
$('coskip').onclick = () => coachOff(true);
$('howbtn').onclick = () => { $('hoagain').textContent = 'Replay the tutorial'; $('howto').classList.remove('hide'); $('howto').scrollTop = 0; };
$('hoclose').onclick = () => $('howto').classList.add('hide');
$('hoagain').onclick = () => { store.set('an-tut', ''); $('hoagain').textContent = 'It will run in your next round'; };
let RS = { caught: 0, stolen: 0, crews: 0 }, lastStand = [];
function begin() { RS = { caught: 0, stolen: 0, crews: 0 }; $('view').classList.remove('lost'); $('again').classList.remove('nudge'); mode = 'play'; aim = null; show(''); coachStart(); if (!coach) toast(theme.hello, 2400); note(392, 0, .14); note(587, .1, .2); }
function start(p) { coachOff(); wakeSound(); const v = $('view'); v.style.transition = 'none'; v.classList.remove('lost'); void v.offsetWidth; requestAnimationFrame(() => { v.style.transition = ''; }); planet = typeof p === 'number' ? p : tourPlan(); tourBegin(planet); setup((Math.random() * 1e9) | 0, planet, []); frameUp(true); landIn(); }
/* leave most of them behind, squeeze a few back into the ship, and go */
let fly = null;
function garrison() { mode = 'crew'; const n = sim.swarms[1].count, crew = 10; $('stay').textContent = `${(n - crew).toLocaleString('en-GB')} aliens stay to hold ${sim.place.name}. ${crew} squeeze back into the ship.`; show('crew'); }
function takeOff(perk) { wakeSound();  mode = 'fly'; fly = { t: 0, next: tourPlan() }; show(''); $('hud').classList.add('hide'); for (let i = 0; i < 8; i++) note(120 + i * 45, i * .16, .3, 'sine', .12, 200 + i * 70); buzz([30, 30, 60]); }
function journey(dt) {                                    // up, through the stars, and down onto the next planet
  const f = fly, t = f.t += dt; const top = [C.x * .42 + F.x * .9, C.y * .42 + F.y * .9, C.z * .42 + F.z * .9], l = Math.hypot(...top), up = Math.max(0, f.there ? 1 - (t - 2.9) / 1.9 : (t - .3) / 1.7), e = f.there ? up * up : up ** 2.4, h = (R + .3 + e * R * 2.1) / l, k = 5.2 + e * 2;
  stand(ferry.instanceMatrix.array, 0, top[0] * R / l, top[1] * R / l, top[2] * R / l, C.x + Math.sin(t * 2) * .3, C.y, C.z, .3 + e * R * 2.1, k, k); tip(ferry.instanceMatrix.array, 0, Math.sin(t * 5) * .08); ferry.instanceColor.setXYZ(0, ...team[1]); ferry.count = 1; ferry.instanceMatrix.needsUpdate = ferry.instanceColor.needsUpdate = true;
  if (!f.there && up > 0 && up < 1) burst(top[0] * h - top[0] * .5, top[1] * h - top[1] * .5, top[2] * h - top[2] * .5, 4 + (t * 60 & 1), 2, 1.6);
  if (t > 1.6 && !f.warp) { f.warp = 1; hyper.go(() => { tourBegin(f.next); setup((Math.random() * 1e9) | 0, f.next, perkOf()); fly = null; ferry.count = 0; far = 1; frameUp(true); landIn(); gl.render(scene, cam); }, () => toast(sim.place.name, 1600)); }
  if (f.warp && !f.there) f.t = Math.min(f.t, 1.9);
  if (t > 5) { ferry.count = 0; fly = null; const L = sim.swarms[1].c; C.set(...L).normalize(); begin(); }
}
$('liftoff').onclick = () => takeOff(null);
function pause() { $('reportbox').classList.add('hide'); $('report').textContent = errLog.length ? `Copy error report (${errLog.length})` : 'Copy error report'; if (mode !== 'play') return; mode = 'rest'; stick = null; $('stick').style.opacity = 0; show('rest'); }
function resume() { mode = 'play'; last = 0; show(''); }
$('again').onclick = () => start(planet);
const hyper = (() => {
  const cv = $('warpfx'), g = cv.getContext('2d'), N = 340, st = []; let job = null;
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const seed = s => { s.a = Math.random() * 6.2832; s.d = Math.random(); s.w = .6 + Math.random() * 1.6; s.c = Math.random() < .25 ? '#b9a4ff' : Math.random() < .3 ? '#8fd8ff' : '#ffffff'; };
  for (let i = 0; i < N; i++) { st.push({}); seed(st[i]); }
  function frame(now) {
    const j = job; if (!j) return; const W = cv.width = innerWidth * Math.min(2, devicePixelRatio || 1), H = cv.height = innerHeight * Math.min(2, devicePixelRatio || 1), cx = W / 2, cy = H * .46, M = Math.hypot(W, H) * .55;
    const dt = Math.min(.05, (now - (j.last || now)) / 1000); j.last = now; let t, v, fade, flash;
    if (!j.done) { t = (now - j.t0) / 1000; const e = Math.min(1, t / .95); v = .25 + 5.5 * e * e * e; fade = ss(0, .3, t); flash = ss(.62, .95, t); }
    else { t = (now - j.t1) / 1000; v = .25 + 5.5 * (1 - ss(0, .9, t)); fade = 1 - ss(.35, 1.05, t); flash = 1 - ss(0, .45, t); }
    g.globalAlpha = 1; const bg = g.createRadialGradient(cx, cy, 0, cx, cy, M); bg.addColorStop(0, '#3b2a9c'); bg.addColorStop(.55, '#170f4a'); bg.addColorStop(1, '#07041a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.lineCap = 'round';
    for (const s of st) { s.d += v * dt * (.12 + s.d * .9); if (s.d > 1.25) { seed(s); s.d = Math.random() * .08; } const r1 = s.d * M, r0 = Math.max(0, s.d - Math.min(.55, .015 + v * .045)) * M, ca = Math.cos(s.a), sa = Math.sin(s.a);
      g.globalAlpha = Math.min(1, s.d * 2.2) * .9; g.strokeStyle = s.c; g.lineWidth = s.w * (1 + s.d * 2) * (W / 400); g.beginPath(); g.moveTo(cx + ca * r0, cy + sa * r0); g.lineTo(cx + ca * r1, cy + sa * r1); g.stroke(); }
    const glow = g.createRadialGradient(cx, cy, 0, cx, cy, M * .35); glow.addColorStop(0, `rgba(220,210,255,${.35 + .4 * v / 6})`); glow.addColorStop(1, 'rgba(220,210,255,0)'); g.globalAlpha = 1; g.fillStyle = glow; g.fillRect(0, 0, W, H);
    if (flash > 0) { g.globalAlpha = flash; g.fillStyle = '#f4f0ff'; g.fillRect(0, 0, W, H); }
    cv.style.opacity = fade;
    if (!j.done && t >= .95) { if (!j.white) { j.white = 1; requestAnimationFrame(frame); return; } j.done = 1; j.work(); j.t1 = performance.now(); j.last = 0; }
    else if (j.done && t >= 1.1) { cv.style.display = 'none'; job = null; j.end && j.end(); return; }
    requestAnimationFrame(frame);
  }
  return { go(work, end) { if (job) return; job = { t0: performance.now(), work, end }; cv.style.opacity = 0; cv.style.display = 'block'; requestAnimationFrame(frame); }, get busy() { return !!job; } };
})();
let warping = 0;
const go = p => { if (warping) return; warping = 1; $('maplist').classList.add('hide'); wakeSound(); note(523, 0, .12, 'triangle', .1); note(784, .08, .18, 'triangle', .1); buzz([20, 30, 40]); note(220, .1, .6, 'sine', .12, 880); hiss(.1, .7, 400, .9, .1, 4500); hyper.go(() => { $('menu').classList.remove('first'); start(p); far = 1; tick(1 / 60); }, () => { warping = 0; }); };
paintCash(); paintNext(); applyLook(); $('mplay').onclick = () => go(tourPlan()); $('mnext').onclick = () => { galaxyShow(); $('galaxy').classList.remove('hide'); $('galaxy').scrollTop = 0; }; $('gaclose').onclick = () => $('galaxy').classList.add('hide'); $('mcash').onclick = () => lockerOpen(); $('mlocker').onclick = () => lockerOpen(); $('lkclose').onclick = lockerClose; $('lkbuy').onclick = lkBuy; for (const b of $('lktabs').children) b.onclick = () => { lkTab = b.dataset.t; lkPaint(); }; addEventListener('resize', () => { if (pv && !$('locker').classList.contains('hide')) lkSize(); });
$('mboard').onclick = () => { $('maplist').classList.add('hide'); $('lbscreen').classList.remove('hide'); $('lbscreen').scrollTop = 0; lbShow(lbTab); };
$('lbclose').onclick = () => { $('menu').scrollLeft = 0; $('lbscreen').classList.add('hide'); $('lbnamebox').classList.add('hide'); };
$('lbname').onclick = () => { const box = $('lbnamebox'), inp = $('lbnameinput'); box.classList.toggle('hide'); inp.value = store.get('an-name') || ''; if (!box.classList.contains('hide')) inp.focus(); };
$('lbnamesave').onclick = () => { const c = $('lbnameinput').value.replace(/[^A-Za-z0-9 _.!-]/g, '').trim().slice(0, 16); if (c.length < 2) { $('lbnameinput').focus(); return; } store.set('an-name', c); $('lbnamebox').classList.add('hide'); Promise.all(Object.keys(PlanetSim.PLANETS).map(n => bestOf(+n) > 0 ? lbSubmit(+n, bestOf(+n)).catch(() => {}) : 0)).then(() => lbShow(lbTab)); };
const mapPicker = () => { $('lbscreen').classList.add('hide'); const L = $('maplist'); if (!L.childElementCount) { for (const [n, pl] of Object.entries(PlanetSim.PLANETS)) { const b = document.createElement('button'); b.className = 'soft'; b.textContent = pl.name; b.onclick = () => go(+n); L.append(b); } } L.classList.toggle('hide'); };
$('next').onclick = garrison; $('pause').onclick = pause; $('resume').onclick = resume;
const armTap = (b, ask, fn) => { if (b.dataset.armed) { clearTimeout(+b.dataset.armed); delete b.dataset.armed; b.textContent = b.dataset.label; b.classList.remove('armed'); fn(); return; } b.dataset.label = b.dataset.label || b.textContent; b.textContent = ask; b.classList.add('armed'); b.dataset.armed = setTimeout(() => { delete b.dataset.armed; b.textContent = b.dataset.label; b.classList.remove('armed'); }, 2600); };
function goMenu() { coachOff(); hideLogo(1); mode = 'menu'; aim = null; keys.clear(); stick = null; $('stick').style.opacity = 0; for (const id of ['feed', 'bonus', 'count3']) { const e = $(id); if (e) e.classList.remove('on', 'go', 'show'); } $('feed').textContent = ''; show('menu'); try { window.menuIntro(); } catch {} }
const showLock = () => { $('tlock').textContent = store.get('an-locked') === '1' ? 'Packs: locked' : 'Packs: unlocked'; };
const openSettings = () => { showLock(); $('setname').value = store.get('an-name') || ''; $('setver').textContent = `Act Natural! · ${BUILD}`; showMute(); $('reportbox').classList.add('hide'); $('setscreen').classList.remove('hide'); $('setscreen').scrollTop = 0; };
$('mset').onclick = openSettings; $('tpick').onclick = () => { $('setscreen').classList.add('hide'); $('maplist').classList.add('hide'); mapPicker(); }; $('tcash').onclick = () => { prog.cash = prog.cash + 1000; note(988, 0, .15, 'sine', .1); }; $('tall').onclick = () => { prog.n = FREE.length; paintNext(); note(988, 0, .15, 'sine', .1); }; $('psettings').onclick = openSettings; $('tlock').onclick = () => { store.set('an-locked', store.get('an-locked') === '1' ? '' : '1'); store.set('an-next', ''); showLock(); paintNext(); note(988, 0, .15, 'sine', .1); };
$('setclose').onclick = () => $('setscreen').classList.add('hide');
$('pmenu').onclick = () => armTap($('pmenu'), 'Tap to quit', goMenu);
$('restart').onclick = () => armTap($('restart'), 'Tap again to restart', () => { show(''); start(planet); });
$('endmenu').onclick = goMenu;
$('setnamesave').onclick = () => { const c = $('setname').value.replace(/[^A-Za-z0-9 _.!-]/g, '').trim().slice(0, 16); if (c.length < 2) { $('setname').focus(); return; } store.set('an-name', c); $('setname').value = c; const b = $('setnamesave'); b.textContent = 'Saved!'; setTimeout(() => b.textContent = 'Save', 1400); for (const n of Object.keys(PlanetSim.PLANETS)) { const v = bestOf(+n); if (v > 0) lbSubmit(+n, v).catch(() => {}); } };
$('resetall').onclick = () => armTap($('resetall'), 'Sure?', () => { try { for (const k of Object.keys(localStorage)) if (/^(planet-best|planet-held|an-best-|an-games|an-wins|an-streak|an-bosses|an-cash|an-own|an-wear|an-tut|an-tour|an-free|an-locked|an-packs|an-stars|an-played|an-fresh|an-next|an-last|an-day)/.test(k)) localStorage.removeItem(k); } catch {} applyLook(); paintCash(); paintNext(); const b = $('resetall'); b.textContent = 'Done'; setTimeout(() => b.textContent = 'Reset', 1600); });
$('report').onclick = () => { const txt = report(), box = $('reportbox'), b = $('report'); box.value = txt; const done = () => { b.textContent = 'Copied! Paste it into the chat'; }; const fall = () => { box.classList.remove('hide'); box.focus(); box.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} b.textContent = ok ? 'Copied! Paste it into the chat' : 'Press and hold the text to copy it'; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fall); else fall(); };
document.addEventListener('visibilitychange', () => document.hidden && pause());
function feed(t, ms = 1700) { const box = $('feed'); if (box.lastElementChild && box.lastElementChild.textContent === t) return; const d = document.createElement('div'); d.textContent = t; box.append(d); while (box.children.length > 2) box.firstElementChild.remove(); requestAnimationFrame(() => d.classList.add('on')); setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 300); }, Math.max(1800, ms + 600)); }
let toastT = 0; function toast(t, ms = 1700) { if (t === "You're in the lead!") return; if (t !== "You're in the lead!") return feed(t, ms); const el = $('toast'); el.textContent = t; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), ms); }
let lastFight = 0;
const confetti = (() => { const cv = $('confetti'), g = cv.getContext('2d'); let bits = [], run = 0;
  function frame(now) { const W2 = cv.width = innerWidth, H2 = cv.height = innerHeight, dt = Math.min(.05, (now - (run || now)) / 1000); run = now; g.clearRect(0, 0, W2, H2);
    bits = bits.filter(b => b.y < H2 + 30 && b.t < 6); for (const b of bits) { b.t += dt; b.vy += 520 * dt; b.vx *= .985; b.vy *= .985; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(1, Math.cos(b.t * b.f)); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore(); }
    if (bits.length) requestAnimationFrame(frame); else { cv.style.display = 'none'; run = 0; } }
  return (n = 160, from = .35) => { cv.style.display = 'block'; for (let k = 0; k < n; k++) { const left = k % 2; bits.push({ x: left ? -10 : innerWidth + 10, y: innerHeight * (from + Math.random() * .25), vx: (left ? 1 : -1) * (260 + Math.random() * 420), vy: -520 - Math.random() * 520, r: Math.random() * 6, vr: (Math.random() - .5) * 14, f: 6 + Math.random() * 10, w: 7 + Math.random() * 6, h: 10 + Math.random() * 8, t: 0, c: ['#ffd23f', '#3ddc6a', '#ff5fa8', '#56c7ff', '#b77cff', '#ffffff'][k % 6] }); } if (!run) requestAnimationFrame(frame); }; })();
function countUp(el, to, ms, tick, pre = '') { const t0 = performance.now(); let last = -1; return new Promise(done => { const f = now => { const k = Math.min(1, (now - t0) / ms), v = Math.round(to * (1 - (1 - k) ** 3)); el.textContent = pre + v; if (tick && v !== last && v % Math.max(1, Math.round(to / 18)) === 0) tick(k); last = v; k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); }
const wait = ms => new Promise(r => setTimeout(r, ms));
const Cap = t => t[0].toUpperCase() + t.slice(1);
function finish(win, by, why = '') { coachOff(!!coach && coach.i >= 3);
  $('chasebar').classList.add('hide'); $('bossarrow').classList.add('hide'); $('hud').classList.remove('chase');
  const me = sim.swarms[1], t = sim.endT, beatBoss = win && why !== 'time', allHalls = sim.fell >= sim.stations.length;
  if (win) { [523, 659, 784, 1047].forEach((f, i) => note(f, i * .11, .3, 'triangle', .2)); buzz([40, 40, 90]); confetti(120, .5); }
  else { [392, 370, 349, 330].forEach((f, i) => note(f, i * .38, i === 3 ? 1.1 : .36, 'sawtooth', .09, i === 3 ? 300 : f)); buzz([200, 100, 300]); $('view').classList.add('lost'); }
  if (win && !held().includes(planet)) store.set('planet-held', JSON.stringify([...held(), planet]));
  const parts = [['Humans hypnotised', RS.caught + RS.stolen, 1], ['Crews swallowed', RS.crews, 25], ['Town halls', sim.fell, 50]]; const ch = win && sim.chase; if (ch) parts.push([`${Cap(theme.boss)}'s crew grabbed`, ch.caught, 1]); if (win) parts.push([beatBoss ? `Victory + boss bonus` : 'Victory', 1, beatBoss ? 300 : 200]);
  const score = parts.reduce((a, p) => a + p[1] * p[2], 0), key = 'an-best-' + planet, prev = +store.get(key) || 0, record = score > prev, games = (+store.get('an-games') || 0) + 1, wins = (+store.get('an-wins') || 0) + (win ? 1 : 0), streak = win ? (+store.get('an-streak') || 0) + 1 : 0, bosses = (+store.get('an-bosses') || 0) + (ch && ch.boss ? 1 : 0);
  const rw = reward(win, score, record, prev, beatBoss, [true, allHalls, beatBoss]);
  if (record) store.set(key, String(score)); store.set('an-games', games); store.set('an-wins', wins); store.set('an-streak', streak); store.set('an-bosses', bosses);
  const cnt = {}; for (const [q, c] of lastStand) cnt[q] = c; cnt[1] = me.count; if (!win) for (let q = 2; q < CHIEF; q++) if (sim.swarms[q].alive) cnt[q] = sim.swarms[q].count; const order = Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a]); const place = order.indexOf(1) + 1, first = order[0] === 1 ? order[1] : order[0];
  const had = lastFight;
  setTimeout(async () => {
    mode = 'end'; const end = $('end'); end.classList.toggle('won', win); end.classList.toggle('lost', !win);
    $('verdict').textContent = $('verdict').dataset.t = win ? (beatBoss ? 'Victory!' : 'Planet taken!') : why === 'time' ? 'Outnumbered!' : 'Busted!';
    const ord = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
    $('why').textContent = win ? (beatBoss ? `You caught ${theme.boss} and ${sim.place.name} is yours.` : `Biggest crowd on ${sim.place.name}: ${cnt[1]} strong.` + (ch ? ` ${Cap(theme.boss)} got away with ${ch.total - ch.caught} of his crew.` : '')) : why === 'time' ? `${nameOf(order[0])} won with ${cnt[order[0]]}. You came ${ord(place)} with ${cnt[1]}.` : `${by === CHIEF ? theme.boss[0].toUpperCase() + theme.boss.slice(1) : nameOf(by)} caught you, ${sim.swarms[by].count} to ${had}.`;
    const pod = $('podium'); pod.replaceChildren(...order.slice(0, 3).map((q, n) => { const li = document.createElement('li'); li.className = q === 1 ? 'me' : ''; li.style.setProperty('--c', q === 1 ? '#3ddc6a' : sim.racers[q - 2].color); li.innerHTML = `<i>${n + 1}</i><span></span><b>${cnt[q]}</b>`; li.children[1].textContent = q === 1 ? 'You' : nameOf(q); return li; }));
    if (place > 3) { const li = document.createElement('li'); li.className = 'me'; li.style.setProperty('--c', '#3ddc6a'); li.innerHTML = `<i>${place}</i><span>You</span><b>${me.count}</b>`; pod.append(li); }
    const st = $('stars').children; [...st].forEach(x => x.className = ''); $('stars').classList.toggle('hide', !win);
    const tally = $('tally'); tally.replaceChildren(...parts.map(([a, n, m]) => { const d = document.createElement('div'); d.innerHTML = `<span></span><b>0</b>`; d.firstChild.textContent = a === 'Town halls' ? `${n}/${sim.stations.length} town halls taken` : m > 1 && n !== 1 ? `${a} ×${m}` : a; d.dataset.v = n * m; return d; }));
    $('score').textContent = '0'; $('lbline').textContent = ''; $('namebox').classList.add('hide'); $('newbest').className = ''; $('bestline').textContent = ''; $('career').textContent = `Played ${games} · Won ${wins}` + (streak > 1 ? ` · ${streak} wins in a row` : '') + (bosses ? ` · Bosses caught ${bosses}` : '');
    const gap = $('gap'); gap.classList.toggle('hide', win || !first); if (!win && first) { const top = cnt[order[0]], k = Math.max(.04, Math.min(1, cnt[1] / Math.max(1, top))); gap.firstElementChild.style.width = '0%'; gap.lastElementChild.textContent = order[0] === 1 ? '' : `${top - cnt[1]} short of 1st place`; setTimeout(() => gap.firstElementChild.style.width = (k * 100).toFixed(0) + '%', 600); }
    $('next').classList.toggle('hide', !win); $('next').textContent = `Fly to ${PNAME(rw.next)}`; $('again').classList.toggle('hide', win); $('again').textContent = 'Try again'; $('cashrow').classList.add('hide'); $('cashgot').textContent = '+0'; $('cashwhy').textContent = ''; { const d = $('discover'); d.classList.add('hide'); if (rw.found) { d.innerHTML = `New planet discovered: <b></b>`; d.lastElementChild.textContent = PNAME(rw.found); d.style.setProperty('--c', MAPC[rw.found] || '#ffd23f'); } }
    show('end'); requestAnimationFrame(() => end.classList.add('on'));
    if (win) { await wait(450); const earned = [true, allHalls, beatBoss]; for (let n = 0; n < 3; n++) { st[n].className = earned[n] ? 'got' : 'miss'; if (earned[n]) { note(880 + n * 220, 0, .25, 'triangle', .16); note(1320 + n * 330, .05, .3, 'sine', .08); buzz(25); } await wait(380); } }
    else await wait(500);
    let run = 0; for (const d of tally.children) { d.classList.add('on'); const v = +d.dataset.v; await countUp(d.lastElementChild, v, Math.min(700, 250 + v * 2), () => note(1200 + Math.random() * 300, 0, .03, 'square', .025)); run += v; await countUp($('score'), run, 280); await wait(120); }
    if (record) { $('newbest').className = 'on'; $('bestline').textContent = prev ? `Old best ${prev}` : 'First score on ' + sim.place.name; [784, 988, 1175, 1568].forEach((f, i) => note(f, i * .09, .35, 'triangle', .16)); buzz([30, 30, 30, 30, 80]); confetti(win ? 140 : 70, .25); }
    else { $('bestline').textContent = prev ? `Best ${prev} · ${prev - score} short` : 'Catch some humans to set a score'; if (!win) note(220, 0, .4, 'sine', .08, 180); }
    { const cr = $('cashrow'); cr.classList.remove('hide'); $('cashwhy').textContent = rw.why.join(' · '); await countUp($('cashgot'), rw.c, Math.min(900, 300 + rw.c * 3), () => note(1500 + Math.random() * 400, 0, .03, 'sine', .03), '+'); note(1047, 0, .2, 'triangle', .12); if (rw.found) { await wait(250); $('discover').classList.remove('hide'); [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * .08, .3, 'triangle', .16)); confetti(90, .3); buzz([30, 30, 30, 80]); } }
    if (!win) $('again').classList.add('nudge');
    { const pl = planet, sc = score, lbl = $('lbline'); lbTab = pl; const send = () => { lbl.textContent = 'Saving to the leaderboard…'; lbSubmit(pl, sc).then(r => lbl.textContent = `You're #${r} on ${sim.place.name}`, () => lbl.textContent = 'Leaderboard offline'); };
      if (sc > 0) { if (store.get('an-name')) send(); else askName(send); } }
  }, win ? 2300 : 1500);
}
