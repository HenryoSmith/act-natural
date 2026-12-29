// daily missions, awards, stats and the online backup
const stats = () => ({ hyp: 0, crews: 0, halls: 0, secs: 0, mega: 0, sweeps: 0, bestHyp: 0, bestCrews: 0, streak: 0, finds: 0, bestFinds: 0, mis: 0, days: 0, day: '', won: [], ...jget('an-stats', {}) });
const num = k => +store.get(k) || 0;

/* three a day, the same three all day. A good player needs three to six games for each */
const MISSIONS = {
  hyp: { text: 'Hypnotise 2,500 humans', need: 2500, pay: 150, add: g => g.hyp },
  wins: { text: 'Win 3 games', need: 3, pay: 200, add: g => +g.win },
  crews: { text: 'Swallow 6 rival crews', need: 6, pay: 150, add: g => g.crews },
  halls: { text: 'Take 10 town halls', need: 10, pay: 150, add: g => g.halls },
  games: { text: 'Play 5 games', need: 5, pay: 100, add: () => 1 },
  mega: { text: 'Go MEGA 4 times', need: 4, pay: 150, add: g => g.mega },
  feast: { text: 'Swallow 3 rival crews in one game', need: 3, pay: 200, add: g => g.crews, best: 1 },
  score: { text: 'Score 1,500 in one game', need: 1500, pay: 150, add: g => g.score, best: 1 }
};
function missions() {
  const day = new Date().toDateString(), m = jget('an-mis', null); if (m && m.day === day) { for (const q of m.list) if (!MISSIONS[q.id]) q.id = 'feast'; return m; }      // a mission saved by an older version
  let seed = [...day].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const ids = Object.keys(MISSIONS), list = []; while (list.length < 3) { seed = (seed * 48271) % 2147483647; list.push({ id: ids.splice(seed % ids.length, 1)[0], have: 0, done: false }); }
  const made = { day, list }; jset('an-mis', made); return made;
}

/* awards pay about a quarter of what the games themselves do, so Space Cash has to be played for or bought. They used to pay as much again, and four good games made 7,000 from awards alone. The first thirteen are done in a week or two. The rest are ladders that take weeks, months and for the last few a year or more */
const bestScore = () => Math.max(0, ...Object.keys(PlanetSim.PLANETS).map(n => Math.max(num('an-best-' + n), bestOf(+n)))), starWins = () => Object.values(threes()).reduce((a, b) => a + b, 0);
const bought = () => own().filter(k => k !== 'none' && k !== 'classic').length, forSale = Object.values(SHOP).reduce((t, list) => t + Object.values(list).filter(q => q.price > 0).length, 0);
const AWARDS = [
  { id: 'first', name: 'First contact', text: 'Win a game', need: 1, pay: 50, have: () => num('an-wins') },
  { id: 'crowd', name: 'Crowd pleaser', text: 'Hypnotise 200 humans in one game', need: 200, pay: 50, have: s => s.bestHyp },
  { id: 'stadium', name: 'Stadium filler', text: 'Hypnotise 500 humans in one game', need: 500, pay: 100, have: s => s.bestHyp },
  { id: 'hungry', name: 'Big appetite', text: 'Swallow 3 rival crews in one game', need: 3, pay: 50, have: s => s.bestCrews },
  { id: 'land', name: 'Landlord', text: 'Take every town hall in one game', need: 1, pay: 50, have: s => s.sweeps },
  { id: 'gotcha', name: 'Gotcha!', text: 'Swallow 10 rival crews altogether', need: 10, pay: 100, have: s => s.crews },
  { id: 'mega', name: 'Going large', text: 'Go MEGA 5 times', need: 5, pay: 50, have: s => s.mega },
  { id: 'streak', name: 'Hot streak', text: 'Win 3 games in a row', need: 3, pay: 100, have: s => s.streak },
  { id: 'regular', name: 'Frequent flyer', text: 'Play 25 games', need: 25, pay: 250, have: () => num('an-games') },
  { id: 'tourist', name: 'Galaxy tourist', text: 'Win on 4 different planets', need: 4, pay: 100, have: s => s.won.length },
  { id: 'perfect', name: 'Perfectionist', text: 'Win with every town hall and 2 crews swallowed', need: 1, pay: 50, have: starWins },
  { id: 'disguise', name: 'Master of disguise', text: 'Buy 10 things in the Locker', need: 10, pay: 200, have: bought },
  { id: 'overlord', name: 'Overlord', text: 'Hypnotise 5,000 humans altogether', need: 5000, pay: 100, have: s => s.hyp },
  /* humans */
  ...[[25000, 'Crowd control', 250], [100000, 'Mind bender', 1000], [250000, 'World domination', 3000], [1000000, 'One in a million', 15000]].map(([n, name, pay], k) => ({ id: 'hyp' + k, name, text: `Hypnotise ${n.toLocaleString('en-GB')} humans altogether`, need: n, pay, have: s => s.hyp })),
  ...[[1000, 'Packed house', 150], [2000, 'Standing room only', 500], [3500, 'Mass hysteria', 2500]].map(([n, name, pay], k) => ({ id: 'house' + k, name, text: `Hypnotise ${n.toLocaleString('en-GB')} humans in one game`, need: n, pay, have: s => s.bestHyp })),
  ...[[1500, 'Showing off', 100], [3000, 'High flyer', 500], [4500, 'Off the scale', 2500]].map(([n, name, pay], k) => ({ id: 'score' + k, name, text: `Score ${n.toLocaleString('en-GB')} in one game`, need: n, pay, have: bestScore })),
  /* rival crews and town halls */
  ...[[100, 'Crew cut', 250], [500, 'Gang buster', 1500], [2000, 'Last crew standing', 7500]].map(([n, name, pay], k) => ({ id: 'crews' + k, name, text: `Swallow ${n.toLocaleString('en-GB')} rival crews altogether`, need: n, pay, have: s => s.crews })),
  ...[[6, 'Greedy guts', 200], [10, 'Bottomless pit', 3000]].map(([n, name, pay], k) => ({ id: 'feast' + k, name, text: `Swallow ${n} rival crews in one game`, need: n, pay, have: s => s.bestCrews })),
  ...[[50, 'Council house', 150], [300, 'Mayor of everywhere', 1000], [1000, 'Property tycoon', 5000]].map(([n, name, pay], k) => ({ id: 'halls' + k, name, text: `Take ${n.toLocaleString('en-GB')} town halls altogether`, need: n, pay, have: s => s.halls })),
  ...[[25, 'Clean sweep', 250], [150, 'Total takeover', 2000]].map(([n, name, pay], k) => ({ id: 'sweep' + k, name, text: `Take every town hall in ${n} games`, need: n, pay, have: s => s.sweeps })),
  ...[[50, 'Heavy footed', 250], [250, 'Demolition crew', 1500], [1000, 'Giant among humans', 7500]].map(([n, name, pay], k) => ({ id: 'giant' + k, name, text: `Go MEGA ${n.toLocaleString('en-GB')} times`, need: n, pay, have: s => s.mega })),
  /* playing and winning */
  ...[[100, 'Season ticket', 750], [500, 'Part of the furniture', 4000], [1000, 'Local celebrity', 10000], [2500, 'Never going home', 25000]].map(([n, name, pay], k) => ({ id: 'games' + k, name, text: `Play ${n.toLocaleString('en-GB')} games`, need: n, pay, have: () => num('an-games') })),
  ...[[50, 'Winner, winner', 500], [250, 'Serial winner', 3000], [1000, 'Galactic legend', 15000]].map(([n, name, pay], k) => ({ id: 'wins' + k, name, text: `Win ${n.toLocaleString('en-GB')} games`, need: n, pay, have: () => num('an-wins') })),
  ...[[5, 'On fire', 200], [10, 'Unstoppable', 1500]].map(([n, name, pay], k) => ({ id: 'run' + k, name, text: `Win ${n} games in a row`, need: n, pay, have: s => s.streak })),
  ...[[7, 'Settling in', 250], [30, 'Neighbourhood regular', 1000], [100, 'Deep cover', 4000], [365, 'A year in disguise', 20000]].map(([n, name, pay], k) => ({ id: 'days' + k, name, text: `Play on ${n} different days`, need: n, pay, have: s => s.days })),
  ...[[15, 'Reporting for duty', 250], [100, 'Secret agent', 1500], [365, 'Mission control', 6000]].map(([n, name, pay], k) => ({ id: 'mis' + k, name, text: `Complete ${n} daily missions`, need: n, pay, have: s => s.mis })),
  /* mastering planets */
  ...[[10, 'Star collector', 150], [50, 'Constellation', 1000], [200, 'Supernova', 5000]].map(([n, name, pay], k) => ({ id: 'stars' + k, name, text: `Win with every town hall and 2 crews swallowed, ${n} times`, need: n, pay, have: starWins })),
  { id: 'five', name: 'Eagle eyes', text: 'Find all 5 hidden things in one game', need: 5, pay: 200, have: s => s.bestFinds },
  ...[[50, 'Finders keepers', 200], [250, 'Treasure hunter', 1000], [1000, 'Nothing stays hidden', 5000]].map(([n, name, pay], k) => ({ id: 'finds' + k, name, text: `Find ${n.toLocaleString('en-GB')} hidden things altogether`, need: n, pay, have: s => s.finds })),
  ...[[1, 'Flawless', 250], [4, 'Home galaxy hero', 1000], [8, 'Planet collector', 3000], [16, 'Master of the galaxy', 10000]].map(([n, name, pay], k) => ({ id: 'full' + k, name, text: `Get all 5 stars on ${n === 1 ? 'a planet' : n + ' planets'}`, need: n, pay, have: () => fullDone().length })),
  /* the Locker, and the last one of all */
  ...[[25, 'Walk-in wardrobe', 1000], [50, 'Costume department', 3000], [forSale, 'Nothing left to buy', 20000]].map(([n, name, pay], k) => ({ id: 'own' + k, name, text: n === forSale ? 'Buy everything in the Locker' : `Buy ${n} things in the Locker`, need: n, pay, have: bought })),
  { id: 'every', name: 'Act Natural!', text: 'Earn every other award', need: 0, pay: 50000, have: () => jget('an-ach', []).filter(k => k !== 'every').length }
];
AWARDS[AWARDS.length - 1].need = AWARDS.length - 1;
/* what you have earned but not looked at yet, as 'mis:halls' or 'ach:regular'. The red dot counts them. The page opens where they are, puts them first and marks them New */
function unseen() {
  let l = jget('an-unseen', null); if (!l) { const n = num('an-new'), got = jget('an-ach', []); l = n ? [...missions().list.filter(q => q.done).map(q => 'mis:' + q.id), ...got.slice(-n).map(id => 'ach:' + id)].slice(-n) : []; jset('an-unseen', l); }      // older versions only kept the number
  const done = missions().list.filter(q => q.done).map(q => 'mis:' + q.id); return l.filter(k => k.startsWith('ach:') || done.includes(k));      // yesterday's missions are gone from the page
}
const unseenAdd = keys => jset('an-unseen', [...new Set([...unseen(), ...keys])]);
/* pay out anything newly earned */
function awardCheck() {
  const got = jget('an-ach', []), s = stats(), fresh = AWARDS.filter(a => !got.includes(a.id) && a.have(s) >= a.need);
  if (fresh.length) { jset('an-ach', [...got, ...fresh.map(a => a.id)]); prog.cash = prog.cash + fresh.reduce((t, a) => t + a.pay, 0); unseenAdd(fresh.map(a => 'ach:' + a.id)); }
  return fresh;
}
/* called once at the end of every game */
function goalsAfter(g) {
  const s = stats(); s.hyp += g.hyp; s.crews += g.crews; s.halls += g.halls; s.mega += g.mega; s.secs += Math.round(g.secs); s.sweeps += +g.sweep; s.bestHyp = Math.max(s.bestHyp, g.hyp); s.bestCrews = Math.max(s.bestCrews, g.crews); s.streak = Math.max(s.streak, g.streak); s.finds += g.finds || 0; s.bestFinds = Math.max(s.bestFinds, g.finds || 0); { const d = new Date().toDateString(); if (s.day !== d) { s.day = d; s.days++; } } if (g.win && !s.won.includes(g.planet)) s.won.push(g.planet); const won = [];
  const m = missions(), done = [];
  for (const q of m.list) { const M = MISSIONS[q.id]; if (!M || q.done) continue; q.have = Math.min(M.need, M.best ? Math.max(q.have, M.add(g)) : q.have + M.add(g)); if (q.have >= M.need) { q.done = true; s.mis++; won.push({ kind: 'mis', name: M.text, pay: M.pay }); prog.cash = prog.cash + M.pay; done.push('mis:' + q.id); } }
  jset('an-mis', m); jset('an-stats', s); unseenAdd(done);
  for (const a of awardCheck()) won.push({ kind: 'ach', name: a.name, text: a.text, pay: a.pay });
  setTimeout(autoBackup, 500); paintGoalDot();
  return { won };
}
const dotText = n => n > 9 ? '9+' : String(n);
function paintGoalDot() {
  const l = unseen(), d = $('goaldot'); d.textContent = dotText(l.length); d.classList.toggle('hide', !l.length);
  for (const [t, k] of [['mis', 'mis:'], ['ach', 'ach:']]) { const n = l.filter(q => q.startsWith(k)).length, b = document.querySelector(`#gltabs [data-t=${t}]`); let i = b.querySelector('i'); if (!n) i?.remove(); else { if (!i) b.append(i = document.createElement('i')); i.textContent = dotText(n); } }
}

/* ---------- the Missions screen ---------- */
let glTab = 'mis', glNew = new Set();      // glNew: marked New until the page is closed
const newTag = k => glNew.has(k) ? ' <i class="glnew">New</i>' : '', newRow = k => glNew.has(k) ? ' fresh' : '';
const bar = (have, need) => `<div class="glbar"><i style="width:${Math.round(100 * Math.min(1, have / need))}%"></i></div>`;
function goalsPaint() {
  for (const b of $('gltabs').children) { const on = b.dataset.t === glTab; b.classList.toggle('on', on); b.classList.toggle('soft', !on); }
  const L = $('gllist'), s = stats(), look = glTab + ':', all = unseen(); for (const k of all) if (k.startsWith(look)) glNew.add(k); if (all.some(k => k.startsWith(look))) { jset('an-unseen', all.filter(k => !k.startsWith(look))); paintGoalDot(); }
  if (glTab === 'mis') {
    L.innerHTML = '<p class="glnote">Three new missions every day</p>' + missions().list.map(q => { const M = MISSIONS[q.id]; return `<div class="glrow${q.done ? ' done' : ''}${newRow('mis:' + q.id)}"><div><b>${M.text}${newTag('mis:' + q.id)}</b>${bar(q.done ? 1 : q.have, q.done ? 1 : M.need)}<small>${q.done ? 'Done!' : `${fmt(q.have)} / ${fmt(M.need)}`}</small></div><em>${q.done ? '✓' : CASH_SVG + M.pay}</em></div>`; }).join('');
  } else if (glTab === 'pla') {
    L.innerHTML = planetList(); for (const b of L.querySelectorAll('.gosee')) b.onclick = () => { $('goalsp').classList.add('hide'); storeOpen('maps'); };
  } else if (glTab === 'ach') {
    const got = jget('an-ach', []);
    L.innerHTML = `<p class="glnote">${got.length} of ${AWARDS.length} earned</p>` + [...AWARDS].map(a => [a, glNew.has('ach:' + a.id) ? 2 : got.includes(a.id) ? -1 : Math.min(1, a.have(s) / a.need)]).sort((a, b) => b[1] - a[1]).map(q => q[0]).map(a => { const done = got.includes(a.id), have = Math.min(a.need, a.have(s)); return `<div class="glrow${done ? ' done' : ''}${newRow('ach:' + a.id)}"><div><b>${a.name}${newTag('ach:' + a.id)}</b><span>${a.text}</span>${done || a.need === 1 ? '' : bar(have, a.need) + `<small>${fmt(have)} / ${fmt(a.need)}</small>`}</div><em>${done ? '✓' : CASH_SVG + fmt(a.pay)}</em></div>`; }).join('');
  } else {
    const games = num('an-games'), wins = num('an-wins'), mins = Math.round(s.secs / 60), stars = Object.values(prog.stars()), all = Object.keys(PlanetSim.PLANETS).length;
    const rows = [['Games played', games], ['Games won', wins], ['Win rate', games ? Math.round(100 * wins / games) + '%' : '—'], ['Best winning streak', s.streak], ['Best score', bestScore()], ['Humans hypnotised', s.hyp], ['Rival crews swallowed', s.crews], ['Town halls taken', s.halls], ['Most crews in one game', s.bestCrews], ['Times gone MEGA', s.mega], ['Hidden things found', s.finds], ['Stars', `${stars.reduce((a, b) => a + b, 0)} of ${all * 5}`], ['Planets 100% mastered', `${fullDone().length} of ${all}`], ['Time played', mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`]];
    L.innerHTML = `<div class="xpc">${lvCard(xpNow())}</div>` + rows.map(([a, v]) => `<div class="glstat"><span>${a}</span><b>${typeof v === 'number' ? fmt(v) : v}</b></div>`).join('');
  }
}
function goalsOpen() { awardCheck(); $('goalsp').classList.remove('hide'); $('goalsp').scrollTop = 0; glNew = new Set(); const l = unseen(); if (l.length) glTab = l.some(k => k.startsWith('mis:')) ? 'mis' : 'ach'; paintGoalDot(); paintCash(); goalsPaint(); }
$('mgoals').onclick = goalsOpen; $('glclose').onclick = () => $('goalsp').classList.add('hide'); for (const b of $('gltabs').children) b.onclick = () => { glTab = b.dataset.t; goalsPaint(); $('goalsp').scrollTop = 0; };

/* ---------- online backup: a long random code is the only key to your save ---------- */
const SAVED = /^(planet-best|planet-held|an-)/, OURS = /^an-(code|packs|paid|bought|live|log|box|boxold)$/, LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const pretty = c => c.replace(/(.{4})(?=.)/g, '$1-');
const newCode = () => [...crypto.getRandomValues(new Uint8Array(16))].map(n => LETTERS[n % 32]).join('');
const saveData = () => { const o = {}; try { for (const k of Object.keys(localStorage)) if (SAVED.test(k) && !OURS.test(k)) o[k] = localStorage.getItem(k); } catch {} return JSON.stringify(o); };
const backup = code => lbCall('save_backup', { p_code: code, p_data: saveData() });
function autoBackup() { const c = store.get('an-code'); if (c) backup(c).catch(() => {}); }
function paintBackup(note) {
  const c = store.get('an-code');
  $('bknote').textContent = note || (c ? 'Saves itself after every game. Keep this code somewhere safe:' : 'Get a code that brings your progress back on any phone');
  $('bkcode').textContent = c ? pretty(c) : ''; $('bkcode').classList.toggle('hide', !c); $('bkmake').textContent = c ? 'Copy my code' : 'Back up my progress';
}
$('bkmake').onclick = () => {
  let c = store.get('an-code');
  if (c) { const say = () => paintBackup('Code copied'), sel = () => { getSelection().selectAllChildren($('bkcode')); paintBackup('Press and hold the code to copy it'); }; navigator.clipboard ? navigator.clipboard.writeText(pretty(c)).then(say, sel) : sel(); return; }
  c = newCode(); paintBackup('Saving…'); backup(c).then(() => { store.set('an-code', c); paintBackup(); }, () => paintBackup("Couldn't reach the server. Check your connection"));
};
$('bkload').onclick = () => {
  const code = $('bkin').value.toUpperCase().replace(/[^A-Z0-9]/g, ''), msg = t => $('bkmsg').textContent = t;
  if (code.length !== 16) return msg('A code has 16 letters and numbers');
  armTap($('bkload'), 'Sure?', () => { msg('Looking…'); lbCall('load_backup', { p_code: code }).then(data => {
    if (!data) return msg('No save found for that code');
    const o = JSON.parse(data); for (const k of Object.keys(localStorage)) if (SAVED.test(k) && !OURS.test(k)) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(o)) if (SAVED.test(k) && !OURS.test(k) && typeof v === 'string') store.set(k, v);      // paid packs belong to the store account, not the backup code
    store.set('an-code', code); msg('Restored! Restarting…'); setTimeout(() => location.reload(), 900);
  }).catch(() => msg("Couldn't restore. Check your connection")); });
};
$('mset').addEventListener('click', () => { $('bkmsg').textContent = ''; paintBackup(); });
threes(); awardCheck(); paintGoalDot(); paintBackup();      // awards added in an update are paid the moment it opens, for anything already done
