// the training level: a safe round on Earth-ish where every lesson is something you do yourself, with an arrow to show the way. Also the How to play page
const ICONS = {
  you: ['#22c55e', '<path d="M17 15l-5-8M31 15l5-8"/><circle cx="11" cy="6" r="2.500" fill="#fff"/><circle cx="37" cy="6" r="2.500" fill="#fff"/><ellipse cx="24" cy="28" rx="14" ry="14" fill="#fff" stroke="none"/><circle cx="18.500" cy="26" r="3.200" fill="#1d1640" stroke="none"/><circle cx="29.500" cy="26" r="3.200" fill="#1d1640" stroke="none"/><path d="M19 34q5 4 10 0" stroke="#1d1640" stroke-width="2.600"/>'],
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
   Each one first stops the world and explains things one at a time (pages), then you do it yourself.
   pages: at: what the spotlight is on, either a place on the planet or something on the screen. up and r: how high and how big it is. stay: leave the camera on the player. Each says what the thing is, then why it matters
   at: where the arrow points. need and count: the progress bar. on: a game event it listens for. yay: said when it is done. big: the game already makes its own fuss, so no extra sound */
const youAt = () => sim.school.you(), away = q => Math.hypot(...youAt().map((v, k) => v - q[k])), headOf = s => { const l = sim.swarms[s].lead * 3; return [sim.P[l], sim.P[l + 1], sim.P[l + 2]]; };
const mine = () => sim.swarms[1].count, theirs = s => sim.swarms[s].count, crewLook = s => ({ at: () => sim.swarms[s].c, up: 1.5, r: () => sim.swarms[s].rad + 2.3 }), chip = (c, svg, text) => `<span class="cochip" style="--c:${c}"><i>${svg}</i>${text}</span>`;
/* somewhere you can see from here */
const inView = q => { const p = onScreen(...q, 0); return p.seen && p.z < 1 && p.x > 46 && p.x < W - 46 && p.y > 200 && p.y < H * .8; }, spotFor = (lo, hi) => sim.school.spot(lo, hi, inView);
const smallCrew = C => { if (sim.swarms[2].alive) sim.school.leave(2); C.since = 0; sim.school.crew(2, Math.max(5, Math.min(9, Math.floor(sim.swarms[1].count * .5))), spotFor(13, 24), 1); };
const LESSONS = [
  { icon: 'run', title: 'Drag anywhere to run', sub: 'Get to the yellow arrow', yay: 'Easy!', start: C => { C.to = spotFor(11, 18).p; },
    pages: [{ icon: 'you', title: 'This is you', text: 'Three little aliens in one trench coat, pretending to be human.', at: youAt, up: 1.1, r: 1.7, stay: 1 },
      { icon: 'star', title: 'Your mission', text: 'Build the biggest crowd on the planet. Whoever has the most aliens when time runs out wins it.', at: youAt, up: 1.1, r: 1.7, stay: 1 },
      { title: 'How to run', text: 'Put your thumb anywhere on the screen and drag the way you want to go. Let go and you keep running.', at: C => C.to, up: 2.1, r: 3.2, arrow: 1 }],
    at: C => C.to, done: C => away(C.to) < 2.4 },
  { icon: 'people', title: 'Run into people', sub: 'They get hypnotised and follow you', yay: 'They think you\'re human!', need: 12, count: () => sim.swarms[1].carry, start: C => { C.mob = spotFor(8, 17); sim.school.crowd(18, C.mob); },
    pages: [{ title: 'These are humans', text: 'Run into them to hypnotise them. They turn into aliens like you and follow you around.', at: C => C.mob.p, up: .8, r: 3.4 },
      { title: 'Keep them close', text: 'Anyone who gets stuck or left too far behind snaps out of it and wanders off.', at: C => C.mob.p, up: .8, r: 3.4 }],
    at: C => { if (C.look > 0 && C.who >= 0 && sim.owner[C.who] === 0) C.look -= 1 / 60; else { const y = youAt(); let bd = 1e9; C.who = -1; C.look = .5; for (let i = 0; i < sim.owner.length; i++) if (sim.owner[i] === 0) { const a = i * 3, g = (sim.P[a] - y[0]) ** 2 + (sim.P[a + 1] - y[1]) ** 2 + (sim.P[a + 2] - y[2]) ** 2; if (g < bd) { bd = g; C.who = i; } } } const a = C.who * 3; return C.who < 0 ? null : [sim.P[a], sim.P[a + 1], sim.P[a + 2]]; } },
  { icon: 'ship', title: 'Take them to your ship', sub: 'Stand in its ring until they\'re all in', yay: 'All safe! Now there\'s room for more',
    pages: [{ icon: 'you', title: 'This is your number', text: () => `Your crowd is now ${mine()} strong. This is the number that wins games, so always try to grow it.`, at: () => tags[1], stay: 1 },
      { icon: 'people', title: 'How many you can lead', text: () => `${sim.swarms[1].carry} are following you, and you have room for ${sim.swarms[1].limit}. Once it's full, nobody else can join.`, at: () => $('mine'), stay: 1 },
      { title: 'This is your ship', text: 'Stand in its ring and it swallows everyone following you. They still count in your number, and nobody can take them from you.', at: () => sim.pads[0].p, up: 2.2, r: 5.2 },
      { title: 'Why drop them off?', text: 'It makes room for more people. Drop off 30 and you can lead 50 at once, then 80, then even more.', at: () => sim.pads[0].p, up: 2.2, r: 5.2 }], start: C => { C.n = Math.max(1, sim.swarms[1].carry); C.fed = 0; }, need: C => Math.max(C.n, C.fed + Math.max(0, sim.swarms[1].carry)), count: C => C.fed, on: (e, C) => { if (e.type === 'gulp' && e.who === 1) C.fed++; }, at: () => sim.pads[0].p, done: C => C.fed > 0 && sim.swarms[1].carry <= 0 },
  { icon: 'crew', title: 'Swallow this crew', sub: 'Run right through them', yay: 'Gulp! They\'re yours now',
    pages: [{ title: 'This is a rival crew', text: 'Six other crews want the planet too. The number above each one is how big its crowd is.', ...crewLook(2) },
      { title: 'Smaller than you? Swallow them!', text: () => `They have ${theirs(2)} and you have ${mine()}. Run right through them and their whole crowd joins yours.`, ...crewLook(2) }], big: 1, start: smallCrew, at: () => sim.swarms[2].alive ? headOf(2) : null, step: (C, dt) => { C.since += dt; if (!C.won && (C.since > 40 || !sim.swarms[2].alive || away(headOf(2)) > 60)) smallCrew(C); C.full = Math.max(0, (C.full || 0) - dt); }, on: (e, C) => { if (e.type === 'wipe' && e.by === 1) C.won = 1; if (e.type === 'noroom') C.full = 4; }, tip: C => C.full ? 'You\'re full! Drop people at your ship first' : '', done: C => C.won },
  { icon: 'danger', bad: 1, title: 'Too big! Run away!', sub: 'Get away from the red number',
    pages: [{ title: 'Red means danger', text: () => `This crew has ${theirs(3)} and you only have ${mine()}. Any number bigger than yours turns red.`, ...crewLook(3) },
      { title: 'Don\'t let them catch you', text: 'If a bigger crew swallows you, the game is over. Run away or hide behind buildings, and they soon give up.', ...crewLook(3) }], yay: 'Phew! You lost them', start: () => { sim.school.leave(2); sim.school.crew(3, sim.swarms[1].count * 2 + 20, spotFor(12, 20), 2); }, done: C => { const w = sim.swarms[3], ok = C.t > 2.5 && (away(w.c) - w.rad > 21 || C.t > 14); if (ok) { mark(3, 'Puff!', 'puffed'); burst(...headOf(3), 3, 26, 1.4); sim.school.leave(3); } return ok; } },
  { icon: 'hall', title: 'Take the town hall', sub: 'Step into its ring', yay: 'It\'s yours! Drop people off here too',
    pages: [{ title: 'This is a town hall', text: C => `Each one needs a crowd of a certain size. This one needs ${C.hall.need} and you have ${mine()}, so it says "Take over!"`, at: C => C.hall.p, up: 2, r: 4.2 },
      { title: 'Why take it?', text: 'You get 30 aliens straight away, and a second place to drop people off. Take every hall and win for an extra star.', at: C => C.hall.p, up: 2, r: 4.2 }], big: 1, start: C => { C.hall = sim.school.hall(); }, at: C => C.hall.p, done: C => !C.hall.alive },
  { icon: 'mega', title: 'Grab the glowing orb', sub: 'Just run into it', yay: 'You\'re HUGE!', big: 1,
    pages: [{ title: 'This is a mega orb', text: 'Touch it and you turn into a giant for 25 seconds. New ones pop up around the planet as you play.', at: C => C.orb.p, up: 1.7, r: 2.4 }], start: C => { C.orb = sim.school.orb(spotFor(10, 19)); }, at: C => C.orb.p, on: (e, C) => { if (e.type === 'mega' && e.who === 1) C.won = 1; }, done: C => C.won },
  { icon: 'smash', title: 'Smash 3 buildings', sub: 'Just run into them', yay: 'Crunch!', need: 3, start: C => { C.hits = 0; C.house = sim.school.house(); },
    pages: [{ title: 'Giants smash buildings', text: 'Run into them to knock them down. The people inside fill you up, so drop them off at your ship too.', at: C => C.house ? [C.house.x, C.house.y, C.house.z] : youAt(), up: 1.3, r: C => C.house ? Math.max(C.house.box.h, C.house.box.g) * 1.35 : 3 }], count: C => C.hits, on: (e, C) => { if (e.type === 'eat' && e.who === 1 && e.prop.box) C.hits++; }, step: C => { const me = sim.swarms[1]; me.mega = Math.max(me.mega, 3); C.room ??= me.limit; me.limit = me.carry + 60; if (!C.house || C.house.gone || (C.look = (C.look || 0) - 1) < 0) { C.house = sim.school.house(); C.look = 40; } }, at: C => C.house ? [C.house.x, C.house.y, C.house.z] : null, end: C => { const me = sim.swarms[1]; me.stored += me.belly; me.belly = 0; me.limit = C.room; me.mega = Math.min(me.mega, 1.4); } },
  { icon: 'finds', title: 'Find the hidden gnome', sub: C => C.close ? 'It\'s close! Look behind the houses for the star' : 'Follow the arrow', yay: 'Found it!', big: 1,
    pages: [{ title: 'Every planet hides 5 secrets', text: 'Here they\'re garden gnomes. They hide in new places every game, so look out for a star when you\'re close.', at: () => $('finds'), stay: 1 }], start: C => { C.f = sim.school.hide(); findPaint(); say($('finds').lastElementChild, '0/5'); }, step: C => { C.close = away(C.f.p) < (C.close ? 20 : 13); C.seek = C.close ? (C.seek || 0) + 1 / 60 : C.seek; }, at: C => C.close && !(C.seek > 14) ? null : C.f.p, done: C => C.f.got },
  /* last, the things a real game has on the screen that training doesn't */
  { icon: 'clock', title: 'In a real game', yay: '',
    pages: [{ title: 'The clock', text: 'A game lasts 4 minutes. In the last 45 seconds everyone runs faster.', at: () => $('clock'), stay: 1 },
      { icon: 'star', title: 'Who\'s winning', text: 'The other crews turn up after 20 seconds. Be top of this list when the clock hits zero and you win!', at: () => $('ranks'), stay: 1 },
      { icon: 'run', title: 'Signs at the edge', text: () => chip('#22d450', UFO, 'Points to your ship') + chip('#ffb21f', SHIELD('#2196ff', 22), 'Points to a town hall') + chip('#ff3b55', '34', 'A crew nearby. Red is too big for you!'), stay: 1 }] }
];

/* ---------- running a lesson ---------- */
const MOON = 99, TRAIN_SEED = 11;      // the layout with everything a short run away
let training = 0, coach = null;      // training: 1 the first time, 2 when played again
const needTrain = () => store.get('an-tut') !== '1' && num('an-games') < 3, val = (q, C) => typeof q === 'function' ? q(C) : q;
const guideM = crowd(glue([[new T.ConeGeometry(.66, .95, 4), '#ffd23f', 3, M4(0, .48, 0, 1, 1, 1, 3.1416)], [box(.44, .72, .44), '#ffb81f', 3, new T.Matrix4().makeRotationY(.785).setPosition(0, 1.3, 0)]]), toon(.2), 1), guideR = crowd(glue([[new T.TorusGeometry(1.5, .13, 6, 36), '#ffd23f', 3, M4(0, .06, 0, 1, 1, 1, 1.5708)]]), toon(.2), 1);
const guideW = document.createElement('div'); guideW.className = 'way guide hide'; guideW.innerHTML = `<svg viewBox="-27 -27 54 54"><path d="M25 0 12 -14A18.5 18.5 0 1 0 12 14Z" fill="#ffd23f" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/></svg><b class="n"></b>`; $('marks').append(guideW);

function trainBegin() { trainOff(1); diaryTrain(); document.body.classList.add('coaching'); lesson(0); }
function trainOff(keep) { if (coach && !keep) diaryTrain('left during'); coach = null; if (!keep) training = 0; document.body.classList.remove('coaching', 'coachaway', 'cohold', 'smashing', 'finding', 'touring'); $('cospot').classList.add('hide'); spotO.on = 0; $('coach').className = 'hide'; $('coachdrag').classList.add('hide'); $('coskip').classList.add('hide'); guideW.classList.add('hide'); guideM.count = guideR.count = 0; }
function lesson(i) {
  coach = { i, t: 0, ok: 0, wait: 0, wt: 0, back: 0, pg: -1, born: 0, read: 0, eye: null }; const C = coach, L = LESSONS[i]; L.start?.(C); C.pages = L.pages || []; C.wait = C.pages.length ? 1 : 0; aim = null; sim.hold = 1;      // you stand still until you drag again
  $('codots').innerHTML = LESSONS.map((_, k) => `<i class="${k < i ? 'on' : k === i ? 'now' : ''}"></i>`).join(''); $('coskip').classList.remove('hide'); guideW.lastElementChild.innerHTML = iconOf(L.icon);
  document.body.classList.toggle('smashing', L.icon === 'smash' || L.icon === 'mega'); document.body.classList.toggle('finding', L.icon === 'finds'); document.body.classList.toggle('touring', L.icon === 'clock'); if (L.icon === 'clock') tourRanks();
  if (C.wait) coachPage(0); else coachTask(); if (i) sfx('whoosh', { line: 'menu', v: -8 }); if (L.bad) buzz([40, 40, 40]);
}
/* the card itself. page: big, at the bottom, while something is being explained. Otherwise small, at the top, while you do it */
function coachCard(icon, title, cls) { const b = $('coach'); b.className = cls; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; $('coic').innerHTML = iconOf(icon); $('coic').style.setProperty('--c', ICONS[icon][0]); $('cotext').textContent = title; }
function coachPage(n) {
  const C = coach, L = LESSONS[C.i], q = C.pages[n], last = n === C.pages.length - 1; C.pg = n; C.born = performance.now(); document.body.classList.add('cohold'); $('coachdrag').classList.add('hide'); $('cobar').classList.add('hide');
  coachCard(q.icon || L.icon, q.title, 'page' + (L.bad ? ' bad' : '')); { const b = $('cosub'); b.innerHTML = b._t = val(q.text, C); } const g = $('cogo'); g.textContent = !last ? 'Tap to carry on' : L.done || L.count ? 'Tap to try it' : 'Tap to finish'; g.style.animation = 'none'; void g.offsetWidth; g.style.animation = ''; if (n) sfx('count', { line: 'menu', v: -5, exact: 1 });
}
function coachTask() { const C = coach, L = LESSONS[C.i]; document.body.classList.remove('cohold'); coachCard(L.icon, L.title, L.bad ? 'bad' : ''); $('cobar').classList.toggle('hide', !L.need); $('coachdrag').classList.toggle('hide', C.i !== 0); C.h = 0; coachWords(); }
/* what the clock and the leaderboard will look like */
function tourRanks() { say($('timer'), '4:00'); const box = $('ranks'); box.classList.remove('wait'); box.innerHTML = [[1, 'You', mine()], [2, nameOf(2), 34], [3, nameOf(3), 26], [4, nameOf(4), 19]].map(([s, n, c], i) => `<li class="${i ? '' : 'me'}" style="--c:${i ? sim.racers[s - 2].color : '#22d450'}"><i>${i + 1}</i><span>${n}</span><b class="n">${c}</b></li>`).join(''); }

/* the world slows to a stop while something is being explained, and stays stopped until the camera is back on you */
const HOLDOFF = 450, slowNow = () => !coach ? 1 : coach.wait ? Math.max(0, 1 - coach.wt / .35) : coach.back > 0 ? 0 : 1;
function coachGo() {
  const C = coach, ms = C ? performance.now() - C.born : 0; if (!C || !C.wait || mode !== 'play' || ms < HOLDOFF) return; C.read += ms / 1000; buzz(12); if (C.pg + 1 < C.pages.length) return coachPage(C.pg + 1);
  C.wait = 0; C.back = C.eye ? .5 : 0; C.eye = null; aim = null; sim.hold = 1; const L = LESSONS[C.i]; if (L.done || L.count) coachTask(); else { diaryLesson(C); trainDone(); }
}
$('touch').addEventListener('pointerdown', coachGo); addEventListener('keydown', e => { if (KEY[e.code] || e.code === 'Space' || e.code === 'Enter') coachGo(); });
/* the spotlight: glides from one thing to the next and keeps up with it. The camera goes along if the thing is out on the planet */
const spotO = { on: 0, x: 0, y: 0, w: 0, h: 0, r: 0 };
function spotStep(dt) {
  const C = coach, q = C && C.wait && mode === 'play' ? C.pages[C.pg] : null, el = $('cospot'); if (!q) { if (spotO.on) { spotO.on = 0; el.classList.add('hide'); } if (C) C.eye = null; return; }
  if (typeof q.text === 'function' && C.wt < 1) { const t = q.text(C), b = $('cosub'); if (b._t !== t) b.innerHTML = b._t = t; }      // a crew that has just turned up is counted a moment later
  const a = q.at?.(C); let to; C.lift = !!a && !a.nodeType; C.eye = C.lift && !q.stay ? a : null;
  if (!a) to = { x: W / 2, y: H * .4, w: 0, h: 0, r: 0 };
  else if (a.nodeType) { const b = a.getBoundingClientRect(); to = { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width + 18, h: b.height + 18, r: 24 }; }
  else { const up = q.up || 1, p = onScreen(...a, up), e = onScreen(...a, up + val(q.r, C)), z = Math.max(58, Math.min(Math.min(W, H) * (W > H ? .37 : H < 700 ? .3 : .385), Math.hypot(p.x - e.x, p.y - e.y) * 1.25)); to = { x: p.x, y: p.y, w: z * 2, h: z * 2, r: z }; }
  if (!spotO.on) { Object.assign(spotO, to, { on: 1, w: to.w * 2.4 + 120, h: to.h * 2.4 + 120, r: to.r * 2.4 + 60 }); el.classList.remove('hide'); }
  const k = 1 - Math.exp(-dt * 9); for (const n of ['x', 'y', 'w', 'h', 'r']) spotO[n] += (to[n] - spotO[n]) * k; el.classList.toggle('none', !a);
  el.style.cssText = `width:${spotO.w.toFixed(1)}px;height:${spotO.h.toFixed(1)}px;border-radius:${spotO.r.toFixed(1)}px;transform:translate(${(spotO.x - spotO.w / 2).toFixed(1)}px,${(spotO.y - spotO.h / 2).toFixed(1)}px)`;
}
function coachWords() { if (coach.wait) return; const L = LESSONS[coach.i]; say($('cosub'), coach.ok ? L.yay : L.tip?.(coach) || val(L.sub, coach)); if (L.need) { const n = val(L.need, coach), c = coach.ok ? n : Math.max(0, Math.min(n, L.count(coach))); say($('cobar').lastElementChild, `${c}/${n}`); $('cobar').firstElementChild.firstElementChild.style.width = c / n * 100 + '%'; } const h = $('coach').offsetHeight; if (h !== coach.h) document.body.style.setProperty('--coh', (coach.h = h) + 'px'); }
function coachHear(e) { if (!coach.ok) LESSONS[coach.i].on?.(e, coach); }
function coachStep(dt) {
  const C = coach, L = LESSONS[C.i]; if (C.wait) { C.wt += dt; return; } if (C.back > 0) { C.back -= dt; return; } C.t += dt; if (C.i === 0 && aim && C.t > .3) $('coachdrag').classList.add('hide');
  if (C.ok) { if ((C.ok -= dt) <= 0) { C.ok = 0; if (C.i + 1 < LESSONS.length) lesson(C.i + 1); else trainDone(); } return; }
  L.step?.(C, dt); const done = L.done ? L.done(C) : L.count(C) >= val(L.need, C); if (done) { C.ok = 1.9; diaryLesson(C); L.end?.(C); $('coach').classList.remove('bad'); $('coach').classList.add('ok'); if (!L.big) { earn(0); party(...youAt(), 16, 1.3); } buzz([20, 30, 40]); } coachWords();
}
/* the arrow: bouncing over the target while it is on screen, and at the edge of the screen when it isn't */
function guideStep(dt = 0) {
  spotStep(dt); const C = coach, L = C && LESSONS[C.i], q = C && !C.ok && mode === 'play' && (!C.wait || C.pages[C.pg].arrow) && L.at?.(C); if (!q) { if (guideM.count || guideR.count) { guideM.count = guideR.count = 0; guideW.classList.add('hide'); } return; }
  const n = Math.hypot(...q), g = q.map(v => v / n * R), hi = L.icon === 'hall' ? 5.2 : L.icon === 'ship' ? 4.6 : L.icon === 'smash' ? 4 : L.icon === 'mega' ? 4.4 : L.icon === 'people' ? 1.9 : 2.6, k = L.icon === 'people' ? .8 : 1.15, now = performance.now() / 1000, up = hi + Math.abs(Math.sin(now * 4.2)) * .7;      // on its own clock, so it still moves while the world waits
  const c = Math.cos(now * 1.6), z0 = Math.sin(now * 1.6), turn = [Rt.x * c + F.x * z0, Rt.y * c + F.y * z0, Rt.z * c + F.z * z0];
  stand(guideM.instanceMatrix.array, 0, ...g, ...turn, up, k, k); guideM.instanceColor.setXYZ(0, 1, 1, 1); guideM.count = 1; sendUp(guideM);
  const ring = L.icon === 'run' || L.icon === 'mega'; if (ring) { const z = 1 + Math.sin(now * 5) * .08; stand(guideR.instanceMatrix.array, 0, ...g, ...turn, .05, z, 1); guideR.instanceColor.setXYZ(0, 1, 1, 1); } guideR.count = ring ? 1 : 0; sendUp(guideR);
  const p = onScreen(...g, hi); if (p.seen && p.z < 1 && p.x > 10 && p.x < W - 10 && p.y > 150 && p.y < H - 10) guideW.classList.add('hide'); else point(guideW, g);
}
/* all done: a well-earned round of applause, then the real thing */
function trainDone() {
  const first = training === 1; diaryTrain('finished'); store.set('an-tut', '1'); trainOff(1); mode = 'done'; aim = null; keys.clear(); stick = null; $('stick').style.opacity = 0; show('graduate'); $('hud').classList.add('hide'); $('grplay').textContent = first ? 'Play for real' : 'Play';
  sfx('win', { line: 'big' }); clapping(); confetti(150, .3); buzz([40, 40, 40, 40, 160]);
}
const trainGo = () => { const n = store.get('an-tut') === '1' ? 2 : 1; for (const id of ['howto', 'setscreen']) $(id).classList.add('hide'); go(MOON, n); };
$('coskip').onclick = () => armTap($('coskip'), 'Sure?', () => { const first = training === 1; diaryTrain('skipped during'); store.set('an-tut', '1'); trainOff(); hideLogo(1); if (first) go(tourPlan()); else goMenu(); });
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
  pri: [['stars', 'Win 5 stars', 'One each for winning, taking every town hall, swallowing 2 rival crews, finding 3 hidden things, and finding all 5.', 'star'],
    ['finds', 'Find the hidden five', 'Every planet hides 5 things in new places each game. A chime and a star tell you when one is close. Get all 5 stars in one game to master the planet 100%.'],
    ['planet', 'Discover planets', 'Win on your newest planet to unlock the next one. Each has its own streets, rides and surprises.'],
    ['cash', 'Dress up', 'Games, missions and awards all pay Space Cash. Spend it in the Store on hats, coats, masks, ships and trails. Every game also raises your level, which unlocks more to buy.']]
};
function helpTab(t) {
  for (const b of $('hotabs').children) { b.classList.toggle('on', b.dataset.t === t); b.classList.toggle('soft', b.dataset.t !== t); }
  $('holist').innerHTML = HELP[t].map(([pic, name, text, icon], i) => `<li style="--c:${ICONS[icon || pic][0]};--i:${i}"><img src="help/${pic}.webp" width="640" height="360" alt="" draggable="false"><i>${iconOf(icon || pic)}</i><div><b>${name}</b><small>${text}</small></div></li>`).join(''); $('howto').scrollTop = 0;
}
const helpOpen = () => { helpTab('bas'); $('hoagain').classList.toggle('hide', mode === 'rest'); $('howto').classList.remove('hide'); $('howto').scrollTop = 0; };
$('howbtn').onclick = $('mhow').onclick = helpOpen; $('hoclose').onclick = () => $('howto').classList.add('hide'); $('hoagain').onclick = trainGo; for (const b of $('hotabs').children) b.onclick = () => helpTab(b.dataset.t);
