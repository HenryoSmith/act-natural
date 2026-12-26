// the Locker: hats, coats, masks, ship skins and trails
/* price: bought with Space Cash. earn: yours after winning on that planet with all three stars, need times over. The Crown: that many wins in a row, or real money */
const CROWNRUN = 8;      // it sounds low, but the other crews get better with every win: about 180 games for a very good player, 300 to 450 for most
const TIER = ['Default', 'Common', 'Rare', 'Legendary'], TIERC = ['#8f86c8', '#3fc8ff', '#b26bff', '#ffc81f'];
const HATS = { none: { name: 'No hat', price: 0, tier: 0 }, party: { name: 'Party hat', price: 5000, tier: 1 }, cone: { name: 'Traffic cone', price: 5000, tier: 1 }, cowboy: { name: 'Cowboy hat', price: 5000, tier: 1 }, chef: { name: "Chef's hat", price: 12000, tier: 2 }, pilot: { name: 'Pilot cap', price: 12000, tier: 2 }, tophat: { name: 'Top hat', price: 12000, tier: 2 }, viking: { name: 'Viking helmet', price: 12000, tier: 2 }, crown: { name: 'Crown', sku: 'hat_crown', tier: 3 },
  hardhat: { name: 'Council hard hat', earn: 1, need: 5, tier: 3 }, swat: { name: 'SWAT helmet', earn: 2, need: 10, tier: 3 }, ringmaster: { name: 'Ringmaster', earn: 3, need: 8, tier: 3 }, kingcrown: { name: "King's crown", earn: 5, need: 8, tier: 3 }, beret: { name: "Director's beret", earn: 8, need: 8, tier: 3 } };
const COATS = { classic: { name: 'Classic', c: ['#d9b484', '#c49b68', '#a67c48'], price: 0, tier: 0 }, noir: { name: 'Noir', c: ['#45454f', '#33333d', '#22222a'], price: 5000, tier: 1 }, grey: { name: 'Detective', c: ['#a3a9b1', '#878d96', '#6a6f78'], price: 5000, tier: 1 }, army: { name: 'Army', c: ['#84934f', '#6c7a40', '#565f33'], price: 5000, tier: 1 }, royal: { name: 'Royal', c: ['#8b4fd6', '#7239b8', '#56289a'], price: 12000, tier: 2 }, bubble: { name: 'Bubblegum', c: ['#ff8fc0', '#f06aa6', '#d4508a'], price: 12000, tier: 2 }, hivis: { name: 'Hi-vis', c: ['#ffd21f', '#f2b705', '#d49a00'], price: 12000, tier: 2 }, gold: { name: 'Solid gold', c: ['#f6cf55', '#ddb032', '#b98d1c'], price: 35000, tier: 3 },
  uniform: { name: 'Pilot uniform', c: ['#24365f', '#ffc81f', '#17264a'], earn: 6, need: 10, tier: 3 }, hazmat: { name: 'Hazmat suit', c: ['#ffe01f', '#2b2b30', '#d9b400'], earn: 7, need: 10, tier: 3 } };
const MASKS = { classic: { name: 'Classic', price: 0, tier: 0 }, tash: { name: 'Disguise specs', price: 5000, tier: 1 }, shades: { name: 'Cool shades', price: 5000, tier: 1 }, bandit: { name: 'Bandit', price: 5000, tier: 1 }, clown: { name: 'Clown', price: 12000, tier: 2 }, golden: { name: 'Golden face', price: 35000, tier: 3 }, visor: { name: 'Neon visor', earn: 4, need: 8, tier: 3 }, gas: { name: 'Gas mask', earn: 7, need: 8, tier: 3 } };
const SHIPS = { classic: { name: 'Classic', price: 0, tier: 0 }, stealth: { name: 'Stealth', price: 15000, tier: 1 }, neon: { name: 'Neon racer', price: 25000, tier: 2 }, donut: { name: 'Donut', price: 25000, tier: 2 }, golden: { name: 'Gold saucer', price: 40000, tier: 3 } };
const TRAILS = { none: { name: 'No trail', price: 0, tier: 0 }, slime: { name: 'Slime', price: 6000, tier: 1 }, bubbles: { name: 'Bubbles', price: 6000, tier: 1 }, stars: { name: 'Sparkles', price: 15000, tier: 2 }, hearts: { name: 'Hearts', price: 15000, tier: 2 }, flames: { name: 'Flames', price: 15000, tier: 2 }, rainbow: { name: 'Rainbow', price: 35000, tier: 3 } };
const SHOP = { hat: HATS, coat: COATS, mask: MASKS, ship: SHIPS, trail: TRAILS }, BASE = { hat: 'none', coat: 'classic', mask: 'classic', ship: 'classic', trail: 'none' };
const HATPARTS = {
  none: () => [],
  party: () => [on(new T.ConeGeometry(.21, .58, 18), '#ff3d9a', M4(.02, .8, 0)), on(new T.TorusGeometry(.19, .035, 6, 18), '#ffd23f', M4(.02, .55, 0, 1, 1, 1, 1.5708)), on(ball(8, 6), '#ffd23f', M4(.02, 1.1, 0, .075)), ...[0, 1, 2, 3].map(k => on(ball(5, 4), ['#3fc8ff', '#ffffff', '#3ddc6a', '#ffd23f'][k], M4(.02 + Math.sin(k * 1.7) * (.15 - k * .025), .64 + k * .1, .02 + Math.cos(k * 1.7) * (.15 - k * .025), .032)))],
  cone: () => [on(box(.5, .05, .5), '#1d1d22', M4(.02, .53, 0)), on(new T.ConeGeometry(.19, .66, 18), '#ff7a1a', M4(.02, .87, 0)), on(cyl(.125, .14, .1, 18), '#ffffff', M4(.02, .82, 0)), on(cyl(.07, .085, .07, 18), '#ffffff', M4(.02, 1.0, 0))],
  cowboy: () => [on(cyl(.5, .5, .035, 28), '#8b5a2b', M4(.02, .56, 0, 1, 1, .92)), on(cyl(.23, .27, .28, 18), '#8b5a2b', M4(.02, .71, 0)), on(cyl(.272, .272, .055, 18), '#3a2418', M4(.02, .61, 0)), on(ball(10, 6), '#7a4a22', M4(.02, .85, 0, .22, .05, .2))],
  chef: () => [on(cyl(.29, .28, .18, 20), '#ffffff', M4(.02, .6, 0)), on(ball(12, 8), '#ffffff', M4(.02, .8, 0, .36, .22, .36)), ...[0, 1, 2, 3].map(k => on(ball(8, 6), '#f4f6fb', M4(.02 + Math.cos(k * 1.57) * .2, .84, Math.sin(k * 1.57) * .2, .16)))],
  pilot: () => [on(cyl(.31, .29, .17, 20), '#1d2a4a', M4(.02, .6, 0)), on(cyl(.35, .32, .06, 20), '#ffffff', M4(.02, .71, 0)), on(cyl(.295, .295, .04, 20), '#ffc81f', M4(.02, .56, 0)), on(box(.34, .03, .22), '#111318', M4(.02, .53, .27, 1, 1, 1, .3)), on(ball(8, 6), '#ffc81f', M4(.02, .64, .3, .05, .05, .02)), on(box(.16, .025, .02), '#ffc81f', M4(.02, .64, .31))],
  tophat: () => [on(cyl(.42, .42, .035, 26), '#1a1a1e', M4(.02, .55, 0)), on(cyl(.25, .25, .58, 20), '#1a1a1e', M4(.02, .85, 0)), on(cyl(.255, .255, .09, 20), '#d62839', M4(.02, .63, 0)), on(cyl(.26, .26, .02, 20), '#2a2a30', M4(.02, 1.14, 0))],
  viking: () => [on(new T.SphereGeometry(1, 16, 8, 0, 6.2832, 0, 1.6), '#9aa2b2', M4(.02, .48, 0, .34, .3, .32)), on(cyl(.345, .345, .07, 20), '#7a5a3a', M4(.02, .5, 0)), on(box(.06, .3, .06), '#7a5a3a', M4(.02, .64, .29, 1, 1, 1, .35)), ...[-1, 1].map(s => on(new T.ConeGeometry(.075, .36, 12), '#f1e4c4', M4(.02 + s * .38, .7, 0, 1, 1, 1, 0, -s * .75))), ...[-1, 1].map(s => on(cyl(.08, .08, .06, 12), '#c9a36a', M4(.02 + s * .3, .58, 0, 1, 1, 1, 0, -s * 1.3)))],
  crown: () => [on(cyl(.28, .26, .16, 22), '#ffc81f', M4(.02, .6, 0)), on(ball(10, 8), '#c0182c', M4(.02, .66, 0, .25, .13, .25)), ...Array.from({ length: 6 }, (_, k) => { const a = k / 6 * 6.2832; return on(new T.ConeGeometry(.055, .16, 6), '#ffc81f', M4(.02 + Math.sin(a) * .25, .74, Math.cos(a) * .25)); }), ...Array.from({ length: 6 }, (_, k) => { const a = k / 6 * 6.2832; return on(ball(6, 5), '#ffe58a', M4(.02 + Math.sin(a) * .25, .83, Math.cos(a) * .25, .03)); }), on(ball(8, 6), '#3fc8ff', M4(.02, .6, .27, .05, .05, .02)), ...[-1, 1].map(s => on(ball(6, 5), '#e5383b', M4(.02 + s * .19, .6, .19, .035, .035, .02)))],
  /* earned, not bought */
  hardhat: () => [on(ball(12, 8), '#ffd100', M4(.02, .6, 0, .33, .2, .32)), on(cyl(.39, .39, .03, 22), '#ffd100', M4(.02, .56, .03)), on(box(.08, .06, .6), '#ffb200', M4(.02, .77, 0))],
  swat: () => [on(new T.SphereGeometry(1, 16, 8, 0, 6.2832, 0, 1.7), '#2b3550', M4(.02, .5, 0, .39, .34, .37)), on(ball(12, 8), '#9fd8ff', M4(.02, .6, .29, .31, .1, .12, -.3)), ...[-1, 1].map(k => on(ball(8, 6), '#8f96a6', M4(.02 + k * .37, .53, .06, .07, .09, .09))), on(ball(8, 6), '#ffd23f', M4(.02, .76, .25, .065, .065, .03, -.7))],
  ringmaster: () => [on(cyl(.36, .36, .035, 26), '#1a1424', M4(.02, .55, 0)), on(cyl(.24, .22, .46, 20), '#1a1424', M4(.02, .79, 0)), on(cyl(.232, .228, .09, 20), '#e5383b', M4(.02, .64, 0)), on(ball(8, 6), '#ffd23f', M4(.02, .66, .24, .055, .055, .02)), on(ball(8, 6), '#ff5fa8', M4(.24, 1.08, 0, .09, .16, .05))],
  kingcrown: () => [on(cyl(.3, .29, .12, 22), '#ffc81f', M4(.02, .58, 0)), on(cyl(.31, .31, .05, 22), '#ffffff', M4(.02, .52, 0)), on(ball(12, 9), '#c0182c', M4(.02, .72, 0, .25, .2, .25)), ...[0, 1, 2, 3].map(k => on(new T.TorusGeometry(.26, .025, 5, 14, 3.1416), '#ffc81f', new T.Matrix4().makeRotationY(k * .785).setPosition(.02, .66, 0))), on(ball(8, 6), '#ffc81f', M4(.02, .96, 0, .065)), on(box(.04, .14, .04), '#ffc81f', M4(.02, 1.06, 0)), on(box(.11, .04, .04), '#ffc81f', M4(.02, 1.08, 0)), ...[0, 1, 2, 3, 4, 5].map(k => on(ball(6, 5), k % 2 ? '#3fc8ff' : '#3ddc6a', M4(.02 + Math.sin(k * 1.047) * .3, .59, Math.cos(k * 1.047) * .3, .045)))],
  beret: () => [on(ball(14, 9), '#d62839', M4(.07, .62, 0, .4, .14, .38, 0, -.22)), on(cyl(.27, .29, .07, 20), '#8f1d2a', M4(.02, .54, 0)), on(cyl(.018, .024, .1, 6), '#8f1d2a', M4(.1, .78, 0, 1, 1, 1, 0, -.25))]
};

/* masks are drawn once on a face one unit wide, then fitted to the big coat head and to every follower's mask */
const ring = (r, t, color, m, arc) => [new T.TorusGeometry(r, t, 5, 16, arc), color, 0, m];
const MASKPARTS = {
  classic: () => [],
  tash: () => [...[-1, 1].map(s => ring(.3, .055, '#141019', M4(s * .43, .28, .14))), [box(.3, .07, .05), '#141019', 0, M4(0, .34, .16)], [ball(10, 8), '#ff8f8f', 0, M4(0, -.06, .2, .19, .24, .2)], ...[-1, 1].flatMap(s => [[ball(10, 6), '#141019', 0, M4(s * .27, -.34, .22, .32, .13, .12, 0, s * -.3)], [box(.44, .12, .08), '#141019', 0, M4(s * .42, .7, .12, 1, 1, 1, 0, s * -.18)]])],
  shades: () => [...[-1, 1].flatMap(s => [[ball(12, 8), '#141019', 0, M4(s * .44, .27, .14, .38, .25, .13)], [ball(5, 4), '#ffffff', 0, M4(s * .44 - .13, .36, .27, .08, .05, .02)], [box(.1, .07, .6), '#141019', 0, M4(s * .84, .33, -.16)]]), [box(.3, .08, .06), '#141019', 0, M4(0, .36, .18)]],
  bandit: () => [...[-1, 1].map(s => [ball(12, 8), '#d62839', 0, M4(s * .42, -.48, -.02, .55, .42, .3)]), [ball(12, 8), '#d62839', 0, M4(0, -.55, .08, .62, .48, .3)], [new T.ConeGeometry(.5, .6, 4), '#b01e2e', 0, M4(0, -1.05, .1, 1, 1, .35, 3.1416)], ...[[-.35, -.4], [.3, -.6], [0, -.28], [.5, -.35], [-.15, -.78]].map(([x, y]) => [ball(5, 4), '#ffffff', 0, M4(x, y, .38, .06, .06, .03)])],
  clown: () => [[ball(12, 9), '#ff2d2d', 0, M4(0, -.04, .28, .25)], ring(.42, .09, '#ff2d55', M4(0, -.42, .14, 1, -1, 1), 3.1416), ...[-1, 1].flatMap(s => [[ball(8, 6), '#2f9bff', 0, M4(s * .44, .62, .12, .1, .2, .05)], [ball(10, 8), '#ff4fa0', 0, M4(s * .98, .55, -.2, .36)], [ball(10, 8), '#ffd21f', 0, M4(s * .82, .98, -.25, .34)], [ball(10, 8), '#3ddc6a', 0, M4(s * .38, 1.2, -.2, .34)]])],
  golden: () => [[ball(16, 12), '#ffc81f', 0, M4(0, -.05, -.12, 1.08, 1.22, .42)], ...[-1, 1].flatMap(s => [[ball(8, 6), '#241a08', 0, M4(s * .42, .26, .29, .24, .13, .05)], [box(.46, .09, .06), '#fff0a8', 0, M4(s * .42, .53, .27, 1, 1, 1, 0, s * -.1)]]), [new T.ConeGeometry(.13, .42, 5), '#ffe27a', 0, M4(0, .0, .33)], ring(.32, .06, '#8a6200', M4(0, -.4, .25, 1, -.6, 1), 3.1416)],
  visor: () => [[box(1.85, .42, .16), '#171233', 0, M4(0, .28, .14)], [box(1.6, .14, .06), '#3ff5ff', 3, M4(0, .32, .23)], [box(1.6, .05, .06), '#ff3df0', 3, M4(0, .17, .23)], ...[-1, 1].map(s => [box(.16, .3, .5), '#ff3df0', 3, M4(s * .97, .28, -.1)])],
  gas: () => [...[-1, 1].flatMap(s => [[ball(10, 8), '#20242c', 0, M4(s * .43, .28, .1, .36, .36, .16)], [ball(10, 8), '#9ff0c0', 3, M4(s * .43, .28, .22, .24, .24, .08)], [cyl(.24, .24, .26, 10), '#6b7688', 0, M4(s * .55, -.62, .24, 1, 1, 1, 1.2, s * .7)]]), [ball(12, 8), '#3a3f4c', 0, M4(0, -.4, .1, .58, .55, .42)], [cyl(.26, .3, .28, 12), '#20242c', 0, M4(0, -.38, .52, 1, 1, 1, 1.5708)], [cyl(.18, .18, .06, 10), '#8f96a6', 0, M4(0, -.38, .68, 1, 1, 1, 1.5708)]]
};
/* the same parts, moved to sit at (x, y, z) and scaled by k */
const fitTo = (parts, x, y, z, k) => { const F = new T.Matrix4().makeScale(k, k, k).setPosition(x, y, z); return parts.map(([g, c, tint, m, ...rest]) => [g, c, tint, new T.Matrix4().multiplyMatrices(F, m), ...rest]); };
const coatMask = id => fitTo(MASKPARTS[id](), 0, 0, .3, .33).map(([g, c, tint, m]) => [g, c, tint, new T.Matrix4().multiplyMatrices(tilt, m)]);
/* followers wear a little copy of your mask and hat */
const miniHat = id => { if (id === 'none') return []; const back = tilt.clone().invert(), F = new T.Matrix4().makeScale(.6, .6, .6).setPosition(0, .54, 0); return HATPARTS[id]().map(([g, c, tint, m]) => [g, c, tint, new T.Matrix4().multiplyMatrices(F, new T.Matrix4().multiplyMatrices(back, m))]); };
/* the far-away model uses rounder-off shapes so a big crowd stays quick */
const miniLook = (parts, look, low) => { lowPoly = !!low; const g = glue([...parts, ...fitTo(MASKPARTS[look.mask](), .015, .61, .34, .215), ...miniHat(look.hat)]); lowPoly = false; return g; };
/* ship skins. The band keeps tint 1, so it still shows your colour */
const shipDome = (c, t = 0) => [[ball(16, 10), c, t, M4(0, 1.3, 0, .78, .72, .78)], [ball(8, 5), '#ffffff', 0, M4(-.3, 1.75, .42, .13, .17, .08)]];
const shipLegs = c => [0, 2.094, 4.189].map(a => [cyl(.07, .1, .6, 6), c, 0, M4(Math.cos(a) * 1.0, .28, Math.sin(a) * 1.0)]);
const shipHull = c => [lathe([[.001, .42], [.7, .45], [1.5, .78], [1.72, .95], [1.5, 1.1], [.8, 1.3], [.001, 1.34]], 28), c, 0];
const shipLights = (c, t = 0, n = 8, r = 1.27, size = .12) => Array.from({ length: n }, (_, i) => [ball(7, 5), c, t, M4(Math.cos(i * 6.2832 / n) * r, 1.2, Math.sin(i * 6.2832 / n) * r, size)]);
const SHIPPARTS = {
  classic: () => [shipHull('#dfe4f5'), [cyl(1.73, 1.73, .14, 28), '#ffffff', 1, M4(0, .95, 0)], ...shipDome('#a8ecff'), ...shipLights('#ffe27a'), ...shipLegs('#8f96b8')],
  stealth: () => [shipHull('#2a2d3a'), [cyl(1.74, 1.74, .08, 28), '#ffffff', 1, M4(0, .95, 0)], ...shipDome('#4a1f2a'), ...shipLights('#ff3b3b', 3, 6, 1.3, .1), ...[0, 1, 2].map(k => [new T.ConeGeometry(.3, 1.1, 3), '#1b1d27', 0, M4(Math.cos(k * 2.094 + 1.047) * 1.85, .98, Math.sin(k * 2.094 + 1.047) * 1.85, 1, 1, .25, -1.5708 * Math.sin(k * 2.094 + 1.047), 1.5708 * Math.cos(k * 2.094 + 1.047))]), ...shipLegs('#41465a')],
  neon: () => [shipHull('#3a1f6e'), [cyl(1.75, 1.75, .1, 28), '#ffffff', 1, M4(0, .95, 0)], [new T.TorusGeometry(1.52, .07, 6, 36), '#3ff5ff', 3, M4(0, .76, 0, 1, 1, 1, 1.5708)], [new T.TorusGeometry(1.45, .07, 6, 36), '#ff3df0', 3, M4(0, 1.13, 0, 1, 1, 1, 1.5708)], ...shipDome('#ff7af5', 3), ...shipLights('#3ff5ff', 3, 12, 1.0, .08), ...[-1, 1].map(s => [box(.12, .7, .7), '#ff3df0', 3, M4(s * .9, 1.55, -1.0, 1, 1, 1, -.5)]), ...shipLegs('#8f6bff')],
  donut: () => [[new T.TorusGeometry(1.15, .55, 12, 30), '#e0a15a', 0, M4(0, .88, 0, 1, 1, .85, 1.5708)], [new T.TorusGeometry(1.15, .555, 12, 30), '#ff6fb5', 0, M4(0, 1.02, 0, 1, 1, .8, 1.5708)], [cyl(1.72, 1.72, .09, 28), '#ffffff', 1, M4(0, .84, 0)], ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.399, r = .9 + (i % 3) * .24; return [box(.24, .07, .08), ['#ffd21f', '#3ff5ff', '#ffffff', '#3ddc6a', '#8b4fd6'][i % 5], 0, new T.Matrix4().makeRotationY(i * 1.7).setPosition(Math.cos(a) * r, 1.47 - Math.abs(r - 1.14) * .22, Math.sin(a) * r)]; }), ...shipDome('#a8ecff'), ...shipLegs('#b98b5a')],
  golden: () => [shipHull('#ffc81f'), [cyl(1.74, 1.74, .12, 28), '#ffffff', 1, M4(0, .95, 0)], [new T.TorusGeometry(1.5, .08, 6, 36), '#fff0a8', 3, M4(0, 1.12, 0, 1, 1, 1, 1.5708)], ...shipDome('#fff3c4'), ...shipLights('#ffffff', 3, 10, 1.3, .1), [cyl(.3, .26, .18, 12), '#ffc81f', 0, M4(0, 2.05, 0)], ...Array.from({ length: 6 }, (_, k) => [new T.ConeGeometry(.08, .22, 6), '#ffc81f', 0, M4(Math.sin(k * 1.047) * .26, 2.22, Math.cos(k * 1.047) * .26)]), ...shipLegs('#b98d1c')]
};
/* trails: little shapes dropped behind you as you run */
const TRAILFX = {
  slime: { parts: () => ([[ball(10, 5), '#ffffff', 1, M4(0, .04, 0, .26, .07, .26)], [ball(6, 4), '#ffffff', 1, M4(.24, .04, .14, .1, .05, .1)]]), col: ['#3ddc6a', '#7dff6a', '#22c04e'], rise: 0, life: 1.3 },
  bubbles: { parts: () => ([[ball(10, 8), '#ffffff', 1, M4(0, .3, 0, .17)], [ball(6, 4), '#ffffff', 0, M4(-.06, .37, .12, .045)]]), col: ['#9fe8ff', '#c9b8ff', '#aef5e0'], rise: 1.1, life: 1.1 },
  stars: { parts: () => ([[ball(4, 2), '#ffffff', 2, M4(0, .3, 0, .09, .26, .09)], [ball(4, 2), '#ffffff', 2, M4(0, .3, 0, .26, .09, .09)]]), col: ['#ffd23f', '#fff0a8', '#ffffff'], rise: .5, life: .9 },
  hearts: { parts: () => ([...[-1, 1].map(s => [ball(8, 6), '#ffffff', 1, M4(s * .09, .4, 0, .13, .12, .08)]), [new T.ConeGeometry(.2, .28, 10), '#ffffff', 1, M4(0, .25, 0, 1.05, 1, .4, 3.1416)]]), col: ['#ff4f87', '#ff8fc0', '#ff2d55'], rise: 1, life: 1.1 },
  flames: { parts: () => ([[new T.ConeGeometry(.19, .55, 8), '#ffffff', 2, M4(0, .3, 0)], [ball(8, 6), '#ffffff', 2, M4(0, .1, 0, .19, .14, .19)]]), col: ['#ff6a1f', '#ffb21f', '#ff3b1f'], rise: .8, life: .6 },
  rainbow: { parts: () => ([[box(.62, .06, .42), '#ffffff', 2, M4(0, .09, 0)]]), col: ['#ff4f4f', '#ff9a1f', '#ffe01f', '#3ddc6a', '#3fa0ff', '#8b4fd6'], rise: 0, life: 1.2 }
};
/* ---------- keeping count ---------- */
const countOf = k => +store.get(k) || 0, paidFor = id => jget('an-bought', []).includes(id);
/* three-star wins on each planet. A star count from before this rule existed is worth one of them */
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
const makeCoat = look => glue([...coatParts(COATS[look.coat].c), ...coatMask(look.mask), ...HATPARTS[look.hat]()]);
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

/* ---------- the Locker screen ---------- */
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
  for (let i = 0; i < 6; i++) { const k = 1.5 - i * .17, to = new T.Matrix4().makeScale(k, k, k).setPosition(-.9 + i * .36, i * (fx.rise ? .13 : .03), .5 - i * .18); for (const [g, , , m] of fx.parts()) parts.push([g, fx.col[i % fx.col.length], 0, new T.Matrix4().multiplyMatrices(to, m)]); }
  return glue(parts);
}
const itemShape = (tab, id) => tab === 'hat' ? glue(HATPARTS[id]()) : tab === 'coat' ? glue(coatParts(COATS[id].c)) : tab === 'mask' ? glue([...coatParts(COATS.classic.c), ...coatMask(id)]) : tab === 'ship' ? glue(SHIPPARTS[id]()) : trailShape(id);
/* camera distance for each kind of thumbnail */
const THUMB = { hat: [4.3, .2], coat: [3.7, -.05], mask: [2.1, .9], ship: [3.3, .4], trail: [3, .5] };
function makeThumbs(tab) {
  const p = preview(), { r, cm, mesh } = p, cv = r.domElement, keep = mesh.geometry; r.setPixelRatio(1); r.setSize(160, 160, false); cm.aspect = 1; cm.updateProjectionMatrix(); mesh.rotation.set(0, -.35, 0); mesh.position.set(0, 0, 0);
  for (const id in SHOP[tab]) { if (thumbs[tab + ':' + id] || id === 'none') continue; const g = itemShape(tab, id); mesh.geometry = g; aim3(cm, g, ...THUMB[tab]); if (tab === 'mask') { cm.position.set(.9, 2.5, 3.6); cm.lookAt(.05, 2.05, 0); } pvRender(); thumbs[tab + ':' + id] = cv.toDataURL(); g.dispose(); }
  mesh.geometry = keep;
}
function lkSize() { const p = preview(), st = $('lkstage'), w = st.clientWidth, h = st.clientHeight; p.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); p.r.setSize(w, h, false); p.cm.aspect = w / h; p.cm.updateProjectionMatrix(); }
function lkShowLook() {
  const p = preview(), old = p.mesh.geometry;
  p.mesh.geometry = lkTab === 'ship' ? glue(SHIPPARTS[lkSel.ship]()) : lkTab === 'trail' ? trailShape(lkSel.trail) : makeCoat(lkSel); old.dispose();
  if (lkTab === 'ship') { p.cm.position.set(1.2, 4.2, 9); p.cm.lookAt(0, 1, 0); }
  else if (lkTab === 'trail') { p.cm.position.set(.4, 2, 5.2); p.cm.lookAt(0, .5, 0); }
  else if (lkTab === 'mask') { p.cm.position.set(1, 2.7, 5); p.cm.lookAt(0, 1.85, 0); }
  else { const g = glue(coatParts(COATS.classic.c)); aim3(p.cm, g, 4.6, .05); g.dispose(); p.cm.position.y += .25; p.cm.lookAt(0, 1.3, 0); }
}
function lkLoop(now) { if (!pv || $('locker').classList.contains('hide')) { if (pv) pv.raf = 0; return; } pv.raf = requestAnimationFrame(lkLoop); const t = now / 1000; pv.mesh.rotation.y = Math.sin(t * .6) * (lkTab === 'trail' ? .25 : .55); pv.mesh.position.y = lkTab === 'ship' ? Math.sin(t * 2) * .12 : Math.abs(Math.sin(t * 2.2)) * .04; pvRender(); }
function lkPaint() {
  const list = SHOP[lkTab], w = wear(), cur = lkSel[lkTab];
  for (const b of $('lktabs').children) { const on = b.dataset.t === lkTab; b.classList.toggle('on', on); b.classList.toggle('soft', !on); }
  $('lkgrid').innerHTML = Object.entries(list).map(([id, it]) => { const got = has(lkTab, id), worn = w[lkTab] === id, img = thumbs[lkTab + ':' + id]; return `<button class="lk${id === cur ? ' sel' : ''}${worn ? ' worn' : ''}${(it.earn || it.sku) && !got ? ' earn' : ''}" data-id="${id}" style="--tc:${TIERC[it.tier]}">${img ? `<img src="${img}" alt="">` : '<i class="nohat"></i>'}<b>${it.name}</b><span class="pr">${worn ? 'Wearing' : got ? 'Owned' : it.earn ? `★★★ ${Math.min(it.need, threes()[it.earn] || 0)}/${it.need}` : it.sku ? `${runNow()}/${CROWNRUN} in a row` : CASH_SVG + fmt(it.price)}</span></button>`; }).join('');
  for (const b of $('lkgrid').children) b.onclick = () => { lkSel[lkTab] = b.dataset.id; lkShowLook(); lkPaint(); note(330, 0, .08, 'sine', .1, 392); };
  const it = list[cur], got = has(lkTab, cur), worn = w[lkTab] === cur, btn = $('lkbuy');
  $('lkname').querySelector('b').textContent = it.name; const t = $('lkname').querySelector('small'); t.textContent = it.sku ? 'Ultimate' : it.earn ? 'Mastery' : TIER[it.tier]; t.style.background = TIERC[it.tier];
  const cost = it.sku && canShop() ? TILL.prices[it.sku] : ''; { const h = $('lkhow'), n = it.sku ? runNow() : threes()[it.earn] || 0, of = it.sku ? CROWNRUN : it.need; h.classList.toggle('hide', got || !(it.earn || it.sku)); if (!got && of) { h.querySelector('span').textContent = TILL.note && it.sku ? TILL.note : it.sku ? `Win ${CROWNRUN} games in a row${cost ? ', or buy it' : ''}. Your best run is ${countOf('an-runbest')}. Quitting a game ends the run` : `Win on ${PNAME(it.earn)} with all 3 stars, ${it.need} times`; h.querySelector('i').style.width = Math.min(100, n / of * 100) + '%'; h.querySelector('b').textContent = `${Math.min(n, of)} / ${of}`; } }
  btn.disabled = worn || (!got && (it.sku ? !cost || !!TILL.busy : it.earn || (prog.cash < it.price && !canShop()))); btn.innerHTML = worn ? 'Wearing' : got ? 'Wear' : it.earn ? 'Keep winning' : it.sku ? TILL.busy === it.sku ? 'One moment…' : cost ? `Buy for ${cost}` : 'Keep winning' : prog.cash >= it.price ? `Buy for ${CASH_SVG}${fmt(it.price)}` : `Need ${CASH_SVG}${fmt(it.price - prog.cash)} more`;
}
function lkShow(tab) { lkTab = tab; makeThumbs(tab); lkSize(); lkShowLook(); lkPaint(); $('lkgrid').scrollTop = 0; }
function lkBuy() {
  const it = SHOP[lkTab][lkSel[lkTab]], id = lkSel[lkTab];
  if (!has(lkTab, id)) { if (it.earn) return; if (it.sku) return buy(it.sku); if (prog.cash < it.price) return canShop() && cashOpen(); prog.cash = prog.cash - it.price; jset('an-own', [...own(), keyOf(lkTab, id)]); chime([784, 988, 1175, 1568], .07, .18); buzz([20, 30, 60]); const st = $('lkstage'); st.classList.remove('pop'); void st.offsetWidth; st.classList.add('pop'); }
  const w = wear(); w[lkTab] = id; jset('an-wear', w); applyLook(); lkPaint(); awardCheck(); paintCash(); paintGoalDot(); autoBackup();
  if (lkTab === 'hat' && store.get('an-name')) lbHat();
}
function lockerOpen() { const L = $('locker'); L.classList.remove('hide'); paintCash(); refresh(); lkSel = wear(); lkShow('hat'); if (!pv.raf) pv.raf = requestAnimationFrame(lkLoop); }
function lockerClose() { $('locker').classList.add('hide'); lkSel = null; }
