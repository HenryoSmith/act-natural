// sound, settings and steering
/* ---------- sound ---------- */
const SET = (() => { let o = {}; try { o = JSON.parse(store.get('an-settings') || '{}') || {}; } catch {} return Object.assign({ buzz: true, cam: 1, gfx: 'high' }, o); })(); const saveSet = () => store.set('an-settings', JSON.stringify(SET));
let ac = null, mute = store.get('planet-mute') === '1', lastPop = 0, chain = 0;
let bus = null, noiseBuf = null, wokeAt = -1e9, clockWas = -1, stuck = 0, rebuilt = 0;
/* phones put the sound to sleep whenever they like: another app, a call, a locked screen, headphones. So it is woken on every touch and on coming back, and rebuilt if it says it is running but isn't */
function newSound() { try { ac?.close()?.catch(() => {}); } catch {} ac = bus = noiseBuf = null; clockWas = -1; stuck = 0; try { const a = ac = new (window.AudioContext || window.webkitAudioContext)(); a.onerror = () => { if (a === ac) { ac = bus = noiseBuf = null; wakeSound(); } }; } catch { ac = null; } }
function wakeSound() { if (mute || document.hidden) return; if (!ac || ac.state === 'closed') newSound(); if (ac && ac.state !== 'running') { wokeAt = performance.now(); try { ac.resume()?.catch(() => {}); } catch {} } }
function restSound() { try { ac?.suspend()?.catch(() => {}); } catch {} }
const awake = () => { if (!ac || mute) return false; if (ac.state === 'running' || performance.now() - wokeAt < 500) return true; wakeSound(); return false; };      // asleep: skip the sound, or they would all pile up and play at once later
for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, () => { rebuilt = 0; if (!ac || ac.state !== 'running') wakeSound(); }, { capture: true, passive: true });
for (const n of ['focus', 'pageshow']) addEventListener(n, () => ac && wakeSound());
setInterval(() => { if (!ac || mute || document.hidden) return; if (ac.state !== 'running') return wakeSound(); stuck = ac.currentTime === clockWas ? stuck + 1 : 0; clockWas = ac.currentTime; if (stuck > 1 && rebuilt < 3) { rebuilt++; newSound(); wakeSound(); } }, 700);
const out = () => { if (!bus) { const c = ac.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 5; c.attack.value = .004; c.release.value = .2; bus = ac.createGain(); bus.gain.value = .75; const dry = ac.createGain(), wet = ac.createGain(), v = ac.createConvolver(), n = ac.sampleRate * .9, ir = ac.createBuffer(2, n, ac.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.5; } v.buffer = ir; wet.gain.value = .16; bus.connect(dry).connect(c); bus.connect(v).connect(wet).connect(c); c.connect(ac.destination); } return bus; };
const note = (f, t = 0, len = .12, type = 'triangle', vol = .16, to = f) => { if (!awake()) return; const at = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(); o.type = type; lp.type = 'lowpass'; lp.frequency.value = type === 'square' || type === 'sawtooth' ? Math.min(2400, Math.max(f, to) * 2.5) : 9000; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + len); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol * .8, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(lp).connect(g).connect(out()); o.start(at); o.stop(at + len + .02); };
const hiss = (t, len, f, q, vol, to = f, kind = 'bandpass') => { if (!awake()) return; if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const at = ac.currentTime + t, n = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noiseBuf; bp.type = kind; bp.Q.value = q; bp.frequency.setValueAtTime(f, at); bp.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(vol, at + .01); g.gain.exponentialRampToValueAtTime(.0001, at + len); n.connect(bp).connect(g).connect(out()); n.start(at, Math.random() * .5); n.stop(at + len + .02); };
const buzz = n => { if (SET.buzz) try { navigator.vibrate?.(n); } catch {} };
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], topNote = n => n < 11 ? SCALE[n] : 12 + SCALE[5 + (n - 11) % 6] - 12 * ((((n - 11) / 6) | 0) % 2 ? 1 : 0);
function popSound() { const n = performance.now(); if (n - lastPop < 60) return; chain = n - lastPop < 700 ? chain + 1 : 0; lastPop = n; const f = 392 * 2 ** (topNote(chain) / 12); note(f, 0, .11, 'sine', .1, f * 1.45); note(f * 2, .01, .06, 'sine', .025, f * 2.6); if (chain % 4 === 0) buzz(6); }
const showMute = () => { const sb = $('sound'), bq = $('buzzq'); sb.classList.toggle('off', mute);  sb.setAttribute('aria-label', mute ? 'Turn sound on' : 'Turn sound off'); bq.classList.toggle('off', !SET.buzz);  $('t-sound').classList.toggle('on', !mute); $('t-buzz').classList.toggle('on', SET.buzz);
  for (const [id, v] of [['s-cam', SET.cam], ['s-gfx', SET.gfx]]) for (const b of $(id).children) b.classList.toggle('on', String(b.dataset.v) === String(v)); $('gfxnote').textContent = SET.gfx === 'low' ? 'Smoother on older phones' : 'Best looking'; }; showMute();
const setMute = m => { mute = m; store.set('planet-mute', mute ? '1' : '0'); showMute(); if (!mute) { wakeSound(); note(660, 0, .1, 'sine', .08, 880); } };
const setBuzz = v => { SET.buzz = v; saveSet(); showMute(); if (v) try { navigator.vibrate?.(30); } catch {} };
$('sound').onclick = () => setMute(!mute); $('t-sound').onclick = () => setMute(!mute);
$('buzzq').onclick = () => setBuzz(!SET.buzz); $('t-buzz').onclick = () => setBuzz(!SET.buzz);
const applyGfx = () => { ratio = SET.gfx === 'low' ? 1 : SHARP; size(); };
for (const b of $('s-cam').children) b.onclick = () => { SET.cam = +b.dataset.v; saveSet(); showMute(); };
for (const b of $('s-gfx').children) b.onclick = () => { SET.gfx = b.dataset.v; saveSet(); applyGfx(); showMute(); };
if (SET.gfx === 'low') applyGfx();

/* ---------- steering ---------- */
const keys = new Set(); let stick = null, aim = null;
$('touch').addEventListener('pointerdown', e => { stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { e.target.setPointerCapture(e.pointerId); } catch {} $('stick').style.transform = `translate(${stick.x}px,${stick.y}px)`; $('stick').firstElementChild.style.transform = ''; $('stick').style.opacity = 1; });
$('touch').addEventListener('pointermove', e => {
  if (!stick || e.pointerId !== stick.id) return; let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const l = Math.hypot(dx, dy); if (l < 7) return;
  aim = [dx / l, -dy / l];
  if (l > 46) { stick.x += dx * (1 - 46 / l); stick.y += dy * (1 - 46 / l); dx *= 46 / l; dy *= 46 / l; $('stick').style.transform = `translate(${stick.x}px,${stick.y}px)`; }   // the stick trails your thumb, so turning back is instant
  $('stick').firstElementChild.style.transform = `translate(${dx * .7}px,${dy * .7}px)`;
});
for (const n of ['pointerup', 'pointercancel']) $('touch').addEventListener(n, e => { if (stick && e.pointerId === stick.id) { stick = null; $('stick').style.opacity = 0; } });
const KEY = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', e => { if (KEY[e.code]) { keys.add(e.code); if (mode === 'play') e.preventDefault(); } if (e.code === 'Escape' || e.code === 'KeyP') mode === 'play' ? pause() : mode === 'rest' && resume(); });
addEventListener('keyup', e => keys.delete(e.code));
