// settings and steering
/* ---------- settings ---------- */
const SET = (() => { let o = {}; try { o = JSON.parse(store.get('an-settings') || '{}') || {}; } catch {} return Object.assign({ buzz: true, cam: 1, gfx: 'high', stick: 'small' }, o); })(); const saveSet = () => store.set('an-settings', JSON.stringify(SET));
const buzz = n => { if (SET.buzz) try { navigator.vibrate?.(n); } catch {} };
const showMute = () => { const sb = $('sound'), bq = $('buzzq'); sb.classList.toggle('off', mute);  sb.setAttribute('aria-label', mute ? 'Turn sound on' : 'Turn sound off'); bq.classList.toggle('off', !SET.buzz);  $('t-sound').classList.toggle('on', !mute); $('musicq').classList.toggle('off', musicOff); $('musicq').setAttribute('aria-label', musicOff ? 'Turn music on' : 'Turn music off'); $('t-music').classList.toggle('on', !musicOff); $('t-buzz').classList.toggle('on', SET.buzz);
  for (const [id, v] of [['s-cam', SET.cam], ['s-stick', SET.stick], ['s-gfx', SET.gfx]]) for (const b of $(id).children) b.classList.toggle('on', String(b.dataset.v) === String(v)); $('gfxnote').textContent = SET.gfx === 'low' ? 'Smoother on older phones' : 'Best looking'; $('sticknote').textContent = SET.stick === 'big' ? 'Further is faster' : 'Always full speed'; }; showMute();
const setMute = m => { mute = m; store.set('planet-mute', mute ? '1' : '0'); showMute(); if (bus) ease(bus.gain, mute ? 0 : dB(MASTER), .02); if (!mute) { wakeSound(); note(330, 0, .12, 'sine', .12, 440); } };
const setMusic = v => { musicOff = !v; store.set('an-music', v ? '1' : '0'); showMute(); if (v) wakeSound(); };
const setBuzz = v => { SET.buzz = v; saveSet(); showMute(); if (v) try { navigator.vibrate?.(30); } catch {} };
$('sound').onclick = () => setMute(!mute); $('t-sound').onclick = () => setMute(!mute);
$('musicq').onclick = $('t-music').onclick = () => setMusic(musicOff);
$('buzzq').onclick = () => setBuzz(!SET.buzz); $('t-buzz').onclick = () => setBuzz(!SET.buzz);
const applyGfx = () => { ratio = SET.gfx === 'low' ? 1 : SHARP; size(); };
for (const b of $('s-cam').children) b.onclick = () => { SET.cam = +b.dataset.v; saveSet(); showMute(); };
for (const b of $('s-stick').children) b.onclick = () => { SET.stick = b.dataset.v; saveSet(); showMute(); };
for (const b of $('s-gfx').children) b.onclick = () => { SET.gfx = b.dataset.v; saveSet(); applyGfx(); showMute(); };
if (SET.gfx === 'low') applyGfx();

/* ---------- steering ---------- */
const keys = new Set(); let stick = null, aim = null, pace = 1;
/* two ways to steer. small: a little circle that trails your thumb, always at full speed. big: a wide circle that stays put, where how far you push is how fast you go. Both keep you running when you let go */
const REACH = 46, bigReach = () => Math.max(78, Math.min(104, innerWidth * .25)), DEAD = 7;
$('touch').addEventListener('pointerdown', e => {
  const big = SET.stick === 'big', r = big ? bigReach() : 0, s = $('stick').style; stick = { id: e.pointerId, x: e.clientX, y: e.clientY, r, out: false }; try { e.target.setPointerCapture(e.pointerId); } catch {}
  $('stick').classList.toggle('roomy', big); s.width = s.height = big ? r * 2 + 'px' : ''; s.margin = big ? `${-r}px 0 0 ${-r}px` : ''; s.transform = `translate(${stick.x}px,${stick.y}px)`; $('stick').firstElementChild.style.transform = ''; s.opacity = 1;
});
$('touch').addEventListener('pointermove', e => {
  if (!stick || e.pointerId !== stick.id) return; const big = stick.r > 0, r = big ? stick.r : REACH, trail = big ? r * 1.6 : r; let dx = e.clientX - stick.x, dy = e.clientY - stick.y, l = Math.hypot(dx, dy);
  if (l < DEAD) { if (big) { if (stick.out) pace = 0; $('stick').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; } return; }
  aim = [dx / l, -dy / l];
  if (l > trail) { stick.x += dx * (1 - trail / l); stick.y += dy * (1 - trail / l); dx *= trail / l; dy *= trail / l; l = trail; $('stick').style.transform = `translate(${stick.x}px,${stick.y}px)`; }   // the small one trails your thumb, so turning back is instant; the big one only moves if you go well past its edge
  if (big) { stick.out = true; pace = Math.min(1, .16 + .84 * (l - DEAD) / (r * .9 - DEAD)); const k = Math.min(1, r / l); $('stick').firstElementChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; }
  else $('stick').firstElementChild.style.transform = `translate(${dx * .7}px,${dy * .7}px)`;
});
const pushed = () => keys.size || SET.stick !== 'big' ? 1 : pace;      // how fast you last asked to go, from 0 to 1. Pulling back to the middle stops you; lifting your thumb does not
for (const n of ['pointerup', 'pointercancel']) $('touch').addEventListener(n, e => { if (stick && e.pointerId === stick.id) { stick = null; $('stick').style.opacity = 0; } });
const KEY = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', e => { if (KEY[e.code]) { keys.add(e.code); if (mode === 'play') e.preventDefault(); } if (e.code === 'Escape' || e.code === 'KeyP') mode === 'play' ? pause() : mode === 'rest' && resume(); });
addEventListener('keyup', e => keys.delete(e.code));
