// the small wins: one growing number while you scoop people up, rings, sparkles and little rewards along the way
/* Everything here is feedback only. Nothing in this file changes the rules or the score. */
const spot = [0, 0];                                          // where your own number is on the screen
const pulse = (el, from, ms = 160, ease = 'cubic-bezier(.2,1.6,.5,1)') => { try { el.animate([{ transform: `scale(${from})` }, { transform: 'scale(1)' }], { duration: ms, easing: ease, composite: 'add' }); } catch {} };
const PARTY = [1, 4, 5, 6, 7];
function party(x, y, z, n, power = 1.3) { for (let i = 0; i < n; i += 3) burst(x, y, z, PARTY[(Math.random() * PARTY.length) | 0], 3, power * (.8 + Math.random() * .5)); }

/* ---------- rings that race out over the ground ---------- */
const ringG = new T.CircleGeometry(1, 48); ringG.rotateX(-Math.PI / 2);
const ringM = new T.InstancedMesh(ringG, new T.ShaderMaterial({ transparent: false, blending: 5, blendEquation: 100, blendSrc: 204, blendDst: 205, ...FLAT, uniforms: { eye, rad: radU },
  vertexShader: `uniform vec3 eye; uniform float rad; attribute vec3 hue; varying vec2 u; varying float al; varying vec3 vC; void main(){ mat4 m=instanceMatrix; al=m[0][3]; m[0][3]=0.; vec3 o=m[3].xyz; ${HORIZON} u=position.xz; vC=hue; vec3 p=(m*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(normalize(p)*rad,1.); }`,
  fragmentShader: 'varying vec2 u; varying float al; varying vec3 vC; void main(){ float r=length(u); gl_FragColor=vec4(vC,al*(smoothstep(.7,.93,r)*(1.-smoothstep(.95,1.,r))*.9+.14*(1.-smoothstep(.9,1.,r)))); }' }), 10);
const ringHue = new T.InstancedBufferAttribute(new Float32Array(30), 3); ringG.setAttribute('hue', ringHue); ringM.count = 0; ringM.frustumCulled = false; ringM.renderOrder = -1; ringM.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(ringM);
const rings = [];
function groundRing(p, hue = '#ffffff', size = 6, secs = .55, wait = 0) { if (rings.length > 9) rings.shift(); rings.push({ p, c: rgb(hue), size, T: secs, t: -wait }); }
function ringStep(dt) {
  let n = 0; for (let i = rings.length - 1; i >= 0; i--) { const q = rings[i]; q.t += dt; if (q.t >= q.T) { rings.splice(i, 1); continue; } if (q.t < 0) continue; const k = q.t / q.T, e = 1 - (1 - k) ** 3, r = q.size * (.15 + .85 * e); stand(ringM.instanceMatrix.array, n, ...q.p, q.p[1], q.p[2], q.p[0], 0, r, 1, r); ringM.instanceMatrix.array[n * 16 + 3] = (1 - k) ** 1.4; ringHue.setXYZ(n, ...q.c); n++; }
  ringM.count = n; ringM.visible = n > 0; if (n) ringM.instanceMatrix.needsUpdate = ringHue.needsUpdate = true;
}
const myPos = () => { const a = sim.swarms[1].lead * 3; return [sim.P[a], sim.P[a + 1], sim.P[a + 2]]; };

/* ---------- the sweep counter ---------- */
const SWEEP = (() => { const d = document.createElement('div'); d.id = 'sweep'; d.append(document.createElement('b'), document.createElement('span')); $('marks').append(d); return d; })();
const CHEERS = [[100, 'Unreal!'], [60, 'Amazing!'], [30, 'Great sweep!']];
let swept = 0, sweepT = 0, sweepUp = 0;
function sweepAdd(at) {
  swept++; sweepT = .85;
  if (swept < 5) { if (at) plusOne(at); return; }
  const b = SWEEP.firstChild; b.textContent = '+' + swept; if (!sweepUp) { sweepUp = 1; say(SWEEP.lastChild, ''); for (const a of SWEEP.getAnimations()) a.cancel(); SWEEP.className = 'on'; }
  SWEEP.style.setProperty('--z', (1 + Math.min(.75, swept / 80)).toFixed(2)); SWEEP.dataset.heat = swept >= 60 ? 3 : swept >= 30 ? 2 : swept >= 12 ? 1 : 0; pulse(b, 1.28, 130);
  const cheer = CHEERS.find(c => c[0] === swept);
  if (cheer) { say(SWEEP.lastChild, cheer[1]); pulse(SWEEP.lastChild, .4, 240); const p = myPos(); groundRing(p, swept >= 60 ? '#ff5fae' : '#ffd23f', 6 + swept / 14, .6); party(...p, swept >= 60 ? 36 : 24, 1.5); shake = Math.max(shake, .12); [0, 4, 7, 12].forEach((v, i) => note(523 * 2 ** (v / 12), i * .05, .2, 'triangle', .13)); buzz([25, 25, 45]); }
  else if (swept % 10 === 0) { party(...myPos(), 9, 1.1); note(196, 0, .12, 'sine', .12, 98); buzz(14); }
}
function sweepStep(dt) {
  if (!swept) return; if (sweepUp) SWEEP.style.transform = `translate(${spot[0].toFixed(0)}px,${(spot[1] - 40).toFixed(0)}px)`;
  if ((sweepT -= dt) > 0) return; const n = swept; swept = 0; if (!sweepUp) return; sweepUp = 0;
  try { SWEEP.animate([{ transform: 'translateY(0) scale(1)', opacity: 1 }, { transform: 'translateY(-8px) scale(1.12)', opacity: 1, offset: .35 }, { transform: 'translateY(44px) scale(.25)', opacity: 0 }], { duration: 340, easing: 'ease-in', composite: 'add' }).onfinish = () => { if (!sweepUp) { SWEEP.className = ''; say(SWEEP.lastChild, ''); } }; } catch { SWEEP.className = ''; }
  if (n >= 12) setTimeout(() => { pulse(tags[1], 1.4, 220); note(784, 0, .1, 'triangle', .1); note(1175, .07, .16, 'triangle', .1); }, 300);
}
/* +1 over someone's head, for the odd one or two */
const ones = [];
function plusOne(p, minus) {
  const q = onScreen(...p, 1.4); if (!q.seen) return; let d = ones.find(o => !o.busy); if (!d) { if (ones.length >= 8) return; d = document.createElement('div'); d.className = 'plus one'; $('marks').append(d); ones.push(d); }
  d.busy = 1; d.textContent = minus ? '-1' : '+1'; d.classList.toggle('minus', !!minus); const x = (q.x + 10).toFixed(0), y = (q.y - 6).toFixed(0), at = (dy, s) => `translate(${x}px,${y}px) translate(-50%,${dy}px) scale(${s})`;
  try { d.animate([{ opacity: 0, transform: at(4, .6) }, { opacity: 1, transform: at(-6, 1.15), offset: .18 }, { opacity: 1, transform: at(-18, 1), offset: .6 }, { opacity: 0, transform: at(-34, .9) }], { duration: 750, easing: 'ease-out' }).onfinish = () => { d.busy = 0; }; } catch { d.busy = 0; }
}

/* ---------- little rewards ---------- */
const ROUND = n => n < 300 ? 50 : n < 1000 ? 100 : 250;       // your crowd passes a round number every 50, then every 100
let win1 = {};
function winsReset() { win1 = { peak: 0, mark: 0, place: 0, placeT: 0, bank: 0, bankT: 0, bestShown: 0, goals: null, goalT: 1 }; swept = sweepT = sweepUp = 0; SWEEP.className = ''; rings.length = 0; }
function goldTag() { const t = tags[1]; t.classList.remove('gold'); t.classList.add('gold'); clearTimeout(goldTag.t); goldTag.t = setTimeout(() => t.classList.remove('gold'), 900); pulse(t, 1.8, 420); }
function winsStep(dt) {
  sweepStep(dt); const me = sim.swarms[1]; if (sim.over || !me.alive) return; const n = me.count;
  /* round numbers */
  if (!win1.mark) win1.mark = 50; if (n >= win1.mark) { while (n >= win1.mark) win1.mark += ROUND(win1.mark); goldTag(); const p = myPos(); groundRing(p, '#ffd23f', 5 + Math.sqrt(n) * .3, .6); party(...p, 21, 1.35); [0, 7, 12].forEach((v, i) => note(440 * 2 ** (v / 12), i * .06, .22, 'triangle', .13)); buzz([18, 20, 30]); }
  /* your biggest crowd ever */
  if (n > win1.peak) win1.peak = n; if (!win1.bestShown && sim.t > 25) { const best = num('an-peak'); if (best < 60) win1.bestShown = 1; else if (n > best) { win1.bestShown = 1; feed('Your biggest crowd ever!', 2400); goldTag(); party(...myPos(), 30, 1.6); [523, 659, 784, 1047].forEach((f, i) => note(f, i * .08, .2, 'triangle', .13)); } }
  /* people safely aboard */
  if (win1.bank && (win1.bankT -= dt) <= 0) { const b = win1.bank; win1.bank = 0; if (b >= 8) { const pad = sim.pads.slice().sort((a, c) => dist3(a.p, myPos()) - dist3(c.p, myPos()))[0]; groundRing(pad.p, '#7dff9f', 5.4, .6); shout(b + ' on board!'); [659, 988].forEach((f, i) => note(f, i * .07, .2, 'triangle', .13)); buzz(22); } }
  /* a mission finished mid-game */
  if ((win1.goalT -= dt) <= 0) { win1.goalT = .5; liveGoals(); }
}
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function liveGoals() {
  const list = win1.goals ||= missions().list.map(q => ({ ...q, said: q.done })), g = { hyp: RS.caught + RS.stolen, crews: RS.crews, halls: sim.fell, mega: RS.mega, win: false, score: RS.caught + RS.stolen + RS.crews * 25 + sim.fell * 50 };
  for (const q of list) { const M = MISSIONS[q.id]; if (q.said || !M || q.id === 'games' || q.id === 'wins') continue; if ((M.best ? 0 : q.have) + M.add(g) < M.need) continue; q.said = true; feed('Mission complete! ' + M.text, 2800); party(...myPos(), 24, 1.5); [784, 988, 1175, 1568].forEach((f, i) => note(f, i * .07, .18, 'triangle', .13)); buzz([20, 20, 20, 20, 60]); }
}
/* climbing the table: your row slides up into place */
function rankMoved(place, row) {
  const was = win1.place, now = performance.now(); if (place === was) return; win1.place = place; if (!was || !row || place > was || now - win1.placeT < 1200) return; win1.placeT = now;
  try { row.animate([{ transform: `translateY(${row.offsetHeight * Math.min(3, was - place)}px)`, filter: 'brightness(1.6)' }, { transform: 'translateY(-3px)', filter: 'brightness(1.4)', offset: .7 }, { transform: 'none', filter: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.2,.5,1)' }); } catch {}
  note(587, 0, .1, 'triangle', .1); note(880, .08, .16, 'triangle', .1); if (place === 1) { note(1175, .16, .24, 'triangle', .12); party(...myPos(), 24, 1.5); buzz([20, 30, 40]); }
}
