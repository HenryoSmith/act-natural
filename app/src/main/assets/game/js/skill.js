// how good the other crews are in the next game. It follows how each player is doing, aims for about six wins in ten, and is never shown
/* the level goes from -3 to 4 (see rivals() in sim.js) and is only ever read when a round is set up, so nothing shifts while you are playing. n: games counted. bad: losses in a row */
const skillNow = () => jget('an-lvl', null) || { l: num('an-games') ? 0 : -2, n: 0, bad: 0 };      // a brand new player starts gently
const within = (v, a, b) => Math.max(a, Math.min(b, v));
/* two losses in a row and the next game is easier still, until you win one */
function rivalLevel() { const s = skillNow(); return within(s.l - (s.bad > 1 ? Math.min(1.5, .5 * s.bad) : 0), -3, 4); }
/* after a game: a close one hardly moves it, a runaway one moves it more. The first few games count for more, so it finds its feet quickly */
function skillAfter(win, me, top) {
  const s = skillNow(), x = Math.min(1, Math.abs(Math.log(Math.max(1, me) / Math.max(1, top)))), step = win ? .08 + .24 * x : -(.16 + .30 * x);      // these four numbers settle at six wins in ten, whoever is playing
  jset('an-lvl', { l: +within(s.l + step * (1 + 1.5 * Math.exp(-s.n / 3)), -3, 4).toFixed(3), n: s.n + 1, bad: win ? 0 : s.bad + 1 });
}
/* walking out of a game counts a little, so it can't be used to dodge */
function skillQuit() { const s = skillNow(); jset('an-lvl', { ...s, l: +within(s.l - .1, -3, 4).toFixed(3) }); }
/* tougher crews are worth more Space Cash: up to 60% more against the best */
const toughPay = level => Math.round(Math.max(0, level || 0) * 3) * 5;
