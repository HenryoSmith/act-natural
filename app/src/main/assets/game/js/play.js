// camera, drawing each frame, game events and the main loop
/* ---------- camera ---------- */
const v = (a, b, c) => new T.Vector3(a, b, c), C = v(0, 1, 0), F = v(0, 0, 1), Rt = v(1, 0, 0), pos = v(), tgt = v(), tmp = v(); const outside = () => mode === 'menu' || mode === 'end' || mode === 'crew' || mode === 'fly'; let zoom = 15, shake = 0; const off = [0, 0];
function frameUp(snap, dt = .016) {
  const me = sim.swarms[1], big = me.drawn, want = ((sim.fly ? (sim.fly.train ? 4 : 15) * Math.sin(Math.PI * Math.min(1, sim.fly.t / sim.fly.T)) : 0) + 13.2 - 3.6 * Math.max(0, 1 - big / 60) + .88 * Math.sqrt(big) + (me.size - 1) * 3.3 + (W > H ? 4 : 0) + theme.back) * SET.cam;
  const L = Math.max(0, me.lead) * 3; tmp.set(me.c[0] + sim.P[L] * 1.2, me.c[1] + sim.P[L + 1] * 1.2, me.c[2] + sim.P[L + 2] * 1.2).normalize(); if (intro && !intro.hop) tmp.set(...sim.pads[0].p).normalize(); const k = snap ? 1 : 1 - Math.exp(-dt * 7);
  if (outside()) tmp.copy(C).addScaledVector(Rt, dt * .16).normalize();
  C.lerp(tmp, outside() ? 1 : k).normalize();
  F.addScaledVector(C, -F.dot(C)).normalize(); Rt.crossVectors(F, C).normalize();
  zoom += (want - zoom) * (snap ? 1 : 1 - Math.exp(-dt * 1.6));
  const out = outside() || (sim.over > 0 && beamT >= 2.2) || sim.over < 0; far += ((out ? 1 : 0) - far) * (1 - Math.exp(-dt * (out ? 1.7 : 3))); if (snap && outside()) far = 1;
  const a = theme.tilt, e = far * far * (3 - 2 * far), D = R / Math.sin(hfov * .84) * (mode === 'menu' ? (W > H ? 1 : .74) : 1);
  pos.copy(C).multiplyScalar(R + zoom * Math.sin(a)).addScaledVector(F, -zoom * Math.cos(a)); tgt.copy(C).multiplyScalar(R).addScaledVector(F, zoom * .1);
  tmp.copy(C).multiplyScalar(D * .9).addScaledVector(F, -D * .43); pos.lerp(tmp, e); tgt.multiplyScalar(1 - e);
  if (shake > 0 && !calm) { shake -= dt; pos.addScaledVector(Rt, Math.sin(shake * 70) * shake * .6).addScaledVector(F, Math.cos(shake * 57) * shake * .5); }
  const wide = W > H, m = mode === 'menu' ? 1 : 0, g = snap ? 1 : 1 - Math.exp(-dt * 4); off[0] += (m * (wide ? -.23 : 0) - off[0]) * g; off[1] += (m * (wide ? -.33 : -.4) - off[1]) * g;
  if (Math.abs(off[0]) + Math.abs(off[1]) > .002) cam.setViewOffset(W, H, off[0] * W, off[1] * H, W, H); else if (cam.view?.enabled) cam.clearViewOffset();
  cam.position.copy(pos); cam.up.copy(F).addScaledVector(C, .6).normalize(); cam.lookAt(tgt); cam.updateMatrixWorld();
  eye.value.copy(pos); sun.value.copy(C).multiplyScalar(1.25).addScaledVector(Rt, -.6).addScaledVector(F, .35).normalize();
}

/* ---------- see-through buildings ---------- */
const bulky = { ships: [], stations: [] }; let peekT = 0, mine = [];
const extent = (b, v) => Math.abs(b.u[0] * v.x + b.u[1] * v.y + b.u[2] * v.z) * b.h + Math.abs(b.w[0] * v.x + b.w[1] * v.y + b.w[2] * v.z) * b.g;
const covers = (x, y, z, r, tall, list, deep = r) => {              // does something this tall, here, hide two or more of your crowd (or you)?
  let n = 0; const back = tall / Math.tan(theme.tilt) * 1.05; for (const [ux, uy, uz, w] of list) { const dx = ux - x, dy = uy - y, dz = uz - z, f = dx * F.x + dy * F.y + dz * F.z; if (f < .1 || f > back + deep) continue; const s = dx * Rt.x + dy * Rt.y + dz * Rt.z; if (Math.abs(s) < r + .25 && (n += w) >= 2) return true; } return false;
};
function peek(dt) {
  const me = sim.swarms[1], P = sim.P; if ((peekT -= dt) < 0 && me.alive) {
    peekT = .09; mine = []; for (let i = 0; i < sim.MAX; i++) if (sim.owner[i] === 1) mine.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2], i === me.lead ? 9 : 1]);
    const c = me.c, span = sim.city ? 24 : me.rad + 6, close = (x, y, z) => (x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2 < span * span, lead = mine.find(u => u[3] === 9);
    for (const h of hiders) h.to = 0; if (false) for (const h of hiders) h.to = !h.p.gone && close(h.p.x, h.p.y, h.p.z) && covers(h.p.x, h.p.y, h.p.z, h.p.box ? extent(h.p.box, Rt) : h.p.kind === 'hut' ? 1.15 * h.p.size : h.p.kind === 'donut' || h.p.kind === 'cup' ? 1.2 : h.p.kind === 'bus' ? 1 : h.p.kind === 'island' ? 1.2 : .8 * h.p.size, h.tall, mine, h.p.box ? extent(h.p.box, F) : undefined) ? 1 : 0;
    sim.pads.forEach((p, i) => bulky.ships[i] = close(...p.p) && covers(...p.p, 1.7, 1.9, lead ? [lead] : []) ? 1 : 0); let n = 0; for (const s of sim.stations) if (s.alive) bulky.stations[n++] = close(...s.p) && covers(...s.p, 1.9, 2.5, mine) ? 1 : 0;
  }
  const k = 1 - Math.exp(-dt * 9), ease = (a, i, to) => { const v = a.getX(i), d = to - v; if (Math.abs(d) > .004) { a.setX(i, v + d * k); a.needsUpdate = true; } };
  for (const h of hiders) if (h.to || h.m.ghost.getX(h.i) > .004) ease(h.m.ghost, h.i, h.to || 0);
  for (let i = 0; i < 4; i++) ease(ships.ghost, i, 0); for (let i = 0; i < 3; i++) { ease(stations.ghost, i, 0); beacons.ghost.setX(i, stations.ghost.getX(i) * .8); } beacons.ghost.needsUpdate = true;
}

/* ---------- drawing each frame ---------- */
let beamT = 0, up = 0, thin = 1, crownT = 0;
const CAPTURE = 'Take over!', peeks = Array.from({ length: SW }, (_, s) => { if (s < 2) return null; const d = document.createElement('div'); d.className = 'peek hide'; d.append(document.createElement('i'), document.createElement('span')); $('peeks').append(d); return d; }), tags = [], ways = [], planeTag = (() => { const t = document.createElement('div'); t.className = 'tag boost plane hide'; $('marks').append(t); return t; })(), dropTag = (() => { const t = document.createElement('div'); t.className = 'tag boost drop hide'; $('marks').append(t); return t; })(), boostTags = [0, 1, 2].map(() => { const t = document.createElement('div'); t.className = 'tag boost hide'; $('marks').append(t); return t; }); let clockT = 0;
const SHIELD = (c, px) => `<svg viewBox="0 0 24 24" style="position:static;width:${px}px;height:${px}px"><path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z" fill="${c}" stroke="${LINE}" stroke-width="2"/></svg>`, UFO = '<svg viewBox="-13 -13 26 26" style="position:static;width:26px;height:26px" fill="#110d2e"><path d="M-5.500 -1a5.500 6 0 0 1 11 0z"/><ellipse cy="2" rx="12" ry="4.200"/><path d="M-6 6l-2 4M6 6l2 4" stroke="#110d2e" stroke-width="2" stroke-linecap="round"/></svg>';
for (let s = 1; s < SW + 3; s++) { const t = document.createElement('div'); t.className = s === 1 ? 'tag mine' : s >= SW ? 'tag goal' : 'tag'; if (s > 1 && s < SW) { t.append(document.createElement('small'), document.createElement('span')); } $('marks').append(t); tags[s] = t; }
['home', 'goal', 'cop', 'cop', 'cop'].forEach((k, i) => { const w = document.createElement('div'), c = { home: TEAM[1], goal: '#ffd100', cop: '#ff2d4a' }[k]; w.className = 'way ' + k + ' hide'; w.innerHTML = `<svg viewBox="-27 -27 54 54"><path d="M25 0 12 -14A18.5 18.5 0 1 0 12 14Z" fill="${c}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/></svg><b class="n">${k === 'home' ? UFO : k === 'goal' ? SHIELD('#2196ff', 24) : ''}</b>`; $('marks').append(w); ways[i] = w; });
const elastic = t => t < 0 ? 1 : t > .45 ? 1 : 1 + Math.sin(t / .45 * 9.4) * .42 * (1 - t / .45) - (t < .06 ? (1 - t / .06) * .5 : 0);
const VP = new T.Matrix4();
/* apocalypse and studio pieces that move every frame */
const ZEDC = ['#6b6f78', '#7a6a5a', '#5a6a5a', '#6a5a6e'].map(rgb), CRATEC = { crowd: rgb('#c9934f'), rush: rgb('#ffb21f') }, CHUTEC = { crowd: rgb('#2fae5a'), rush: rgb('#ff6b2a') };
let flameList = [];
function buildNeeded() {
  for (let i = unbuilt.length - 1; i >= 0; i--) { const m = unbuilt[i]; if (!m.count) continue; const g = m.build(), old = m.geometry; for (const k of ['gait', 'smash', 'ghost']) if (old.attributes[k]) g.setAttribute(k, old.attributes[k]); m.geometry = g; old.dispose(); m.visible = true; m.build = null; unbuilt.splice(i, 1); }
}
function drawSets(dt) {
  zeds.count = crates.count = chutes.count = marks.count = redSmoke.count = buggies.count = tramsM.count = beams.count = pools.count = 0;
  if (sim.zombies.length) { const t = zeds.instanceMatrix.array; for (const z of sim.zombies) { if (zeds.count >= 96) break; const n = zeds.count++, down = z.down > 0; stand(t, n, z.p[0], z.p[1], z.p[2], z.h[0], z.h[1], z.h[2], down ? .04 : Math.abs(Math.sin(z.ph)) * .035, 1.1, 1.1); if (down) pitch(t, n, -1.45); else { pitch(t, n, .2); tip(t, n, Math.sin(z.ph * .5) * .14); } zeds.gait.setXY(n, z.ph, down ? 0 : z.go > .3 ? .5 : .12); zeds.instanceColor.setXYZ(n, ...ZEDC[n % 4]); } zeds.instanceMatrix.needsUpdate = zeds.instanceColor.needsUpdate = zeds.gait.needsUpdate = true; }
  for (const q of sim.drops) {
    const [x, y, z] = q.p, sw = Math.sin(clockT * 1.7 + x) * .1;
    let n = crates.count++; stand(crates.instanceMatrix.array, n, x, y, z, 1, 0, 0, q.landed ? 0 : q.h, 1, 1); if (!q.landed) tip(crates.instanceMatrix.array, n, sw); crates.instanceColor.setXYZ(n, ...CRATEC[q.kind]);
    if (!q.landed) { n = chutes.count++; stand(chutes.instanceMatrix.array, n, x, y, z, 1, 0, 0, q.h, 1, 1); tip(chutes.instanceMatrix.array, n, sw); chutes.instanceColor.setXYZ(n, ...CHUTEC[q.kind]); }
    n = marks.count++; const k = 1 + Math.sin(clockT * 5) * .08; stand(marks.instanceMatrix.array, n, x, y, z, 1, 0, 0, 0, k, 1, k);
    n = redSmoke.count++; stand(redSmoke.instanceMatrix.array, n, x, y, z, 1, 0, 0, 0, 1, 1 + Math.sin(clockT * 2.3) * .06, 1); tip(redSmoke.instanceMatrix.array, n, Math.sin(clockT * 1.1) * .08);
  }
  for (const sp of sim.spots) { const n = beams.count++; stand(beams.instanceMatrix.array, n, ...sp.p, ...sp.v, -.05, 4.4, 17, 4.4); stand(pools.instanceMatrix.array, pools.count++, ...sp.p, ...sp.v, .07, 4.3, 1, 4.3); }
  if (beamT && sim.swarms[1].lead >= 0) { const l = sim.swarms[1].lead * 3, q = [sim.P[l], sim.P[l + 1], sim.P[l + 2]], k = 3.6 * Math.min(1, beamT / .5) * (1 + Math.sin(clockT * 20) * .05); stand(beams.instanceMatrix.array, beams.count++, ...q, q[1], q[2], q[0], -.05, k, 7, k); }
  poolMat.uniforms.t.value = clockT;
  for (const c of sim.carts) {
    if (!c.tram) { const n = buggies.count++; stand(buggies.instanceMatrix.array, n, ...c.pos, ...c.tg, -.03, .85, .85); buggies.instanceColor.setXYZ(n, ...rgb(STUCOL.buggies[c.hue % 5])); continue; }
    const tr = c.trail; for (let k = 0; k < 3; k++) { const e = tr[tr.length - 1 - k * 10] || (k ? null : [...c.pos, ...c.tg]); if (!e) break; const n = tramsM.count++; stand(tramsM.instanceMatrix.array, n, e[0], e[1], e[2], e[3], e[4], e[5], -.03, .82, .82); tramsM.instanceColor.setXYZ(n, ...rgb(STUCOL.trams[(c.hue + k) % 3])); }
  }
  for (const m of [zeds, crates, chutes, marks, redSmoke, buggies, tramsM, beams, pools]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  for (const f of flameList) { if (!f.mesh || (f.host && f.host.gone)) continue; const w = f.kind === 'flames', a = clockT * (w ? 9 : 1.3) + f.at * 1.7, k = w ? 1 + Math.sin(a) * .12 + Math.sin(a * 2.3) * .06 : 1 + Math.sin(a) * .05; stand(f.mesh.instanceMatrix.array, f.at, f.x, f.y, f.z, ...f.dir, f.lift, f.sx * (w ? 2 - k : k), f.sy * k, f.sz * (w ? 2 - k : k)); f.mesh.instanceMatrix.needsUpdate = true; }
}
function draw(dt) {
  let coatDone = 0; const P = sim.P, D = sim.D, put = (m, x, y, z, a, lift, sx, sy) => { if (m.count >= m.instanceMatrix.count) return -1; stand(m.instanceMatrix.array, m.count, x, y, z, D[a], D[a + 1], D[a + 2], lift + up, sx * thin, sy * thin); return m.count++; }, go = (m, n, ph, amp) => { if (n >= 0) m.gait.setXY(n, ph, amp); };
  beamT = sim.over > 0 ? beamT + dt : 0; const home = sim.swarms[1].lead * 3, mx = P[home], my = P[home + 1], mz = P[home + 2];
  const lean = (m, n, k) => { if (n < 0) return; const o = n * 16, t = m.instanceMatrix.array, u = Math.hypot(t[o + 4], t[o + 5], t[o + 6]), f = Math.hypot(t[o + 8], t[o + 9], t[o + 10]) || 1; for (let a = 0; a < 3; a++) t[o + 4 + a] += t[o + 8 + a] / f * u * k; };
  const aliens = sim.swarms[1].drawn > 60 || far > .3 ? alienLite : alienFull, units = [alienFull, alienLite, ...people, ...dazed, ...panicky, ...cops, ...swats, sergeants, captains, chief, commander, coat, boss, ...guards, supervisors, ringmaster, coaches, ...robos, roboLead, mech, ...knights, knightLead, king, ...secus, secuLead, hos, ...raiders, raiderLead, warlord, ...crews, crewLead, director]; for (const m of units) m.count = 0; planesM.count = 0; trains.count = 0; hyp.count = 0; hyp.instanceMatrix.needsUpdate = true; tn = 0; let ns = propShadow; { const e = pos.length(), edge = Math.cos(Math.min(3.1, Math.acos(Math.min(1, R / e)) + .78)); for (const m of propMeshes) m.visible = (m.dir[0] * pos.x + m.dir[1] * pos.y + m.dir[2] * pos.z) / e > edge; } const sm = shadows.instanceMatrix.array; clockT += dt;
  const el = pos.length(), ex = pos.x / el, ey = pos.y / el, ez = pos.z / el, cut = R * R / el - 3; VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const q = VP.elements;
  for (let i = 0; i < sim.MAX; i++) {
    const o = sim.owner[i]; if (o < 0 || (introHide && o === 1) || (o > 1 && !sim.arrived) || (o === 1 && sim.fly && sim.fly.train)) continue; const a = i * 3; let x = P[a], y = P[a + 1], z = P[a + 2]; up = 0; thin = 1; if (beamT && o === 1) { const q = Math.max(0, Math.min(1, i === sim.swarms[1].lead ? (beamT - 1.3) / .8 : (beamT - .35 - (i % 40) / 40 * .9) / .9)); if (q >= 1) continue; const e = Math.min(1, q * 1.5), nx = x + (mx - x) * e, ny = y + (my - y) * e, nz = z + (mz - z) * e, l = R / Math.hypot(nx, ny, nz); x = nx * l; y = ny * l; z = nz * l; up = q * q * 6.5; thin = 1 - q * .6; }
    if (x * ex + y * ey + z * ez < cut) continue;   // over the horizon
    const cw = q[3] * x + q[7] * y + q[11] * z + q[15], cx = q[0] * x + q[4] * y + q[8] * z + q[12], cy = q[1] * x + q[5] * y + q[9] * z + q[13], room = cw + 5; if (cx > room || cx < -room || cy > room || cy < -room) continue;   // off screen
    const w = sim.swarms[o], lead = o > 0 && w.alive && w.lead === i, ph = sim.phase[i] * (lead ? 1 / Math.sqrt(w.size) : 1), hop = Math.abs(Math.cos(ph)), speed = o ? (w.alive ? Math.min(1, (w.go || 0) / 6) : .3) : Math.min(1, sim.pace[i] / 2.4), b = elastic(sim.pop[i]); if (lead && w.yum > 0) w.yum -= dt;
    const yum = lead && w.yum > 0 ? 1 + Math.sin(w.yum * 22) * .1 * w.yum / .35 : 1, big = (lead ? w.size : 1) * b * yum, sq = 1 + (hop - .45) * .24, sway = Math.sin(sim.phase[i]); let n;
    if (lead && o === 1) { let k = coatK(w) * b * yum; if (!(k > .05 && k < 20)) k = coatK(w) > .05 ? coatK(w) : .46; coatDone = 1; w.tum = (w.tum || 0) + (Math.min(1, w.belly / w.limit) - (w.tum || 0)) * Math.min(1, dt * 6); n = put(coat, x, y, z, a, hop * .1 * k, k * (1 + .3 * w.tum), k * (1 + hop * .05)); tip(coat.instanceMatrix.array, n, sway * .16); go(coat, n, ph, .8 * speed); if (n >= 0 && intro && intro.pose) { const ps = intro.pose, t = coat.instanceMatrix.array; stand(t, n, x, y, z, D[a], D[a + 1], D[a + 2], ps.lift, k, k); pitch(t, n, ps.pitch); tip(t, n, ps.wob); coat.gait.setXY(n, clockT * 22, ps.kick ? 1.1 : 0); } if (n >= 0) { punch[0] += dt; punch[1] += dt; const ready = w.mega > 0 ? -.55 - Math.sin(clockT * 5) * .12 : 0; coat.smash.setXY(n, punch[0] < .55 ? armAt(punch[0]) : ready, punch[1] < .55 ? armAt(punch[1]) : ready); coat.smash.needsUpdate = true; } }
    else if (false) { const k = big * .8; w.tum = (w.tum || 0) + (Math.min(1, w.belly / w.limit) - (w.tum || 0)) * Math.min(1, dt * 6); n = put(boss, x, y, z, a, hop * .12 * w.size, k / Math.sqrt(sq) * (1 + .4 * w.tum), k * sq); tip(boss.instanceMatrix.array, n, Math.sin(ph) * .08); lean(boss, n, .12 * speed); go(boss, n, ph, .95 * speed); }
    else if (o === 1) { n = put(aliens, x, y, z, a, hop * .12, big * .98, big * (.97 + hop * .06)); lean(aliens, n, .22 * speed); go(aliens, n, ph, 1.15 * speed); if (n >= 0) { const c = team[1], f = sim.pop[i] < .22 && sim.pop[i] >= 0 ? (1 - sim.pop[i] / .22) * .8 : 0, j = 1 - (i % 5) * .022; aliens.instanceColor.setXYZ(n, c[0] * j + f, c[1] * j + f, c[2] * j + f); } }
    else { const sw = o > 1 && (o === CHIEF ? sim.city && !sim.suburb && !sim.theme : sim.racers[o - 2].swat), m = !o ? (sim.panic[i] > 0 ? panicky[i % 3] : people[i % 3]) : sim.neon ? (lead ? (o === CHIEF ? mech : roboLead) : robos[(i & 1) * 2 + (sw && sim.armour[i] ? 0 : 1)]) : sim.airport ? (lead ? (o === CHIEF ? hos : secuLead) : secus[(i & 1) * 2 + (sw && sim.armour[i] ? 0 : 1)]) : sim.apoc ? (lead ? (o === CHIEF ? warlord : raiderLead) : raiders[(i & 1) * 2 + (sw && sim.armour[i] ? 0 : 1)]) : sim.studio ? (lead ? (o === CHIEF ? director : crewLead) : crews[(i & 1) * 2 + (sw && sim.armour[i] ? 0 : 1)]) : sim.medieval ? (lead ? (o === CHIEF ? king : knightLead) : knights[(i & 1) * 2 + (sw && sim.armour[i] ? 0 : 1)]) : lead ? (o === CHIEF ? (sim.theme ? ringmaster : sim.city && !sim.suburb ? commander : chief) : sw ? captains : sim.theme ? supervisors : sergeants) : sw ? swats[(i & 1) * 2 + (sim.armour[i] ? 0 : 1)] : sim.theme ? guards[i % 3] : cops[i % 3], k = o && !lead ? 1.12 : 1; n = put(m, x, y, z, a, !o && sim.panic[i] > 0 ? .06 + Math.abs(Math.sin(clockT * 15 + i * 1.7)) * .32 : hop * (lead ? .1 * w.size : .07), big * k * 1.12, big * k * 1.12); lean(m, n, (o ? .2 : .12) * speed); go(m, n, ph, (o ? 1.1 : 1) * speed); if (n >= 0) { tip(m.instanceMatrix.array, n, sway * .06); if (!o) { m.instanceColor.setXYZ(n, ...shirts[i % 7]); if (sim.panic[i] > 0) tip(m.instanceMatrix.array, n, Math.sin(clockT * 21 + i) * .3); } else { const c = teamOf(o), f = sim.pop[i] < .22 && sim.pop[i] >= 0 && !lead ? (1 - sim.pop[i] / .22) * .7 : 0; m.instanceColor.setXYZ(n, c[0] + f, c[1] + f, c[2] + f); } } }
    if (!up) stand(sm, ns++, x, y, z, D[a], D[a + 1], D[a + 2], .05, (lead && o === 1 ? .9 * coatK(w) : o === 1 ? .48 * big : .32 * big) * (1 - hop * .2), 1);
  }
  up = 0; thin = 1;
  { const w = sim.swarms[1]; if (!coatDone && !introHide && !(sim.fly && sim.fly.train) && w.alive && w.lead >= 0 && mode === 'play' && !sim.over) { const a = w.lead * 3, k = coatK(w) > .05 ? coatK(w) : .46; put(coat, P[a], P[a + 1], P[a + 2], a, 0, k, k); if (!window.coatMiss) { window.coatMiss = 1; console.warn('coat redrawn', sim.owner[w.lead], sim.t); } } }
  for (const [n, c] of sim.coasters.entries()) { const L = c.pts.length, u0 = (clockT * (5.5 + n) + n * 20) % L; for (let q = 0; q < 3; q++) { const u = (u0 - q * .95 + L) % L, a = c.pts[u | 0], b = c.pts[((u | 0) + 1) % L], f = u % 1, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, z = a[2] + (b[2] - a[2]) * f, h = a[3] + (b[3] - a[3]) * f, k = put(coaches, x, y, z, 0, 0, 1, 1); if (k < 0) continue; const t = coaches.instanceMatrix.array, len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); stand(t, k, x, y, z, b[0] - a[0], b[1] - a[1], b[2] - a[2], h + .1, 1, 1); pitch(t, k, Math.atan2(b[3] - a[3], len)); coaches.instanceColor.setXYZ(k, ...rgb(FUNC[(q + n * 2) % 6])); } }
  if (sim.neon) { const ride = sim.fly && sim.fly.train ? sim.fly : null, car = (L, s0, dirS) => { for (let q = 0; q < 3; q++) { const s = Math.max(.01, Math.min(L.L - .01, s0 - dirS * q * 2.3)), u = PlanetSim.railPt(L, s), h = PlanetSim.railH(s, L.L), u2 = PlanetSim.railPt(L, s + dirS * .3), h2 = PlanetSim.railH(s + dirS * .3, L.L), k = put(trains, u[0] * R, u[1] * R, u[2] * R, 0, 0, 1, 1); if (k < 0) continue; const t = trains.instanceMatrix.array; stand(t, k, u[0] * R, u[1] * R, u[2] * R, (u2[0] - u[0]) * R, (u2[1] - u[1]) * R, (u2[2] - u[2]) * R, h, 1, 1); pitch(t, k, Math.atan2(h2 - h, .3)); } };
    sim.rails.forEach((L, n) => { if (ride && ride.L === L) { car(L, ride.s, ride.fwd ? 1 : -1); return; } car(L, 2.6, -1); car(L, L.L - 2.6, 1); }); trains.instanceMatrix.needsUpdate = true; }
  if (sim.airport) { const t = planesM.instanceMatrix.array; let n = 0; for (const p of sim.planes) { if (n >= 4) break; stand(t, n, p.pos[0], p.pos[1], p.pos[2], ...p.tg, p.h, 1, 1, 1); pitch(t, n, -p.tilt); const c = rgb(AIRCOL.tails[(sim.planes.indexOf(p) + (p.dir > 0 ? 0 : 3)) % 6]); planesM.instanceColor.setXYZ(n, ...c); n++; } planesM.count = n; planesM.instanceMatrix.needsUpdate = true; if (planesM.instanceColor) planesM.instanceColor.needsUpdate = true; }
  drawSets(dt);
  /* aliens on their way down the hatch */
  twirlGeo.setDrawRange(0, tn); for (const n of ['position', 'tint', 'spin']) twirlGeo.attributes[n].needsUpdate = true; twirls.visible = false; twirlMat.uniforms.px.value = gl.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));
  for (let n = ghosts.length - 1; n >= 0; n--) {
    const g = ghosts[n], w = sim.swarms[g.s], a = w.lead * 3, t = g.t += dt * 2.6, to = w.pad ? w.pad.p : [P[a], P[a + 1], P[a + 2]], m = g.s === 1 ? aliens : people[n % 3]; if (t >= 1 || m.count >= m.instanceMatrix.count) { ghosts.splice(n, 1); w.yum = .35; continue; }
    const e = t * t, x = g.p[0] + (to[0] - g.p[0]) * e, y = g.p[1] + (to[1] - g.p[1]) * e, z = g.p[2] + (to[2] - g.p[2]) * e, l = R / Math.hypot(x, y, z), k = Math.min(1, t * 4) * (1 - e * .75), i = put(m, x * l, y * l, z * l, a, g.s === 1 ? Math.sin(t * Math.PI) * 1.1 + e * (w.pad ? 1.9 : .5 * w.size) : 0, g.s === 1 ? k : 1.12 * (1 - e * .6), g.s === 1 ? k * 1.25 : 1.12 * (1 - e * .6)); go(m, i, t * (g.s === 1 ? 30 : 14), g.s === 1 ? 1.2 : .8); if (i >= 0) m.instanceColor.setXYZ(i, ...(g.s === 1 ? teamOf(1) : shirts[n % 7]));
  }
  /* cars, trees and houses being eaten: they tumble into your mouth */
  for (let n = bites.length - 1; n >= 0; n--) {
    const b = bites[n], p = b.p, w = sim.swarms[b.who || 1], a = w.lead * 3, t = b.t = Math.min(1, b.t + dt * 2.6), e = t * t, x = p.x + (P[a] - p.x) * e, y = p.y + (P[a + 1] - p.y) * e, z = p.z + (P[a + 2] - p.z) * e, l = R / Math.hypot(x, y, z), k = (1 - e * .92) * (t >= 1 ? 0 : 1);
    stand(p.mesh.instanceMatrix.array, p.at, x * l, y * l, z * l, p.dir[0] + Math.sin(t * 5), p.dir[1] + Math.cos(t * 5) - 1, p.dir[2], Math.sin(t * Math.PI) * 1.8 + e * .7 * w.size, k * p.sx, k * p.sy, k * p.sz); tip(p.mesh.instanceMatrix.array, p.at, t * 1.4); p.mesh.instanceMatrix.needsUpdate = true; if (t >= 1) { bites.splice(n, 1); w.yum = .35; }
  }
  if (mode === 'menu') {                                  // the star of the menu, stood on top of the world
    const h = [C.x * .42 + F.x * .9, C.y * .42 + F.y * .9, C.z * .42 + F.z * .9], l = R / Math.hypot(...h), k = (W < H ? 10 : 7.2) * R / 22, t = clockT; coat.count = 1; boss.count = 0;
    stand(coat.instanceMatrix.array, 0, h[0] * l, h[1] * l, h[2] * l, C.x + Rt.x * .25, C.y + Rt.y * .25, C.z + Rt.z * .25, -.5, k, k * (1 + Math.sin(t * 3.2) * .012)); tip(coat.instanceMatrix.array, 0, Math.sin(t * 1.6) * .045); coat.gait.setXY(0, 0, 0);
  }
  for (const m of units) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = m.gait.needsUpdate = true; shadows.count = ns; shadows.instanceMatrix.needsUpdate = true;
  const me = sim.swarms[1], f3 = p => [p[1], p[2], p[0]]; let nd = 0, nk = 0, nb = 0;
  for (const pad of sim.pads) {
    const q = pad.p, full = me.carry >= me.limit, land = pad.drop === undefined ? (pad.drop = pad.ship ? 1 : 0) : pad.drop = Math.min(1, pad.drop + dt * .8), e = 1 - (1 - land) ** 3;
    stand(ships.instanceMatrix.array, nk, ...q, ...f3(q), .05 + (1 - e) * 22 + Math.sin(clockT * 2 + nk) * .05, (pad.ship ? 1 : .85) + (me.pad === pad && me.carry ? Math.sin(clockT * 30) * .02 : 0), pad.ship ? 1 : .85); ships.instanceColor.setXYZ(nk++, ...team[1]);
    stand(docks.instanceMatrix.array, nd, ...q, ...f3(q), .07, sim.TUNE.dock * (full ? 1 + Math.sin(clockT * 7) * .05 : 1), 1); docks.instanceColor.setXYZ(nd++, ...(full ? [1, .9, .35] : mix(team[1], [1, 1, 1], .45)));
  }
  for (const st of sim.stations) {
    if (!st.alive) continue; const q = st.p, can = me.count >= st.need, k = st.bite, j = Math.sin(clockT * 45) * .05 * k, on = Math.sin(clockT * 9 + st.id) > 0;
    for (const m of [stations, beacons]) stand(m.instanceMatrix.array, nb, ...q, ...f3(q), 0, (1 + j) * (1 - k * .25), 1 - k * .55); beacons.instanceColor.setXYZ(nb++, ...(on ? [1, .8, .25] : [1, .95, .7]));
    stand(docks.instanceMatrix.array, nd, ...q, ...f3(q), .07, sim.TUNE.dock * (1 - k * .4), 1); docks.instanceColor.setXYZ(nd++, ...(can ? [1, .85, .1] : [.45, .7, 1]));
  }
  { let nb2 = 0; for (const b of sim.boosts) { if (!b.alive || nb2 > 3) continue; const q = b.p, t = clockT * 1.7 + nb2 * 2; stand(boostM.instanceMatrix.array, nb2++, ...q, Math.cos(t) * q[1] - Math.sin(t) * q[2], Math.sin(t) * q[2] + Math.cos(t) * q[0], q[0] * Math.sin(t) + q[2] * Math.cos(t), 1.5 + Math.sin(clockT * 2.4 + nb2) * .25, 1 + Math.sin(clockT * 6) * .05, 1); } boostM.count = mode === 'menu' || mode === 'fly' ? 0 : nb2; boostM.instanceMatrix.needsUpdate = true; }
  if (beamT && sim.swarms[1].lead >= 0) { const k = Math.min(1, beamT / .4), q = [mx, my, mz]; stand(ships.instanceMatrix.array, nk, ...q, ...f3(q), 6.5 + (1 - k) * 12 + Math.sin(clockT * 5) * .12, 1.6 * k, 1.6 * k); ships.instanceColor.setXYZ(nk++, ...team[1]); }
  ships.count = nk; docks.count = nd; stations.count = beacons.count = nb; for (const m of [ships, docks, stations, beacons]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  let nr = 0; for (let s = 1; s < SW; s++) { const w = sim.swarms[s]; if (!w.alive) continue; const a = w.lead * 3; stand(leads.instanceMatrix.array, nr, P[a], P[a + 1], P[a + 2], D[a], D[a + 1], D[a + 2], .08, s === 1 ? .4 + coatK(w) * .8 : w.coat ? .62 : w.size * .42, 1); leads.instanceColor.setXYZ(nr++, ...(s === 1 ? [1, 1, 1] : w.eff > me.count ? [1, .18, .29] : mix(teamOf(s), [1, 1, 1], .35))); } leads.count = mode === 'menu' || mode === 'fly' ? 0 : nr; leads.instanceMatrix.needsUpdate = leads.instanceColor.needsUpdate = true;
  let np = 0; const pm = sparks.instanceMatrix.array, pc = sparks.instanceColor.array;
  for (const s of spark) { if (s.t > .6) continue; s.t += dt; for (let k = 0; k < 3; k++) { s.v[k] -= s.p[k] / R * 17 * dt; s.p[k] += s.v[k] * dt; } const g = Math.max(0, 1 - s.t / .6) * 1.2, o = np * 16; pm.fill(0, o, o + 16); pm[o] = pm[o + 5] = pm[o + 10] = g; pm[o + 12] = s.p[0]; pm[o + 13] = s.p[1]; pm[o + 14] = s.p[2]; pm[o + 15] = 1; pc.set(SPARK[s.c], np * 3); np++; }
  trailStep(dt);
  sparks.count = np; sparks.instanceMatrix.needsUpdate = sparks.instanceColor.needsUpdate = true;
  /* slime creeping over the ground */
  for (const f of sim.painted) { kind4[f] = sim.land[f] || (sim.ground[f] ? sim.ground[f] + 2 : 0); wake(f); for (const q of mesh.near[f]) wake(q); } sim.painted.length = 0;
  if (busy.length) { const k = 1 - Math.exp(-dt * 11); let keep = 0; for (const f of busy) if (settle(f, k)) busy[keep++] = f; else busyAt[f] = 0; busy.length = keep; shareA.needsUpdate = true; }
  for (const p of propList) { if (p.p.gone) continue; const t = sim.land[p.p.spot]; if (t !== p.team) { p.team = t; p.k = 0; } if (p.k < 1) { p.k = Math.min(1, p.k + dt * 1.6); const c = t === 1 ? mix(soil[1], p.own, .2) : p.own; p.now = mix(p.now, c, p.k); p.m.instanceColor.setXYZ(p.i, ...p.now); p.m.instanceColor.needsUpdate = true; } }
  buildNeeded(); peek(dt); gl.render(scene, cam);
}

let tickAt = -1, plus = 0; const spot = [0, 0];
const ones = []; function plusOne(p, minus) { const q = onScreen(...p, 1.4); if (!q.seen) return; let d = ones.find(o => !o.busy); if (!d) { if (ones.length >= 18) { plus++; return; } d = document.createElement('div'); d.className = 'plus one'; d.textContent = '+1'; $('marks').append(d); ones.push(d); } d.busy = 1; d.textContent = minus ? '-1' : '+1'; d.classList.toggle('minus', !!minus); d.style.left = (q.x + 10) + 'px'; d.style.top = (q.y - 6) + 'px'; d.classList.remove('go'); void d.offsetWidth; d.classList.add('go'); clearTimeout(d.t); d.t = setTimeout(() => { d.busy = 0; d.classList.remove('go'); }, 760); }
function shout(text, big) { const d = document.createElement('div'); d.className = big ? 'plus huge' : 'plus'; d.textContent = text; const vw = innerWidth, vh = innerHeight; d.style.left = (big ? Math.min(vw - 110, Math.max(110, spot[0])) : Math.min(vw - 50, Math.max(10, spot[0] + 30 + Math.random() * 26))) + 'px'; d.style.top = Math.min(vh - 140, Math.max(200, spot[1] + (big ? -30 : 8))) + 'px'; if (big && text.length > 15) { d.style.fontSize = Math.min(30, vw * 1.4 / text.length) + 'px'; d.style.left = vw / 2 + 'px'; d.style.whiteSpace = 'nowrap'; } $('marks').append(d); setTimeout(() => d.remove(), big ? 1100 : 800); }
const say = (el, t) => { if (el.textContent !== t) el.textContent = t; };
let slow = 0, siren = 0, leader = 0, leadT = 0;
const onScreen = (x, y, z, up) => { tmp.set(x, y, z); const seen = tmp.dot(pos) / (R * pos.length()) > R / pos.length() - .02; tmp.multiplyScalar(1 + up / R).project(cam); return { seen, x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, z: tmp.z }; };
function pin(el, on, p, text) { el.classList.toggle('hide', !on); if (on) { if (text !== undefined) say(el.lastElementChild || el, text); el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`; } }
function point(el, q, text) {                              // an arrow at the edge of the screen towards q
  const n = (q[0] * C.x + q[1] * C.y + q[2] * C.z) / R;
  // right round the back of the planet every direction leads there, so only the ship pointer stays (frozen); the others hide
  if (n < -.85 && !el.classList.contains('home')) { el.classList.add('hide'); return; }
  const fresh = el.classList.contains('hide'); el.classList.remove('hide');
  const tx = q[0] - C.x * n * R, ty = q[1] - C.y * n * R, tz = q[2] - C.z * n * R, want = Math.atan2(-(tx * F.x + ty * F.y + tz * F.z), tx * Rt.x + ty * Rt.y + tz * Rt.z), now = performance.now(), dt = Math.min(.1, (now - (el._t || now)) / 1000); el._t = now;
  const gap = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // ignore small wobbles; when the direction really changes, swing there quickly
  if (fresh || el._a === undefined) el._a = el._g = want; else if (Math.abs(gap(want, el._g)) > (n < -.55 ? .9 : .12)) el._g = want;
  if (el._a !== el._g) { const d = gap(el._g, el._a); el._a = Math.abs(d) < .01 ? el._g : el._a + d * Math.min(1, dt * 14); }
  const ux = Math.cos(el._a), uy = Math.sin(el._a), top = W > H ? 120 : 196, hw = W / 2 - 32, hh = (H - top - 34) / 2, k = Math.min(hw / Math.abs(ux || 1e-6), hh / Math.abs(uy || 1e-6));
  el.style.transform = `translate(${W / 2 + ux * k}px,${top + hh + uy * k}px)`; el.firstElementChild.style.transform = `rotate(${Math.atan2(uy, ux)}rad)`; if (text !== undefined) say(el.lastElementChild, text);
}
function hud(dt) {
  const me = sim.swarms[1], P = sim.P, live = !sim.over, A = me.lead * 3, you = [P[A], P[A + 1], P[A + 2]], far = q => Math.hypot(q[0] - you[0], q[1] - you[1], q[2] - you[2]), fits = p => p.seen && p.z < 1 && p.x > 8 && p.x < W - 8 && p.y > 96 && p.y < H - 8; let danger = 0; const threats = [];
  if (live) lastFight = me.count || lastFight;
  for (let s = 1; s < SW; s++) {
    const w = sim.swarms[s], a = w.lead * 3, on = w.alive && live && (s === 1 || sim.arrived) && !(s === 1 && sim.fly && sim.fly.train); if (!on) { tags[s].classList.add('hide'); continue; }
    const p = onScreen(P[a], P[a + 1], P[a + 2], s === 1 ? 2.9 * coatK(w) + .5 : 1.05 * w.size + .5), ok = fits(p); if (s === 1) { spot[0] = Math.max(60, Math.min(W - 80, p.x)); spot[1] = Math.max(190, p.y); }
    const close = s === 1 || far(w.c) - w.rad < (w.seen ? 30 : 26); if (s > 1) w.seen = close; if (s > 1 && close && !tags[s].on) { tags[s].on = 1; tags[s].classList.remove('pop'); void tags[s].offsetWidth; tags[s].classList.add('pop'); } if (s > 1 && !close) tags[s].on = 0;
    tags[s].classList.toggle('hunter', sim.chaser === s); pin(tags[s], ok && close, p, String(w.eff)); if (s > 1) { const bad = w.eff > me.count, g = far(w.c) - w.rad - me.reach; tags[s].classList.toggle('bad', bad); if (bad && (w.hunting || (s === CHIEF && w.mood === 'chase'))) { if (g < 10) danger = Math.max(danger, 1 - g / 10); if (!ok && g < 34) threats.push([g, w]); } }
  }
  { const el = $('crownmark'), w = sim.frenzy && live && sim.swarms[sim.crown]; let p = null; if (w && w.alive) { const a = w.lead * 3; p = onScreen(P[a], P[a + 1], P[a + 2], sim.crown === 1 ? 2.9 * coatK(w) + .5 : 1.05 * w.size + .5); } const see = !!p && fits(p); el.classList.toggle('hide', !see); if (see) el.style.transform = `translate(${p.x}px,${p.y - 52 + Math.sin(clockT * 7) * 4}px) translate(-50%,-50%)`; }
  const goal = sim.stations.filter(s => s.alive).sort((a, b) => a.need - b.need)[0];
  if (sim.neon && live && !sim.fly) { const m = sim.swarms[1], a = m.lead * 3; for (const c of sim.trains) if (!c.dead && Math.hypot(c.p[0] - sim.P[a], c.p[1] - sim.P[a + 1], c.p[2] - sim.P[a + 2]) < 11) { tell('train', 'Step onto a station to ride the sky train', 2600); break; } }
  { const pl = sim.airport && sim.planes.find(p => p.ph !== 'out'); if (pl) { const p = onScreen(pl.pos[0], pl.pos[1], pl.pos[2], pl.h + 3.2); pin(planeTag, live && fits(p), p, pl.ph === 'unload' ? 'Passengers!' : 'Arrivals'); } else planeTag.classList.add('hide'); }
  { const me = sim.swarms[1], l = me.lead * 3; let q = null, bd = 1e9; if (sim.apoc) for (const d of sim.drops) { const g = Math.hypot(d.p[0] - sim.P[l], d.p[1] - sim.P[l + 1], d.p[2] - sim.P[l + 2]); if (g < bd) { bd = g; q = d; } } if (q) { const p = onScreen(q.p[0], q.p[1], q.p[2], q.h + (q.landed ? 1.4 : 3.2)); pin(dropTag, live && fits(p), p, q.landed ? (q.kind === 'rush' ? 'Speed boost!' : 'Survivors!') : 'Supply drop'); } else dropTag.classList.add('hide'); }
  sim.boosts.forEach((b, i) => { if (i > 2) return; const p = onScreen(...b.p, 3.4), ok = live && b.alive && fits(p); pin(boostTags[i], ok, p, 'Mega!'); if (ok) tell('boost', 'Grab the glowing orb to go mega!', 2400); }); for (let i = sim.boosts.length; i < 3; i++) boostTags[i].classList.add('hide');
  for (let s = 2; s < SW; s++) { const w = sim.swarms[s], el = peeks[s], king = !!sim.frenzy && sim.crown === s; if (!sim.arrived) { el.classList.add('hide'); continue; } const v = [w.c[0] - you[0], w.c[1] - you[1], w.c[2] - you[2]], g = Math.hypot(...v) - w.rad, a = w.lead * 3, p = onScreen(P[a], P[a + 1], P[a + 2], 1.6); if (!live || !w.alive || (!king && g > 46) || (!king && g < 4) || fits(p)) { el.classList.add('hide'); continue; }
    let dx = v[0] * Rt.x + v[1] * Rt.y + v[2] * Rt.z, dy = -(v[0] * F.x + v[1] * F.y + v[2] * F.z); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const cx = W / 2, cy = (H + 230) / 2, k = Math.min(dx ? (dx > 0 ? W - 34 - cx : cx - 34) / Math.abs(dx) : 1e9, dy ? (dy > 0 ? H - 44 - cy : cy - 232) / Math.abs(dy) : 1e9);
    el.classList.remove('hide'); el.style.transform = `translate(${cx + dx * k}px,${cy + dy * k}px) translate(-50%,-50%)`; el.style.background = sim.racers[s - 2] ? sim.racers[s - 2].color : '#20264f'; el.classList.toggle('king', king); el.classList.toggle('bad', w.eff > me.count); say(el.lastChild, String(w.eff)); el.firstChild.style.transform = `rotate(${Math.atan2(dy, dx) * 180 / Math.PI + 90}deg)`; el.style.opacity = g > 36 && !king ? .75 : 1; }
  sim.stations.forEach((st, i) => { const p = onScreen(...st.p, 3.1); pin(tags[SW + i], live && st.alive && fits(p), p, me.count >= st.need ? CAPTURE : String(st.need)); tags[SW + i].style.opacity = me.count >= st.need ? '' : '.5'; });
  const home = sim.pads.slice().sort((a, b) => far(a.p) - far(b.p))[0], hp = onScreen(...home.p, 0), hideHome = !live || me.carry < 5 || (hp.seen && hp.x > W * .05 && hp.x < W * .95 && hp.y > 190 && hp.y < H - 20);
  if (hideHome) ways[0].classList.add('hide'); else point(ways[0], home.p); ways[0].classList.toggle('full', me.carry >= me.limit);
  const gp = goal && onScreen(...goal.p, 0); if (live && goal && !(gp.seen && gp.x > 0 && gp.x < W && gp.y > 170 && gp.y < H)) point(ways[1], goal.p); else ways[1].classList.add('hide'); ways[1].classList.toggle('full', !!goal && me.count >= goal.need); ways[1].style.opacity = goal && me.count < goal.need ? '.5' : '';
  threats.sort((a, b) => a[0] - b[0]); for (let i = 0; i < 3; i++) if (threats[i]) point(ways[2 + i], threats[i][1].c, String(threats[i][1].eff)); else ways[2 + i].classList.add('hide');
  $('edge').style.opacity = (danger * .8).toFixed(2); $('edge').style.color = Math.sin(clockT * 11) > 0 ? '#ff2a3c' : '#ff9a1f';
  if (danger > .15 && (siren -= dt) < 0) { siren = .42; note(620, 0, .2, 'sine', .05, 840); note(840, .2, .2, 'sine', .05, 620); }
  if ((slow -= dt) > 0) return; slow = .32; if (plus) { shout('+' + plus); plus = 0; const c = $('count'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
  const full = me.carry >= me.limit; say($('count'), String(me.count));
  { const g = $('megabar'), m = me.mega || 0; g.classList.toggle('hide', !(m > 0) || !live); if (m > 0) { say(g.children[1], String(Math.ceil(m))); g.lastElementChild.firstElementChild.style.width = (m / sim.TUNE.mega.time * 100).toFixed(1) + '%'; g.classList.toggle('low', m < 5); } }
  { const left = Math.max(0, sim.TUNE.time - sim.t), el = $('timer'); $('clock').classList.toggle('frenzy', !!sim.frenzy && live); $('clock').classList.toggle('rush', !!sim.rush && live); say(el, clock(Math.ceil(left))); $('clock').classList.toggle('low', left < 30); $('clock').classList.toggle('tick', left < 10.5 && left > 0); if (live && left < 10.5 && Math.ceil(left) !== tickAt) { tickAt = Math.ceil(left); note(left < 4 ? 1320 : 990, 0, .06, 'sine', .08); } }
  say($('held'), full ? 'Full!' : sim.rush ? `${Math.max(0, me.carry)}` : `${Math.max(0, me.carry)}/${me.limit}`); $('mine').classList.toggle('full', full); $('mine').classList.toggle('rush', !!sim.rush); { const [a, b] = $('load').children, f = Math.min(1, me.belly / me.limit); a.style.width = Math.max(0, Math.min(1, me.carry / me.limit) - f) * 100 + '%'; b.style.width = f * 100 + '%'; } if (full) tell('full', 'Full! Run back to your ship', 2600);
  const rows = sim.stations.map(q => q.alive ? [me.count >= q.need ? 'ready' : '', String(q.need)] : ['out', 'Ours']), gb = $('goals'); while (gb.children.length < 3) { const e = document.createElement('span'); e.innerHTML = SHIELD('#2196ff', 14) + '<b style="display:contents"></b>'; gb.append(e); }
  [...gb.children].forEach((e, i) => { const q = rows[i]; e.style.display = q ? '' : 'none'; if (!q) e.classList.add('hide'); else { e.className = q[0]; say(e.lastElementChild, q[1]); } });
  const order = []; for (let s = 1; s < SW; s++) if (sim.swarms[s].alive) order.push(s); order.sort((a, b) => sim.swarms[b].count - sim.swarms[a].count || a - b);
  if (!sim.over) lastStand = order.filter(q => q < CHIEF).map(q => [q, sim.swarms[q].count]); const place = order.indexOf(1) + 1, list = order.slice(0, 5); if (place > 5) list[4] = 1; const box = $('ranks'); box.classList.toggle('wait', !sim.arrived); while (box.children.length < 5) { const li = document.createElement('li'); li.append(document.createElement('i'), document.createElement('span'), Object.assign(document.createElement('b'), { className: 'n' })); box.append(li); }
  [...box.children].forEach((li, i) => { const s = list[i]; li.className = !s ? 'hide' : (s === 1 ? 'me' : '') + (sim.frenzy && sim.crown === s ? ' king' : ''); if (!s) return; li.style.setProperty('--c', s === 1 ? '#22d450' : s === CHIEF ? '#ff2d4a' : sim.racers[s - 2].color); say(li.children[0], String(order.indexOf(s) + 1)); say(li.children[1], s === CHIEF ? 'Boss' : nameOf(s)); li.children[1].className = nameOf(s).length > 7 ? 'long' : ''; say(li.children[2], String(sim.swarms[s].count)); });
  /* shout about who is winning, but not too often */
  if (live && !sim.frenzy && sim.arrived && sim.t > 24 && order[0] !== leader && clockT - leadT > 5) { if (leader || order[0] === 1) toast(order[0] === 1 ? "You're in the lead!" : `${nameOf(order[0])} takes the lead!`, 1600); leader = order[0]; leadT = clockT; }
}
const banner = (title, text) => { const b = $('bonus'); b.children[0].textContent = title; b.children[1].textContent = text; b.classList.add('on'); clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.remove('on'), 2600); };
const tell = (k, t, ms) => { if (!told[k]) { told[k] = 1; toast(t, ms); } };
const FOOD = { apron: 'parked planes', dino: 'the dinosaur set', haunted: 'the haunted house', ufo: 'the UFO set', premiere: 'the cinema', wreck: 'burnt-out cars', rubble: 'rubble piles', oildrum: 'toxic barrels', tyres: 'tyre piles', firebarrel: 'fire barrels', deadlamp: 'lamp posts', deadtree: 'dead trees', wreckbus: 'buses', crater: 'craters', chair: "directors' chairs", camera: 'cameras', buggy: 'golf buggies', palm: 'palm trees', tram: 'trams', wtower: 'water towers', lamp: 'lamp posts', flat: 'flats', fountain: 'fountains', towerA: 'tower blocks', bus: 'buses', cart: 'hot dog carts', cup: 'the giant coffee', wall: 'walls', car: 'cars', tree: 'trees', donut: 'the giant doughnut', hut: 'houses' };

const mark = (who, text, cls) => { const w = sim.swarms[who], a = w.lead * 3, q = onScreen(sim.P[a], sim.P[a + 1], sim.P[a + 2], w.size * 1.1 + 1.9); if (!q.seen) return; const d = document.createElement('div'); d.className = 'mark ' + cls; d.textContent = text; d.style.left = Math.max(30, Math.min(W - 40, q.x)) + 'px'; d.style.top = Math.max(230, q.y - 62) + 'px'; $('marks').append(d); setTimeout(() => d.remove(), 900); };
let fullT = -9, busyCops = 0, clashT = 0; const clash = p => { const t = performance.now(); if (t - clashT < 70) { plus++; return; } clashT = t; shake = Math.max(shake, .07); const q = onScreen(...p, 1.2); if (!q.seen) return; const d = document.createElement('div'); d.className = 'plus hit'; d.textContent = '+1'; d.style.left = q.x + 'px'; d.style.top = q.y + 'px'; $('marks').append(d); setTimeout(() => d.remove(), 600); }; const sim_shadowOff = (i, n = 1) => shadows.instanceMatrix.array.fill(0, i * 16, (i + n) * 16 - 1);
function tick(dt) {
  if (!sim) return;
  if (mode === 'fly') journey(dt);
  if (mode === 'intro' && intro) introStep(dt);
  if (mode === 'play') {
    let x = 0, y = 0; for (const k of keys) { x += KEY[k][0]; y += KEY[k][1]; } if (x || y) { const l = Math.hypot(x, y); aim = [x / l, y / l]; }
    if (aim && !sim.over) sim.steer([Rt.x * aim[0] + F.x * aim[1], Rt.y * aim[0] + F.y * aim[1], Rt.z * aim[0] + F.z * aim[1]]);
  }
  if (mode !== 'rest' && mode !== 'menu' && mode !== 'crew' && mode !== 'fly' && mode !== 'intro') { const n = dt > .02 ? 2 : 1; for (let i = 0; i < n; i++) sim.step(dt / n); }
  for (const e of sim.events) {
    const at = u => [sim.P[u * 3], sim.P[u * 3 + 1], sim.P[u * 3 + 2]], k = e.type;
    if (k === 'catch' && e.to === 1) { if (e.from > 1) RS.stolen++; else RS.caught++; }
    if (k === 'wipe' && e.by === 1) RS.crews++;
    if (k === 'gulp' && e.who === 1 && coach) coach.gulped = 1;
    if (k === 'catch') { if (e.to === 1) { const won = e.from > 1; burst(...at(e.unit), won ? 5 : 4 + e.unit % 2, won ? 6 : 3, won ? 1.15 : .8); if (won) clash(at(e.unit)); else plusOne(at(e.unit)); popSound(); } else if (sim.arrived && busyCops++ % 3 === 0) burst(...at(e.unit), 6, 2, .6); }
    else if (k === 'loose' && e.from === 1 && mode === 'play') { plusOne(at(e.unit), 1); if (!told.stray) { told.stray = 1; feed('Stragglers snap out of it! Keep your crowd together'); } note(300, 0, .18, 'sine', .05, 180); }
    else if (k === 'gulp') { if (e.who > 1 && !sim.arrived) continue; ghosts.push({ t: 0, s: e.who, p: [e.x, e.y, e.z] }); if (e.who === 1) { const n = sim.swarms[1].gave % 20; const q = performance.now(); if (q - (window.gulpT || 0) > 45) { window.gulpT = q; note(330 + n * 24, 0, .14, 'sine', .08, 700 + n * 35); hiss(0, .12, 2200 + n * 90, 2, .025, 5200); } buzz(9); } }
    else if (k === 'eat' && e.prop.signs) { for (const q of e.prop.signs) if (q.mesh) { stand(q.mesh.instanceMatrix.array, q.at, q.x, q.y, q.z, 1, 0, 0, 0, 0, 0, 0); q.mesh.instanceMatrix.needsUpdate = true; } }
    if (k === 'eat' && e.who > 1) { bites.push({ t: 0, p: e.prop, who: e.who }); if (e.prop.shade !== undefined) sim_shadowOff(e.prop.shade, e.prop.kind === 'wall' ? 3 : 1); }
    else if (k === 'eat') { const p = e.prop, big = e.worth > 4; if (p.box || big) { const sd = punch[punchSide] < .3 ? 1 - punchSide : punchSide; if (punch[sd] >= .3) { punch[sd] = 0; punchSide = 1 - sd; } } bites.push({ t: 0, p }); if (p.shade !== undefined) sim_shadowOff(p.shade, p.kind === 'wall' ? 3 : 1); burst(p.x, p.y, p.z, { tree: 8, pine: 8, donut: 7, wall: 3 }[p.kind] ?? 5, big ? 16 : 6, big ? 1.4 : 1); if (big) { hiss(0, .5, 900, .7, .22, 160, 'lowpass'); note(100, 0, .45, 'sine', .26, 38); } else { hiss(0, .1, 1500, 1.4, .12, 700); note(170, 0, .1, 'sine', .12, 80); } buzz(big ? 35 : 12); if (p.box || big) tell('belly', 'Buildings fill you up! Drop them off too', 2600); if (big) { shake = Math.max(shake, .22); shout('+' + e.worth); } else plus += e.worth; }
    else if (k === 'arrive') { if (!window.arrivedT || clockT - window.arrivedT > 5) { window.arrivedT = clockT; [0, .32, .64, .96].forEach((t, j) => note(j % 2 ? 660 : 880, t, .28, 'square', .05)); buzz([30, 60, 30]); } burst(...at(sim.swarms[e.who].lead), 3, 24, 1.3); }
    else if (k === 'faster') { if (e.who === 1) { const sp = Math.round((1 + sim.TUNE.boost * e.n) * 100 - 100); toast(`Milestone ${sim.TUNE.stations[e.n - 1]}! Speed +${sp}%`, 2200); note(440, 0, .35, 'sine', .1, 1320); note(660, .12, .3, 'triangle', .08, 1760); hiss(0, .4, 1200, .8, .06, 4000); buzz([20, 30, 20]); burst(...at(sim.swarms[1].lead), 6, 18, 1.1); } }
    else if (k === 'scream') { if (clockT - (window.screamT || 0) > .7 && Math.hypot(e.x - sim.swarms[1].c[0] * sim.R, e.y - sim.swarms[1].c[1] * sim.R, e.z - sim.swarms[1].c[2] * sim.R) < 40) { window.screamT = clockT; const v = Math.min(.07, .02 + e.n * .004); for (let j = 0; j < Math.min(4, 1 + (e.n / 6 | 0)); j++) { const f0 = 700 + Math.random() * 500; note(f0, j * .09 + Math.random() * .05, .38, 'sawtooth', v, f0 * 1.6); } buzz(10); } }
    else if (k === 'launch') { burst(e.x, e.y, e.z, 4, 34, 1.6); shake = .35; note(90, 0, .35, 'sawtooth', .16, 40); hiss(0, .5, 900, 1, .14, 3200); note(400, .15, .9, 'sine', .08, 1300); buzz([40, 30, 60]); toast('Wheee!', 1300); }
    else if (k === 'board') { note(660, 0, .18, 'sine', .1); note(880, .2, .3, 'sine', .1); hiss(.25, 1.4, 600, .8, .1, 2600); note(70, .3, 1.2, 'sawtooth', .07, 140); buzz([20, 40, 20]); toast('All aboard!', 1300); }
    else if (k === 'land' && e.train) { burst(e.x, e.y, e.z, 2, 18, 1.1); note(880, 0, .16, 'sine', .1); note(660, .18, .3, 'sine', .1); hiss(0, .5, 2000, .8, .08, 500); buzz(25); }
    else if (k === 'land') { burst(e.x, e.y, e.z, 3, 26, 1.3); shake = .25; note(120, 0, .2, 'sine', .16, 60); hiss(0, .2, 500, 1, .1, 200); buzz(35); }
    else if (k === 'noroom') { toast(`Full! Empty out at your ship to swallow ${nameOf(e.who)}`, 2200); const m = $('mine'); m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); note(150, 0, .14, 'sine', .14, 90); buzz(12); }
    else if (k === 'stuffed') { if (clockT - fullT > 1.2) { fullT = clockT; const m = $('mine'); m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); note(130, 0, .12, 'sine', .14, 80); buzz(10); } tell('stuffed', 'Too full to eat! Drop off at your ship', 2400); }
    else if (k === 'reveal') { burst(...at(sim.swarms[1].lead), 3, 40, 1.7); toast(`Cover blown! ${theme.foes || 'The council'} can see you`, 2400); shake = .3; note(160, 0, .3, 'sawtooth', .1, 520); }
    else if (k === 'squad' && e.hard) { toast(`${nameOf(e.who)} is back, and bigger than you!`, 2200); note(150, 0, .3, 'sawtooth', .08, 90); buzz(30); }
    else if (k === 'limit') { toast(`You can carry ${e.limit} now`); [440, 554, 659].forEach((f, i) => note(f, .1 + i * .07, .16, 'triangle', .16)); }
    else if (k === 'clang') { const p = at(e.unit); burst(...p, 0, 3, .9); if (e.by === 1) { note(880 + Math.random() * 240, 0, .07, 'square', .05, 1500); tell('clang', sim.airport ? 'Security trays take two hits!' : `${sim.medieval ? 'Knight' : sim.neon ? 'Robot' : 'SWAT'} shields take two hits!`, 2200); } }
    else if (k === 'loose') burst(...at(e.unit), 0, 2, .7);
    else if (k === 'cured') { burst(...at(e.unit), 6, 3, .8); note(190, 0, .09, 'square', .05, 120); buzz(14); tell('cured', 'Council workers snap your humans out of it!', 2400); }
    else if (k === 'drain') { const w = sim.swarms[e.who]; w.yum = .35; burst(...at(w.lead), e.who === 1 ? 1 : 6, 2, 1.1); if (e.by === 1) popSound(); else if (e.who === 1) { note(150, 0, .1, 'square', .06, 90); buzz(18); } }
    else if (k === 'wipe' && e.who !== 1) { if (e.by !== 1) { toast(`${nameOf(e.by)} swallowed ${nameOf(e.who)}!`, 1500); continue; } shout('Pop!', 1); toast(`You swallowed ${e.who === CHIEF ? theme.boss : nameOf(e.who)}!`); shake = .35; [262, 392, 523].forEach((f, i) => note(f, i * .08, .2, 'triangle', .2)); buzz(60); }
    else if (k === 'spot') { mark(e.who, '!', 'seen'); note(660, 0, .1, 'sine', .09); note(494, .11, .17, 'sine', .09); tell('spot', 'Spotted! Break away or hide', 2400); }
    else if (k === 'giveup') { mark(e.who, 'Puff!', 'puffed'); note(300, 0, .22, 'sine', .1, 130); tell('giveup', 'Lost them! They give up fast', 2400); }
    else if (k === 'radio') tell('radio', "They're calling for backup!", 2200);
    else if (k === 'mega' && e.who > 1) { const w = sim.swarms[e.who]; const y = sim.swarms[1].c; if (Math.hypot(w.c[0] - y[0], w.c[1] - y[1], w.c[2] - y[2]) < 30) { toast(`${nameOf(e.who)} went mega! Keep away`, 2200); note(330, 0, .4, 'sawtooth', .07, 660); } }
    else if (k === 'megaEnd' && e.who > 1) {}
    else if (k === 'chaser') { if (e.who) { toast(`${nameOf(e.who)} is hunting the other crews to catch you!`, 2800); note(196, 0, .35, 'sawtooth', .08, 147); note(147, .3, .45, 'sawtooth', .08, 110); buzz([40, 40, 40]); } }
    else if (k === 'orbs') { toast('Mega orbs have appeared! Find one', 2600); note(784, 0, .15, 'sine', .08); note(1175, .12, .25, 'sine', .08); }
    else if (k === 'mega') { if (RS) RS.mega++; toast('MEGA! Smash buildings for 25 seconds', 2400); burst(e.x, e.y, e.z, 4, 26, 1.6); shake = Math.max(shake, .3); [0, 4, 7, 12, 16].forEach((v, i) => note(392 * 2 ** (v / 12), i * .07, .22, 'triangle', .1)); hiss(0, .7, 300, 1.2, .1, 5000); note(110, 0, .7, 'sine', .2, 220); buzz([50, 30, 80]); }
    else if (k === 'megaEnd') { toast('Back to normal size', 1500); note(330, 0, .3, 'sine', .12, 160); }
    else if (k === 'menu') { const l = e.kinds.filter(q => sim.props.some(p => p.kind === q && !p.gone)).map(q => FOOD[q]).filter(Boolean); if (!l.length) continue; toast(`You can eat ${l.join(' and ')} now!`, 2200); note(523, 0, .12); note(784, .09, .2); }
    else if (k === 'station') { const p = sim.stations[e.id].p; burst(...p, 5, 60, 2.6); burst(...p, 6, 40, 2); shout('Taken over!', 1); shake = .65; note(70, 0, .7, 'sine', .32, 32); hiss(0, .9, 380, .7, .22, 90, 'lowpass'); toast(e.left ? 'Town hall taken over! New landing pad' : 'All town halls taken over!', 2400); [196, 294, 392, 587].forEach((f, i) => note(f, i * .09, .3, 'triangle', .2)); buzz([90, 50, 90, 50, 240]); }
    else if (k === 'dropIn') { const m = sim.swarms[1], l = m.lead * 3, g = Math.hypot(e.x - sim.P[l], e.y - sim.P[l + 1], e.z - sim.P[l + 2]); feed(g < 30 ? 'Supply drop incoming nearby!' : 'A supply drop is on its way down', 2600); note(880, 0, .12, 'square', .04, 660); note(880, .25, .12, 'square', .04, 660); hiss(0, 1.2, 600, .8, .06, 300, 'lowpass'); }
    else if (k === 'dropLand') { burst(e.x, e.y, e.z, 5, 10, 1); note(110, 0, .25, 'sine', .14, 60); }
    else if (k === 'dropGot') { if (e.who === 1) { burst(e.x, e.y, e.z, 5, 30, 1.6); if (e.kind === 'rush') { shout('Speed boost!', 1); [523, 784, 1047].forEach((f, i) => note(f, i * .06, .18, 'triangle', .14)); hiss(0, .6, 2000, .8, .14, 4000); } else { shout('Survivors join you!', 1); [392, 523, 659, 784].forEach((f, i) => note(f, i * .07, .2, 'triangle', .14)); } buzz(40); } else feed(`${nameOf(e.who)} grabbed the supplies`, 1800); }
    else if (k === 'zedBite' && e.who === 1) { tell('zed', 'Zombies nibble small crowds. Grow big enough and you knock them flat!', 3200); if (performance.now() - (window.zedT || 0) > 450) { window.zedT = performance.now(); note(95, 0, .28, 'sawtooth', .07, 70); buzz(18); } }
    else if (k === 'zedDown') { burst(e.x, e.y, e.z, 8, 6, .8); if (e.who === 1) { tell('zedDown', 'Your crowd is big enough to flatten zombies!', 2600); if (performance.now() - (window.zedD || 0) > 160) { window.zedD = performance.now(); note(70, 0, .18, 'sine', .16, 45); } } }
    else if (k === 'spotOn' && e.who === 1) { tell('spot', "You're in the spotlight! Fans are flocking to you", 2800); [784, 988, 1175].forEach((f, i) => note(f, i * .05, .25, 'sine', .07)); burst(e.x, e.y, e.z, 5, 14, 1.2); }
    else if (k === 'tramStop') { const m = sim.swarms[1], l = m.lead * 3; if (Math.hypot(e.x - sim.P[l], e.y - sim.P[l + 1], e.z - sim.P[l + 2]) < 24) { feed('Tour tram! Fresh visitors hopping off', 2000); note(988, 0, .15, 'sine', .1); note(784, .16, .25, 'sine', .1); } }
    else if (k === 'planeIn') { feed('A plane is landing! Be there when the doors open', 2800); hiss(0, 3.2, 300, .8, .12, 900, 'lowpass'); note(110, 0, 3, 'sawtooth', .03, 90); }
    else if (k === 'touchdown') { hiss(0, .5, 3000, .7, .1, 1200); note(80, 0, .3, 'sine', .14, 50); shake = Math.max(shake, .12); }
    else if (k === 'unload') { note(659, 0, .3, 'sine', .12); note(523, .3, .45, 'sine', .12); }
    else if (k === 'takeoff') { hiss(0, 3.5, 400, .8, .14, 1800, 'lowpass'); note(90, 0, 3.5, 'sawtooth', .035, 160); }
    else if (k === 'planeHit') { tell('planeHit', 'Watch out for planes on the runway!', 2400); note(140, 0, .25, 'square', .08, 70); buzz(30); }
    else if (k === 'rush') { banner('Rush hour!', 'No carry limit for the last minute. Grab everyone!'); [392, 523, 659, 784, 1047].forEach((f, i) => { note(f, i * .09, .22, 'square', .07); note(f / 2, i * .09, .22, 'triangle', .14); }); hiss(0, .8, 500, .9, .1, 3600); shake = Math.max(shake, .3); buzz([50, 40, 50, 40, 150]); }
    else if (k === 'gather') { const l = sim.swarms[1].lead * 3; if (sim.swarms[1].alive && Math.hypot(sim.P[l] - e.x, sim.P[l + 1] - e.y, sim.P[l + 2] - e.z) < 26) { burst(e.x, e.y, e.z, 3, 16, 1.1); note(700 + Math.random() * 200, 0, .09, 'sine', .07, 1300); } }
    else if (k === 'frenzy') { banner('Frenzy!', 'Bump the leader to spill their crowd. Biggest crowd at 0:00 wins!'); for (let i = 0; i < 4; i++) { note(520, i * .5, .25, 'sawtooth', .07, 980); note(980, .25 + i * .5, .25, 'sawtooth', .07, 520); } shake = Math.max(shake, .3); buzz([80, 60, 80, 60, 200]); }
    else if (k === 'crown') { if (clockT - crownT > 2.5) { crownT = clockT; feed(e.who === 1 ? "You've got the crown. Run!" : `${nameOf(e.who)} has the crown. Get them!`, 2200); [784, 1047, 1319].forEach((f, i) => note(f, i * .07, .18, 'triangle', .13)); } }
    else if (k === 'spill') { burst(e.x, e.y, e.z, 4, 34, 1.7); note(170, 0, .3, 'sawtooth', .14, 60); hiss(0, .35, 1400, .9, .12, 300); if (e.who === 1) { shake = .5; buzz([60, 30, 90]); feed(`Ouch! ${e.n} of your crowd scattered`, 1800); } else if (e.by === 1) { shake = .35; buzz(50); shout('Spill!', 1); } }
    else if (k === 'end') finish(e.result > 0, e.by, e.why);
  }
  if (coach) document.body.classList.toggle('coachaway', mode !== 'play');
  sim.events.length = 0; frameUp(false, dt); if (mode === 'play') { hud(dt); if (coach) coachStep(dt); } try { if (mode !== 'menu') draw(dt); } catch (err) { logErr('draw', err && err.message, err && err.stack); try { gl.render(scene, cam); } catch (e2) { logErr('render', e2 && e2.message, e2 && e2.stack); } } if (dt > 0) { fps.push(1 / dt); if (fps.length > 120) fps.shift(); }
}
let last = 0, acc = 0, frames = 0, stop = false;
function loop(now) {
  if (stop) return; requestAnimationFrame(loop); const raw = last ? (now - last) / 1000 : .016; last = now; tick(Math.min(raw, .04));
  if (mode === 'play' && raw < .2) { acc += raw; if (++frames === 90) { if (acc / 90 > .0215 && ratio > 1) { ratio = Math.max(1, ratio - .5); size(); } acc = frames = 0; } }   // drop sharpness before dropping frames
}
/* no world is built until you press Play: the menu has its own painted backdrop */
show('menu'); requestAnimationFrame(loop);
window.game = { coach: () => coach, prog, own, wear, tourPlan, tourBegin, rs: () => RS, hypC, punch, coatMesh: coat, shapes, crowd, toon, gl, choose, garrison, takeOff, journeyed: () => fly, snap() { far = 0; frameUp(true); }, get sim() { return sim; }, tick, halt() { stop = true; }, start: () => start(planet), get mode() { return mode; }, steer(a) { aim = a; }, info: gl.info };
