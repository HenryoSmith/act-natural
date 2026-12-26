// the sounds of what you do: picking people up, dropping them off, smashing, taking over, warnings. Made on the spot from simple notes, in their own small room
const ACTS = 8.5;      // decibels: how loud these are against everything else
let actBus = null, actOf = null, noiseBuf = null, lastPop = 0, chain = 0;
function actOut() {
  if (actBus && actOf === ac) return actBus; actOf = ac; noiseBuf = null;
  const c = ac.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 5; c.attack.value = .004; c.release.value = .2; actBus = ac.createGain(); actBus.gain.value = .75; const top = ac.createBiquadFilter(), low = ac.createBiquadFilter(); top.type = 'highshelf'; top.frequency.value = 2800; top.gain.value = -4; low.type = 'peaking'; low.frequency.value = 320; low.Q.value = .6; low.gain.value = 1.5;      // a little less on top and a little more in the middle, so nothing is thin
  const wet = ac.createGain(), v = ac.createConvolver(), n = ac.sampleRate * .9, ir = ac.createBuffer(2, n, ac.sampleRate), end = ac.createGain(); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.5; }
  v.buffer = ir; wet.gain.value = .16; end.gain.value = dB(ACTS); actBus.connect(low).connect(top); top.connect(c); top.connect(v).connect(wet).connect(c); c.connect(end).connect(out()); return actBus;
}
/* note(pitch, when, how long, shape, loudness, pitch it slides to) */
const note = (f, t = 0, len = .12, type = 'triangle', vol = .16, to = f) => {
  if (!awake()) return; const at = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(); o.type = type; lp.type = 'lowpass'; lp.frequency.value = type === 'square' || type === 'sawtooth' ? Math.min(2400, Math.max(f, to) * 2.5) : 9000;
  o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + len); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol * .8, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(lp).connect(g).connect(actOut()); o.start(at); o.stop(at + len + .02);
};
const hiss = (t, len, f, q, vol, to = f, kind = 'bandpass') => {
  if (!awake()) return; const room = actOut(); if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const at = ac.currentTime + t, n = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noiseBuf; bp.type = kind; bp.Q.value = q; bp.frequency.setValueAtTime(f, at); bp.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + .01); g.gain.exponentialRampToValueAtTime(.0001, at + len); n.connect(bp).connect(g).connect(room); n.start(at, Math.random() * .5); n.stop(at + len + .02);
};
/* a little run of notes on a wooden mallet. Anything written high is played an octave down, so it never gets shrill */
const chime = (notes, step, vol = .13, after = 0) => tune('mallet', notes.map(f => Math.max(...notes) > 800 ? f / 2 : f), step, 20 * Math.log10(vol / .13) - 8, { line: 'you', after });      // kept just under the collecting sounds
/* something properly earned: bubbles climbing into a chord, and the music steps back for it. 0 a small win, 1 a big one, 2 a town hall */
const earn = (size, after = 0) => { sfx('well' + (size + 1), { v: [2, 2, 5][size], after, exact: 1, gap: .5 }); hush(9, .8 + size * .3 + after); };
/* picking people up: each one a step higher than the last */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], topNote = n => n < 8 ? SCALE[n] : SCALE[7 - [1, 0, 2, 1][(n - 8) % 4]];      // climbs an octave and a third, then hovers there
function popSound() { const n = performance.now(); busySnd = Math.min(1, busySnd + .05); if (n - lastPop < 60) return; chain = n - lastPop < 700 ? chain + 1 : 0; lastPop = n; const f = 392 * 2 ** (topNote(chain) / 12); note(f, 0, .11, 'sine', .11, f * 1.45); note(f / 2, 0, .1, 'sine', .07, f * .7); note(f * 2, .01, .05, 'sine', .012, f * 2.4); if (chain % 4 === 0) buzz(6); }
/* 3, 2, 1: soft bell notes climbing a chord, each with a warm one under it. Go: the whole chord opens out on top */
function countSound(n) { const f = [523.25, 659.25, 783.99][3 - n]; note(f, 0, .5, 'sine', .085); note(f * 2, .003, .26, 'sine', .018); note(f / 2, 0, .4, 'triangle', .035); }
function goSound() { note(130.81, 0, .8, 'sine', .07); note(261.63, 0, .8, 'triangle', .035); [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { note(f, i * .04, .85 - i * .04, 'sine', .06); note(f * 2, i * .04, .3, 'sine', .009); }); }
