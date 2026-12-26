// the music: three tunes, each in five stages that get faster and fuller as the round goes on. Recorded by sound/music.py
/* for each stage: how long it goes round, and how long one bar is, in seconds */
const TUNES = { busted: [[39.18367, 2.44898], [35.88783, 2.24299], [32.8205, 2.05128], [30.0, 1.875], [27.04225, 1.69014]], visitors: [[43.63638, 2.72727], [38.4, 2.4], [33.68421, 2.10526], [29.76746, 1.86047], [26.30138, 1.64384]], invasion: [[39.18367, 2.44898], [35.55554, 2.22222], [32.54237, 2.0339], [29.76746, 1.86047], [27.04225, 1.69014]] }, TUNE_EDGE = .15;
const TUNE_OF = { 1: 'busted', 2: 'invasion', 3: 'busted', 4: 'invasion', 5: 'visitors', 6: 'invasion', 7: 'visitors', 8: 'busted', 9: 'invasion', 10: 'invasion', 11: 'visitors', 12: 'busted', 13: 'visitors', 14: 'busted', 15: 'visitors', 16: 'invasion' }, MENU_TUNE = 'visitors';
const TUNE_AT = [0, 45, 95, 145], TUNE_LAST = 45;      // when each stage begins, and how many seconds before the end the last one does
let tuneOn = null, tuneCtx = null; const tuneFiles = {};
/* a tune's file, once it is open. Only the stage playing and the one after it are kept */
function tuneGet(key) {
  if (key in tuneFiles) return tuneFiles[key]; tuneFiles[key] = null; const lose = () => setTimeout(() => { if (!tuneFiles[key]) delete tuneFiles[key]; }, 3000);
  fetch('music/' + key + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(d => { tuneCtx ||= new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000); tuneCtx.decodeAudioData(d, b => { if (key in tuneFiles) tuneFiles[key] = b; }, lose); }).catch(lose); return null;
}
/* which tune and which stage it should be right now */
function tuneWant() {
  if (musicOff || unlocking) return null; if (mode === 'menu') return [MENU_TUNE, 0];
  if (!sim || sim.over || !(mode === 'play' || mode === 'rest' || mode === 'offer')) return null;
  const t = sim.t; return [TUNE_OF[planet] || 'busted', sim.limit - t <= TUNE_LAST ? 4 : TUNE_AT.filter(a => t >= a).length - 1];
}
function tuneStop(at, secs) { const v = tuneOn; tuneOn = null; if (!v || v.ac !== ac) return; try { v.g.gain.setTargetAtTime(0, at, secs / 4); v.s.stop(at + secs * 1.5); } catch {} }
function musicStep() {
  if (tuneOn && tuneOn.ac !== ac) tuneOn = null; const want = tuneWant(); if (!want) { if (tuneOn) tuneStop(ac.currentTime, mode === 'intro' ? .9 : .6); return; }
  const [song, st] = want, key = song + '-' + st, after = mode === 'menu' || st === 4 ? key : song + '-' + (st + 1), b = tuneGet(key); if (b) tuneGet(after);
  for (const k in tuneFiles) if (tuneFiles[k] && k !== key && k !== after) delete tuneFiles[k]; if (!ac || ac.state !== 'running') return; out(); const now = ac.currentTime;
  /* it steps back for big moments, for a busy run of collecting, and for the pause screen */
  const quiet = performance.now() < hushT ? hushBy : 0; ease(tunes.gain, dB(MUSIC - (mode === 'menu' ? 3 : mode === 'play' ? 0 : 9) - quiet * .5 - busySnd * 3), quiet ? .05 : .3);
  if (!b || (tuneOn && tuneOn.song === song && tuneOn.st === st)) return;
  /* the next stage comes in on the beat, at the start of a bar. Into the last 45 seconds it doesn't wait for the end of the phrase */
  let at = now + (mode === 'menu' ? .25 : .55); if (tuneOn && tuneOn.song === song) { if (now < tuneOn.at) return; const step = tuneOn.bar * (st === 4 ? 1 : 4); at = tuneOn.at + Math.ceil((now + .12 - tuneOn.at) / step) * step; }
  tuneStop(Math.max(now, at - .02), .3); const s = ac.createBufferSource(), g = ac.createGain(), [L, bar] = TUNES[song][st]; s.buffer = b; s.loop = true; s.loopStart = TUNE_EDGE; s.loopEnd = TUNE_EDGE + L; s.connect(g).connect(tunes); s.start(at, TUNE_EDGE); tuneOn = { ac, s, g, song, st, at, bar };
}
setInterval(() => { try { musicStep(); } catch (e) { logErr('music', e && e.message, e && e.stack); } }, 100);
if (/appassets|^game:/.test(location.href)) wakeSound();      // in the app there is no need to wait for the first touch
