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
    /* skip to the end: the last minute lifts the carry limit and brings extra groups, then the round finishes there and then */
    S.t = S.TUNE.time - S.TUNE.rush.time; const before = S.humans; let most = 0;
    for (let i = 0; i < 60 * 70 && !S.over; i++) { S.step(1 / 60); most = Math.max(most, S.humans); S.events.length = 0; }
    if (me.limit < 1000) throw new Error('there is still a carry limit in the last minute');
    if (most < before + 100) throw new Error(`no extra groups in the last minute (${before} then ${most})`);
    if (!S.over || S.t > S.TUNE.time + 1) throw new Error('the round did not end at the buzzer');
    console.log(`ok   ${S.place.name}: ${me.count} gathered, last minute and finish`);
  } catch (e) { failed++; console.log(`FAIL planet ${p}: ${e.message}`); }
}
/* the drawing library is cut down to what the game uses, so check that every part of it the code asks for is really there */
try {
  const T = new Function('window', 'self', 'document', 'navigator', readFileSync(game + 'three-lite.js', 'utf8') + ';return typeof THREE !== "undefined" ? THREE : self.THREE;')({}, {}, { createElementNS: () => ({}) }, {});
  const asked = new Set(readdirSync(game + 'js').flatMap(f => [...readFileSync(game + 'js/' + f, 'utf8').matchAll(/\bT\.([A-Z]\w*)/g)].map(m => m[1]))), missing = [...asked].filter(k => T[k] === undefined);
  if (missing.length) throw new Error('missing from three-lite.js: ' + missing.join(', ')); console.log(`ok   all ${asked.size} parts of the drawing library are there`);
} catch (e) { failed++; console.log('FAIL drawing library: ' + e.message); }
process.exit(failed ? 1 : 0);
