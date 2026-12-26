// daily missions, awards, stats and the online backup
const stats = () => ({ hyp: 0, crews: 0, halls: 0, secs: 0, mega: 0, sweeps: 0, bestHyp: 0, bestCrews: 0, streak: 0, won: [], ...jget('an-stats', {}) });
const num = k => +store.get(k) || 0;

/* three a day, the same three all day */
const MISSIONS = {
  hyp: { text: 'Hypnotise 300 humans', need: 300, pay: 150, add: g => g.hyp },
  wins: { text: 'Win 2 games', need: 2, pay: 200, add: g => +g.win },
  crews: { text: 'Swallow 3 rival crews', need: 3, pay: 150, add: g => g.crews },
  halls: { text: 'Take 4 town halls', need: 4, pay: 150, add: g => g.halls },
  games: { text: 'Play 3 games', need: 3, pay: 100, add: () => 1 },
  mega: { text: 'Go MEGA twice', need: 2, pay: 150, add: g => g.mega },
  feast: { text: 'Swallow 2 rival crews in one game', need: 2, pay: 200, add: g => g.crews, best: 1 },
  score: { text: 'Score 700 in one game', need: 700, pay: 150, add: g => g.score, best: 1 }
};
function missions() {
  const day = new Date().toDateString(), m = jget('an-mis', null); if (m && m.day === day) { for (const q of m.list) if (!MISSIONS[q.id]) q.id = 'feast'; return m; }      // a mission saved by an older version
  let seed = [...day].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const ids = Object.keys(MISSIONS), list = []; while (list.length < 3) { seed = (seed * 48271) % 2147483647; list.push({ id: ids.splice(seed % ids.length, 1)[0], have: 0, done: false }); }
  const made = { day, list }; jset('an-mis', made); return made;
}

const AWARDS = [
  { id: 'first', name: 'First contact', text: 'Win a game', need: 1, pay: 100, have: () => num('an-wins') },
  { id: 'crowd', name: 'Crowd pleaser', text: 'Hypnotise 200 humans in one game', need: 200, pay: 200, have: s => s.bestHyp },
  { id: 'stadium', name: 'Stadium filler', text: 'Hypnotise 500 humans in one game', need: 500, pay: 500, have: s => s.bestHyp },
  { id: 'hungry', name: 'Big appetite', text: 'Swallow 3 rival crews in one game', need: 3, pay: 300, have: s => s.bestCrews },
  { id: 'land', name: 'Landlord', text: 'Take every town hall in one game', need: 1, pay: 200, have: s => s.sweeps },
  { id: 'gotcha', name: 'Gotcha!', text: 'Swallow 10 rival crews altogether', need: 10, pay: 300, have: s => s.crews },
  { id: 'mega', name: 'Going large', text: 'Go MEGA 5 times', need: 5, pay: 200, have: s => s.mega },
  { id: 'streak', name: 'Hot streak', text: 'Win 3 games in a row', need: 3, pay: 400, have: s => s.streak },
  { id: 'regular', name: 'Frequent flyer', text: 'Play 25 games', need: 25, pay: 400, have: () => num('an-games') },
  { id: 'tourist', name: 'Galaxy tourist', text: 'Win on 4 different planets', need: 4, pay: 400, have: s => s.won.length },
  { id: 'perfect', name: 'Perfectionist', text: 'Get all 3 stars on a planet', need: 1, pay: 300, have: () => Object.values(prog.stars()).filter(n => n >= 3).length },
  { id: 'disguise', name: 'Master of disguise', text: 'Buy 10 things in the Locker', need: 10, pay: 300, have: () => own().filter(k => k !== 'none' && k !== 'classic').length },
  { id: 'overlord', name: 'Overlord', text: 'Hypnotise 5,000 humans altogether', need: 5000, pay: 1000, have: s => s.hyp }
];
/* pay out anything newly earned */
function awardCheck() {
  const got = jget('an-ach', []), s = stats(), fresh = AWARDS.filter(a => !got.includes(a.id) && a.have(s) >= a.need);
  if (fresh.length) { jset('an-ach', [...got, ...fresh.map(a => a.id)]); prog.cash = prog.cash + fresh.reduce((t, a) => t + a.pay, 0); store.set('an-new', String(num('an-new') + fresh.length)); }
  return fresh;
}
/* called once at the end of every game */
function goalsAfter(g) {
  const s = stats(); s.hyp += g.hyp; s.crews += g.crews; s.halls += g.halls; s.mega += g.mega; s.secs += Math.round(g.secs); s.sweeps += +g.sweep; s.bestHyp = Math.max(s.bestHyp, g.hyp); s.bestCrews = Math.max(s.bestCrews, g.crews); s.streak = Math.max(s.streak, g.streak); if (g.win && !s.won.includes(g.planet)) s.won.push(g.planet); jset('an-stats', s);
  const won = [];
  const m = missions();
  for (const q of m.list) { const M = MISSIONS[q.id]; if (!M || q.done) continue; q.have = Math.min(M.need, M.best ? Math.max(q.have, M.add(g)) : q.have + M.add(g)); if (q.have >= M.need) { q.done = true; won.push({ kind: 'mis', name: M.text, pay: M.pay }); prog.cash = prog.cash + M.pay; store.set('an-new', String(num('an-new') + 1)); } }
  jset('an-mis', m);
  for (const a of awardCheck()) won.push({ kind: 'ach', name: a.name, text: a.text, pay: a.pay });
  setTimeout(autoBackup, 500); paintGoalDot();
  return { won };
}
function paintGoalDot() { const n = num('an-new'), d = $('goaldot'); d.textContent = n > 9 ? '9+' : String(n); d.classList.toggle('hide', !n); }

/* ---------- the Goals screen ---------- */
let glTab = 'mis';
const bar = (have, need) => `<div class="glbar"><i style="width:${Math.round(100 * Math.min(1, have / need))}%"></i></div>`;
function goalsPaint() {
  for (const b of $('gltabs').children) { const on = b.dataset.t === glTab; b.classList.toggle('on', on); b.classList.toggle('soft', !on); }
  const L = $('gllist'), s = stats();
  if (glTab === 'mis') {
    L.innerHTML = '<p class="glnote">Three new missions every day</p>' + missions().list.map(q => { const M = MISSIONS[q.id]; return `<div class="glrow${q.done ? ' done' : ''}"><div><b>${M.text}</b>${bar(q.have, M.need)}<small>${q.done ? 'Done!' : `${fmt(q.have)} / ${fmt(M.need)}`}</small></div><em>${q.done ? '✓' : CASH_SVG + M.pay}</em></div>`; }).join('');
  } else if (glTab === 'ach') {
    const got = jget('an-ach', []);
    L.innerHTML = `<p class="glnote">${got.length} of ${AWARDS.length} earned</p>` + [...AWARDS].sort((a, b) => got.includes(b.id) - got.includes(a.id)).map(a => { const done = got.includes(a.id), have = Math.min(a.need, a.have(s)); return `<div class="glrow${done ? ' done' : ''}"><div><b>${a.name}</b><span>${a.text}</span>${done || a.need === 1 ? '' : bar(have, a.need) + `<small>${fmt(have)} / ${fmt(a.need)}</small>`}</div><em>${done ? '✓' : CASH_SVG + fmt(a.pay)}</em></div>`; }).join('');
  } else {
    const games = num('an-games'), wins = num('an-wins'), mins = Math.round(s.secs / 60), stars = Object.values(prog.stars());
    const rows = [['Games played', games], ['Games won', wins], ['Win rate', games ? Math.round(100 * wins / games) + '%' : '—'], ['Best winning streak', s.streak], ['Best score', Math.max(0, ...Object.keys(PlanetSim.PLANETS).map(n => Math.max(num('an-best-' + n), bestOf(+n))))], ['Humans hypnotised', s.hyp], ['Rival crews swallowed', s.crews], ['Town halls taken', s.halls], ['Most crews in one game', s.bestCrews], ['Times gone MEGA', s.mega], ['Planets mastered', `${stars.filter(n => n >= 3).length} of ${Object.keys(PlanetSim.PLANETS).length}`], ['Time played', mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h ${mins % 60} min`]];
    L.innerHTML = rows.map(([a, v]) => `<div class="glstat"><span>${a}</span><b>${typeof v === 'number' ? fmt(v) : v}</b></div>`).join('');
  }
}
function goalsOpen() { awardCheck(); $('goalsp').classList.remove('hide'); $('goalsp').scrollTop = 0; store.set('an-new', '0'); paintGoalDot(); paintCash(); goalsPaint(); }
$('mgoals').onclick = goalsOpen; $('glclose').onclick = () => $('goalsp').classList.add('hide'); for (const b of $('gltabs').children) b.onclick = () => { glTab = b.dataset.t; goalsPaint(); };

/* ---------- online backup: a long random code is the only key to your save ---------- */
const SAVED = /^(planet-best|planet-held|an-)/, OURS = /^an-(code|packs|paid|bought|live)$/, LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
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
paintGoalDot(); paintBackup();
