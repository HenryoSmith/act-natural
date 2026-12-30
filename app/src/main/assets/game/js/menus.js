// menus, progression, locker, map logos, tutorial and results
/* ---------- screens ---------- */
let mode = 'menu', far = 1;
const menuLayout = () => { const W = innerWidth, H = innerHeight, k = 756 / 1344, logo = $('logo'), hero = $('hero'), sh = $('mshadow'), bg = $('mbg'), btn = $('mplay'); if (!logo) return; const lr = 494 / 900;
  if (W <= H * 1.05) { bg.style.objectPosition = '50% 100%'; const ih = Math.max(H, W / k), top = H - ih, lw = Math.min(W * .86, 460, H * .25 / lr), corner = $('mhow').offsetTop + $('mhow').offsetHeight + 8, lt = Math.max(28, H * .06, corner + 12 - lw * lr * .135, $('mcash').offsetTop + $('mcash').offsetHeight + 9); Object.assign(logo.style, { width: lw + 'px', top: lt + 'px', left: '50%' });
    const feet = top + ih * .8, room = feet - (lt + lw * lr + 4), hh = Math.min(ih * .43, H * .5, room, feet); Object.assign(hero.style, { height: hh + 'px', top: feet - hh + 'px', left: '50%' }); Object.assign(sh.style, { width: hh * .62 + 'px', height: hh * .1 + 'px', top: feet - hh * .05 + 'px', left: '50%' }); Object.assign(btn.style, { left: '50%', bottom: 'max(4.4vh, 24px, calc(env(safe-area-inset-bottom) + 12px))', top: '' }); sideButtons(feet - 36, lt + lw * lr + 40); }
  else { bg.style.objectPosition = '50% 72%'; const lw = Math.min(W * .4, 500, H * .48 / lr); Object.assign(logo.style, { width: lw + 'px', top: H * .1 + 'px', left: W * .28 + 'px' }); const hh = H * .8; Object.assign(hero.style, { height: hh + 'px', top: H * .13 + 'px', left: W * .72 + 'px' }); Object.assign(sh.style, { width: hh * .62 + 'px', height: hh * .1 + 'px', top: H * .91 + 'px', left: W * .72 + 'px' }); Object.assign(btn.style, { left: W * .28 + 'px', top: H * .1 + lw * lr + 26 + 'px', bottom: 'auto' }); sideButtons(H * .93 - 36, 98); } menuFx(); };
/* the middle of the last button, and the highest the first one may go */
const sideButtons = (end, first) => { const gap = Math.min(92, Math.max(74, (end - first) / 2)); ['mstore', 'mgoals', 'mboard'].forEach((id, k) => { $(id).style.top = end - (2 - k) * gap - 33 + 'px'; }); };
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
const show = id => { crumb(id ? 'screen: ' + id : 'playing'); if (id === 'menu') { paintCash(); paintLevel(); } else $('menu').classList.remove('intro'); if (id === 'levels') $('levels').classList.remove('warp'); for (const s of ['menu', 'levels', 'rest', 'offer', 'end', 'crew', 'graduate']) $(s).classList.toggle('hide', s !== id); $('hud').classList.toggle('hide', outside()); if (id !== 'end') { $('end').classList.remove('on'); dblClose(false); } if (id === 'menu') menuLayout(); };      // last, because it measures the buttons
const clock = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const held = () => { try { return JSON.parse(store.get('planet-held') || '[]'); } catch { return []; } }, perkOf = () => [];
function choose(p) { planet = p; setup(20261217 + p, p); C.set(.3, .35, 1).normalize(); frameUp(true); }

let intro = null, introHide = false;

/* ---------- progression: Space Cash, and which planet comes next ---------- */
const CASH_SVG = '<svg class="cash" viewBox="0 0 32 20" aria-hidden="true"><rect x="1.2" y="1.2" width="29.6" height="17.6" rx="3" fill="#3ddc6a" stroke="#0d3b22" stroke-width="2.2"/><rect x="4.5" y="4.2" width="23" height="11.6" rx="2" fill="none" stroke="#b8f5c8" stroke-width="1.300"/><ellipse cx="16" cy="11.6" rx="7.2" ry="2.300" fill="#0d3b22"/><path d="M12.2 11.1a3.8 3.4 0 0 1 7.6 0z" fill="#b8f5c8" stroke="#0d3b22" stroke-width="1.100"/></svg>';
const PNAME = p => PlanetSim.PLANETS[p].name;
/* four free maps make up the Home Galaxy (won one at a time); every other map lives in a pack */
const FREE = [1, 2, 3, 6];
const PACKS = [
  { id: 'mega', name: 'Mega City', maps: [9] },
  { id: 'horror', name: 'Horror', maps: [7, 13] },
  { id: 'neon', name: 'Neon', maps: [4, 10] },
  { id: 'time', name: 'Time Travel', maps: [5, 11, 15] },
  { id: 'show', name: 'Showtime', maps: [8, 16] },
  { id: 'snow', name: 'Sugar and Snow', maps: [12, 14] }
];
const OWNER = TEST_BUILD;   // in the test version every pack is unlocked. In the store versions packs have to be bought (js/shop.js)
const ownsPack = id => (OWNER && store.get('an-locked') !== '1') || jget('an-packs', []).includes(id);
const openMaps = () => [...FREE.slice(0, prog.n), ...PACKS.filter(k => ownsPack(k.id)).flatMap(k => k.maps)];
const jget = (k, d) => { try { const v = JSON.parse(store.get(k)); return v == null ? d : v; } catch { return d; } }, jset = (k, v) => store.set(k, JSON.stringify(v));
const fmt = n => Math.round(n).toLocaleString('en-GB');
const prog = {
  get cash() { return +store.get('an-cash') || 0; }, set cash(v) { store.set('an-cash', String(Math.max(0, Math.round(v)))); paintCash(); },
  get n() { const v = +store.get('an-free') || FREE.filter(p => p <= (+store.get('an-tour') || 1)).length; return Math.max(1, Math.min(FREE.length, v)); }, set n(v) { store.set('an-free', String(Math.max(1, Math.min(FREE.length, v)))); },
  /* the most stars in one game on each planet. One that was 100% done before there were five stars has all five */
  stars: () => { const st = jget('an-stars', {}); for (const p of fullDone()) st[p] = 5; return st; }, played: () => jget('an-played', {})
};
function paintCash() { for (const e of document.querySelectorAll('.cashn')) e.textContent = fmt(prog.cash); }
/* the game picks your next planet: a new discovery first, then the ones you have not mastered, never the same twice running */
function tourPlan(fresh = false) {
  const open = openMaps(), fr = +store.get('an-fresh'); if (fr && open.includes(fr)) return fr;
  const pl = prog.played(); if (!Object.keys(pl).length) return FREE[0];
  const last = +store.get('an-last'), want = +store.get('an-next');
  if (!fresh && want && open.includes(want) && (want !== last || open.length === 1)) return want;
  if (open.length === 1) return open[0];
  const st = prog.stars(), front = prog.n < FREE.length ? FREE[prog.n - 1] : 0, c = open.filter(p => p !== last), w = c.map(p => 1 + (5 - (st[p] || 0)) * .85 + (pl[p] ? 0 : 2) + (p === front ? 2.5 : 0));
  let r = Math.random() * w.reduce((a, b) => a + b, 0), pick = c[0]; for (let k = 0; k < c.length; k++) if ((r -= w[k]) <= 0) { pick = c[k]; break; }
  store.set('an-next', String(pick)); return pick;
}
function tourBegin(p) { store.set('an-last', String(p)); if (+store.get('an-fresh') === p) store.set('an-fresh', ''); store.set('an-next', ''); const pl = prog.played(); pl[p] = (pl[p] || 0) + 1; jset('an-played', pl); }
function reward(win, score, record, prev, earned) {
  const why = [], more = toughPay(sim.level); let c = Math.round(score / 7 * (1 + more / 100)); if (more) why.push('Skill bonus');      // the size stays hidden, because it would give the difficulty away
  const today = new Date().toDateString(); if (win && store.get('an-day') !== today) { store.set('an-day', today); c *= 2; why.push('First win today ×2'); }
  if (record && prev) { c += 50; why.push('New best +50'); }
  const st = prog.stars(), got = earned.filter(Boolean).length; if (got > (st[planet] || 0)) { st[planet] = got; jset('an-stars', st); }
  let found = 0; if (win && planet === FREE[prog.n - 1] && prog.n < FREE.length) { prog.n = prog.n + 1; found = FREE[prog.n - 1]; store.set('an-fresh', String(found)); c += 100; why.push('New planet +100'); }
  c = Math.max(win ? 20 : 5, c); prog.cash = prog.cash + c; return { c, why, found, next: tourPlan(true) };
}
/* every planet and how well you have done on it, for the Planets tab in Missions */
function planetList() {
  const n = prog.n, st = prog.stars(), open = openMaps(), fresh = +store.get('an-fresh'), full = fullDone(), fb = findBest();
  let i = 0;
  const item = (cls, col, orb, title, sub, stars = -1) => `<li class="${cls}" style="--c:${col};--i:${i++}"><i class="orb">${orb}</i><div><b>${title}</b><small>${sub}</small></div><span class="gst${stars > 4 ? ' full' : ''}">${stars < 0 ? '' : [0, 1, 2, 3, 4].map(k => `<i class="${k < stars ? 'on' : ''}"></i>`).join('')}</span></li>`;
  const planetRow = p => { const s = st[p] || 0; return item(fresh === p ? 'nx' : '', MAPC[p] || '#fff', '', PNAME(p), fresh === p ? 'Just discovered!' : s > 4 ? '100% mastered' : `Best: ${fb[p] || 0} of 5 ${nameFind(p)}`, s); };
  const section = (title, tag, on, rows) => `<h3 class="ghead"><span>${title}</span><em class="${on ? 'on' : ''}">${tag}</em></h3><ol>${rows}</ol>`;
  let html = section('Home Galaxy', 'Free', true, FREE.map((p, k) => k < n ? planetRow(p) : item('lock', '#fff', '?', 'Undiscovered', k === n ? `Win on ${PNAME(FREE[n - 1])} to discover` : 'Further out in the galaxy')).join(''));
  for (const k of PACKS) { const has = ownsPack(k.id); html += section(`${k.name} pack`, has ? 'Unlocked' : '<button class="gosee">In the Store</button>', has, k.maps.map(p => has ? planetRow(p) : item('lock', '#fff', LOCK_SVG, PNAME(p), 'In this pack')).join('')); }
  return `<p class="glnote">${open.length} planet${open.length === 1 ? '' : 's'} open · ${open.reduce((a, p) => a + (st[p] || 0), 0)} of ${open.length * 5} stars · ${full.length} at 100%</p><div class="galist">${html}</div><p class="gahelp">You don't pick where you land. Win on your newest Home planet to discover the next one.</p>`;
}
const LOCK_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#cfc8ff" stroke-width="2.6" stroke-linecap="round"/><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#cfc8ff"/></svg>';

/* ---------- map logos ---------- */
const LOGOS = {
  0: () => `<div class="lg0"><svg viewBox="0 0 64 44"><path d="M32 4L62 17 32 30 2 17z" fill="#3a2f9e" stroke="#1d1640" stroke-width="3" stroke-linejoin="round"/><path d="M15 24v10c0 8 34 8 34 0V24L32 31z" fill="#5a4ad0" stroke="#1d1640" stroke-width="3" stroke-linejoin="round"/><path d="M32 17l22 5v12" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="54" cy="37" r="4" fill="#ffd23f"/></svg><b data-t="ALIEN TRAINING">ALIEN TRAINING</b></div>`,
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
function showLogo(p) { const el = $('maplogo'); if (!el || !LOGOS[p]) return; clearTimeout(logoT); el.innerHTML = LOGOS[p]() + (p ? `<p class="lgf" style="--p:${p - 1}"><i class="fdi"></i>Find 5 ${nameFind(p)}</p>` : ''); el.className = ''; void el.offsetWidth; el.className = 'on'; }
function hideLogo(now) { const el = $('maplogo'); if (!el) return; clearTimeout(logoT); if (now) { el.className = ''; return; } el.className = 'off'; logoT = setTimeout(() => { el.className = ''; }, 500); }
function landIn() {
  mode = 'intro'; aim = null; show(''); $('hud').classList.add('hide'); introHide = true; sim.pads[0].drop = 0; showLogo(training ? 0 : planet); soundScene(); setTimeout(() => intro && sfx('shipin', { line: 'big' }), hyper.busy ? 500 : 60);
  const me = sim.swarms[1], l = me.lead * 3; intro = { t: 0, start: [sim.P[l], sim.P[l + 1], sim.P[l + 2]], beat: -1 };
  frameUp(true);                                             // again, now that the camera knows where you are landing
}
function cue(text, go) { const c = $('count3'); c.textContent = text; c.classList.toggle('go', !!go); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }
function introStep(dt) {
  const I = intro, pad = sim.pads[0]; if (hyper.busy) { pad.drop = 0; return; }
  I.t += dt; const me = sim.swarms[1], l = me.lead * 3, q = pad.p;
  if (!I.down && pad.drop >= 1) { I.down = I.t; burst(q[0], q[1], q[2], 3, 30, 1.5); shake = .3; sfx('shipland', { line: 'big' }); buzz(45); }
  if (I.down) {
    const k = I.t - I.down, beat = Math.floor((k - .35) / .8);
    if (beat !== I.beat && beat >= 0 && beat <= 3) { I.beat = beat; if (beat < 3) { cue(String(3 - beat)); countSound(3 - beat); buzz(15); } else { cue('Go!', 1); setTimeout(() => $('count3').classList.remove('on'), 650); goSound(); buzz([20, 20, 40]); setTimeout(() => hideLogo(), 700); const a = I.start; for (let k2 = 0; k2 < 3; k2++) { sim.P[l + k2] = a[k2]; me.c[k2] = a[k2]; } I.pose = null; intro = null; introHide = false; begin(); $('hud').classList.remove('hide'); if (!coach) feed('Drag anywhere to start running', 2600); return; } }
    const T0 = .5, T1 = 1.12, T2 = 1.9, T3 = 2.45;
    if (!I.spot) { const u = [q[0] / R, q[1] / R, q[2] / R], v = [Rt.x * .45 - F.x * .9, Rt.y * .45 - F.y * .9, Rt.z * .45 - F.z * .9], dd = v[0] * u[0] + v[1] * u[1] + v[2] * u[2], t = [v[0] - u[0] * dd, v[1] - u[1] * dd, v[2] - u[2] * dd], tl = Math.hypot(...t) || 1, p = [0, 1, 2].map(k2 => u[k2] + t[k2] / tl * 3.9 / R), pl = Math.hypot(...p); I.spot = p.map(c => c / pl * R); I.start = I.spot; }
    const a = I.spot;
    if (k >= T0) {
      if (!I.out) { I.out = 1; introHide = false; sfx('tumble'); buzz(20); }
      const dir = [a[0] - q[0], a[1] - q[1], a[2] - q[2]], dl = Math.hypot(...dir) || 1; for (let k2 = 0; k2 < 3; k2++) sim.D[l + k2] = dir[k2] / dl;
      let p = a, pitch0 = 0, lift = 0, kick = 0;
      if (k < T1) { const h = (k - T0) / (T1 - T0), up = 1 + (Math.sin(Math.PI * h) * 3.4 + (1 - h) * 1.1) / R; p = [0, 1, 2].map(k2 => (q[k2] + (a[k2] - q[k2]) * h) * up); pitch0 = -h * Math.PI * 2.5; }
      else {
        if (!I.landed) { I.landed = 1; burst(a[0], a[1], a[2], 3, 22, 1.1); shake = .32; sfx('splat'); sfx('oof', { after: .12 }); buzz([50, 30, 20]); }
        if (k < T2) { const w = k - T1; pitch0 = -Math.PI / 2 + Math.sin(w * 30) * .06 * Math.exp(-w * 6); lift = .2; kick = w > .3 ? 1 : 0; }
        else { const h = Math.min(1, (k - T2) / (T3 - T2)), c = 1.7, b = 1 + (c + 1) * (h - 1) ** 3 + c * (h - 1) ** 2; pitch0 = -Math.PI / 2 * (1 - b); lift = .2 * (1 - h); if (!I.up) { I.up = 1; sfx('boing', { v: -2 }); burst(a[0], a[1], a[2], 3, 8, .6); } }
      }
      for (let k2 = 0; k2 < 3; k2++) sim.P[l + k2] = p[k2]; const g = R / Math.hypot(...p); for (let k2 = 0; k2 < 3; k2++) me.c[k2] = p[k2] * g;
      I.pose = { pitch: pitch0, lift, kick, wob: k >= T3 ? Math.sin((k - T3) * 9) * .1 * Math.max(0, 1 - (k - T3) * 2) : 0 };
    }
  }
}

let RS = { caught: 0, stolen: 0, crews: 0 }, lastStand = [];
function begin() { count2.played = 0; RS = { caught: 0, stolen: 0, crews: 0, mega: 0 }; if (!training) diaryGame(); $('view').classList.remove('lost'); $('again').classList.remove('nudge'); mode = 'play'; aim = null; show(''); sim.ask = training ? null : offerTime; if (training) trainBegin(); else toast(theme.hello, 2400); }
function start(p, train = 0) { count2.auto = 0; diaryQuit('started again'); runNow(); trainOff(); training = train; wakeSound(); const v = $('view'); v.style.transition = 'none'; v.classList.remove('lost'); void v.offsetWidth; requestAnimationFrame(() => { v.style.transition = ''; }); planet = typeof p === 'number' ? p : tourPlan(); if (!training) tourBegin(planet); crumb('building ' + PNAME(planet)); setup(training ? TRAIN_SEED : (Math.random() * 1e9) | 0, planet, []); crumb('built'); frameUp(true); landIn(); }
/* leave most of them behind, squeeze a few back into the ship, and go */
let fly = null;
function garrison() { count2.auto = 0; mode = 'crew'; const n = sim.swarms[1].count, crew = 10; $('stay').textContent = `${(n - crew).toLocaleString('en-GB')} aliens stay to hold ${sim.place.name}. ${crew} squeeze back into the ship.`; show('crew'); }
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
/* the phone's Back button: closes the page or pop-up on top, or pauses a game. 0 means there was nothing to close, and the app goes to the background */
function backKey() {
  if (mode === 'play') { pause(); return mode === 'rest' ? 1 : 0; } if (dblOpen()) { $('dblno').click(); return 1; }
  const b = [...document.querySelectorAll('.pback, #lbclose')].find(e => { const c = e.getBoundingClientRect(), t = c.width && document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2); return t && e.contains(t) && !e.classList.contains('off'); }); if (!b) return 0; b.click(); return 1;
}
function pause() { $('reportbox').classList.add('hide'); $('report').textContent = errLog.length ? `Copy error report (${errLog.length})` : 'Copy error report'; if (mode !== 'play' || sim.over) return; mode = 'rest'; stick = null; $('stick').style.opacity = 0; show('rest'); }
function resume() { wakeSound(); mode = 'play'; last = 0; show(''); }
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
const go = (p, train) => { if (warping) return; warping = 1; $('maplist').classList.add('hide'); wakeSound(); chime([392, 494, 587], .07); buzz([20, 30, 40]); note(147, .1, .6, 'sine', .14, 587); hiss(.1, .7, 300, .9, .07, 1500); hyper.go(() => { $('menu').classList.remove('first'); start(p, train); far = 1; tick(1 / 60); }, () => { warping = 0; }); };
paintCash(); applyLook(); $('mcash').onclick = () => storeOpen(canShop() ? 'cash' : 'lock'); $('mstore').onclick = () => storeOpen(); $('lkclose').onclick = () => storeClose(); for (const b of $('shtabs').children) b.onclick = () => storeTab(b.dataset.t); $('lkbuy').onclick = lkBuy; for (const b of $('lktabs').children) b.onclick = () => lkShow(b.dataset.t); addEventListener('resize', () => { if (pv && lockerOn()) lkSize(); });
$('mboard').onclick = () => { $('maplist').classList.add('hide'); $('lbscreen').classList.remove('hide'); $('lbscreen').scrollTop = 0; lbShow(lbTab); };
$('lbclose').onclick = () => { $('menu').scrollLeft = 0; $('lbscreen').classList.add('hide'); $('lbnamebox').classList.add('hide'); };
$('lbname').onclick = () => { const box = $('lbnamebox'), inp = $('lbnameinput'); box.classList.toggle('hide'); inp.value = store.get('an-name') || ''; if (!box.classList.contains('hide')) inp.focus(); };
$('lbnamesave').onclick = () => { const c = $('lbnameinput').value.replace(/[^A-Za-z0-9 _.!-]/g, '').trim().slice(0, 16); if (c.length < 2) { $('lbnameinput').focus(); return; } vet(c, $('lbnameinput'), () => { store.set('an-name', c); $('lbnamebox').classList.add('hide'); Promise.all(Object.keys(PlanetSim.PLANETS).map(n => bestOf(+n) > 0 ? lbSubmit(+n, bestOf(+n)).catch(() => {}) : 0)).then(() => lbShow(lbTab)); }); };
const mapPicker = () => { $('lbscreen').classList.add('hide'); const L = $('maplist'); if (!L.childElementCount) { L.innerHTML = '<h3>Choose a map</h3>'; for (const [n, pl] of Object.entries(PlanetSim.PLANETS)) { const b = document.createElement('button'); b.className = 'soft'; b.style.setProperty('--c', MAPC[n] || '#fff'); b.innerHTML = '<i></i>'; b.append(pl.name); b.onclick = () => go(+n); L.append(b); } const x = document.createElement('button'); x.className = 'soft shut'; x.textContent = 'Back'; x.onclick = () => L.classList.add('hide'); L.append(x); } L.scrollTop = 0; L.classList.toggle('hide'); };
$('next').onclick = garrison; $('pause').onclick = pause; $('resume').onclick = resume;
const armTap = (b, ask, fn) => { if (b.dataset.armed) { clearTimeout(+b.dataset.armed); delete b.dataset.armed; b.textContent = b.dataset.label; b.classList.remove('armed'); fn(); return; } b.dataset.label = b.dataset.label || b.textContent; b.textContent = ask; b.classList.add('armed'); b.dataset.armed = setTimeout(() => { delete b.dataset.armed; b.textContent = b.dataset.label; b.classList.remove('armed'); }, 2600); };
function goMenu() { diaryQuit('went to the menu'); trainOff(); hideLogo(1); mode = 'menu'; aim = null; keys.clear(); stick = null; $('stick').style.opacity = 0; for (const id of ['feed', 'count3']) { const e = $(id); if (e) e.classList.remove('on', 'go', 'show'); } $('feed').textContent = ''; show('menu'); try { window.menuIntro(); } catch {} setTimeout(() => mode === 'menu' && unlockAll(), 900); }
const showLock = () => { if (!TEST_BUILD) return; $('tlevel').textContent = `Rival level for the next game: ${rivalLevel().toFixed(1)} (-3 gentle, 10 fierce). Players never see this`; $('tlock').textContent = store.get('an-locked') === '1' ? 'Packs: locked' : 'Packs: unlocked'; };
const openSettings = () => { showLock(); $('setname').value = store.get('an-name') || ''; $('setver').textContent = `Act Natural! · ${BUILD}`; showMute(); $('reportbox').classList.add('hide'); $('setscreen').classList.remove('hide'); $('setscreen').scrollTop = 0; };
$('mset').onclick = openSettings; $('tpick').onclick = () => { $('setscreen').classList.add('hide'); $('maplist').classList.add('hide'); mapPicker(); }; $('tcash').onclick = () => { prog.cash = prog.cash + 1000; note(392, 0, .15, 'sine', .12); }; $('tall').onclick = () => { prog.n = FREE.length; note(392, 0, .15, 'sine', .12); }; $('psettings').onclick = openSettings; $('tlock').onclick = () => { store.set('an-locked', store.get('an-locked') === '1' ? '' : '1'); jset('an-packs', []); store.set('an-next', ''); showLock(); note(392, 0, .15, 'sine', .12); };
$('setclose').onclick = () => $('setscreen').classList.add('hide');
$('pmenu').onclick = () => armTap($('pmenu'), 'Tap to quit', goMenu);
$('restart').onclick = () => armTap($('restart'), 'Tap again to restart', () => { show(''); start(planet, training); });
$('endmenu').onclick = goMenu;
$('setnamesave').onclick = () => { const c = $('setname').value.replace(/[^A-Za-z0-9 _.!-]/g, '').trim().slice(0, 16); if (c.length < 2) { $('setname').focus(); return; } vet(c, $('setname'), () => { store.set('an-name', c); $('setname').value = c; const b = $('setnamesave'); b.textContent = 'Saved!'; setTimeout(() => b.textContent = 'Save', 1400); for (const n of Object.keys(PlanetSim.PLANETS)) { const v = bestOf(+n); if (v > 0) lbSubmit(+n, v).catch(() => {}); } }); };
$('resetall').onclick = () => armTap($('resetall'), 'Sure?', () => { try { for (const k of Object.keys(localStorage)) if (/^(planet-best|planet-held|an-best-|an-games|an-wins|an-streak|an-bosses|an-cash|an-own|an-wear|an-tut|an-tour|an-free|an-locked|an-stars|an-played|an-fresh|an-next|an-last|an-day|an-stats|an-mis|an-ach|an-new|an-unseen|an-xp|an-nudge|an-code|an-peak|an-three|an-finds|an-full|an-lvl|an-run|an-live|an-show|an-log|an-setup)/.test(k)) localStorage.removeItem(k); } catch {} threes(); diaryClear(); applyLook(); paintCash(); paintLevel(); const b = $('resetall'); b.textContent = 'Done'; setTimeout(() => b.textContent = 'Reset', 1600); });
function copyOut(txt, b, box) { box.value = txt; const done = () => { b.textContent = 'Copied! Paste it into the chat'; }; const fall = () => { box.classList.remove('hide'); box.focus(); box.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} b.textContent = ok ? 'Copied! Paste it into the chat' : 'Press and hold the text to copy it'; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fall); else fall(); }
$('report').onclick = () => copyOut(report(), $('report'), $('reportbox'));
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); restSound(); } else wakeSound(); });
function feed(t, ms = 1700) { if (training) return; const box = $('feed'); if (box.lastElementChild && box.lastElementChild.textContent === t) return; const d = document.createElement('div'); d.textContent = t; box.append(d); while (box.children.length > 2) box.firstElementChild.remove(); requestAnimationFrame(() => d.classList.add('on')); setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 300); }, Math.max(1800, ms + 600)); }
let toastT = 0; function toast(t, ms = 1700) { if (t === "You're in the lead!") return; if (t !== "You're in the lead!") return feed(t, ms); const el = $('toast'); el.textContent = t; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), ms); }
let lastFight = 0;
const confetti = (() => { const cv = $('confetti'), g = cv.getContext('2d'); let bits = [], run = 0;
  function frame(now) { const W2 = cv.width = innerWidth, H2 = cv.height = innerHeight, dt = Math.min(.05, (now - (run || now)) / 1000); run = now; g.clearRect(0, 0, W2, H2);
    bits = bits.filter(b => b.y < H2 + 30 && b.t < 6); for (const b of bits) { b.t += dt; b.vy += 520 * dt; b.vx *= .985; b.vy *= .985; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(1, Math.cos(b.t * b.f)); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore(); }
    if (bits.length) requestAnimationFrame(frame); else { cv.style.display = 'none'; run = 0; } }
  return (n = 160, from = .35, v = 0) => { cv.style.display = 'block'; sfx('confetti', { line: 'big', v, gap: .25 }); for (let k = 0; k < n; k++) { const left = k % 2; bits.push({ x: left ? -10 : innerWidth + 10, y: innerHeight * (from + Math.random() * .25), vx: (left ? 1 : -1) * (260 + Math.random() * 420), vy: -520 - Math.random() * 520, r: Math.random() * 6, vr: (Math.random() - .5) * 14, f: 6 + Math.random() * 10, w: 7 + Math.random() * 6, h: 10 + Math.random() * 8, t: 0, c: ['#ffd23f', '#3ddc6a', '#ff5fa8', '#56c7ff', '#b77cff', '#ffffff'][k % 6] }); } if (!run) requestAnimationFrame(frame); }; })();
function countUp(el, to, ms, tick, pre = '', from = 0) { const t0 = performance.now(); let last = -1; return new Promise(done => { const f = now => { const k = Math.min(1, (now - t0) / ms), v = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); el.textContent = pre + v; if (tick && v !== last && v % Math.max(1, Math.round(to / 18)) === 0) tick(k); last = v; k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); }
/* the crowd claps for a prize. If they are still clapping for the last one they just carry on */
const clapping = () => sfx('applause', { line: 'big', gap: 1.6, v: -2 });
const wait = ms => new Promise(r => setTimeout(r, ms));
const PRIZE = { full: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#ffc81f"/><circle cx="24" cy="24" r="17" fill="#fff0a8"/><path d="M24 9.500l4.400 9 9.900 1.400-7.200 7 1.700 9.800-8.800-4.600-8.800 4.600 1.700-9.800-7.200-7 9.900-1.400z" fill="#ff9d1c"/></svg>', mis: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#ff2d4a"/><circle cx="24" cy="24" r="12.5" fill="#fff"/><circle cx="24" cy="24" r="6" fill="#ff2d4a"/></svg>', ach: '<svg viewBox="0 0 48 48"><path d="M13 6h22v11a11 11 0 0 1-22 0z M13 10H6c0 8 3 11 9 11 M35 10h7c0 8-3 11-9 11 M20 29h8v7h-8z M14 36h20v7H14z" fill="#ffd21f"/></svg>' };
/* a mission or award just paid out: a card bursts in, then flies down into your cash. Tap to hurry it along. */
function prizeShow(w) {
  return new Promise(done => {
    const el = $('prize'), card = el.firstElementChild;
    card.querySelector('.badge').innerHTML = PRIZE[w.kind]; card.querySelector('small').textContent = w.kind === 'full' ? '100% mastered!' : w.kind === 'ach' ? 'Award unlocked!' : 'Mission complete!'; card.querySelector('em').classList.toggle('hide', !w.pay); card.querySelector('b').textContent = w.name; card.querySelector('span').textContent = w.text || ''; card.querySelector('em').innerHTML = CASH_SVG + '+' + fmt(w.pay);
    el.className = ''; card.style.translate = card.style.scale = '';
    clapping(); buzz([40, 30, 40, 30, 120]); confetti(150, .3, 5); setTimeout(() => el.className === '' && confetti(90, .15, 0), 750);
    let gone = false; const born = performance.now();
    const leave = () => { if (gone) return; gone = true; clearTimeout(timer); const to = $(w.pay ? 'cashrow' : 'endfinds').getBoundingClientRect(), from = card.getBoundingClientRect(); el.className = 'go'; card.style.translate = `${to.left + to.width / 2 - from.left - from.width / 2}px ${to.top + to.height / 2 - from.top - from.height / 2}px`; card.style.scale = '.12'; sfx('whoosh', { line: 'big', v: -3 }); setTimeout(() => { el.className = 'hide'; if (w.pay) sfx('buy', { line: 'big', v: -4 }); buzz(30); done(); }, 430); };
    const timer = setTimeout(leave, w.pay ? 2300 : 3600); el.onclick = () => { if (performance.now() - born > 450) leave(); };
  });
}
const Cap = t => t[0].toUpperCase() + t.slice(1);
function finish(win, by, why = '') { snapCrowd(); trainOff();
  
  crumb(`game over: ${win ? 'won' : 'lost'}${why ? ' on ' + why : ''}`); const me = sim.swarms[1], t = sim.endT, allHalls = sim.fell >= sim.stations.length;
  if (win) { sfx('win'); buzz([40, 40, 90]); confetti(120, .5); }
  else { sfx('lose'); buzz([200, 100, 300]); $('view').classList.add('lost'); }
  if (win && !held().includes(planet)) store.set('planet-held', JSON.stringify([...held(), planet]));
  const parts = [['Humans hypnotised', RS.caught + RS.stolen, 1], ['Crews swallowed', RS.crews, 25], ['Town halls', sim.fell, 50]]; if (win) parts.push(['Victory', 1, 200]);
  const score = parts.reduce((a, p) => a + p[1] * p[2], 0), normal = RS.par ?? score, key = 'an-best-' + planet, prev = +store.get(key) || 0, record = normal > prev, games = (+store.get('an-games') || 0) + 1, wins = (+store.get('an-wins') || 0) + (win ? 1 : 0), streak = win ? (+store.get('an-streak') || 0) + 1 : 0;
  const earned = starsNow(win, allHalls, RS.crews), rw = reward(win, score, record, prev, earned);
  if (record) store.set(key, String(normal)); store.set('an-games', games); store.set('an-wins', wins); store.set('an-streak', streak); store.set('an-peak', String(Math.max(num('an-peak'), win1.peak)));
  feats(win, earned[1] && earned[2]); const inFull = findsAfter(earned.every(Boolean)); { const g = goalsAfter({ finds: sim.found, win, hyp: RS.caught + RS.stolen, crews: RS.crews, halls: sim.fell, sweep: allHalls, score, secs: t, mega: RS.mega, streak, planet }); rw.won = g.won; }
  const lv = lvAfter(score);
  const cnt = {}; for (const [q, c] of lastStand) cnt[q] = c; cnt[1] = me.count; if (!win) for (let q = 2; q < CHIEF; q++) if (sim.swarms[q].alive) cnt[q] = sim.swarms[q].count; const order = Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a]); skillAfter(win, cnt[1], Math.max(1, ...order.filter(q => q !== 1).map(q => cnt[q]))); const place = order.indexOf(1) + 1, first = order[0] === 1 ? order[1] : order[0];
  diaryEnd({ win, place, me: cnt[1], top: cnt[first] || 0, how: why === 'time' ? '' : win ? 'last crew standing' : `swallowed by ${by === CHIEF ? 'the boss' : nameOf(by)}`, halls: `${sim.fell}/${sim.stations.length}`, finds: sim.found, score, cash: rw.c });
  const had = lastFight, round = sim; shareReady(win, cnt[1], score);
  if (win) { const h = $('haul'); h.classList.remove('hide'); $('hud').classList.add('beaming'); $('feed').replaceChildren(); countUp(h.firstElementChild, me.count, 1900, k => sfx('count', { rate: .8 + k * .7, exact: 1 }), '+'); sfx('beamup', { line: 'big', v: -5, after: .2 }); }
  setTimeout(async () => {
    if (sim !== round || mode === 'menu') return; $('haul').classList.add('hide'); mode = 'end'; const end = $('end'); end.classList.remove('snug', 'snugger', 'snuggest'); end.classList.toggle('won', win); end.classList.toggle('lost', !win);
    $('verdict').textContent = $('verdict').dataset.t = win ? 'Planet taken!' : why === 'time' ? 'Outnumbered!' : 'Busted!';
    const ord = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
    $('why').textContent = win ? `Biggest crowd on ${sim.place.name}: ${cnt[1]} strong.` : why === 'time' ? `${nameOf(order[0])} won with ${cnt[order[0]]}. You came ${ord(place)} with ${cnt[1]}.` : `${by === CHIEF ? theme.boss[0].toUpperCase() + theme.boss.slice(1) : nameOf(by)} caught you, ${sim.swarms[by].count} to ${had}.`;
    const pod = $('podium'); pod.replaceChildren(...order.slice(0, 3).map((q, n) => { const li = document.createElement('li'); li.className = q === 1 ? 'me' : ''; li.style.setProperty('--c', q === 1 ? '#3ddc6a' : sim.racers[q - 2].color); li.innerHTML = `<i>${n + 1}</i><span></span><b>${cnt[q]}</b>`; li.children[1].textContent = q === 1 ? 'You' : nameOf(q); return li; }));
    if (place > 3) { const li = document.createElement('li'); li.className = 'me'; li.style.setProperty('--c', '#3ddc6a'); li.innerHTML = `<i>${place}</i><span>You</span><b>${me.count}</b>`; pod.append(li); }
    const st = $('stars').children; [...st].forEach(x => x.className = ''); $('stars').classList.toggle('hide', !win); findsRow();
    const tally = $('tally'); tally.replaceChildren(...parts.map(([a, n, m]) => { const d = document.createElement('div'); d.innerHTML = `<span></span><b>0</b>`; d.firstChild.textContent = a === 'Town halls' ? `${n}/${sim.stations.length} town halls taken` : m > 1 && n !== 1 ? `${a} ×${m}` : a; d.dataset.v = n * m; return d; }));
    $('score').textContent = '0'; $('lbline').textContent = ''; $('namebox').classList.add('hide'); $('newbest').className = ''; $('bestline').textContent = '';
    const gap = $('gap'); gap.classList.toggle('hide', win || !first); if (!win && first) { const top = cnt[order[0]], k = Math.max(.04, Math.min(1, cnt[1] / Math.max(1, top))); gap.firstElementChild.style.width = '0%'; gap.lastElementChild.textContent = order[0] === 1 ? '' : `${top - cnt[1]} short of 1st place`; setTimeout(() => gap.firstElementChild.style.width = (k * 100).toFixed(0) + '%', 600); }
    $('next').classList.toggle('hide', !win); $('next').textContent = 'Next game'; $('again').classList.toggle('hide', win); $('again').textContent = 'Try again'; $('cashrow').classList.add('hide'); $('xprow').classList.add('hide'); $('endstore').classList.add('hide'); $('cashgot').textContent = '+0'; $('cashwhy').textContent = ''; { const d = $('discover'); d.classList.add('hide'); if (rw.found) { d.innerHTML = `New planet discovered: <b></b>`; d.lastElementChild.textContent = PNAME(rw.found); d.style.setProperty('--c', MAPC[rw.found] || '#ffd23f'); } }
    show('end'); requestAnimationFrame(() => end.classList.add('on'));
    if (win) { await wait(450); for (let n = 0; n < 5; n++) { st[n].className = earned[n] ? 'got' : 'miss'; if (earned[n]) { sfx('star', { line: 'big', rate: [1, 1.26, 1.5, 1.68, 2][n], exact: 1 }); buzz(25); } await wait(300); } }
    else await wait(500);
    let run = 0; for (const d of tally.children) { d.classList.add('on'); const v = +d.dataset.v; await countUp(d.lastElementChild, v, Math.min(700, 250 + v * 2), k => sfx('count', { rate: .9 + k * .6, exact: 1 })); run += v; await countUp($('score'), run, 280); await wait(120); }
    if (record) { $('newbest').className = 'on'; $('bestline').textContent = prev ? `Old best ${prev}` : 'First score on ' + sim.place.name; clapping(); buzz([30, 30, 30, 30, 80]); confetti(170, .25, 5); }
    else { $('bestline').textContent = prev ? `Best ${prev} · ${prev - normal} short` : 'Catch some humans to set a score'; }
    { const cr = $('cashrow'); cr.classList.remove('hide'); $('cashwhy').textContent = rw.why.join(' · '); const coin = () => sfx('coin', { gap: .06, v: -2 }); await countUp($('cashgot'), rw.c, Math.min(900, 300 + rw.c * 3), coin, '+'); tune('bell', [988, 1175, 1568], .07, -3); await lvShow(lv, () => sim === round && mode === 'end');
      let cash = rw.c, bonus = 0; for (const w of rw.won) { await wait(250); if (sim !== round || mode !== 'end') return; await prizeShow(w); if (sim !== round || mode !== 'end') return; bonus += w.pay; $('cashwhy').textContent = [...rw.why, `Missions +${bonus}`].join(' · '); await countUp($('cashgot'), cash + w.pay, 500, coin, '+', cash); cash += w.pay; } if (rw.found) { await wait(250); $('discover').classList.remove('hide'); clapping(); confetti(170, .3, 5); buzz([30, 30, 30, 80]); } if (inFull && sim === round && mode === 'end') { await wait(250); await prizeShow({ kind: 'full', name: PNAME(planet), text: 'All 5 stars in one game', pay: 0 }); } if (sim === round && mode === 'end') await unlockAll(); if (sim === round && mode === 'end') { storeNudge(); offerDouble(rw.c, cash, () => { storeNudge(); askRating(win, wins); }); } }
    if (!win) $('again').classList.add('nudge');
    { const pl = planet, sc = normal, lbl = $('lbline'); lbTab = pl; const send = () => { lbl.textContent = 'Saving to the leaderboard…'; lbSubmit(pl, sc).then(r => lbl.textContent = `You're #${r} on ${sim.place.name}` + (RS.par == null ? '' : ` (${sc} at 4:00)`), () => lbl.textContent = 'Leaderboard offline'); };
      if (sc > 0) { if (store.get('an-name')) send(); else askName(send); } }
    crumb('results finished'); if (sim === round && mode === 'end') nextCount(win);
  }, win ? 2300 : 1500);
}
/* ---------- the next game starts by itself ----------
   25 seconds after the results have finished. Touching the screen starts the count again, and it waits while anything else is open or the phone is away. It only does this if you played the game that just ended, and pauses if nobody turns up for the new one */
const NEXTIN = 25, count2 = { t: 0, at: 0, timer: 0, played: 0, auto: 0 };
/* a win with a lot to show is taller than some phones, so everything closes up a little until the buttons fit */
function endFit() { const e = $('end'); e.classList.remove('snug', 'snugger', 'snuggest'); if (e.scrollHeight > innerHeight + 1) e.classList.add('snug'); if (e.scrollHeight > innerHeight + 1) e.classList.add('snugger'); if (e.scrollHeight > innerHeight + 1) e.classList.add('snuggest'); }
function nextCount(win) {
  nextStop(); endFit(); if (!count2.played) return; const round = sim, bar = $('nextin'), num2 = bar.querySelector('b'); bar.firstElementChild.textContent = win ? 'Next game in' : 'Trying again in'; bar.classList.add('on');
  const paint = () => { say(num2, String(Math.max(1, Math.ceil(count2.t)))); bar.style.setProperty('--k', (1 - count2.t / NEXTIN).toFixed(3)); }; count2.t = NEXTIN; count2.at = performance.now(); paint();
  const busy = () => document.hidden || unlocking || ADS.then || $('prize').className !== 'hide' || !$('locker').classList.contains('hide') || $('sharebox') || document.activeElement === $('nameinput');
  count2.timer = setInterval(() => {
    const now = performance.now(), dt = Math.min(1, (now - count2.at) / 1000); count2.at = now; if (sim !== round || mode !== 'end') return nextStop(); if (busy()) return; count2.t -= dt; paint();
    if (count2.t <= 0) { nextStop(); if (win) takeOff(null); else start(planet); count2.auto = 1; }
  }, 200);
}
function nextStop() { clearInterval(count2.timer); count2.timer = 0; $('nextin').classList.remove('on'); }
$('end').addEventListener('pointerdown', () => { if (count2.timer) count2.t = NEXTIN; }, { passive: true });
