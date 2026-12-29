/* the rules on their own, no browser: every planet builds, has people and streets, and survives a minute of play */
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { readdirSync, readFileSync } from 'fs';
const require = createRequire(import.meta.url), game = fileURLToPath(new URL('../app/src/main/assets/game/', import.meta.url));
require(game + 'sim.js'); require(game + 'maps.js');
const bot = require('./bot.js'), { PlanetSim } = globalThis;
let failed = 0;
for (const p of Object.keys(PlanetSim.PLANETS).map(Number)) {
  try {
    /* the test player wanders at random, so one unlucky run is not a fault: it gets three tries */
    let S, me;
    for (let go = 0; go < 3 && !(me?.count >= 10); go++) {
      S = PlanetSim.create(5, { planet: p }); me = S.swarms[1]; S.auto = bot(S, 1);
      for (let i = 0; i < 60 * 60; i++) { S.step(1 / 60); S.events.length = 0; }
      if (Array.from(S.P).some(v => !Number.isFinite(v))) throw new Error('a position is not a number');
    }
    if (S.props.length < 500) throw new Error(`only ${S.props.length} things on the planet`);
    if (me.count < 10) throw new Error(`the test player only gathered ${me.count} in a minute, three times running`);
    /* skip to the end: the last 45 seconds bring extra groups, then the round finishes there and then */
    S.t = S.TUNE.time - S.TUNE.rush.time; const before = S.humans; let most = 0;
    for (let i = 0; i < 60 * 70 && !S.over; i++) { S.step(1 / 60); most = Math.max(most, S.humans); S.events.length = 0; }
    if (S.swarms.some(w => w && w.limit > Math.max(...S.TUNE.carry))) throw new Error('someone has no carry limit in the last 45 seconds');
    if (me.carry > me.limit + 5) throw new Error(`the test player is carrying ${me.carry} with room for ${me.limit}`);
    if (most < before + 100) throw new Error(`no extra groups in the last 45 seconds (${before} then ${most})`);
    if (!S.over || S.t > S.TUNE.time + 1) throw new Error('the round did not end at the buzzer');
    console.log(`ok   ${S.place.name}: ${me.count} gathered, last stretch and finish`);
  } catch (e) { failed++; console.log(`FAIL planet ${p}: ${e.message}`); }
}
/* standing at your ship empties your crowd as fast as it fills, so a crew stuck to it could lose everything in seconds. One visit is worth 400 at most */
try {
  const S = PlanetSim.create(7, { planet: 1 }), me = S.swarms[1], q = S.swarms[2], P = S.P, put = (i, d) => { const n = Math.hypot(...d); for (let a = 0; a < 3; a++) P[i * 3 + a] = d[a] / n * S.R; };
  const h = S.pads[0].p, a = Math.abs(h[1]) < Math.abs(h[0]) ? [0, 1, 0] : [1, 0, 0], k = (a[0] * h[0] + a[1] * h[1] + a[2] * h[2]) / (h[0] ** 2 + h[1] ** 2 + h[2] ** 2), v = a.map((x, i) => x - h[i] * k), l = Math.hypot(...v), beside = m => h.map((x, i) => x + v[i] / l * m);
  S.t = 60; S.arrived = 1; me.coat = false; S.hold = 1; me.stored = 4000; q.stored = 1200; let told = 0;
  const go = (secs, mine, theirs) => { for (let i = 0; i < secs * 60; i++) { put(me.lead, mine); if (q.alive) put(q.lead, theirs); for (let s = 3; s < 9; s++) if (S.swarms[s].alive) put(S.swarms[s].lead, h.map(x => -x)); S.step(1 / 60); for (const e of S.events) if (e.type === 'noroom' && e.most) told++; S.events.length = 0; } };
  go(20, h, beside(.85)); const one = q.count, taken = S.shipTook; if (!q.alive || taken !== 400 || one < 750 || !told) throw new Error(`took ${taken}, left ${q.alive ? one : 'nobody'}, told ${told}`);
  go(.5, beside(6), beside(6.85)); go(3, h, beside(.85)); if (q.count < one - me.limit - 5) throw new Error('hopping out and straight back in should not start a new 400');
  /* away from the ship it must never hold you back, even if you are still touching them (it did, and the last minute of a game was spoilt) */
  const near = q.count; go(5, beside(14), beside(14.85)); if (q.count > near - 60) throw new Error(`still blocked away from the ship: ${near} then ${q.count}`);
  go(5, beside(12), h.map(x => -x)); const two = q.count; go(3, h, beside(.85)); if (q.count > two - 50) throw new Error('the next visit should count from nothing again');
  console.log(`ok   one visit to the ship takes ${taken} at most, and ${one} got away`);
} catch (e) { failed++; console.log('FAIL the ship limit: ' + e.message); }
/* past level 6 a big crew carries what you could at its size, instead of being stuck on the 30 it started with. Up to 6 nothing changes */
try {
  const load = level => { const S = PlanetSim.create(9, { planet: 1, level }), q = S.swarms[2]; S.t = 70; S.arrived = 1; S.hold = 1; S.swarms[1].stored = 900; q.stored = 700; q.limit = S.TUNE.carry[0]; for (let i = 0; i < 30; i++) S.step(1 / 60); return q.alive ? q.limit : -1; }, six = load(6), ten = load(10), most = PlanetSim.create(9, { planet: 1 }).TUNE.carry.at(-1);
  if (six >= most || ten !== most) throw new Error(`a crew of 700 carries ${six} at level 6 and ${ten} at level 10, you carry ${most}`); const over = PlanetSim.create(9, { planet: 1, level: 99 }).level; if (over !== 10) throw new Error('the scale should stop at 10, not ' + over);
  console.log(`ok   at the top level a crew of 700 carries ${ten}, the same as you`);
} catch (e) { failed++; console.log('FAIL the top levels: ' + e.message); }
/* a bigger crew comes looking for you, one at a time, with a rest in between, and never takes more than about a fifth. Here you stand still in the open, which is the worst you can do */
try {
  let hunts = [], worst = 0, sizes = [];
  for (const seed of [3, 4, 5]) {
    const S = PlanetSim.create(seed, { planet: 1, level: 3 }), me = S.swarms[1]; S.t = 40; S.arrived = 1; me.coat = false; me.stored = 300; S.hold = 1; let from = 0, at = [], now = 0;
    for (let i = 0; i < 60 * 110 && !S.over; i++) { for (let s = 2; s < 5; s++) { const w = S.swarms[s]; if (w.alive && w.count < 420) w.stored += 420 - w.count; } S.step(1 / 60); now = S.swarms.filter(w => w && w.id > 1 && w.hunting).length; if (now > 1) throw new Error('two crews hunting at once');
      for (const e of S.events) { if (e.type === 'spot') { at.push(S.t); from = me.count; } if (e.type === 'giveup' && from) { worst = Math.max(worst, (from - me.count) / from); from = 0; } } S.events.length = 0; }
    if (!me.alive) throw new Error('caught outright'); hunts.push(at.length); at.slice(1).forEach((t, i) => sizes.push(t - at[i]));
  }
  if (Math.min(...hunts) < 1) throw new Error('nobody came looking: ' + hunts); if (worst > .24) throw new Error(`a hunt took ${Math.round(worst * 100)}%`); if (sizes.some(g => g < 20)) throw new Error('hunts too close together: ' + sizes.map(Math.round));
  console.log(`ok   bigger crews come looking for you (${hunts.join(', ')} times in 110 s), and take ${Math.round(worst * 100)}% at most`);
} catch (e) { failed++; console.log('FAIL the hunt: ' + e.message); }
/* stand on every launch pad and ride every train on every planet: each must carry you to where it says, and none may be left that does nothing */
{
  let fired = 0; const bad = [];
  for (const p of Object.keys(PlanetSim.PLANETS).map(Number)) for (const seed of [2, 3]) try {
    const S = PlanetSim.create(seed, { planet: p }), me = S.swarms[1], l = me.lead * 3, kind = S.cannons[0]?.prop.kind, name = `${S.place.name} (layout ${seed})`;
    if (kind && S.props.filter(o => o.kind === kind).length !== S.cannons.length) bad.push(`${name}: a pad that does nothing`);
    for (const c of [...S.cannons, ...S.trains.filter(t => !t.dead)]) {
      const to = S.cannons.includes(c) ? c.to : S.trains[c.to]; if (!to || to === c) { bad.push(`${name}: a pad with nowhere to go`); continue; }
      S.fly = null; for (const o of [...S.cannons, ...S.trains]) o.armed = true; for (let k = 0; k < 3; k++) S.P[l + k] = me.c[k] = c.p[k];
      let went = 0; for (let i = 0; i < 60 * 9 && !(went && !S.fly); i++) { S.step(1 / 60); if (S.fly) went = 1; S.events.length = 0; }
      const off = Math.hypot(...[0, 1, 2].map(k => S.P[l + k] - to.p[k])); if (!went || off > 3) bad.push(`${name}: landed ${off.toFixed(1)} away`); fired++;
    }
  } catch (e) { bad.push(`planet ${p}: ${e.message}`); }
  if (bad.length) { failed++; console.log('FAIL launch pads and trains: ' + bad.join('; ')); } else console.log(`ok   ${fired} launch pads and stations all work`);
}
/* nobody may get stuck: stand in spots shut in by buildings on every planet, push towards the ship the whole time, and you must get back out to a street */
{
  let tried = 0; const bad = [], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let sd = 77; const rnd = () => (sd = sd * 48271 % 2147483647) / 2147483647;
  for (const p of Object.keys(PlanetSim.PLANETS).map(Number)) try {
    const S = PlanetSim.create(4, { planet: p, sparse: .03 }), me = S.swarms[1], l = me.lead * 3, P = S.P; S.TUNE.time = 1e9; for (let s = 2; s < 8; s++) { S.swarms[s].alive = false; S.swarms[s].wait = 1e9; }
    const kerb = q => Math.min(...S.net.segs.map(e => { const a = S.net.nodes[e.a].p, b = S.net.nodes[e.b].p, d = [0, 1, 2].map(k => b[k] - a[k]), t = Math.max(0, Math.min(1, [0, 1, 2].reduce((n, k) => n + (q[k] - a[k]) * d[k], 0) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1))); return Math.hypot(...[0, 1, 2].map(k => a[k] + d[k] * t - q[k])) - e.hw; }));
    for (let i = 0, n = 0; i < 1500 && n < 4; i++) {
      const z = rnd() * 2 - 1, a = rnd() * 6.2832, r = Math.sqrt(1 - z * z), q = [r * Math.cos(a) * S.R, z * S.R, r * Math.sin(a) * S.R]; if (kerb(q) < 1.5 || !S.penned(...q)) continue; n++; tried++;
      for (let k = 0; k < 3; k++) P[l + k] = me.c[k] = q[k]; me.trail = []; me.out = me.jamAt = me.penAt = S.fly = null; let out = 0;
      for (let f = 0; f < 60 * 10 && !out; f++) { const at = [P[l], P[l + 1], P[l + 2]], g = S.pads[0].p; S.steer([0, 1, 2].map(k => g[k] - at[k])); S.step(1 / 60); S.events.length = 0; if (S.fly || far(at, q) > 6 || (f % 12 === 0 && kerb(at) < .9)) out = 1; }
      if (!out) bad.push(`${S.place.name}: held ${kerb(q).toFixed(1)} from the street`);
    }
  } catch (e) { bad.push(`planet ${p}: ${e.message}`); }
  if (bad.length || tried < 20) { failed++; console.log(`FAIL getting stuck (${tried} tight spots): ` + bad.join('; ')); } else console.log(`ok   ${tried} tight spots between buildings, and none of them can hold you`);
}
/* the hidden five: every planet has them, well apart and off the streets. Every one is on the ground and you can walk up to it */
{
  let seen = 0; const bad = [], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const p of Object.keys(PlanetSim.PLANETS).map(Number)) for (const seed of [6, 7, 21]) try {
    const S = PlanetSim.create(seed, { planet: p, sparse: .03 }), me = S.swarms[1], l = me.lead * 3, P = S.P, name = `${S.place.name} (layout ${seed})`; S.TUNE.time = 1e9; for (let s = 2; s < 8; s++) { S.swarms[s].alive = false; S.swarms[s].wait = 1e9; }
    if (S.finds.length !== 5) bad.push(`${name}: ${S.finds.length} things hidden`); for (const f of S.finds) if (Math.abs(Math.hypot(...f.p) - S.R) > .05) bad.push(`${name}: one is ${(Math.hypot(...f.p) - S.R).toFixed(1)} off the ground`);
    S.finds.forEach((f, i) => S.finds.slice(i + 1).forEach(g => { if (far(f.d, g.d) * S.R < 8) bad.push(`${name}: two hidden side by side`); }));
    const kerb = q => Math.min(...S.net.segs.map(e => { const a = S.net.nodes[e.a].p, b = S.net.nodes[e.b].p, d = [0, 1, 2].map(k => b[k] - a[k]), t = Math.max(0, Math.min(1, [0, 1, 2].reduce((n, k) => n + (q[k] - a[k]) * d[k], 0) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1))); return Math.hypot(...[0, 1, 2].map(k => a[k] + d[k] * t - q[k])) - e.hw; }));
    for (const f of S.finds) {
      let got = 0, out = 0; const put = q => { for (let k = 0; k < 3; k++) P[l + k] = me.c[k] = q[k]; me.trail = []; me.out = me.jamAt = me.penAt = S.fly = null; };
      put(f.p); for (let i = 0; i < 600 && !(got && out); i++) { const at = [P[l], P[l + 1], P[l + 2]], g = S.pads[0].p; S.steer([0, 1, 2].map(k => g[k] - at[k])); S.step(1 / 60); for (const e of S.events) if (e.type === 'find') got = 1; S.events.length = 0; if (S.fly || far(at, f.p) > 6 || kerb(at) < .9) out = 1; }
      if (!got) bad.push(`${name}: one cannot be picked up`); if (!out) bad.push(`${name}: one is shut in`); seen++;
    }
    if (S.found !== 5) bad.push(`${name}: only ${S.found} counted`);
  } catch (e) { bad.push(`planet ${p}: ${e.message}`); }
  if (bad.length) { failed++; console.log('FAIL the hidden five: ' + bad.join('; ')); } else console.log(`ok   all ${seen} hidden things are on the ground and can be walked to`);
}
/* everyone plays by the same rules: at the hardest level no crew ever moves faster than you would at its size, all round long, and one person is worth one to everybody. And once every town hall is yours, the other crews still have somewhere to take their people */
{
  const bad = []; let fast = 0, fed = 0;
  for (const p of [1, 9]) try {
    const S = PlanetSim.create(8, { planet: p, level: 10 }), me = S.swarms[1], T = S.TUNE; S.auto = bot(S, 1); const crews = S.swarms.filter(w => w && w.id > 1 && w.id < 8);
    const check = () => { for (const w of crews) if (w.alive && !(w.rush > 0) && !S.belts.length) fast = Math.max(fast, w.speed / ((T.speed - T.sizeSlow * Math.min(1, w.count / 400)) * T.slow * (1 + T.boost * (w.spd || 0)) * T.gait * (S.rush ? T.rush.speed : 1))); };
    for (let i = 0; i < 60 * 100; i++) { S.step(1 / 60); S.events.length = 0; check(); }
    for (const st of S.stations) if (st.alive) { st.alive = false; S.fell++; S.pads.push({ d: st.d, p: st.p }); } const was = crews.map(w => w.gave);
    for (let i = 0; i < 60 * 110; i++) { S.step(1 / 60); S.events.length = 0; check(); } const n = crews.filter((w, i) => w.gave > was[i] + 20).length; fed += n; if (n < 2) bad.push(`${S.place.name}: only ${n} crews dropped anyone off after the town halls fell`);
  } catch (e) { bad.push(`planet ${p}: ${e.message}`); }
  if (fast > 1.03) bad.push(`a crew went ${fast.toFixed(2)} times the speed you would at its size`);
  if (bad.length) { failed++; console.log('FAIL the other crews: ' + bad.join('; ')); } else console.log(`ok   every crew has the same top speed as you (${fast.toFixed(2)}x), and ${fed} crews used the ship once the halls were gone`);
}
/* the drawing library is cut down to what the game uses, so check that every part of it the code asks for is really there */
try {
  const T = new Function('window', 'self', 'document', 'navigator', readFileSync(game + 'three-lite.js', 'utf8') + ';return typeof THREE !== "undefined" ? THREE : self.THREE;')({}, {}, { createElementNS: () => ({}) }, {});
  const asked = new Set(readdirSync(game + 'js').flatMap(f => [...readFileSync(game + 'js/' + f, 'utf8').matchAll(/\bT\.([A-Z]\w*)/g)].map(m => m[1]))), missing = [...asked].filter(k => T[k] === undefined);
  if (missing.length) throw new Error('missing from three-lite.js: ' + missing.join(', ')); console.log(`ok   all ${asked.size} parts of the drawing library are there`);
} catch (e) { failed++; console.log('FAIL drawing library: ' + e.message); }
process.exit(failed ? 1 : 0);
