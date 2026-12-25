// sound: the engine, the levels, and everything you can hear going on around you. The sounds themselves are in sounds.js
/* ---------- waking it up ---------- */
let ac = null, mute = store.get('planet-mute') === '1', bus = null, wokeAt = -1e9, clockWas = -1, stuck = 0, rebuilt = 0;
/* phones put the sound to sleep whenever they like: another app, a call, a locked screen, headphones. So it is woken on every touch and on coming back, and rebuilt if it says it is running but isn't */
function newSound() { try { ac?.close()?.catch(() => {}); } catch {} ac = bus = null; clockWas = -1; stuck = 0; live = []; going.clear(); hushT = 0; for (const k in lastAt) delete lastAt[k]; try { const a = ac = new (window.AudioContext || window.webkitAudioContext)(); a.onerror = () => { if (a === ac) { ac = bus = null; wakeSound(); } }; } catch { ac = null; } }
let adOn = false;      // while an advert plays it has the sound to itself
function wakeSound() { if (mute || adOn || document.hidden) return; if (!ac || ac.state === 'closed') newSound(); if (ac && ac.state !== 'running') { wokeAt = performance.now(); try { ac.resume()?.catch(() => {}); } catch {} } unpackSoon(); }
function restSound() { try { ac?.suspend()?.catch(() => {}); } catch {} }
const awake = () => { if (!ac || mute) return false; if (ac.state === 'running' || performance.now() - wokeAt < 500) return true; wakeSound(); return false; };      // asleep: skip the sound, or they would all pile up and play at once later
for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, () => { rebuilt = 0; if (!ac || ac.state !== 'running') wakeSound(); }, { capture: true, passive: true });
for (const n of ['focus', 'pageshow']) addEventListener(n, () => ac && wakeSound());
setInterval(() => { if (!ac || mute || document.hidden) return; if (ac.state !== 'running') return wakeSound(); stuck = ac.currentTime === clockWas ? stuck + 1 : 0; clockWas = ac.currentTime; if (stuck > 1 && rebuilt < 3) { rebuilt++; newSound(); wakeSound(); } }, 700);

/* ---------- levels ---------- */
/* in decibels. Every sound arrives at the same loudness, so these numbers are the whole mix.
   you: what you do. big: the moments that matter. warn: danger. menu: taps and counters. world: whatever is passing or nearby. air: the quiet background */
const LEVELS = { you: -3, big: -3, warn: -5, menu: -5, world: -12, air: -21 }, MASTER = 0;
const dB = v => 10 ** (v / 20); let faders = {}, hushT = 0, busySnd = 0;
function out() {
  if (bus) return bus; const c = ac.createDynamicsCompressor(); c.threshold.value = -9; c.knee.value = 6; c.ratio.value = 14; c.attack.value = .002; c.release.value = .14; bus = ac.createGain(); bus.gain.value = dB(MASTER); bus.connect(c); c.connect(ac.destination); faders = {};
  for (const k in LEVELS) { const g = faders[k] = ac.createGain(); g.gain.value = k === 'world' || k === 'air' ? 0 : dB(LEVELS[k]); g.connect(bus); } return bus;
}
/* when something big happens the world and the background drop out of its way, then come back */
const hush = (by, secs) => { if (!awake()) return; const end = performance.now() + secs * 1000; if (end > hushT) hushT = end; hushBy = Math.max(performance.now() > hushT ? 0 : hushBy, by); }; let hushBy = 0;

/* ---------- unpacking: a few at a time while nothing else is going on, and only what this map needs ---------- */
const packed = {}, waiting = []; let unpacking = 0, opener = null;
const FAR_OFF = /^(jet|prop|fighter|bomber|heli|hover|blimp|birds|crows|bats|sparkle|sleigh|flap|train|cart|water|fire|stage|rave|organ|arcade|bubble|rumble|mill|coaster|factory|bg\d+|roar|rexroar|brachio|screech\d|cackle\d|burner|honk\d|siren|church|chime|owl|howl|caw|gun|ghost|creak|foghorn|slots|pa|touchdown|hammer|firework|horse|steam|drums|jingle|groan\d)$/;
function want(name, first) { if (name in packed || !SND[name]) return packed[name]; packed[name] = null; first ? waiting.unshift(name) : waiting.push(name); unpackSoon(); return null; }
let queued = 0; function unpackSoon() { if (!queued) { queued = 1; for (const k in SND) if (!FAR_OFF.test(k)) want(k); } while (unpacking < 3 && waiting.length) unpack(waiting.shift()); }
function unpack(name) {
  unpacking++; const done = b => { unpacking--; if (b) packed[name] = b; else delete packed[name]; if (waiting.length) setTimeout(unpackSoon, 4); };
  try { opener ||= new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 48000); const s = atob(SND[name][2]), d = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) d[i] = s.charCodeAt(i); opener.decodeAudioData(d.buffer, done, () => done(null)); } catch { done(null); }
}

/* ---------- playing one ---------- */
const HOW = { pop: 4, gulp: 3, smash: 3, wood: 2, metal: 2, leaf: 2, soft: 2, small: 3, stomp: 2, scream: 4, wee: 3, groan: 2, cackle: 2, screech: 2, honk: 2 }, lastOf = {}, lastAt = {}; let live = [];
const REST = { cheer: 7, wee: .8, siren: 6, scream: .1 };        // these wear thin if they come too often
const LINESnd = { boom: 'big', swallow: 'big', mega: 'big', win: 'big', lose: 'big', launch: 'big', danger: 'warn', spotted: 'warn', tap: 'menu', count: 'menu', coin: 'menu' };
/* sfx('smash', { v: decibels up or down, rate, at: [x, y, z], after: seconds, line, gap: least seconds between two of them }) */
function sfx(name, o = {}) {
  if (!awake()) return null; const n = HOW[name]; let key = name; if (n) { let k = 1 + (Math.random() * n | 0); if (k === lastOf[name]) k = k % n + 1; lastOf[name] = k; key = name + k; }
  const b = want(key, 1), now = ac.currentTime, at = now + (o.after || 0); if (!b || at - (lastAt[name] ?? -9) < Math.max(o.gap ?? .03, REST[name] || 0)) return null;
  live = live.filter(v => v.end > now); const line = o.line || LINESnd[name] || 'you', far = line === 'world'; if (live.length > (line === 'big' ? 26 : line === 'you' || line === 'warn' ? 18 : 12) || (far && live.filter(v => v.line === 'world').length > 4)) return null;      // never a wall of noise
  let v = o.v || 0, pan = 0, cut = 0; if (o.at) { const h = hear(o.at, o.near || 7, o.reach || 34); if (h.g <= .01) return null; v += 20 * Math.log10(h.g); pan = h.pan; cut = h.cut; }
  out(); lastAt[name] = at; const s = ac.createBufferSource(), g = ac.createGain(), rate = (o.rate || 1) * (o.exact ? 1 : .97 + Math.random() * .06); s.buffer = b; s.playbackRate.value = rate; g.gain.value = dB(v); let end = s; end = end.connect(g);
  if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; end = end.connect(f); } if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; end = end.connect(p); }
  end.connect(faders[line]); s.start(at); const v1 = { end: at + b.duration / rate, line, s, g }; live.push(v1); return v1;
}
/* little tunes, played on the mallet, bell or horn: tune('mallet', [523, 659, 784], .07) */
const KEYS = { mallet: 523.25, bell: 1046.5, horn: 261.63 };
const tune = (inst, notes, step = .07, v = 0, o = {}) => notes.forEach((f, i) => f && sfx(inst, { rate: f / KEYS[inst], after: (o.after || 0) + i * step, v, exact: 1, gap: 0, line: o.line || 'big' }));
/* collecting people: soft bubbles over a warm swell that grows the more you scoop up. climb: how many steps up the scale a run goes. gap: how far apart they stay in a big sweep. swell: how loud the notes underneath are. All from the last three numbers of the tuner's line */
const BUBBLE = { climb: 6, gap: 10, swell: 0 }, CLIMB = [0, 2, 4, 7, 9, 12, 14, 16]; let lastPop = 0, chain = 0, flow = 0, rise = 0, risen = 0;
function climbTo(n) { const top = Math.min(7, Math.round(BUBBLE.climb * .8)); if (top <= 0) return 0; return CLIMB[n <= top ? n : Math.max(0, top - [1, 0, 2, 0][(n - top) % 4])]; }
function popSound(won) {
  const n = performance.now(); busySnd = Math.min(1, busySnd + .05); flow = Math.min(1, flow + (won ? .075 : .05)); if (n - lastPop < 70 + BUBBLE.gap * 11 + Math.min(50, chain * 4)) return; chain = n - lastPop < 750 ? chain + 1 : 0; lastPop = n;
  if (won && sfx('steal', { v: -2 - Math.min(5, chain * .3), rate: 2 ** (climbTo(Math.min(4, chain)) / 12), exact: 1, gap: .2 })) return; sfx('pop', { rate: 2 ** (climbTo(chain) / 12), exact: 1, gap: .02, v: -Math.min(7, chain * .45) + Math.random() * 1.4 - .7 }); if (chain % 4 === 0) buzz(6);
}
/* dropping them off: each one floats up into the ship a little higher than the last */
function boardSound(n) { rise = Math.min(1, rise + .1); risen = n; sfx('gulp', { rate: 2 ** (climbTo(Math.min(7, n / 7 | 0)) / 12), exact: 1, gap: .118, v: -2 - Math.min(3, n * .06) }); if (n === 1) hush(4, .8); }
function boarded(n) { rise = 0; sfx('aboard', { line: 'big', v: -2 + Math.min(4, n / 25), rate: .97 + Math.min(.12, n / 900), exact: 1 }); hush(4, .9); }

/* ---------- where things are ---------- */
const ear = { p: [0, 0, 1], f: [0, 1, 0], r: [1, 0, 0] };
/* how something sounds from here: quieter and duller with distance, and to one side or the other */
function hear(p, near = 7, reach = 34) {
  const x = p[0] - ear.p[0], y = p[1] - ear.p[1], z = p[2] - ear.p[2], d = Math.hypot(x, y, z), side = x * ear.r[0] + y * ear.r[1] + z * ear.r[2], edge = Math.max(0, Math.min(1, (reach - d) / (reach * .3)));
  return { d, g: edge / (1 + (Math.max(0, d - near) / near) ** 2 * .8), pan: Math.max(-.85, Math.min(.85, side / (d + 4))), cut: Math.max(700, 15000 * Math.exp(-Math.max(0, d - near) / 16)) };
}
/* a sound that keeps going: an engine, a fountain, the wind */
const going = new Map();
function keep(key, name, line, want0) {
  let v = going.get(key); if (v && v.name !== name) { drop(key, .4); v = null; } if (v) return v; const b = want(name, 1); if (!b || !awake()) return null; out();
  const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), L = SND[name][0]; s.buffer = b; s.loop = true; s.loopStart = SND_EDGE; s.loopEnd = SND_EDGE + L; g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 15000; let end = s.connect(f).connect(g), p = null; if (ac.createStereoPanner) { p = ac.createStereoPanner(); end = end.connect(p); } end.connect(faders[line]); s.start(0, SND_EDGE + Math.random() * L * .9);
  v = { name, s, g, f, p, line }; going.set(key, v); return v;
}
const ease = (param, to, secs) => { try { param.setTargetAtTime(to, ac.currentTime, secs); } catch {} };
function set(v, level, h, rate = 1) { if (!v) return; ease(v.g.gain, level, .12); if (h) { ease(v.f.frequency, h.cut, .12); if (v.p) ease(v.p.pan, h.pan, .1); } ease(v.s.playbackRate, rate, .06); }
function drop(key, secs = .5) { const v = going.get(key); if (!v) return; going.delete(key); ease(v.g.gain, 0, secs / 4); try { v.s.stop(ac.currentTime + secs * 1.5); } catch {} }

/* ---------- what each thing sounds like ---------- */
/* overhead: [the sound it makes all the time, its level, a call it makes now and then, seconds between calls, kind] */
const FLYBY = { jet: ['jet', 3], heli: ['heli', 0], blimp: ['blimp', -3], hover: ['hover', -2], bannerF: ['prop', 0], fighterF: ['fighter', 2], bomberF: ['bomber', 2], sleighI: ['sleigh', 0], unicornF: ['sparkle', -2, 'horse', [12, 26]], dragon: ['flap', -1, 'roar', [9, 20]], pteroF: ['flap', -3, 'screech', [7, 16]], witchF: ['whooshing', -4, 'cackle', [8, 18]], batF: ['bats', -3], hotair: [null, 0, 'burner', [7, 16]], balloonF: [null, 0, 'burner', [9, 20]], bird: ['birds', -4] };
const SOFT = { bird: 1, batF: 1, hotair: 1, balloonF: 1 };
/* on the ground: look: [sound, level, how far it carries]. A list of seconds makes it a call instead, like a bell or a roar */
const PLACES = {
  water: { looks: 'fountain fountainV icefount fallsJ chocfall flume lido', v: 0, reach: 15 }, fire: { looks: 'firebarrel flames campF', v: -3, reach: 10 }, bubble: { looks: 'cauldronH potionH fizz', v: -3, reach: 11 },
  stage: { looks: 'djstage mainstage danceF busstage arena', v: -5, reach: 28 }, rave: { looks: 'raveF discoF', v: -5, reach: 22 }, organ: { looks: 'waltz carousC bigtop organP', v: -2, reach: 22 }, arcade: { looks: 'arcadeN gamer slotsV rouletteV', v: -4, reach: 16 },
  rumble: { looks: 'volcanoV volcanoJ', v: 3, reach: 34 }, mill: { looks: 'windmillW mill millM', v: 0, reach: 18 }, factory: { looks: 'factW sweetfac toyI', v: -1, reach: 18 },
  church: { looks: 'churchW churchI chapel fort', every: [26, 44], v: 0, reach: 46 }, chime: { looks: 'clockM', every: [28, 46], v: 0, reach: 42 }, rexroar: { looks: 'rexJ', every: [10, 18], v: 2, reach: 34 }, brachio: { looks: 'brachioJ stegoJ trikeJ', every: [11, 22], v: 0, reach: 32 },
  foghorn: { looks: 'lighthouseI', every: [18, 32], v: 0, reach: 50 }, ghost: { looks: 'manorH castleH crypt spiderH', every: [14, 28], v: -1, reach: 30 }, howl: { looks: 'graveyard witchtower', every: [24, 44], v: 0, reach: 50 }, steam: { looks: 'geyserP geyserI rocket snowgun', every: [6, 12], v: 0, reach: 20 },
  gun: { looks: 'bigGun', every: [16, 30], v: 1, reach: 60 }, drums: { looks: 'totemJ templeJ', every: [16, 30], v: 0, reach: 40 }, slots: { looks: 'casA casB casC casD', every: [9, 18], v: -2, reach: 15 }, creak: { looks: 'galleon pirate longshipI', every: [8, 16], v: 0, reach: 16 }, cheer: { looks: 'pitch rinkI maypole joustM', every: [16, 30], v: -4, reach: 26 }, shipin: { looks: 'ufo', every: [12, 24], v: -3, reach: 22 } };
/* now and then, from somewhere out of sight */
const AFAR = { 2: [['siren', 34, 70], ['honk', 14, 32]], 4: [['siren', 40, 80]], 5: [['caw', 18, 38]], 6: [['pa', 24, 46]], 7: [['caw', 16, 34], ['creak', 18, 40]], 8: [['honk', 26, 50]], 9: [['honk', 12, 28], ['siren', 34, 70]], 10: [['honk', 20, 40]], 12: [['jingle', 14, 30]], 13: [['owl', 12, 26], ['creak', 20, 42]], 15: [['drums', 26, 50], ['screech', 18, 36]], 16: [['cheer', 14, 28]] };
const CRIES = { ghosty: 'ghost', raptorJ: 'screech' }, RIDESSnd = { 9: ['cart', 'train'], 11: ['blimp', 'blimp', 1.35], 12: ['prop', 'train', 1.15], 13: ['cart', 'train', .8], 14: ['cart', 'train', 1.2], 15: ['flap', 'flap', 1.5], 16: ['cart', 'blimp', 1.3] };
const between = ([a, b]) => a + Math.random() * (b - a);
let scene1 = null, sky1 = null;
/* once per map: work out what is there to hear, and get those sounds ready */
function soundScene() {
  for (const k of [...going.keys()]) drop(k, .6); const S = scene1 = { bg: 'bg' + planet, spots: [], calls: [], afar: (AFAR[planet] || []).map(([n, a, b]) => ({ n, a, b, t: between([a * .5, b]) })), look: 0, near: [], ride: RIDESSnd[planet] || ['cart', 'cart'], cry: 0, burnt: 0, rest: { hard: 2, soft: 1 }, step: 0 };
  sky1 = { hard: null, soft: null }; for (const k in packed) if (k.startsWith('bg') && k !== S.bg && packed[k]) delete packed[k]; want(S.bg);      // only one map's background is kept in memory
  for (const [name, d] of Object.entries(PLACES)) { const looks = d.looks.split(' '), all = sim.props.filter(p => { const k = p.look || p.kind; return k && looks.some(l => k === l || (k.startsWith(l) && k.length <= l.length + 1)); }); if (!all.length) continue; for (const k in HOW) if (name === k) for (let i = 1; i <= HOW[k]; i++) want(k + i); want(name); const o = { name, d, all: all.map(p => ({ p, at: [p.x, p.y, p.z] })), t: d.every ? between(d.every) * .6 : 0 }; (d.every ? S.calls : S.spots).push(o); }
  if (sim.coasters?.length) { want('coaster'); S.spots.push({ name: 'coaster', d: { v: 0, reach: 22 }, all: sim.coasters.map(c => ({ p: c, at: c.pts[0].slice(0, 3).map(v => v) })) }); }
  const need = n => { if (HOW[n]) for (let i = 1; i <= HOW[n]; i++) want(n + i); else want(n); };
  for (const f of theme.fly || []) { const v = FLYBY[f.shape]; if (v) { v[0] && need(v[0] === 'whooshing' ? 'flap' : v[0]); v[2] && need(v[2]); } } for (const a of S.afar) need(a.n); if (sim.zombies.length) need(CRIES[sim.kit?.ghost] || 'groan'); if (sim.carts.length) { need(S.ride[0]); need(S.ride[1]); } if (sim.rails.length) need('train'); if (sim.runways.length) { need('jet'); need('bomber'); need('touchdown'); } if (theme.fireworks) need('firework'); if (theme.fly?.some(f => f.shape === 'bird') && planet === 7) need('crows');
}
/* one thing overhead at a time (and one soft one, like birds), with a breather in between, so the sky never drones */
function skySound(kind, dt) {
  const S = scene1; let w = sky1[kind];
  if (w) {
    const h = hear(w.now || [0, 0, 0], 8, 30), away = w.was !== undefined ? (h.d - w.was) / Math.max(.004, dt) : 0; w.was = h.d; w.vel = (w.vel || 0) + (Math.max(-14, Math.min(14, away)) - (w.vel || 0)) * Math.min(1, dt * 5); const v = FLYBY[w.f.shape];
    if (!flights.includes(w) || h.g <= .012 || h.d > 29) { sky1[kind] = null; drop('sky' + kind, .8); S.rest[kind] = kind === 'hard' ? between(sim.airport ? [1.5, 4] : [3, 8]) : between([5, 12]); return; }
    if (v[0]) set(keep('sky' + kind, v[0] === 'whooshing' ? 'flap' : planet === 7 && v[0] === 'birds' ? 'crows' : v[0], 'world'), h.g * dB(v[1]), h, (v[0] === 'whooshing' ? 1.5 : 1) * (1 - w.vel / 62));      // higher as it comes, lower as it goes
    if (v[2] && (w.call = (w.call ?? between([.6, 2])) - dt) < 0) { w.call = between(v[3]); sfx(v[2], { at: w.now, near: 9, reach: 32, line: 'world', v: 3, gap: 1.5 }); } return;
  }
  if ((S.rest[kind] -= dt) > 0) return; S.rest[kind] = .4; let best = null, bd = 24; for (const f of flights) { if (!f.now || !!SOFT[f.f.shape] !== (kind === 'soft') || !FLYBY[f.f.shape]) continue; const d = hear(f.now).d; if (d < bd) { bd = d; best = f; } } if (best) { best.was = undefined; best.vel = 0; best.call = undefined; sky1[kind] = best; }
}
/* about twenty times a second */
let soundT = 0; function soundStep(step) {
  if ((soundT += step) < .048) return; const dt = soundT; soundT = 0;
  if (!ac || mute || !bus || !scene1 || !sim) { if (ac && !bus && !mute && awake()) out(); return; }
  const on = mode === 'play' && !sim.over, air = on || mode === 'intro' || mode === 'end' || mode === 'crew'; busySnd = Math.max(0, busySnd - dt * .55); const quiet = performance.now() < hushT ? hushBy : 0; if (!quiet) hushBy = 0;
  ease(faders.world.gain, on ? dB(LEVELS.world - quiet - busySnd * 5) : 0, quiet ? .04 : .25); ease(faders.air.gain, air ? dB(LEVELS.air - quiet * .7 - busySnd * 5 - (mode === 'end' ? 4 : 0)) : 0, quiet ? .04 : .3);
  set(keep('air', scene1.bg, 'air'), 1); if (!on) { for (const k of [...going.keys()]) if (k !== 'air') drop(k, .5); sky1.hard = sky1.soft = null; return; }
  const me = sim.swarms[1], a = me.lead * 3, S = scene1; ear.p = [sim.P[a], sim.P[a + 1], sim.P[a + 2]]; ear.f = [F.x, F.y, F.z]; ear.r = [Rt.x, Rt.y, Rt.z];
  if (flights.length) { skySound('hard', dt); skySound('soft', dt); }
  /* planes on the runway */
  { let best = null, bd = 40; for (const p of sim.planes || []) { if (p.ph === 'unload') continue; const d = hear(p.pos).d; if (d < bd) { bd = d; best = p; } } if (best) { const h = hear([0, 1, 2].map(k => best.pos[k] * (1 + best.h / R)), 9, 42), t = best.ph === 'out' ? Math.min(1, best.t / 2.4) : 0; set(keep('runway', sim.airport ? 'jet' : 'bomber', 'world'), h.g * dB(best.ph === 'out' ? 3 + t * 5 : best.ph === 'in' ? 4 : 1), h, best.ph === 'out' ? .78 + t * .42 : best.ph === 'in' ? .92 : .92 - Math.min(1, best.t / 2.8) * .3); } else drop('runway', .8); }
  /* the nearest cart, tram or taxi */
  { let best = null, bd = 11; for (const c of sim.carts) { const d = hear(c.pos).d; if (d < bd) { bd = d; best = c; } } if (best) { const h = hear(best.pos, 4, 11); set(keep('cart', S.ride[best.tram ? 1 : 0], 'world'), h.g * dB(-9), h, S.ride[2] || 1); } else drop('cart', .5); }
  /* riding the sky train */
  if (sim.fly?.train) set(keep('riding', 'train', 'you'), dB(-9), null, .9 + Math.sin(Math.min(1, sim.fly.t / sim.fly.T) * Math.PI) * .3); else drop('riding', .4);
  /* the whooshes under a sweep and a drop-off: louder, brighter and a little higher the more is going on */
  flow = Math.max(0, flow - dt * (.55 + flow * .9)); rise = Math.max(0, rise - dt * 1.5);
  if (flow > .12 && BUBBLE.swell) set(keep('stream', 'stream', 'you'), dB(-24 + BUBBLE.swell * 1.6 + 7 * flow), { cut: 6000, pan: 0 }, 1); else drop('stream', .6);
  if (rise > .05 && BUBBLE.swell) set(keep('lift', 'lift', 'you'), dB(-23 + BUBBLE.swell * 1.6 + 7 * rise), { cut: 6000, pan: 0 }, 1); else drop('lift', .5);
  /* your crowd's feet: more of them, more patter */
  { const n = me.carry, go = Math.min(1, (me.go || 0) / 6); if (n > 3 && !sim.fly) set(keep('feet', 'feet', 'you'), dB(-31 + 13 * Math.min(1, Math.sqrt(n / 150))) * go, null, .95 + go * .15); else drop('feet', .3); }
  if (me.mega > 0 && (me.go || 0) > 2 && (S.step -= dt) < 0) { S.step = .4; sfx('stomp', { v: -11, gap: .2 }); }
  /* fountains, fires, stages, rides: the two you can hear best */
  if ((S.look -= dt) < 0) {
    S.look = .3; const L = []; for (const o of S.spots) { let best = null, bg = 0; for (const q of o.all) { if (q.p.gone) continue; const h = hear(q.at, o.d.reach * .22, o.d.reach); if (h.g > bg) { bg = h.g; best = h; } } if (best) L.push([bg * dB(o.d.v), o.name, best]); }
    L.sort((p, q) => q[0] - p[0]); S.near = L.slice(0, 2).filter(l => l[0] > .03); for (const k of [...going.keys()]) if (k.startsWith('at ') && !S.near.some(l => 'at ' + l[1] === k)) drop(k, .8); for (const [g, n, h] of S.near) set(keep('at ' + n, n, 'world'), g, h);
  }
  for (const c of S.calls) if ((c.t -= dt) < 0) { let best = null, bd = c.d.reach; for (const q of c.all) { if (q.p.gone) continue; const d = hear(q.at).d; if (d < bd) { bd = d; best = q; } } if (best && busySnd < .6) { c.t = between(c.d.every); sfx(c.name, { at: best.at, near: c.d.reach * .3, reach: c.d.reach * 1.1, line: 'world', v: c.d.v + 3, gap: 3 }); } else c.t = 1.5; }
  for (const c of S.afar) if ((c.t -= dt) < 0) { c.t = between([c.a, c.b]); const s = Math.random() < .5 ? 1 : -1, d = 15 + Math.random() * 8; sfx(c.n, { at: [0, 1, 2].map(k => ear.p[k] + ear.r[k] * s * d + ear.f[k] * d * .4), near: 9, reach: 60, line: 'world', v: 3, gap: 4 }); }
  /* zombies, ghosts and raptors close by */
  if (sim.zombies.length && (S.cry -= dt) < 0) { S.cry = 1.2; let best = null, bd = 12; for (const z of sim.zombies) { if (z.down > 0) continue; const d = hear(z.p).d; if (d < bd) { bd = d; best = z; } } if (best) { S.cry = between([2.2, 4.6]); sfx(CRIES[sim.kit?.ghost] || 'groan', { at: best.p, near: 5, reach: 14, line: 'world', v: 5, rate: .85 + Math.random() * .3, gap: 1 }); } }
}
/* a firework bursting over the horizon: only some of them, and softly */
function hearBurst(p) { const S = scene1; if (!S || mode !== 'play' || clockT - S.burnt < 1.6) return; S.burnt = clockT + Math.random() * 2; sfx('firework', { at: p, near: 16, reach: 60, line: 'world', v: 3, rate: .85 + Math.random() * .35, gap: 1 }); }
/* what a thing sounds like when you smash it */
const MADE = [[/^(car|bus|wreck|tram|truck|apron|plane|van|jeep|bugg|trailer|camper|rocket|ufo|robot|crane|heli|fuel|bag|cart|kiosk|oildrum|tank|train|icevan|trolley|barrage|bin|cone|phone|postbox|drum)/, 'metal'], [/^(tree|pine|hedge|palm|fern|cycad|flower|veg|planter|hay|vines|deadtree|kapok|cactus|mush|allot)/, 'leaf'], [/^(stall|hut|cabin|barn|tudor|wagon|shed|crate|bench|picnic|barrel|sign|long|cot|nissen|fence|taco|pizza|chips|merch|bar$|beam|props?|chair|giftsI|cocoa|bake)/, 'wood'], [/(C|S)$|^(balloon|tent|bell|dome|snowman|igloo|jelly|floss|gum|donut|cupH|pump|web|tyres|crater|looF|sweet|cocoon)/, 'soft']];
const madeOf = p => { const k = p.look || p.kind || ''; for (const [r, m] of MADE) if (r.test(k)) return m === 'soft' && /(C|S)$/.test(k) && planet !== 14 ? 'smash' : m; return 'smash'; };
setTimeout(() => { if (!mute) unpackSoon(); }, 1500);      // ready before the first tap
addEventListener('click', e => { if (e.target.closest?.('button') && !mute) sfx('tap', { gap: .05 }); }, true);
