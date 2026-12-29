// adverts. A player only ever sees one by pressing a button that says so, and always gets something for it
const ADS = { ready: false, then: null }, MORETIME = 120;      // seconds of extra time
const adReady = () => ADS.ready && !ADS.then && canShop();
function adEvent(e) {
  if (e.type === 'adReady') { ADS.ready = e.ready; if (!e.ready && !ADS.then && dblOpen() && !$('dblyes').classList.contains('hide')) dblClose(); }
  else if (e.type === 'adDone') { const then = ADS.then; ADS.then = null; adOn = false; crumb('ad over, ' + (e.got ? 'finished' : 'not finished')); wakeSound(); if (then) then(e.got); }
  else if (e.type === 'adPrivacy') $('adrow').classList.remove('hide');      // in some countries players can change their mind about personalised adverts
}
function watchAd(then) { if (!adReady()) return; crumb('watching an ad'); ADS.ready = false; ADS.then = then; adOn = true; restSound(); if (!appAsk('ad')) adEvent({ type: 'adDone', got: false }); }
$('adset').onclick = () => appAsk('adPrivacy');

/* double the cash from the game itself: a pop-up once the results have finished. Missions and awards are not doubled. shown: the total on the screen. after: runs when the pop-up has gone, or straight away if there is no ad to offer. The count to the next game carries on behind it */
let dblThen = null;
const dblOpen = () => !$('dbl').classList.contains('hide');
function dblClose(go = true) { if (dblOpen()) crumb('cash pop-up closed'); const then = dblThen; dblThen = null; $('dbl').classList.add('hide'); if (go && then) then(); }
function offerDouble(cash, shown, after) {
  const el = $('dbl'), round = sim, note = el.querySelector('p'); if (!adReady() || !cash) return after(); crumb('cash pop-up'); dblThen = after;
  el.querySelector('.badge').innerHTML = CASH_SVG; el.querySelector('em').textContent = '+' + fmt(cash); note.textContent = ''; $('dblyes').classList.remove('hide'); $('dblno').textContent = 'No thanks'; el.classList.remove('hide'); sfx('whoosh', { line: 'big', v: -3 });
  $('dblyes').onclick = () => watchAd(got => {
    if (!got) { $('dblyes').classList.add('hide'); note.textContent = "The ad didn't finish, so your cash stays as it was"; $('dblno').textContent = 'OK'; return; }
    prog.cash = prog.cash + cash; autoBackup(); if (sim !== round || mode !== 'end') return dblClose(false); dblClose();
    countUp($('cashgot'), shown + cash, 700, () => sfx('coin', { gap: .06, v: -2 }), '+', shown); $('cashwhy').textContent = [$('cashwhy').textContent, `Ad +${fmt(cash)}`].filter(Boolean).join(' · '); tune('bell', [784, 988, 1175, 1568], .08, 0); confetti(80, .3); buzz([30, 30, 80]);
  });
}
$('dblno').onclick = () => dblClose();

/* two more minutes, offered once when the clock runs out. The leaderboard keeps the score from the normal four minutes, so nobody can watch their way up it */
function offerTime() {
  const me = sim.swarms[1]; if (mode !== 'play' || coach || !me.alive || !adReady()) return false;
  mode = 'offer'; aim = null; keys.clear(); stick = null; $('stick').style.opacity = 0; $('offnote').textContent = ''; $('offyes').classList.remove('hide'); show('offer'); sfx('whoosh', { line: 'big', v: -3 }); return true;
}
const backToIt = () => { mode = 'play'; last = 0; show(''); };
$('offyes').onclick = () => { const round = sim; watchAd(got => {
  if (sim !== round || mode !== 'offer') return;
  if (!got) { $('offyes').classList.add('hide'); $('offnote').textContent = "The ad didn't finish, so there's no extra time"; return; }
  const top = Math.max(0, ...sim.swarms.filter((w, q) => q > 1 && q < CHIEF && w.alive).map(w => w.count)); RS.par = RS.caught + RS.stolen + RS.crews * 25 + sim.fell * 50 + (sim.swarms[1].count >= top ? 200 : 0);
  sim.more(MORETIME); backToIt(); feed('2 more minutes!', 2400); tune('bell', [784, 988, 1175, 1568], .08, 0); buzz([30, 30, 60]);
}); };
$('offno').onclick = () => { if (mode !== 'offer') return; ADS.then = null; adOn = false; wakeSound(); sim.enough(); backToIt(); };
if (canShop()) appAsk('load');
