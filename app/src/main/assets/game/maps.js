/* The newer planets: the rules side only, no drawing code. Each one is a "kit": a list of what gets built where, which sim.js
   reads when it lays out the streets. What everything looks like is in js/map-*.js, under the same names. */
(function (root) {
  const P = root.PlanetSim.PLANETS, M = P[2].tune, COLOURS = ['#3f7bff', '#ff4f8b', '#ff8a1f', '#ffc81f', '#9b5cff', '#18c8e8'];
  /* six rival crews, matched to the ones on the other planets. shields: which of them carry one */
  const crews = (names, shields = [2, 4, 5]) => names.map((name, i) => ({ name, color: COLOURS[i], pick: [.29, .28, .26, .3, .32, .33][i], nerve: [1.3, 1.35, 1, 1.45, 1.2, .95][i], ...(shields.includes(i) && { swat: 1 }) }));
  const tune = (eat, more = {}) => ({ ...M, belt: 1.45, chief: { ...M.chief, swat: 0 }, eat, ...more });
  const DROP = { first: 14, gap: 17, crowd: 20, rush: 1.35, rushT: 7, life: 30, fall: 7 }, CART = { buggies: 7, trams: 2, speed: 6, load: 9 }, SPOT = { n: 3, r: 4.3, pull: 12, speed: 2.4 };
  const of = (rnd, list) => list[(rnd() * list.length) | 0];
  /* which of the six sides of the planet a spot is on */
  const side = d => { let b = 0, v = -2; [d[0], -d[0], d[1], -d[1], d[2], -d[2]].forEach((q, i) => { if (q > v) { v = q; b = i; } }); return b; };

  /* ---------- 9: Mega City ---------- */
  /* bigger than every other planet, with six districts: Downtown, Brickworks, Garden City, The Market, Gold Coast and Tomorrow Town */
  const DISTRICT = [
    { tall: ['glassT', 'crownT', 'towerA', 'towerB'], round: ['towerC'], low: ['flat', 'crownT'], h: [4.6, 8.4], mid: [3, 5.2], sets: ['gherkin', 'twins', 'halo'] },
    { tall: ['loft', 'loftB', 'loft', 'glassT'], round: ['loft'], low: ['brown', 'loft', 'loftB', 'brown'], h: [2.8, 4.4], mid: [2, 3], sets: ['works', 'stadium'] },
    { tall: ['treeT', 'terraceT', 'treeT'], round: ['treeT'], low: ['terraceT', 'flat', 'treeT'], h: [4, 6.6], mid: [2.4, 3.8], sets: ['skytrees', 'biodome'] },
    { tall: ['mediaT', 'towerB', 'mediaT', 'flat'], round: ['noodle', 'boba', 'gamer'], low: ['flat', 'noodle', 'boba', 'gamer', 'mediaT'], h: [3.4, 5.4], mid: [1.7, 2.6], sets: ['bigeye', 'mall'] },
    { tall: ['deco', 'decoB', 'deco'], round: ['decoB', 'deco'], low: ['deco', 'brown', 'decoB'], h: [4.4, 7.6], mid: [2.6, 4], sets: ['grand', 'museum'] },
    { tall: ['pod', 'hexT', 'crownT'], round: ['pod', 'hexT'], low: ['hexT', 'terraceT', 'pod'], h: [3.8, 6.8], mid: [2.2, 3.6], sets: ['ledglobe', 'needle', 'twist'] }
  ], SQUAT = { noodle: 1.75, boba: 1.75, gamer: 1.75, brown: 1.9 };
  const block = (z, rnd, tall, square) => { const D = DISTRICT[z], k = of(rnd, tall ? (square && rnd() < .5 ? D.round : D.tall) : square && rnd() < .3 ? D.round : D.low), [a, b] = tall ? D.h : D.mid; return [k, SQUAT[k] ? SQUAT[k] * (.92 + rnd() * .22) : k === 'mediaT' ? 2.8 + rnd() * 2 : a + rnd() * (b - a)]; };
  const small = (z, rnd) => rnd() < .28 ? ['kiosk', .95 + rnd() * .2] : [of(rnd, [['flat', 'crownT'], ['loft', 'loftB'], ['treeT', 'flat'], ['flat', 'noodle', 'boba'], ['deco', 'flat'], ['hexT', 'pod']][z]), 1.5 + rnd() * .9];
  P[9] = {
    name: 'Mega City', boss: 'the Mayor', city: 1, size: 54, max: 2600, racers: crews(['Ticket', 'Clamp', 'Permit', 'Meter', 'Bollard', 'Tow Truck']),
    grid: { n: 6, cut: .24, bend: .5, bendMain: .3, jitter: 1, diag: 10 },
    tune: tune({ hydrant: [50, 0], lampM: [50, 0], cart: [70, 0], kiosk: [90, 2], car: [100, 2], ledcube: [160, 0], island: [160, 0], bus: [180, 5], tree: [200, 0], pine: [200, 0] },
      { humans: 1860, minHumans: 1640, spawnRate: 39, drop: { ...DROP, first: 12, gap: 13 }, cart: { ...CART, buggies: 9, trams: 3 }, spot: SPOT, rush: { time: 60, speed: 1.15, every: .22, groups: 44, size: [16, 28], people: 400, cap: 2000, clear: [16, 9] } }),
    kit: {
      train: 1, spots: 1, carts: 1, drops: 1, lamp: 'lampM', launch: 'jumppad', cells: { cup: 1, train: 10, launch: 4, square: 6, set: 30, park: 10 }, square: [['ledcube', 1.35, 3], ['fountain', 1.4, 3]],
      cup: ['megaspire', 2.7, 2.7, 15, 2.6], looks: { car: ['taxi', 'car', 'van', 'taxi', 'car'], bus: ['dbus'], tree: ['tree', 'treeB'] }, slides: 12, slide: 'belt', dense: .9, tree: ['tree', 'tree', 'pine'], trees: 420, ponds: .8, signs: ['flat', 'mediaT', 'towerB'],
      sets: { gherkin: [1.7, 1.7, 7.8, 1], twins: [1.5, 2.8, 9.6], halo: [1.3, 2.4, 5], works: [2.2, 3, 3.5], stadium: [3.1, 3.1, 1.75, 1], skytrees: [2.9, 2.9, 4.7, 1], biodome: [3, 3, 2.3, 1], bigeye: [1.2, 3.2, 6.5], mall: [2.8, 3.1, 2], grand: [2.4, 3, 3.7], museum: [2.6, 2.9, 2.1], ledglobe: [2.1, 2.1, 4.6, 1], needle: [1.5, 1.5, 11, 1], twist: [1.6, 1.6, 8.6] },
      setAt: (d, names, n) => { const s = DISTRICT[side(d)].sets; return s[n % s.length]; }, noDoor: ['megaspire', 'needle', 'ledglobe', 'skytrees', 'biodome', 'bigeye', 'halo', 'gherkin', 'stadium', 'twist', 'twins', 'pod', 'hexT'],
      front: ({ deep, main, lane, square, rnd, d }) => deep < 1.5 ? small(side(d), rnd) : block(side(d), rnd, !lane && rnd() < (main ? .82 : .4), square),
      gap: rnd => rnd() < .12 ? 1.5 : .08, fill: ({ z, rnd, d }) => z < 1.5 ? small(side(d), rnd) : block(side(d), rnd, z > 2 && rnd() < .45, true),
      people: 'mega', ride: { small: 'taxi', big: 'tramM', smallC: ['#ffffff'], bigC: ['#ff5a4a', '#5fd8ff', '#ffb21f'], size: .82 }, shield: 'Stop signs', tramText: 'Tram stop! More commuters hopping off',
      dropLook: { crate: 'parcel', chute: 'drone', name: 'Parcel drone', near: 'Parcel drone landing nearby!', far: 'A parcel drone is on its way down', crowd: 'Commuters!', join: 'Commuters join you!', took: 'grabbed the parcel' }
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
