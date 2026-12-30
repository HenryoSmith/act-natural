// the Locker tab of the Store, and keeping count of what you own, earn and wear. The items themselves are in gear.js
/* ---------- keeping count ---------- */
const countOf = k => +store.get(k) || 0, paidFor = id => jget('an-bought', []).includes(id);
/* how often each planet was won with the first three stars: the win, every town hall and two crews (one, before v123). Hats and coats are earned with these. A star count from before this rule existed is worth one of them, so it is worked out as the game opens, while no planet can have stars from the hidden five yet */
const threes = () => { const t = jget('an-three', null); if (t) return t; const o = {}; for (const [p, n] of Object.entries(prog.stars())) if (n >= 3) o[p] = 1; jset('an-three', o); return o; };
/* wins in a row, for the Crown. 'an-live' is set once the other crews appear and cleared when the game ends, so leaving a game you are losing counts as losing it */
const runNow = () => { if (store.get('an-live') === '1') { store.set('an-live', ''); store.set('an-run', '0'); skillQuit(); } return countOf('an-run'); };
const earnedList = () => Object.entries(SHOP).flatMap(([tab, list]) => Object.entries(list).filter(([, it]) => it.earn).map(([id, it]) => ({ tab, id, it })));
/* called once at the end of every game. Anything new goes on a list that waits until it has been shown */
function feats(win, three) {
  const before = new Set(earnedList().filter(q => has(q.tab, q.id)).map(q => q.id)), hadCrown = has('hat', 'crown'); store.set('an-live', '');
  if (win && three) { const t = threes(); t[planet] = (t[planet] || 0) + 1; jset('an-three', t); }
  const run = win ? countOf('an-run') + 1 : 0; store.set('an-run', String(run)); store.set('an-runbest', String(Math.max(countOf('an-runbest'), run)));
  const fresh = earnedList().filter(q => !before.has(q.id) && has(q.tab, q.id)).map(q => keyOf2(q.tab, q.id)); if (!hadCrown && has('hat', 'crown')) fresh.push('hat:crown'); if (fresh.length) jset('an-show', [...jget('an-show', []), ...fresh]);
}
const keyOf2 = (tab, id) => tab + ':' + id;

const own = () => jget('an-own', ['none', 'classic']), keyOf = (tab, id) => tab === 'hat' || tab === 'coat' ? id : tab + ':' + id;
const has = (tab, id) => { const it = SHOP[tab][id]; return it.earn ? (threes()[it.earn] || 0) >= it.need : it.sku ? own().includes(id) || paidFor(id) || countOf('an-runbest') >= CROWNRUN : it.price === 0 || own().includes(keyOf(tab, id)); };
const wear = () => { const w = jget('an-wear', {}), o = {}; for (const t in SHOP) o[t] = SHOP[t][w[t]] && has(t, w[t]) ? w[t] : BASE[t]; return o; };
const sewn = id => [...coatParts(COATS[id].c), ...(COATADD[id]?.() || [])];
const makeCoat = look => glue([...sewn(look.coat), ...coatMask(look.mask), ...HATPARTS[look.hat]()]);
/* swap a crowd's shape, keeping the per-copy values the shader needs */
function reshape(mesh, g) { const o = mesh.geometry; for (const n of ['gait', 'smash', 'ghost']) if (o.attributes[n]) g.setAttribute(n, o.attributes[n]); mesh.geometry = g; o.dispose(); }
let trailKind = 'none', trailM = null, trailBits = [], trailAt = 0, trailT = 0;
const trailMade = {};
function applyLook() {
  const look = wear();
  reshape(coat, makeCoat(look));
  reshape(alienFull, miniLook(alienParts, look)); reshape(alienLite, miniLook(alienLightParts, look, true));
  reshape(ships, glue(SHIPPARTS[look.ship]())); reshape(ferry, glue(SHIPPARTS[look.ship]()));
  if (look.trail !== trailKind) {
    if (trailM) trailM.count = 0;
    trailKind = look.trail; const fx = TRAILFX[trailKind];
    trailM = fx ? trailMade[trailKind] ||= crowd(glue(fx.parts()), toon(.2), 48) : null; trailBits = Array.from({ length: 48 }, () => ({ t: 9 }));
  }
}
function trailStep(dt) {
  if (!trailM) return;
  const fx = TRAILFX[trailKind], w = sim.swarms[1];
  if (mode === 'play' && !sim.over && !sim.fly && w.alive && w.lead >= 0 && (w.go || 0) > 1.5 && (trailT -= dt) <= 0) {
    trailT = .08; const a = w.lead * 3, h = [sim.D[a], sim.D[a + 1], sim.D[a + 2]], p = [sim.P[a], sim.P[a + 1], sim.P[a + 2]], side = (Math.random() - .5) * (.6 + Math.min(2, w.count * .03)), back = .5 * w.size + Math.min(6, .3 * Math.sqrt(Math.max(0, w.count - 3)));   // clear of your own crowd
    const u = p.map(v => v / R), r = [u[1] * h[2] - u[2] * h[1], u[2] * h[0] - u[0] * h[2], u[0] * h[1] - u[1] * h[0]];
    const b = trailBits[trailAt = (trailAt + 1) % trailBits.length]; b.t = 0; b.p = p.map((v, k) => v - h[k] * back + r[k] * side); b.f = h; b.c = trailAt % fx.col.length; b.k = Math.max(1, Math.sqrt(w.size));
  }
  let n = 0; const m = trailM.instanceMatrix.array;
  for (const b of trailBits) { if (b.t > fx.life) continue; b.t += dt; const left = Math.max(0, 1 - b.t / fx.life), k = (.35 + .85 * left) * b.k; stand(m, n, b.p[0], b.p[1], b.p[2], b.f[0], b.f[1], b.f[2], .06 + fx.rise * b.t, k, k * Math.min(1, left * 3)); trailM.instanceColor.setXYZ(n, ...rgb(fx.col[b.c])); n++; }
  trailM.count = n; trailM.instanceMatrix.needsUpdate = trailM.instanceColor.needsUpdate = true;
}

/* ---------- the Locker tab ---------- */
let pv = null, lkSel = null, lkTab = 'hat', thumbs = {};
function preview() {
  if (pv) return pv; const cv = $('lkcv'), r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setClearColor(0x000000, 0);
  const sc = new T.Scene(), cm = new T.PerspectiveCamera(28, 1, .05, 60), mesh = new T.Mesh(makeCoat(wear()), toon(.28, { run: 1 })); sc.add(mesh); pv = { r, sc, cm, mesh, t: 0, raf: 0 }; return pv;
}
const aim3 = (cm, g, dist = 3.1, lift = .15) => { g.computeBoundingSphere(); const b = g.boundingSphere, c = b.center; cm.position.set(c.x + b.radius * dist * .3, c.y + b.radius * (dist * .22 + lift), c.z + b.radius * dist); cm.lookAt(c.x, c.y, c.z); };
function pvRender() { const { r, sc, cm } = pv, e0 = eye.value.clone(), s0 = sun.value.clone(), n0 = nightU.value; eye.value.copy(cm.position); sun.value.set(.45, .8, .6).normalize(); nightU.value = 0; aoU.value = 0; r.render(sc, cm); aoU.value = 1; eye.value.copy(e0); sun.value.copy(s0); nightU.value = n0; }
/* a short line of a trail, in its own colours, for the thumbnail and the stage */
function trailShape(id) {
  const fx = TRAILFX[id]; if (!fx) return glue([[new T.TorusGeometry(.5, .07, 6, 24), '#8f86c8', 0, M4(0, .5, 0)], [box(.1, 1.25, .1), '#8f86c8', 0, M4(0, .5, 0, 1, 1, 1, 0, .785)]]);
  const parts = [];
  for (let i = 0; i < 6; i++) { const k = 1.5 - i * .17, to = new T.Matrix4().makeScale(k, k, k).setPosition(-.9 + i * .36, i * (fx.rise ? .13 : .03), .5 - i * .18); for (const [g, c, own, m] of fx.parts()) parts.push([g, own ? fx.col[i % fx.col.length] : c, 0, new T.Matrix4().multiplyMatrices(to, m)]); }
  return glue(parts);
}
const itemShape = (tab, id) => tab === 'hat' ? glue(HATPARTS[id]()) : tab === 'coat' ? glue(sewn(id)) : tab === 'mask' ? glue([...coatParts(COATS.classic.c), ...coatMask(id)]) : tab === 'ship' ? glue(SHIPPARTS[id]()) : trailShape(id);
/* camera distance for each kind of thumbnail */
const THUMB = { hat: [4.3, .2], coat: [3.7, -.05], mask: [2.1, .9], ship: [3.3, .4], trail: [3, .5] };
function makeThumbs(tab, only) {
  const p = preview(), { r, cm, mesh } = p, cv = r.domElement, keep = mesh.geometry; r.setPixelRatio(1); r.setSize(160, 160, false); cm.clearViewOffset(); cm.aspect = 1; cm.updateProjectionMatrix(); mesh.rotation.set(0, -.35, 0); mesh.position.set(0, 0, 0);
  for (const id in SHOP[tab]) { if ((only && id !== only) || thumbs[tab + ':' + id] || id === 'none') continue; const g = itemShape(tab, id); mesh.geometry = g; aim3(cm, g, ...THUMB[tab]); if (tab === 'mask') { cm.position.set(.9, 2.5, 3.6); cm.lookAt(.05, 2.05, 0); } pvRender(); thumbs[tab + ':' + id] = cv.toDataURL(); g.dispose(); }
  mesh.geometry = keep;
}
function lkSize() { const p = preview(), st = $('lkstage'), w = st.clientWidth, h = st.clientHeight; p.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); p.r.setSize(w, h, false); p.cm.setViewOffset(w, h - 46, 0, 0, w, h); p.cm.aspect = w / (h - 46); p.cm.updateProjectionMatrix(); }      // the bottom 46 pixels are for the name
function lkShowLook() {
  const p = preview(), old = p.mesh.geometry;
  p.mesh.geometry = lkTab === 'ship' ? glue(SHIPPARTS[lkSel.ship]()) : lkTab === 'trail' ? trailShape(lkSel.trail) : makeCoat(lkSel); old.dispose();
  if (lkTab === 'ship') { p.cm.position.set(1.2, 4.2, 9); p.cm.lookAt(0, 1, 0); }
  else if (lkTab === 'trail') { p.cm.position.set(.4, 2, 5.2); p.cm.lookAt(0, .5, 0); }
  else if (lkTab === 'mask') { p.cm.position.set(1, 2.7, 5); p.cm.lookAt(0, 1.85, 0); }
  else { const g = glue(coatParts(COATS.classic.c)); aim3(p.cm, g, 4.6, .05); g.dispose(); p.mesh.geometry.computeBoundingBox(); const tall = Math.max(0, p.mesh.geometry.boundingBox.max.y - 3), far = 1 + tall * .3; p.cm.position.x *= far; p.cm.position.z *= far; p.cm.position.y = p.cm.position.y * far + .25; p.cm.lookAt(0, 1.3 + tall * .42, 0); }      // step back for a tall hat
}
function lkLoop(now) { if (!pv || !lockerOn()) { if (pv) pv.raf = 0; return; } pv.raf = requestAnimationFrame(lkLoop); const t = now / 1000; pv.mesh.rotation.y = Math.sin(t * .6) * (lkTab === 'trail' ? .25 : .55); pv.mesh.position.y = lkTab === 'ship' ? Math.sin(t * 2) * .12 : Math.abs(Math.sin(t * 2.2)) * .04; pvRender(); }
function lkPaint() {
  jset('an-nudge', canAfford());
  const list = SHOP[lkTab], w = wear(), cur = lkSel[lkTab];
  for (const b of $('lktabs').children) { const on = b.dataset.t === lkTab; b.classList.toggle('on', on); b.classList.toggle('soft', !on); }
  $('lkgrid').innerHTML = Object.entries(list).map(([id, it]) => { const got = has(lkTab, id), shut = lvLocked(lkTab, id), worn = w[lkTab] === id, img = thumbs[lkTab + ':' + id]; return `<button class="lk${id === cur ? ' sel' : ''}${worn ? ' worn' : ''}${(it.earn || it.sku) && !got || shut ? ' earn' : ''}" data-id="${id}" style="--tc:${TIERC[it.tier]}">${img ? `<img src="${img}" alt="">` : '<i class="nohat"></i>'}<b>${it.name}</b><span class="pr">${worn ? 'Wearing' : got ? 'Owned' : it.earn ? `${Math.min(it.need, threes()[it.earn] || 0)}/${it.need} wins` : it.sku ? `${runNow()}/${CROWNRUN} in a row` : shut ? `${LOCK_SVG}Level ${lvNeed(lkTab, id)}` : CASH_SVG + fmt(it.price)}</span></button>`; }).join('');
  for (const b of $('lkgrid').children) b.onclick = () => { lkSel[lkTab] = b.dataset.id; lkShowLook(); lkPaint(); note(330, 0, .08, 'sine', .1, 392); };
  const it = list[cur], got = has(lkTab, cur), worn = w[lkTab] === cur, btn = $('lkbuy');
  $('lkname').querySelector('b').textContent = it.name; const t = $('lkname').querySelector('small'); t.textContent = it.sku ? 'Ultimate' : it.earn ? 'Mastery' : TIER[it.tier]; t.style.background = TIERC[it.tier];
  const cost = it.sku && canShop() ? TILL.prices[it.sku] : ''; { const h = $('lkhow'), n = it.sku ? runNow() : threes()[it.earn] || 0, of = it.sku ? CROWNRUN : it.need; h.classList.toggle('hide', got || !(it.earn || it.sku)); if (!got && of) { h.querySelector('span').textContent = TILL.note && it.sku ? TILL.note : it.sku ? `Win ${CROWNRUN} games in a row${cost ? ', or buy it' : ''}. Your best run is ${countOf('an-runbest')}. Quitting a game ends the run` : `Win on ${PNAME(it.earn)} with every town hall and 2 crews swallowed, ${it.need} times`; h.querySelector('i').style.width = Math.min(100, n / of * 100) + '%'; h.querySelector('b').textContent = `${Math.min(n, of)} / ${of}`; } }
  const shut = lvLocked(lkTab, cur); btn.disabled = worn || shut || (!got && (it.sku ? !cost || !!TILL.busy : it.earn || (prog.cash < it.price && !canShop()))); btn.innerHTML = worn ? 'Wearing' : got ? 'Wear' : shut ? `Reach level ${lvNeed(lkTab, cur)} to unlock` : it.earn ? 'Keep winning' : it.sku ? TILL.busy === it.sku ? 'One moment…' : cost ? `Buy for ${cost}` : 'Keep winning' : prog.cash >= it.price ? `Buy for ${CASH_SVG}${fmt(it.price)}` : `Need ${CASH_SVG}${fmt(it.price - prog.cash)} more`;
}
function lkShow(tab) { lkTab = tab; makeThumbs(tab); lkSize(); lkShowLook(); lkPaint(); $('lkgrid').scrollTop = 0; }
function lkBuy() {
  const it = SHOP[lkTab][lkSel[lkTab]], id = lkSel[lkTab];
  if (!has(lkTab, id)) { if (it.earn || lvLocked(lkTab, id)) return; if (it.sku) return buy(it.sku); if (prog.cash < it.price) return canShop() && storeTab('cash'); prog.cash = prog.cash - it.price; diaryNote(`bought ${it.name || id} (${lkTab})`); jset('an-own', [...own(), keyOf(lkTab, id)]); chime([784, 988, 1175, 1568], .07, .18); buzz([20, 30, 60]); const st = $('lkstage'); st.classList.remove('pop'); void st.offsetWidth; st.classList.add('pop'); }
  const w = wear(); w[lkTab] = id; jset('an-wear', w); applyLook(); lkPaint(); awardCheck(); paintCash(); paintGoalDot(); autoBackup();
  if (lkTab === 'hat' && store.get('an-name')) lbHat();
}
const lockerOn = () => !$('locker').classList.contains('hide') && stTab === 'lock';
