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
    /* skip to the end: the last 45 seconds lift the carry limit and bring extra groups, then the round finishes there and then */
    S.t = S.TUNE.time - S.TUNE.rush.time; const before = S.humans; let most = 0;
    for (let i = 0; i < 60 * 70 && !S.over; i++) { S.step(1 / 60); most = Math.max(most, S.humans); S.events.length = 0; }
    if (me.limit < 1000) throw new Error('there is still a carry limit in the last 45 seconds');
    if (most < before + 100) throw new Error(`no extra groups in the last 45 seconds (${before} then ${most})`);
    if (!S.over || S.t > S.TUNE.time + 1) throw new Error('the round did not end at the buzzer');
    console.log(`ok   ${S.place.name}: ${me.count} gathered, last stretch and finish`);
  } catch (e) { failed++; console.log(`FAIL planet ${p}: ${e.message}`); }
}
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
/* the drawing library is cut down to what the game uses, so check that every part of it the code asks for is really there */
try {
  const T = new Function('window', 'self', 'document', 'navigator', readFileSync(game + 'three-lite.js', 'utf8') + ';return typeof THREE !== "undefined" ? THREE : self.THREE;')({}, {}, { createElementNS: () => ({}) }, {});
  const asked = new Set(readdirSync(game + 'js').flatMap(f => [...readFileSync(game + 'js/' + f, 'utf8').matchAll(/\bT\.([A-Z]\w*)/g)].map(m => m[1]))), missing = [...asked].filter(k => T[k] === undefined);
  if (missing.length) throw new Error('missing from three-lite.js: ' + missing.join(', ')); console.log(`ok   all ${asked.size} parts of the drawing library are there`);
} catch (e) { failed++; console.log('FAIL drawing library: ' + e.message); }
process.exit(failed ? 1 : 0);
