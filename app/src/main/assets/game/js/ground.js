// crisp streets, plazas and ponds laid on the globe, painted road marks, and every shadow
/* None of this uses the depth test. It is drawn in a fixed order straight after the globe and before anything that stands on it,
   so flat things can lie exactly on the ground without flickering: streets, then marks, then shadows. */
const LAYER = { ground: -6, road: -5, mark: -4, cast: -3, blob: -2 };
const waveU = { value: [0, 0, 0, -9] }, clockU = { value: 0 }, FLAT = { depthTest: false, depthWrite: false };
const HORIZON = `if(!(dot(normalize(o),eye)>rad+.25)){ gl_Position=vec4(2.,2.,2.,1.); return; }`;      // round the back of the planet

/* ---------- streets ---------- */
/* what each stretch is: 0 paving slabs, 1 road, 2 water, 3 plain edge, 4 plaza, 5 glowing line, 6 cobbles */
const STREET = { slab: 0, road: 1, water: 2, plain: 3, plaza: 4, glow: 5, cobble: 6 };
const streetMat = new T.ShaderMaterial({ ...FLAT, uniforms: { sun, eye, night: nightU, wave: waveU, clock: clockU, slime: { value: new T.Vector3(...LAND[1]) } },
  vertexShader: 'attribute vec3 tone; attribute vec3 kind; varying vec3 vT; varying vec3 vK; varying vec3 vP; void main(){ vT=tone; vK=kind; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
  fragmentShader: LIT.replace('varying vec3 vC;', '') + `uniform vec4 wave; uniform float clock; uniform vec3 slime; varying vec3 vT; varying vec3 vK; varying vec3 vP;
  void main(){ NK=night; vec3 c=vT; float k=vK.z;
    if(k<.5){ vec2 g=abs(fract(vK.xy/1.02)-.5); c*=1.-.1*smoothstep(.44,.475,max(g.x,g.y)); }
    else if(k<1.5){ c*=1.+.035*sin(vP.x*.9+vP.y*.7)*sin(vP.z*.8-vP.y*.5)+.02*sin(vP.x*8.3+sin(vP.y*7.1))*sin(vP.z*7.9+sin(vP.x*6.1)); }
    else if(k<2.5){ float r=length(vK.xy), a=sin(vP.x*2.7+clock*1.2)*sin(vP.z*3.1-clock)+sin(vP.y*3.4+clock*.8)*.6; c*=1.+.07*a; c=mix(c,vec3(1.),.75*smoothstep(1.15,1.3,a)); c=mix(c,vec3(1.),.6*smoothstep(.87,.91,r+.018*sin(clock*1.6+atan(vK.y,vK.x)*5.))); }
    else if(k>5.5){ vec2 q=vK.xy*vec2(1.5,1.9); q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5), j=floor(q); c*=1.-.15*smoothstep(.34,.47,max(f.x,f.y)); c*=.95+.1*fract(sin(dot(j,vec2(12.9,78.2)))*43.7); }
    else if(k>3.5&&k<4.5){ float r=length(vK.xy), a=atan(vK.y,vK.x)*16./6.2832, f=abs(fract(r/.95)-.5); c*=1.-.09*smoothstep(.43,.475,f)-.09*smoothstep(.5-.05/max(r*.39,.05),.5,abs(fract(a)-.5))*step(.95,r); c=mix(c,c*vec3(.9,.86,.94),step(.5,fract(r/3.8))*.6); }
    c=mix(c,slime,1.-smoothstep(wave.w-1.6,wave.w,distance(vP,wave.xyz)));
    gl_FragColor=vec4(k>4.5&&k<5.5?c:lit(c,normalize(vP),vP,.5),1.); }` });
const streetMesh = new T.Mesh(new T.BufferGeometry(), streetMat); streetMesh.frustumCulled = false; streetMesh.renderOrder = LAYER.road; scene.add(streetMesh);
const vadd = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vunit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const vside = d => vunit(vcross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
function buildStreets(sim, theme) {
  const P = [], C = [], K = [], I = [], net = sim.net, hex = h => rgb(h), road = hex(theme.road), pave = hex(theme.pave || '#dcdde8'), kerb = hex(theme.kerb || '#a9adc0'), plaza = hex(theme.plaza || theme.pave || '#dcdde8'), water = hex(theme.water), rim = hex(theme.rim || '#e9e3d2'), walk = theme.walk ?? .74, lane = theme.lane ?? .34;
  const put = (d, l, c, k) => { const q = vunit(d); P.push(q[0] * R, q[1] * R, q[2] * R); C.push(c[0], c[1], c[2]); K.push(k[0], k[1], k[2]); return P.length / 3 - 1; };
  const ribbon = (A, B, g, w, c, kind) => {
    const n = Math.max(1, Math.ceil(g / 2.2)); let last = null;
    for (let i = 0; i <= n; i++) { const f = i / n, m = vunit([0, 1, 2].map(k => A[k] + (B[k] - A[k]) * f)), t = vunit([0, 1, 2].map(k => B[k] - A[k])), s = vunit(vcross(m, t)), a = put(vadd(m, s, w / R), w, c, [f * g, w, kind]), b = put(vadd(m, s, -w / R), w, c, [f * g, -w, kind]); if (last) I.push(last[0], last[1], a, last[1], b, a); last = [a, b]; }
  };
  const disc = (d, r, c, kind, unit = 1, n = 22) => { const u = vside(d), w = vcross(d, u), mid = put(d, 0, c, [0, 0, kind]), e = []; for (let i = 0; i < n; i++) { const a = i / n * 6.28318, x = Math.cos(a), y = Math.sin(a); e.push(put(vadd(vadd(d, u, x * r / R), w, y * r / R), 0, c, [x * r / unit, y * r / unit, kind])); } for (let i = 0; i < n; i++) I.push(mid, e[i], e[(i + 1) % n]); };
  if (net) {
    const wide = net.nodes.map(() => [0, 0]);                 // the widest road and pavement that meet at each junction
    for (const e of net.segs) for (const k of [e.a, e.b]) { const p = e.hw + (e.kind === 'lane' ? lane : walk); if (e.hw > wide[k][0]) wide[k][0] = e.hw; if (p > wide[k][1]) wide[k][1] = p; }
    for (const i of net.round) { wide[i][0] = 3.7; wide[i][1] = 3.7 + walk; }
    const pass = (extra, c, kind) => { for (const e of net.segs) ribbon(net.nodes[e.a].d, net.nodes[e.b].d, e.g, e.hw + extra(e), c, kind); net.nodes.forEach((q, i) => { if (wide[i][0]) disc(q.d, extra(null, i), c, kind, 1, wide[i][0] > 3 ? 30 : 18); }); };
    for (const s of sim.stations) disc(s.d, 5, kerb, STREET.plain, 1, 32);
    for (const c of sim.open) disc(c.d, 4.62, kerb, STREET.plain, 1, 32);
    for (const w of sim.runways) for (let q = -2; q < w.L + 2; q += 2) ribbon(PlanetSim.rwPt(w, q), PlanetSim.rwPt(w, q + 2.05), 2, 3.05, hex(theme.runway?.[0] || '#ffffff'), STREET.plain);
    pass((e, i) => e ? (e.kind === 'lane' ? lane : walk) : wide[i][1], pave, theme.dirt ? STREET.plain : STREET.slab);
    if (!theme.dirt) pass((e, i) => e ? .09 : wide[i][0] + .09, kerb, theme.kerbGlow ? STREET.glow : STREET.plain);
    pass((e, i) => e ? 0 : wide[i][0], road, theme.cobble ? STREET.cobble : STREET.road);
    for (const s of sim.stations) disc(s.d, 4.8, plaza, STREET.plaza, 1, 32);
    for (const c of sim.open) disc(c.d, 4.4, plaza, STREET.plaza, 1, 32);
    for (const w of sim.runways) for (let q = -2; q < w.L + 2; q += 2) ribbon(PlanetSim.rwPt(w, q), PlanetSim.rwPt(w, q + 2.05), 2, 2.82, hex(theme.runway?.[1] || '#4a4f5c'), STREET.road);
  }
  for (const p of sim.ponds) { disc(p.d, p.r + .52, rim, STREET.plain, 1, 28); disc(p.d, p.r + .24, water, STREET.water, p.r + .24, 28); }
  const g = new T.BufferGeometry(), at = (n, a, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)); at('position', P, 3); at('tone', C, 3); at('kind', K, 3); g.setIndex(I);
  streetMesh.geometry.dispose(); streetMesh.geometry = g;
}

/* ---------- shadows ---------- */
/* a building's shadow is a plain box pushed flat onto the ground, away from the sun. The stencil makes sure no spot is darkened twice. */
const SHADE = { transparent: false, blending: 5, blendEquation: 100, blendSrc: 204, blendDst: 205, stencilWrite: true, stencilRef: 1, stencilFunc: 517, stencilFail: 7680, stencilZFail: 7680, ...FLAT };      // custom blend, "not equal 1"
const shadeC = { value: [.1, .09, .34, .34] };
const castMat = new T.ShaderMaterial({ ...SHADE, stencilZPass: 7681, side: 2, uniforms: { sun, eye, rad: radU, shade: shadeC },
  vertexShader: `uniform vec3 sun; uniform vec3 eye; uniform float rad; void main(){ vec3 o=instanceMatrix[3].xyz; ${HORIZON} vec3 p=(instanceMatrix*vec4(position,1.)).xyz; float r=length(p); vec3 u=p/r; p-=sun*(max(0.,r-rad)/max(dot(sun,u),.42)); gl_Position=projectionMatrix*viewMatrix*vec4(normalize(p)*rad,1.); }`,
  fragmentShader: 'uniform vec4 shade; void main(){ gl_FragColor=shade; }' });
const blobMat = new T.ShaderMaterial({ ...SHADE, stencilZPass: 7680, uniforms: { sun, eye, rad: radU, shade: shadeC },
  vertexShader: `uniform vec3 sun; uniform vec3 eye; uniform float rad; varying vec2 u; void main(){ vec3 o=instanceMatrix[3].xyz; ${HORIZON} u=position.xz; vec3 n=normalize(o), t=sun-n*dot(sun,n); float s=length(instanceMatrix[0].xyz); gl_Position=projectionMatrix*viewMatrix*vec4((instanceMatrix*vec4(position,1.)).xyz-t*s*.42,1.); }`,
  fragmentShader: 'uniform vec4 shade; varying vec2 u; void main(){ gl_FragColor=vec4(shade.rgb,shade.a*1.05*smoothstep(1.,.5,length(u))); }' });
const boxCast = new T.BoxGeometry(2, 1, 2); boxCast.translate(0, .5, 0);
const discCast = new T.CircleGeometry(1, 9); discCast.rotateX(-Math.PI / 2); discCast.translate(0, 1, 0);
const drumCast = new T.CylinderGeometry(1, 1, 1, 10, 1); drumCast.translate(0, .5, 0);
const caster = (g, n, mat, order) => { const m = new T.InstancedMesh(g, mat, n); m.count = 0; m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; };
const boxCasts = caster(boxCast, 2400, castMat, LAYER.cast), discCasts = caster(discCast, 2200, castMat, LAYER.cast), drumCasts = caster(drumCast, 400, castMat, LAYER.cast), CASTS = { box: boxCasts, disc: discCasts, drum: drumCasts };
const blobG = new T.CircleGeometry(1, 14); blobG.rotateX(-Math.PI / 2);
const propBlobs = caster(blobG, 2400, blobMat, LAYER.blob), shadows = caster(blobG, 1900, blobMat, LAYER.blob); shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);
/* which simple shape stands in for each thing, and how big it is next to the real one: [shape, width, height, depth] */
const CAST = { towerC: ['drum', 1, 1, 1], keep: ['drum', 1, 1.4, 1], ctower: ['drum', .55, 1, .55], carousel: ['drum', 1, .9, 1], helter: ['drum', .6, 1, .6], teacups: ['drum', .95, .5, .95], drop: ['box', .3, 1, .3], mast: ['box', .2, 1, .2], rocket: ['drum', .34, 1, .34], wheel: ['disc', 0, 0, 0], arena: ['drum', 1, .8, 1], ufo: ['drum', .85, .7, .85], dino: ['box', .3, .8, .85], hill: ['drum', .8, .8, .8], galleon: ['box', .55, 1, .75], premiere: ['box', .95, .85, .5], haunted: ['box', .7, .85, .55], ruinC: ['box', .95, .4, .95], house: ['box', 1.02, .78, 1.02], tudor: ['box', 1.05, 1.5, 1.05], castle: ['box', .9, .8, .9] };
const LOOSE = { tree: [['disc', .86, 1.35]], pine: [['disc', .74, .75], ['disc', .4, 1.7]], palm: [['disc', .72, 2], ['box', .05, 1.9, .05]], lamp: [['box', .045, 2.15, .045]], torch: [['box', .04, 1.4, .04]], deadlamp: [['box', .045, 1.6, .045]], deadtree: [['box', .06, 1.6, .06], ['disc', .3, 1.4]], car: [['box', .46, .62, .84]], bus: [['box', .54, 1.12, 1.66]], wreck: [['box', .46, .6, .8]], wreckbus: [['box', .54, 1, 1.66]], tram: [['box', .5, 1.1, 1.6]], buggy: [['box', .34, .92, .5]], wagon: [['box', .36, .75, .55]], cart: [['box', .36, .6, .26], ['disc', .6, 1.4]], fountain: [['drum', 1.4, .3, 1.4]], island: [['drum', 1.36, .3, 1.36], ['disc', .72, 1.5]], cup: [['drum', 1.15, 2.7, 1.15]], wtower: [['drum', .66, 2.1, .66]], fueltruck: [['box', .32, .78, .75]], bagtrain: [['box', .24, .45, 1.4]], balloons: [['disc', .3, 1.5]], post: [['box', .06, 1, .06]] };
function castStart() { for (const k in CASTS) CASTS[k].count = 0; propBlobs.count = 0; shadeC.value = theme.shade || (theme.night ? [.02, .01, .14, .42] : [.1, .09, .34, .32]); }
function castShape(shape, x, y, z, f, lift, sx, sy, sz) { const m = CASTS[shape], n = m.count; if (n >= m.instanceMatrix.count) return null; stand(m.instanceMatrix.array, m.count++, x, y, z, ...f, lift, sx, sy, sz); return [m, n]; }
function castFor(p, f) {
  p.cast = [];
  if (p.box) { const c = CAST[p.kind] || ['box', 1, 1, 1]; if (c[0] === 'disc') { const b = castShape('box', p.x, p.y, p.z, f, 0, p.sx, .12, .12), a = castShape('box', p.x, p.y, p.z, f, p.sy * .42, p.sx * .9, .1, .1); if (a) p.cast.push(a); if (b) p.cast.push(b); } else { const c0 = castShape(c[0], p.x, p.y, p.z, f, 0, p.sx * c[1], p.sy * c[2], p.sz * c[3]); if (c0) p.cast.push(c0); } }
  else if (LOOSE[p.kind]) for (const [shape, w, h, d = w] of LOOSE[p.kind]) { const c = castShape(shape, p.x, p.y, p.z, f, 0, w * (p.size || 1), h * (p.sy0 || p.size || 1), d * (p.size || 1)); if (c) p.cast.push(c); }
}
function castOff(p) { for (const [m, n] of p.cast || []) { m.instanceMatrix.array.fill(0, n * 16, n * 16 + 15); m.instanceMatrix.needsUpdate = true; } p.cast = null; lightOff(p); if (p.shade !== undefined) { propBlobs.instanceMatrix.array.fill(0, p.shade * 16, (p.shade + (p.kind === 'wall' ? 3 : 1)) * 16 - 1); propBlobs.instanceMatrix.needsUpdate = true; } }
function castDone() { for (const m of [boxCasts, discCasts, drumCasts, propBlobs]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; } }

/* ---------- the sky ---------- */
const skyU = { top: { value: new T.Vector3() }, low: { value: new T.Vector3() }, cloud: { value: [0, 0, 0, 0] }, aur: { value: [0, 0, 0, 0] }, clock: clockU, eye, rad: radU, orb: { value: [0, 1, 0, 0] }, orbC: { value: [1, 1, 1, 0] }, orbM: { value: 0 }, orbB: { value: new T.Vector3() } };
{
  const m = new T.Mesh(new T.IcosahedronGeometry(850, 3), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU,
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*viewMatrix*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `uniform vec3 top; uniform vec3 low; uniform vec4 cloud; uniform vec4 aur; uniform float clock; uniform vec3 eye; uniform float rad; uniform vec4 orb; uniform vec4 orbC; uniform float orbM; uniform vec3 orbB; varying vec3 d;
    void main(){ vec3 n=normalize(d-eye), e=normalize(eye); float h=acos(clamp(-dot(n,e),-1.,1.))-asin(rad/length(eye)); float k=smoothstep(0.,.95,h); vec3 c=mix(low,top,k);
      if(orb.w>.001){ float o=acos(clamp(dot(n,orb.xyz),-1.,1.)), in1=smoothstep(orb.w,orb.w*.975,o); vec3 u=normalize(e-orb.xyz*dot(e,orb.xyz)), r=cross(u,orb.xyz); vec2 v=vec2(dot(n,r),dot(n,u))/sin(orb.w); vec3 oc=mix(orbB,orbC.rgb,smoothstep(-.9,.7,v.y));
        if(orbM>.5&&orbM<1.5){ float m=smoothstep(.24,.2,length(v-vec2(.38,.34)))+smoothstep(.15,.12,length(v-vec2(-.1,.62)))+smoothstep(.31,.27,length(v-vec2(-.42,-.12)))+smoothstep(.13,.1,length(v-vec2(.16,-.1)))+smoothstep(.2,.16,length(v-vec2(.3,-.55)))+smoothstep(.1,.07,length(v-vec2(-.5,.42))); oc*=1.-.13*min(m,1.); oc*=.82+.18*smoothstep(1.,.4,length(v-vec2(.12,.12))); }
        if(orbM>2.5){ float g=smoothstep(.36,.3,length((v-vec2(-.34,.36))*vec2(1.,1.35)))+smoothstep(.26,.2,length((v-vec2(-.1,-.22))*vec2(1.5,.8)))+smoothstep(.3,.24,length((v-vec2(.52,.12))*vec2(1.1,.8)))+smoothstep(.2,.15,length(v-vec2(.3,.62)))+smoothstep(.17,.12,length(v-vec2(-.72,-.18))); oc=mix(oc,mix(vec3(.12,.42,.2),vec3(.3,.8,.36),smoothstep(-.8,.7,v.y)),min(g,1.)); float cl=smoothstep(.1,.05,abs(v.y-.12-.1*sin(v.x*5.)))*smoothstep(.75,.4,abs(v.x+.1))+smoothstep(.08,.04,abs(v.y+.5-.07*sin(v.x*6.+1.)))*smoothstep(.6,.3,abs(v.x-.15)); oc=mix(oc,vec3(1.),min(cl,1.)*.75); }
        if(orbM>1.5&&orbM<2.5) in1*=1.-step(v.y,.22)*step(fract(v.y*5.4+.05),.14+.42*clamp(.22-v.y,0.,1.));
        c+=orbC.rgb*orbC.a*exp(-max(0.,o-orb.w)*5.5)*(1.-in1*.8); c=mix(c,oc,in1); }
      vec3 q=n*3.1; float a=sin(q.x*1.7+sin(q.y*2.1+clock*.02)*1.3)+sin(q.y*2.3+sin(q.z*1.9)*1.6)+sin(q.z*2.7+sin(q.x*2.9+clock*.015)*1.1), b=sin(q.x*7.+a*2.)*sin(q.y*6.1-a)*sin(q.z*6.7+a*1.3);
      c=mix(c,cloud.rgb,cloud.a*smoothstep(.35,1.9,a+b*.7)*(1.-.45*k));
      if(aur.a>0.){ float w=sin(q.x*2.2+sin(q.z*1.4+clock*.22)*1.8+clock*.1), v=exp(-pow((w)*2.6,2.))*(.55+.45*sin(q.y*21.+q.x*13.+clock*.8)); c+=aur.rgb*aur.a*v*smoothstep(.03,.22,h)*(1.-smoothstep(.45,1.05,h)); }
      gl_FragColor=vec4(c,1.); }` })); m.frustumCulled = false; m.renderOrder = 3; scene.add(m);
}
function paintSky(theme) {
  const night = theme.night, set = (u, h) => u.value.set(...rgb(h)), base = theme.sky || '#17123f';
  set(skyU.top, theme.skyTop || base); set(skyU.low, theme.skyLow || base); const c = rgb(theme.cloud || (night ? '#5a2f9a' : '#4a3aa0')); skyU.cloud.value = [...c, theme.cloudy ?? .3]; const a = rgb(theme.aurora || '#000000'); skyU.aur.value = [...a, theme.aurora ? 1 : 0];
  gl.setClearColor(new T.Color(base)); const o = theme.orb; if (o) { skyU.orbC.value = [...rgb(o.c), o.glow ?? .4]; skyU.orbB.value.set(...rgb(o.low || o.c)); skyU.orbM.value = { moon: 1, stripes: 2, earth: 3 }[o.look] || 0; }
}
/* a big sun or moon that always hangs over the horizon in front of you. orb: { c, low: colour at its bottom, size, up, side, glow, look } */
function orbStep() {
  const o = theme.orb, w = skyU.orb.value; if (!o) { w[3] = 0; return; } const e = pos.length(), n = [pos.x / e, pos.y / e, pos.z / e], k = F.x * n[0] + F.y * n[1] + F.z * n[2], f = vunit([F.x - n[0] * k, F.y - n[1] * k, F.z - n[2] * k]), r = vcross(f, n), a = Math.asin(Math.min(1, R / e)) + (o.up ?? .1), s = o.side ?? .2;
  for (let q = 0; q < 3; q++) w[q] = -n[q] * Math.cos(a) + (f[q] * Math.cos(s) + r[q] * Math.sin(s)) * Math.sin(a); w[3] = (o.size ?? .16) * (1 - far);
}
