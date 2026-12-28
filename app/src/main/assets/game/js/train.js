// the training level: a safe round on Earth-ish where every lesson is something you do yourself, with an arrow to show the way. Also the How to play page
const ICONS = {
  run: ['#4aa8ff', '<circle cx="24" cy="24" r="17" stroke-opacity=".45"/><circle cx="31" cy="20" r="8" fill="#fff" stroke="none"/><path d="M12 30l10-6"/>'],
  people: ['#3ddc6a', '<circle cx="14" cy="18" r="5.500" fill="#fff" stroke="none"/><path d="M8 32c0-11 12-11 12 0z" fill="#fff" stroke="none"/><path d="M27 24c0-9 14-9 14 0s-11 8-10 1 7-6 6 0"/>'],
  ship: ['#b06bff', '<ellipse cx="24" cy="18" rx="18" ry="7" fill="#fff" stroke="none"/><path d="M16 15a8 8 0 0 1 16 0"/><path d="M17 27l-5 14M31 27l5 14M24 28v13"/>'],
  crew: ['#ff8a1f', '<circle cx="13" cy="20" r="5" fill="#fff" stroke="none"/><path d="M8 33c0-10 10-10 10 0z" fill="#fff" stroke="none"/><circle cx="24" cy="14" r="5" fill="#fff" stroke="none"/><path d="M19 27c0-10 10-10 10 0z" fill="#fff" stroke="none"/><circle cx="35" cy="20" r="5" fill="#fff" stroke="none"/><path d="M30 33c0-10 10-10 10 0z" fill="#fff" stroke="none"/><path d="M10 40h28"/>'],
  danger: ['#ff3b55', '<path d="M24 7l19 33H5z" fill="#fff" stroke="#fff"/><path d="M24 19v10" stroke="#ff3b55" stroke-width="4.500"/><path d="M24 35.500v.1" stroke="#ff3b55" stroke-width="5"/>'],
  hall: ['#ffb21f', '<path d="M9 41V21l15-12 15 12v20z"/><path d="M20 41V30h8v11"/>'],
  mega: ['#ff4fd8', '<circle cx="24" cy="24" r="9" fill="#fff"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5M11 11l3.500 3.500M33.500 33.500L37 37M37 11l-3.500 3.500M14.500 33.500L11 37"/>'],
  smash: ['#ff5a3c', '<path d="M8 41V22h12v19zM28 41V14h12v27z" fill="#fff"/><path d="M12 14l3-6M20 14l5-8M4 16L2 12"/>'],
  finds: ['#ffd23f', ''], clock: ['#2fc4c4', '<circle cx="24" cy="27" r="15"/><path d="M24 18v9l6 4M20 6h8M24 6v6"/>'],
  star: ['#ffb21f', '<path d="M24 6l5.500 11.500 12.500 1.600-9.200 8.600 2.400 12.300L24 33.900 12.800 40l2.400-12.300L6 19.100l12.500-1.600z" fill="#fff"/>'], cash: ['#3ddc6a', '<rect x="5" y="13" width="38" height="22" rx="4" fill="#fff"/><circle cx="24" cy="24" r="5.500" stroke="#1f8f45" fill="none"/>'], planet: ['#7a5cff', '<circle cx="24" cy="24" r="11" fill="#fff" stroke="none"/><path d="M8 31c-7 7 6 6 18-1S46 13 40 17" />']
};
const iconOf = k => k === 'finds' ? '<i class="fdi" style="--p:0"></i>' : `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k][1]}</svg>`;

/* ---------- the lessons ----------
   at: where the arrow points. need and count: the progress bar. on: a game event it listens for. yay: said when it is done. big: the game already makes its own fuss, so no extra sound */
const youAt = () => sim.school.you(), away = q => Math.hypot(...youAt().map((v, k) => v - q[k])), headOf = s => { const l = sim.swarms[s].lead * 3; return [sim.P[l], sim.P[l + 1], sim.P[l + 2]]; };
/* somewhere you can see from here */
const inView = q => { const p = onScreen(...q, 0); return p.seen && p.z < 1 && p.x > 46 && p.x < W - 46 && p.y > 200 && p.y < H * .8; }, spotFor = (lo, hi) => sim.school.spot(lo, hi, inView);
const smallCrew = C => { if (sim.swarms[2].alive) sim.school.leave(2); C.since = 0; sim.school.crew(2, Math.max(5, Math.min(9, Math.floor(sim.swarms[1].count * .5))), spotFor(13, 24), 1); };
const LESSONS = [
  { icon: 'run', title: 'Drag anywhere to run', sub: 'Get to the yellow arrow', yay: 'Easy!', start: C => { C.to = spotFor(11, 18).p; }, at: C => C.to, done: C => away(C.to) < 2.4 },
  { icon: 'people', title: 'Run into people', sub: 'They get hypnotised and follow you', yay: 'They think you\'re human!', need: 12, count: () => sim.swarms[1].carry, start: () => sim.school.crowd(18, spotFor(8, 17)),
    at: C => { if (C.look > 0 && C.who >= 0 && sim.owner[C.who] === 0) C.look -= 1 / 60; else { const y = youAt(); let bd = 1e9; C.who = -1; C.look = .5; for (let i = 0; i < sim.owner.length; i++) if (sim.owner[i] === 0) { const a = i * 3, g = (sim.P[a] - y[0]) ** 2 + (sim.P[a + 1] - y[1]) ** 2 + (sim.P[a + 2] - y[2]) ** 2; if (g < bd) { bd = g; C.who = i; } } } const a = C.who * 3; return C.who < 0 ? null : [sim.P[a], sim.P[a + 1], sim.P[a + 2]]; } },
  { icon: 'ship', title: 'Take them to your ship', sub: 'Everyone it swallows makes you stronger for good', yay: 'Now you\'re stronger!', start: C => { C.n = Math.max(1, sim.swarms[1].carry); C.fed = 0; }, need: C => Math.max(C.n, C.fed + Math.max(0, sim.swarms[1].carry)), count: C => C.fed, on: (e, C) => { if (e.type === 'gulp' && e.who === 1) C.fed++; }, at: () => sim.pads[0].p, done: C => C.fed > 0 && sim.swarms[1].carry <= 0 },
  { icon: 'crew', title: 'Swallow this crew', sub: 'Their number is lower than yours, so run right through them', yay: 'Gulp! They\'re yours now', big: 1, start: smallCrew, at: () => sim.swarms[2].alive ? headOf(2) : null, step: (C, dt) => { C.since += dt; if (!C.won && (C.since > 40 || !sim.swarms[2].alive || away(headOf(2)) > 60)) smallCrew(C); C.full = Math.max(0, (C.full || 0) - dt); }, on: (e, C) => { if (e.type === 'wipe' && e.by === 1) C.won = 1; if (e.type === 'noroom') C.full = 4; }, tip: C => C.full ? 'You\'re full! Drop people at your ship first' : '', done: C => C.won },
  { icon: 'danger', bad: 1, title: 'Too big! Run away!', sub: 'A red number beats yours. Get away and they soon give up', yay: 'Phew! You lost them', start: () => { sim.school.leave(2); sim.school.crew(3, sim.swarms[1].count * 2 + 20, spotFor(12, 20), 2); }, done: C => { const w = sim.swarms[3], ok = C.t > 2.5 && (away(w.c) - w.rad > 21 || C.t > 14); if (ok) { mark(3, 'Puff!', 'puffed'); burst(...headOf(3), 3, 26, 1.4); sim.school.leave(3); } return ok; } },
  { icon: 'hall', title: 'Take the town hall', sub: C => `You need ${C.hall.need} aliens and you have ${sim.swarms[1].count}. Step into the ring`, yay: 'It\'s yours! Drop people off here too', big: 1, start: C => { C.hall = sim.school.hall(); }, at: C => C.hall.p, done: C => !C.hall.alive },
  { icon: 'mega', title: 'Grab the glowing orb', sub: 'It turns you into a giant for a while', yay: 'You\'re HUGE!', big: 1, start: C => { C.orb = sim.school.orb(spotFor(10, 19)); }, at: C => C.orb.p, on: (e, C) => { if (e.type === 'mega' && e.who === 1) C.won = 1; }, done: C => C.won },
  { icon: 'smash', title: 'Smash 3 buildings', sub: 'Just run into them. There are people inside!', yay: 'Crunch!', need: 3, start: C => { C.hits = 0; }, count: C => C.hits, on: (e, C) => { if (e.type === 'eat' && e.who === 1 && e.prop.box) C.hits++; }, step: C => { const me = sim.swarms[1]; me.mega = Math.max(me.mega, 3); C.room ??= me.limit; me.limit = me.carry + 60; if (!C.house || C.house.gone || (C.look = (C.look || 0) - 1) < 0) { C.house = sim.school.house(); C.look = 40; } }, at: C => C.house ? [C.house.x, C.house.y, C.house.z] : null, end: C => { const me = sim.swarms[1]; me.stored += me.belly; me.belly = 0; me.limit = C.room; me.mega = Math.min(me.mega, 1.4); } },
  { icon: 'finds', title: 'Find the hidden gnome', sub: C => C.close ? 'It\'s close! Look behind the houses for a glint' : 'Follow the arrow', yay: 'Found it! Every planet hides 5', big: 1, start: C => { C.f = sim.school.hide(); findPaint(); }, step: C => { C.close = away(C.f.p) < (C.close ? 20 : 13); C.seek = C.close ? (C.seek || 0) + 1 / 60 : C.seek; }, at: C => C.close && !(C.seek > 14) ? null : C.f.p, done: C => C.f.got }
];

/* ---------- running a lesson ---------- */
const TRAIN_SEED = 11;      // the layout with everything a short run away
let training = 0, coach = null;      // training: 1 the first time, 2 when played again
const needTrain = () => store.get('an-tut') !== '1' && num('an-games') < 3, val = (q, C) => typeof q === 'function' ? q(C) : q;
const guideM = crowd(glue([[new T.ConeGeometry(.66, .95, 4), '#ffd23f', 3, M4(0, .48, 0, 1, 1, 1, 3.1416)], [box(.44, .72, .44), '#ffb81f', 3, new T.Matrix4().makeRotationY(.785).setPosition(0, 1.3, 0)]]), toon(.2), 1), guideR = crowd(glue([[new T.TorusGeometry(1.5, .13, 6, 36), '#ffd23f', 3, M4(0, .06, 0, 1, 1, 1, 1.5708)]]), toon(.2), 1);
const guideW = document.createElement('div'); guideW.className = 'way guide hide'; guideW.innerHTML = `<svg viewBox="-27 -27 54 54"><path d="M25 0 12 -14A18.5 18.5 0 1 0 12 14Z" fill="#ffd23f" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/></svg><b class="n"></b>`; $('marks').append(guideW);

function trainBegin() { trainOff(1); document.body.classList.add('coaching'); lesson(0); }
function trainOff(keep) { coach = null; if (!keep) training = 0; document.body.classList.remove('coaching', 'coachaway', 'smashing', 'finding'); $('coach').className = 'hide'; $('coachdrag').classList.add('hide'); $('coskip').classList.add('hide'); guideW.classList.add('hide'); guideM.count = guideR.count = 0; }
function lesson(i) {
  coach = { i, t: 0, ok: 0 }; const L = LESSONS[i]; L.start?.(coach); const b = $('coach'); b.className = L.bad ? 'bad' : ''; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  $('coic').innerHTML = iconOf(L.icon); $('coic').style.setProperty('--c', ICONS[L.icon][0]); guideW.lastElementChild.innerHTML = iconOf(L.icon); $('cotext').textContent = L.title;
  $('codots').innerHTML = LESSONS.map((_, k) => `<i class="${k < i ? 'on' : k === i ? 'now' : ''}"></i>`).join(''); $('cobar').classList.toggle('hide', !L.need); $('coachdrag').classList.toggle('hide', i !== 0); $('coskip').classList.remove('hide');
  document.body.classList.toggle('smashing', L.icon === 'smash' || L.icon === 'mega'); document.body.classList.toggle('finding', L.icon === 'finds'); coachWords(); if (i) sfx('whoosh', { line: 'menu', v: -8 }); if (L.bad) buzz([40, 40, 40]);
}
function coachWords() { const L = LESSONS[coach.i]; say($('cosub'), coach.ok ? L.yay : L.tip?.(coach) || val(L.sub, coach)); if (L.need) { const n = val(L.need, coach), c = coach.ok ? n : Math.max(0, Math.min(n, L.count(coach))); say($('cobar').lastElementChild, `${c}/${n}`); $('cobar').firstElementChild.firstElementChild.style.width = c / n * 100 + '%'; } const h = $('coach').offsetHeight; if (h !== coach.h) document.body.style.setProperty('--coh', (coach.h = h) + 'px'); }
function coachHear(e) { if (!coach.ok) LESSONS[coach.i].on?.(e, coach); }
function coachStep(dt) {
  const C = coach, L = LESSONS[C.i]; C.t += dt; if (C.i === 0 && aim && C.t > .3) $('coachdrag').classList.add('hide');
  if (C.ok) { if ((C.ok -= dt) <= 0) { C.ok = 0; if (C.i + 1 < LESSONS.length) lesson(C.i + 1); else trainDone(); } return; }
  L.step?.(C, dt); const done = L.done ? L.done(C) : L.count(C) >= val(L.need, C); if (done) { C.ok = 1.9; L.end?.(C); $('coach').classList.remove('bad'); $('coach').classList.add('ok'); if (!L.big) { earn(0); party(...youAt(), 16, 1.3); } buzz([20, 30, 40]); } coachWords();
}
/* the arrow: bouncing over the target while it is on screen, and at the edge of the screen when it isn't */
function guideStep() {
  const C = coach, L = C && LESSONS[C.i], q = C && !C.ok && mode === 'play' && L.at?.(C); if (!q) { if (guideM.count || guideR.count) { guideM.count = guideR.count = 0; guideW.classList.add('hide'); } return; }
  const n = Math.hypot(...q), g = q.map(v => v / n * R), hi = L.icon === 'hall' ? 5.2 : L.icon === 'ship' ? 4.6 : L.icon === 'smash' ? 4 : L.icon === 'mega' ? 4.4 : L.icon === 'people' ? 1.9 : 2.6, k = L.icon === 'people' ? .8 : 1.15, up = hi + Math.abs(Math.sin(clockT * 4.2)) * .7;
  const c = Math.cos(clockT * 1.6), z0 = Math.sin(clockT * 1.6), turn = [Rt.x * c + F.x * z0, Rt.y * c + F.y * z0, Rt.z * c + F.z * z0];
  stand(guideM.instanceMatrix.array, 0, ...g, ...turn, up, k, k); guideM.instanceColor.setXYZ(0, 1, 1, 1); guideM.count = 1; sendUp(guideM);
  const ring = L.icon === 'run' || L.icon === 'mega'; if (ring) { const z = 1 + Math.sin(clockT * 5) * .08; stand(guideR.instanceMatrix.array, 0, ...g, ...turn, .05, z, 1); guideR.instanceColor.setXYZ(0, 1, 1, 1); } guideR.count = ring ? 1 : 0; sendUp(guideR);
  const p = onScreen(...g, hi); if (p.seen && p.z < 1 && p.x > 10 && p.x < W - 10 && p.y > 150 && p.y < H - 10) guideW.classList.add('hide'); else point(guideW, g);
}
/* all done: a well-earned round of applause, then the real thing */
function trainDone() {
  const first = training === 1; store.set('an-tut', '1'); trainOff(1); mode = 'done'; aim = null; keys.clear(); stick = null; $('stick').style.opacity = 0; show('graduate'); $('hud').classList.add('hide'); $('grplay').textContent = first ? 'Play for real' : 'Play';
  sfx('win', { line: 'big' }); clapping(); confetti(150, .3); buzz([40, 40, 40, 40, 160]);
}
const trainGo = () => { const n = store.get('an-tut') === '1' ? 2 : 1; for (const id of ['howto', 'setscreen']) $(id).classList.add('hide'); go(1, n); };
$('coskip').onclick = () => armTap($('coskip'), 'Sure?', () => { const first = training === 1; store.set('an-tut', '1'); trainOff(); hideLogo(1); if (first) go(tourPlan()); else goMenu(); });
$('grplay').onclick = () => { trainOff(); go(tourPlan()); }; $('grmenu').onclick = goMenu;

/* ---------- How to play ----------
   pictures are in help/, taken from the game itself */
const HELP = {
  bas: [['run', 'Run', 'Put your thumb anywhere on the screen and drag. Lift it and you keep running. You can swap to a bigger circle in Settings.'],
    ['people', 'Hypnotise people', 'Run into people and they follow you. Keep your crowd together, because stragglers snap out of it.'],
    ['ship', 'Feed your ship', 'You can only lead so many at once. Everyone your ship swallows makes you stronger for good, and lets you lead more.'],
    ['win', 'Beat the clock', 'You have 4 minutes. Have the most aliens when the clock stops and the planet is yours. The last 45 seconds are faster, with extra crowds.', 'clock']],
  big: [['crew', 'Swallow smaller crews', 'If their number is lower than yours, run right through them. You need room to carry them.'],
    ['danger', 'Dodge bigger crews', 'A red number means they are stronger. Break away or hide, and they soon give up.'],
    ['hall', 'Take town halls', 'Reach the number above one, then step into its ring. You get a bonus and another place to drop people off.'],
    ['mega', 'Go MEGA', 'Glowing orbs turn you into a giant for 25 seconds. Smash buildings to get the people inside.']],
  pri: [['stars', 'Win 3 stars', 'One for winning, one for taking every town hall and one for swallowing a rival crew.', 'star'],
    ['finds', 'Find the hidden five', 'Every planet hides 5 things in new places each game. Watch for the glint. Where there are launch pads or a sky train, one hangs along a ride. Find all 5 in a 3-star win to master the planet 100%.'],
    ['planet', 'Discover planets', 'Win on your newest planet to unlock the next one. Each has its own streets, rides and surprises.'],
    ['cash', 'Dress up', 'Games, missions and awards all pay Space Cash. Spend it in the Locker on hats, coats, masks, ships and trails.']]
};
function helpTab(t) {
  for (const b of $('hotabs').children) { b.classList.toggle('on', b.dataset.t === t); b.classList.toggle('soft', b.dataset.t !== t); }
  $('holist').innerHTML = HELP[t].map(([pic, name, text, icon], i) => `<li style="--c:${ICONS[icon || pic][0]};--i:${i}"><img src="help/${pic}.webp" width="640" height="360" alt="" draggable="false"><i>${iconOf(icon || pic)}</i><div><b>${name}</b><small>${text}</small></div></li>`).join(''); $('howto').scrollTop = 0;
}
const helpOpen = () => { helpTab('bas'); $('hoagain').classList.toggle('hide', mode === 'rest'); $('howto').classList.remove('hide'); $('howto').scrollTop = 0; };
$('howbtn').onclick = $('mhow').onclick = helpOpen; $('hoclose').onclick = () => $('howto').classList.add('hide'); $('hoagain').onclick = trainGo; for (const b of $('hotabs').children) b.onclick = () => helpTab(b.dataset.t);
