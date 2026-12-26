// map packs and Space Cash for real money, and the small print. The phone's own store takes the payment: this file only asks for it and listens for the answer
/* ---------- where people can reach you ---------- */
const CONTACT = { email: '', policy: 'https://henryosmith.github.io/act-natural/privacy.html', link: '' };      // link: your store page, added to what people share. The email shows in Settings once it is filled in

/* ---------- what is for sale. The prices come from the store, so they are always in the player's own money ---------- */
const SKU = id => 'pack_' + id, HATSKU = { hat_crown: 'crown' }, CASHPACKS = [{ id: 'cash_small', n: 5000 }, { id: 'cash_medium', n: 15000 }, { id: 'cash_large', n: 40000 }];
const TILL = { prices: {}, busy: '', note: '' };

/* ---------- talking to the app around the game ---------- */
const realStore = () => !!(window.AndroidShop || window.webkit?.messageHandlers?.shop), canShop = () => realStore() || TEST_BUILD;
function appAsk(what, id = '') {
  if (!realStore() && TEST_BUILD) return pretend(what, id);
  try { if (window.AndroidShop) window.AndroidShop[what](id); else window.webkit.messageHandlers.shop.postMessage({ what, id }); return true; } catch { return false; }
}
/* the test version has no store and no adverts behind it, so it acts them out */
function pretend(what, id) {
  const say = (e, ms = 500) => setTimeout(() => window.appEvent(e), ms);
  if (what === 'load') { say({ type: 'products', items: [...PACKS.map(k => ({ id: SKU(k.id), price: '£1.99' })), ...CASHPACKS.map((k, i) => ({ id: k.id, price: ['£0.99', '£1.99', '£3.99'][i] })), { id: 'hat_crown', price: '£4.99' }] }, 50); say({ type: 'adReady', ready: true }, 50); }
  else if (what === 'buy') say(id.startsWith('cash_') ? { type: 'cash', id, token: 'test' + Date.now() } : { type: 'bought', id }, 900);
  else if (what === 'restore') say({ type: 'owned', ids: [...packsOwned().map(SKU), ...Object.keys(HATSKU).filter(k => paidFor(HATSKU[k]))] });
  else if (what === 'ad') { const d = document.createElement('div'); d.id = 'fakead'; d.innerHTML = '<b>Pretend ad</b><span>In the store version a real advert plays here</span><i>3</i>'; document.body.append(d); let n = 3; const t = setInterval(() => { if (--n) return d.lastChild.textContent = n; clearInterval(t); d.remove(); window.appEvent({ type: 'adDone', got: true }); say({ type: 'adReady', ready: true }, 200); }, 1000); }
  else if (what === 'rate') { const d = document.createElement('div'); d.id = 'fakead'; d.className = 'rate'; d.innerHTML = '<div><b>Pretend rating box</b><span>In the store version, Google or Apple asks for a star rating here</span><button>Close</button></div>'; d.querySelector('button').onclick = () => d.remove(); document.body.append(d); }
  return true;
}
const packsOwned = () => jget('an-packs', []);
function repaintShop() {
  if (!$('galaxy').classList.contains('hide')) galaxyShow(); if (!$('cashshop').classList.contains('hide')) cashPaint(); if (lkSel) lkPaint();
  for (const id of ['ganote', 'csnote']) { $(id).textContent = TILL.note; $(id).classList.toggle('hide', !TILL.note); }
}
const cheer = () => { sfx('buy', { line: 'big' }); tune('bell', [784, 988, 1175, 1568], .08, -2, { after: .15 }); confetti(120, .3); buzz([30, 30, 80]); };
/* the app calls this with what happened */
window.appEvent = e => {
  const mine = ids => PACKS.map(k => k.id).filter(id => ids.includes(SKU(id)));
  if (e.type.startsWith('ad')) return adEvent(e);
  if (e.type === 'products') for (const p of e.items) TILL.prices[p.id] = p.price;
  else if (e.type === 'owned') {                              // every pack this store account has paid for. A refunded one drops off the list
    const had = packsOwned(), now = mine(e.ids), hats = Object.keys(HATSKU).filter(k => e.ids.includes(k)).map(k => HATSKU[k]), hatsHad = jget('an-bought', []); jset('an-packs', now); jset('an-bought', hats); if (hatsHad.some(h => !hats.includes(h))) applyLook(); if (had.join() !== now.join()) { store.set('an-next', ''); paintNext(); }
    if (TILL.busy === 'restore') { TILL.busy = ''; TILL.note = now.length + hats.length ? `Restored: ${[...now.map(id => PACKS.find(k => k.id === id).name), ...hats.map(h => HATS[h].name)].join(', ')}` : 'Nothing to restore on this store account'; }
  }
  else if (e.type === 'bought') {
    const [id] = mine([e.id]), hat = HATSKU[e.id]; TILL.busy = ''; if (hat && !paidFor(hat)) { const had = has('hat', hat); jset('an-bought', [...jget('an-bought', []), hat]); TILL.note = ''; if (!had) { jset('an-show', [...jget('an-show', []), 'hat:' + hat]); unlockAll(); } } if (id && !packsOwned().includes(id)) { const k = PACKS.find(q => q.id === id); jset('an-packs', [...packsOwned(), id]); store.set('an-fresh', String(k.maps[0])); store.set('an-next', ''); paintNext(); TILL.note = `${k.name} pack unlocked! ${PNAME(k.maps[0])} is your next stop`; cheer(); }
  }
  else if (e.type === 'cash') {                               // each payment has its own token, so one payment can only ever pay out once. 'spent' tells the store it was delivered
    const k = CASHPACKS.find(q => q.id === e.id), paid = jget('an-paid', []); TILL.busy = '';
    if (k && !paid.includes(e.token)) { prog.cash = prog.cash + k.n; jset('an-paid', [...paid.slice(-60), e.token]); TILL.note = `${fmt(k.n)} Space Cash added!`; cheer(); if (lkSel) lkPaint(); autoBackup(); }
    if (k) appAsk('spent', e.token);
  }
  else if (e.type === 'pending') { TILL.busy = ''; TILL.note = 'Your payment is still going through. You get it as soon as it clears'; }
  else if (e.type === 'cancelled') { TILL.busy = ''; TILL.note = ''; }
  else if (e.type === 'failed') { const quiet = !TILL.busy; TILL.busy = ''; if (!quiet) TILL.note = "The store didn't answer. Check your connection and try again"; }
  repaintShop();
};
function buy(id) { if (TILL.busy) return; TILL.busy = id; TILL.note = ''; repaintShop(); if (!appAsk('buy', id)) window.appEvent({ type: 'failed' }); }
const refresh = () => { TILL.note = ''; if (canShop() && !Object.keys(TILL.prices).length) appAsk('load'); };
$('galist').addEventListener('click', e => { const b = e.target.closest('.gbuy'); if (b) buy(SKU(b.dataset.id)); });
$('garestore').onclick = () => { if (TILL.busy) return; TILL.busy = 'restore'; TILL.note = 'Checking with the store…'; repaintShop(); if (!appAsk('restore')) window.appEvent({ type: 'failed' }); };
$('garestore').classList.toggle('hide', !canShop()); $('mnext').addEventListener('click', () => { refresh(); repaintShop(); });

/* ---------- Get Space Cash ---------- */
function cashPaint() {
  $('cslist').innerHTML = CASHPACKS.map(k => { const price = TILL.prices[k.id]; return `<div class="srow cs"><span class="cspile">${CASH_SVG}</span><b>${fmt(k.n)}</b>${TILL.busy === k.id ? '<em>One moment…</em>' : price ? `<button class="gbuy" data-id="${k.id}" aria-label="Buy ${fmt(k.n)} Space Cash for ${price}">${price}</button>` : '<em>Not available</em>'}</div>`; }).join('');
}
function cashOpen() { refresh(); $('cashshop').classList.remove('hide'); $('cashshop').scrollTop = 0; paintCash(); repaintShop(); }
$('cslist').addEventListener('click', e => { const b = e.target.closest('.gbuy'); if (b) buy(b.dataset.id); });
$('csclose').onclick = () => { $('cashshop').classList.add('hide'); TILL.note = ''; };
$('cashadd').classList.toggle('plain', !canShop()); $('cashadd').onclick = () => canShop() && cashOpen();

/* ---------- the small print in Settings ---------- */
if (!TEST_BUILD) $('testing').remove();
$('policy').href = CONTACT.policy; if (CONTACT.email) { $('mailus').href = `mailto:${CONTACT.email}?subject=Act%20Natural!`; $('mailrow').classList.remove('hide'); $('mailus').textContent = CONTACT.email; }
$('wipeme').onclick = () => armTap($('wipeme'), 'Sure?', () => { const say = t => $('wipenote').textContent = t; say('Deleting…'); lbCall('delete_me', { p_player: lbId(), p_code: store.get('an-code') || '' }).then(() => { for (const k of ['an-player', 'an-name', 'an-code']) { try { localStorage.removeItem(k); } catch {} } $('setname').value = ''; paintBackup(); say('Done. Your scores, name and backup are gone from the internet'); }, () => say("Couldn't reach the server. Check your connection")); });
