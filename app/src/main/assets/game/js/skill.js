// how good the other crews are in the next game. It follows how each player is doing, aims for about six wins in ten, and is never shown
/* the level goes from -3 to 10 (see rivals() in sim.js; it stopped at 6 until someone won every game there) and is only ever read when a round is set up, so nothing shifts while you are playing. n: games counted. bad: losses in a row. run: wins in a row */
const within = (v, a, b) => Math.max(a, Math.min(b, v)), TOPLVL = 10;
function skillNow() {
  const s = jget('an-lvl', null) || { l: num('an-games') ? 0 : -2, n: 0, bad: 0, v: 3 };      // a brand new player starts gently
  if (!s.v) {      // saved before v103, when it climbed too slowly: someone who has kept winning is moved up to where their record says they belong, once
    const games = num('an-games'), over = games > 9 ? num('an-wins') / games - .6 : 0; s.v = 2; if (over > 0) { s.l = +within(s.l + Math.min(2, over * 8), -3, TOPLVL).toFixed(3); s.n = Math.min(s.n, 2); } jset('an-lvl', s);
  }
  if (s.v === 2) { s.v = 3; if (s.l >= 5.5) s.l = 7.5; jset('an-lvl', s); }      // the scale used to stop at 6. Anyone up against that stop goes on from about where it really left them, once
  return s;
}
/* two losses in a row and the next game is easier still, until you win one */
function rivalLevel() { const s = skillNow(); return within(s.l - (s.bad > 1 ? Math.min(1.5, .5 * s.bad) : 0), -3, TOPLVL); }
/* after a game: a close one hardly moves it, a runaway one moves it more. The first few games count for more, so it finds its feet quickly, and so does each win from the third in a row, so nobody good can run away with it */
function skillAfter(win, me, top) {
  const s = skillNow(); if (!win && num('an-games') < 2 && !store.get('an-lvl')) s.l = -2;      // losing your very first game must not bring better rivals
  const x = Math.min(1, Math.abs(Math.log(Math.max(1, me) / Math.max(1, top)))), step = win ? .08 + .24 * x : -(.16 + .30 * x);      // these four numbers settle at just under six wins in ten, whoever is playing
  const leap = win && num('an-wins') <= 3 && me >= top * 1.5 ? .7 : 0;      // someone who runs away with their first few games is moved up quicker, so they meet a fair fight by about game four instead of game seven
  const run = win ? (s.run || 0) + 1 : 0, hot = s.l > 0 ? Math.min(2.5, 1 + .5 * Math.max(0, run - 2)) : 1;
  jset('an-lvl', { ...s, l: +within(s.l + leap + step * hot * (1 + 1.5 * Math.exp(-s.n / 3)), -3, TOPLVL).toFixed(3), n: s.n + 1, bad: win ? 0 : s.bad + 1, run });
}
/* walking out of a game counts a little, so it can't be used to dodge */
function skillQuit() { const s = skillNow(); jset('an-lvl', { ...s, l: +within(s.l - .1, -3, TOPLVL).toFixed(3), run: 0 }); }
/* tougher crews are worth more Space Cash: up to 90% more against the best */
const toughPay = level => Math.round(Math.max(0, Math.min(6, level || 0)) * 3) * 5;      // no more past 6: those levels are for the challenge, not for cash
