// colours, themes, the renderer and the shader
const $ = id => document.getElementById(id), T = THREE, { CHIEF, PLANETS } = PlanetSim, SW = CHIEF + 1; let R = PlanetSim.R;      // R: the size of the planet you are on
T.ColorManagement.enabled = false;                       // plain screen colours, so what you type is what you see
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

/* ---------- look: change colours here ---------- */
const TEAM = ['#ffffff', '#22d450', '#2b4fa8'];            // humans, you, police
const GROUND = ['#ffffff', '#8b27ff', '#2196ff'];         // what the land turns into (police clean it up again)
const FUNC = ['#ff5fa8', '#ffd35a', '#56c7ff', '#8ee06a', '#b77cff', '#ff8a3d'], CREAM = '#fff4e0', GOLD = '#ffcf3a';
const LINE = '#110d2e';                                   // the ink outline
const PLANET = { grass: ['#a9dd70', '#9fd665', '#b4e47d'], paving: '#d8d3e0', water: '#49c8f7', cars: ['#ff5a4a', '#ffd100', '#4bc3f0', '#ffffff', '#ff8a1f', '#b06bff'], leaf: ['#2f9a4c', '#46ab4d', '#28875a', '#6cb344'], roof: ['#e8503c', '#f0953a', '#4b7fd0', '#c94a6c'], glow: '#a8ecff' };
const THEMES = {
  7: { pave: '#a1978a', kerb: '#6a6258', plaza: '#94897b', rim: '#6d6a52', skyTop: '#1d100f', skyLow: '#b4552a', cloud: '#4a2a20', cloudy: .75, shade: [.09, .05, .08, .4], park: '#8d8a52', base: ['#b8a176', '#ad966c', '#c2ab80'], road: '#4f4a45', water: '#6e8a48', glow: '#ff9a4a', sky: '#2a1a16', dusk: 0, tilt: .95, back: 1.2, foes: 'Raiders', arrive: 'Engines roaring! Raider gangs are rolling in', brief: 'The city fell before you got here. Zombie hordes nibble small crowds, but big crowds knock them flat. Grab parachuted supply crates for survivors or a burst of speed.', hello: 'Act natural. Look like a survivor.', rest: 'The Warlord stops to sharpen his spikes!', boss: 'the Warlord', shirts: ['#8a7a5a', '#6b7a4a', '#c9a227', '#7a4a3a', '#5a6470', '#9a8a6a', '#b5652d'] },
  8: { pave: '#f3e4d2', kerb: '#b9a9b0', plaza: '#ffe6d6', skyTop: '#5b2c74', skyLow: '#ff9a72', cloud: '#ffd7ae', cloudy: .55, shade: [.2, .08, .3, .32], park: '#7fc858', base: ['#f0d3b0', '#e9caa6', '#f5dabb'], road: '#6a5f7a', water: '#45b4e8', glow: '#ffb070', sky: '#d9646e', dusk: .2, tilt: .95, back: 1.2, foes: 'Film crews', arrive: 'Places, people! Film crews are on set', brief: 'Everyone here is in costume, so you fit right in. Step into a spotlight and fans come running. Buggies and tour trams potter about, and the trams drop off fresh visitors.', hello: "Act natural. You're just an extra.", rest: 'The Director stops for a latte!', boss: 'the Director', shirts: ['#ff8f70', '#7cc7e8', '#ffcf5a', '#c9a0dc', '#9be675', '#ff6fb5', '#ffffff'] },
  1: { pave: '#e3e3ec', kerb: '#aab0c4', plaza: '#efe3cd', skyTop: '#140f3c', skyLow: '#4636a0', cloud: '#6a56cf', cloudy: .4, base: PLANET.grass, road: '#878ea3', water: PLANET.water, glow: PLANET.glow, tilt: .84, back: 0, arrive: "The council's been tipped off! Hi-vis crews are on their way", brief: 'Drag to steer. Infect humans and run them back to your ship to grow. Six council crews are racing you to the biggest crowd and taking humans back to their town halls.', hello: 'Act natural. Infect humans.', rest: 'The Chief stops for a cup of tea!', boss: 'the Chief' },
  3: { dirt: 1, walk: .2, lane: .16, pave: '#f08fb8', plaza: '#ffe6f0', skyTop: '#2a0f52', skyLow: '#a04cb8', cloud: '#ff93d6', cloudy: .5, base: ['#8fdc6a', '#86d462', '#9be675'], road: '#f2d2bf', water: '#5fd3f5', glow: '#ffc6ec', tilt: .96, back: 1, foes: 'Security', arrive: 'Code red on the radio! Park security is here', brief: 'Winding paths, packed queues and roller coasters. Jump in a cannon to fly across the park.', hello: 'Act natural. Join the queue.', rest: 'The Ringmaster stops for candyfloss!', boss: 'the Ringmaster' },
  4: { pave: '#6a64a4', kerb: '#25d8ff', kerbGlow: 1, plaza: '#6a5fb0', skyTop: '#0b0726', skyLow: '#5a1f8f', cloud: '#c02fb0', cloudy: .45, base: ['#8b86b8', '#837eb0', '#9590c2'], road: '#3a3658', water: '#5b46e0', glow: '#ff4fd8', night: 1, tilt: 1.0, back: 1.5, foes: 'Robo-cops', arrive: 'Alarm tripped! Robo-cops are powering up', brief: 'The city that never sleeps. Ride the sky train to cross town fast, and watch out for robo-cops.', hello: 'Act natural. Enjoy the lights.', rest: 'The Mech stops to recharge!', boss: 'the Mech' },
  6: { pave: '#e2e6ee', kerb: '#9aa1b2', plaza: '#dfe6f2', skyTop: '#2c79dc', skyLow: '#a6dcff', cloud: '#ffffff', cloudy: .85, shade: [.05, .12, .32, .3], base: ['#a4d672', '#9bce69', '#aedd7d'], road: '#6f7586', water: '#3fb0f0', glow: '#cfeaff', sky: '#4a8fe0', tilt: .9, back: .8, foes: 'Security', arrive: '', brief: 'An airport the size of a planet. Planes land with fresh passengers, so be there when the doors open. Moving walkways speed you up, but keep off the runway when a plane is rolling!', hello: "Act natural. Look like you're waiting for a flight.", rest: 'The Head of Security stops for a coffee!', boss: 'the Head of Security' },
  5: { dirt: 1, cobble: 1, walk: .3, lane: .2, pave: '#8f836c', plaza: '#cfc0a2', skyTop: '#1b1240', skyLow: '#7a4a86', cloud: '#e08a6a', cloudy: .4, base: ['#a9d27c', '#9fca72', '#b3da88'], road: '#cbb994', water: '#4f9fe0', glow: '#ffd27a', tilt: .9, back: .6, foes: 'Knights', arrive: '', brief: 'A medieval town. Hop onto a catapult to get flung across town, and watch out for the knights.', hello: 'Act natural. Blend in with the peasants.', rest: 'The King stops for a royal banquet!', boss: 'the King' },
  2: { pave: '#d3dbe8', kerb: '#8b97b0', plaza: '#e6ecf5', skyTop: '#0e1138', skyLow: '#3350a8', cloud: '#5a7fe0', cloudy: .4, base: ['#ccd6e3', '#c3cedd', '#d5deea'], road: '#5f6a88', water: '#58c7ee', glow: '#9fc4ff', tilt: 1.0, back: 1.5, foes: 'SWAT', arrive: 'Someone called it in! SWAT teams are rolling up', brief: 'Duck down side streets, but watch for dead ends. SWAT join the race, and their shields take two hits.', hello: 'Blend in with the crowds', rest: 'The Commander stops for a coffee!', boss: 'the Commander' }
};
const AIRCOL = { glass: ['#3f86d8', '#4a8fdf', '#3b80d2'], metal: ['#9fb3c8', '#a7b9cc', '#9aafc6'], concrete: ['#d7dadf', '#dcdfe3'], lights: ['#ffffff', '#3ddc84', '#ff4f4f', '#3fa0ff'], tails: ['#2f6bff', '#e5383b', '#ff8a1f', '#7a3cff', '#14b8a6', '#ffc81f'] };
const MEDCOL = { walls: ['#f4e9cf', '#efdfba', '#e9d4a8', '#f7eedb', '#eadbc2', '#f2ddbf', '#e6d0b0'], stone: ['#c4bcae', '#b6ae9f', '#cfc8bb', '#bdb3a2'] };
const NEONCOL = { walls: ['#6a5fa8', '#4f5f9e', '#7a4f8f', '#3f6f8f', '#5a4a7a', '#8a6aa8', '#47507e'], glassy: ['#3f63c8', '#2f86a8', '#6a48c8', '#a8487a', '#3a4f9a', '#5a3fa0'], signs: ['#ff2fd0', '#00e5ff', '#ffe14d', '#7dff8a', '#ff6a3d', '#b26bff'] };
const CITYCOL = { walls: ['#f4b9a0', '#f7dba1', '#a9d8c8', '#a8c4ee', '#cdb6ea', '#f1a3b0', '#e9eef6'], glassy: ['#7fb0e8', '#8ccfd8', '#b59ae6', '#f09a8a', '#f2c46d', '#8fa3c8'], park: '#a3da72', buses: ['#e5383b', '#ffc93c', '#2fa7e0'] };
const PEOPLE = { shirts: ['#ffffff', '#ff8f70', '#7cc7e8', '#ffcf5a', '#c9a0dc', '#f0f0f0', '#e2685f'], skin: ['#ffc3a6', '#c68a5c', '#8a5a3c'], hair: ['#5a351e', '#2b2030', '#1f1a22'] };
const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
let FORCE = []; const teamOf = s => s === 1 ? team[1] : FORCE[s - 2] || rgb('#20264f'), nameOf = s => s === 1 ? 'You' : s === CHIEF ? sim.place.boss : sim.racers[s - 2].name;
const team = TEAM.map(rgb), soil = GROUND.map(rgb), LAND = soil.map((c, i) => mix(c, [1, 1, 1], i === 1 ? .3 : .24)), SPARK = [...team, rgb('#d9b484'), rgb('#ff007a'), rgb('#ffd100'), rgb('#2196ff'), rgb('#ff6fb5'), rgb('#46ab4d')];   // 3 coat, 4 magenta, 5 gold, 6 blue, 7 icing, 8 leaf

/* ---------- stage ---------- */
const gl = new T.WebGLRenderer({ canvas: $('view'), antialias: true, stencil: true, powerPreference: 'high-performance' });
gl.setClearColor(new T.Color('#17123f'));
const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .5, 900);
const nightU = { value: 0 }, aoU = { value: 1 }, radU = { value: R }, sun = { value: new T.Vector3(0, 1, 0) }, eye = { value: new T.Vector3() }, hypC = { value: new T.Vector3(.42, 1, .36) };
const SHARP = Math.min(devicePixelRatio || 1, 2.5);      // how sharp the picture is; the game drops it by itself on phones that can't keep up
let ratio = SHARP, W = 1, H = 1, hfov = .6;
function size() {
  W = innerWidth || 1; H = innerHeight || 1; gl.setPixelRatio(ratio); gl.setSize(W, H, false); cam.aspect = W / H;
  cam.fov = W < H ? Math.min(72, 2 * Math.atan(.36 * H / W) * 57.3) : 46; cam.updateProjectionMatrix(); hfov = Math.atan(Math.tan(cam.fov / 114.6) * Math.min(1, cam.aspect));
}
const LB = { url: 'https://kuuewdaulrpseyfjxiwl.supabase.co/rest/v1/rpc/', key: 'sb_publishable_ukjJn9rixSXn3Nz1YsWjRw_3uPYXpRj' };
const lbId = () => { let v = store.get('an-player'); if (!v) { v = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => ((Math.random() * 16) | 0).toString(16)); store.set('an-player', v); } return v; };
const lbCall = (fn, body) => { const ac = window.AbortController ? new AbortController() : null; const t = setTimeout(() => ac && ac.abort(), 9000); return fetch(LB.url + fn, { method: 'POST', headers: { apikey: LB.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined }).finally(() => clearTimeout(t)).then(r => r.ok ? r.text().then(t => t ? JSON.parse(t) : null) : Promise.reject(r.status)); };
const lbSubmit = (pl, sc) => lbCall('submit_score', { p_player: lbId(), p_name: store.get('an-name') || 'Alien', p_planet: pl, p_score: Math.max(0, Math.min(5000, Math.round(sc))) }).then(rank => { lbHat(); lbLevel(); return rank; });
const lbHat = () => lbCall('set_hat', { p_player: lbId(), p_hat: wear().hat }).catch(() => {});
/* everyone's level is on the board too. Older databases don't have levels, so it asks the new way first and then the old way */
const lbLevel = () => lbCall('set_level', { p_player: lbId(), p_level: lvNow() }).catch(() => {});
let lbOld = false;
const lbList = pl => { const q = { p_planet: pl, p_player: lbId() }, old = () => lbCall('leaderboard_v2', q); return lbOld ? old() : lbCall('leaderboard_v3', q).catch(e => { if (e !== 404) throw e; lbOld = true; return old(); }); };
const lbLv = x => { const n = x && (x.me ? lvNow() : x.level); return n ? lvBadge(n, x.me ? lvPart(xpNow()) : 1, 27) : ''; };
/* the hat someone is wearing, drawn on their head; only hats this version knows about */
const lbHatImg = x => x && HATS[x.hat] && x.hat !== 'none' && thumbs['hat:' + x.hat] ? `<img class="lbhat" src="${thumbs['hat:' + x.hat]}" alt="">` : '';
const bestOf = pl => +store.get('an-best-' + pl) || 0;
/* asks the server if a name is fit for the leaderboard. No answer in time counts as a yes: the server checks again when the score arrives */
const vet = (name, box, then) => Promise.race([lbCall('name_ok', { p_name: name }).catch(() => true), new Promise(ok => setTimeout(() => ok(true), 2500))]).then(ok => { if (ok !== false) return then(); box.value = ''; box.placeholder = 'Try another name'; box.focus(); });
let lbTab = 2;
const MAPC = { 1: '#3ddc6a', 2: '#2196ff', 3: '#ff3d9a', 4: '#00f5d4', 5: '#ff8a1f', 6: '#9fb6ff', 7: '#c9a227', 8: '#ff4766' };
const FACE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 9l3 5M27 9l-3 5" stroke="#1d1640" stroke-width="3" stroke-linecap="round"/><circle cx="13" cy="8" r="2.6" fill="#5ed43f" stroke="#1d1640" stroke-width="2"/><circle cx="27" cy="8" r="2.6" fill="#5ed43f" stroke="#1d1640" stroke-width="2"/><circle cx="20" cy="23" r="14.5" fill="#5ed43f" stroke="#1d1640" stroke-width="3"/><ellipse cx="14.5" cy="22" rx="4.3" ry="5.6" fill="#fff"/><ellipse cx="25.5" cy="22" rx="4.3" ry="5.6" fill="#fff"/><circle cx="15.3" cy="23" r="2.3" fill="#1d1640"/><circle cx="24.7" cy="23" r="2.3" fill="#1d1640"/><path d="M15.5 30q4.5 2.6 9 0" stroke="#1d1640" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>', CROWN = '<svg viewBox="0 0 48 34" aria-hidden="true"><path d="M5 12l9 8 10-16 10 16 9-8-4 19H9z" fill="#ffd23f" stroke="#1d1640" stroke-width="3.5" stroke-linejoin="round"/><circle cx="24" cy="21" r="3" fill="#ff4766"/><circle cx="5" cy="12" r="3" fill="#ffd23f" stroke="#1d1640" stroke-width="2.5"/><circle cx="43" cy="12" r="3" fill="#ffd23f" stroke="#1d1640" stroke-width="2.5"/><circle cx="24" cy="4" r="3" fill="#ffd23f" stroke="#1d1640" stroke-width="2.5"/></svg>';
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
function lbTabs() {
  const tabs = $('lbtabs');
  if (!tabs.childElementCount) for (const [n, p] of Object.entries(PlanetSim.PLANETS)) { const b = document.createElement('button'); b.className = 'soft'; b.innerHTML = `<i style="--c:${MAPC[n] || '#fff'}"></i>`; b.append(p.name); b.dataset.p = n; b.onclick = () => lbShow(+n); tabs.append(b); }
  for (const b of tabs.children) { const on = +b.dataset.p === lbTab; b.classList.toggle('on', on); b.classList.toggle('soft', !on); if (on) { const x = b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2; try { tabs.scrollTo({ left: x, behavior: 'smooth' }); } catch (e) { tabs.scrollLeft = x; } } }
  $('menu').scrollLeft = 0; $('menu').scrollTop = 0;
}
function lbPodium(top) {
  $('lbpod').innerHTML = [2, 1, 3].map((n, k) => { const x = top[n - 1]; return `<div class="pd p${n}${x ? '' : ' empty'}${x && x.me ? ' me' : ''}" style="--i:${[1, 2, 0][k]}"><div class="pdav">${n === 1 && x && !lbHatImg(x) ? `<span class="pdcrown">${CROWN}</span>` : ''}${FACE}${lbHatImg(x)}${lbLv(x)}</div><b class="pdname">${x ? esc(x.name) : '—'}</b><span class="pdscore">${x ? x.score : '&nbsp;'}</span>${x && x.me ? '<span class="pdyou">You</span>' : ''}<div class="pdblock"><i>${n}</i></div></div>`; }).join('');
}
function lbShow(pl = lbTab) {
  lbTab = pl; lbTabs(); const rows = $('lbrows'), you = $('lbyou'), map = PlanetSim.PLANETS[pl].name;
  lbPodium([]); rows.innerHTML = Array.from({ length: 7 }, () => '<li class="sk"></li>').join(''); you.innerHTML = '';
  $('lbname').textContent = store.get('an-name') ? `Change name (${store.get('an-name')})` : 'Set your name';
  lbList(pl).then(list => {
    if (lbTab !== pl) return;
    const top = list.filter((x, k) => k < 10 && x.rank <= 10), mine = list.find(x => x.me);
    if (list.some(x => x.hat)) try { makeThumbs('hat'); } catch {}
    lbPodium(top);
    const rest = top.slice(3);
    rows.innerHTML = rest.length ? rest.map((x, k) => `<li class="${x.me ? 'me' : ''}" style="--i:${k}"><i>${x.rank}</i>${lbLv(x)}<span>${esc(x.me ? x.name + ' (you)' : x.name)}${lbHatImg(x)}</span><b>${x.score}</b></li>`).join('') : `<p>${top.length ? 'Places 4 to 10 are up for grabs!' : `No scores on ${esc(map)} yet. Be the first!`}</p>`;
    let head, sub;
    if (!mine) { head = 'Not on the board yet'; sub = `Play ${map} to get a score`; }
    else if (mine.rank === 1) { head = `You're #1!`; sub = 'Top alien. Everyone is chasing you.'; }
    else if (mine.rank <= 10) { const up = top[top.indexOf(mine) - 1] || top[mine.rank - 2]; head = `You're #${mine.rank}`; sub = up ? `${up.score - mine.score + 1} more to beat ${up.name}` : 'Keep climbing!'; }
    else { const tenth = top[top.length - 1]; head = `You're #${mine.rank}`; sub = tenth ? `${tenth.score - mine.score + 1} more to reach the top 10` : 'Keep climbing!'; }
    you.innerHTML = `<span class="av">${FACE}</span><div><b></b><small></small></div>${mine ? `<em>${mine.score}</em>` : ''}`; you.querySelector('b').textContent = head; you.querySelector('small').textContent = sub;
  }, () => { if (lbTab !== pl) return; rows.innerHTML = '<p>Leaderboard offline.<br>Check your connection.<button class="soft" id="lbretry">Try again</button></p>'; $('lbretry').onclick = () => lbShow(pl); });
}
function askName(after) { const nb = $('namebox'); nb.classList.remove('hide'); const inp = $('nameinput'); inp.value = store.get('an-name') || ''; $('namesave').onclick = () => { const v = inp.value.replace(/[^A-Za-z0-9 _.!-]/g, '').trim().slice(0, 16); if (v.length < 2) { inp.focus(); return; } vet(v, inp, () => { store.set('an-name', v); nb.classList.add('hide'); for (const n of Object.keys(PlanetSim.PLANETS)) { const b = bestOf(+n); if (b > 0) lbSubmit(+n, b).catch(() => {}); } after && after(); }); }; }
const BUILD = 'v126', errLog = [], fps = [];
function logErr(kind, msg, stack = '') { const key = kind + msg; const old = errLog.find(e => e.key === key); if (old) { old.n++; return; } errLog.push({ key, kind, msg: String(msg).slice(0, 300), stack: String(stack || '').slice(0, 700), t: (() => { try { return sim ? +sim.t.toFixed(1) : 0; } catch { return 0; } })(), n: 1, at: new Date().toISOString().slice(11, 19) }); if (errLog.length > 12) errLog.shift(); try { BOX.errs.push(`${kind}: ${String(msg).slice(0, 200)} ${String(stack || '').split('\n').slice(1, 4).join(' ').slice(0, 300)}`); if (BOX.errs.length > 6) BOX.errs.shift(); boxSave(); } catch {} const b = document.getElementById('report'); if (b) { b.classList.add('has'); b.textContent = `Copy error report (${errLog.length})`; } let playing = false; try { playing = mode === 'play'; } catch {} if (playing && !window.toldErr) { window.toldErr = 1; feed('Something went wrong. Pause and tap Copy error report', 4000); } }
/* ---------- the black box ----------
   A crash or a freeze takes everything in memory with it, so the last thing the game was doing is written down as it goes: a line for each big step, how it was running every few seconds, and any errors. The next time it opens, that becomes "last time" in the report */
const BOX = (() => { let was = null; try { was = JSON.parse(store.get('an-box')); } catch {} if (was) store.set('an-boxold', JSON.stringify(was)); return { build: BUILD, from: new Date().toISOString().slice(0, 19), steps: [], errs: [], now: '', long: 0, shut: 0 }; })();
const boxSave = () => { BOX.at = new Date().toISOString().slice(11, 19); store.set('an-box', JSON.stringify(BOX)); };
function crumb(t) { BOX.steps.push(new Date().toISOString().slice(11, 19) + ' ' + t); if (BOX.steps.length > 24) BOX.steps.shift(); boxSave(); }
const SCREENS = ['menu', 'end', 'offer', 'rest', 'dbl', 'prize', 'unlock', 'locker', 'goalsp', 'fakead', 'hud'];
let boxT = 0; function boxFrame() { const n = performance.now(); if (boxT && !document.hidden) BOX.long = Math.max(BOX.long, Math.round(n - boxT)); boxT = document.hidden ? 0 : n; requestAnimationFrame(boxFrame); } requestAnimationFrame(boxFrame);
setInterval(() => { try { const w = sim && sim.swarms[1], m = performance.memory; BOX.now = `${mode} ${sim ? sim.place.name + ' ' + sim.t.toFixed(0) + 's, crowd ' + (w ? w.count : '-') + ', ' + sim.total + ' about' : ''} | showing ${SCREENS.filter(id => { const e = document.getElementById(id); return e && !e.classList.contains('hide'); }).join(' ')} | ${m ? Math.round(m.usedJSHeapSize / 1e6) + ' of ' + Math.round(m.jsHeapSizeLimit / 1e6) + ' MB | ' : ''}shapes ${gl.info.memory.geometries} | longest frame ${BOX.long} ms`; BOX.long = 0; boxSave(); } catch {} }, 4000);
addEventListener('visibilitychange', () => { BOX.shut = document.hidden ? 1 : 0; crumb(document.hidden ? 'put away' : 'came back'); });
function boxOld() { let b = null, exits = ''; try { b = JSON.parse(store.get('an-boxold')); } catch {} try { exits = window.AndroidPhone?.exits?.() || ''; } catch {} return [...(b ? [`last time (${b.build}, from ${b.from}, last heard ${b.at}, ${b.shut ? 'put away first' : 'STOPPED WITHOUT WARNING'}):`, '  ' + b.now, ...(b.errs.length ? ['  errors: ' + b.errs.join(' | ')] : []), '  ' + b.steps.join(' > ')] : ['last time: nothing written down']), ...(exits ? ['why the phone says it stopped before:', exits] : [])]; }
addEventListener('error', e => logErr('error', e.message, e.error && e.error.stack)); addEventListener('unhandledrejection', e => logErr('promise', e.reason && e.reason.message || e.reason, e.reason && e.reason.stack));
function report() {
  const g = gl.getContext(), dbg = g.getExtension('WEBGL_debug_renderer_info'), w = sim && sim.swarms[1], f = fps.length ? (fps.reduce((a, b) => a + b, 0) / fps.length).toFixed(0) : '?';
  const lines = [`Act Natural! ${BUILD} report ${new Date().toISOString()}`, `planet ${sim ? sim.place.name : '-'} | mode ${mode} | time ${sim ? sim.t.toFixed(1) : '-'}s | crowd ${w ? w.count : '-'} drawn ${w ? w.drawn : '-'} | mega ${w ? (w.mega > 0 ? 'on' : 'off') : '-'} | fly ${sim && sim.fly ? (sim.fly.train ? 'train' : 'cannon') : 'no'}`,
    `gpu ${dbg ? g.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)} | context lost ${g.isContextLost()} | canvas ${gl.domElement.width}x${gl.domElement.height} @${gl.getPixelRatio().toFixed(2)} | fps ~${f}`,
    `draw calls ${gl.info.render.calls} | triangles ${gl.info.render.triangles}${(() => { try { return covered; } catch { return 0; } })() ? ' in the last picture drawn (nothing is drawn on this screen)' : ''} | geometries ${gl.info.memory.geometries} | textures ${gl.info.memory.textures}`, `device ${navigator.userAgent}`, '',
    errLog.length ? 'errors:' : 'errors: none recorded', ...errLog.map(e => `[${e.at} t=${e.t}s x${e.n}] ${e.kind}: ${e.msg}${e.stack ? '\n  ' + e.stack.split('\n').slice(0, 6).join('\n  ') : ''}`), '', ...boxOld()];
  return lines.join('\n');
}
addEventListener('resize', size); size(); gl.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); logErr('gl', 'WebGL context lost'); try { if (mode === 'play') pause(); } catch {} }); gl.domElement.addEventListener('webglcontextrestored', () => { logErr('gl', 'WebGL context restored'); size(); });

/* One small shader draws everything: flat colour, soft sun, cool shade and a bright rim. */
const LIT = `
  uniform vec3 sun; uniform vec3 eye; uniform vec3 hyp; uniform float night; varying vec3 vC; float NK;
  vec3 lit(vec3 c, vec3 n, vec3 p, float rim){ float d=smoothstep(-.35,.75,dot(n,sun)); vec3 s=mix(c*vec3(.53,.53,.82),c*vec3(1.05,1.02,.95),d); float f=pow(1.-max(dot(n,normalize(eye-p)),0.),3.); return s*mix(vec3(1.),vec3(.36,.36,.62),NK)+f*mix(rim,max(rim,.3),NK)*mix(vec3(.55,.75,.8),vec3(1.,.45,1.)*1.3,NK); }`;
/* run: arms and legs swing. flat: painted on the ground, so no shading towards the feet.
   live: parts that move or flash by themselves, all worked out by the graphics chip (js/life.js says how to mark them) */
const toon = (rim = .35, { run = 0, flat = 0, glow = 0, smash = 0, live = 0 } = {}) => new T.ShaderMaterial({
  uniforms: { sun, eye, hyp: hypC, night: nightU, ao: aoU, rad: radU, ...(live && { clock: clockU }) }, ...(flat && { depthTest: false, depthWrite: false }), defines: { ...(run && { RUN: 1 }), ...(flat && { PAINT: 1 }), ...(glow && { GLOW: 1 }), ...(smash && { SMASH: 1 }), ...(live && { LIVE: 1 }) }, vertexShader: LIT + `
  uniform float ao; uniform float rad; attribute vec3 tone; attribute float tint; attribute vec2 limb;
  #ifdef RUN
    attribute vec2 gait;
  #endif
  #ifdef SMASH
    attribute vec2 smash;
  #endif
  #ifdef LIVE
    uniform float clock;
  #endif
  void main(){ mat4 m=modelMatrix; vec3 q=position, n0=normal;
  #ifdef USE_INSTANCING
    m=m*instanceMatrix;
  #endif
  #ifdef RUN
    if(limb.x!=0.){ float a=sin(gait.x)*gait.y*limb.x;
    #ifdef SMASH
      if(abs(limb.x)>1.5) a=sin(gait.x)*gait.y*.3*sign(limb.x)+(limb.x<0.?smash.x:smash.y);
    #endif
    float s=sin(a), c=cos(a); q.y-=limb.y; q.yz=vec2(q.y*c-q.z*s,q.y*s+q.z*c); q.y+=limb.y; n0.yz=vec2(n0.y*c-n0.z*s,n0.y*s+n0.z*c); }
  #endif
  #ifdef LIVE
    if(limb.x>9.){ float L=limb.x, sx=length(m[0].xyz), sy=length(m[1].xyz), sz=length(m[2].xyz);
      if(L<20.){ float a=clock*(L-15.), s=sin(a), c=cos(a); vec2 v=vec2(q.x*sx,(q.y-limb.y)*sy); q.x=(v.x*c-v.y*s)/sx; q.y=limb.y+(v.x*s+v.y*c)/sy; n0.xy=vec2(n0.x*c-n0.y*s,n0.x*s+n0.y*c); }
      else if(L<30.){ float a=clock*(L-25.), s=sin(a), c=cos(a), ox=floor(limb.y/1000.)/50.-1., oz=mod(limb.y,1000.)/50.-1.; vec2 v=vec2((q.x-ox)*sx,(q.z-oz)*sz); q.x=ox+(v.x*c+v.y*s)/sx; q.z=oz+(v.y*c-v.x*s)/sz; n0.xz=vec2(n0.x*c+n0.z*s,n0.z*c-n0.x*s); }
      else if(L<40.){ float a=floor(limb.y)*.5236, b=a+clock*(L-35.); q.x+=.88*(cos(b)-cos(a)); q.y+=.44*(sin(b)-sin(a)); }
      else if(L<50.){ q.y+=limb.y*sin(clock*1.6+L*6.2832); }
      else if(L<60.){ float k=max(0.,sin(clock*1.4+(L-50.)*.62832)); q.y=limb.y+(q.y-limb.y)*(.16+.84*k); }
      else if(L<70.){ q.z+=limb.y*sin(clock*5.-q.x*5.+L*3.); }
      else { q.y+=limb.y*abs(q.x)*sin(clock*(L-70.)+fract(m[3].x)*6.); } }
  #endif
  vec3 c0=tone; float emi=step(1.5,tint)*night;
  #ifdef USE_INSTANCING_COLOR
    c0=mix(tone,tone*instanceColor,tint>2.5?0.:min(tint,1.));
  #endif
  #ifdef LIVE
    if(tint>3.5){ emi=max(emi,.86);
      if(tint<4.95){ c0=tone*mix(.34,1.12,step(.5,fract(clock*.8+(tint-4.)))); }
      else { float z=tint-5.+fract(dot(m[3].xyz,vec3(.131,.177,.113))); vec2 s=vec2(q.x+q.z*1.3,q.y*3.); float t=clock*.55+z*17., pick=floor(t*.3)*.37+z; vec3 a=.55+.45*cos(6.2832*(pick+vec3(0.,.33,.67))), b=.5+.5*cos(6.2832*(pick+.42+vec3(0.,.33,.67))); float w=sin(s.x*4.+t*3.)+sin(s.y*3.-t*2.2+s.x*1.7); c0=mix(a,b,smoothstep(-.5,.5,w)); c0=mix(c0,vec3(1.),.55*smoothstep(1.45,1.8,w)); } }
  #endif
  NK=night;
  #ifdef RUN
    NK*=.62;
  #endif
  vec4 w=m*vec4(q,1.);
  #ifndef PAINT
    #ifdef RUN
      c0*=mix(vec3(1.),vec3(.7,.68,.84),ao*(1.-smoothstep(.02,.5,q.y)));
    #else
      { float h=length(w.xyz)-rad; c0*=mix(vec3(1.),vec3(.66,.64,.82),ao*(1.-smoothstep(-.05,1.05,h)))*(1.+.07*ao*smoothstep(1.,6.,h)); }
    #endif
  #endif
  vC=mix(lit(c0,normalize(mat3(m)*n0),w.xyz,${rim.toFixed(2)}),c0*1.18,emi);
  #ifdef GLOW
    vC=mix(vC,hyp*(.45+.75*dot(vC,vec3(.3333))),.55)+hyp*vec3(.1,.16,.08);
  #endif
  gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }'
});

const sheet = (w, l) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-w / 2, 0, -l / 2, w / 2, 0, -l / 2, w / 2, 0, l / 2, -w / 2, 0, l / 2]), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 3, 2, 0, 2, 1]); return g; };      // one flat rectangle, facing up
/* glue simple shapes into one, each with a colour; tint 1 means "take the team colour" */
function glue(parts) {
  const P = [], N = [], C = [], Q = [], I = [], L = []; let at = 0; const EMIT = ['#ffe9a3', '#fff0a8'];
  for (let k = 0; k < parts.length; k++) { const q = parts[k], color = q[1], m = q[3], swing = q[4] || 0, pivot = q[5] || 0; let g = q[0], tint = q[2]; if (!tint && EMIT.includes(color)) tint = 3;      // read one by one on purpose: iPhones once tripped over unpacking them all in one go
    if (m) g = g.clone().applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal, c = rgb(color);
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...c); Q.push(tint); L.push(swing, pivot); }
    if (g.index) for (let i = 0; i < g.index.count; i++) I.push(at + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(at + i);
    at += p.count;
  }
  const g = new T.BufferGeometry(), a = (n, d, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(d), s));
  a('position', P, 3); a('normal', N, 3); a('tone', C, 3); a('tint', Q, 1); a('limb', L, 2); g.setIndex(I); if (parts.some(q => q[4])) g.parts = parts; return g;      // figures that walk remember their parts, for lighter() in js/models.js
}
