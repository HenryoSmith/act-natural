// the first time someone taps Play: their name, then how it steers, how far away the camera is and how it looks. One question at a time, and all of it can be changed later in Settings
const needSetup = () => store.get('an-setup') !== '1' && !num('an-games');
const demo = big => `<i class="stdemo ${big ? 'ring' : ''}" aria-hidden="true"><u><s></s></u></i>`, shot = (n, w, h) => `<img src="help/${n}.webp" width="${w}" height="${h}" alt="" draggable="false">`;
const STEPS = [
  { ask: 'What\'s your name?', note: 'It goes on the leaderboard, where other players can see it. A nickname is best.' },
  { ask: 'How do you want to steer?', note: 'You can put your thumb anywhere on the screen with both.', set: 'stick', wide: 1,
    opts: [['small', 'Normal', 'A small circle that follows your thumb. You always run at full speed.', demo(0)], ['big', 'Big circle', 'Drag a little to walk and further to run, so you control your speed.', demo(1)]] },
  { ask: 'How close should the camera be?', note: 'Close shows more detail. Far lets you see more of what\'s coming.', set: 'cam',
    opts: [[.86, 'Close', '', shot('cam-close', 280, 392)], [1, 'Normal', '', shot('cam-normal', 280, 392)], [1.16, 'Far', '', shot('cam-far', 280, 392)]] },
  { ask: 'How should it look?', note: 'If the game ever feels slow or your phone gets hot, choose Battery saver.', set: 'gfx',
    opts: [['high', 'Sharp', 'Best looking', shot('gfx-high', 540, 390)], ['low', 'Battery saver', 'Smoother on older phones', shot('gfx-low', 540, 390)]] }
];
let stepAt = 0;
function setupOpen() { stepAt = 0; $('stname').value = store.get('an-name') || ''; $('setup').classList.remove('hide'); setupPaint(); }
function setupPaint() {
  const q = STEPS[stepAt], last = stepAt === STEPS.length - 1; $('stask').textContent = q.ask; $('stnote').textContent = q.note; $('stback').classList.toggle('off', !stepAt); $('stdots').innerHTML = STEPS.map((_, i) => `<i class="${i < stepAt ? 'on' : i === stepAt ? 'now' : ''}"></i>`).join('');
  $('stnamebox').classList.toggle('hide', !!q.set); const box = $('stopts'); box.className = q.set ? q.wide ? 'wide' : '' : 'hide'; box.innerHTML = '';
  for (const [v, name, text, pic] of q.opts || []) { const b = document.createElement('button'); b.className = 'soft stopt'; b.setAttribute('aria-pressed', String(SET[q.set]) === String(v)); b.innerHTML = `${pic}<span><b>${name}</b>${text ? `<small>${text}</small>` : ''}</span>`; b.onclick = () => { SET[q.set] = v; saveSet(); showMute(); if (q.set === 'gfx') applyGfx(); for (const o of box.children) o.setAttribute('aria-pressed', o === b); sfx('count', { line: 'menu', v: -5, exact: 1 }); buzz(12); }; box.append(b); }
  setupWord(); $('setup').scrollTop = 0; const s = $('ststep'); s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; $('stnext').dataset.last = last ? '1' : '';
}
const cleanName = () => $('stname').value.replace(/[^A-Za-z0-9 _.!-]/g, '').trim().slice(0, 16);
function setupWord() { $('stnext').classList.toggle('soft', !stepAt && cleanName().length < 2); $('stnext').textContent = !stepAt ? cleanName().length > 1 ? 'Next' : 'Skip for now' : stepAt < STEPS.length - 1 ? 'Next' : needTrain() ? 'Start training' : 'Play'; }
function setupNext() {
  const on = () => { sfx('whoosh', { line: 'menu', v: -8 }); if (stepAt < STEPS.length - 1) { stepAt++; return setupPaint(); } store.set('an-setup', '1'); $('setup').classList.add('hide'); diaryNote(`setup: ${store.get('an-name') ? 'gave a name' : 'no name'}, circle ${SET.stick}, camera ${SET.cam}, graphics ${SET.gfx}`); needTrain() ? go(MOON, 1) : go(tourPlan()); };
  if (stepAt) return on(); const c = cleanName(); $('stname').blur(); if (c.length < 2) return on(); const b = $('stnext'); if (b.disabled) return; b.disabled = true; const free = setTimeout(() => { b.disabled = false; }, 2700);
  vet(c, $('stname'), () => { clearTimeout(free); b.disabled = false; store.set('an-name', c); on(); });
}
$('stname').addEventListener('input', setupWord); $('stname').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') setupNext(); });
$('stnext').onclick = setupNext; $('stback').onclick = () => { if (stepAt) { stepAt--; setupPaint(); } else $('setup').classList.add('hide'); };
$('mplay').onclick = () => needSetup() ? setupOpen() : needTrain() ? go(MOON, 1) : go(tourPlan());
if ($('tsetup')) $('tsetup').onclick = () => { $('setscreen').classList.add('hide'); setupOpen(); };      // testing tool: see it again without losing anything
