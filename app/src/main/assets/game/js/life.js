// everything that moves by itself: spinning and flashing parts, what flies overhead, weather, lamplight, searchlights and fireworks
/* ---------- parts that move ---------- */
/* a glue() part can carry two extra numbers. The shader reads them, so none of this costs the phone's processor anything (see LIVE in look.js) */
const moved = (parts, swing, pivot) => parts.map(([g, c, t, m]) => [g, c, t, m, swing, pivot]);
const turning = (parts, speed, y = 0) => moved(parts, 15 + speed, y);                       // like a wheel facing the street, around a hub this high
const spinning = (parts, speed, x = 0, z = 0) => moved(parts, 25 + speed, Math.round((x + 1) * 50) * 1000 + Math.round((z + 1) * 50));      // like a top
const cabin = (parts, n, hub, speed) => moved(parts, 35 + speed, n + hub);                  // one of the twelve cabins on a big wheel: goes round but stays upright
const bobbing = (parts, by, phase = 0) => moved(parts, 40 + phase * 9.9, by);
const jetting = (parts, base, phase = 0) => moved(parts, 50 + phase * 9.9, base);           // fountain water, shooting up and dropping back
const waving = (parts, by, phase = 0) => moved(parts, 60 + phase * 9, by);                  // flags
const flapping = (parts, by, speed) => moved(parts, 70 + speed, by);                        // wings
const bulb = (phase = 0) => 4 + (((phase % 1) + 1) % 1) * .94, video = (n = 0) => 5 + (((n % 1) + 1) % 1) * .9;      // tints: a flashing bulb, a video screen
const wall = (w, h, nx, ny) => {                               // a flat rectangle facing the street, cut into squares so colours can run across it
  const P = [], N = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { P.push(-w / 2 + w * i / nx, -h / 2 + h * j / ny, 0); N.push(0, 0, 1); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); return g;
};
const isLive = g => { if (g.live === undefined) { const l = g.attributes.limb.array, t = g.attributes.tint.array; g.live = 0; for (let i = 0; i < t.length && !g.live; i++) if (t[i] > 3.5 || l[i * 2] > 9) g.live = 1; } return g.live; };

/* ---------- overhead: blimps, balloons, planes, birds ---------- */
/* a theme lists them as fly: [{ shape, n, h: height, v: speed, size, flock: how many fly together, shade: shadow size }] */
const FLYERS = [0, 1, 2, 3].map(() => crowd(() => new T.BufferGeometry(), toon(.3, { live: 1 }), 24)), flyShade = caster(blobG, 60, blobMat, LAYER.blob); let flights = [];
flyShade.instanceMatrix.setUsage(T.DynamicDrawUsage);
const anyDir = () => { const z = Math.random() * 2 - 1, a = Math.random() * 6.2832, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; };
function skySetup() {
  flights = []; for (const m of FLYERS) { m.count = 0; m.visible = false; }
  (theme.fly || []).forEach((f, k) => { recast(FLYERS[k], f.shape); for (let i = 0; i < (f.n || 1); i++) { const a = anyDir(), t = vunit(vcross(a, anyDir())); flights.push({ f, m: FLYERS[k], a, t, n: vcross(a, t), at: Math.random() * 6.2832, dir: Math.random() < .5 ? 1 : -1, wob: Math.random() * 9, shift: 0, side: 0, hue: (f.hues ? rgb(f.hues[i % f.hues.length]) : [1, 1, 1]) }); } });
}
/* there is always something crossing the sky ahead: whatever is out of sight round the back of the planet gets sent across */
let stageT = 0;
function sendAcross() {
  const c = [C.x, C.y, C.z], away = flights.filter(w => { const s = Math.sin(w.at), q = Math.cos(w.at); let k = 0; for (let i = 0; i < 3; i++) k += (w.a[i] * q + w.t[i] * s) * c[i]; return k < Math.cos(Math.min(3, 50 / R)); }); if (!away.length || flights.length - away.length >= 4) return;
  const w = away[(Math.random() * away.length) | 0], ahead = (19 + Math.random() * 10) / R, side = (Math.random() - .5) * .5, sg = Math.random() < .5 ? 1 : -1, tilt = (Math.random() - .5) * .8, f = [F.x, F.y, F.z], r = [Rt.x, Rt.y, Rt.z], T = vunit([0, 1, 2].map(k => c[k] * Math.cos(ahead) + (f[k] * Math.cos(side) + r[k] * Math.sin(side)) * Math.sin(ahead))), d = [0, 1, 2].map(k => r[k] * sg + f[k] * tilt), m = d[0] * T[0] + d[1] * T[1] + d[2] * T[2];
  w.a = T; w.t = vunit(vadd(d, T, -m)); w.n = vcross(w.a, w.t); w.at = -(17 + (w.f.v || 2) * 2.5) / R; w.dir = 1; w.shift = w.side = 0;
}
function skyStep(dt) {
  if (flights.length && far < .3 && (stageT -= dt) < 0) { stageT = 2.2; sendAcross(); }
  for (const m of FLYERS) m.count = 0; let ns = 0; const b0 = far < .3 ? 5 / R : 0, c = vunit([C.x - F.x * b0, C.y - F.y * b0, C.z - F.z * b0]), dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (const w of flights) {
    const f = w.f, v = f.v || 2, room = f.room ?? 8; w.at += w.dir * v / (R + f.h) * dt; const s = Math.sin(w.at), q = Math.cos(w.at);
    let p = [0, 1, 2].map(k => w.a[k] * q + w.t[k] * s); const go = [0, 1, 2].map(k => (w.t[k] * q - w.a[k] * s) * w.dir);
    /* it swings round you rather than flying between you and the camera */
    const near = Math.acos(Math.min(1, dot3(p, c))) * R, off = Math.asin(Math.max(-1, Math.min(1, dot3(c, w.n)))) * R, want = near < room * 2.6 ? Math.max(0, room - Math.abs(off)) * Math.min(1, (room * 2.6 - near) / room) : 0;
    if (want && !w.side) w.side = off > 0 ? -1 : 1; if (!want && Math.abs(w.shift) < .1) w.side = 0; w.shift += (w.side * want - w.shift) * Math.min(1, dt * 1.6);
    p = vunit(vadd(p, w.n, w.shift / R)); w.now = p.map(v => v * (R + f.h)); const bank = (w.side * want - w.shift) * .05, h = f.h + Math.sin(clockT * .7 + w.wob) * (f.sway ?? .35);
    for (let i = 0; i < (f.flock || 1); i++) {
      if (w.m.count >= 24) break; const row = Math.ceil(i / 2), sd = i % 2 ? 1 : -1, d = i ? vunit(vadd(vadd(p, w.n, sd * row * (f.gap || 1.6) / R), go, -row * (f.gap || 1.6) * .9 / R)) : p, hr = R + h, k = Math.min(1, (Math.hypot(d[0] * hr - pos.x, d[1] * hr - pos.y, d[2] * hr - pos.z) - 9) / 6); if (k <= .02) continue; const n = w.m.count++, z = (f.size || 1) * k;      // shrinks out of the way if it gets close to the camera
      stand(w.m.instanceMatrix.array, n, d[0] * R, d[1] * R, d[2] * R, ...go, h + (i ? Math.sin(clockT * 1.1 + i * 2 + w.wob) * .15 : 0), z, z); if (bank) tip(w.m.instanceMatrix.array, n, bank * -w.dir); w.m.instanceColor.setXYZ(n, ...w.hue);
      if (f.shade !== 0 && ns < 60) stand(flyShade.instanceMatrix.array, ns++, d[0] * R, d[1] * R, d[2] * R, ...go, 0, (f.shade || 1.4) * k, 1);
    }
  }
  for (const m of FLYERS) sendUp(m); flyShade.count = ns; flyShade.visible = ns > 0; if (ns) flyShade.instanceMatrix.needsUpdate = true;
}

/* ---------- weather ---------- */
/* a cloud of flakes that wraps around you, so a few hundred look like a whole planet of snow.
   weather: { c: colour, c2, n, size, fall: down the way (minus floats up), drift, glow: 1 for sparks } */
const AIR_BOX = 34, flakeU = { mid: { value: new T.Vector3() }, off: { value: new T.Vector3() }, c: { value: new T.Vector3() }, c2: { value: new T.Vector3() }, px: { value: 1 }, clock: clockU, look: { value: [1, 0, 0, 1] }, eye };
const flakes = (() => {
  const n = 900, s = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) s[i] = Math.random(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(s, 3));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: flakeU,
    vertexShader: `uniform vec3 mid; uniform vec3 off; uniform vec3 eye; uniform float px; uniform float clock; uniform vec4 look; varying float al; varying float pick; void main(){ vec3 sway=vec3(sin(clock*.9+position.y*40.),sin(clock*.7+position.z*40.),sin(clock*.8+position.x*40.))*look.y; vec3 p=position*${AIR_BOX}.+off+sway; p=mod(p-mid+${AIR_BOX / 2}.,${AIR_BOX}.)-${AIR_BOX / 2}.+mid; vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float far=length(p-mid), k=.55+.9*fract(position.x*91.7); pick=fract(position.y*57.3); al=smoothstep(${AIR_BOX / 2}.,${AIR_BOX / 2 - 6}.,far)*smoothstep(1.5,5.,-v.z)*mix(1.,.35+.65*step(.45,fract(clock*(.4+pick)+pick*7.)),look.z); gl_PointSize=max(1.5,look.x*k*px/max(1.,-v.z)); }`,
    fragmentShader: 'uniform vec3 c; uniform vec3 c2; uniform vec4 look; varying float al; varying float pick; void main(){ float r=length(gl_PointCoord-.5); if(r>.5) discard; float a=al*look.w*smoothstep(.5,.22,r); gl_FragColor=vec4(mix(c,c2,step(.5,pick)),a); }' }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = 6; scene.add(m); return m;
})();
function airSetup() {
  const w = theme.weather; flakes.visible = !!w && !calm; if (!w) return; flakes.geometry.setDrawRange(0, Math.min(900, w.n || 420)); flakeU.c.value.set(...rgb(w.c || '#ffffff')); flakeU.c2.value.set(...rgb(w.c2 || w.c || '#ffffff')); flakeU.look.value = [w.size || .13, w.drift ?? .4, w.glow ? 1 : 0, w.a ?? .9];
  const blend = w.glow ? T.AdditiveBlending : 1; if (flakes.material.blending !== blend) { flakes.material.blending = blend; flakes.material.needsUpdate = true; }
}
function airStep(dt) {
  const w = theme.weather; if (!w || calm) return; flakes.visible = far < .4; const f = (w.fall ?? 2) * dt; flakeU.off.value.addScaledVector(C, -f).addScaledVector(Rt, (w.wind || 0) * dt); for (const k of ['x', 'y', 'z']) { const q = flakeU.off.value; q[k] = ((q[k] % AIR_BOX) + AIR_BOX) % AIR_BOX; }
  flakeU.mid.value.copy(C).multiplyScalar(R + 6).addScaledVector(F, 3); flakeU.px.value = H * ratio / (2 * Math.tan(cam.fov / 114.6));
}

/* ---------- pools of light on the ground, and a soft glow around each bulb ---------- */
/* light: { kind: [colour, radius of the pool, strength, height of the bulb, size of its glow] } */
const ADD = { transparent: false, blending: 5, blendEquation: 100, blendSrc: 204, blendDst: 201 };
const poolG = new T.CircleGeometry(1, 18); poolG.rotateX(-Math.PI / 2); const lightHue = new T.InstancedBufferAttribute(new Float32Array(1400 * 4), 4), poolLights = new T.InstancedMesh(poolG, new T.ShaderMaterial({ ...ADD, ...FLAT, uniforms: { eye, rad: radU },
  vertexShader: `uniform vec3 eye; uniform float rad; attribute vec4 hue; varying vec2 u; varying vec4 vC; void main(){ vec3 o=instanceMatrix[3].xyz; ${HORIZON} u=position.xz; vC=hue; gl_Position=projectionMatrix*viewMatrix*vec4(normalize((instanceMatrix*vec4(position,1.)).xyz)*rad,1.); }`,
  fragmentShader: 'varying vec2 u; varying vec4 vC; void main(){ float r=length(u), a=1.-smoothstep(0.,1.,r); gl_FragColor=vec4(vC.rgb,vC.a*a*a); }' }), 1400);
poolG.setAttribute('hue', lightHue); poolLights.count = 0; poolLights.frustumCulled = false; poolLights.renderOrder = -1.5; scene.add(poolLights);
const haloG = new T.BufferGeometry(); haloG.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); haloG.setIndex([0, 1, 2, 0, 2, 3]);
const haloHue = new T.InstancedBufferAttribute(new Float32Array(1400 * 4), 4), halos = new T.InstancedMesh(haloG, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { eye },
  vertexShader: 'uniform vec3 eye; attribute vec4 hue; varying vec2 u; varying vec4 vC; void main(){ u=position.xy; vC=hue; vec3 o=instanceMatrix[3].xyz; float s=length(instanceMatrix[0].xyz); vec4 v=viewMatrix*vec4(o,1.); v.xy+=position.xy*s; v.z+=min(.4,s*.5); gl_Position=projectionMatrix*v; }',
  fragmentShader: 'varying vec2 u; varying vec4 vC; void main(){ float r=length(u), a=max(0.,1.-r); gl_FragColor=vec4(vC.rgb*vC.a*(a*a*.8+pow(a,6.)*.6),1.); }' }), 1400);
haloG.setAttribute('hue', haloHue); halos.count = 0; halos.frustumCulled = false; halos.renderOrder = 5; scene.add(halos);
function lightSetup() {
  const L = theme.light || {}; let n = 0, h = 0;
  for (const p of sim.props) { const l = L[p.look] || L[p.kind]; if (!l) continue; const k = p.box || p.sx0 ? 1 : p.size, c = l[0] === 'own' ? rgb(NEONCOL.signs[p.hue || 0]) : rgb(l[0]);
    if (l[1] && n < 1400) { stand(poolLights.instanceMatrix.array, n, p.x, p.y, p.z, ...p.dir, 0, l[1] * k, 1); lightHue.setXYZW(n, c[0], c[1], c[2], l[2]); p.pool = n++; }
    if (l[4] && h < 1400) { stand(halos.instanceMatrix.array, h, p.x, p.y, p.z, ...p.dir, (p.lift || 0) + (p.box ? p.tall * l[3] : p.sy0 ? p.sy0 * l[3] : l[3] * k), l[4] * k, 1); haloHue.setXYZW(h, c[0], c[1], c[2], l[5] ?? .8); p.halo = h++; } }
  /* after dark, your ship and the town halls light up the ground around them too */
  if (nightU.value > .3) for (const [q, c, r] of [[sim.pads[0].p, [.35, 1, .55], 5], ...sim.stations.map(t => [t.p, [1, .8, .5], 4.4])]) if (n < 1400) { stand(poolLights.instanceMatrix.array, n, ...q, q[1], q[2], q[0], 0, r, 1); lightHue.setXYZW(n++, ...c, .3); }
  poolLights.count = n; halos.count = h; poolLights.visible = n > 0; halos.visible = h > 0; poolLights.instanceMatrix.needsUpdate = halos.instanceMatrix.needsUpdate = lightHue.needsUpdate = haloHue.needsUpdate = true;
}
function lightOff(p) { if (p.pool !== undefined) { poolLights.instanceMatrix.array.fill(0, p.pool * 16, p.pool * 16 + 15); poolLights.instanceMatrix.needsUpdate = true; p.pool = undefined; } if (p.halo !== undefined) { halos.instanceMatrix.array.fill(0, p.halo * 16, p.halo * 16 + 15); halos.instanceMatrix.needsUpdate = true; p.halo = undefined; } }

/* ---------- searchlights: search: { kind: [colour, how high it starts, length, how far it swings, width, strength] } ---------- */
const rayG = new T.BufferGeometry(); { const P = [], I = []; for (let j = 0; j <= 8; j++) P.push(-1, j / 8, 0, 1, j / 8, 0); for (let j = 0; j < 8; j++) I.push(j * 2, j * 2 + 1, j * 2 + 3, j * 2, j * 2 + 3, j * 2 + 2); rayG.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); rayG.setIndex(I); }
const rayHue = new T.InstancedBufferAttribute(new Float32Array(48 * 4), 4), rayWay = new T.InstancedBufferAttribute(new Float32Array(48 * 4), 4), rays = new T.InstancedMesh(rayG, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, uniforms: { eye, clock: clockU },
  vertexShader: 'uniform vec3 eye; uniform float clock; attribute vec4 hue; attribute vec4 way; varying vec2 u; varying vec4 vC; void main(){ u=position.xy; vC=hue; vec3 o=instanceMatrix[3].xyz, n=normalize(o), a=normalize(cross(n,vec3(.31,.9,.2))), b=cross(n,a); float t=clock*.42+way.x; vec3 d=normalize(n+(a*sin(t)+b*sin(t*.73+way.x*2.))*way.z), p=o+d*position.y*way.y, s=normalize(cross(d,eye-p)); p+=s*position.x*way.w*(.1+position.y); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
  fragmentShader: 'varying vec2 u; varying vec4 vC; void main(){ float e=1.-abs(u.x), a=e*e*pow(1.-u.y,1.4)*vC.a; gl_FragColor=vec4(vC.rgb*a,1.); }' }), 48);
rayG.setAttribute('hue', rayHue); rayG.setAttribute('way', rayWay); rays.count = 0; rays.frustumCulled = false; rays.renderOrder = 4; scene.add(rays);
function raySetup() {
  const S = theme.search || {}; let n = 0; for (const p of sim.props) { const l = S[p.look] || S[p.kind]; if (!l || n >= 48) continue; const c = rgb(l[0]); stand(rays.instanceMatrix.array, n, p.x, p.y, p.z, ...p.dir, p.box ? p.tall * l[1] : l[1], 1, 1); rayHue.setXYZW(n, c[0], c[1], c[2], l[5] ?? .5); rayWay.setXYZW(n, (n * 2.4) % 6.28, l[2], l[3], l[4]); n++; }
  rays.count = n; rays.visible = n > 0; rays.instanceMatrix.needsUpdate = rayHue.needsUpdate = rayWay.needsUpdate = true;
}

/* ---------- fireworks over the horizon ahead of you ---------- */
const SHELLS = 5, SPARKS = 90, fireU = { S: { value: new Float32Array(SHELLS * 4).fill(9) }, K: { value: new Float32Array(SHELLS * 3).fill(1) }, px: flakeU.px }, FIREC = ['#ffd23f', '#ff4f9a', '#4fd8ff', '#8cff6a', '#b77cff', '#ff7a3d', '#fff4d0'].map(rgb);
const fires = (() => {
  const P = [], N = []; for (let s = 0; s < SHELLS; s++) for (let i = 0; i < SPARKS; i++) { const d = anyDir(), k = i % 3 ? 1 : .55; P.push(d[0] * k, d[1] * k, d[2] * k); N.push(s, Math.random()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('who', new T.BufferAttribute(new Float32Array(N), 2));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: fireU,
    vertexShader: `uniform vec4 S[${SHELLS}]; uniform vec3 K[${SHELLS}]; uniform float px; attribute vec2 who; varying vec4 c; void main(){ int i=int(who.x+.5); vec4 s=S[i]; float t=s.w; vec3 n=normalize(s.xyz), p=s.xyz; float a; if(t<0.){ p+=n*t*11.; a=.08; } else { p+=position*(5.4*(1.-exp(-2.8*t)))-n*t*t*.9; a=(1.-smoothstep(.7,2.,t))*(.55+.45*step(.4,fract(t*9.+who.y*7.))); } if(t>2.1) a=0.; c=vec4(mix(K[i],vec3(1.),.5*(1.-smoothstep(0.,.5,t))),a); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=a>0.?max(2.,.34*px/max(1.,-v.z)):0.; }`,
    fragmentShader: 'varying vec4 c; void main(){ float r=length(gl_PointCoord-.5); if(r>.5) discard; gl_FragColor=vec4(c.rgb*c.a*(1.-r*1.6),1.); }' }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = 4; scene.add(m); return m;
})(), shellAt = Array.from({ length: SHELLS }, (_, i) => -1 - i * .9);
function fireStep(dt) {
  if (!theme.fireworks || calm) { fires.visible = false; return; } fires.visible = true; const S = fireU.S.value, K = fireU.K.value;
  for (let i = 0; i < SHELLS; i++) { const lit = shellAt[i] < 0; shellAt[i] += dt; S[i * 4 + 3] = shellAt[i]; if (lit && shellAt[i] >= 0 && S[i * 4] !== 9) hearBurst([S[i * 4], S[i * 4 + 1], S[i * 4 + 2]]); if (shellAt[i] < 2.2 && S[i * 4] !== 9) continue;
    const out = .72 + Math.random() * .22, side = (Math.random() - .5) * .75, d = [0, 1, 2].map(k => { const a = 'xyz'[k]; return C[a] * Math.cos(out) + (F[a] * Math.cos(side) + Rt[a] * Math.sin(side)) * Math.sin(out); }), h = R + 11 + Math.random() * 7, c = FIREC[(Math.random() * FIREC.length) | 0]; for (let k = 0; k < 3; k++) { S[i * 4 + k] = d[k] * h; K[i * 3 + k] = c[k]; } shellAt[i] = -.7 - Math.random() * 2.2; }
}

/* ---------- all together ---------- */
function lifeSetup() { skySetup(); airSetup(); lightSetup(); raySetup(); }
function lifeStep(dt) { skyStep(dt); airStep(dt); fireStep(dt); orbStep(); }
