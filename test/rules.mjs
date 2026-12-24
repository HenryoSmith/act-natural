/* the rules on their own, no browser: every planet builds, has people and streets, and survives a minute of play */
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url), game = fileURLToPath(new URL('../app/src/main/assets/game/', import.meta.url));
require(game + 'sim.js');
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
    /* skip to the end: the last half minute is a frenzy, then the round finishes there and then */
    const seen = new Set(); S.frenzyOn = true; S.t = S.TUNE.time - S.TUNE.frenzy.time;
    for (let i = 0; i < 60 * 40 && !S.over; i++) { S.step(1 / 60); for (const e of S.events) seen.add(e.type); S.events.length = 0; }
    if (!seen.has('rush') || !seen.has('gather') || me.limit < 1000) throw new Error('the last minute rush never started');
    if (!seen.has('frenzy') || !seen.has('crown')) throw new Error('the frenzy never started');
    if (!S.over || S.t > S.TUNE.time + 1) throw new Error('the round did not end at the buzzer');
    console.log(`ok   ${S.place.name}: ${me.count} gathered, frenzy and finish`);
  } catch (e) { failed++; console.log(`FAIL planet ${p}: ${e.message}`); }
}
process.exit(failed ? 1 : 0);
