// notes on how someone plays. Only in the test version, and only kept on their own phone: nothing is sent anywhere until they tap "Copy gameplay info" in Testing tools and paste it to you
const DIARYMAX = { games: 40, trail: 90, trains: 6, opens: 15 }, diaryNew = () => ({ from: BUILD, born: Date.now(), secs: 0, opens: [], trail: [], taps: {}, trains: [], games: [], now: null, class: null });
let diary = TEST_BUILD ? { ...diaryNew(), ...jget('an-log', {}) } : null;
const TAPS = { mplay: 'Play', mhow: 'How to play', howbtn: 'How to play', mgoals: 'Missions', mstore: 'Store', 'shb-lock': 'Store: Locker', 'shb-maps': 'Store: Maps', 'shb-cash': 'Store: Space Cash', mset: 'Settings', psettings: 'Settings', mlevel: 'Level', endstore: 'Store after a game', mcash: 'Space Cash', cashadd: 'Space Cash', mboard: 'Top 10', mlead: 'Top 10', next: 'Next game', again: 'Try again', endmenu: 'Menu after a game', share: 'Share', dblyes: 'Ad for more cash', dblno: 'No to the cash ad', offyes: 'Ad for 2 minutes', offno: 'No to 2 minutes', pause: 'Pause', resume: 'Carry on', restart: 'Restart', pmenu: 'Quit', hoagain: 'Training again', grplay: 'Play after training', grmenu: 'Menu after training', coskip: 'Skip training', stnext: 'Setup next', stback: 'Setup back', sound: 'Sound', musicq: 'Music', 't-sound': 'Sound', 't-music': 'Music', tlog: '' };
const diarySave = () => diary && jset('an-log', diary);
/* what they did, in order, for about the first half hour. Times are minutes of use, so time away from the game isn't counted */
function diaryNote(text) { if (!diary) return; diary.trail.push([Math.round(diary.secs), text]); if (diary.trail.length > DIARYMAX.trail) diary.trail.shift(); }      // the newest are the ones worth having
function diaryOpen() {
  if (!diary) return; const g = diary.now, c = diary.class; if (g) { diary.now = null; diaryKeep({ ...g, end: 'closed the app' }); } if (c) { diary.class = null; diaryRun({ ...c, end: `closed the app during "${LESSONS[c.done.length]?.title || 'the end'}"` }); }
  diary.opens.push([Date.now(), 0]); if (diary.opens.length > DIARYMAX.opens) diary.opens.splice(1, 1); diaryNote('opened the game'); diarySave();
  setInterval(() => { if (document.hidden || !diary) return; diary.secs++; diary.opens[diary.opens.length - 1][1]++; if (diary.secs % 10 === 0) diarySave(); }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) diarySave(); });
  addEventListener('click', e => { const b = e.target.closest?.('button[id]'), n = b && (TAPS[b.id] ?? ''); if (!n) return; diary.taps[n] = (diary.taps[n] || 0) + 1; diaryNote(n); }, true);
}
function diaryClear() { if (!diary) return; diary = { ...diaryNew(), opens: [[Date.now(), 0]] }; diarySave(); }

/* the training level: how long each lesson was read for, and how long it took to do */
function diaryRun(c) { diary.trains.push(c); if (diary.trains.length > DIARYMAX.trains) diary.trains.splice(1, 1); }
function diaryTrain(end) {
  if (!diary) return; if (!end) { diary.class = { at: Date.now(), first: training === 1, done: [] }; return diarySave(); } const c = diary.class; if (!c) return; diary.class = null;
  c.end = end === 'finished' ? end : `${end} "${LESSONS[coach.i].title}"`; diaryRun(c); diaryNote('training ' + c.end); diarySave();
}
function diaryLesson(C) { if (diary?.class) { diary.class.done.push([+C.read.toFixed(1), +C.t.toFixed(1)]); diaryNote(`did lesson ${C.i + 1}`); diarySave(); } }

/* the fun of a game, which winning says nothing about: was it a race, did you come from behind, could you catch who you went after, did anyone nearly get you.
   lead: times you took it, front: seconds in it, sec: seconds counted, gap: the most you were ever behind and still got past, fall: how far behind you are now.
   chase: [caught, got away, somebody else got it], took: seconds each catch took. hunt: [got away, caught you]. under: how many crews were smaller than you, every 30 s. quick: the fastest anyone has moved near you next to your own speed */
const funNew = () => ({ lead: 0, lost: 0, front: 0, sec: 0, gap: 0, fall: 0, chase: [0, 0, 0], took: [], hunt: [0, 0], under: [], quick: 0, at: 0, up: null, who: 0, from: 0, aimT: 0, offT: 0, bit: 0, by: 0 });
const funRivals = () => sim.swarms.filter((w, s) => s > 1 && s < CHIEF && w?.alive);
function funChase(f, k) { f.chase[k]++; if (!k) f.took.push(Math.round(sim.t - f.from)); f.who = 0; f.aimT = f.offT = f.bit = 0; }
function funHear(f, e) {
  if (!f) return; const k = e.type;
  if (k === 'drain' && e.by === 1) { if (f.who !== e.who) { f.who = e.who; f.from = f.from && f.aimT ? f.from : sim.t; } f.bit = sim.t; }
  if (k === 'wipe' && e.who === f.who && f.who) funChase(f, e.by === 1 ? 0 : 2);
  if (k === 'spot') { if (f.by && f.by !== e.who) f.hunt[0]++; f.by = e.who; } if (k === 'giveup' && f.by) { f.hunt[0]++; f.by = 0; } if (k === 'wipe' && e.who === 1) { f.hunt[1]++; f.by = 0; }
}
function funStep(f) {
  if (!f || !sim.arrived || sim.t - f.at < .25) return; const dt = Math.min(1, sim.t - f.at); f.at = sim.t; const me = sim.swarms[1], R0 = funRivals(), top = Math.max(0, ...R0.map(w => w.count)), now = me.count > top; if (!me.alive) return;
  f.sec += dt; if (now) f.front += dt; if (f.up !== null && now !== f.up) { if (now) { f.lead++; f.gap = Math.max(f.gap, f.fall); } else f.lost++; f.fall = 0; } f.up = now; if (!now) f.fall = Math.max(f.fall, top - me.count);
  if (sim.t >= (f.under.length + 1) * 30) f.under.push(R0.filter(w => w.count < me.count).length);
  const away = w => Math.hypot(...[0, 1, 2].map(k => w.c[k] - me.c[k])), facing = w => [0, 1, 2].reduce((a, k) => a + (w.c[k] - me.c[k]) * me.h[k], 0) / Math.max(.1, away(w)) > .75;
  const T = sim.TUNE, mine = (T.speed - T.sizeSlow * Math.min(1, me.count / 400)) * T.slow * (1 + T.boost * (me.spd || 0)) * T.gait * (sim.rush ? T.rush.speed : 1);
  for (const w of R0) if (away(w) < 25 && !(w.rush > 0) && !w.onBelt) f.quick = Math.max(f.quick, w.speed / mine);
  if (!f.who) { const w = R0.find(w => w.count < me.count && away(w) < 22 && facing(w)); if (!w) { f.aimT = f.from = 0; return; } if (f.last !== w.id) { f.last = w.id; f.aimT = 0; f.from = sim.t; } f.aimT += dt; if (f.aimT > 1.5) { f.who = w.id; f.offT = 0; } return; }
  const w = sim.swarms[f.who]; if (!w?.alive) return; f.offT = facing(w) && away(w) < 28 || sim.t - f.bit < 2 ? 0 : f.offT + dt; if (f.offT > 4) funChase(f, 1);      // you turned to something else, or lost it
}
function funDone(f) { if (!f) return; return { lead: f.lead, lost: f.lost, front: Math.round(f.front / Math.max(1, f.sec) * 100), gap: f.gap, chase: f.chase, took: f.took, hunt: f.hunt, under: f.under, quick: +f.quick.toFixed(2) }; }
const funText = f => f ? `\n   fun: took the lead ${f.lead}x, lost it ${f.lost}x, in front ${f.front}% of the time, came back from ${f.gap} behind; chased ${f.chase[0] + f.chase[1] + f.chase[2]}: caught ${f.chase[0]}${f.took.length ? ` (in ${f.took.join(', ')}s)` : ''}, got away ${f.chase[1]}, someone else got it ${f.chase[2]}; hunted ${f.hunt[0] + f.hunt[1]}, escaped ${f.hunt[0]}; crews smaller than you every 30s: ${f.under.join(' ')}; quickest rival nearby ${f.quick}x your speed` : '';

/* a game */
let dTick = 0;
function diaryGame() {
  if (!diary) return; diary.now = { at: Date.now(), p: planet, lv: +sim.level.toFixed(1), auto: count2.auto ? 1 : 0, first: -1, still: 0, full: 0, fed: 0, lost: 0, mega: 0, line: [], fr: 0, rt: 0, slow: 0, t: 0, fun: funNew() }; dTick = performance.now(); diaryNote(`started on ${PNAME(planet)}${count2.auto ? ' (by itself)' : ''}`); diarySave();
}
function diaryHear(e) {
  const g = diary?.now, k = e.type; if (!g) return; funHear(g.fun, e);
  if (k === 'gulp') { if (e.who === 1) g.fed++; } else if (k === 'noroom') { if (e.most) g.cap = (g.cap || 0) + 1; else g.full++; } else if ((k === 'loose' || k === 'catch') && e.from === 1) g.lost++; else if (k === 'mega' && (e.who ?? 1) === 1) g.mega++;
}
function diaryStep() {
  const g = diary?.now; if (!g || sim.over) return; const q = performance.now(), ms = q - dTick; dTick = q; g.t = +sim.t.toFixed(1); if (ms > 0 && ms < 1000) { g.fr++; g.rt += ms; if (ms > 40) g.slow++; if (!aim) g.still += ms / 1000; } if (aim && g.first < 0) g.first = g.t; g.me = sim.swarms[1].count; g.hyp = RS.caught; g.stolen = RS.stolen; g.crews = RS.crews;
  funStep(g.fun);
  if (sim.t >= (g.line.length + 1) * 30) g.line.push([sim.swarms[1].count, Math.max(0, ...sim.swarms.filter((w, s) => s > 1 && s < CHIEF && w.alive).map(w => w.count))]);
}
function diaryKeep(g) {
  const fps = g.rt ? Math.round(g.fr / g.rt * 1000) : 0, out = { ...g, fps, slow: g.fr ? Math.round(g.slow / g.fr * 100) : 0, still: Math.round(g.still), fun: funDone(g.fun) }; delete out.fr; delete out.rt; diary.games.push(out); if (diary.games.length > DIARYMAX.games) diary.games.splice(8, 1);      // the first eight always stay, as they say the most about a new player
}
function diaryEnd(r) { const g = diary?.now; if (!g) return; diary.now = null; diaryKeep({ ...g, ...r, hyp: RS.caught, stolen: RS.stolen, crews: RS.crews }); diaryNote(`${r.win ? 'won' : 'lost'} on ${PNAME(g.p)}`); diarySave(); }
function diaryQuit(end) { const g = diary?.now; if (!g) return; diary.now = null; diaryKeep({ ...g, end, me: sim.swarms[1].count, hyp: RS.caught, stolen: RS.stolen, crews: RS.crews }); diaryNote(`${end} ${clock(g.t)} into ${PNAME(g.p)}`); diarySave(); }

/* the text to send */
function diaryText() {
  const d = diary, day = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), s = stats(), n = num('an-games'), ord = v => v + ({ 1: 'st', 2: 'nd', 3: 'rd' }[v] || 'th'), app = realStore() || /appassets|^game:/.test(location.href) ? 'app' : navigator.standalone || matchMedia('(display-mode: standalone)').matches ? 'home screen' : 'browser';
  const game = (g, i) => `${i + 1}. ${day(g.at)}, ${PNAME(g.p)}, rivals ${g.lv}${g.auto ? ', started by itself' : ''}: ` + (g.end ? `${g.end.toUpperCase()} at ${clock(g.t)}${g.me == null ? '' : `, crowd ${g.me}`}` : `${g.win ? 'WON' : 'LOST'}${g.place ? ' ' + ord(g.place) : ''}, ${g.me} v ${g.top}, ${clock(g.t)}${g.how ? ', ' + g.how : ''}, halls ${g.halls}, found ${g.finds}/5, score ${g.score}, cash ${g.cash}`)
    + `\n   people ${g.hyp ?? '?'}, stolen ${g.stolen ?? '?'}, crews ${g.crews ?? '?'}, dropped off ${g.fed}, lost ${g.lost}, too full ${g.full}x, ship limit ${g.cap || 0}x, mega ${g.mega}, first moved ${g.first < 0 ? 'never' : g.first.toFixed(0) + 's'}, still ${g.still}s, ${g.fps} fps (${g.slow}% slow)` + (g.line.length ? `\n   every 30s, them/best rival: ${g.line.map(q => q.join('/')).join(' ')}` : '') + (g.end || !g.fun ? funText(g.fun) : funText(g.fun) + `; finish ${Math.abs(g.me - g.top) <= Math.max(g.me, g.top) * .15 ? 'close' : 'not close'} (${g.me - g.top > 0 ? '+' : ''}${g.me - g.top})`);
  return [`Act Natural! gameplay info, ${BUILD}, ${day(Date.now())} (${app})`, `Notes since ${day(d.born)} (${d.from}). Played for ${Math.round(d.secs / 60)} min over ${d.opens.length} visits: ${d.opens.map(o => `${day(o[0])} for ${Math.round(o[1] / 60)} min`).join('; ')}`,
    `All time: ${n} games, ${num('an-wins')} wins, best run ${num('an-runbest')}, level ${lvNow()} (${xpNow()} points), crews ${s.crews}, halls ${s.halls}, best crowd ${num('an-peak')}, missions ${s.mis}, awards ${jget('an-ach', []).length}, planets ${prog.n}, cash ${prog.cash}, items bought ${bought()}, next rivals ${rivalLevel().toFixed(1)}`,
    `Settings: circle ${SET.stick}, camera ${SET.cam}, graphics ${SET.gfx}, sound ${mute ? 'off' : 'on'}, music ${musicOff ? 'off' : 'on'}. Screen ${innerWidth}x${innerHeight}`, `Device: ${navigator.userAgent}`,
    `Buttons: ${Object.entries(d.taps).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}`, '',
    'TRAINING (seconds reading / doing each lesson)', ...(d.trains.length ? d.trains.map(c => `${day(c.at)}, ${c.first ? 'first time' : 'again'}, ${c.end}: ${c.done.map((q, i) => `${LESSONS[i].icon} ${q[0]}/${q[1]}`).join(', ') || 'no lessons done'}`) : ['not played']), '',
    'GAMES', ...(d.games.length ? d.games.map(game) : ['none yet']), '', 'WHAT THEY DID, IN ORDER (minutes of use)', d.trail.map(q => `${clock(q[0])} ${q[1]}`).join(' > '), '',
    errLog.length ? 'ERRORS THIS TIME: ' + errLog.map(e => `${e.kind}: ${e.msg} x${e.n}`).join(' | ') : 'No errors this time'].join('\n');
}
if (diary) { diaryOpen(); $('tlog').onclick = () => copyOut(diaryText(), $('tlog'), $('logbox')); $('mset').addEventListener('click', () => { $('tlog').textContent = 'Copy gameplay info'; $('logbox').classList.add('hide'); $('tlognote').textContent = `${diary.games.length} game${diary.games.length === 1 ? '' : 's'} noted on this phone. Nothing is sent by itself`; }); }
