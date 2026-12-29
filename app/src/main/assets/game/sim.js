/* Planet takeover, version 5: the rules, with no drawing code.
   Everything stands on a globe of radius R. Owner 0 is a human, 1 is the player, 2 and up are police squads. */
(function (root) {
  /* R is the planet's radius and MAX the most creatures it can hold. Both are set again for each planet, because some are bigger */
  let R = 42, MAX = 1800; const SQUADS = 7, SW = 2 + SQUADS, CHIEF = SW - 1;
  const BASE = {
    crew: 3, arms: 0,
    slow: .8, boost: .08, stray: { far: 5, time: 3 }, hide: 28, edge: { hire: .9 }, sparse: .4, arrive: 20, leader: 3, humans: 1100, minHumans: 960, spawnRate: 16, cap: 1560,
    speed: 8.3, sizeSlow: .8, gait: .8,
    touch: .98, gap: .78, seam: .93, grace: 14,                 // seam: how far apart two fighting crowds stand
    carry: [30, 50, 80, 125, 200], need: [30, 100, 230, 420],     // how many can follow you, and how many you must deliver to raise it
    prowl: { from: 35, last: 15, reach: 80, walk: 30, calm: 20 },         // bigger crews come looking for you: not in the first 35 seconds or the last 15, from no further than this, and for this long before they give it up. calm: nobody starts another hunt for this long after one ends
    shipTake: 400,                                              // the most you can take from other crews while standing in the circle at your ship, which empties you as fast as you fill up
    dock: 4.2, gulp: 34, backup: 12,                            // landing ring size, aliens swallowed per second, how close squads must be to add up
    respawn: 10, bite: .2, hunt: 8, sulk: 7, puff: 8, truce: 2.5, nerve: 1.6, pace: 0.3, back: 0.6, bossy: 1.25, lonely: 1e9, peace: 24, leash: 70, stamina: 9,
    stations: [100, 320, 750],                                  // strength you need to eat each police station
    chief: { strength: 1300, escort: 60, run: 9, snack: 3.6 },
    // what a big enough alien can eat: [strength needed, what it's worth]
    eat: { hydrant: [50, 0], car: [80, 2], donut: [140, 0], wall: [200, 0], tree: [200, 0], pine: [200, 0], hut: [0, 8] }, mega: { n: 3, time: 25, every: 22, size: 2.3, from: 60 }, time: 240, catchup: 500, wits: { see: 24, keep: 1.5 }, rush: { time: 45, speed: 1.15, every: .3, groups: 28, size: [16, 28], people: 260, cap: 1300, clear: [16, 9] }, short: { grow: .65, orbs: .7, hire: .85 }
  };
  /* six sergeants, all starting level with you. pick: seconds to sign up each recruit. nerve: how readily they pick a fight */
  const SERGEANTS = [
    { name: 'Crumbs', color: '#2f62e0', pick: .29, nerve: 1.1 }, { name: 'Siren', color: '#e5383b', pick: .35, nerve: 1.2 }, { name: 'Biscuit', color: '#12a5a0', pick: .41, nerve: .65 },
    { name: 'Whistle', color: '#ff8a1f', pick: .32, nerve: .85 }, { name: 'Badger', color: '#4a4f6b', pick: .37, nerve: .95 }, { name: 'Pickle', color: '#d63a9a', pick: .45, nerve: .75 }
  ];
  const SWAT = [
    { name: 'Siren', color: '#e5383b', pick: .29, nerve: 1.34 }, { name: 'Boulder', color: '#2c3350', swat: 1, pick: .28, nerve: 1.3 }, { name: 'Whistle', color: '#ff8a1f', pick: .26, nerve: 1 },
    { name: 'Viper', color: '#0fa9cf', swat: 1, pick: .3, nerve: 1.5 }, { name: 'Pickle', color: '#d63a9a', pick: .33, nerve: .95 }, { name: 'Tank', color: '#7a2f3f', swat: 1, pick: .32, nerve: 1.15 }
  ];
  const GUARDS = [
    { name: 'Wristband', color: '#e5383b', pick: .29, nerve: 1.3 }, { name: 'Turnstile', color: '#2f62e0', pick: .28, nerve: 1.25 }, { name: 'Toffee', color: '#ff8a1f', pick: .27, nerve: 1 },
    { name: 'Lanyard', color: '#12a5a0', pick: .3, nerve: 1.45 }, { name: 'Bouncer', color: '#6b3fd1', pick: .32, nerve: 1.2 }, { name: 'Candyfloss', color: '#e84fa6', pick: .33, nerve: .95 }
  ];
  const ROBOTS = [
    { name: 'Volt', color: '#00d9ff', pick: .29, nerve: 1.3 }, { name: 'Chrome', color: '#7c86b0', swat: 1, pick: .28, nerve: 1.35 }, { name: 'Glitch', color: '#ff2fd0', pick: .26, nerve: 1 },
    { name: 'Byte', color: '#ffd21f', pick: .3, nerve: 1.45 }, { name: 'Unit-9', color: '#ff7a1f', swat: 1, pick: .32, nerve: 1.2 }, { name: 'Sparky', color: '#9b5cff', swat: 1, pick: .33, nerve: .95 }
  ];
  const KNIGHTS = [
    { name: 'Sir Clank', color: '#3f7bff', pick: .29, nerve: 1.3 }, { name: 'Lady Mace', color: '#ff4f8b', pick: .28, nerve: 1.35 }, { name: 'Sir Rusty', color: '#ff8a1f', swat: 1, pick: .26, nerve: 1 },
    { name: 'Dame Brie', color: '#ffc81f', pick: .3, nerve: 1.45 }, { name: 'Sir Bumble', color: '#9b5cff', swat: 1, pick: .32, nerve: 1.2 }, { name: 'Squire Pip', color: '#18c8e8', swat: 1, pick: .33, nerve: .95 }
  ];
  const SECURITY = [
    { name: 'Scanner', color: '#3f7bff', pick: .29, nerve: 1.3 }, { name: 'Pat Down', color: '#ff4f8b', pick: .28, nerve: 1.35 }, { name: 'Beepy', color: '#ff8a1f', swat: 1, pick: .26, nerve: 1 },
    { name: 'Liquids', color: '#ffc81f', pick: .3, nerve: 1.45 }, { name: 'X-Ray', color: '#9b5cff', swat: 1, pick: .32, nerve: 1.2 }, { name: 'Lanyard', color: '#18c8e8', swat: 1, pick: .33, nerve: .95 }
  ];
  const RAIDERS = [
    { name: 'Rust', color: '#ff8a1f', pick: .29, nerve: 1.3 }, { name: 'Scrap', color: '#3f7bff', swat: 1, pick: .28, nerve: 1.35 }, { name: 'Fury', color: '#e5383b', pick: .26, nerve: 1.1 },
    { name: 'Dusty', color: '#ffc81f', pick: .3, nerve: 1.45 }, { name: 'Viper', color: '#9b5cff', swat: 1, pick: .32, nerve: 1.2 }, { name: 'Ash', color: '#18c8e8', swat: 1, pick: .33, nerve: .95 }
  ];
  const CREW = [
    { name: 'Boom', color: '#3f7bff', pick: .29, nerve: 1.3 }, { name: 'Gaffer', color: '#ff4f8b', pick: .28, nerve: 1.35 }, { name: 'Grip', color: '#ff8a1f', swat: 1, pick: .26, nerve: 1 },
    { name: 'Dolly', color: '#ffc81f', pick: .3, nerve: 1.45 }, { name: 'Cue', color: '#9b5cff', swat: 1, pick: .32, nerve: 1.2 }, { name: 'Focus', color: '#18c8e8', swat: 1, pick: .33, nerve: .95 }
  ];
  const PLANETS = {
    1: { name: 'Earth-ish', boss: 'Chief', city: 1, suburb: 1, racers: SERGEANTS, tune: { eat: { hydrant: [50, 0], lamp: [50, 0], cart: [70, 0], car: [80, 2], fountain: [140, 0], island: [140, 0], bus: [160, 5], tree: [200, 0], pine: [200, 0], wall: [200, 0], house: [0, 8], flat: [0, 10] } } },
    2: { name: 'Metropolis', boss: 'Commander', city: 1, racers: SWAT, tune: {
      crew: 10, bite: .16, grace: 26, nerve: 1.35, humans: 1150, minHumans: 1010, spawnRate: 24, pace: 0.8, stations: [100, 260, 600], chief: { strength: 1000, escort: 60, run: 9, snack: 3.6, swat: 1 },
      eat: { hydrant: [50, 0], lamp: [50, 0], cart: [70, 0], car: [100, 2], cup: [160, 0], fountain: [160, 0], island: [160, 0], bus: [180, 5], tree: [200, 0], wall: [200, 0], flat: [0, 12], towerA: [0, 30], towerB: [0, 30], towerC: [0, 30] } } },
    3: { name: 'Funland', boss: 'Ringmaster', city: 1, theme: 1, racers: GUARDS, tune: {
      crew: 10, bite: .18, grace: 26, nerve: 1.3, humans: 1200, minHumans: 1050, spawnRate: 24, pace: 0.75, stations: [100, 260, 600], chief: { strength: 1000, escort: 60, run: 9, snack: 3.6 },
      eat: { lamp: [50, 0], bin: [40, 0], bench: [50, 0], planter: [60, 0], balloons: [60, 0], cart: [70, 0], tree: [200, 0], pine: [200, 0], stall: [0, 3], teacups: [0, 6], carousel: [0, 8], hall: [0, 8], helter: [0, 9], drop: [0, 10], wheel: [0, 15], castle: [0, 15] } } }
  };
  /* Earth-ish: winding suburban closes. Metropolis: a tight straight grid. Funland: looping paths */
  PLANETS[1].grid = { cut: .5, bend: 5, bendMain: 2.4, jitter: 3.4 };
  PLANETS[2].grid = { n: 5, cut: .26, bend: .5, bendMain: .3, jitter: 1 };
  PLANETS[3].grid = { bend: 5.5, bendMain: 3, cut: .46 };
  PLANETS[4] = { name: 'Neon Nights', boss: 'Mech', city: 1, neon: 1, racers: ROBOTS, tune: { ...PLANETS[2].tune, chief: { ...PLANETS[2].tune.chief }, eat: { ...PLANETS[2].tune.eat } } };
  PLANETS[5] = { name: 'Old Town', boss: 'King', city: 1, medieval: 1, racers: KNIGHTS, tune: { ...PLANETS[2].tune, chief: { ...PLANETS[2].tune.chief, swat: 0 }, eat: { torch: [50, 0], barrel: [40, 0], wagon: [90, 2], tree: [200, 0], stall: [0, 3], tudor: [0, 10], keep: [0, 25], fort: [0, 60] } } };
  PLANETS[6] = { name: 'Airport', boss: 'Head of Security', city: 1, airport: 1, racers: SECURITY, tune: { ...PLANETS[2].tune, plane: { first: 9, gap: 22, load: 26, belt: 1.45 }, chief: { ...PLANETS[2].tune.chief, swat: 0 }, eat: { ...PLANETS[2].tune.eat, claim: [160, 0], terminal: [0, 12], apron: [0, 12], carpark: [0, 12], hangar: [0, 15], ctower: [0, 35] } } };
  PLANETS[7] = { name: 'Apocalypse City', boss: 'Warlord', city: 1, apoc: 1, racers: RAIDERS, tune: { ...PLANETS[2].tune, chief: { ...PLANETS[2].tune.chief, swat: 0 },
    zed: { hordes: 7, size: 8, speed: 3.1, smell: 15, tough: 150, bite: .8, down: 7 }, drop: { first: 14, gap: 17, crowd: 20, rush: 1.35, rushT: 7, life: 30, fall: 7 },
    eat: { oildrum: [40, 0], deadlamp: [50, 0], tyres: [60, 0], firebarrel: [60, 0], wreck: [90, 2], rubble: [120, 0], crater: [160, 0], deadtree: [160, 0], wreckbus: [180, 5], ruinC: [0, 6], ruinA: [0, 12], ruinB: [0, 30], mast: [0, 40] } } };
  PLANETS[8] = { name: 'Studio Lot', boss: 'Director', city: 1, studio: 1, racers: CREW, tune: { ...PLANETS[2].tune, chief: { ...PLANETS[2].tune.chief, swat: 0 },
    spot: { n: 3, r: 4.3, pull: 12, speed: 2.4 }, cart: { buggies: 7, trams: 2, speed: 6, load: 9 },
    eat: { chair: [40, 0], lamp: [50, 0], camera: [60, 0], buggy: [90, 2], palm: [160, 0], wtower: [200, 0], tram: [180, 5], trailer: [0, 6], office: [0, 12], stage: [0, 20], dino: [0, 30], haunted: [0, 30], ufo: [0, 25], premiere: [0, 30], saloon: [0, 14], galleon: [0, 30], arena: [0, 35], rocket: [0, 35], hill: [0, 60] } } };
  PLANETS[4].grid = { cut: .38, bend: 1, jitter: 1.6, diag: 16 };                  // Neon: diagonal avenues
  PLANETS[5].grid = { cut: .4, bend: 3.6, bendMain: 2.2, jitter: 2.8 };       // Old Town: crooked little lanes
  PLANETS[6].grid = { cut: .3, bend: .5, bendMain: .3, jitter: 1 };         // Airport: long straight service roads
  PLANETS[7].grid = { cut: .44, bend: 3.4, bendMain: 2, jitter: 3 };              // Apocalypse: broken and buckled
  PLANETS[8].grid = { cut: .26, bend: .3, bendMain: .2, jitter: .8, diag: 4 };      // Studio Lot: a neat backlot
  /* one small upgrade comes with each planet you leave a garrison on */
  const PERKS = { pockets: t => { t.carry = t.carry.map(c => c + 15); }, legs: t => { t.speed += .5; }, arms: t => { t.arms += .5; } };
  const COVER = { hut: 1, wall: 1, tree: 1, pine: 1, donut: 1, cup: 1, bus: 1, fountain: 1, island: 1, wreckbus: 1, tram: 1, palm: 1, deadtree: 1, wtower: 1, crater: 1 };
  const CELL = 1; let G, G2, OFF; const sized = r => { R = r; G = Math.ceil((2 * R + 4) / CELL); G2 = G * G; OFF = R + 2; }; sized(R);
  const cellOf = (x, y, z) => ((x + OFF) | 0) + ((y + OFF) | 0) * G + ((z + OFF) | 0) * G2;
  function rngFrom(seed) {
    let a = seed >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  /* The globe is a fine net of points. Each point of land is either clean or covered in your slime. */
  /* Points are named by where they sit on the twenty big triangles, so faces share the points along their edges. */
  const meshes = new Map();
  function buildMesh(r = 42) {
    if (meshes.has(r)) return meshes.get(r);
    const n = Math.round(60 * r / 42), was = R; sized(r);
    const t = (1 + Math.sqrt(5)) / 2;
    const V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
    const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const count = 10 * n * n + 2, mid = new Float32Array(count * 3), index = new Uint32Array(60 * n * n), edges = new Map(), near = Array.from({ length: count }, () => []); let made = 0, at = 0;
    const point = (a, i, b, j, c, k) => { const x = V[a][0] * i + V[b][0] * j + V[c][0] * k, y = V[a][1] * i + V[b][1] * j + V[c][1] * k, z = V[a][2] * i + V[b][2] * j + V[c][2] * k, l = R / Math.sqrt(x * x + y * y + z * z), q = made++; mid[q * 3] = x * l; mid[q * 3 + 1] = y * l; mid[q * 3 + 2] = z * l; return q; };
    for (let c = 0; c < 12; c++) point(c, n, c, 0, c, 0);
    const edge = (a, b, k) => { if (!k) return a; if (k === n) return b; if (a > b) { const q = a; a = b; b = q; k = n - k; } const key = a * 12 + b; let s = edges.get(key); if (s === undefined) { s = made; edges.set(key, s); for (let q = 1; q < n; q++) point(a, n - q, b, q, a, 0); } return s + k - 1; };
    const link = (a, b) => { const l = near[a]; if (!l.includes(b)) l.push(b); };
    for (const [A, B, C] of F) {
      const rows = []; for (let i = 0; i <= n; i++) { const row = new Int32Array(n - i + 1); for (let j = 0; j <= n - i; j++) { const k = n - i - j; row[j] = !j ? edge(A, B, i) : !i ? edge(A, C, j) : !k ? edge(B, C, j) : point(A, k, B, i, C, j); } rows.push(row); }
      const tri = (a, b, c) => { index[at++] = a; index[at++] = b; index[at++] = c; link(a, b); link(a, c); link(b, a); link(b, c); link(c, a); link(c, b); };
      for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { tri(rows[i][j], rows[i + 1][j], rows[i][j + 1]); if (j < n - i - 1) tri(rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1]); }
    }
    const start = new Int32Array(G2 * G + 1), list = new Int32Array(count), key = new Int32Array(count);
    for (let i = 0; i < count; i++) { key[i] = cellOf(mid[i * 3], mid[i * 3 + 1], mid[i * 3 + 2]); start[key[i] + 1]++; }
    for (let i = 0; i < G2 * G; i++) start[i + 1] += start[i];
    const fill = start.slice(); for (let i = 0; i < count; i++) list[fill[key[i]]++] = i;
    sized(was); const M = { r, count, mid, index, near, start, list }; meshes.set(r, M); return M;
  }

  const RAIL = 6.2, sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), railH = (s, L) => .3 + (RAIL - .3) * sm(s / 6) * sm((L - s) / 6);
  const rwPt = (w, s) => { const c = Math.cos(s / R), q = Math.sin(s / R); return [0, 1, 2].map(k => w.a[k] * c + w.t[k] * q); }, rwTan = (w, s) => { const c = Math.cos(s / R), q = Math.sin(s / R); return [0, 1, 2].map(k => -w.a[k] * q + w.t[k] * c); };
  const rwGap = (w, d) => { const sn = d[0] * w.n[0] + d[1] * w.n[1] + d[2] * w.n[2], al = Math.atan2(d[0] * w.t[0] + d[1] * w.t[1] + d[2] * w.t[2], d[0] * w.a[0] + d[1] * w.a[1] + d[2] * w.a[2]) * R; if (al < -4 || al > w.L + 4) return 99; return Math.abs(Math.asin(Math.max(-1, Math.min(1, sn)))) * R; };
  const railPt = (L, s) => { const c = Math.cos(s / R), q = Math.sin(s / R); return [0, 1, 2].map(k => L.a[k] * c + L.t[k] * q); };
  /* every crew plays by your rules: the same speed for the same size, quicker at the same milestones, and one person is worth one to everybody. What the level changes, from -3 (gentle) to 6 (for the very best players), is how well the other crews play. It never changes part of the way through a round.
     Each crew aims to have a certain share of what you have, dealt out afresh every round between top (the best one) and tail (the weakest), so there is always someone to chase and someone to catch. One that falls behind its share picks its crowds better and signs people up quicker, and one that is ahead of it takes its time.
     run: how many seconds they can run from someone bigger before they are out of breath, see: how far off they notice someone bigger coming, spent: how long they are out of breath. hire: how long a new recruit takes. dare: how much smaller than them you must be before they come for you. ahead: how far in front they keep hunting each other.
     feast: how much a crew keeps of another crew it swallows, never more than 70%: keeping everything gave jumps of a thousand in the last half minute. cap: how far past you it can grow that way.
     prowl: seconds between one hunt and the next. A crew bigger than you goes looking for you, instead of only chasing you if you happen to meet.
     look: how much further than usual it can see a crowd worth going to. load: a crew can carry as many as you do once it has dropped off as many, but swallowing people doesn't count, so big crews are often stuck on small loads. At 1 it carries what you would at its size */
  const RIVAL = ['top', 'tail', 'run', 'see', 'spent', 'hire', 'best', 'worst', 'dare', 'ahead', 'feast', 'cap', 'prowl', 'look', 'load'], RIVALS = {
    '-3': [.5, .15, 2, 6, 5, 1.5, .4, .2, .35, 1.15, .08, 1.0, 95, 1, 0], '-2': [.62, .2, 2.4, 6.5, 4.6, 1.35, .6, .3, .5, 1.15, .2, 1.05, 75, 1, 0], '-1': [.75, .25, 2.8, 7, 4.3, 1.2, .8, .4, .7, 1.15, .35, 1.1, 60, 1, 0], 0: [0.8, 0.3, 3.2, 7.5, 4, 1, 1, .5, .95, 1.15, .5, 1.15, 48, 1, 0],
    1: [0.9, 0.35, 3.5, 7.8, 3.8, .9, 1, .62, .96, 1.25, .6, 1.2, 42, 1, 0], 2: [1.02, .4, 3.8, 8.1, 3.6, .8, 1, .74, .97, 1.35, .66, 1.24, 38, 1, 0], 3: [1.09, .44, 4.1, 8.4, 3.4, .72, 1, .87, .97, 1.45, .68, 1.28, 34, 1, 0], 4: [1.16, .48, 4.4, 8.7, 3.2, .65, 1, 1, .98, 1.6, .7, 1.32, 31, 1, 0],
    5: [1.23, .52, 4.7, 9, 3, .58, 1, 1, .98, 1.8, .7, 1.38, 29, 1, 0], 6: [1.32, .56, 5, 9.3, 2.8, .52, 1, 1, .99, 2, .7, 1.45, 27, 1, 0],
    /* past 6 is for people who beat 6 every time. Nobody gets quicker and nobody gets free people: they plan further ahead, carry what you could at their size, and keep more of whoever they swallow, up to all of them, as you do */
    7: [1.45, .64, 5.2, 9.5, 2.6, .45, 1, 1, .99, 2.2, .78, 1.55, 25, 1.25, .5], 8: [1.58, .72, 5.4, 9.7, 2.4, .38, 1, 1, 1, 2.5, .86, 1.7, 23, 1.45, 1], 9: [2, .95, 5.6, 9.9, 2.2, .26, 1, 1, 1, 3.2, .94, 2.1, 21, 1.65, 1], 10: [2.5, 1.2, 5.8, 10, 2, .15, 1, 1, 1, 4, 1, 2.6, 20, 1.8, 1] };
  const FAIR = { tired: .68 };      // out of breath: how fast they go
  function rivals(level) { const l = Math.max(-3, Math.min(10, +level || 0)), a = Math.min(9, Math.floor(l)), k = l - a, o = { level: l }; RIVAL.forEach((n, i) => { o[n] = RIVALS[a][i] + (RIVALS[a + 1][i] - RIVALS[a][i]) * k; }); return o; }
  function create(seed = 1, opts = {}) { const { planet = 1, perks = [], level = 0 } = opts, RIV = rivals(level);
    sized(PLANETS[planet].size || 42); MAX = PLANETS[planet].max || 1800;
    const PL = PLANETS[planet], CITY = !!PL.city, SUB = !!PL.suburb, TP = !!PL.theme, NEON = !!PL.neon, MED = !!PL.medieval, AIR = !!PL.airport, APOC = !!PL.apoc, STU = !!PL.studio, KIT = PL.kit || null, SEE = PL.sights || null, SIGHTS = KIT || SEE, LAMP = KIT?.lamp || (MED ? 'torch' : APOC ? 'deadlamp' : 'lamp'), CART = KIT?.cart || (MED ? 'barrel' : AIR ? 'trolley' : APOC ? 'tyres' : STU ? 'camera' : 'cart'), HYD = KIT?.hydrant || (MED ? 'barrel' : AIR ? 'cone' : APOC ? 'oildrum' : STU ? 'chair' : 'hydrant'), CAR = KIT?.car || (MED ? 'wagon' : APOC ? 'wreck' : STU ? 'buggy' : 'car'), BUS = KIT?.bus || (APOC ? 'wreckbus' : STU ? 'tram' : 'bus'), HAS = { train: NEON || !!KIT?.train, spots: STU || !!KIT?.spots, carts: STU || !!KIT?.carts, drops: APOC || !!KIT?.drops, hordes: APOC || !!KIT?.hordes, planes: AIR ? 2 : KIT?.planes || 0 }, TUNE = { ...BASE, ...PL.tune }; for (const p of perks) PERKS[p]?.(TUNE);
    { const k = opts.sparse ?? TUNE.sparse; TUNE.humans = Math.round(TUNE.humans * k); TUNE.minHumans = Math.round(TUNE.minHumans * k); TUNE.spawnRate *= k; const f = Math.sqrt(k); TUNE.stations = TUNE.stations.map(n => Math.max(30, Math.round(n * f / 10) * 10)); TUNE.catchup = Math.round(TUNE.catchup * f); TUNE.chief = { ...TUNE.chief, strength: Math.round(TUNE.chief.strength * f / 50) * 50, escort: Math.round(TUNE.chief.escort * f) }; }   // fewer people about, so every catch counts
    /* short rounds: everything you can unlock comes sooner, and rival crews sign people up quicker to keep up */
    { const { grow, orbs, hire } = TUNE.short, ten = n => n && Math.max(20, Math.round(n * grow / 10) * 10);
      TUNE.need = TUNE.need.map(ten); TUNE.stations = TUNE.stations.map(ten); TUNE.catchup = ten(TUNE.catchup);
      TUNE.eat = Object.fromEntries(Object.entries(TUNE.eat).map(([k, [n, worth]]) => [k, [ten(n), worth]]));
      TUNE.mega = { ...TUNE.mega, from: ten(TUNE.mega.from), every: TUNE.mega.every * orbs }; TUNE.edge = { ...TUNE.edge, hire: TUNE.edge.hire * hire }; }
    const rnd = rngFrom(seed), M = buildMesh(R);
    const P = new Float32Array(MAX * 3), D = new Float32Array(MAX * 3);
    const owner = new Int8Array(MAX).fill(-1), value = new Uint8Array(MAX).fill(1);
    const phase = new Float32Array(MAX), pop = new Float32Array(MAX).fill(9), cool = new Float32Array(MAX), timer = new Float32Array(MAX), lag = new Float32Array(MAX), pace = new Float32Array(MAX), panic = new Float32Array(MAX);
    const armour = new Uint8Array(MAX), park = new Uint8Array(M.count), head = new Int32Array(G2 * G).fill(-1), next = new Int32Array(MAX), used = new Int32Array(MAX); let usedN = 0;
    const land = new Uint8Array(M.count), ground = new Uint8Array(M.count);      // land: 1 is slimed. ground: 1 water, 2 paving
    const stay = new Uint8Array(MAX), wA = new Int16Array(MAX).fill(-1), wB = new Int16Array(MAX).fill(-1), wOff = new Float32Array(MAX), wGo = new Int32Array(MAX).fill(-1), wX = new Uint8Array(MAX), S = { inside: 0, doors: [], theme: TP, neon: NEON, medieval: MED, airport: AIR, apoc: APOC, studio: STU, kit: KIT, has: HAS, hordes: [], zombies: [], drops: [], spots: [], carts: [], runways: [], planes: [], belts: [], planeT: 9, trains: [], rails: [], pylons: [], net: null, open: [], cannons: [], coasters: [], queues: [], fly: null, stay, suburb: SUB, R, MAX, TUNE, M, P, D, owner, value, phase, pop, pace, panic, armour, land, ground, park, CHIEF, t: 0, planet, place: PL, racers: PL.racers, city: CITY, over: 0, events: [], painted: [], landCount: [0, 0, 0], landTotal: 0, waves: [], fell: 0, chief: 0, blown: 0 };
    const side = s => s === 1 ? 1 : 0;

    const unit = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
    const randDir = () => { const z = rnd() * 2 - 1, a = rnd() * 6.2832, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; };
    const near = (c, r) => { const d = randDir(), k = r / R * Math.sqrt(rnd()); return unit([c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k]); };
    const gapTo = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * R;
    const flatDir = d => { const a = Math.abs(d[1]) < .9 ? [d[2], 0, -d[0]] : [1, 0, 0], k = a[0] * d[0] + a[1] * d[1] + a[2] * d[2]; return unit([a[0] - d[0] * k, a[1] - d[1] * k, a[2] - d[2] * k]); };
    const along = (a, b, k) => unit([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]);

    /* ---- map ---- */
    let home = unit([.1, .25, 1]), bases = [unit([1, -.1, .42]), unit([-.95, .55, -.25]), unit([.15, -.55, -1])], net = null; if (CITY) { net = streets(); [home, ...bases] = net.sites.map(c => c.d); }
    const keep = [home, ...bases], roads = [], obs = [], props = [], towns = [], ponds = [];
    const WALL = 1.6;                                          // half the length of a wall piece
    const reachOf = (o, d) => { if (d[0] * o.d[0] + d[1] * o.d[1] + d[2] * o.d[2] < .94) return 99; if (o.box) { const v = [0, 1, 2].map(k => (d[k] - o.d[k]) * R), b = o.box; if (d[0] * o.d[0] + d[1] * o.d[1] + d[2] * o.d[2] < .8) return 99; return Math.hypot(Math.max(0, Math.abs(v[0] * b.u[0] + v[1] * b.u[1] + v[2] * b.u[2]) - b.h), Math.max(0, Math.abs(v[0] * b.w[0] + v[1] * b.w[1] + v[2] * b.w[2]) - b.g)); } if (!o.ends) return gapTo(o.d, d); const [a, b] = o.ends; let t = 0, l = 0; for (let k = 0; k < 3; k++) { const e = b[k] - a[k]; t += (d[k] - a[k]) * e; l += e * e; } t = Math.max(0, Math.min(1, t / l)); return Math.hypot(...[0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t - d[k])) * R; };
    const clear = (d, r, pad) => obs.every(o => o.base || reachOf(o, d) > o.r + r + (o.ends ? pad * .45 : pad)) && keep.every(s => gapTo(s, d) > r + 5.8);
    const add = (kind, d, r, size, pad, spin = rnd() * 6.28) => { if (!clear(d, r, pad)) return false; const o = { kind, d, r, size, spin }; obs.push(o); props.push(o); return true; };
    obs.push({ kind: 'ship', base: 1, d: home, r: 1.8 }); bases.forEach(d => obs.push({ kind: 'station', base: 1, d, r: 2 }));
    if (CITY) buildCity(); else buildEarth();
    { const left = S.cannons.map((c, i) => i); while (left.length > 1) { const a = left.shift(); let b = 0, bd = -1; left.forEach((q, n) => { const g = gapTo(S.cannons[a].d, S.cannons[q].d); if (g > bd && g < R * 2.6) { bd = g; b = n; } }); const q = left.splice(b, 1)[0]; S.cannons[a].to = S.cannons[q]; S.cannons[q].to = S.cannons[a]; }
      /* an odd one out fires you at whichever pad is furthest away, one way only. A pad on its own is taken away */
      for (const i of left) { const c = S.cannons[i], far1 = S.cannons.filter(o => o !== c && gapTo(o.d, c.d) < R * 2.6).sort((x, y) => gapTo(y.d, c.d) - gapTo(x.d, c.d))[0]; if (far1) c.to = far1; else { S.cannons = S.cannons.filter(o => o !== c); props.splice(props.indexOf(c.prop), 1); } } }
    function buildEarth() {
    for (let i = 0; i < 900 && towns.length < 13; i++) { const d = randDir(); if (towns.every(v => gapTo(v, d) > 20) && keep.every(s => gapTo(s, d) > 13)) towns.push(d); }
    const stops = [...towns, ...bases, home];
    stops.forEach((a, i) => { const by = stops.map((b, j) => [gapTo(a, b), j]).filter(b => b[1] !== i).sort((p, q) => p[0] - q[0]); for (const [g, j] of by.slice(0, 2)) if (g < 52 && !roads.some(r => r.i === j && r.j === i)) roads.push({ i, j, a, b: stops[j], g }); });
    const roadGap = d => { let best = 99; for (const r of roads) for (let k = 0, n = Math.ceil(r.g / 2); k <= n; k++) best = Math.min(best, gapTo(along(r.a, r.b, k / n), d)); return best; };
    for (let i = 0; i < 1500 && ponds.length < 10; i++) { const d = randDir(), r = 2.2 + rnd() * 2.4; if (clear(d, r, 9) && towns.every(v => gapTo(v, d) > r + 8) && roadGap(d) > r + 3) { const o = { kind: 'pond', d, r }; obs.push(o); ponds.push(o); } }
    add('donut', towns[0], 1.25, 1, .5);
    for (const v of towns) { for (let i = 0, c = 0; i < 80 && c < 6; i++) if (add('hut', near(v, 6.2), 1, .95 + rnd() * .25, 1.6)) c++; for (let i = 0, c = 0; i < 12 && c < 1; i++) if (add('hydrant', near(v, 7), .32, 1.15, 1)) c++; }
    const brick = (mid, dir, pad) => {                         // one piece of wall, centred on mid and running along dir
      const ends = [-1, 1].map(s => unit([0, 1, 2].map(k => mid[k] + dir[k] * s * WALL / R))); if (roadGap(mid) < 2.7 || ends.some(e => roadGap(e) < 1.7) || [mid, ...ends].some(e => !clear(e, .25, pad))) return;
      const o = { kind: 'wall', d: mid, r: .25, size: 1, spin: 0, ends, face: dir }; fresh.push(o);
    };
    let fresh = []; const lay = () => { for (const o of fresh) { obs.push(o); props.push(o); } fresh = []; };
    for (const v of towns) {
      const u = flatDir(v), w = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], turn0 = rnd() * 6.28, n = 15, rr = 8.6;
      for (let i = 0; i < n; i++) { if (i % 3 === 2) continue; const a = turn0 + i / n * 6.2832, c = Math.cos(a), q = Math.sin(a); brick(unit([0, 1, 2].map(k => v[k] + (u[k] * c + w[k] * q) * rr / R)), [0, 1, 2].map(k => w[k] * c - u[k] * q), .5); } lay();
      for (let i = 0; i < 2; i++) {                           // an alley: two walls side by side, just outside town
        const a = rnd() * 6.28, c = Math.cos(a), q = Math.sin(a), out = [0, 1, 2].map(k => u[k] * c + w[k] * q), side = [0, 1, 2].map(k => w[k] * c - u[k] * q);
        for (const s of [-1.45, 1.45]) for (const g of [12.2, 15.4]) brick(unit([0, 1, 2].map(k => v[k] + (out[k] * g + side[k] * s) / R)), out, .6); lay();
      }
    }
    for (const r of roads) for (let k = 6; k < r.g - 6; k += 6 + rnd() * 7) { const d = along(r.a, r.b, k / r.g), e = along(r.a, r.b, (k + 1) / r.g); if (rnd() < .75) { add('car', d, .8, 1, 1.2); const o = props[props.length - 1]; if (o && o.d === d) o.face = [e[0] - d[0], e[1] - d[1], e[2] - d[2]]; } }
    for (let w = 0; w < 30; w++) { const c = randDir(); for (let i = 0; i < 11; i++) { const d = near(c, 6); if (roadGap(d) > 2.2) add(rnd() < .55 ? 'pine' : 'tree', d, .5, .85 + rnd() * .55, 1.5); } }
    for (let i = 0; i < 130; i++) { const d = randDir(); if (roadGap(d) > 2) add(rnd() < .6 ? 'tree' : 'pine', d, .5, .85 + rnd() * .5, 2.2); }
    for (let i = 0; i < 900; i++) { const d = randDir(); if (obs.every(o => reachOf(o, d) > o.r + .25)) props.push({ kind: rnd() < .6 ? 'tuft' : 'flower', d, r: 0, size: .7 + rnd() * .6, spin: rnd() * 6.28 }); }
    for (let i = 0; i < M.count; i++) {
      const d = [M.mid[i * 3] / R, M.mid[i * 3 + 1] / R, M.mid[i * 3 + 2] / R];
      for (const p of ponds) if (gapTo(p.d, d) < p.r + .2) ground[i] = 1;
      if (!ground[i]) { S.landTotal++; if (towns.some(v => gapTo(v, d) < 3.4) || bases.some(v => gapTo(v, d) < 4.6)) ground[i] = 2; }
    }
    for (const r of roads) for (let k = 0, n = Math.ceil(r.g * 2); k <= n; k++) { const d = along(r.a, r.b, k / n); touchLand(d[0] * R, d[1] * R, d[2] * R, 1, f => { if (!ground[f]) ground[f] = 2; }); }
    }

    /* ---- Metropolis. A street plan is drawn first, then buildings are packed along the kerbs ---- */
    /* each planet has its own street plan: how fine the grid is (n), how much of it is knocked out (cut), how far streets
       bend, how far junctions wander (jitter) and how many diagonal avenues cross the blocks (diag) */
    function streets() {
      const G = { ...PL.grid }, N = G.n || 4, nodes = [], cells = [], links = new Map(), E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], faces = []; for (let i = 0; i < 3; i++) for (const g of [1, -1]) faces.push([E[i].map(v => v * g), E[(i + 1) % 3], E[(i + 2) % 3]]);
      const at = ([n, a, b], u, v) => { const p = Math.tan(u * .7854), q = Math.tan(v * .7854); return unit([0, 1, 2].map(k => n[k] + a[k] * p + b[k] * q)); };
      const put = d => { nodes.push({ d, next: [] }); return nodes.length - 1; }, node = d => { for (let i = 0; i < nodes.length; i++) if ((nodes[i].d[0] - d[0]) ** 2 + (nodes[i].d[1] - d[1]) ** 2 + (nodes[i].d[2] - d[2]) ** 2 < 1e-4) return i; return put(d); };
      const shift = (d, a, l) => unit([0, 1, 2].map(k => d[k] + a[k] * l / R)), any = d => flat0(d, randDir());
      for (const f of faces) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => node(at(f, (i + x) / N * 2 - 1, (j + y) / N * 2 - 1))), c = { d: at(f, (i + .5) / N * 2 - 1, (j + .5) / N * 2 - 1), q, use: '', sides: [] };
        for (let k = 0; k < 4; k++) { const a = Math.min(q[k], q[(k + 1) % 4]), b = Math.max(q[k], q[(k + 1) % 4]), key = a + '-' + b; if (!links.has(key)) links.set(key, { a, b, cells: [] }); links.get(key).cells.push(c); c.sides.push(links.get(key)); } cells.push(c);
      }
      const pick = d => { let best = null, bd = 9e9; for (const c of cells) if (!c.use) { const q = gapTo(c.d, d); if (q < bd) { bd = q; best = c; } } best.use = 'plaza'; return best; };
      const sites = [home, ...bases].map(pick), fixed = new Set(sites.flatMap(c => c.q)); nodes.forEach((n, i) => { n.d = shift(n.d, any(n.d), (fixed.has(i) ? .6 : G.jitter ?? 2.8) * rnd()); });
      let roads0 = [...links.values()]; const degree = i => roads0.filter(e => e.a === i || e.b === i).length;
      const way = (from, to) => { const D = new Map([[from, 0]]), prev = new Map(), open = [from]; while (open.length) { open.sort((a, b) => D.get(a) - D.get(b)); const a = open.shift(); if (a === to) break; for (const e of roads0) { const b = e.a === a ? e.b : e.b === a ? e.a : -1; if (b < 0) continue; const g = D.get(a) + gapTo(nodes[a].d, nodes[b].d) * (e.main ? .55 : 1) + rnd() * 5; if (!(D.get(b) <= g)) { D.set(b, g); prev.set(b, [a, e]); open.push(b); } } } const out = []; for (let a = to; prev.has(a); a = prev.get(a)[0]) out.push(prev.get(a)[1]); return out; };
      for (const [a, b] of [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3]]) for (const e of way(sites[a].q[(rnd() * 4) | 0], sites[b].q[(rnd() * 4) | 0])) e.main = true;
      /* knock streets out of the grid: this makes T-junctions, corners and long blocks */
      const whole = () => { const seen = new Set([roads0[0].a]), open = [roads0[0].a]; while (open.length) { const a = open.pop(); for (const e of roads0) { const b = e.a === a ? e.b : e.b === a ? e.a : -1; if (b >= 0 && !seen.has(b)) { seen.add(b); open.push(b); } } } return seen.size; };
      const total = whole(); let cut = 0; for (const e of roads0.slice().sort(() => rnd() - .5)) { if (cut > roads0.length * (G.cut ?? (SUB || TP ? .44 : .34)) || e.main || e.cells.some(c => c.use) || degree(e.a) < 3 || degree(e.b) < 3) continue; const was = roads0; roads0 = was.filter(q => q !== e); if (whole() < total) roads0 = was; else { e.gone = true; cut++; } }
      const segs = [], join = (a, b, hw, kind) => { const g = gapTo(nodes[a].d, nodes[b].d); segs.push({ a, b, g, hw, kind }); nodes[a].next.push([b, g]); nodes[b].next.push([a, g]); };
      const round = []; nodes.forEach((n, i) => { if (!fixed.has(i) && degree(i) >= 4 && round.length < 6 && rnd() < .45 && round.every(q => gapTo(nodes[q].d, n.d) > 24)) round.push(i); });
      for (const e of roads0) {                               // every street bends a little in the middle
        const A = nodes[e.a].d, B = nodes[e.b].d, m = along(A, B, .42 + rnd() * .16), t = unit([0, 1, 2].map(k => B[k] - A[k])), side = cross(m, t), bend = e.cells.some(c => c.use === 'plaza') ? .6 : e.main ? G.bendMain ?? (TP ? 2.4 : 1.5) : G.bend ?? (TP ? 4.2 : 3); e.mid = put(shift(m, side, (rnd() * 2 - 1) * bend)); const hw = e.main ? (SUB || TP ? 2 : 2.3) : SUB || TP ? 1.45 : 1.65, kind = e.main ? 'main' : 'street'; join(e.a, e.mid, hw, kind); join(e.mid, e.b, hw, kind);
      }
      const spare = cells.filter(c => !c.use).sort(() => rnd() - .5); if (TP) { spare.slice(0, 18).forEach(c => c.use = 'ride'); spare.slice(18, 22).forEach(c => c.use = 'coaster'); spare.slice(22, 25).forEach(c => c.use = 'park'); spare.slice(25, 31).forEach(c => c.use = 'square'); } else if (SUB) { spare.slice(0, 13).forEach(c => c.use = 'park'); spare.slice(13, 15).forEach(c => c.use = 'square'); } else if (STU) { const n = Math.max(2, Math.min(7, spare.length - 12)); spare.slice(0, 6).forEach(c => c.use = 'park'); spare.slice(6, 6 + n).forEach(c => c.use = 'set'); spare.slice(6 + n, 10 + n).forEach(c => c.use = 'square'); spare[10 + n].use = 'cup'; } else if (KIT) { let at = 0; const take = (n, use, feat) => spare.slice(at, at += n).forEach(c => { c.use = use; c.feat = feat; }), c = KIT.cells, away = q => Math.abs(gapTo(q.d, sites[0].d) - 19), first = spare.reduce((b, q, i) => away(q) < away(spare[b]) ? i : b, 0); [spare[0], spare[first]] = [spare[first], spare[0]]; take(c.cup || 0, 'cup'); take(c.train || 0, 'square', 'train'); take(c.launch || 0, 'square', 'launch'); take(c.square || 0, 'square', 'solid'); take(Math.min(c.set || 0, Math.max(2, spare.length - at - (c.park || 0) - 6)), 'set'); take(c.park || 0, 'park'); } else { spare.slice(0, 8).forEach(c => c.use = 'park'); spare.slice(8, NEON ? 14 : 12).forEach(c => c.use = 'square'); spare[NEON ? 14 : 12].use = 'cup'; }
      /* the first eight planets: put the main landmark where you can see it from the ship, and dot a few more about (see sights in maps.js) */
      if (SEE) {
        const away = c => Math.abs(gapTo(c.d, sites[0].d) - 19), near = list => list.reduce((b, c) => !b || away(c) < away(b) ? c : b, null), left = cells.filter(c => !c.use);
        if (SEE.show) { const c = near(left); if (c) { c.use = 'square'; c.feat = 'show'; } } else { const a = cells.find(c => c.use === 'cup'), b = near(cells.filter(c => c.use !== 'plaza' && c.use !== 'diag')); if (a && b) [a.use, b.use] = [b.use, a.use]; }
        left.filter(c => !c.use).slice(0, SEE.n || 0).forEach(c => c.use = 'set');
      }
      if (G.diag) for (const c of cells.filter(c => !c.use).sort(() => rnd() - .5).slice(0, G.diag)) { const k = rnd() < .5 ? 0 : 1, a = c.q[k], b = c.q[k + 2], m = put(shift(c.d, any(c.d), rnd() * 1.5)); c.use = 'diag'; join(a, m, 1.5, 'street'); join(m, b, 1.5, 'street'); }
      /* back lanes: straight through, round a corner, zig-zag, or a dead end */
      for (const c of [...cells, ...cells.filter(c => !c.use && rnd() < (SUB ? .25 : .4))]) {
        if (c.use === 'plaza' || c.use === 'diag' || c.use === 'cup' || c.use === 'ride' || c.use === 'coaster' || c.use === 'set' || rnd() > (c.use ? (SUB ? .3 : .6) : SUB ? .85 : .97)) continue; const doors = c.sides.map((e, i) => e.gone ? null : { i, n: e.mid }).filter(Boolean); if (!doors.length) continue;
        const a = doors[(rnd() * doors.length) | 0], rest = doors.filter(q => q !== a), b = rest.length ? rest[(rnd() * rest.length) | 0] : null, z = rnd(), mid = () => shift(c.d, any(c.d), rnd() * 3);
        if (c.use) { if (b) { const m = put(shift(c.d, any(c.d), 2.6)); join(a.n, m, 1.12, 'lane'); join(m, b.n, 1.12, 'lane'); } continue; }
        if (!b || z < (SUB || TP ? .65 : .2)) join(a.n, put(mid()), SUB ? 1.15 : 1.12, 'lane');
        else if (z < .58) { const m = put(mid()); join(a.n, m, 1.12, 'lane'); join(m, b.n, 1.12, 'lane'); }
        else { const A = nodes[a.n].d, B = nodes[b.n].d, t = unit([0, 1, 2].map(k => B[k] - A[k])), o = cross(c.d, t), w = 1.6 + rnd() * 2.2, p = put(shift(along(A, B, .36), o, w)), q = put(shift(along(A, B, .64), o, -w)); join(a.n, p, 1.12, 'lane'); join(p, q, 1.12, 'lane'); join(q, b.n, 1.12, 'lane'); if (rest.length > 1 && rnd() < .5) join(q, rest.find(e => e !== b).n, 1.12, 'lane'); }
      }
      nodes.forEach(n => { n.p = n.d.map(a => a * R); });
      const n = nodes.length, D = new Float32Array(n * n).fill(1e9);
      for (let s = 0; s < n; s++) { D[s * n + s] = 0; const open = [s]; for (let h = 0; h < open.length; h++) { const a = open[h]; for (const [b, g] of nodes[a].next) if (D[s * n + a] + g < D[s * n + b] - 1e-3) { D[s * n + b] = D[s * n + a] + g; open.push(b); } } }
      const live = nodes.map((q, i) => i).filter(i => nodes[i].next.length); return { nodes, cells, segs, D, n, round, sites, live };
    }
    function cross(a, b) { return unit([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]); }
    function flat0(d, v) { const m = v[0] * d[0] + v[1] * d[1] + v[2] * d[2]; return unit([v[0] - d[0] * m, v[1] - d[1] * m, v[2] - d[2] * m]); }
    function buildCity() {
      const { nodes, cells, segs, round } = net, H = 3.4, voids = [], hk = (x, y, z) => ((x + R + 8) / H | 0) + ((y + R + 8) / H | 0) * 64 + ((z + R + 8) / H | 0) * 4096, kerbs = new Map(), plots = new Map();
      const kerb = (d, hw) => { const p = [d[0] * R, d[1] * R, d[2] * R, hw], k = hk(...p); if (!kerbs.has(k)) kerbs.set(k, []); kerbs.get(k).push(p); };
      /* how far a spot is from the nearest kerb: below zero means on the road */
      const road = d => { const x = d[0] * R, y = d[1] * R, z = d[2] * R; let best = 9; for (let a = -H; a <= H; a += H) for (let b = -H; b <= H; b += H) for (let c = -H; c <= H; c += H) { const l = kerbs.get(hk(x + a, y + b, z + c)); if (l) for (const p of l) { const q = Math.sqrt((p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2) - p[3]; if (q < best) { best = q; if (q < -.5) return q; } } } for (const p of voids) { const q = Math.hypot(p[0] - x, p[1] - y, p[2] - z) - p[3]; if (q < best) best = q; } return best; };
      for (const e of segs) for (let k = 0, m = Math.ceil(e.g / .7); k <= m; k++) kerb(along(nodes[e.a].d, nodes[e.b].d, k / m), e.hw);
      for (const i of round) { const d = nodes[i].d; voids.push([d[0] * R, d[1] * R, d[2] * R, 3.7]); const o = { kind: APOC ? 'crater' : 'island', d, r: 1.35, size: 1, spin: rnd() * 6, tall: 3 }; obs.push(o); props.push(o); }
      const open = cells.filter(c => c.use === 'square' || c.use === 'cup'); S.net = net; S.open = open; for (const c of open) { voids.push([c.d[0] * R, c.d[1] * R, c.d[2] * R, 4.3]); if (c.feat === 'show') continue; if (TP || (MED && c.use === 'square') || c.feat === 'launch') { const q = { kind: KIT?.launch || (MED ? 'catapult' : 'cannon'), d: c.d, r: 0, size: 1, spin: rnd() * 6.28 }; props.push(q); S.cannons.push({ d: c.d, p: c.d.map(a => a * R), armed: true, prop: q }); continue; } if (MED) continue; if ((NEON && c.use === 'square') || c.feat === 'train') { const q = { kind: 'platform', d: c.d, r: 0, size: 1, spin: 0 }; props.push(q); S.trains.push({ d: c.d, p: c.d.map(a => a * R), armed: true, prop: q }); continue; } if ((AIR || APOC || STU || KIT) && c.use === 'cup') continue; if (KIT) { const q = KIT.square[open.indexOf(c) % KIT.square.length], o = { kind: q[0], d: c.d, r: q[1], size: 1, spin: rnd() * 6.28, tall: q[2] || 2 }; obs.push(o); props.push(o); continue; } const o = { kind: c.use === 'cup' ? 'cup' : AIR ? 'claim' : APOC ? 'crater' : STU ? 'wtower' : 'fountain', d: c.d, r: c.use === 'cup' ? 1.25 : 1.4, size: 1, spin: 0, tall: 3.2 }; obs.push(o); props.push(o); }
      const parks = cells.filter(c => c.use === 'park');
      if (HAS.planes) for (let tries = 0; tries < 900 && S.runways.length < HAS.planes; tries++) { const a = randDir(), t0 = flat0(a, randDir()), w = { a, t: t0, n: cross(a, t0), L: KIT?.strip || 44 }; let ok = !KIT?.stripAt || KIT.stripAt(rwPt(w, w.L / 2)); for (let q = -16; q <= w.L + 16 && ok; q += 2) { const p = rwPt(w, q); if (keep.some(k => gapTo(k, p) < 8) || S.runways.some(v => rwGap(v, p) < 10)) ok = false; } if (ok) S.runways.push(w); }
      if (HAS.train) { const T = S.trains, N = T.length, best = { n: -1, cost: 1e9, m: null }, go = (left, m) => { if (left.length < 2) { const ok = m.filter(([a, b]) => { const g = gapTo(T[a].d, T[b].d); return g > 26 && g < R * 1.8; }), cost = ok.reduce((c, [a, b]) => c + Math.abs(gapTo(T[a].d, T[b].d) - 55), 0); if (ok.length > best.n || (ok.length === best.n && cost < best.cost)) Object.assign(best, { n: ok.length, cost, m: ok }); return; } const [a, ...rest] = left; for (let k = 0; k < rest.length; k++) go(rest.filter((_, n) => n !== k), [...m, [a, rest[k]]]); if (left.length % 2) go(rest, m); };
        go(T.map((c, i) => i), []); for (const [a, q] of best.m || []) { T[a].to = q; T[q].to = a; const A = T[a].d, B = T[q].d, n = cross(A, B); S.rails.push({ a: A, b: B, n, t: cross(n, A), L: gapTo(A, B), from: a, to: q }); T[a].line = T[q].line = S.rails.length - 1; const L = S.rails[S.rails.length - 1], th = L.L / R; T[a].prop.face = L.t; T[q].prop.face = [0, 1, 2].map(k => -(-L.a[k] * Math.sin(th) + L.t[k] * Math.cos(th))); }
        T.forEach(c => { if (c.to === undefined) { c.dead = 1; props.splice(props.indexOf(c.prop), 1); } }); }
      const railAt = (d, ex) => { let lo = 99; for (const L of S.rails) { const s0 = d[0] * L.n[0] + d[1] * L.n[1] + d[2] * L.n[2], p = unit([0, 1, 2].map(k => d[k] - L.n[k] * s0)), c1 = cross(L.a, p), c2 = cross(p, L.b); if (c1[0] * L.n[0] + c1[1] * L.n[1] + c1[2] * L.n[2] < 0 || c2[0] * L.n[0] + c2[1] * L.n[1] + c2[2] * L.n[2] < 0) continue; if (Math.abs(Math.asin(Math.max(-1, Math.min(1, s0)))) * R - ex > 1.9) continue; lo = Math.min(lo, Math.max(1.1, railH(gapTo(L.a, p), L.L) - 1)); } return lo; };
      const hit = (A, B) => { const v = [0, 1, 2].map(k => (A.d[k] - B.d[k]) * R), dot = (a, b) => Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]); for (const x of [A.u, A.w, B.u, B.w]) if (dot(v, x) > A.h * dot(A.u, x) + A.g * dot(A.w, x) + B.h * dot(B.u, x) + B.g * dot(B.w, x) + .05) return false; return true; };
      const RIM = [[-1, -1], [-1, 1], [1, -1], [1, 1], [0, 1], [0, -1], [1, 0], [-1, 0], [.5, 1], [-.5, 1], [.5, -1], [-.5, -1], [1, .5], [1, -.5], [-1, .5], [-1, -.5], [0, 0]];
      const spanned = B => { const ks = new Set(), e = Math.hypot(B.h, B.g) + .1; for (const a of [-e, 0, e]) for (const b of [-e, 0, e]) for (const c of [-e, 0, e]) ks.add(hk(B.d[0] * R + a, B.d[1] * R + b, B.d[2] * R + c)); return ks; };
      const fits = B => { for (const [x, y] of RIM) { const p = unit([0, 1, 2].map(k => B.d[k] + (B.u[k] * x * B.h + B.w[k] * y * B.g) / R)); if ((S.runways.length && S.runways.some(w => rwGap(w, p) < 5)) || road(p) < .14 || keep.some(q => gapTo(q, p) < 5.6) || parks.some(q => gapTo(q.d, p) < 5.4)) return false; } for (const k of spanned(B)) for (const q of plots.get(k) || []) if (hit(B, q)) return false; return true; };
      const FUN = { stall: 3, teacups: 6, carousel: 8, hall: 8, helter: 9, drop: 10, wheel: 15, castle: 15 }, line = (B, n) => { const p0 = [0, 1, 2].map(k => B.d[k] + B.u[k] * (B.h + .55) / R), slots = []; for (let q = 0; q < n; q++) { const t = -B.g + .3 + q * .5, d = unit([0, 1, 2].map(k => p0[k] + B.w[k] * t / R)); if (keep.some(x => gapTo(x, d) < 6)) break; slots.push({ d, face: B.w.map(v => -v), who: -1 }); } if (slots.length > 2) S.queues.push(slots); };
      /* nothing tall gets built between your ship and the centrepiece, so it is in view when you land */
      const inView = B => { if (!S.show || B.d === S.show) return 99; const L = gapTo(home, S.show), x = gapTo(home, B.d); if (x > L || gapTo(B.d, S.show) > L) return 99; const n = unit(cross(home, S.show)), off = Math.abs(Math.asin(Math.max(-1, Math.min(1, B.d[0] * n[0] + B.d[1] * n[1] + B.d[2] * n[2])))) * R; return off < 1.6 + x / L * 2.6 + Math.hypot(B.h, B.g) * .8 ? 3.3 - x * .09 : 99; };
      const raise = (B, kind, tall) => { tall = Math.min(tall, inView(B)); if (HAS.train && S.rails.length) tall = Math.min(tall, railAt(B.d, Math.hypot(B.h, B.g))); const vol = B.h * B.g * 4 * tall, o = { kind, d: B.d, r: 0, wide: Math.hypot(B.h, B.g), box: { u: B.u, w: B.w, h: B.h, g: B.g }, size: 1, tall, spin: 0, face: B.u, worth: TP ? FUN[kind] || 5 : SUB ? Math.max(5, Math.min(10, Math.round(vol))) : Math.max(2, Math.min(15, Math.round(vol * .13))) }; if (TP) { const RR = { teacups: .98, carousel: 1, helter: .66, drop: .56 }[kind], CB = { wheel: [.55, .93], castle: [.9, .9], stall: [.92, .97] }[kind]; if (RR) o.rr = RR * Math.min(B.h, B.g); else if (CB) o.cb = { u: B.u, w: B.w, h: B.h * CB[0], g: B.g * CB[1] }; } if (KIT?.low?.includes(kind)) o.lift = -.04; obs.push(o); props.push(o); if (NEON || (KIT?.signs && KIT.signs.includes(kind))) neonSigns(o, B, tall); for (const k of spanned(B)) { if (!plots.has(k)) plots.set(k, []); plots.get(k).push(B); } };
      if (AIR) for (const c of open) if (c.use === 'cup') { const u = flat0(c.d, randDir()); raise({ d: c.d, u, w: cross(c.d, u), h: 1.3, g: 1.3 }, 'ctower', 6.2); }
      if (APOC) for (const c of open) if (c.use === 'cup') { const u = flat0(c.d, randDir()); raise({ d: c.d, u, w: cross(c.d, u), h: 1.25, g: 1.25 }, 'mast', 7.5); }
      if (STU) for (const c of open) if (c.use === 'cup') { const u = flat0(c.d, randDir()); raise({ d: c.d, u, w: cross(c.d, u), h: 3.3, g: 3.3 }, 'hill', 1.7); obs[obs.length - 1].rr = 3.25; { const h = obs[obs.length - 1], q = { kind: 'bigsign', d: c.d, r: 0, size: 1, spin: 0, face: u, lift: 1.3, host: h }; props.push(q); h.signs = [q]; } }
      if (SIGHTS) for (const c of open) if (c.use === 'cup' && !SEE?.show) S.show = c.d;
      if (KIT || SEE?.show) for (const c of open) if (KIT ? c.use === 'cup' : c.feat === 'show') { const [kind, h, g, tall, rr] = KIT?.cup || SEE.show, u = flat0(c.d, [0, 1, 2].map(k => home[k] - c.d[k])); S.show = c.d; raise({ d: c.d, u, w: cross(c.d, u), h, g }, kind, tall); if (rr) obs[obs.length - 1].rr = rr; }
      if (MED) for (const c of open) if (c.use === 'cup') { const u = flat0(c.d, randDir()); raise({ d: c.d, u, w: cross(c.d, u), h: 2.3, g: 2.3 }, 'fort', 3.2); }
      function neonSigns(o, B, tall) { o.signs = []; const at = (a, b) => unit([0, 1, 2].map(k => B.d[k] + (B.u[k] * a + B.w[k] * b) / R)), sgn = q => { q.r = 0; q.size = 1; q.spin = 0; q.host = o; q.hue = (rnd() * 6) | 0; props.push(q); o.signs.push(q); };
        if (rnd() < .85) { const side = rnd() < .5 ? 1 : -1, len = Math.min(.9, .45 + B.h * .3), hgt = Math.min(tall * .5, .9 + rnd() * 1.1); sgn({ kind: 'sign', d: at(B.h + len / 2, side * B.g * .62), face: B.u, lift: Math.max(.9, tall * (.35 + rnd() * .3)) - .22, sx0: .09, sy0: hgt, sz0: len }); }
        if (rnd() < .7) sgn({ kind: 'sign', d: at(B.h + .03, 0), face: B.u, lift: tall - .55 - rnd() * .4 - .22, sx0: B.g * (1.2 + rnd() * .4), sy0: .32 + rnd() * .14, sz0: .05 });
        if (tall > 3.2 && rnd() < .5) sgn({ kind: 'sign', d: at(-B.h - .03, 0), face: B.u.map(v => -v), lift: tall - .7 - .22, sx0: B.g * 1.3, sy0: .38, sz0: .05 }); }
      if (TP) {
        const big = ['wheel', 'castle', 'drop', 'carousel', 'helter', 'wheel', 'castle', 'drop', 'carousel', 'wheel', 'helter', 'castle', 'drop'], SZ = { wheel: [1.1, 2.6, 5.2], castle: [3, 3, 3.6], drop: [1.4, 1.4, 7.5], carousel: [2.6, 2.6, 2.4], helter: [1.7, 1.7, 4.8] };
        cells.filter(c => c.use === 'ride').forEach((c, n) => { const kind = big[n % big.length]; for (const k of [1, .85, .7]) { const [h, g, tall] = SZ[kind], u = flat0(c.d, randDir()), B = { d: c.d, u, w: cross(c.d, u), h: h * k, g: g * k }; if (fits(B)) { raise(B, kind, tall * k); line(B, 10); break; } } });
        for (const c of cells.filter(c => c.use === 'coaster')) {
          const a = flat0(c.d, randDir()), b = cross(c.d, a); let ok = null;
          for (const k of [1, .85, .7, .55]) { const pts = []; for (let q = 0; q < 64; q++) { const t = q / 64 * 6.2832, x = Math.cos(t) * 6 * k, y = Math.sin(t) * 4.2 * k + Math.sin(2 * t) * .9 * k; pts.push(unit([0, 1, 2].map(m => c.d[m] + (a[m] * x + b[m] * y) / R))); } if (pts.every(p => road(p) > .3 && keep.every(q => gapTo(q, p) > 6))) { ok = { pts, k }; break; } }
          if (!ok) { c.use = 'park'; continue; }
          const loop = ok.pts.map((d, q) => { const t = q / 64 * 6.2832, h = Math.max(.75, 1.9 + 1.5 * Math.sin(2 * t + 1) + .6 * Math.sin(3 * t)); return [d[0] * R, d[1] * R, d[2] * R, h]; });
          S.coasters.push({ pts: loop }); voids.push([c.d[0] * R, c.d[1] * R, c.d[2] * R, 6.6 * ok.k]);
          loop.forEach((p, q) => { const n = loop[(q + 1) % 64], d = [p[0] / R, p[1] / R, p[2] / R], f = flat0(d, [n[0] - p[0], n[1] - p[1], n[2] - p[2]]), len = Math.hypot(n[0] - p[0], n[1] - p[1], n[2] - p[2]); props.push({ kind: 'rail', d, r: 0, size: 1, sy0: 1, sx0: 1, sz0: len / .8 + .05, lift: p[3], face: f, spin: 0, pitch: Math.atan2(n[3] - p[3], len) }); if (q % 3 === 0) { props.push({ kind: 'post', d, r: 0, size: 1, sy0: p[3], sx0: 1, sz0: 1, spin: 0, face: f }); } });
        }
      }
      if (SIGHTS?.sets) {                                        // landmarks: [half depth, half width, height, round?, small things to stand around it]
        const names = Object.keys(SIGHTS.sets).sort(() => rnd() - .5);
        cells.filter(c => c.use === 'set').forEach((c, n) => { const kind = SIGHTS.setAt ? SIGHTS.setAt(c.d, names, n) : names[n % names.length], [h, g, tall, round, around] = SIGHTS.sets[kind]; for (let go = 0; go < 28; go++) { const k = [1, .88, .76, .64][go / 7 | 0], d0 = go % 7 ? near(c.d, 1.8) : c.d, u = flat0(d0, randDir()), B = { d: d0, u, w: cross(d0, u), h: h * k, g: g * k }; if (!fits({ ...B, h: B.h + .9, g: B.g + .9 })) continue; raise(B, kind, tall * k); const o = obs[obs.length - 1]; o.lift = -.03; if (round) o.rr = h * k;
          if (SIGHTS.court !== 0) for (const deep of [1.5, 1]) { const at = (x, y) => unit([0, 1, 2].map(m => B.d[m] + (B.u[m] * x + B.w[m] * y) / R)), F = { d: at(B.h + .15 + deep, 0), u: B.u, w: B.w, h: deep, g: B.g * .92 }; if (!fits(F)) continue; for (const c of spanned(F)) { if (!plots.has(c)) plots.set(c, []); plots.get(c).push(F); }
            for (const y of [-1, 1]) for (const [x, kd] of [[B.h + .5, SIGHTS.court?.[0] || SIGHTS.tree?.[0] || 'tree'], [B.h + deep * 2 - .2, SIGHTS.court?.[1] || LAMP]]) add(kd, at(x, y * B.g * .8), .25, kd === LAMP ? 1 : .62, .05); break; }
          for (let q = 0; q < (around ? 5 : 0); q++) { const a = rnd() * 6.283, out = Math.max(B.h, B.g) + 1.2, v = [0, 1, 2].map(m => B.u[m] * Math.cos(a) + B.w[m] * Math.sin(a)), d = unit([0, 1, 2].map(m => B.d[m] + v[m] * out / R)), kd = around[q % around.length]; if (road(d) > .3 && add(kd, d, .3, 1, .2)) props[props.length - 1].face = v.map(x => -x); } break; } });
      }
      if (STU) {
        const SETS = ['arena', 'galleon', 'rocket', 'saloon', 'dino', 'haunted', 'ufo', 'premiere'].sort(() => rnd() - .5), SZ = { dino: [2.5, 2.5, 3], haunted: [2.4, 2.4, 3.2], ufo: [2.5, 2.5, 2.6], premiere: [1.9, 3, 2.6], arena: [2.8, 2.8, 1.45], galleon: [1.45, 3.3, 2.7], rocket: [1.7, 1.7, 5.6], saloon: [1.5, 3.4, 1.9] };
        const dress = (B, kind) => { const out = Math.max(B.h, B.g) + 1.35; for (let k = 0; k < 5; k++) { const a = rnd() * 6.283, v = [0, 1, 2].map(m => B.u[m] * Math.cos(a) + B.w[m] * Math.sin(a)), d = unit([0, 1, 2].map(m => B.d[m] + v[m] * out / R)), kd = k < 2 ? 'camera' : k < 4 ? 'lights' : 'chair'; if (road(d) > .3 && add(kd, d, .3, 1, .2)) props[props.length - 1].face = v.map(x => -x); } };
        cells.filter(c => c.use === 'set').forEach((c, n) => { const kind = SETS[n % SETS.length]; for (const k of [1, .86, .72]) { const [h, g, tall] = SZ[kind], u = flat0(c.d, randDir()), B = { d: c.d, u, w: cross(c.d, u), h: h * k, g: g * k }; if (fits({ ...B, h: B.h + 1.3, g: B.g + 1.3 })) { raise(B, kind, tall * k); obs[obs.length - 1].lift = -.03; if (kind === 'arena' || kind === 'rocket' || kind === 'ufo' || kind === 'dino') obs[obs.length - 1].rr = h * k; dress(B, kind); break; } } });
      }
      const rank = { main: 0, street: 1, lane: 2 };
      for (const e of segs.slice().sort((a, b) => rank[a.kind] - rank[b.kind])) for (const s of [1, -1]) {
        const A = nodes[e.a].d, C = nodes[e.b].d; let t = .2; const lane = e.kind === 'lane', main = e.kind === 'main';
        while (t < e.g - .8) {
          const W = main ? 3 + rnd() * 3 : lane ? 1.8 + rnd() * 1.6 : 2.2 + rnd() * 2.6; let done = 0;
          for (const [wide, deep] of TP ? (rnd() < .78 ? [[2.6 + rnd() * .6, 2.6 + rnd() * .3], [2.2, 2.2], [1.5, 1.2]] : [[1.5 + rnd() * .3, 1.2]]) : SUB ? [[2 + rnd() * .7, 1.8 + rnd() * .5], [1.7, 1.6]] : [[W, main ? 4.2 : 3.4], [W, 2.5], [W * .68, 1.9], [1.35, 1.25]]) {
            const m = along(A, C, Math.min(.99, (t + wide / 2) / e.g)), dir = flat0(m, [0, 1, 2].map(k => C[k] - A[k])), out = cross(m, dir).map(v => v * s), l = e.hw + (TP ? (deep < 1.5 ? .3 : .85) : SUB ? (main ? .95 : 1.25) : .88) + deep / 2, d = unit([0, 1, 2].map(k => m[k] + out[k] * l / R)), u = flat0(d, out.map(v => -v)), B = { d, u, w: cross(d, u), h: deep / 2, g: wide / 2 };
            if (!fits(B)) continue; if (KIT) { const q = KIT.front({ wide, deep, main, lane, square: Math.abs(wide - deep) < .7, rnd, d, e, s }); if (q) raise(B, q[0], q[1]); done = wide; break; } if (TP) { if (deep < 1.5) raise(B, 'stall', .95 + rnd() * .25); else { const z2 = rnd(), sq = Math.abs(wide - deep) < .5, kind = !sq || z2 < .3 ? 'hall' : z2 < .55 ? 'teacups' : z2 < .8 ? 'carousel' : z2 < .9 ? 'helter' : 'drop', tall = { hall: 1.5 + rnd() * .4, teacups: .9, carousel: 1.9, helter: 3.6, drop: 5.5 }[kind]; raise(B, kind, tall); line(B, 5 + ((rnd() * 5) | 0)); } done = wide; break; } if (APOC) { const tw = rnd() < (main ? .36 : .18); if (deep < 1.5) raise(B, 'ruinC', 1 + rnd() * .5); else raise(B, tw ? 'ruinB' : 'ruinA', tw ? 3.4 + rnd() * 2.6 : 1.5 + rnd() * 1.1); done = wide; break; }
            if (STU) { if (deep < 1.8) { raise(B, 'trailer', .9); done = wide; break; } const sk = (e.air ||= {})[s] ||= main || rnd() < .6 ? 'stage' : 'office'; raise(B, sk, sk === 'stage' ? 2.35 : 1.3); done = wide; break; }
            if (AIR) { if (deep < 1.8) { done = wide; break; } const ak = (e.air ||= {})[s] ||= main ? 'terminal' : ['apron', 'apron', 'hangar', 'carpark', 'terminal'][(rnd() * 5) | 0]; raise(B, ak, ak === 'terminal' ? 1.35 : ak === 'hangar' ? 1.9 : ak === 'apron' ? 1.4 : 1.55); done = wide; break; } if (MED) { const sq = Math.abs(wide - deep) < .8, tw = sq && rnd() < (main ? .16 : .07); if (deep < 1.5) raise(B, rnd() < .35 ? 'stall' : 'tudor', 1.25 + rnd() * .4); else raise(B, tw ? 'keep' : 'tudor', tw ? 3.2 + rnd() * 1.2 : (main ? 1.7 : 1.45) + rnd() * .8); done = wide; break; } if (SUB) { const shop = main && rnd() < .3; raise(B, shop ? 'flat' : 'house', shop ? 1.2 + rnd() * .5 : 1.25 + rnd() * .45); done = wide; break; } const sq = Math.abs(wide - deep) < .7, tower = rnd() < (main ? .8 : lane ? .06 : .36), tall = tower ? (main ? 4 + rnd() * 4.2 : 3.2 + rnd() * 2.4) : lane ? 1.6 + rnd() * 1.1 : 2 + rnd() * 1.5;
            raise(B, tower ? 'tower' + (sq && rnd() < .5 ? 'C' : rnd() < .5 ? 'A' : 'B') : 'flat', tall); done = wide; break;
          }
          t += done ? done + (KIT ? KIT.gap(rnd) : TP ? (rnd() < .55 ? .02 : 2 + rnd() * .8) : STU ? .4 + rnd() * .5 : APOC ? (rnd() < .22 ? 1.6 + rnd() : .07) : SUB ? .8 + rnd() * 1.3 : rnd() < .13 ? 1.5 : .07) : .7;
        }
      }
      /* fill in behind the street fronts, leaving the odd courtyard */
      for (let i = 0; i < (SUB || TP ? 0 : 2600); i++) {
        const d = randDir(); if (road(d) < .8 || (STU && rnd() < .5) || (KIT && rnd() > (typeof KIT.dense === 'function' ? KIT.dense(d) : KIT.dense ?? 1))) continue; const l = plots.get(hk(d[0] * R, d[1] * R, d[2] * R)), by = l && l[(rnd() * l.length) | 0], u = flat0(d, by ? by.u : randDir()), w = cross(d, u); if (!by && rnd() < .5) continue;
        for (const z of [3.6, 2.8, 2.1, 1.5, 1.15]) { const B = { d, u, w, h: z / 2, g: z * (.8 + rnd() * .45) / 2 }; if (!fits(B)) continue; const tower = z > 2 && rnd() < (MED ? .12 : .4); if (KIT) { const q = KIT.fill({ z, rnd, d }); if (q) raise(B, q[0], q[1]); break; } if (AIR) { const q = rnd(), k = z > 1.4 && q < .45 ? 'apron' : q < .8 ? 'hangar' : 'carpark'; raise(B, k, k === 'hangar' ? 1.9 : k === 'apron' ? 1.4 : 1.55); } else if (APOC) raise(B, tower ? 'ruinB' : z < 1.6 ? 'ruinC' : 'ruinA', tower ? 3.2 + rnd() * 2.6 : z < 1.6 ? 1 + rnd() * .5 : 1.5 + rnd() * 1.2); else if (STU) raise(B, z > 2 ? 'stage' : 'trailer', z > 2 ? 2.35 : .9); else if (MED) raise(B, tower ? 'keep' : 'tudor', tower ? 3 + rnd() * 1.2 : 1.45 + rnd() * .8); else raise(B, tower ? 'tower' + 'ABC'[(rnd() * 3) | 0] : 'flat', tower ? 3.4 + rnd() * 3.4 : 1.7 + rnd() * 1.4); break; }
      }
      if (TP) for (let i = 0; i < 9000; i++) {
        const d = randDir(); if (road(d) < 1.1) continue; const l = plots.get(hk(d[0] * R, d[1] * R, d[2] * R)), by = l && l[(rnd() * l.length) | 0], u = flat0(d, by ? by.u : randDir()), w = cross(d, u);
        if (rnd() < .08) { const B = { d, u, w, h: 1.1, g: 2.6 }; if (fits({ ...B, h: B.h + 1.7, g: B.g + 1.7 })) { raise(B, 'wheel', 5.2); line(B, 8); continue; } }
        for (const z of [3.4, 2.7, 2.2, 1.5]) { const B = { d, u, w, h: z / 2, g: z / 2 }; if (!fits({ ...B, h: B.h + 1.7, g: B.g + 1.7 })) continue; if (z < 2) { raise(B, 'stall', .95 + rnd() * .25); break; } const k = rnd(), kind = k < .25 ? 'hall' : k < .45 ? 'teacups' : k < .7 ? 'carousel' : k < .85 ? 'helter' : z > 3 ? 'castle' : 'drop'; raise(B, kind, { hall: 1.5 + rnd() * .4, teacups: .9, carousel: 1.9 + (z > 3 ? .4 : 0), helter: 3.8, drop: 5.8, castle: 3.4 }[kind]); line(B, 4 + ((rnd() * 5) | 0)); break; }
      }
      const games = [];
      parks.forEach((c, n) => {                              // some parks have a football pitch or a basketball court instead of a pond
        if (!(SUB ? n % 3 === 1 : KIT ? KIT.games && n % 3 === 1 : !TP && !AIR && !APOC && !STU && !MED && n % 3 === 1)) return; const kind = SUB ? 'pitch' : 'court', [hw, hl] = SUB ? [2.4, 3.8] : [1.8, 2.9];
        for (const k of [1, .85, .72]) for (let q = 0; q < 12; q++) { const u = flat0(c.d, randDir()), w = cross(c.d, u), pt = (x, y) => unit([0, 1, 2].map(m => c.d[m] + (w[m] * x * hw * k + u[m] * y * hl * k) / R)); if ([[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]].some(([x, y]) => road(pt(x, y)) < .9)) continue;
          props.push({ kind, d: c.d, r: 0, size: k, spin: 0, face: u }); for (const y of [1, -1]) props.push({ kind: SUB ? 'goal' : 'hoop', d: pt(0, y * (SUB ? .93 : .9)), r: 0, size: SUB ? k * 1.1 : k, spin: 0, face: u.map(v => -v * y) }); const o = { kind, d: c.d, r: hl * k * .86 }; obs.push(o); games.push(o); c.game = 1; return; }
      });
      for (const c of parks) { if (!c.game && road(c.d) > 1.6 && (!KIT || rnd() < (KIT.ponds ?? 1))) { const o = { kind: 'pond', d: c.d, r: 1.25 }; obs.push(o); ponds.push(o); } for (let i = 0; i < 40; i++) { const d = near(c.d, 5.4); if (road(d) > .45) add(KIT ? KIT.tree[(rnd() * KIT.tree.length) | 0] : APOC ? 'deadtree' : STU ? 'palm' : rnd() < .7 ? 'tree' : 'pine', d, .4, .7 + rnd() * .45, .7); } }
      for (const o of games) obs.splice(obs.indexOf(o), 1);      // only there to keep the trees off the grass
      const inBox = d => { for (const B of plots.get(hk(d[0] * R, d[1] * R, d[2] * R)) || []) { const v = [0, 1, 2].map(k => (d[k] - B.d[k]) * R); if (Math.abs(v[0] * B.u[0] + v[1] * B.u[1] + v[2] * B.u[2]) < B.h && Math.abs(v[0] * B.w[0] + v[1] * B.w[1] + v[2] * B.w[2]) < B.g) return true; } return false; };
      const fields = []; if (KIT?.fields) for (let i = 0; i < 5000 && fields.length < KIT.fields[1]; i++) {      // patches of farmland, painted on the ground
        const d = randDir(), k = .5 + rnd() * .55, u = flat0(d, randDir()), w = cross(d, u), [hw, hl] = [2.2 * k, 3 * k], pt = (x, y) => unit([0, 1, 2].map(m => d[m] + (w[m] * x * hw + u[m] * y * hl) / R)); if ((KIT.fieldAt && !KIT.fieldAt(d)) || fields.some(f => gapTo(f.d, d) < f.r + hl + .3) || parks.some(c => gapTo(c.d, d) < 7)) continue;
        if ([-1, -.5, 0, .5, 1].some(x => [-1, -.6, -.2, .2, .6, 1].some(y => { const q = pt(x, y); return road(q) < .45 || inBox(q); }))) continue; fields.push({ d, r: hl }); props.push({ kind: KIT.fields[0], d, r: 0, size: k, spin: 0, face: u });
      }
      const offFields = d => fields.every(f => gapTo(f.d, d) > f.r * .95);
      if (KIT?.posts) for (const [kind, n, r, size = 1, gap = 1.2] of KIT.posts) for (let i = 0, c = 0; i < 900 && c < n; i++) { const d = randDir(); if (road(d) > gap && !inBox(d) && offFields(d) && add(kind, d, r, size, .4)) c++; }
      if (HAS.train) for (const L of S.rails) for (let q = 2.2; q < L.L - 1; q += 4.6) { const d = railPt(L, q), h = railH(q, L.L), e = railPt(L, q + .2); if (h > 1.3 && !inBox(d)) S.pylons.push({ d, h, f: [0, 1, 2].map(k => e[k] - d[k]) }); }
      for (let i = 0; i < (KIT ? KIT.trees ?? 260 : SUB ? 1500 : TP ? 2400 : 260); i++) { const d = randDir(); if (road(d) > (SUB ? .9 : TP ? 1.1 : KIT?.wildGap || 1.5) && !inBox(d) && offFields(d)) add(KIT ? (KIT.wild || KIT.tree)[(rnd() * (KIT.wild || KIT.tree).length) | 0] : APOC ? 'deadtree' : STU ? 'palm' : (SUB || TP) && rnd() < .3 ? 'pine' : 'tree', d, .4, SUB || TP ? .5 + rnd() * .45 : .55 + rnd() * .3, KIT?.treeGap || .35); }
      if (TP) for (let i = 0; i < 1600; i++) { const d = randDir(); if (road(d) > .6 && !inBox(d)) { const q = rnd(); props.push({ kind: q < .45 ? 'planter' : q < .7 ? 'balloons' : q < .9 ? 'bench' : 'cart', d, r: 0, size: q > .9 ? .9 : 1, spin: rnd() * 6.28 }); } }
      if (SUB) for (const o of obs.slice()) if (o.box && o.kind === 'house') {      // back gardens
        const B = o.box, spot = (x, y) => unit([0, 1, 2].map(k => o.d[k] + (B.w[k] * x + B.u[k] * y) / R)); let left = 2;
        for (const [x, y] of [[0, -B.h - .95], [B.g + .7, -.2], [-B.g - .7, .1], [.7, -B.h - 1.7], [-.8, -B.h - 1.6]]) { if (!left || rnd() < .35) continue; const d = spot(x, y); if (road(d) < 1.25 || inBox(d) || obs.some(q => reachOf(q, d) < q.r + .75) || games.some(q => gapTo(q.d, d) < q.r + 1.4)) continue; const z = rnd(); props.push({ kind: z < .24 ? 'paddling' : z < .56 ? 'flowerbed' : z < .78 ? 'veg' : 'picnic', d, r: 0, size: .82 + rnd() * .2, spin: 0, face: Math.abs(y) < 1 ? B.w : B.u }); left--; }
      }
      if (SUB || TP || APOC || STU || AIR) for (let i = 0; i < (TP ? 3200 : APOC ? 1800 : STU ? 900 : AIR ? 1100 : 1400); i++) { const d = randDir(); if (road(d) > .35 && !inBox(d) && obs.every(o => reachOf(o, d) > o.r + .2)) props.push({ kind: APOC || rnd() < .55 ? 'tuft' : 'flower', d, r: 0, size: .7 + rnd() * .6, spin: rnd() * 6.28 }); }
      if (KIT?.scatter) for (const [kind, n, gap = .35, size = .8] of KIT.scatter) for (let i = 0; i < n; i++) { const d = randDir(); if (road(d) > gap && !inBox(d) && offFields(d) && obs.every(o => reachOf(o, d) > o.r + .25)) props.push({ kind, d, r: 0, size: size + rnd() * .35, spin: rnd() * 6.28 }); }
      const forks = i => nodes[i].next.length > 2;
      for (const e of segs) {
        const A = nodes[e.a].d, B = nodes[e.b].d, mid = along(A, B, .5), dir = flat0(mid, [0, 1, 2].map(k => B[k] - A[k])), side = cross(mid, dir), off = (k, l) => { const c = along(A, B, k); return unit([0, 1, 2].map(i => c[i] + side[i] * l / R)); }, z = rnd(), s = rnd() < .5 ? 1 : -1, sunk = p => { const o = props[props.length - 1]; if (o && o.d === p) o.face = dir.map(v => v * s); };
        if (e.kind === 'lane') { if (z < .14) add(CART, off(.5, s * .75), .4, .9, .2); else if (z < .34) add(LAMP, off(.5, s * 1.1), .12, .85, .2); continue; }
        if (SIGHTS?.arch && e.g > 4.5) { const q = SIGHTS.arch({ d: mid, rnd, main: e.kind === 'main' }); if (q) props.push({ kind: q, d: mid, r: 0, size: 1, spin: 0, face: dir, sx0: e.hw + .75, sy0: 1, sz0: 1 }); }
        if (TP) { for (let x = 1.2; x < e.g - 1.2; x += 1.7) if (rnd() < .55) { const q = rnd(), sg = rnd() < .5 ? 1 : -1, kind = q < .4 ? 'planter' : q < .75 ? 'bench' : 'bin'; const d = off(x / e.g, sg * (e.hw - (kind === 'planter' ? .42 : .3))), o = { kind, d, r: 0, size: 1, spin: rnd() * 6.28 }; if (kind === 'bench') o.face = side.map(v => -v * sg); props.push(o); } const k = .2 + rnd() * .6; if (z < .3) props.push({ kind: 'balloons', d: off(k, s * (e.hw - .4)), r: 0, size: 1, spin: rnd() * 6.28 }); else if (z < .55) props.push({ kind: 'cart', d: off(k, s * (e.hw - .55)), r: 0, size: .9, spin: rnd() * 6.28 }); if (rnd() < .6) add('lamp', off(.25 + rnd() * .5, -s * (e.hw + .02)), .12, 1, .3); continue; }
        if (!MED && e.kind === 'main' && z < (SUB ? .12 : .3) && e.g > 4.5) { const c = off(.5, s * 1.55), ends = [-1, 1].map(q => unit([0, 1, 2].map(k => c[k] + dir[k] * q * 1.15 / R))); if (clear(c, .6, .3)) { const o = { kind: BUS, d: c, r: .56, len: 1.15, ends, size: 1, spin: 0, face: dir.map(v => v * s) }; obs.push(o); props.push(o); } }
        else if (z < .62) { const p = off(.3 + rnd() * .4, s * (e.hw - .78)); if (add(CAR, p, .62, .82, .3, 0)) sunk(p); }
        else if (z < .72) add(HYD, off(.4, s * (e.hw + .66)), .16, .95, .1);
        if (rnd() < .5) add(LAMP, off(.25 + rnd() * .5, -s * (e.hw + .68)), .1, 1, .1);
        if ((STU || KIT?.stars) && e.kind === 'main') for (const sg of [1, -1]) for (let x = 1.4; x < e.g - 1.4; x += 2.2) props.push({ kind: KIT?.stars || 'star', d: off(x / e.g, sg * (e.hw + .38)), r: 0, size: 1, spin: 0, face: dir, lift: -.02 });
        if ((STU || KIT?.avenue) && e.kind !== 'lane') for (const sg of [1, -1]) for (let x = 2.2; x < e.g - 2.2; x += e.kind === 'main' ? 4.4 : 6.6) { const d = off(x / e.g, sg * (e.hw + .62)); if (road(d) > .2) add(KIT?.avenue || 'palm', d, .22, KIT ? .9 : .62 + rnd() * .12, .05); }
        if (KIT?.kerb && e.kind !== 'lane') for (const sg of [1, -1]) for (let x = 1.6 + rnd() * 2; x < e.g - 1.6; x += KIT.kerbGap || 4.4) { const d = off(x / e.g, sg * (e.hw + .62)), q = KIT.kerb({ d, rnd, main: e.kind === 'main' }); if (!q || road(d) < .2) continue; const [kind, r = .3, size = 1, pad = .1] = q; if (inBox(d) || !add(kind, d, r, size, pad, 0)) continue; props[props.length - 1].face = side.map(v => -v * sg); }
        if (KIT?.track) for (let x = .8; x < e.g - .4; x += 1.5) props.push({ kind: KIT.track, d: along(A, B, x / e.g), r: 0, size: 1, spin: 0, face: dir });
        const a0 = forks(e.a) ? e.hw + 1.6 : .4, b0 = forks(e.b) ? e.hw + 1.6 : .4; if (!MED && !KIT?.plain) for (let x = a0 + .5; x < e.g - b0; x += APOC ? 2.4 : 1.5) props.push({ kind: APOC ? 'fdash' : AIR && e.kind === 'main' ? 'ydash' : 'dash', d: along(A, B, x / e.g), r: 0, size: 1, spin: 0, face: dir, ...(AIR && e.kind === 'main' && { sx0: 1, sy0: 1, sz0: 1.3 }) });
        if (AIR && e.kind === 'main') for (const sg of [1, -1]) for (let x = a0 + .4; x < e.g - b0; x += 2) { const d = off(x / e.g, sg * (e.hw - .1)); if (road(d) > -.3) props.push({ kind: 'rwlight', d, r: 0, size: .8, spin: 0, hue: 3 }); }
        for (const [f, x] of [[e.a, (e.hw + .75) / e.g], [e.b, 1 - (e.hw + .75) / e.g]]) if (forks(f) && !round.includes(f) && e.g > 4.6) { if (!MED && !AIR && !APOC && !KIT?.plain) props.push({ kind: 'zebra', d: along(A, B, x), r: 0, size: e.hw / 1.75, spin: 0, face: dir }); (e.zebra ||= {})[f] = 1; }
      }
      for (const c of open) for (let i = 0; i < 5; i++) add(rnd() < .5 ? (CART) : LAMP, near(c.d, 3.6), .4, 1, .8);
      if (APOC) {
        for (const e of segs) { if (e.kind === 'lane' || e.g < 5 || rnd() > .34) continue; const A = nodes[e.a].d, B = nodes[e.b].d, c = along(A, B, .35 + rnd() * .3), sd = cross(c, unit([0, 1, 2].map(k => B[k] - A[k]))), sg = rnd() < .5 ? 1 : -1; add('rubble', unit([0, 1, 2].map(k => c[k] + sd[k] * sg * (e.hw - .7) / R)), .82, .9 + rnd() * .25, .05); }
        for (const o of props.slice()) if (o.box && (o.kind === 'ruinA' || o.kind === 'ruinB') && rnd() < .2) { o.signs = o.signs || []; for (const q of [{ kind: 'flames', d: o.d, r: 0, size: Math.min(1.3, .7 + Math.min(o.box.g, o.box.h) * .35), spin: rnd() * 6.28, lift: o.tall - .27, host: o }, { kind: 'smoke', d: o.d, r: 0, size: 1 + rnd() * .5, spin: rnd() * 6.28, lift: o.tall + .45, host: o }]) { props.push(q); o.signs.push(q); } }
        for (let i = 0, n = 0; i < 4000 && n < 70; i++) { const d = randDir(), q = road(d); if (q > .3 && q < 1.1 && !inBox(d) && add('firebarrel', d, .22, 1, .3)) n++; }
      }
      if (S.runways.length) { for (let i = props.length - 1; i >= 0; i--) { const o = props[i]; if (!o.box && S.runways.some(w => rwGap(w, o.d) < 4.6)) { props.splice(i, 1); const j = obs.indexOf(o); if (j >= 0) obs.splice(j, 1); } }
        const off = (w, q, l) => { const c = rwPt(w, q); return unit([0, 1, 2].map(k => c[k] + w.n[k] * l / R)); }, flat = (kind, d, face, sx0, sz0, lift, extra = {}) => props.push({ kind, d, r: 0, size: 1, spin: 0, face, sx0, sy0: 1, sz0, lift, ...extra });
        for (const w of S.runways) {
          for (let q = 3; q < w.L - 3; q += 3.4) flat('dash', rwPt(w, q), rwTan(w, q), 2.2, 2.4, .105);
          for (let q = 0; q < w.L; q += 3.2) for (const l of [-2.35, 2.35]) flat('dash', off(w, q + 1.6, l), rwTan(w, q + 1.6), 1, 4, .105);
          /* beside the runway: a windsock, fuel trucks and baggage trains */
          for (const [kind, q, l] of KIT?.airside || [['windsock', 1, 3.6], ['windsock', w.L - 1, -3.6], ['fueltruck', 9, 3.7], ['bagtrain', 19, -3.8], ['fueltruck', 30, -3.7], ['bagtrain', 37, 3.8]]) { const d = off(w, q, l); if (S.runways.every(v => v === w || rwGap(v, d) > 3.4) && !inBox(d)) props.push({ kind, d, r: 0, size: 1.15, spin: 0, face: rwTan(w, q) }); }
          for (const q of [1.5, w.L - 1.5]) for (const l of [-1.75, -1.25, -.75, .75, 1.25, 1.75]) flat('dash', off(w, q, l), rwTan(w, q), 2.2, 2.6, .105);
          for (let q = 0; q <= w.L; q += 3.2) for (const l of [-2.85, 2.85]) flat('rwlight', off(w, q, l), rwTan(w, q), 1, 1, .001, { hue: q < 1 ? 1 : q > w.L - 1 ? 2 : 0 });
          if (AIR) for (const l of [-3.75, 3.75]) for (let q = 4; q < w.L - 4; q += 3) { const a = off(w, q, l), b = off(w, q + 3, l), m = off(w, q + 1.5, l); flat('belt', m, rwTan(w, q + 1.5), 1.25, 3.06, -.02); S.belts.push({ a, b, n: cross(a, b), hw: .65, g: gapTo(a, b) }); }
        } }
      if (KIT?.slides) { let left = KIT.slides; for (const e of segs.slice().sort(() => rnd() - .5)) { if (!left) break; if (e.kind === 'lane' || e.g < 5.5 || e.zebra) continue; left--; const A = nodes[e.a].d, B = nodes[e.b].d, a = along(A, B, .16), b = along(A, B, .84), g = gapTo(a, b), n = Math.max(1, Math.round(g / 1.5)); for (let k = 0; k < n; k++) { const d = along(a, b, (k + .5) / n); props.push({ kind: KIT.slide, d, r: 0, size: 1, spin: 0, face: flat0(d, [0, 1, 2].map(i => b[i] - a[i])), sx0: 1, sy0: 1, sz0: g / n / 1.5 }); } S.belts.push({ a, b, n: cross(a, b), hw: .72, g }); } }
      const pave = (d, q) => touchLand(d[0] * R, d[1] * R, d[2] * R, q, f => { ground[f] = 2; });
      for (const e of segs) for (let k = 0, m = Math.ceil(e.g * 1.5); k <= m; k++) pave(along(nodes[e.a].d, nodes[e.b].d, k / m), e.hw - .1); for (const i of round) pave(nodes[i].d, 3.6); for (const c of open) pave(c.d, 4.1); for (const w of S.runways) for (let q = -1; q <= w.L + 1; q += .7) pave(rwPt(w, q), 2.5);
      for (const p of ponds) touchLand(p.d[0] * R, p.d[1] * R, p.d[2] * R, p.r + .25, f => { ground[f] = 1; });
      for (let i = 0; i < M.count; i++) { if (ground[i] === 1) continue; if (ground[i] === 2) { S.landTotal++; continue; } const d = [M.mid[i * 3] / R, M.mid[i * 3 + 1] / R, M.mid[i * 3 + 2] / R]; if (!inBox(d)) S.landTotal++; if (SUB || TP ? parks.some(c => gapTo(c.d, d) < 5) : road(d) > 1.3 && keep.every(q => gapTo(q, d) > 5) || parks.some(c => gapTo(c.d, d) < 5.5)) park[i] = 1; }
      const miles = segs.reduce((a, e) => a + e.g, 0); net.spot = () => { let x = rnd() * miles, e = segs[0]; for (e of segs) if ((x -= e.g) < 0) break; const A = nodes[e.a].d, B = nodes[e.b].d, c = along(A, B, rnd()), q = cross(c, unit([0, 1, 2].map(k => B[k] - A[k]))), l = (rnd() * 2 - 1) * (e.hw - .4); return unit([0, 1, 2].map(k => c[k] + q[k] * l / R)); };
    }
    obs.forEach((o, i) => { o.id = i; o.x = o.d[0] * R; o.y = o.d[1] * R; o.z = o.d[2] * R; });
    /* which obstacles can be felt from each patch of ground */
    const OC = 2, OG = Math.ceil(G / OC) + 1, oCell = (x, y, z) => ((x + OFF) / OC | 0) + ((y + OFF) / OC | 0) * OG + ((z + OFF) / OC | 0) * OG * OG, felt = new Map();
    for (const o of obs) { if (o.ends) o.ab = o.ends.map(p => p.map(a => a * R)); const e = (o.wide || o.r) + .9 + (o.ends ? o.len || WALL : 0), seen = new Set(); for (let x = o.x - e; x <= o.x + e + OC; x += OC) for (let y = o.y - e; y <= o.y + e + OC; y += OC) for (let z = o.z - e; z <= o.z + e + OC; z += OC) { const k = oCell(Math.min(x, o.x + e), Math.min(y, o.y + e), Math.min(z, o.z + e)); if (!seen.has(k)) { seen.add(k); if (!felt.has(k)) felt.set(k, []); felt.get(k).push(o); } } }
    for (const p of props) { p.x = p.d[0] * R; p.y = p.d[1] * R; p.z = p.d[2] * R; const q = p.box ? [0, 1, 2].map(k => p.d[k] * R + p.box.u[k] * (p.box.h + .8)) : [p.x, p.y, p.z]; p.spot = spotAt(...q); }
    Object.assign(S, { props, towns, ponds, roads, obs });

    function touchLand(x, y, z, r, fn) {
      const e = Math.ceil(r / CELL), q = r * r;
      for (let c = -e; c <= e; c++) for (let b = -e; b <= e; b++) for (let a = -e; a <= e; a++) {
        const k = cellOf(x + a, y + b, z + c); if (k < 0 || k >= G2 * G) continue;
        for (let n = M.start[k]; n < M.start[k + 1]; n++) { const f = M.list[n] * 3; if ((M.mid[f] - x) ** 2 + (M.mid[f + 1] - y) ** 2 + (M.mid[f + 2] - z) ** 2 < q) fn(M.list[n]); }
      }
    }
    function spotAt(x, y, z) { let best = 0, bd = 9; touchLand(x, y, z, 1.4, f => { const q = (M.mid[f * 3] - x) ** 2 + (M.mid[f * 3 + 1] - y) ** 2 + (M.mid[f * 3 + 2] - z) ** 2; if (q < bd) { bd = q; best = f; } }); return best; }

    /* ---- helpers on the globe ---- */
    const fix = i => { const a = i * 3, l = R / Math.hypot(P[a], P[a + 1], P[a + 2]); P[a] *= l; P[a + 1] *= l; P[a + 2] *= l; };
    const flat = (v, x, y, z) => { const k = (v[0] * x + v[1] * y + v[2] * z) / (R * R); v[0] -= x * k; v[1] -= y * k; v[2] -= z * k; const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };
    const toward = (i, x, y, z) => flat([x - P[i * 3], y - P[i * 3 + 1], z - P[i * 3 + 2]], P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    function place(i, d, who) {
      P[i * 3] = d[0] * R; P[i * 3 + 1] = d[1] * R; P[i * 3 + 2] = d[2] * R; stay[i] = 0; wX[i] = 0; wB[i] = -1; wGo[i] = -1; owner[i] = who; value[i] = 1; phase[i] = rnd() * 6.28; pop[i] = 0; cool[i] = 0; timer[i] = 0; pace[i] = 0;
      D.set(flat(randDir(), P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), i * 3);
    }
    /* finding a way through the streets */
    const blocked = (x, y, z, m) => { const l = felt.get(oCell(x, y, z)); if (l) for (const o of l) if (o.box && !o.gone) { const b = o.box, a = x - o.x, c = y - o.y, e = z - o.z; if (Math.abs(a * b.u[0] + c * b.u[1] + e * b.u[2]) < b.h + m && Math.abs(a * b.w[0] + c * b.w[1] + e * b.w[2]) < b.g + m) return true; } return false; };
    const sees = (p, q) => { const g = far(p, q), n = Math.ceil(g / .7); for (let i = 1; i < n; i++) { const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k, z = p[2] + (q[2] - p[2]) * k, l = R / Math.hypot(x, y, z); if (blocked(x * l, y * l, z * l, .3)) return false; } return true; };
    const nearestNode = p => { let best = 0, bd = 1e9; net.live.forEach(i => { const n = net.nodes[i]; const q = far(n.p, p); if (q < bd) { bd = q; best = i; } }); return best; };
    function nav(p, q) {
      if (!CITY || (far(p, q) < 17 && sees(p, q))) return q; const b = nearestNode(q); let best = q, bd = 1e9;
      net.live.forEach(i => { const n = net.nodes[i]; const g = far(n.p, p); if (g > 14) return; const c = g * .93 + net.D[i * net.n + b]; if (c < bd && sees(p, n.p)) { bd = c; best = n.p; } }); return bd < 1e9 ? best : net.nodes[nearestNode(p)].p;
    }
    S.nav = nav; S.away = (i, t, h, at) => { const d = runFrom(i, t, h); return [0, 1, 2].map(k => at[k] + d[k] * 4); }; const go = (i, x, y, z) => { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], q = nav(p, [x, y, z]); return toward(i, ...q); };
    const hidden = (p, q) => { const g = far(p, q), n = Math.ceil(g / .6); for (let i = 1; i < n; i++) { const k = i / n, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k, z = p[2] + (q[2] - p[2]) * k, l = R / Math.hypot(x, y, z), c = [x * l, y * l, z * l]; if (blocked(...c, 0)) return true; const f = felt.get(oCell(...c)); if (f) for (const o of f) if (!o.gone && !o.box && COVER[o.kind]) { if (o.ab) { const [a, b] = o.ab, e = [0, 1, 2].map(v => b[v] - a[v]), t = Math.max(0, Math.min(1, e.reduce((s, v, j) => s + v * (c[j] - a[j]), 0) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2))); if (far(c, a.map((v, j) => v + e[j] * t)) < .35) return true; } else if (far(c, [o.x, o.y, o.z]) < o.r) return true; } } return false; };
    const spots = (w, at, you, d) => { if (d < 3.5) return true; const g = far(at, you) || 1; return ((you[0] - at[0]) * w.h[0] + (you[1] - at[1]) * w.h[1] + (you[2] - at[2]) * w.h[2]) / g > .3 && !hidden(at, you); };
    const runFrom = (i, t, h) => { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], a = toward(i, ...t); if (CITY) { let best = null, bd = -1e9; for (const i of net.live) { const n = net.nodes[i]; const g = far(n.p, p); if (g > 18 || g < 2.2 || !sees(p, n.p)) continue; const d = toward(i, ...n.p), c = far(n.p, t) - (d[0] * a[0] + d[1] * a[1] + d[2] * a[2]) * 7 + (d[0] * h[0] + d[1] * h[1] + d[2] * h[2]) * 2 + Math.min(3, n.next.length) * 1.6 - (n.next.length < 2 ? 6 : 0); if (c > bd) { bd = c; best = d; } } if (best) return best; } return flat([-a[0] + h[0] * .5, -a[1] + h[1] * .5, -a[2] + h[2] * .5], p[0], p[1], p[2]); };
    let clumpD = null, clumpN = 0; const crowdSpot = () => { if (clumpN-- > 0) return near(clumpD, 2.2); clumpD = humanSpot(); clumpN = qPick ? 0 : rnd() < (CITY ? .04 : .4) ? 5 + ((rnd() * 9) | 0) : 0; return clumpD; };
    const greens = CITY ? net.cells.filter(c => c.use === 'park' || c.use === 'square') : [], greenSpot = () => { for (let k = 0; k < 6; k++) { const d = near(greens[(rnd() * greens.length) | 0].d, 4.2); if (clear(d, .5, .3)) return d; } return net.spot(); };
    if (CITY) for (const o of props) if (o.box && !['wheel', 'teacups', 'carousel', 'drop', 'helter', 'towerA', 'towerB', 'towerC', 'hill', 'mast', 'rocket', 'galleon', 'arena', 'ruinB'].includes(o.kind) && !SIGHTS?.noDoor?.includes(o.kind)) { const b = o.box, k = (b.h + .3) / R; S.doors.push({ o, d: unit([0, 1, 2].map(m => o.d[m] + b.u[m] * k)), u: b.u }); }
    let qPick = null; const queueSpot = () => { for (let k = 0; k < 6; k++) { const line = S.queues[(rnd() * S.queues.length) | 0], q = line.find(q => q.who < 0 || owner[q.who] !== 0 || !stay[q.who]); if (q) { qPick = q; return q.d; } } return net.spot(); };
    const HW = new Map(), SEG = new Map(); if (CITY) for (const e of net.segs) { HW.set(e.a * 4096 + e.b, e.hw); HW.set(e.b * 4096 + e.a, e.hw); SEG.set(e.a * 4096 + e.b, e); SEG.set(e.b * 4096 + e.a, e); }
    const sideOf = hw => TP ? (rnd() * 2 - 1) * Math.max(.2, hw - .55) : (rnd() < .5 ? 1 : -1) * (hw + .38);      // pavements; the park paths are all pavement
    const walkSpot = () => { const e = net.segs[(rnd() * net.segs.length) | 0], A = net.nodes[e.a].d, B = net.nodes[e.b].d, f = .1 + rnd() * .8, m = unit([0, 1, 2].map(k => A[k] + (B[k] - A[k]) * f)), sd = unit(cross(m, unit([0, 1, 2].map(k => B[k] - A[k])))), o = sideOf(e.hw) / R; return unit([0, 1, 2].map(k => m[k] + sd[k] * o)); };
    const humanSpot = () => TP && S.queues.length && rnd() < .5 ? queueSpot() : CITY ? (SUB && rnd() < .2 ? greenSpot() : TP && rnd() < .15 ? greenSpot() : walkSpot()) : rnd() < .45 ? near(towns[(rnd() * towns.length) | 0], 8) : randDir();
    const queued = u => { if (!qPick) return; stay[u] = 1; qPick.who = u; D.set(qPick.face, u * 3); qPick = null; };
    const free = () => { for (let i = 0; i < MAX; i++) if (owner[i] < 0) return i; return -1; };
    const radius = n => .425 * Math.sqrt(n) + .35;

    /* ---- the player, and an empty slot for each squad ---- */
    const swarms = S.swarms = [null];
    const blank = s => ({ id: s, alive: false, lead: -1, h: [1, 0, 0], want: [1, 0, 0], off: [0, 0, 0], c: [0, 0, 0], coat: false, stored: 0, belly: 0, mega: 0, level: 0, limit: TUNE.carry[0], gave: 0, carry: 0, docked: false, sip: 0, count: 0, eff: 0, drawn: 0, peak: 0, rad: 1, size: 1, reach: .4, budget: 0, caught: 0, speed: 0, go: 0, ate: 0, think: 0, food: -1, foodT: 0, visit: 0, hunting: false, bored: 0, hunted: 0, puff: 3, tired: 0, mood: 'patrol', hire: 0, legs: 12, rest: 0, wait: 0, times: 0, ax: 0, ay: 0, az: 0, mx: 0, my: 0, mz: 0 });
    for (let s = 1; s < SW; s++) swarms.push(blank(s));
    function muster(s, d, strength, follow) {                 // put a leader and some followers on the ground
      const w = Object.assign(swarms[s], blank(s), { times: swarms[s].times, sarge: swarms[s].sarge, wits: S.wits ? S.wits[s - 2] : 1, aim: S.aims ? S.aims[s - 2] ?? 1 : 1, trail: [], alive: true }), lead = free(); if (lead < 0) { w.alive = false; return w; }
      place(lead, d, s); value[lead] = s === 1 ? TUNE.leader : 3; w.lead = lead; w.h = flat(randDir(), d[0] * R, d[1] * R, d[2] * R); w.want = w.h.slice(); w.c = d.map(a => a * R);
      let n = Math.min(follow, Math.max(0, strength - 3)); w.stored = Math.max(0, strength - 3 - n);
      while (n-- > 0) { const u = free(); if (u < 0) break; place(u, near(d, 3), s); armour[u] = shielded(w); dodge(u, .28); fix(u); }
      return w;
    }
    const shielded = w => w.id > 1 && (w.sarge ? w.sarge.swat : TUNE.chief.swat) ? 1 : 0;
    const ring = (d, r) => { const a = flat(randDir(), d[0] * R, d[1] * R, d[2] * R); return unit([d[0] + a[0] * r / R, d[1] + a[1] * r / R, d[2] + a[2] * r / R]); };
    const me = muster(1, CITY ? net.live.map(i => net.nodes[i]).filter(n => gapTo(n.d, home) > 4.8).sort((a, b) => gapTo(a.d, home) - gapTo(b.d, home))[0].d : ring(home, 3), 3, 0); me.coat = true; me.limit = TUNE.carry[0]; pop[me.lead] = 9;
    S.pads = [{ d: home, p: home.map(a => a * R), ship: true }]; S.boosts = []; S.munch = 0; S.shipTook = S.outCircle = 0; S.prowlT = 0; S.bitten = 0; S.hurt = S.hurtT = S.calmT = 0; S.chaser = 0; S.lead = 1; let boostT = 8;
    const stations = S.stations = TUNE.stations.map((need, i) => ({ id: i, d: bases[i], p: bases[i].map(a => a * R), need, alive: true, bite: 0 }));
    PL.racers.forEach((g, i) => { swarms[2 + i].sarge = g; let d = ring(bases[i % 3], i < 3 ? 5 : 20); for (let k = 0; k < 30 && (gapTo(d, home) < 34 || (i > 2 && !clear(d, 1, 1))); k++) d = ring(bases[i % 3], 16 + rnd() * 10); if (CITY && i > 2) { const n = net.live.map(i => net.nodes[i]).filter(n => { const q = gapTo(n.d, bases[i % 3]); return q > 16 && q < 24 && gapTo(n.d, home) > 34; }); if (n.length) d = n[(rnd() * n.length) | 0].d; } const w = muster(2 + i, d, 3, 0); pop[w.lead] = 9; });
    { const n = PL.racers.length, deal = PL.racers.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [deal[i], deal[j]] = [deal[j], deal[i]]; } S.level = RIV.level; S.wits = deal.map(k => RIV.best + (RIV.worst - RIV.best) * k / (n - 1)); S.wits.forEach((v, i) => { swarms[2 + i].wits = v; }); S.aims = deal.map(k => RIV.top + (RIV.tail - RIV.top) * k / (n - 1)); S.aims.forEach((v, i) => { swarms[2 + i].aim = v; }); }      // how sharp each crew is, dealt out afresh every round
    const postOf = at => { let best = null, bd = 1e9; for (const st of stations) if (st.alive) { const q = far(st.p, at); if (q < bd) { bd = q; best = st; } } return best || (S.train ? null : S.pads[0]); };      // with every town hall gone, the other crews have to use your ship
    const CLEAR = 9, crewNear = (d, r = CLEAR) => { for (let s = 1; s < SW; s++) { const w = swarms[s]; if (!w.alive) continue; const l = w.lead * 3; if ((P[l] - d[0] * R) ** 2 + (P[l + 1] - d[1] * R) ** 2 + (P[l + 2] - d[2] * R) ** 2 < r * r) return true; } return false; };
    for (let i = 0; i < TUNE.humans; i++) { const u = free(); let d, k = 0; do { qPick = null; d = crowdSpot(); } while ((gapTo(home, d) < 5 || crewNear(d)) && k++ < 40); place(u, d, 0); pop[u] = 9; queued(u); }
    // nobody spawns with humans already in reach: move any that ended up close to a crew somewhere else
    const clearAround = w => { const l = w.lead * 3; for (let i = 0; i < MAX; i++) { if (owner[i] !== 0) continue; const a = i * 3; if ((P[a] - P[l]) ** 2 + (P[a + 1] - P[l + 1]) ** 2 + (P[a + 2] - P[l + 2]) ** 2 > CLEAR * CLEAR) continue; let d, k = 0; do { qPick = null; d = crowdSpot(); } while ((gapTo(home, d) < 5 || crewNear(d)) && k++ < 40); place(i, d, 0); pop[i] = 9; queued(i); } };
    for (let s = 1; s < SW; s++) if (swarms[s].alive) clearAround(swarms[s]);

    function tally() {
      { const m = swarms[1]; if (m && m.alive && m.lead >= 0 && owner[m.lead] !== 1) { owner[m.lead] = 1; value[m.lead] = TUNE.leader; pop[m.lead] = 1; } }
      if (S.fullT > 0) S.fullT -= 1 / 60;
      for (let s = 1; s < SW; s++) swarms[s].count = swarms[s].drawn = 0;
      S.humans = 0; S.total = 0;
      for (let i = 0; i < MAX; i++) { const o = owner[i]; if (o < 0) continue; S.total++; if (o === 0) S.humans++; else { swarms[o].count += value[i]; swarms[o].drawn++; } }
      for (let s = 1; s < SW; s++) {
        const w = swarms[s]; if (!w.alive) continue; w.count += w.stored + w.belly; w.carry = w.drawn - 1 + w.belly; w.rad = radius(w.drawn); if (w.count > w.peak) w.peak = w.count;
        w.size = w.coat ? 1 : s === CHIEF ? 2.5 : 1.05; w.reach = Math.max(.6, .4 * w.size); if (w.mega > 0 && s !== CHIEF) { const M = TUNE.mega, f = Math.min(1, (M.time - w.mega) / .7, w.mega / .9); w.size *= 1 + (M.size - 1) * f; w.reach = Math.max(.6, .4 * w.size) * 1.2; }
      }
      for (let s = 1; s < SW; s++) swarms[s].eff = swarms[s].count;
    }
    const room = w => w.drawn - 1 + w.belly < w.limit;
    function convert(i, to) {
      const from = owner[i]; owner[i] = to; armour[i] = shielded(swarms[to]); pop[i] = 0; cool[i] = .3; swarms[to].count += value[i]; swarms[to].drawn++;
      if (from > 0) { swarms[from].count -= value[i]; swarms[from].drawn--; }
      S.events.push({ type: 'catch', unit: i, from, to });
    }
    function loose(i, cured) {
      const was = owner[i], w = swarms[was]; if (w) { w.count -= value[i]; w.drawn--; } lag[i] = 0;
      owner[i] = 0; stay[i] = 0; wB[i] = -1; wGo[i] = -1; value[i] = 1; pop[i] = 0; cool[i] = 1.1; timer[i] = 1.2; pace[i] = 2.7; D.set(flat(randDir(), P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), i * 3);
      S.events.push({ type: cured ? 'cured' : 'loose', unit: i, from: was });
    }
    const take = (i, w) => w.id > 1 ? (owner[i] > 1 && room(w) ? convert(i, w.id) : loose(i, owner[i] === 1)) : room(w) ? convert(i, 1) : loose(i);      // police turn aliens back into humans
    function wipe(s, by) {
      const w = swarms[s]; if (!w.alive) return; w.alive = false; swarms[by].ate++; swarms[by].rest = Math.max(swarms[by].rest, 8); w.wait = TUNE.respawn; w.times++;
      for (let i = 0; i < MAX; i++) if (owner[i] === s) { value[i] = 1; take(i, swarms[by]); }
      S.events.push({ type: 'wipe', who: s, by }); if (s === 1) end(-1, by); else if (s === CHIEF) end(1, 1);
    }
    function end(result, by, why = '') {
      if (S.over) return; S.over = result; S.winner = by; S.why = why; S.endT = S.t; const l = me.lead * 3;
      S.waves.push({ x: P[l], y: P[l + 1], z: P[l + 2], r: 0, to: result > 0 ? 1 : 0 });
      if (result > 0) for (let s = 2; s < SW; s++) if (swarms[s].alive) { swarms[s].alive = false; for (let i = 0; i < MAX; i++) if (owner[i] === s) { owner[i] = 1; pop[i] = -rnd() * .5; } }
      S.events.push({ type: 'end', result, by, why });
    }
    function paint(f, to) { if (ground[f] === 1 || land[f] === to) return; S.landCount[1] += to ? 1 : -1; land[f] = to; S.painted.push(f); }      // police scrub your slime off again

    function meet(i, j) {
      const oi = owner[i], oj = owner[j]; if (oi === oj || oi < 0 || oj < 0) return;
      if (S.train) { const a = oi ? swarms[oi].tame : 0, b = oj ? swarms[oj].tame : 0; if (a === 2 || b === 2 || ((a || b) && !(oi && oj))) return; }      // training: the big crew can't hurt you, and nobody else collects people
      if (!S.arrived && oi !== CHIEF && oj !== CHIEF) { if ((oi === 1 && oj > 1) || (oj === 1 && oi > 1)) return; if ((oi > 1 && !oj) || (oj > 1 && !oi)) { const u = (oi ? j : i) * 3, l = me.lead * 3; if (Math.hypot(P[u] - P[l], P[u + 1] - P[l + 1], P[u + 2] - P[l + 2]) < TUNE.hide) return; } }
      if (!oi || !oj) { const u = oi ? j : i, w = swarms[oi || oj]; if (cool[u] > 0 || !room(w)) return;
        if (w.id > 1) { if (w.hire > 0) return; w.hire = (w.sarge ? w.sarge.pick : .3) * TUNE.pace * TUNE.edge.hire * RIV.hire * Math.min(4, Math.max(.12, share(w) ** 3)); }      // signing someone up takes a moment
        convert(u, w.id); return; }
      if ((oi === 1 || oj === 1) && (me.coat || S.t < TUNE.grace + 2)) return;           // the trench coat fools them completely
      const A = swarms[oi], B = swarms[oj]; if (A.count === B.count || (S.t < TUNE.peace && oi !== 1 && oj !== 1) || (oi > 1 && oj > 1 && (oi === CHIEF || oj === CHIEF || yours(A.count > B.count ? B : A)))) return;
      if (oi === 1 || oj === 1) { const q = oi === 1 ? B : A; if (q.count > me.count && q.id !== CHIEF && (q.bored > 0 || ((S.brawl > 0 || S.truce > 0) && !q.hunting))) return; }      // once he's given up he really has
      const win = A.count > B.count ? A : B, lose = win === A ? B : A, u = owner[i] === lose.id ? i : j;
      if (win === me && me.docked && lose.id !== CHIEF && S.shipTook >= TUNE.shipTake) { if (!(S.fullT > 0)) { S.fullT = 2.5; S.events.push({ type: 'noroom', who: lose.id, most: TUNE.shipTake }); } return; }
      if (win === me && lose.id !== CHIEF && !room(me)) { if (!(S.fullT > 0)) { S.fullT = 2.5; S.events.push({ type: 'noroom', who: lose.id }); } return; }      // full up: you bump off other crews until you've emptied out at your ship
      if (lose.budget < 1 || cool[u] > 0) return;
      if (win === me) S.brawl = 3; lose.caught = .5; if (lose === me && win.id !== CHIEF && !S.train) { if (!(S.hurtT > 0)) S.hurt = me.count; S.hurtT = 6; if (S.hurt - me.count > Math.max(8, S.hurt * TUNE.bite)) { S.hurtT = 0; giveUp(win); return; } }      // the same limit whether they hunted you or you bumped into them
      const a = win.count, b = lose.count, cost = 1 / Math.min(3.5, Math.max(.6, (a / b - 1) * 1.6 + .5));
      if (u !== lose.lead && armour[u]) { armour[u] = 0; cool[u] = .3; lose.budget -= cost * .8; S.events.push({ type: 'clang', unit: u, by: win.id }); }
      else if (u !== lose.lead) { lose.budget -= cost; if (win === me && me.docked) { S.shipTook++; } take(u, win); }
      else if (lose.stored + lose.belly > 0) {
        lose.budget -= cost; if (lose.belly > 0) lose.belly--; else lose.stored--; lose.count--; S.events.push({ type: 'drain', who: lose.id, by: win.id });
        if (!room(win) || win !== me) { if (win === me ? lose.stored & 1 : win === swarms[CHIEF] || lose === me ? lose.stored & 1 && win.count < me.count * 1.5 + 60 : rnd() < RIV.feast && win.count < me.count * RIV.cap + 60) { win.stored++; win.count++; } if (win === me || lose !== me) return; }
        const n = S.total < MAX - 40 ? free() : -1; if (n >= 0) { S.total++; place(n, near([P[u * 3] / R, P[u * 3 + 1] / R, P[u * 3 + 2] / R], lose.reach + .6), 0); if (win === me && room(me)) { convert(n, 1); if (me.docked) { S.shipTook++; } } else { cool[n] = 1; timer[n] = 1; pace[n] = 3; } }
      } else if (lose.drawn <= 3) wipe(lose.id, win.id);
    }

    /* the last 45 seconds: everyone is a bit quicker, and extra groups of people turn up all over the planet */
    const groups = [];
    function gather() {
      const F = TUNE.rush;
      for (let i = groups.length - 1; i >= 0; i--) { const g = groups[i]; let n = 0; for (const u of g.who) if (owner[u] === 0 && stay[u]) n++; if (n < g.who.length * .3) groups.splice(i, 1); }
      if (groups.length >= F.groups) return;
      let d = null, best = 0;
      for (let k = 0; k < 30; k++) {                 // the emptiest part of the map gets the next one, and nobody has it land on top of them
        qPick = null; const q = CITY ? walkSpot() : randDir(); if ((!CITY && !clear(q, 2.5, 1)) || crewNear(q) || gapTo(home, q) < 6) continue;
        const p = q.map(v => v * R); if (swarms.some(w => w && w.alive && far(p, w.c) - w.rad < F.clear[w === me ? 0 : 1])) continue;
        let g = 99; for (const o of groups) g = Math.min(g, far(p, o.p)); if (g > best) { best = g; d = q; }
      }
      if (!d) return; const n = F.size[0] + ((rnd() * (F.size[1] - F.size[0])) | 0);
      if (S.humans > TUNE.humans + F.people || S.total > F.cap) {      // the planet is full: bring people over from out of sight instead of adding more
        let left = n; for (let i = 0; i < MAX && left; i++) if (owner[i] === 0 && !stay[i]) { const x = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; if (far(x, me.c) > 45 && !swarms.some(w => w && w.alive && far(x, w.c) < 16)) { owner[i] = -1; S.total--; S.humans--; left--; } }
        if (left > n / 2) return;
      }
      groups.push({ p: d.map(v => v * R), who: huddle(d, n) });
    }
    function huddle(d, n) {
      const t = flat([rnd() - .5, rnd() - .5, rnd() - .5], d[0] * R, d[1] * R, d[2] * R), b = cross(d, t), who = [];
      for (let k = 0; k < n; k++) {
        const u = free(); if (u < 0) break; const r = .47 * Math.sqrt(k + .4) / R, a = k * 2.4, c = Math.cos(a) * r, e = Math.sin(a) * r;
        place(u, unit([0, 1, 2].map(q => d[q] + t[q] * c + b[q] * e)), 0); dodge(u, .28); fix(u); stay[u] = 1; S.total++; S.humans++; who.push(u);
        D.set(flat([d[0] * R - P[u * 3] + rnd() * .4, d[1] * R - P[u * 3 + 1] + rnd() * .4, d[2] * R - P[u * 3 + 2] + rnd() * .4], P[u * 3], P[u * 3 + 1], P[u * 3 + 2]), u * 3);      // huddled up, facing in
      }
      return who;
    }
    function rush(dt) {
      if (!S.rush) { S.rush = 1; S.gatherT = 0; }
      if ((S.gatherT += dt) > TUNE.rush.every) { S.gatherT = 0; gather(); }
    }

    /* where a rival crew goes next: the best crowd for the walk, as a good player would choose. wits: how many of the people around it notices */
    const seen = [], share = w => w.count / Math.max(8, me.count * w.aim);      // under 1: behind its share of what you have
    function pickCrowd(w, at, post) {
      const Q = TUNE.wits, [x, y, z] = at, r2 = (Q.see * RIV.look) ** 2, load = post ? .08 + w.carry / w.limit * .3 : 0, smart = share(w) < .9 ? 1 : share(w) > 1.3 ? w.wits * .3 : w.wits; let best = 0, pick = -1; seen.length = 0;
      for (let i = 0; i < MAX; i++) {
        if (owner[i] !== 0) continue; const a = i * 3, dx = P[a] - x, dy = P[a + 1] - y, dz = P[a + 2] - z, q = dx * dx + dy * dy + dz * dz; if (q > r2) continue;
        if (!S.arrived && (P[a] - me.c[0]) ** 2 + (P[a + 1] - me.c[1]) ** 2 + (P[a + 2] - me.c[2]) ** 2 < (TUNE.hide + 2) ** 2) continue;      // too close to you while they are still hidden
        seen.push(i);
      }
      const skip = Math.max(1, seen.length / 40);
      for (let k = rnd() * skip; k < seen.length; k += skip) {
        const i = seen[k | 0]; if (rnd() > smart) continue; const a = i * 3, px = P[a], py = P[a + 1], pz = P[a + 2]; let n = 0;
        for (const j of seen) { const b = j * 3; if ((P[b] - px) ** 2 + (P[b + 1] - py) ** 2 + (P[b + 2] - pz) ** 2 < 9) n++; }
        const d = Math.hypot(px - x, py - y, pz - z), ahead = ((px - x) * w.h[0] + (py - y) * w.h[1] + (pz - z) * w.h[2]) * .25, v = n / Math.max(1, d - ahead + 2.5 + (post ? far([px, py, pz], post.p) * load : 0));
        if (v > best) { best = v; pick = i; }
      }
      if (pick >= 0) return pick;
      let bd = 1e9; for (let k = 0; k < 34; k++) { const i = (rnd() * MAX) | 0; if (owner[i] !== 0) continue; const a = i * 3, q = far([P[a], P[a + 1], P[a + 2]], at); if (q < bd) { bd = q; pick = i; } }      // nobody in sight: anyone will do
      return pick;
    }
    /* ---- what a squad decides to do ---- */
    function giveUp(w) {                                          // out of puff: he stops, turns away and leaves you be
      w.hunting = false; w.hunted = 0; w.lost = 0; w.bored = TUNE.sulk; w.rest = 9; w.visit = 0; w.mood = 'bored'; w.think = 0; S.truce = TUNE.truce; S.calmT = TUNE.prowl.calm; S.events.push({ type: 'giveup', who: w.id });
    }
    /* a smaller crew you are near, or heading for, is yours: the others leave it alone */
    const yours = o => { if (o.id < 2 || !me.alive || me.count <= o.count) return false; const g = far(me.c, o.c); if (g < 12) return true; if (g > 24) return false; return ((o.c[0] - me.c[0]) * me.h[0] + (o.c[1] - me.c[1]) * me.h[1] + (o.c[2] - me.c[2]) * me.h[2]) / g > .55; };
    function think(w, dt) {
      if (w.tame) { const l = w.lead * 3; w.think -= dt; w.budget = Math.max(w.budget, 2); if (w.tame === 2) { w.mood = 'chase'; w.hunting = true; w.hunted = 0; w.want = go(w.lead, ...me.c); return; } w.mood = 'bored'; if (far(w.c, me.c) < 7) w.want = runFrom(w.lead, me.c, w.h); else if (w.think <= 0) { w.think = 2.5; const n = net.live.map(i => net.nodes[i]).filter(n => gapTo(n.d, w.post) < 9); if (n.length) w.want = go(w.lead, ...n[(rnd() * n.length) | 0].p); } return; }
      w.visit -= dt; w.bored -= dt; if (w.hunting) { w.hunted += dt; if (w.hunted > TUNE.hunt || w.from - me.count > Math.max(8, w.from * TUNE.bite) || (S.brawl > 0 && far(w.c, me.c) - w.rad - me.reach > 2.5) || (w.hunted > 5 && far(w.c, me.c) - w.rad > 18)) giveUp(w); } w.think -= dt; w.foodT -= dt; w.tired -= dt; w.hire -= dt; w.rest -= dt; if (w.mood === 'chase') { w.legs -= dt; if (w.legs < 0) { w.rest = 7; w.legs = TUNE.stamina; } } else w.legs = Math.min(TUNE.stamina, w.legs + dt * .7); if (w.mood === 'flee') w.puff -= dt; else w.puff = Math.min(RIV.run, w.puff + dt * .6);
      if (w.think > 0) return; w.think = .2 + rnd() * .12;
      const L = w.lead * 3, x = P[L], y = P[L + 1], z = P[L + 2], at = [x, y, z], pl = me.lead * 3, you = [P[pl], P[pl + 1], P[pl + 2]], d = far(you, at) - w.rad * .4 - me.reach;
      if (!S.arrived && far(w.c, me.c) - w.rad < TUNE.hide + 6) { w.mood = 'bored'; w.hunting = false; w.want = runFrom(w.lead, me.c, w.h); if (far(w.c, me.c) - w.rad > TUNE.hide) { w.think = 0; } return;
      }
      const calm = S.t < TUNE.grace || me.coat || S.t < S.blown + 5, post = postOf(at), nerve = w.sarge.nerve * TUNE.nerve;
      let threat = null, td = RIV.see, prey = null, pd = 0;
      for (let q = 1; q < CHIEF; q++) {
        const o = swarms[q]; if (o === w || !o.alive) continue; const ol = o.lead * 3, e = far(o.c, at) - o.rad - o.reach, you1 = q === 1; if (you1 ? me.coat : S.t < TUNE.peace) continue; const wasHunting = w.hunting;
        { const ee = you1 ? e - 5.5 : e; if (o.count > w.count * 1.04 && ee < td && (!you1 || e < RIV.see || spots(w, at, you, e))) { td = ee; threat = o; } }
        if (!you1 && (w.visit > 0 || w.count > me.count * RIV.ahead)) continue;                      // well out in front: he sticks to collecting people
        const mine = !you1 && yours(o);
        const range = you1 ? (wasHunting ? 20 : calm || w.rest > 0 || w.bored > 0 || S.truce > 0 || S.brawl > 0 || S.calmT > 0 || swarms.some((q, i) => i > 1 && i < CHIEF && q.alive && q.hunting) ? 0 : 13 * nerve) : (mine ? 0 : w.id === S.chaser ? 75 : w.rest > 0 ? 0 : 8 * nerve);
        if (o.count < w.count * (w.id === S.chaser && !you1 ? .97 : you1 ? RIV.dare : .9) && range > 0 && e < range && range - e > pd && (!you1 || wasHunting || (w.visit > 0 && (e < 20 || !hidden(at, you))) || spots(w, at, you, e))) { pd = range - e; prey = o; }
      }
      if (threat) {                                             // someone bigger is coming: run
        if (w.puff <= 0) { w.tired = RIV.spent; w.puff = .01; }
        if (w.tired <= 0) { w.mood = 'flee'; w.fear = threat.id; w.want = runFrom(w.lead, threat.c, w.h); w.food = -1; return; }
      }
      if (prey !== me && w.hunting) { w.hunting = false; w.hunted = 0; }
      if (w.bored > 0) { w.mood = 'bored'; w.food = -1; if (far(w.c, me.c) - w.rad < 20) { w.want = runFrom(w.lead, me.c, w.h); return; } }
      const full = w.carry >= w.limit * .92;
      if (post && w.carry > 0 && !(w.visit > 0) && !(prey && (pd > (RIV.load ? 9 - 7 * Math.min(1, RIV.load * 2) : 9) || w.id === S.chaser)) && (w.docked || full)) { w.mood = 'home'; w.want = go(w.lead, ...post.p); w.food = -1; return; }
      if (!prey && !(w.mega > 0)) { const bz = S.boosts.find(b => b.alive && far(at, b.p) < 13); if (bz) { w.mood = 'orb'; w.food = -1; w.want = go(w.lead, ...bz.p); return; } }
      if (prey && (!post || w.id === S.chaser || far(at, post.p) < TUNE.leash)) {
        if (prey === me && !w.hunting) { w.lost = w.visit > 0 ? -4 : 0; w.visit = 0; S.events.push({ type: 'spot', who: w.id }); w.hunted = 0; w.from = me.count; } w.hunting = prey === me;
        if (prey === me) { if (d > 3.5 && hidden(at, you)) { w.lost = (w.lost || 0) + w.think; if (w.lost > 2) { giveUp(w); w.want = runFrom(w.lead, you, w.h); return; } } else w.lost = 0; }
        w.mood = 'chase'; w.food = -1; const l = prey.lead * 3, lag = Math.min(1, far(prey.c, at) / 14); w.want = go(w.lead, P[l] + prey.h[0] * 5 * lag, P[l + 1] + prey.h[1] * 5 * lag, P[l + 2] + prey.h[2] * 5 * lag); return;
      }
      w.mood = 'patrol';
      if (w.visit > 0) { const n = Math.min(14, far(at, you) * .5); w.food = -1; w.want = go(w.lead, you[0] + me.h[0] * n, you[1] + me.h[1] * n, you[2] + me.h[2] * n); return; }
      if (HAS.drops && w.id !== CHIEF) for (const q of S.drops) if (q.landed && far(q.p, at) < 20) { w.food = -1; w.want = go(w.lead, ...q.p); return; }
      if (HAS.spots && w.id !== CHIEF && S.spots.length && room(w) && (w.id & 1 || S.t > 60)) { let sp = null, bd = 15; for (const q of S.spots) { const g = far(q.p, at); if (g < bd && (!q.who || q.who === w.id)) { bd = g; sp = q; } } if (sp && bd > TUNE.spot.r * .45) { w.food = -1; w.want = go(w.lead, ...sp.p); return; } }
      if (w.food < 0 || owner[w.food] !== 0 || w.foodT < 0) { w.food = pickCrowd(w, at, post); w.foodT = TUNE.wits.keep; }
      if (w.food >= 0) w.want = go(w.lead, P[w.food * 3], P[w.food * 3 + 1], P[w.food * 3 + 2]);
      if (HAS.hordes && w.count < TUNE.zed.tough) { let H = null, bd = 7 + w.rad; for (const q of S.hordes) { const g = far(q.p, at); if (g < bd) { bd = g; H = q; } } if (H) { const away = flat([x - H.p[0], y - H.p[1], z - H.p[2]], x, y, z), k = 1.6 * (1 - bd / (7 + w.rad)) + .4; w.want = flat([0, 1, 2].map(j => w.want[j] + away[j] * k), x, y, z); w.food = -1; } }
    }

    function dodge(i, body, hungry, follow) {
      const a = i * 3, l = felt.get(oCell(P[a], P[a + 1], P[a + 2])); if (!l) return;
      for (const o of l) {
        if (o.gone) continue;
        if (o.rr) {
          const b = o.box, dx = P[a] - o.x, dy = P[a + 1] - o.y, dz = P[a + 2] - o.z, du = dx * b.u[0] + dy * b.u[1] + dz * b.u[2], dw = dx * b.w[0] + dy * b.w[1] + dz * b.w[2], d = Math.hypot(du, dw) || 1e-6, gap = d - o.rr;
          if (hungry) { const e = TUNE.eat[o.kind]; if (canEat(o, e) && gap < me.reach + .2 && eat(o, o.worth || e[1])) continue; }
          if (gap >= body) continue; const m = (body - gap) / d; for (let k = 0; k < 3; k++) P[a + k] += (b.u[k] * du + b.w[k] * dw) * m; continue;
        }
        if (o.box) {
          const b = o.cb || o.box, dx = P[a] - o.x, dy = P[a + 1] - o.y, dz = P[a + 2] - o.z, du = dx * b.u[0] + dy * b.u[1] + dz * b.u[2], dw = dx * b.w[0] + dy * b.w[1] + dz * b.w[2], gu = du - Math.max(-b.h, Math.min(b.h, du)), gw = dw - Math.max(-b.g, Math.min(b.g, dw)), q = gu * gu + gw * gw; let mu = 0, mw = 0;
          if (hungry) { const e = TUNE.eat[o.kind]; if (canEat(o, e) && q < (me.reach + .2) ** 2 && eat(o, o.worth || e[1])) continue; }
          if (q >= body * body) continue;
          if (q > 1e-8) { const d = Math.sqrt(q), m = (body - d) / d; mu = gu * m; mw = gw * m; } else { const pu = b.h + body - Math.abs(du), pw = b.g + body - Math.abs(dw); if (pu < pw) mu = pu * Math.sign(du || 1); else mw = pw * Math.sign(dw || 1); }
          if (follow) { const c = follow.c, t = Math.abs(mu) > Math.abs(mw); const k = t ? (c[0] - P[a]) * b.w[0] + (c[1] - P[a + 1]) * b.w[1] + (c[2] - P[a + 2]) * b.w[2] : (c[0] - P[a]) * b.u[0] + (c[1] - P[a + 1]) * b.u[1] + (c[2] - P[a + 2]) * b.u[2], g = Math.sign(k || 1) * .05; if (t) mw += g; else mu += g; }
          for (let k = 0; k < 3; k++) P[a + k] += b.u[k] * mu + b.w[k] * mw; continue;
        }
        let ox = o.x, oy = o.y, oz = o.z;
        if (o.ab) { const [p, b] = o.ab, ex = b[0] - p[0], ey = b[1] - p[1], ez = b[2] - p[2], t = Math.max(0, Math.min(1, ((P[a] - p[0]) * ex + (P[a + 1] - p[1]) * ey + (P[a + 2] - p[2]) * ez) / (ex * ex + ey * ey + ez * ez))); ox = p[0] + ex * t; oy = p[1] + ey * t; oz = p[2] + ez * t; }
        const dx = P[a] - ox, dy = P[a + 1] - oy, dz = P[a + 2] - oz, r = o.r + body, q = dx * dx + dy * dy + dz * dz;
        if (hungry) { const e = TUNE.eat[o.kind], z = o.r + me.reach + .15; if (canEat(o, e) && q < z * z && eat(o, e[1])) continue; }
        if (q < r * r && q > 1e-6) { const d = Math.sqrt(q), m = (r - d) / d; P[a] += dx * m; P[a + 1] += dy * m; P[a + 2] += dz * m;
          if (!follow && owner[i] > 0 && !o.ab) { const h = swarms[owner[i]].h, e = -(dx * h[0] + dy * h[1] + dz * h[2]) / d; if (e > .8) { const n = [P[a] / R, P[a + 1] / R, P[a + 2] / R], c = [n[1] * dz - n[2] * dy, n[2] * dx - n[0] * dz, n[0] * dy - n[1] * dx], g = (c[0] * h[0] + c[1] * h[1] + c[2] * h[2] < 0 ? -1 : 1) * .07 / d; for (let v = 0; v < 3; v++) P[a + v] += c[v] * g; } }
          if (o.ab && follow) {                                // followers caught behind a wall run round the nearest end of it
            const c = follow.c, near0 = far(o.ab[0], c) + far(o.ab[0], [P[a], P[a + 1], P[a + 2]]) < far(o.ab[1], c) + far(o.ab[1], [P[a], P[a + 1], P[a + 2]]) ? -1 : 1;
            for (let k = 0; k < 3; k++) P[a + k] += (o.ab[1][k] - o.ab[0][k]) / (2 * (o.len || WALL)) * near0 * .075;
          }
        }
      }
    }
    /* ---- nobody stays stuck: a leader wedged in among the buildings is seen back out to a street, through the nearest gap to where they are pushing ---- */
    function gapAt(x, y, z) {                                 // how far to the nearest thing you cannot walk through. Below zero is inside it
      let best = .9; const l = felt.get(oCell(x, y, z)); if (!l) return best;
      for (const o of l) {
        if (o.gone) continue; let g; const dx = x - o.x, dy = y - o.y, dz = z - o.z;
        if (o.rr || o.box) { const b = o.rr ? o.box : o.cb || o.box, du = Math.abs(dx * b.u[0] + dy * b.u[1] + dz * b.u[2]), dw = Math.abs(dx * b.w[0] + dy * b.w[1] + dz * b.w[2]); if (o.rr) g = Math.hypot(du, dw) - o.rr; else { const a = du - b.h, c = dw - b.g; g = a > 0 && c > 0 ? Math.hypot(a, c) : Math.max(a, c); } }
        else if (o.ab) { const [a, b] = o.ab, ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey + (z - a[2]) * ez) / (ex * ex + ey * ey + ez * ez))); g = Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t, z - a[2] - ez * t) - o.r; }
        else g = Math.hypot(dx, dy, dz) - o.r;
        if (g < best) best = g;
      }
      return best;
    }
    const OUT = { step: .35, n: 44, wide: .55 };
    function wayOut(w, slow) {                                // the way to walk, or null if they can get out on their own. slow: they have had a fair go and still have not
      const N = OUT.n, Z = 2 * N + 1, st = OUT.step, l = w.lead * 3, at = [P[l], P[l + 1], P[l + 2]], a = flat(w.want.slice(), ...at), b = cross(unit(at.slice()), a), reach = N * st;
      const lines = net.segs.filter(e => gapTo(net.nodes[e.a].d, at.map(v => v / R)) < reach + e.g).map(e => [net.nodes[e.a].p, net.nodes[e.b].p, e.hw]);
      const spot = k => { const i = (k % Z - N) * st, j = ((k / Z | 0) - N) * st, q = [0, 1, 2].map(m => at[m] + a[m] * i + b[m] * j), f = R / Math.hypot(...q); return q.map(v => v * f); };
      const gaps = new Float32Array(Z * Z).fill(9), gap = k => { if (gaps[k] === 9) gaps[k] = gapAt(...spot(k)); return gaps[k]; };
      const street = k => { const q = spot(k); return lines.some(([c, d, hw]) => { const e = [0, 1, 2].map(m => d[m] - c[m]), t = Math.max(0, Math.min(1, ((q[0] - c[0]) * e[0] + (q[1] - c[1]) * e[1] + (q[2] - c[2]) * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1))); return Math.hypot(...[0, 1, 2].map(m => c[m] + e[m] * t - q[m])) < hw - .1; }); };
      const mid = N * Z + N, WAYS = [1, -1, Z, -Z, Z + 1, Z - 1, 1 - Z, -Z - 1], edge = k => k % Z === 0 || k % Z === Z - 1 || k < Z || k >= Z * (Z - 1);
      { const been = new Uint8Array(Z * Z), line = [mid]; been[mid] = 1;      // is there a comfortable way out already?
        for (let h = 0; h < line.length; h++) { const k = line[h]; if (street(k)) { if (!slow || Math.hypot(k % Z - N, (k / Z | 0) - N) < (slow > 6 ? 3 : 5)) return null; break; } if (edge(k)) { if (!slow) return null; continue; } for (const m of WAYS) { const q = k + m; if (been[q]) continue; been[q] = 1; const i = q % Z - N, j = (q / Z | 0) - N; if (gap(q) > (i * i + j * j < 9 ? .31 : OUT.wide)) line.push(q); } } }
      const cost = new Float64Array(Z * Z).fill(1e9), from = new Int32Array(Z * Z).fill(-1), heap = [[0, mid]]; cost[mid] = 0; let best = 1e9, end = -1;
      while (heap.length) {
        const [c, k] = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let i = 0; ;) { let m = i; for (const q of [2 * i + 1, 2 * i + 2]) if (q < heap.length && heap[q][0] < heap[m][0]) m = q; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } }
        if (c > cost[k]) continue; if (c >= best) break;
        if (gap(k) > .3 && street(k)) { const i = k % Z - N, j = (k / Z | 0) - N, t = c + 5 * (1 - i / (Math.hypot(i, j) || 1)); if (t < best) { best = t; end = k; } continue; }
        if (edge(k)) continue;
        for (const m of WAYS) { const q = k + m, g = gap(q), n = c + st * (Math.abs(m) === 1 || Math.abs(m) === Z ? 1 : 1.414) * (g > OUT.wide ? 1 : g > .2 ? 1.6 : g > 0 ? 3 : 9); if (n < cost[q] - 1e-4) { cost[q] = n; from[q] = k; let i = heap.push([n, q]) - 1; while (i) { const u = i - 1 >> 1; if (heap[u][0] <= heap[i][0]) break; [heap[i], heap[u]] = [heap[u], heap[i]]; i = u; } } }
      }
      if (end < 0) return null; const way = []; for (let k = end; k !== mid && k >= 0; k = from[k]) way.push(spot(k)); return way.reverse();
    }
    function unstick(w, dt) {
      const l = w.lead * 3, at = [P[l], P[l + 1], P[l + 2]]; if (w.out || w.speed < .5) return;
      if (!w.jamAt || far(w.jamAt, at) > .8) { w.jamAt = at; w.jamT = w.jams = 0; } if (!w.penAt || far(w.penAt, at) > 3) { w.penAt = at; w.penT = 0; }
      w.jamT += dt; w.penT += dt; if (w.jamT < .5 && w.penT < 2) return; w.jamT = w.penT = 0; const way = wayOut(w, ++w.jams > 2 && w.jams); if (way && way.length) { w.out = { way, k: 0, t: 0 }; S.events.push({ type: 'squeeze', who: w.id }); }
    }
    function walkOut(w, dt) {                                 // true while they are being seen out
      const O = w.out, l = w.lead * 3; if ((O.t += dt) > 6) { w.out = null; return false; } const at = [P[l], P[l + 1], P[l + 2]];
      while (O.k < O.way.length && far(O.way[O.k], at) < .45) O.k++; if (O.k >= O.way.length) { w.out = null; w.jamAt = w.penAt = null; return false; }
      const g = O.way[O.k], h = flat([g[0] - at[0], g[1] - at[1], g[2] - at[2]], ...at), k = Math.max(w.speed, 4) * dt; for (let a = 0; a < 3; a++) { P[l + a] += h[a] * k; w.h[a] += (h[a] - w.h[a]) * .35; } flat(w.h, P[l], P[l + 1], P[l + 2]); return true;
    }

    S.penned = (x, y, z) => { if (gapAt(x, y, z) < .25) return false; const l = me.lead * 3, was = [P[l], P[l + 1], P[l + 2]]; P[l] = x; P[l + 1] = y; P[l + 2] = z; const way = wayOut(me); P[l] = was[0]; P[l + 1] = was[1]; P[l + 2] = was[2]; return !!way; };      // for the tests: is this spot shut in?
    /* ---- five things hidden on every planet, in new places every round: tucked in behind buildings and off the streets, well apart, and always on the ground with a way in wide enough to walk ---- */
    S.finds = []; S.found = 0;
    if (CITY) {
      const fr = rngFrom(seed * 31 + 7), want = 5, lines = net.segs.map(e => [net.nodes[e.a].p, net.nodes[e.b].p, e.hw]), wet = q => ground[spotAt(...q)] === 1;
      const street = q => { let best = 99; for (const [a, b, hw] of lines) { const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * ex + (q[1] - a[1]) * ey + (q[2] - a[2]) * ez) / (ex * ex + ey * ey + ez * ez || 1))), g = Math.hypot(q[0] - a[0] - ex * t, q[1] - a[1] - ey * t, q[2] - a[2] - ez * t) - hw; if (g < best) best = g; } return best; };
      const beside = (q, x, y) => { const n = q.map(v => v / R), u = Math.abs(n[1]) < .9 ? unit(cross(n, [0, 1, 0])) : unit(cross(n, [1, 0, 0])), v = cross(n, u); return unit([0, 1, 2].map(k => q[k] + u[k] * x + v[k] * y)).map(k => k * R); };
      const walkIn = q => {      // is there a comfortable way to it from a street?
        const N = 26, Z = 2 * N + 1, st = .42, been = new Uint8Array(Z * Z), line = [N * Z + N]; been[line[0]] = 1;
        for (let h = 0; h < line.length; h++) { const k = line[h], i = k % Z - N, j = (k / Z | 0) - N, at = beside(q, i * st, j * st); if (h && gapAt(...at) < .52) continue; if (street(at) < -.3) return true; if (Math.abs(i) === N || Math.abs(j) === N) continue; for (const m of [1, -1, Z, -Z]) if (!been[k + m]) { been[k + m] = 1; line.push(k + m); } }
        return false;
      };
      const tall = props.filter(o => o.box && !o.gone && o.box.h > .8 && gapTo(o.d, home) > 12), pool = [], around = Array.from({ length: 10 }, (_, k) => [Math.cos(k * .6283) * 5, Math.sin(k * .6283) * 5]);
      for (let k = 0; k < 900 && pool.length < 90 && tall.length; k++) {
        const o = tall[(fr() * tall.length) | 0], b = o.box, side = fr() < .5, sg = fr() < .5 ? 1 : -1, x = side ? sg * (b.h + .62 + fr() * .5) : (fr() * 2 - 1) * b.h, y = side ? (fr() * 2 - 1) * b.g : sg * (b.g + .62 + fr() * .5), q = unit([0, 1, 2].map(m => o.d[m] * R + b.u[m] * x + b.w[m] * y)).map(v => v * R), d = q.map(v => v / R);
        if (gapAt(...q) < .56 || gapTo(d, home) < 14 || bases.some(z => gapTo(z, d) < 6) || S.cannons.some(c => gapTo(c.d, d) < 4) || S.trains.some(c => gapTo(c.d, d) < 4)) continue; const off = street(q); if (off < .8 || wet(q)) continue;
        pool.push({ q, d, score: around.filter(([i, j]) => hidden(q, beside(q, i, j))).length / 10 + Math.min(.3, off * .06) + fr() * .3 });
      }
      pool.sort((a, b) => b.score - a.score);
      for (const gap of [.55, .38, .2, 0]) for (const c of pool) { if (S.finds.length >= want) break; if (c.used || S.finds.some(f => gapTo(f.d, c.d) < R * gap)) continue; if (c.ok === undefined) c.ok = walkIn(c.q); if (!c.ok) continue; c.used = 1; S.finds.push({ d: c.d, p: c.q, got: 0 }); }
      S.hideout = (from, lo) => { const c = pool.filter(c => far(c.q, from) > lo).sort((a, b) => far(a.q, from) - far(b.q, from)).find(c => walkIn(c.q)); return c && { d: c.d, p: c.q, got: 0 }; };
    }
    const lookIn = () => { const l = me.lead * 3, at = [P[l], P[l + 1], P[l + 2]]; for (const f of S.finds) if (!f.got && far(at, f.p) < .85 + me.reach * .5) { f.got = 1; S.found++; S.events.push({ type: 'find', n: S.found, of: S.finds.length, x: f.p[0], y: f.p[1], z: f.p[2] }); } };
    /* ---- the training level: the same planet with no clock and nobody to race. js/train.js brings each thing on when its lesson comes round ---- */
    if (opts.train) {
      S.train = S.arrived = 1; S.finds = []; TUNE.grace = TUNE.peace = 0;
      const leave = s => { swarms[s].alive = false; swarms[s].tame = 0; for (let i = 0; i < MAX; i++) if (owner[i] === s) owner[i] = -1; }; for (let s = 2; s < SW; s++) leave(s);
      const you = () => { const l = me.lead * 3; return [P[l], P[l + 1], P[l + 2]]; };
      /* a street corner (not a roundabout) between lo and hi away: one that is on the screen (ok) if possible, or else ahead of you */
      const spot = (lo, hi, ok = () => 0) => { const y = you(), h = me.h, n = net.live.filter(i => !net.round?.includes(i)).map(i => net.nodes[i]).map(n => { const g = far(n.p, y); return { n, g, ahead: ((n.p[0] - y[0]) * h[0] + (n.p[1] - y[1]) * h[1] + (n.p[2] - y[2]) * h[2]) / (g || 1) }; }).filter(q => gapTo(q.n.d, home) > 6), fit = n.filter(q => q.g >= lo && q.g <= hi).sort((a, b) => !!ok(b.n.p) - !!ok(a.n.p) || b.ahead - a.ahead)[0]; return (fit || n.sort((a, b) => Math.abs(a.g - (lo + hi) / 2) - Math.abs(b.g - (lo + hi) / 2))[0]).n; };
      S.school = {
        you, spot, leave,
        crowd: (n, at) => huddle(at.d, n),
        crew: (s, strength, at, tame) => { const w = muster(s, at.d, strength, Math.min(24, strength - 3)); w.tame = tame; w.post = at.d; for (let i = 0; i < MAX; i++) if (owner[i] === s) pop[i] = 0; S.events.push({ type: 'arrive', who: s }); return w; },
        hall: () => { const y = you(), st = stations.filter(q => q.alive).sort((a, b) => far(a.p, y) - far(b.p, y))[0]; st.need = Math.max(10, Math.min(st.need, Math.floor(me.count / 10) * 10)); return st; },
        orb: at => { const b = { d: at.d, p: at.p.slice(), alive: true, t: 0 }; S.boosts.push(b); return b; },
        house: () => { const y = you(); let best = null, bd = 1e9; for (const o of props) { if (o.gone || !o.box || !TUNE.eat[o.kind]) continue; const g = far([o.x, o.y, o.z], y) - Math.max(o.box.h, o.box.g); if (g < bd) { bd = g; best = o; } } return best; },
        hide: () => { const f = S.hideout(you(), 16); S.finds = [f]; S.found = 0; return f; }
      };
    }
    const BUILT = { apron: 1, dino: 1, haunted: 1, ufo: 1, premiere: 1, ruinA: 1, ruinB: 1, ruinC: 1, mast: 1, stage: 1, office: 1, trailer: 1, saloon: 1, arena: 1, galleon: 1, rocket: 1, hill: 1, terminal: 1, hangar: 1, carpark: 1, ctower: 1, tudor: 1, keep: 1, fort: 1, stall: 1, teacups: 1, carousel: 1, hall: 1, helter: 1, drop: 1, wheel: 1, castle: 1, house: 1, hut: 1, flat: 1, towerA: 1, towerB: 1, towerC: 1 }; if (SIGHTS) for (const o of props) if (o.box) { BUILT[o.kind] = 1; TUNE.eat[o.kind] ||= [0, 10]; } const canEat = (o, e) => e && (me.mega > 0 || (!BUILT[o.kind] && me.count >= e[0]));
    function eat(o, worth, me = swarms[1]) {
      const left = me.limit - (me.drawn - 1 + me.belly); if (left < 1 && worth > 1) { S.events.push({ type: 'stuffed' }); return false; }      // no room: buildings and cars stay put, small street stuff just gets flattened
      worth = Math.max(0, Math.min(worth, Math.max(0, left))); o.gone = true; me.belly += worth; me.count += worth; S.events.push({ type: 'eat', prop: o, worth, who: me.id });
      const out = o.kind === 'hut' ? 3 : o.kind === 'flat' ? 1 : o.box ? 3 : o.kind === 'bus' ? 4 : 0; for (let k = 0; k < out; k++) { const n = S.total < MAX - 40 ? free() : -1; if (n < 0) break; S.total++; place(n, near(o.d, o.box ? Math.min(o.box.h, o.box.g) : 1.3), 0); cool[n] = .5; timer[n] = 1.5; pace[n] = 3; }
      return true;
    }

    let spawnAcc = 0, turn = 0, odd = 0; const huts = props.filter(p => p.kind === 'hut'); let reached = 0; const menu = [...new Set(Object.entries(TUNE.eat).filter(([k]) => !BUILT[k]).map(([, e]) => e[0]))].sort((a, b) => a - b);
    S.hold = 1; S.gas = S.thumb = 1; S.steer = (v, push = 1) => { S.hold = 0; S.thumb = push; const l = me.lead * 3; me.want = flat(v.slice(), P[l], P[l + 1], P[l + 2]); };
    S.auto = null;

    /* apocalypse: zombie hordes shamble along the streets. Small crowds get nibbled, big ones knock them flat */
    function zedInit() {
      const Z = TUNE.zed; for (let h = 0; h < Z.hordes; h++) { let d = null; for (let k = 0; k < 60; k++) { const q = net.spot(); if (gapTo(q, home) > 24 && bases.every(b => gapTo(q, b) > 9) && S.hordes.every(H => gapTo(H.d0, q) > 20)) { d = q; break; } } if (!d) continue;
        const p = d.map(a => a * R), H = { d0: d, p, h: flat(randDir(), ...p), trail: [p.slice()], goal: null, goalT: 0, lookT: 0, prey: 0 }; S.hordes.push(H);
        const n = Z.size + ((rnd() * 4) | 0); for (let m = 0; m < n; m++) { const q = near(d, 1.8).map(a => a * R); S.zombies.push({ H, k: m, p: q, h: H.h.slice(), ph: rnd() * 6.28, down: 0, bite: 0, side: (rnd() * 2 - 1) * .75, go: 0 }); } }
    }
    const NODES = CITY ? net.live.map(i => net.nodes[i]) : [];
    function zedStep(dt) {
      const Z = TUNE.zed, live = !S.over;
      for (const H of S.hordes) {
        if ((H.lookT -= dt) <= 0) { H.lookT = .6; H.prey = 0; let bd = Z.smell; for (let s = 1; s < CHIEF; s++) { const w = swarms[s]; if (!w.alive || w.count >= Z.tough || (s === 1 && S.fly)) continue; const g = far(w.c, H.p); if (g < bd) { bd = g; H.prey = s; } } }
        let tgt; if (H.prey && live) tgt = swarms[H.prey].c; else { H.goalT -= dt; if (!H.goal || far(H.p, H.goal) < 2.5 || H.goalT <= 0) { const near0 = NODES.filter(n => { const g = far(n.p, H.p); return g > 8 && g < 34; }); H.goal = (near0.length ? near0[(rnd() * near0.length) | 0] : NODES[(rnd() * NODES.length) | 0]).p; H.goalT = 16; } tgt = H.goal; }
        if ((H.wpT = (H.wpT || 0) - dt) <= 0 || !H.wp) { H.wpT = .35; H.wp = nav(H.p, tgt); } const q = H.wp, want = flat([q[0] - H.p[0], q[1] - H.p[1], q[2] - H.p[2]], ...H.p), k = 1 - Math.exp(-dt * 3); for (let a = 0; a < 3; a++) H.h[a] += (want[a] - H.h[a]) * k; flat(H.h, ...H.p);
        const sp = Z.speed * (H.prey ? 1.12 : .8), nx = H.p.map((v, a) => v + H.h[a] * sp * dt), l = R / Math.hypot(...nx); for (let a = 0; a < 3; a++) nx[a] *= l;
        if (!blocked(...nx, .25)) H.p = nx; else { H.goal = null; H.h = flat(randDir(), ...H.p); }
        const t = H.trail, z = t[t.length - 1]; if (far(z, H.p) > .4) { t.push(H.p.slice()); if (t.length > 40) t.shift(); }
      }
      for (const z of S.zombies) {
        if (z.down > 0) { z.down -= dt; z.go = 0; continue; }
        const t = z.H.trail, j = Math.max(0, t.length - 1 - Math.round(1 + z.k * 1.15)), base = t[j], side = flat([...z.H.h], ...base), n = [base[1] * side[2] - base[2] * side[1], base[2] * side[0] - base[0] * side[2], base[0] * side[1] - base[1] * side[0]].map(v => v / R), tg = base.map((v, a) => v + n[a] * z.side);
        const dx = tg[0] - z.p[0], dy = tg[1] - z.p[1], dz = tg[2] - z.p[2], g = Math.hypot(dx, dy, dz); z.ph += dt * 5.2;
        if (g > .15) { const sp = Math.min(g * 2.2, Z.speed * 1.5), m = sp * dt / g; z.p[0] += dx * m; z.p[1] += dy * m; z.p[2] += dz * m; const l = R / Math.hypot(...z.p); for (let a = 0; a < 3; a++) z.p[a] *= l; const hh = flat([dx, dy, dz], ...z.p), e = 1 - Math.exp(-dt * 6); for (let a = 0; a < 3; a++) z.h[a] += (hh[a] - z.h[a]) * e; flat(z.h, ...z.p); z.go = sp; } else z.go = 0;
        z.bite -= dt;
      }
      if (!live || (S.zedT = (S.zedT || 0) - dt) > 0) return; S.zedT = .2;
      const near1 = []; for (let s = 1; s < CHIEF; s++) { const w = swarms[s]; near1[s] = null; if (!w.alive || (s === 1 && S.fly)) continue; const L = S.zombies.filter(z => z.down <= 0 && far(z.p, w.c) < w.rad + 2.2); if (L.length) near1[s] = L; }
      const scary = S.zombies.filter(z => z.down <= 0);
      for (let i = 0; i < MAX; i++) {
        const o = owner[i]; if (o < 0 || o === CHIEF) continue; const a = i * 3, x = P[a], y = P[a + 1], zz = P[a + 2];
        if (o === 0) { if (stay[i] && !(panic[i] > 0)) continue; for (const z of scary) { const dx = x - z.p[0], dy = y - z.p[1], dz = zz - z.p[2], g = dx * dx + dy * dy + dz * dz; if (g < 6.25) { panic[i] = 1; stay[i] = 0; timer[i] = .3; pace[i] = 3.4; const f = flat([dx, dy, dz], x, y, zz); D[a] = f[0]; D[a + 1] = f[1]; D[a + 2] = f[2]; break; } } continue; }
        const L = near1[o]; if (!L) continue; const w = swarms[o];
        for (const z of L) { const dx = x - z.p[0], dy = y - z.p[1], dz = zz - z.p[2]; if (dx * dx + dy * dy + dz * dz > .72) continue;
          if (w.count >= Z.tough || w.mega > 0) { z.down = Z.down; S.events.push({ type: 'zedDown', x: z.p[0], y: z.p[1], z: z.p[2], who: o }); continue; }
          w.zedT = .8; if (i === w.lead || z.bite > 0) continue; z.bite = Z.bite; loose(i); S.events.push({ type: 'zedBite', who: o, x, y, z: zz }); break; }
      }
    }
    /* apocalypse: supply crates parachute in. Grab one for a gang of survivors or a burst of speed */
    function dropStep(dt) {
      const Q = TUNE.drop;
      if ((S.dropT -= dt) <= 0 && S.drops.length < 2) { S.dropT = Q.gap * (.8 + rnd() * .45); const you = unit([P[me.lead * 3], P[me.lead * 3 + 1], P[me.lead * 3 + 2]]); for (let k = 0; k < 40; k++) { const d = net.spot(); if (gapTo(d, home) < 10 || gapTo(d, you) < 12 || gapTo(d, you) > 60 || S.drops.some(q => gapTo(q.d, d) < 18)) continue; const q = { d, p: d.map(a => a * R), h: 18, life: Q.life, kind: rnd() < .58 ? 'crowd' : 'rush', landed: 0, gone: 0 }; S.drops.push(q); S.events.push({ type: 'dropIn', x: q.p[0], y: q.p[1], z: q.p[2], kind: q.kind }); break; } }
      for (const q of S.drops) {
        if (!q.landed) { q.h = Math.max(0, q.h - dt * 18 / Q.fall); if (q.h <= 0) { q.landed = 1; S.events.push({ type: 'dropLand', x: q.p[0], y: q.p[1], z: q.p[2] }); } continue; }
        if ((q.life -= dt) <= 0) { q.gone = 1; continue; }
        for (let s = 1; s < CHIEF && !q.gone; s++) { const w = swarms[s]; if (!w.alive || (s === 1 && S.fly)) continue; const l = w.lead * 3; if (far([P[l], P[l + 1], P[l + 2]], q.p) > 1.35 + w.reach) continue; q.gone = 1;
          if (q.kind === 'rush') w.rush = Q.rushT; else for (let k = 0; k < Q.crowd; k++) { const u = S.total < MAX - 40 ? free() : -1; if (u < 0) break; S.total++; place(u, near(q.d, 1.8), 0); fix(u); if (room(w)) convert(u, s); else { cool[u] = .6; timer[u] = 1; pace[u] = 2.5; } }
          S.events.push({ type: 'dropGot', who: s, kind: q.kind, x: q.p[0], y: q.p[1], z: q.p[2] }); }
      }
      S.drops = S.drops.filter(q => !q.gone);
    }
    /* studio: spotlights sweep the lot. Stand in one and the fans come running */
    function spotInit() { for (let k = 0; k < TUNE.spot.n; k++) { let d = randDir(); for (let j = 0; j < 30 && (gapTo(d, home) < 20 || S.spots.some(q => gapTo(q.d, d) < 30)); j++) d = randDir(); const p = d.map(a => a * R); S.spots.push({ d, p, v: flat(randDir(), ...p), turn: 0, turnT: 0, tick: 0, who: 0, was: 0 }); } }
    function spotStep(dt) {
      const Z = TUNE.spot, live = !S.over;
      for (const sp of S.spots) {
        if ((sp.turnT -= dt) <= 0) { sp.turnT = 2.5 + rnd() * 3; sp.turn = (rnd() * 2 - 1) * .45; }
        const n = sp.p.map(v => v / R), c = Math.cos(sp.turn * dt), q = Math.sin(sp.turn * dt), v = sp.v, nv = [v[0] * c + (n[1] * v[2] - n[2] * v[1]) * q, v[1] * c + (n[2] * v[0] - n[0] * v[2]) * q, v[2] * c + (n[0] * v[1] - n[1] * v[0]) * q];
        const slow = sp.who ? .55 : 1; for (let a = 0; a < 3; a++) sp.p[a] += nv[a] * Z.speed * slow * dt; const l = R / Math.hypot(...sp.p); for (let a = 0; a < 3; a++) sp.p[a] *= l; sp.v = flat(nv, ...sp.p); sp.d = sp.p.map(a => a / R);
        if ((sp.tick -= dt) > 0) continue; sp.tick = .2; sp.was = sp.who; sp.who = 0; if (!live) continue;
        let bd = Z.r; for (let s = 1; s < CHIEF; s++) { const w = swarms[s]; if (!w.alive || (s === 1 && S.fly)) continue; const L = w.lead * 3, g = far([P[L], P[L + 1], P[L + 2]], sp.p); if (g < bd) { bd = g; sp.who = s; } }
        if (sp.who !== sp.was && sp.who) S.events.push({ type: 'spotOn', who: sp.who, x: sp.p[0], y: sp.p[1], z: sp.p[2] });
        if (!sp.who) continue; const w = swarms[sp.who], L = w.lead * 3, lx = P[L], ly = P[L + 1], lz = P[L + 2], r2 = Z.pull * Z.pull; w.star = .45;
        if (!room(w)) continue;
        for (let i = 0; i < MAX; i++) { if (owner[i] !== 0) continue; const a = i * 3, dx = lx - P[a], dy = ly - P[a + 1], dz = lz - P[a + 2], g = dx * dx + dy * dy + dz * dz; if (g > r2 || g < .5) continue; const f = flat([dx, dy, dz], P[a], P[a + 1], P[a + 2]); D[a] = f[0]; D[a + 1] = f[1]; D[a + 2] = f[2]; stay[i] = 0; panic[i] = .4; timer[i] = .45; pace[i] = 3.1; }
      }
    }
    /* studio: golf buggies and tour trams potter round the lot. Trams drop off fresh visitors */
    function cartInit() { const C = TUNE.cart; for (let k = 0; k < C.buggies + C.trams; k++) { let at = 0; for (let j = 0; j < 40; j++) { at = net.live[(rnd() * net.live.length) | 0]; if (gapTo(net.nodes[at].d, home) > 12) break; } const nx = net.nodes[at].next; if (!nx.length) continue; const to = nx[(rnd() * nx.length) | 0][0]; S.carts.push({ tram: k >= C.buggies, at, to, f: 0, pos: net.nodes[at].p.slice(), tg: [1, 0, 0], trail: [], hops: 0, stop: 0, hue: k }); } }
    function cartStep(dt) {
      const C = TUNE.cart;
      for (const c of S.carts) {
        if (c.stop > 0) { c.stop -= dt; if (c.unload > 0 && (c.uT = (c.uT || 0) - dt) <= 0) { c.uT = .12; c.unload--; const u = S.total < MAX - 40 ? free() : -1; if (u >= 0) { S.total++; const side = cross0(c.tg, c.pos.map(v => v / R)); place(u, unit([0, 1, 2].map(j => c.pos[j] / R + (side[j] * (1 + rnd() * 1.2) + c.tg[j] * (rnd() * 3 - 2.5)) / R)), 0); cool[u] = .4; timer[u] = 1.2; pace[u] = 2.2; } } continue; }
        const A = net.nodes[c.at], B = net.nodes[c.to], g = gapTo(A.d, B.d) || .01; c.f += (c.tram ? C.speed * .75 : C.speed) * dt / g;
        if (c.f >= 1) { c.f = 0; c.hops++; const nx = B.next.map(q => q[0]).filter(q => q !== c.at); c.at = c.to; c.to = nx.length ? nx[(rnd() * nx.length) | 0] : B.next[0][0]; if (c.tram && c.hops % 5 === 0 && !S.chase) { c.stop = 3.2; c.unload = C.load; S.events.push({ type: 'tramStop', x: c.pos[0], y: c.pos[1], z: c.pos[2] }); } continue; }
        const d = along(A.d, B.d, c.f); c.tg = flat([B.p[0] - A.p[0], B.p[1] - A.p[1], B.p[2] - A.p[2]], d[0] * R, d[1] * R, d[2] * R); c.pos = d.map(a => a * R);
        const t = c.trail, z = t[t.length - 1]; if (!z || far(z, c.pos) > .3) { t.push([...c.pos, ...c.tg]); if (t.length > 40) t.shift(); }
        const half = c.tram ? 3.6 : .75, wide = .62, side = cross0(c.tg, d), ox = c.pos[0] - c.tg[0] * (c.tram ? 2.6 : 0), oy = c.pos[1] - c.tg[1] * (c.tram ? 2.6 : 0), oz = c.pos[2] - c.tg[2] * (c.tram ? 2.6 : 0);
        for (let i = 0; i < MAX; i++) { if (owner[i] < 0) continue; const a = i * 3, dx = P[a] - ox, dy = P[a + 1] - oy, dz = P[a + 2] - oz; if (dx * dx + dy * dy + dz * dz > (half + 1) ** 2) continue; const al = dx * c.tg[0] + dy * c.tg[1] + dz * c.tg[2], la = dx * side[0] + dy * side[1] + dz * side[2]; if (Math.abs(al) > half || Math.abs(la) > wide + .25) continue; const push = (wide + .26 - Math.abs(la)) * Math.sign(la || 1) * Math.min(1, dt * 14); for (let k = 0; k < 3; k++) P[a + k] += side[k] * push; fix(i); if (owner[i] === 0 && !(panic[i] > 0)) { panic[i] = .6; stay[i] = 0; } }
      }
    }
    if (HAS.hordes) zedInit(); if (HAS.spots) spotInit(); if (HAS.carts) cartInit(); S.dropT = TUNE.drop ? TUNE.drop.first : 0;

    /* planes: glide in, roll to a stop, let the passengers off, then roar away down the runway */
    function planes(dt) {
      const PT = TUNE.plane;
      if ((S.planeT -= dt) <= 0 && S.planes.length < S.runways.length) { const free = S.runways.filter(w => !S.planes.some(p => p.w === w)); if (free.length) { const w = free[(rnd() * free.length) | 0], p = { w, dir: rnd() < .5 ? 1 : -1, ph: 'in', t: 0, u: -22, h: 7, left: PT.load + ((rnd() * 10) | 0), spawnT: 0, hitT: 0 }; S.planes.push(p); pose(p); S.events.push({ type: 'planeIn', x: p.pos[0], y: p.pos[1], z: p.pos[2] }); } S.planeT = PT.gap * (S.planes.length ? 1 : .5) + rnd() * 6; }
      for (let k = S.planes.length - 1; k >= 0; k--) {
        const p = S.planes[k], L = p.w.L, mid = L * .45; p.t += dt;
        if (p.ph === 'in') { const q = Math.min(1, p.t / 3.4); p.u = -22 + 22 * q; p.h = 7 * Math.pow(1 - q, 1.6); p.tilt = -.1 * (1 - q); if (q >= 1) { p.ph = 'roll'; p.t = 0; S.events.push({ type: 'touchdown', x: p.pos[0], y: p.pos[1], z: p.pos[2] }); } }
        else if (p.ph === 'roll') { const q = Math.min(1, p.t / 2.8); p.u = mid * (1 - (1 - q) * (1 - q)); p.h = 0; p.tilt = 0; if (q >= 1) { p.ph = 'unload'; p.t = 0; S.events.push({ type: 'unload', x: p.pos[0], y: p.pos[1], z: p.pos[2] }); } }
        else if (p.ph === 'unload') { if (p.left > 0 && (p.spawnT -= dt) <= 0) { p.spawnT = .09; const n = S.total < MAX - 40 ? free() : -1; if (n >= 0) { S.total++; const side = cross0(p.tg, p.pos.map(v => v / R)), d = unit([0, 1, 2].map(j => p.pos[j] / R + (side[j] * (1.4 + rnd() * 1.2) + p.tg[j] * (rnd() * 2.4 - 1.6)) / R)); place(n, d, 0); cool[n] = .4; timer[n] = 1.2; pace[n] = 2.4; } p.left--; } if (p.t > 4.2) { p.ph = 'out'; p.t = 0; S.events.push({ type: 'takeoff', x: p.pos[0], y: p.pos[1], z: p.pos[2] }); } }
        else if (p.ph === 'out') { const q = Math.min(1, p.t / 4.6); p.u = mid + (L + 26 - mid) * q * q; p.h = p.u > L * .82 ? (p.u - L * .82) * .42 : 0; p.tilt = p.h > 0 ? .16 : 0; if (q >= 1) { S.planes.splice(k, 1); continue; } }
        pose(p);
        if (p.h < .6 && (p.ph === 'roll' || p.ph === 'out')) {       // anything in the way gets scattered
          const c = p.pos, side = cross0(p.tg, c.map(v => v / R)); let hit = 0;
          for (let i = 0; i < MAX; i++) { const o = owner[i]; if (o < 1 || o === CHIEF) continue; const w = swarms[o]; if (!w || i === w.lead) continue; const a = i * 3, rx = P[a] - c[0], ry = P[a + 1] - c[1], rz = P[a + 2] - c[2], al = rx * p.tg[0] + ry * p.tg[1] + rz * p.tg[2], la = Math.abs(rx * side[0] + ry * side[1] + rz * side[2]); if ((Math.abs(al) < 2.5 && la < .8) || (Math.abs(al - .2) < .6 && la < 2.8)) { loose(i); if (o === 1) hit++; } }
          if (hit && (p.hitT -= dt) <= 0) { p.hitT = .6; S.events.push({ type: 'planeHit', x: c[0], y: c[1], z: c[2] }); }
        }
      }
    }
    function cross0(a, b) { return unit([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]); }
    function pose(p) { const w = p.w, s = p.dir > 0 ? p.u : w.L - p.u, d = rwPt(w, s), t = rwTan(w, s); p.pos = d.map(v => v * R); p.tg = t.map(v => v * p.dir); }

    const spin = (v, ax, c, q) => { const k = ax[0] * v[0] + ax[1] * v[1] + ax[2] * v[2]; return [v[0] * c + (ax[1] * v[2] - ax[2] * v[1]) * q + ax[0] * k * (1 - c), v[1] * c + (ax[2] * v[0] - ax[0] * v[2]) * q + ax[1] * k * (1 - c), v[2] * c + (ax[0] * v[1] - ax[1] * v[0]) * q + ax[2] * k * (1 - c)]; };
    const nearDoor = (x, y, z, r2) => { let best = -1, bd = r2; for (let k = 0; k < S.doors.length; k++) { const q = S.doors[k]; if (q.o.gone) continue; const g = (q.d[0] * R - x) ** 2 + (q.d[1] * R - y) ** 2 + (q.d[2] * R - z) ** 2; if (g < bd) { bd = g; best = k; } } return best; };
    function walk(i, a, x, y, z, dt) {                          // follow the pavement, stop to chat, pop into buildings
      if (wB[i] < 0) { let best = -1, bd = 1e9; for (const n of net.live) { const p = net.nodes[n].p, g = (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2; if (g < bd && net.nodes[n].next.length) { bd = g; best = n; } } if (best < 0) return false; const nx = net.nodes[best].next, b = nx[(rnd() * nx.length) | 0][0]; wA[i] = best; wB[i] = b; wOff[i] = sideOf(HW.get(best * 4096 + b) || 1.5); timer[i] = rnd() * 3; pace[i] = .5 + rnd() * .45; }
      timer[i] -= dt;
      if (timer[i] <= 0) { timer[i] = 2 + rnd() * 4; if (wGo[i] < 0) { const q = rnd(); if (q < .13) { pace[i] = 0; timer[i] = 1 + rnd() * 2.5; } else { pace[i] = .5 + rnd() * .45; if (q < .165 && S.doors.length) { const k = nearDoor(x, y, z, 16); if (k >= 0) wGo[i] = k; } } } }
      let tx, ty, tz;
      if (wGo[i] >= 0) { const q = S.doors[wGo[i]]; if (q.o.gone) { wGo[i] = -1; return true; } tx = q.d[0] * R; ty = q.d[1] * R; tz = q.d[2] * R; if ((tx - x) ** 2 + (ty - y) ** 2 + (tz - z) ** 2 < .2) { owner[i] = -1; wB[i] = -1; wGo[i] = -1; S.inside++; return true; } if (!pace[i]) pace[i] = .6; }
      else {
        let A = wA[i], B = wB[i], na = net.nodes[A].p, nb = net.nodes[B].p, sx = nb[0] - na[0], sy = nb[1] - na[1], sz = nb[2] - na[2]; const L = Math.hypot(sx, sy, sz) || 1; sx /= L; sy /= L; sz /= L;
        const f = (x - na[0]) * sx + (y - na[1]) * sy + (z - na[2]) * sz;
        const e = SEG.get(A * 4096 + B), zd = e && e.zebra && e.zebra[B] ? e.hw + .75 : 0;
        if (zd && !wX[i] && f > L - zd - 1.6) wX[i] = rnd() < .45 ? 1 : 2;                                  // some cross at the zebra
        if (wX[i] === 1) { const at = L - zd, side = f < at - .25 ? wOff[i] : -wOff[i], ux = x / R, uy = y / R, uz = z / R; let px = uy * sz - uz * sy, py = uz * sx - ux * sz, pz = ux * sy - uy * sx; const pl = Math.hypot(px, py, pz) || 1, o = side / pl; tx = na[0] + sx * at + px * o; ty = na[1] + sy * at + py * o; tz = na[2] + sz * at + pz * o; if (side !== wOff[i] && (tx - x) ** 2 + (ty - y) ** 2 + (tz - z) ** 2 < .1) { wOff[i] = -wOff[i]; wX[i] = 2; } }
        else if (f > L - .5) { wX[i] = 0; const nx = net.nodes[B].next; let c = nx.filter(q => q[0] !== A); if (!c.length) { c = nx; wOff[i] = -wOff[i]; } const n2 = c[(rnd() * c.length) | 0][0]; wA[i] = B; wB[i] = n2; const hw = HW.get(B * 4096 + n2) || 1.5; wOff[i] = Math.sign(wOff[i] || 1) * Math.abs(sideOf(hw)); return true; }
        else { const ah = Math.min(L, Math.max(0, f) + 1.5), ux = x / R, uy = y / R, uz = z / R; let px = uy * sz - uz * sy, py = uz * sx - ux * sz, pz = ux * sy - uy * sx; const pl = Math.hypot(px, py, pz) || 1, o = wOff[i] / pl;
        tx = na[0] + sx * ah + px * o; ty = na[1] + sy * ah + py * o; tz = na[2] + sz * ah + pz * o; }
      }
      if (!pace[i]) { phase[i] += dt * .5; return true; }
      const d = flat([tx - x, ty - y, tz - z], x, y, z), k = Math.min(1, dt * 6); D[a] += (d[0] - D[a]) * k; D[a + 1] += (d[1] - D[a + 1]) * k; D[a + 2] += (d[2] - D[a + 2]) * k;
      phase[i] += dt * (2 + pace[i] * 5); P[a] += D[a] * pace[i] * dt; P[a + 1] += D[a + 1] * pace[i] * dt; P[a + 2] += D[a + 2] * pace[i] * dt; dodge(i, .28); fix(i); return true;
    }
    let exitAcc = 0;
    function comeOut(dt) {                                          // people leave the buildings again, often near you so you see it
      if (!S.inside || !S.doors.length) return; exitAcc += dt * (1.5 + S.inside * .15);
      while (exitAcc > 1 && S.inside > 0) { exitAcc--; const u = free(); if (u < 0) break; const l = me.lead * 3; let q = null;
        if (rnd() < .55) { const k = nearDoor(P[l], P[l + 1], P[l + 2], 22 * 22); if (k >= 0) { const near2 = S.doors.filter(z => !z.o.gone && (z.d[0] * R - P[l]) ** 2 + (z.d[1] * R - P[l + 1]) ** 2 + (z.d[2] * R - P[l + 2]) ** 2 < 22 * 22); q = near2[(rnd() * near2.length) | 0]; } }
        for (let t = 0; !q && t < 8; t++) { const z = S.doors[(rnd() * S.doors.length) | 0]; if (!z.o.gone) q = z; } if (!q) break;
        place(u, q.d, 0); pop[u] = 0; D.set(q.u, u * 3); timer[u] = 1.5; S.inside--; }
    }
    function launch(from) {
      const to = from.to, ax = (() => { const v = [from.d[1] * to.d[2] - from.d[2] * to.d[1], from.d[2] * to.d[0] - from.d[0] * to.d[2], from.d[0] * to.d[1] - from.d[1] * to.d[0]]; return Math.hypot(...v) < 1e-3 ? flatDir(from.d) : unit(v); })(), ang = Math.acos(Math.max(-1, Math.min(1, from.d[0] * to.d[0] + from.d[1] * to.d[1] + from.d[2] * to.d[2]))), l = me.lead * 3, back = [0, 1, 2].map(k => from.p[k] - P[l + k]), units = [];
      for (let i = 0; i < MAX; i++) if (owner[i] === 1) units.push([i, P[i * 3] + back[0] * (i === me.lead ? 1 : .6), P[i * 3 + 1] + back[1] * (i === me.lead ? 1 : .6), P[i * 3 + 2] + back[2] * (i === me.lead ? 1 : .6)]);
      S.fly = { t: 0, T: 2.2 + ang * .35, ax, ang, H: 6 + ang * 3, units, to, h0: me.h.slice() }; from.armed = false; to.armed = false;
      S.events.push({ type: 'launch', x: from.p[0], y: from.p[1], z: from.p[2] });
    }
    function board(st) {                                          // everyone piles onto the sky train
      const L = S.rails[st.line], units = []; for (let i = 0; i < MAX; i++) if (owner[i] === 1) units.push(i);
      S.fly = { train: 1, t: 0, T: 1.6 + L.L / 14, L, fwd: gapTo(st.d, L.a) < 1, units, to: S.trains[st.to], h: .3 }; st.armed = false; S.trains[st.to].armed = false;
      S.events.push({ type: 'board', x: st.p[0], y: st.p[1], z: st.p[2] });
    }
    function riding(dt) {
      const f = S.fly, L = f.L; f.t += dt; const k = Math.min(1, f.t / f.T), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), s = (f.fwd ? e : 1 - e) * L.L, u = railPt(L, s), h = railH(s, L.L), r0 = R + h, c = Math.cos(s / R), q = Math.sin(s / R), sg = f.fwd ? 1 : -1, tg = [0, 1, 2].map(j => sg * (-L.a[j] * q + L.t[j] * c));
      f.h = h; f.s = s; for (const i of f.units) if (owner[i] === 1) { P[i * 3] = u[0] * r0; P[i * 3 + 1] = u[1] * r0; P[i * 3 + 2] = u[2] * r0; }
      const l = me.lead * 3; for (let a = 0; a < 3; a++) { me.h[a] = me.want[a] = D[l + a] = tg[a]; me.c[a] = u[a] * R; me.off[a] = 0; } me.go = 0; me.mx = me.my = me.mz = me.ax = me.ay = me.az = 0; me.trail = []; me.docked = false; me.pad = null;
      if (k >= 1) { const rad = radius(f.units.length) * .85; for (const i of f.units) if (owner[i] === 1) { const d = i === me.lead ? u : ring(u, rnd() * rad); P[i * 3] = d[0] * R; P[i * 3 + 1] = d[1] * R; P[i * 3 + 2] = d[2] * R; fix(i); } S.fly = null; S.events.push({ type: 'land', train: 1, x: u[0] * R, y: u[1] * R, z: u[2] * R }); }
    }
    function flying(dt) {
      if (S.fly.train) return riding(dt);
      const f = S.fly; f.t += dt; const k = Math.min(1, f.t / f.T), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), c = Math.cos(f.ang * e), q = Math.sin(f.ang * e), up = 1 + f.H * Math.sin(Math.PI * k) / R;
      for (const [i, x, y, z] of f.units) { if (owner[i] !== 1) continue; const v = spin([x, y, z], f.ax, c, q), l = R / Math.hypot(...v) * up; P[i * 3] = v[0] * l; P[i * 3 + 1] = v[1] * l; P[i * 3 + 2] = v[2] * l; }
      const l = me.lead * 3, h = spin(f.h0, f.ax, c, q); flat(h, P[l], P[l + 1], P[l + 2]); me.h[0] = me.want[0] = D[l] = h[0]; me.h[1] = me.want[1] = D[l + 1] = h[1]; me.h[2] = me.want[2] = D[l + 2] = h[2];
      const g = R / Math.hypot(P[l], P[l + 1], P[l + 2]); for (let a = 0; a < 3; a++) { me.c[a] = P[l + a] * g; me.off[a] = 0; } me.go = 0; me.mx = me.my = me.mz = me.ax = me.ay = me.az = 0; me.trail = []; me.docked = false; me.pad = null;
      if (k >= 1) { for (const [i] of f.units) if (owner[i] === 1) fix(i); S.fly = null; S.events.push({ type: 'land', x: P[l], y: P[l + 1], z: P[l + 2] }); }
    }
    /* extra time: S.ask is called when the clock runs out. If it says yes the round waits for more() or enough() */
    S.limit = S.train ? 1e9 : TUNE.time; S.held = false; S.ask = null; S.more = s => { S.limit += s; S.held = false; S.ask = null; }; S.enough = () => { S.held = false; S.ask = null; };
    S.step = dt => {
      S.t += dt; if (!S.arrived && S.t >= TUNE.arrive) { S.arrived = 1; for (let q = 2; q < CHIEF; q++) if (swarms[q].alive) S.events.push({ type: 'arrive', who: q }); } S.truce = (S.truce || 0) - dt; S.brawl = (S.brawl || 0) - dt; S.hurtT -= dt; S.calmT -= dt; S.outCircle = me.docked ? 0 : S.outCircle + dt; if (S.outCircle > 3) S.shipTook = 0;      // three seconds out of the circle and the next visit counts from nothing. Away from the ship it never holds you back
      tally(); const live = !S.over;
      if (S.fly) flying(dt);
      else if (live && me.alive && (S.trains.length || S.cannons.length)) { const l = me.lead * 3, here = [P[l], P[l + 1], P[l + 2]];
        for (const c of S.trains) { if (c.dead) continue; const g = far(here, c.p); if (!c.armed) { if (g > 4) c.armed = true; } else if (g < 1.6) { board(c); break; } }
        if (!S.fly) for (const c of S.cannons) { const g = far(here, c.p); if (!c.armed) { if (g > 4) c.armed = true; } else if (g < 1.5) { launch(c); break; } } }
      if (live && me.alive && S.found < S.finds.length) lookIn();
      for (let s = 1; s < SW; s++) {
        const w = swarms[s]; if (!w.alive) continue; if (s === 1 && S.fly) continue;
        if (live) { if (s > 1) think(w, dt); else if (S.auto) S.auto(w, dt); }
        const l = w.lead * 3, h = w.h; flat(w.want, P[l], P[l + 1], P[l + 2]);
        if (h[0] * w.want[0] + h[1] * w.want[1] + h[2] * w.want[2] < -.96) { const nx = P[l] / R, ny = P[l + 1] / R, nz = P[l + 2] / R; h[0] += .3 * (ny * w.want[2] - nz * w.want[1]); h[1] += .3 * (nz * w.want[0] - nx * w.want[2]); h[2] += .3 * (nx * w.want[1] - ny * w.want[0]); }
        const k = 1 - Math.exp(-dt * (s === 1 ? 13 : 6)); for (let a = 0; a < 3; a++) h[a] += (w.want[a] - h[a]) * k; flat(h, P[l], P[l + 1], P[l + 2]);
        w.speed = s === CHIEF ? 7.3 : TUNE.speed - TUNE.sizeSlow * Math.min(1, w.count / 400);      // the same for every crew
        if (w.bored > 0) w.speed *= .8; if (w.tired > 0) w.speed *= FAIR.tired; if (w.caught > 0) w.speed *= s === 1 ? .95 : .82; w.caught -= dt;
        if (w.tame) w.speed *= w.tame === 2 ? .6 : .42;
        if (s !== CHIEF) { let k = 0; for (const n of TUNE.stations) if (w.peak >= n) k++; if (k > (w.spd || 0)) { w.spd = k; S.events.push({ type: 'faster', who: s, n: k }); } w.speed *= TUNE.slow * (1 + TUNE.boost * k); }   // start slow, get quicker at each milestone
        w.speed *= TUNE.gait;
        if (S.rush) w.speed *= TUNE.rush.speed;
        /* your ship and captured stations swallow your followers; squads report to their own station */
        const here = [P[l], P[l + 1], P[l + 2]], pad = s === 1 ? S.pads.find(q => far(here, q.p) < TUNE.dock) : s !== CHIEF && (stations.find(q => q.alive && far(here, q.p) < TUNE.dock) || (!S.train && S.fell >= stations.length && far(here, S.pads[0].p) < TUNE.dock && S.pads[0]));
        if (s > 1 && s !== CHIEF && RIV.load > 0) { let k = 0; while (k < TUNE.need.length && w.count * RIV.load >= TUNE.need[k]) k++; if (TUNE.carry[k] > w.limit) w.limit = TUNE.carry[k]; }
        w.docked = !!pad; w.pad = pad;
        if (live && pad && w.carry > 0) {
          w.speed *= .5; w.sip += dt * Math.max(TUNE.gulp, w.carry * .9);
          while (w.sip >= 1 && w.carry > 0) {
            w.sip--; if (w.belly > 0 && (w.drawn < 2 || (w.gave & 1))) { w.belly--; w.stored++; w.gave++; w.carry--; S.events.push({ type: 'gulp', who: s, x: P[l], y: P[l + 1], z: P[l + 2] }); } else { let u = -1, bd = 1e9; for (let i = 0; i < MAX; i++) if (owner[i] === s && i !== w.lead) { const q = (P[i * 3] - P[l]) ** 2 + (P[i * 3 + 1] - P[l + 1]) ** 2 + (P[i * 3 + 2] - P[l + 2]) ** 2; if (q < bd) { bd = q; u = i; } }
            if (u < 0) break; owner[u] = -1; w.stored += value[u]; w.gave++; w.carry--; w.drawn--; S.events.push({ type: 'gulp', who: s, x: P[u * 3], y: P[u * 3 + 1], z: P[u * 3 + 2] }); }
            if (w.coat) { w.coat = false; S.blown = S.t; S.events.push({ type: 'reveal' }); }
            if (w.gave >= TUNE.need[w.level]) { w.level++; w.limit = TUNE.carry[w.level]; if (s === 1) S.events.push({ type: 'limit', limit: w.limit }); }
          }
        } else w.sip = 0;
        if (!live) w.speed *= S.over > 0 || s !== S.winner ? .25 : .6;
        if (S.belts.length) { const l = w.lead * 3, d = [P[l] / R, P[l + 1] / R, P[l + 2] / R]; for (const b of S.belts) { const sn = d[0] * b.n[0] + d[1] * b.n[1] + d[2] * b.n[2]; if (Math.abs(sn) * R > b.hw + .2) continue; if (gapTo(d, b.a) + gapTo(d, b.b) > b.g + .6) continue; w.speed *= TUNE.belt || TUNE.plane.belt; w.onBelt = 1; break; } }
        if (w.rush > 0) { w.rush -= dt; w.speed *= TUNE.drop ? TUNE.drop.rush : 1; } if (w.zedT > 0) { w.zedT -= dt; w.speed *= .74; } if (w.star > 0) w.star -= dt;
        if (s === 1 && S.hold && !S.auto) w.speed = 0;
        if (s === 1 && !S.auto) { S.gas += (S.thumb - S.gas) * (1 - Math.exp(-dt * 12)); if (Math.abs(S.thumb - S.gas) < .01) S.gas = S.thumb; w.speed *= S.gas; }      // the big movement circle: a gentle push is a walk
        if (s > 1) {
          if (w.go < 2.5 && live && w.mood !== 'snack') w.stuck = (w.stuck || 0) + dt; else if (!(w.round > 0)) w.stuck = 0;
          if (w.stuck > .35) { w.stuck = 0; w.round = .7; w.side = rnd() < .5 ? -1 : 1; }
          if (w.round > 0) { w.round -= dt; const a = w.side * 1.3, nx = P[l] / R, ny = P[l + 1] / R, nz = P[l + 2] / R, c = Math.cos(a), q = Math.sin(a), v = w.want, g = [v[0] * c + (ny * v[2] - nz * v[1]) * q, v[1] * c + (nz * v[0] - nx * v[2]) * q, v[2] * c + (nx * v[1] - ny * v[0]) * q]; for (let k = 0; k < 3; k++) h[k] += (g[k] - h[k]) * .5; flat(h, P[l], P[l + 1], P[l + 2]); }
        }
        const ox = P[l], oy = P[l + 1], oz = P[l + 2];
        if (live && CITY) unstick(w, dt);
        if (!(w.out && walkOut(w, dt))) { P[l] += h[0] * w.speed * dt; P[l + 1] += h[1] * w.speed * dt; P[l + 2] += h[2] * w.speed * dt; dodge(w.lead, Math.min(.5, .34 * w.size), s === 1 && live); } fix(w.lead); flat(h, P[l], P[l + 1], P[l + 2]); D[l] = h[0]; D[l + 1] = h[1]; D[l + 2] = h[2];
        w.mx = (P[l] - ox) / dt; w.my = (P[l + 1] - oy) / dt; w.mz = (P[l + 2] - oz) / dt; w.go = Math.hypot(w.mx, w.my, w.mz);
        const m = 1 - Math.exp(-dt * 5); for (let a = 0; a < 3; a++) { w.off[a] += (-h[a] * (w.rad * .28 + w.reach * .5) * Math.min(1, w.go / Math.max(1, w.speed * .6)) - w.off[a]) * m; w.c[a] = P[l + a] + w.off[a]; }
        const cl = R / Math.hypot(w.c[0], w.c[1], w.c[2]); w.c[0] *= cl; w.c[1] *= cl; w.c[2] *= cl;
        w.ax = (P[l + 1] * w.mz - P[l + 2] * w.my) / (R * R); w.ay = (P[l + 2] * w.mx - P[l] * w.mz) / (R * R); w.az = (P[l] * w.my - P[l + 1] * w.mx) / (R * R);
        if (CITY) { const t = w.trail, z = t[t.length - 1]; if (!z || (z[0] - P[l]) ** 2 + (z[1] - P[l + 1]) ** 2 + (z[2] - P[l + 2]) ** 2 > .3) { t.push([P[l], P[l + 1], P[l + 2]]); const keepN = 14 + Math.ceil((w.drawn * .17 + w.reach) / .55 * 1.5); while (t.length > keepN) t.shift(); } }
        w.budget = Math.min(w.budget + dt * (s === 1 ? 6 + w.count * .16 : 12 + w.count * .24), 4);
      }
      /* stations: stand beside one when you're strong enough and it goes down whole */
      const L = me.lead * 3, you = [P[L], P[L + 1], P[L + 2]];
      if (live) for (const st of stations) {
        if (!st.alive || S.fly) continue; st.near = far(you, st.p) < TUNE.dock + me.reach * .5;
        if (st.near && me.count >= st.need) { st.bite = 1; if (st.bite >= 1) { st.alive = false; S.fell++; me.stored += 30; me.count += 30; S.pads.push({ d: st.d, p: st.p }); if (false) S.waves.push({ x: st.p[0], y: st.p[1], z: st.p[2], r: 0, to: 1, max: 17 }); S.events.push({ type: 'station', id: st.id, left: stations.length - S.fell }); } } else st.bite = Math.max(0, st.bite - dt);
      }
      if (live) for (let s = 2; s < CHIEF; s++) {
        const w = swarms[s]; if (S.train || w.alive || (w.wait -= dt) > 0) continue; const c = unit(you.slice()); let d = null;
        if (w.fresh) { w.fresh = 0; const nw = muster(s, w.home0, 3, 0); if (nw && nw.alive) { clearAround(nw); pop[nw.lead] = 0; } S.arrived = 1; S.events.push({ type: 'arrive', who: s }); continue; }
        if (CITY) { const n = net.live.map(i => net.nodes[i]).filter(n => { const q = gapTo(n.d, c); return q > 48; }); if (n.length) d = n[(rnd() * n.length) | 0].d; } else for (let k = 0; k < 20; k++) { d = ring(c, 50 + rnd() * 40); if (clear(d, 2, 1)) break; }
        if (!d) continue; const hard = false && S.t > 80 && me.count > 120 && me.count < TUNE.chief.strength * 1.1 && !swarms.some((q, i) => i > 1 && i < CHIEF && q.alive && q.count > me.count * .95);      // always someone out there worth running from
        const nw = muster(s, d, hard ? Math.round(me.count * 1.15) : Math.round(Math.max(10, Math.min(60 + S.t * .5, me.count * TUNE.back)) * (.7 + rnd() * .6)), 26); if (nw && nw.alive) clearAround(nw); S.events.push({ type: 'squad', who: s, hard });
      }
      /* one bigger crew at a time comes to find you. Every hunt, however it started, is followed by a rest, and a longer one if it cost you people. They run no faster than you do, give up after eight seconds and never take more than a fifth of your people */
      if (live && !S.train && !me.coat && !S.fly && S.t > TUNE.prowl.from && S.limit - S.t > TUNE.prowl.last) {
        let on = 0, near = null, nd = TUNE.prowl.reach; for (let s = 2; s < CHIEF; s++) { const w = swarms[s]; if (!w.alive) continue; if (w.hunting) on = 2; else if (w.visit > 0) on ||= 1;
          const g = far(w.c, me.c), ahead = ((w.c[0] - me.c[0]) * me.h[0] + (w.c[1] - me.c[1]) * me.h[1] + (w.c[2] - me.c[2]) * me.h[2]) / (g || 1), v = g - w.rad - 16 * ahead;      // one that can cut you off comes sooner than one behind you, because nobody can outrun you
          if (me.count < w.count * RIV.dare && w.rest <= 0 && w.bored <= 0 && w.mood !== 'flee' && v < nd) { nd = v; near = w; } }
        if (on === 2) { S.chased = 1; S.prowlT = RIV.prowl; S.bitten ||= me.count; if (me.count < S.bitten * .85) S.prowlT *= 1.5; } else { if (S.chased) { S.chased = 0; S.calmT = Math.max(S.calmT, TUNE.prowl.calm); } S.bitten = 0; S.prowlT -= dt; if (!on && S.prowlT <= 0) { S.prowlT = 2; if (near && !(me.mega > 0) && !(S.truce > 0)) near.visit = TUNE.prowl.walk; } }
      }
      if (live && !me.coat && S.t > TUNE.grace) {
        let close = 1e9; for (let s = 2; s < CHIEF; s++) if (swarms[s].alive) close = Math.min(close, far(swarms[s].c, you) - swarms[s].rad);
        S.alone = close < 14 ? 0 : (S.alone || 0) + dt;
        if (S.alone > TUNE.lonely) { S.alone = -7; const g = []; for (let s = 2; s < CHIEF; s++) if (swarms[s].alive) g.push(swarms[s]); const reach = w => far(w.c, you) + (w.count > me.count ? 14 : w.count > me.count * .3 ? -16 : 0); g.sort((a, b) => reach(a) - reach(b)); for (const w of g.slice(0, 2)) w.visit = 16; }
      }
      if (live) {
        for (let s = 1; s < CHIEF; s++) { const w = swarms[s]; if (w.mega > 0 && ((w.mega -= dt) <= 0 || !w.alive)) { w.mega = 0; S.events.push({ type: 'megaEnd', who: s }); } }
        if ((S.scare = (S.scare || 0) - dt) <= 0) { S.scare = .2; for (let s = 1; s < CHIEF; s++) { const w = swarms[s]; if (!(w.mega > 0) || !w.alive) continue; const q = w.lead * 3, r2 = 24 * 24; let fresh = 0; for (let i = 0; i < MAX; i++) { if (owner[i] !== 0) continue; const a = i * 3, dx = P[a] - P[q], dy = P[a + 1] - P[q + 1], dz = P[a + 2] - P[q + 2], g = dx * dx + dy * dy + dz * dz; if (g > r2) continue; if (!(panic[i] > 0)) { timer[i] = 0; fresh++; } panic[i] = 1.4; const l = Math.sqrt(g) || 1, f = flat([dx / l + D[a] * .35 + (rnd() - .5) * .9, dy / l + D[a + 1] * .35 + (rnd() - .5) * .9, dz / l + D[a + 2] * .35 + (rnd() - .5) * .9], P[a], P[a + 1], P[a + 2]); D[a] = f[0]; D[a + 1] = f[1]; D[a + 2] = f[2]; } if (fresh > 2) S.events.push({ type: 'scream', who: s, n: fresh, x: P[q], y: P[q + 1], z: P[q + 2] }); } }
        if (++S.munch % 4 === 0) for (let s = 2; s < CHIEF; s++) { const w = swarms[s]; if (!(w.mega > 0) || !w.alive) continue; const q = w.lead * 3, h = [P[q], P[q + 1], P[q + 2]]; for (const o of props) { if (o.gone || !TUNE.eat[o.kind]) continue; const g = far(h, [o.x, o.y, o.z]) - (o.box ? Math.max(o.box.h, o.box.g) : o.r || .5) - w.reach; if (g < .2) eat(o, Math.ceil((o.worth || TUNE.eat[o.kind][1]) * .5), w); } }
        if ((S.lead -= dt) <= 0) { S.lead = .5; let top = null; for (let s = 2; s < CHIEF; s++) { const w = swarms[s]; if (w.alive && (!top || w.count > top.count)) top = w; } const gap = top ? me.count - top.count : 0, was = S.chaser;
          if (!S.chaser && top && gap > TUNE.catchup) S.chaser = top.id; else if (S.chaser && (gap < TUNE.catchup * .5 || !swarms[S.chaser].alive || (top && top.id !== S.chaser && gap < TUNE.catchup))) S.chaser = 0;
          if (!S.chaser && top && gap > TUNE.catchup) S.chaser = top.id; if (S.chaser !== was) S.events.push({ type: 'chaser', who: S.chaser, was }); }
        if (S.t >= S.limit - TUNE.rush.time && S.t < S.limit) rush(dt); else S.rush = 0;
        if (S.t >= S.limit && !S.held) { if (S.ask && S.ask()) S.held = true; else { let b = 1, n = me.count; for (let s = 2; s < CHIEF; s++) if (swarms[s].alive && swarms[s].count > n) { n = swarms[s].count; b = s; } if (b === 1 && me.alive) end(1, 1, 'time'); else end(-1, b, 'time'); } }
        if (S.runways.length) planes(dt);
        if (HAS.drops) dropStep(dt);
        if (!S.train && (boostT -= dt) <= 0 && S.boosts.filter(b => b.alive).length < TUNE.mega.n && (me.count >= TUNE.mega.from || S.boostOn)) { if (!S.boostOn) { S.boostOn = 1; S.events.push({ type: 'orbs' }); } boostT = TUNE.mega.every * (.7 + rnd() * .6);
          for (let k = 0; k < 30; k++) { const d = CITY ? net.spot() : randDir(); if (gapTo(d, home) < 14 || gapTo(d, unit(you.slice())) < 12 || (!CITY && !clear(d, 1.2, 1)) || S.boosts.some(b => b.alive && gapTo(b.d, d) < 25)) continue; S.boosts.push({ d, p: d.map(a => a * R), alive: true, t: 0 }); break; } }
        for (const b of S.boosts) if (b.alive) { b.t += dt; for (let s = 1; s < CHIEF && b.alive; s++) { const w = swarms[s], q = w.lead * 3; if (!w.alive || w.coat || w.mega > 0 || (s === 1 && S.fly)) continue; if (far([P[q], P[q + 1], P[q + 2]], b.p) < 1.5 + w.reach) { b.alive = false; w.mega = TUNE.mega.time; S.events.push({ type: 'mega', who: s, x: b.p[0], y: b.p[1], z: b.p[2] }); } } }
        S.boosts = S.boosts.filter(b => b.alive || b.t < 0);
      }
      if (S.hordes.length) zedStep(dt); if (S.spots.length) spotStep(dt); if (S.carts.length) cartStep(dt);
      if (live && reached < menu.length && me.count >= menu[reached]) { S.events.push({ type: 'menu', at: menu[reached], kinds: Object.keys(TUNE.eat).filter(k => !BUILT[k] && TUNE.eat[k][0] === menu[reached]) }); reached++; }

      const ease = 1 - Math.exp(-dt * 10); odd ^= 1;
      for (let i = 0; i < MAX; i++) {
        const o = owner[i]; if (o < 0) continue; pop[i] += dt; if (cool[i] > 0) cool[i] -= dt;
        const a = i * 3; let x = P[a], y = P[a + 1], z = P[a + 2], vx, vy, vz;
        if (o === 0) {
          if (CITY && !(panic[i] > 0) && !stay[i] && walk(i, a, x, y, z, dt)) continue;
          if (stay[i]) { if (panic[i] > 0) stay[i] = 0; else { phase[i] += dt * .6; continue; } }
          timer[i] -= dt;
          if (panic[i] > 0) panic[i] -= dt;
          if (panic[i] > 0) wB[i] = -1;
          if (timer[i] <= 0) { const p = panic[i] > 0; timer[i] = p ? .15 + rnd() * .25 : 1 + rnd() * 3; pace[i] = p ? 3.2 + rnd() * 1.8 : rnd() < .35 ? 0 : .5 + rnd() * .7; const f = flat([D[a] + rnd() * 2 - 1, D[a + 1] + rnd() * 2 - 1, D[a + 2] + rnd() * 2 - 1], x, y, z); D[a] = f[0]; D[a + 1] = f[1]; D[a + 2] = f[2]; }
          if (pace[i]) { phase[i] += dt * (2 + pace[i] * 5); P[a] += D[a] * pace[i] * dt; P[a + 1] += D[a + 1] * pace[i] * dt; P[a + 2] += D[a + 2] * pace[i] * dt; dodge(i, .28); fix(i); } continue;
        }
        const w = swarms[o]; if (!w.alive || (o === 1 && S.fly)) continue; if (i === w.lead) { phase[i] += dt * (4 + w.go * 1.3); continue; }
        if (CITY) {
          const cx = w.c[0] - x, cy = w.c[1] - y, cz = w.c[2] - z, cq = Math.hypot(cx, cy, cz) || 1, edge = cq - w.rad;
          /* strays: too far from the crowd, or wedged somewhere, for too long and the spell wears off */
          if (edge > TUNE.stray.far) lag[i] += dt; else lag[i] = Math.max(0, lag[i] - dt * 2);
          if (lag[i] > TUNE.stray.time && live && S.t > 2) { lag[i] = 0; loose(i); continue; }
          if (edge > 2.2 && w.trail.length) {
            const t = w.trail, n = t.length - 1, l = w.lead * 3; let at = n, bd = 1e9; for (let j = n; j >= 0; j--) { const e = t[j], q = (e[0] - x) ** 2 + (e[1] - y) ** 2 + (e[2] - z) ** 2; if (q < bd) { bd = q; at = j; } }
            const lat = Math.sqrt(bd), s = (n - at) * .55, len = w.reach + .8 + w.drawn * .17, e = at < n ? t[Math.min(n, at + 2)] : [P[l], P[l + 1], P[l + 2]], b = at < n ? t[at] : [x, y, z]; let tx = e[0] - b[0], ty = e[1] - b[1], tz = e[2] - b[2]; const tl = Math.hypot(tx, ty, tz) || 1, extra = s - len, go0 = extra > 0 ? w.go + Math.min(5.5, extra * 1.4 + .6) : s < w.reach + .7 ? w.go * .85 : w.go * 1.02 + .25, g = go0 / tl;
            vx = tx * g; vy = ty * g; vz = tz * g; if (lat > 1.4) { const k = Math.min(6.5, (lat - 1.4) * 3 + .6) / lat; vx += (t[at][0] - x) * k; vy += (t[at][1] - y) * k; vz += (t[at][2] - z) * k; }
            P[a] += vx * dt; P[a + 1] += vy * dt; P[a + 2] += vz * dt; fix(i); const sp = Math.hypot(vx, vy, vz); phase[i] += dt * (4 + sp * 1.3);
            if (sp > .5) { D[a] += (vx / sp - D[a]) * ease; D[a + 1] += (vy / sp - D[a + 1]) * ease; D[a + 2] += (vz / sp - D[a + 2]) * ease; } continue;
          }
          /* in the pack: move with the leader and lean in towards the middle; shoving apart does the rest */
          const inner = w.rad * .45, pull = cq > inner ? Math.min(9, (cq - inner) * 3.2 + .45) : .45 * Math.min(1, cq / .6), keep = cq > w.rad * .8 ? 1 : .9;
          vx = w.mx * keep + cx / cq * pull; vy = w.my * keep + cy / cq * pull; vz = w.mz * keep + cz / cq * pull;
          P[a] += vx * dt; P[a + 1] += vy * dt; P[a + 2] += vz * dt; fix(i); const sp = Math.hypot(vx, vy, vz); phase[i] += dt * (4 + sp * 1.3);
          if (sp > .6) { D[a] += (vx / sp - D[a]) * ease; D[a + 1] += (vy / sp - D[a + 1]) * ease; D[a + 2] += (vz / sp - D[a + 2]) * ease; }
          else { const l = w.lead * 3, fx = P[l] - x, fy = P[l + 1] - y, fz = P[l + 2] - z, fq = Math.hypot(fx, fy, fz) || 1; D[a] += (fx / fq - D[a]) * ease * .3; D[a + 1] += (fy / fq - D[a + 1]) * ease * .3; D[a + 2] += (fz / fq - D[a + 2]) * ease * .3; }
          continue;
        }
        vx = w.ay * z - w.az * y; vy = w.az * x - w.ax * z; vz = w.ax * y - w.ay * x;
        const dx = w.c[0] - x, dy = w.c[1] - y, dz = w.c[2] - z, q = Math.hypot(dx, dy, dz) || 1, pull = q > w.rad * .75 ? Math.min(6, (q - w.rad * .75) * 3 + .4) : .4;
        vx += dx / q * pull; vy += dy / q * pull; vz += dz / q * pull;
        P[a] += vx * dt; P[a + 1] += vy * dt; P[a + 2] += vz * dt; fix(i);
        const sp = Math.hypot(vx, vy, vz); phase[i] += dt * (4 + sp * 1.3);
        if (sp > .5) { D[a] += (vx / sp - D[a]) * ease; D[a + 1] += (vy / sp - D[a + 1]) * ease; D[a + 2] += (vz / sp - D[a + 2]) * ease; }
      }
      /* who is touching whom: only creatures in a swarm need to look around */
      while (usedN) head[used[--usedN]] = -1;
      for (let i = 0; i < MAX; i++) if (owner[i] >= 0 && !(S.fly && owner[i] === 1)) { const k = cellOf(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (head[k] < 0) used[usedN++] = k; next[i] = head[k]; head[k] = i; }
      const gap = TUNE.gap, touch = TUNE.touch;
      for (let i = 0; i < MAX; i++) {
        if (owner[i] < 1 || (S.fly && owner[i] === 1)) continue; const a = i * 3, k = cellOf(P[a], P[a + 1], P[a + 2]);
        for (let cz = -G2; cz <= G2; cz += G2) for (let cy = -G; cy <= G; cy += G) for (let cx = -1; cx < 2; cx++) for (let j = head[k + cx + cy + cz]; j >= 0; j = next[j]) {
          if (j === i || owner[i] < 1 || (owner[j] > 0 && j < i)) continue;
          const b = j * 3, dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], q = dx * dx + dy * dy + dz * dz; if (q > touch * touch) continue;
          if (owner[i] !== owner[j] && live) meet(i, j); const oi = owner[i], oj = owner[j]; if (oi < 0 || oj < 0) continue;
          const apart = oi > 0 && oj > 0 && oi !== oj && (oi === 1 || oj === 1) ? TUNE.seam : gap;
          if (q < apart * apart && q > 1e-7) {
            const l = Math.sqrt(q), m = (apart - l) / l * .5, li = oi > 0 && swarms[oi].lead === i, lj = oj > 0 && swarms[oj].lead === j, mi = li ? 0 : lj ? 1.6 : .8, mj = lj ? 0 : li ? 1.6 : .8;
            P[a] -= dx * m * mi; P[a + 1] -= dy * m * mi; P[a + 2] -= dz * m * mi; P[b] += dx * m * mj; P[b + 1] += dy * m * mj; P[b + 2] += dz * m * mj;
          }
        }
      }
      for (let s = 1; s < SW; s++) {
        const w = swarms[s]; if (!w.alive || (s === 1 && S.fly)) continue; const l = w.lead * 3, body = w.reach + .24;
        for (let i = 0; i < MAX; i++) {
          if (owner[i] < 0 || i === w.lead) continue; const a = i * 3, dx = P[a] - P[l]; if (dx > 4 || dx < -4) continue; const dy = P[a + 1] - P[l + 1], dz = P[a + 2] - P[l + 2], q = dx * dx + dy * dy + dz * dz, ow = owner[i] > 0 ? swarms[owner[i]] : null, lead = ow && ow.alive && ow.lead === i, reach = body + (lead ? ow.reach : .25 + (s === 1 && !owner[i] ? TUNE.arms : 0));
          if (q > reach * reach) continue; if (owner[i] !== s && live) { meet(w.lead, i); if (!w.alive) break; }
          if (q < body * body && q > 1e-7 && !lead) { const d = Math.sqrt(q), m = (body - d) / d * .5; P[a] += dx * m; P[a + 1] += dy * m; P[a + 2] += dz * m; }
        }
      }
      turn = (turn + 1) % 4;
      for (let i = 0; i < MAX; i++) {
        const o = owner[i]; if (o < 1 || (o === 1 && S.fly)) continue; const w = swarms[o], lead = w.alive && w.lead === i; if (!lead) dodge(i, .28, false, w.alive ? w : null); fix(i);
        if (false && (i & 3) === turn && live) touchLand(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], lead ? .95 + w.reach * .95 : .95, f => paint(f, side(o)));
      }
      for (let n = S.waves.length - 1; n >= 0; n--) {
        const w = S.waves[n]; w.r += dt * (w.max ? 24 : 38); const q = Math.min(w.r, w.max || 999) ** 2;
        for (let f = 0; f < M.count; f++) if (land[f] !== w.to && (M.mid[f * 3] - w.x) ** 2 + (M.mid[f * 3 + 1] - w.y) ** 2 + (M.mid[f * 3 + 2] - w.z) ** 2 < q) paint(f, w.to);
        if (w.r > (w.max || R * 2.1)) S.waves.splice(n, 1);
      }
      if (CITY) comeOut(dt);
      if (live && S.humans + S.inside < TUNE.minHumans && S.total < TUNE.cap) {
        spawnAcc += dt * TUNE.spawnRate;
        while (spawnAcc > 1) { spawnAcc--; const u = free(); if (u < 0) break; const y = you.map(a => a / R); let d; if (CITY) { d = crowdSpot(); for (let k = 0; k < 6 && gapTo(d, y) < 16; k++) { clumpN = 0; d = crowdSpot(); } } else { const h = huts[(rnd() * huts.length) | 0]; d = rnd() < .5 && !h.gone ? near(h.d, 2.4) : randDir(); if (gapTo(d, y) < 16) d = randDir(); } place(u, d, 0); if (qPick) queued(u); else { dodge(u, .28); fix(u); } }
      }
    };
    tally();
    return S;
  }
  root.PlanetSim = { create, buildMesh, R: 42, CHIEF, PLANETS, railPt, railH, rwPt, rwTan };
})(typeof window !== 'undefined' ? window : globalThis);
