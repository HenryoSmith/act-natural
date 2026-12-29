// your level: every game you finish adds its score, so it shows how long and how well you have played. It only goes up, it can't be bought, and each level up to 50 opens something new in the Locker
/* how many points a level takes altogether. For a good player (about 1,740 a game) that is 7 games for level 5, 30 for 10, 115 for 20, 250 for 30, 630 for 50 and 2,250 for 100. The first one comes after a game or two. It was quicker at first, and four games reached level 8 */
const LVTOP = 999, lvAt = n => Math.round(1000 * (n - 1) ** 1.8);
const lvOf = xp => { let n = Math.max(1, Math.floor((xp / 1000) ** (1 / 1.8))); while (n < LVTOP && xp >= lvAt(n + 1)) n++; return Math.min(LVTOP, n); };
/* games played before there were levels count too, worked out from the stats in the same way as a score */
function xpNow() { const v = store.get('an-xp'); if (v) return +v || 0; const s = stats(), xp = s.hyp + s.crews * 25 + s.halls * 50 + num('an-wins') * 200; store.set('an-xp', String(xp)); return xp; }
const lvNow = () => lvOf(xpNow()), lvPart = xp => { const n = lvOf(xp), a = lvAt(n); return Math.min(1, (xp - a) / (lvAt(n + 1) - a)); };

/* which level opens what. A few of the cheapest in every tab are open from the start, and the rest follow from level 2 to 50, cheapest first. You still buy them with Space Cash. Things you already own stay yours, and hats you earn, the Crown and the map packs don't need a level */
const LVFREE = { hat: 3, coat: 3, mask: 3, ship: 2, trail: 2 }, LVLAST = 50, LVKIND = { hat: 'hat', coat: 'coat', mask: 'mask', ship: 'spaceship', trail: 'trail' };
const LVNEED = (() => {
  const later = Object.entries(SHOP).flatMap(([tab, list]) => Object.entries(list).filter(([, q]) => q.price > 0).sort((a, b) => a[1].price - b[1].price).map(([id, q], k) => ({ key: tab + ':' + id, price: q.price, k })).slice(LVFREE[tab])).sort((a, b) => a.price - b.price || a.k - b.k);
  return Object.fromEntries(later.map((q, i) => [q.key, 2 + Math.floor(i * (LVLAST - 1) / later.length)]));
})();
const lvNeed = (tab, id) => LVNEED[tab + ':' + id] || 1, lvLocked = (tab, id) => !has(tab, id) && lvNow() < lvNeed(tab, id);
const lvOpens = n => Object.keys(LVNEED).filter(k => LVNEED[k] === n).map(k => { const [tab, id] = k.split(':'), name = SHOP[tab][id].name; return tab === 'hat' && /hat|cap|helmet/i.test(name) ? name : `${name} (${LVKIND[tab]})`; });

/* the badge: the number, with a ring that fills on the way to the next one */
const lvBadge = (n, part, size) => `<i class="xpb" style="--s:${size}px;--k:${(+part).toFixed(3)}"><b>${n}</b></i>`;
function lvCard(xp, gain = 0) {
  const n = lvOf(xp), next = lvOpens(n + 1);
  return `${lvBadge(n, lvPart(xp), 46)}<div><p><span>Level ${n}</span><em>${gain ? '+' + fmt(gain) : ''}</em></p><div class="glbar"><i style="width:${(lvPart(xp) * 100).toFixed(1)}%"></i></div><small>${next.length ? `Level ${n + 1} unlocks: ${next.join(', ')}` : `${fmt(lvAt(n + 1) - xp)} points to level ${n + 1}`}</small></div>`;
}
function paintLevel() { const xp = xpNow(), n = lvOf(xp), b = $('mlevel'); b.innerHTML = lvBadge(n, lvPart(xp), 46); b.setAttribute('aria-label', `Level ${n}`); }

/* at the end of a game: saved straight away, shown when the results get to it */
function lvAfter(score) { const from = xpNow(), to = from + Math.max(0, Math.round(score)); store.set('an-xp', String(to)); return { from, to }; }
/* the bar fills, and every level on the way makes the badge jump */
function lvShow({ from, to }, live) {
  const row = $('xprow'); row.innerHTML = lvCard(from, to - from); row.classList.remove('hide', 'up'); endFit();
  const first = lvOf(from), last = lvOf(to), ring = row.querySelector('.xpb'), num2 = ring.querySelector('b'), bar = row.querySelector('.glbar i'), name = row.querySelector('span'), ms = Math.min(1700, 800 + (last - first) * 220), t0 = performance.now(); let at = first;
  return new Promise(done => {
    const f = now => {
      if (!live()) return done(); const k = Math.min(1, (now - t0) / ms), xp = from + (to - from) * (1 - (1 - k) ** 2), n = lvOf(xp), part = lvPart(xp); ring.style.setProperty('--k', part.toFixed(3)); bar.style.width = (part * 100).toFixed(1) + '%';
      if (n !== at) { at = n; num2.textContent = n; name.textContent = `Level ${n}`; ring.classList.remove('pop'); void ring.offsetWidth; ring.classList.add('pop'); sfx('star', { line: 'big', rate: Math.min(1.5, 1 + (n - first) * .12), exact: 1, v: -3 }); buzz(25); }
      if (k < 1) return requestAnimationFrame(f);
      if (last > first) { const got = []; for (let q = first + 1; q <= last; q++) got.push(...lvOpens(q)); row.classList.add('up'); name.textContent = `Level ${last}!`; row.querySelector('small').textContent = got.length ? `Now in the Store: ${got.slice(0, 2).join(', ')}${got.length > 2 ? ` and ${got.length - 2} more` : ''}` : `${fmt(lvAt(last + 1) - to)} points to level ${last + 1}`; clapping(); confetti(110, .3, 5); }
      done();
    }; requestAnimationFrame(f);
  });
}
$('mlevel').onclick = () => { glTab = 'sta'; goalsOpen(); };
paintLevel();
