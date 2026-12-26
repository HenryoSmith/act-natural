// settings and steering
/* ---------- settings ---------- */
const SET = (() => { let o = {}; try { o = JSON.parse(store.get('an-settings') || '{}') || {}; } catch {} return Object.assign({ buzz: true, cam: 1, gfx: 'high' }, o); })(); const saveSet = () => store.set('an-settings', JSON.stringify(SET));
const buzz = n => { if (SET.buzz) try { navigator.vibrate?.(n); } catch {} };
const showMute = () => { const sb = $('sound'), bq = $('buzzq'); sb.classList.toggle('off', mute);  sb.setAttribute('aria-label', mute ? 'Turn sound on' : 'Turn sound off'); bq.classList.toggle('off', !SET.buzz);  $('t-sound').classList.toggle('on', !mute); $('musicq').classList.toggle('off', musicOff); $('musicq').setAttribute('aria-label', musicOff ? 'Turn music on' : 'Turn music off'); $('t-music').classList.toggle('on', !musicOff); $('t-buzz').classList.toggle('on', SET.buzz);
  for (const [id, v] of [['s-cam', SET.cam], ['s-gfx', SET.gfx]]) for (const b of $(id).children) b.classList.toggle('on', String(b.dataset.v) === String(v)); $('gfxnote').textContent = SET.gfx === 'low' ? 'Smoother on older phones' : 'Best looking'; }; showMute();
const setMute = m => { mute = m; store.set('planet-mute', mute ? '1' : '0'); showMute(); if (bus) ease(bus.gain, mute ? 0 : dB(MASTER), .02); if (!mute) { wakeSound(); note(330, 0, .12, 'sine', .12, 440); } };
const setMusic = v => { musicOff = !v; store.set('an-music', v ? '1' : '0'); showMute(); if (v) wakeSound(); };
const setBuzz = v => { SET.buzz = v; saveSet(); showMute(); if (v) try { navigator.vibrate?.(30); } catch {} };
$('sound').onclick = () => setMute(!mute); $('t-sound').onclick = () => setMute(!mute);
$('musicq').onclick = $('t-music').onclick = () => setMusic(musicOff);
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
