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
      train: 1, spots: 1, carts: 1, drops: 1, games: 1, lamp: 'lampM', launch: 'jumppad', cells: { cup: 1, train: 10, launch: 4, square: 6, set: 30, park: 10 }, square: [['ledcube', 1.35, 3], ['fountain', 1.4, 3]],
      cup: ['megaspire', 2.7, 2.7, 15, 2.6], looks: { car: ['taxi', 'car', 'van', 'taxi', 'car'], bus: ['dbus'], tree: ['tree', 'treeB'] }, slides: 12, slide: 'belt', dense: .9, tree: ['tree', 'tree', 'pine'], trees: 420, ponds: .8, signs: ['flat', 'mediaT', 'towerB'],
      sets: { gherkin: [1.7, 1.7, 7.8, 1], twins: [1.5, 2.8, 9.6], halo: [1.3, 2.4, 5], works: [2.2, 3, 3.5], stadium: [3.1, 3.1, 1.75, 1], skytrees: [2.9, 2.9, 4.7, 1], biodome: [3, 3, 2.3, 1], bigeye: [1.2, 3.2, 6.5], mall: [2.8, 3.1, 2], grand: [2.4, 3, 3.7], museum: [2.6, 2.9, 2.1], ledglobe: [2.1, 2.1, 4.6, 1], needle: [1.5, 1.5, 11, 1], twist: [1.6, 1.6, 8.6] },
      setAt: (d, names, n) => { const s = DISTRICT[side(d)].sets; return s[n % s.length]; }, noDoor: ['megaspire', 'needle', 'ledglobe', 'skytrees', 'biodome', 'bigeye', 'halo', 'gherkin', 'stadium', 'twist', 'twins', 'pod', 'hexT'],
      front: ({ deep, main, lane, square, rnd, d }) => deep < 1.5 ? small(side(d), rnd) : block(side(d), rnd, !lane && rnd() < (main ? .82 : .4), square),
      gap: rnd => rnd() < .12 ? 1.5 : .08, fill: ({ z, rnd, d }) => z < 1.5 ? small(side(d), rnd) : block(side(d), rnd, z > 2 && rnd() < .45, true),
      people: 'mega', ride: { small: 'taxi', big: 'tramM', smallC: ['#ffffff'], bigC: ['#ff5a4a', '#5fd8ff', '#ffb21f'], size: .82 }, shield: 'Stop signs', tramText: 'Tram stop! More commuters hopping off',
      dropLook: { smoke: 0, crate: 'parcel', chute: 'drone', name: 'Parcel drone', near: 'Parcel drone landing nearby!', far: 'A parcel drone is on its way down', crowd: 'Commuters!', join: 'Commuters join you!', took: 'grabbed the parcel' }
    }
  };

  /* ---------- 10: Las Vegas ---------- */
  const CASINOS = ['casA', 'casB', 'casC', 'casD'], hall = rnd => [of(rnd, CASINOS), 2.1 + rnd() * .7], tower = (rnd, square) => square && rnd() < .6 ? [rnd() < .5 ? 'hotelB' : 'hotelC', 4.4 + rnd() * 2.8] : ['hotelA', 4.2 + rnd() * 2.8];
  const motel = rnd => ['motel', 1.5 + rnd() * .25], spot = rnd => of(rnd, [['diner', 1.55], ['bar', 2.2], ['chapel', 2.2], ['bar', 2.4], ['diner', 1.65]]);
  P[10] = {
    name: 'Las Vegas', boss: 'the Pit Boss', city: 1, racers: crews(['Ace', 'Queenie', 'Jackpot', 'Dealer', 'Joker', 'Big Slick']), grid: { cut: .3, bend: 1, bendMain: .4, jitter: 1.6, diag: 4 },
    tune: tune({ hydrant: [50, 0], lampV: [50, 0], cart: [70, 0], cactus: [90, 0], car: [100, 2], palmV: [160, 0], island: [160, 0], bus: [180, 5], rockV: [200, 0], fountainV: [230, 0] }, { drop: DROP, cart: CART, spot: SPOT }),
    kit: {
      spots: 1, carts: 1, drops: 1, lamp: 'lampV', launch: 'rpad', cells: { cup: 1, launch: 4, square: 7, set: 26, park: 5 }, square: [['fountainV', 2, 3.6]], cup: ['welcomeV', 1.1, 2.9, 5.4],
      looks: { car: ['caddy', 'car', 'taxi', 'caddy'], bus: ['dbus'], suit_h: ['suit_h', 'suit_c', 'suit_d', 'suit_s'] }, low: ['motel', 'poolclub', 'chapel', 'casA', 'casB', 'casC', 'casD', 'theatre'], stars: 'suit_h', avenue: 'palmV', tree: ['palmV'], wild: ['cactus', 'cactus', 'palmV', 'rockV'], trees: 420, ponds: 1, dense: .75, scatter: [['tuft', 420, .5, .7]], court: ['palmV', 'lampV'],
      sets: { pyramidV: [3.6, 3.6, 4.9], slotsV: [1.6, 2.2, 5.2], diceV: [1.9, 1.9, 4.4], chipsV: [1.7, 1.7, 5.6, 1], cardsV: [1.3, 2.6, 4.6], rouletteV: [2.9, 2.9, 1.9, 1], castleV: [2.9, 3.1, 4.6], volcanoV: [3, 3, 3, 1], parisV: [1.8, 1.8, 8.8], stratV: [1.5, 1.5, 10.5, 1], circusV: [2.8, 2.8, 3, 1] },
      noDoor: ['welcomeV', 'parisV', 'volcanoV', 'stratV', 'chipsV', 'cardsV', 'diceV', 'hotelB', 'hotelC', 'pyramidV', 'rouletteV', 'circusV', 'poolclub'],
      front: ({ deep, main, lane, square, rnd }) => { const z = rnd(); if (deep < 1.5) return z < .75 ? ['shopV', 1.05 + rnd() * .2] : ['bar', 1.7]; if (main) return z < .5 ? hall(rnd) : z < .64 ? ['theatre', 2.6 + rnd() * .5] : z < .88 ? tower(rnd, square) : spot(rnd); if (lane) return z < .4 ? motel(rnd) : z < .75 ? spot(rnd) : ['shopV', 1.3]; return z < .24 ? motel(rnd) : z < .46 ? hall(rnd) : z < .7 ? tower(rnd, square) : z < .78 ? ['theatre', 2.4] : spot(rnd); },
      gap: rnd => rnd() < .3 ? 1.2 + rnd() * .6 : .25, fill: ({ z, rnd }) => { const q = rnd(); return z < 1.5 ? (q < .3 ? ['shopV', 1.1] : null) : z < 2.2 ? (q < .5 ? ['poolclub', 1] : spot(rnd)) : q < .4 ? tower(rnd, true) : q < .75 ? ['poolclub', 1.05] : motel(rnd); },
      people: 'vegas', ride: { small: 'limo', big: 'shuttle', smallC: ['#ffffff', '#3a2f5a', '#ff8fc0', '#ffd35a'], bigC: ['#d8203f', '#7a2fd8', '#1f9a8a'], size: .8 }, shield: 'Poker chip shields', tramText: 'Casino shuttle! Fresh high rollers hopping off',
      dropLook: { smoke: 0, crate: 'jackpot', chute: 'goldchute', name: 'Jackpot', near: 'A jackpot is landing nearby!', far: 'A jackpot is on its way down', crowd: 'Winners!', join: 'Winners join you!', took: 'hit the jackpot' }
    }
  };

  /* ---------- 11: World War 2 ---------- */
  /* a village (two sides), an army camp, an airfield, farmland and a training ground */
  const WAR = [
    { main: ['shopW', 'pubW', 'cotC', 'shopW'], side: ['cotA', 'cotB', 'cotC', 'cotA', 'pubW'], small: ['cotA', 'shelterW'], sets: ['churchW', 'trainW', 'windmillW'] },
    { main: ['shopW', 'cotC', 'pubW'], side: ['cotB', 'cotA', 'cotC', 'allotW', 'cotA'], small: ['cotB', 'shelterW'], sets: ['trainW', 'churchW', 'farmW'] },
    { main: ['nissen', 'factW', 'nissen'], side: ['nissen', 'tentW', 'nissen', 'tentW'], small: ['tentW', 'shelterW'], sets: ['campW', 'tankW', 'bunkerW', 'aagunW'] },
    { main: ['factW', 'nissen'], side: ['nissen', 'factW', 'nissen', 'tentW'], small: ['nissen', 'tentW'], sets: ['hangarW', 'fighterW', 'bomberW', 'radarW'] },
    { main: ['barnW', 'cotB', 'pubW'], side: ['barnW', 'cotB', 'allotW', 'cotA'], small: ['cotB', 'allotW'], sets: ['farmW', 'windmillW', 'aagunW', 'radarW'] },
    { main: ['nissen', 'factW'], side: ['tentW', 'nissen', 'tentW'], small: ['tentW', 'shelterW'], sets: ['trenchW', 'tankW', 'campW', 'bunkerW'] }
  ], LOW = { cotA: 1.6, cotB: 1.5, cotC: 1.65, pubW: 1.8, shopW: 1.8, nissen: 1.05, tentW: 1.05, barnW: 1.85, factW: 2, shelterW: .8, allotW: .9 };
  const put = (rnd, list) => { const k = of(rnd, list); return [k, LOW[k] * (.94 + rnd() * .18)]; };
  P[11] = {
    name: 'World War 2', boss: 'the General', city: 1, racers: crews(['Sarge', 'Crumpet', 'Custard', 'Mustard', 'Spud', 'Bangers']), grid: { cut: .42, bend: 3.6, bendMain: 2, jitter: 2.8 },
    tune: tune({ postbox: [40, 0], signW: [40, 0], churnW: [40, 0], lampW: [50, 0], phonebox: [60, 0], crateW: [70, 0], drumW: [70, 0], hogW: [90, 0], car: [90, 2], sandW: [100, 0], hedge: [120, 0], hayW: [110, 0], searchW: [120, 0], bus: [180, 5], island: [160, 0], tree: [200, 0], pine: [200, 0], barrage: [230, 0] }, { drop: { ...DROP, gap: 15 }, cart: CART, spot: SPOT, plane: { first: 9, gap: 24, load: 24, belt: 1.45 } }),
    kit: {
      spots: 1, carts: 1, drops: 1, planes: 1, strip: 40, stripAt: d => side(d) === 3, airside: [['windsock', 1, 3.6], ['windsock', 39, -3.6], ['truckP', 9, 3.9], ['drumW', 15, 3.7], ['crateW', 19, -3.7], ['jeepW', 29, -3.8], ['crateW', 34, 3.7]],
      lamp: 'lampW', cart: 'crateW', hydrant: 'postbox', launch: 'bigGun', plain: 1, cells: { cup: 1, launch: 4, square: 6, set: 25, park: 8 }, square: [['barrage', .95, 3]], cup: ['hqW', 2.4, 3.2, 3.6], court: ['tree', 'lampW'],
      looks: { car: ['carW', 'jeepW', 'carW'], bus: ['truckP'], shopW: ['shopW', 'shopX', 'shopY'], cotA: ['cotA', 'cotD', 'cotE', 'cotD'], tree: ['tree', 'treeB'] }, low: ['hqW', 'allotW', 'shelterW', 'nissen', 'tentW'], tree: ['tree', 'tree', 'pine'], wild: ['tree', 'tree', 'pine', 'hayW'], wildGap: .9, trees: 1500, treeGap: .8, track: 'ruts', arch: ({ d, rnd, main }) => side(d) < 2 && rnd() < (main ? .7 : .4) ? 'bunting' : null, fields: ['field', 44], fieldAt: d => side(d) !== 2, posts: [['barrage', 16, .95, 1, 1.4], ['searchW', 12, .6, 1, 1.2]], ponds: .7, dense: d => side(d) === 4 ? .04 : .24, scatter: [['tuft', 800, .35, .7], ['flower', 420, .35, .7]],
      kerbGap: 4.2, kerb: ({ d, rnd }) => { const z = side(d), q = rnd(); if (q > .62) return null; return z < 2 || z === 4 ? q < .3 ? ['hedge', .2, 1] : q < .37 ? ['phonebox', .32] : q < .43 ? ['signW', .12] : q < .5 ? ['churnW', .25] : ['hedge', .2, .9] : q < .2 ? ['sandW', .6, .9] : q < .32 ? ['drumW', .32] : q < .46 ? ['crateW', .36] : q < .54 ? ['hogW', .4] : ['signW', .12]; },
      sets: { churchW: [3.1, 1.8, 5], trainW: [1.5, 3.5, 2], windmillW: [1.8, 1.9, 5], farmW: [2.7, 3, 2.05], campW: [2.8, 2.9, 2.6], tankW: [2.4, 1.8, 1.9], bunkerW: [2.3, 2.8, 1.75], aagunW: [2.3, 2.3, 2.6, 1], hangarW: [2.7, 2.9, 2.4], fighterW: [2.5, 2.5, 1.6, 1], bomberW: [3, 3.3, 1.85], radarW: [1.5, 2.7, 7.6], trenchW: [2.6, 3, 1.26] },
      setAt: (d, names, n) => { const s = WAR[side(d)].sets; return s[n % s.length]; }, noDoor: ['tankW', 'aagunW', 'fighterW', 'bomberW', 'radarW', 'trenchW', 'trainW', 'campW', 'farmW', 'windmillW', 'allotW', 'churchW', 'hqW'],
      front: ({ deep, main, rnd, d }) => put(rnd, deep < 1.5 ? WAR[side(d)].small : WAR[side(d)][main ? 'main' : 'side']), gap: rnd => .5 + rnd() * 1.1, fill: ({ z, rnd, d }) => put(rnd, WAR[side(d)][z < 1.5 ? 'small' : 'side']),
      people: 'war', ride: { small: 'jeepW', big: 'truckW', smallC: ['#8a9a5c', '#a3a068', '#7a8a50'], bigC: ['#8a9a5c', '#a3a068', '#7a8a50'], size: .9 }, shield: 'Dustbin lids', tramText: 'Troop truck! New recruits jumping down', spotText: 'Caught in the searchlight! Everyone is running over to look',
      planeLook: { shape: 'dakota', text: 'A transport plane is landing! Be there when the doors open', out: 'Recruits!', name: 'Landing' }, dropLook: { name: 'Supply drop', near: 'Supply drop landing nearby!', far: 'A supply drop is on its way down', crowd: 'Recruits!', join: 'Recruits join you!', took: 'grabbed the supplies' }
    }
  };

  /* ---------- 12: Ice Town ---------- */
  /* a snowy town at Christmas. The cable cars are the sky train from the other maps, hanging from a wire */
  const SHOPS = ['toyI', 'cocoaI', 'bakeI'], HOMES = ['nordA', 'nordB', 'nordC'], ICY = { nordA: 1.95, nordB: 2.1, nordC: 1.9, cabinI: 1.6, lodgeI: 2.35, toyI: 1.9, cocoaI: 1.95, bakeI: 1.95, stallI: 1.25, iglooI: 1.3, spaI: 1.05 };
  const icy = (rnd, k) => [k, ICY[k] * (.94 + rnd() * .16)];
  P[12] = {
    name: 'Ice Town', boss: 'the Abominable One', city: 1, racers: crews(['Snowball', 'Icicle', 'Slush', 'Carrot', 'Blizzard', 'Mitten']), grid: { cut: .36, bend: 2.4, bendMain: 1.3, jitter: 2.3 },
    tune: tune({ giftsI: [40, 0], snowmanS: [40, 0], lampI: [50, 0], benchI: [60, 0], carI: [90, 2], pineI: [160, 0], island: [160, 0], icefount: [200, 0], ploughI: [180, 5] }, { drop: { ...DROP, gap: 15 }, cart: CART }),
    kit: {
      train: 1, carts: 1, drops: 1, lift: { car: 'gondolaI', cable: 'cableI', pylon: 'pylonI', hues: ['#ff5a4a', '#ffd23f', '#4fc3ff', '#58d08a', '#ff8fc0'], text: 'Step into a ski lift station to ride over the rooftops' },
      lamp: 'lampI', cart: 'giftsI', hydrant: 'snowmanS', launch: 'snowgun', car: 'carI', bus: 'ploughI', cells: { cup: 1, train: 6, launch: 4, square: 5, set: 25, park: 8 }, square: [['icefount', 1.35, 2.6]], cup: ['bigtreeI', 2.8, 2.8, 10, 2.6], court: ['pineL', 'lampI'],
      looks: { platform: ['liftstop'], island: ['islandI'] }, low: ['bigtreeI', 'spaI', 'iglooI', 'stallI'], tree: ['pineI', 'pineI', 'pineI', 'pineL'], wild: ['pineI', 'pineI', 'pineI', 'pineI', 'snowmanS'], wildGap: 1, trees: 1100, treeGap: .7, ponds: .9, plain: 1, dense: .5, slides: 16, slide: 'icelane',
      arch: ({ rnd, main }) => rnd() < (main ? .8 : .34) ? 'lightsI' : null, kerbGap: 4.4, kerb: ({ rnd }) => { const q = rnd(); return q < .2 ? ['benchI', .32] : q < .38 ? ['giftsI', .34] : q < .5 ? ['snowmanS', .3] : q < .78 ? ['pineL', .34, .55] : null; },
      sets: { icecastle: [3, 3, 5.8], churchI: [3, 2.4, 7], snowmanI: [1.8, 1.8, 5, 1], rinkI: [3, 3, 1.5, 1], geyserI: [2.4, 2.4, 5, 1], lighthouseI: [1.5, 1.5, 6.4, 1], longshipI: [1.6, 3.4, 3.6], santaI: [2.6, 3.2, 3.6], skijumpI: [3.1, 1.5, 6], icehotelI: [2.8, 3, 2.6] },
      noDoor: ['bigtreeI', 'snowmanI', 'rinkI', 'geyserI', 'longshipI', 'skijumpI', 'spaI', 'stallI', 'icecastle', 'lighthouseI'],
      front: ({ deep, main, lane, square, rnd }) => { const z = rnd(); return icy(rnd, deep < 1.5 ? (z < .5 ? 'stallI' : 'cabinI') : main ? (z < .56 ? of(rnd, SHOPS) : z < .74 ? 'lodgeI' : of(rnd, HOMES)) : square && z < .3 ? 'iglooI' : lane ? (z < .7 ? 'cabinI' : of(rnd, HOMES)) : z < .7 ? of(rnd, HOMES) : z < .86 ? 'cabinI' : 'lodgeI'); },
      gap: rnd => .3 + rnd() * .8, fill: ({ z, rnd }) => icy(rnd, z < 1.5 ? 'stallI' : rnd() < .3 ? 'spaI' : rnd() < .5 ? 'cabinI' : of(rnd, HOMES)),
      people: 'ice', ride: { small: 'skidooI', big: 'toytrainI', smallC: ['#ff5a4a', '#ffd23f', '#4fc3ff', '#58d08a'], bigC: ['#d8303f', '#2f8f55', '#3a6fd0'], size: .9 }, shield: 'Ice blocks', tramText: 'Toy train! More carol singers hopping off',
      dropLook: { crate: 'giftdrop', name: 'Present', near: 'A giant present is landing nearby!', far: 'A giant present is on its way down', crowd: 'Carol singers!', join: 'Carol singers join you!', took: 'unwrapped the present' }
    }
  };

  /* ---------- 13: Halloween Land ---------- */
  /* crooked houses, ghosts that nibble at small crowds (they work like the zombies in Apocalypse City) and cauldrons that blast you across town */
  const CROOKED = ['crookA', 'crookB', 'crookC'], EERIE = { crookA: 1.75, crookB: 1.95, crookC: 1.7, pumpHouse: 1.75, potionH: 1.75, sweetH: 1.7, batH: 1.7, cryptH: 1.35 };
  const eerie = (rnd, k) => [k, EERIE[k] * (.94 + rnd() * .18)];
  P[13] = {
    name: 'Halloween Land', boss: 'the Count', city: 1, racers: crews(['Fang', 'Coffin', 'Cobweb', 'Garlic', 'Midnight', 'Batwing']), grid: { cut: .38, bend: 3.2, bendMain: 1.7, jitter: 2.7 },
    tune: tune({ pumpS: [40, 0], tombA: [40, 0], lampH: [50, 0], fenceH: [60, 0], cartH: [80, 0], carH: [100, 2], island: [160, 0], treeH: [180, 0], treeG: [180, 0] }, { drop: { ...DROP, gap: 16 }, cart: CART, zed: { hordes: 7, size: 8, speed: 3.1, smell: 15, tough: 150, bite: .8, down: 7 } }),
    kit: {
      hordes: 1, carts: 1, drops: 1, ghost: 'ghosty', ghostHues: ['#ffffff', '#dff6ff', '#ece2ff', '#dcffe6'], ghostText: 'Ghosts nibble at small crowds. Grow big enough and you scare them flat!', ghostDown: 'Your crowd is big enough to scare the ghosts!',
      lamp: 'lampH', cart: 'cartH', hydrant: 'pumpS', launch: 'potpad', car: 'carH', bus: 'carH', cells: { cup: 1, launch: 5, square: 6, set: 25, park: 9 }, square: [['pumpT', 1, 2.4]], cup: ['pumpking', 2.7, 2.7, 4.6, 2.6], court: ['treeG', 'lampH'],
      looks: { island: ['islandH'], tombA: ['tombA', 'tombB', 'tombA'], pumpS: ['pumpS', 'pumpT', 'pumpS'], treeH: ['treeH', 'treeG', 'treeH'] }, low: ['pumpking', 'cryptH', 'pumpHouse'], tree: ['treeH', 'treeH', 'pine'], wild: ['treeH', 'treeG', 'pumpS', 'tombA', 'pine', 'tombA'], wildGap: .8, trees: 1000, treeGap: .7, ponds: .8, plain: 1, dense: .42, scatter: [['tuft', 420, .4, .7]],
      arch: ({ rnd, main }) => rnd() < (main ? .74 : .3) ? 'webline' : null, kerbGap: 4.2, kerb: ({ rnd }) => { const q = rnd(); return q < .3 ? ['pumpS', .32] : q < .52 ? ['fenceH', .5] : q < .64 ? ['tombA', .3, .8] : q < .74 ? ['cartH', .4] : null; },
      sets: { castleH: [2.8, 3.1, 7.4], manorH: [2.7, 2.9, 5.4], cauldronH: [2.2, 2.2, 3.4, 1], graveyard: [2.8, 3, 1.9], witchtower: [1.7, 1.7, 7.4, 1], skullH: [2.4, 2.4, 3.6, 1], spiderH: [2.7, 2.7, 2.9], mazeH: [3, 3, 1.3] },
      noDoor: ['pumpking', 'cauldronH', 'graveyard', 'skullH', 'mazeH', 'spiderH'],
      front: ({ deep, main, lane, square, rnd }) => { const z = rnd(); return eerie(rnd, deep < 1.5 ? (z < .5 ? 'cryptH' : 'crookC') : main ? (z < .2 ? 'potionH' : z < .4 ? 'sweetH' : z < .56 ? 'batH' : of(rnd, CROOKED)) : square && z < .34 ? 'pumpHouse' : lane ? (z < .3 ? 'cryptH' : of(rnd, CROOKED)) : of(rnd, CROOKED)); },
      gap: rnd => .4 + rnd() * .9, fill: ({ z, rnd }) => eerie(rnd, z < 1.5 ? 'cryptH' : rnd() < .35 ? 'pumpHouse' : of(rnd, CROOKED)),
      people: 'spook', ride: { small: 'coffinH', big: 'ghosttrain', smallC: ['#8a5a44', '#6a4a8a', '#4a6a5a', '#8a3f4a'], bigC: ['#7a2f8a', '#c9501f', '#2f6a5a'], size: .9 }, shield: 'Coffin lids', tramText: 'Ghost train! More trick or treaters hopping off',
      dropLook: { smoke: 0, crate: 'treatbag', chute: 'batchute', name: 'Bag of treats', near: 'A bat is dropping off treats nearby!', far: 'A bat is flying in with treats', crowd: 'Trick or treaters!', join: 'Trick or treaters join you!', took: 'grabbed the treats' }
    }
  };

  /* ---------- 14: Sweetopia ---------- */
  /* the ground changes flavour on each side of the planet: strawberry, mint, lemon, blueberry, peach and parma violet */
  const TREATS = ['donutS', 'iceS', 'sweetS'], GINGER = ['gingA', 'gingB', 'gingC'], SUGARY = { gingA: 1.75, gingB: 1.85, gingC: 1.7, donutS: 1.8, iceS: 1.9, sweetS: 1.8, cupH: 1.75, jellyH: 1.55, chocB: 3, cakeT: 2.7, macT: 2.7, popK: 1.45 };
  const sugary = (rnd, k) => [k, SUGARY[k] * (.93 + rnd() * .2)];
  P[14] = {
    name: 'Sweetopia', boss: 'the Sugar King', city: 1, racers: crews(['Crumble', 'Nutmeg', 'Toffee', 'Fudge', 'Truffle', 'Sprinkle']), grid: { cut: .34, bend: 2.8, bendMain: 1.5, jitter: 2.4 },
    tune: tune({ gumS: [40, 0], caneS: [40, 0], sweetW: [50, 0], lampC: [50, 0], icevanC: [90, 2], flossA: [160, 0], island: [160, 0], rollC: [180, 5], milkF: [200, 0] }, { drop: { ...DROP, gap: 14 }, cart: CART }),
    kit: {
      carts: 1, drops: 1, lamp: 'lampC', cart: 'sweetW', hydrant: 'gumS', launch: 'jellypad', car: 'icevanC', bus: 'rollC', cells: { cup: 1, launch: 5, square: 5, set: 26, park: 8 }, square: [['milkF', 1.2, 2.8]], cup: ['bigcake', 3, 3, 8.6, 2.8], court: ['flossA', 'lampC'],
      looks: { lampC: ['lampC', 'lampCb', 'lampCc'], flossA: ['flossA', 'flossB', 'flossA', 'flossC'], island: ['islandC'] }, low: ['bigcake', 'jellyH', 'macT', 'cupH', 'popK'], tree: ['flossA'], wild: ['flossA', 'flossA', 'flossA', 'gumS', 'sweetW'], wildGap: .9, trees: 900, treeGap: .75, ponds: .9, plain: 1, dense: .46, slides: 16, slide: 'fizz',
      arch: ({ rnd, main }) => rnd() < (main ? .34 : .14) ? 'rainbowS' : null, kerbGap: 3.6, kerb: ({ rnd }) => { const q = rnd(); return q < .36 ? ['caneS', .16] : q < .62 ? ['gumS', .32] : q < .74 ? ['sweetW', .4] : null; },
      sets: { candyC: [2.9, 3.1, 7.4], gumball: [1.9, 1.9, 5.8, 1], chocfall: [2.6, 2.6, 4.9, 1], jbear: [1.8, 2, 4.6, 1], lollywood: [2.9, 2.9, 5.8, 1], sweetfac: [2.7, 3.2, 5.2], carousC: [2.6, 2.6, 4, 1], sundae: [1.8, 1.8, 5.6, 1], allsort: [2.4, 2.4, 3.6, 1], rainbowB: [1.4, 3.4, 4] },
      noDoor: ['bigcake', 'gumball', 'chocfall', 'jbear', 'lollywood', 'carousC', 'sundae', 'allsort', 'rainbowB', 'popK'],
      front: ({ deep, main, lane, square, rnd }) => { const z = rnd(); return sugary(rnd, deep < 1.5 ? (z < .6 ? 'popK' : of(rnd, GINGER)) : main ? (z < .42 ? of(rnd, TREATS) : z < .6 ? 'chocB' : z < .78 ? 'cakeT' : of(rnd, GINGER)) : square && z < .5 ? of(rnd, ['cupH', 'jellyH', 'macT', 'cupH']) : lane ? of(rnd, GINGER) : z < .72 ? of(rnd, GINGER) : z < .86 ? 'cakeT' : of(rnd, TREATS)); },
      gap: rnd => .35 + rnd() * .8, fill: ({ z, rnd }) => sugary(rnd, z < 1.5 ? 'popK' : rnd() < .5 ? of(rnd, ['cupH', 'jellyH', 'macT']) : of(rnd, GINGER)),
      people: 'candy', ride: { small: 'biscooter', big: 'liqtrain', smallC: ['#e0a45c', '#ff9ccb', '#9fe8d0', '#ffe08a'], bigC: ['#ff8fc4', '#7fd0ff', '#ffe05a'], size: .9 }, shield: 'Giant biscuits', tramText: 'Liquorice train! More sweet tooths hopping off',
      dropLook: { smoke: 0, crate: 'bigsweet', chute: 'brolly', name: 'Giant sweet', near: 'A giant sweet is landing nearby!', far: 'A giant sweet is floating down', crowd: 'Sweet tooths!', join: 'Sweet tooths join you!', took: 'unwrapped the sweet' }
    }
  };

  /* ---------- 15: Jurassic Jungle ---------- */
  /* raptors work like the zombies in Apocalypse City. The biggest dinosaurs are landmarks, the smaller ones give rides */
  const BAZAAR = ['fruitJ', 'boneS', 'drumJ'], WILDS = { hutJ: 1.8, longJ: 1.65, caveJ: 1.5, eggJ: 1.75, stoneJ: 2.7, fruitJ: 1.75, boneS: 1.7, drumJ: 1.75 };
  const wildly = (rnd, k) => [k, WILDS[k] * (.92 + rnd() * .2)];
  P[15] = {
    name: 'Jurassic Jungle', boss: 'the Chief', city: 1, racers: crews(['Ogg', 'Tusk', 'Clubber', 'Mudpie', 'Grunt', 'Bonehead']), grid: { cut: .42, bend: 4, bendMain: 2.3, jitter: 3 },
    tune: tune({ eggsJ: [40, 0], skullS: [40, 0], torchJ: [50, 0], mushJ: [60, 0], fernJ: [80, 0], jeepJ: [90, 2], island: [160, 0], palmJ: [170, 0], cycadJ: [170, 0], truckJ: [180, 5], totemJ: [200, 0], kapokJ: [220, 0] }, { drop: { ...DROP, gap: 16 }, cart: CART, zed: { hordes: 7, size: 8, speed: 3.1, smell: 15, tough: 150, bite: .8, down: 7 } }),
    kit: {
      hordes: 1, carts: 1, drops: 1, ghost: 'raptorJ', ghostHues: ['#7ac850', '#f0a04a', '#58b8b0', '#e07a5a'], ghostText: 'Raptors snap at small crowds. Grow big enough and you knock them flat!', ghostDown: 'Your crowd is big enough to flatten raptors!',
      lamp: 'torchJ', cart: 'eggsJ', hydrant: 'skullS', launch: 'geyserP', car: 'jeepJ', bus: 'truckJ', cells: { cup: 1, launch: 5, square: 5, set: 28, park: 14 }, square: [['totemJ', 1.05, 3]], cup: ['volcanoJ', 3.3, 3.3, 7.2, 3], court: ['palmJ', 'torchJ'],
      looks: { island: ['islandJ'] }, low: ['volcanoJ', 'caveJ', 'eggJ', 'hutJ', 'longJ'], tree: ['palmJ', 'palmJ', 'cycadJ', 'fernJ'], wild: ['palmJ', 'palmJ', 'kapokJ', 'palmJ', 'cycadJ', 'fernJ', 'fernJ', 'mushJ'], wildGap: .75, trees: 3200, treeGap: .4, ponds: .8, plain: 1, dense: .14, slides: 16, slide: 'riverJ', scatter: [['tuft', 700, .3, .7], ['flower', 380, .35, .7]],
      arch: ({ rnd, main }) => { const q = rnd(); return main ? (q < .3 ? 'ribsA' : q < .62 ? 'vinesJ' : null) : q < .3 ? 'vinesJ' : null; }, kerbGap: 3.8, kerb: ({ rnd }) => { const q = rnd(); return q < .3 ? ['fernJ', .5, .8] : q < .46 ? ['mushJ', .36] : q < .6 ? ['eggsJ', .36] : q < .7 ? ['skullS', .32] : null; },
      sets: { brachioJ: [4.2, 2.1, 6.4], rexJ: [3.5, 1.8, 4.3], trikeJ: [2.8, 2.4, 2.7], stegoJ: [3.2, 1.6, 3.2], digJ: [2.6, 3, 3.6], fallsJ: [2.7, 2.7, 4.8], nestJ: [2.2, 2.2, 2.6, 1], templeJ: [3, 3, 5] },
      noDoor: ['volcanoJ', 'brachioJ', 'rexJ', 'trikeJ', 'stegoJ', 'digJ', 'fallsJ', 'nestJ'],
      front: ({ deep, main, lane, square, rnd }) => { const z = rnd(); return wildly(rnd, deep < 1.5 ? (z < .5 ? of(rnd, BAZAAR) : 'longJ') : main ? (z < .46 ? of(rnd, BAZAAR) : z < .64 ? 'stoneJ' : 'longJ') : square && z < .6 ? of(rnd, ['hutJ', 'eggJ', 'caveJ', 'hutJ']) : lane ? (z < .5 ? 'longJ' : 'caveJ') : z < .5 ? 'longJ' : z < .74 ? 'hutJ' : z < .88 ? 'caveJ' : 'stoneJ'); },
      gap: rnd => 1 + rnd() * 2.2, fill: ({ z, rnd }) => wildly(rnd, z < 1.5 ? 'caveJ' : of(rnd, ['hutJ', 'hutJ', 'eggJ', 'caveJ'])),
      people: 'dino', ride: { small: 'trikeR', big: 'longR', smallC: ['#e8985a', '#7ab0d8', '#a8c84a', '#c88ad0'], bigC: ['#6fb8a0', '#d8905a', '#8a90d8'], size: .95 }, shield: 'Stone slabs', tramText: 'Dino bus! More explorers hopping off',
      dropLook: { smoke: 0, crate: 'eggdropJ', chute: 'pteroJ', name: 'Dinosaur egg', near: 'A pterodactyl is dropping an egg nearby!', far: 'A pterodactyl is flying in with an egg', crowd: 'Explorers!', join: 'Explorers join you!', took: 'grabbed the egg' }
    }
  };

  /* ---------- 16: Festival Planet ---------- */
  const TRUCKS = ['tacoF', 'pizzaF', 'chipsF', 'icesF'], CAMP = ['domeF', 'bellF', 'ridgeF', 'domeF', 'bellF'], SITE = { domeF: 1.15, bellF: 1.75, ridgeF: 1.2, camperF: 1.65, tacoF: 1.65, pizzaF: 1.65, chipsF: 1.65, icesF: 1.65, merchF: 1.65, barF: 1.65, looF: 1.5, towerF: 3.5 };
  const pitch = (rnd, k) => [k, SITE[k] * (.92 + rnd() * .2)];
  P[16] = {
    name: 'Festival Planet', boss: 'the Headliner', city: 1, racers: crews(['Moshpit', 'Encore', 'Reverb', 'Feedback', 'Roadie', 'Soundcheck']), grid: { cut: .4, bend: 3.4, bendMain: 1.8, jitter: 2.7 },
    tune: tune({ binF: [40, 0], flagA: [40, 0], hayF: [50, 0], caseF: [50, 0], lampF: [60, 0], buggyF: [90, 2], island: [160, 0], treeF: [170, 0], vanF: [180, 5], danceF: [200, 0] }, { drop: { ...DROP, gap: 15 }, cart: CART, spot: SPOT }),
    kit: {
      spots: 1, carts: 1, drops: 1, lamp: 'lampF', cart: 'caseF', hydrant: 'binF', launch: 'bassbin', car: 'buggyF', bus: 'vanF', cells: { cup: 1, launch: 5, square: 6, set: 28, park: 8 }, square: [['danceF', 1.35, 2.6]], cup: ['mainstage', 2.8, 3.5, 7.4], court: ['treeF', 'lampF'],
      looks: { island: ['islandF'], flagA: ['flagA', 'flagB', 'flagC'], tree: ['tree', 'treeB'] }, low: ['mainstage', 'domeF', 'bellF', 'ridgeF', 'merchF', 'barF', 'looF', 'towerF', 'camperF', 'tacoF', 'pizzaF', 'chipsF', 'icesF'], tree: ['treeF', 'tree', 'treeF'], wild: ['treeF', 'tree', 'tree', 'hayF', 'flagA'], wildGap: .9, trees: 800, treeGap: .6, ponds: .7, plain: 1, dense: .7, slides: 14, slide: 'slipF', scatter: [['tuft', 460, .35, .7], ['flower', 340, .35, .7]],
      arch: ({ rnd, main }) => rnd() < (main ? .8 : .4) ? 'festoon' : null, kerbGap: 3.8, kerb: ({ rnd }) => { const q = rnd(); return q < .26 ? ['flagA', .14] : q < .42 ? ['hayF', .5] : q < .54 ? ['caseF', .34] : q < .64 ? ['binF', .28] : q < .76 ? ['treeF', .3, .8] : null; },
      sets: { raveF: [2.8, 2.9, 4.6, 1], discoF: [2, 2, 6.2, 1], guitarF: [1.5, 1.9, 7.2], flamingoF: [2.8, 2.6, 5.6, 1], campF: [2.4, 2.4, 2.6, 1], busstage: [1.7, 2.8, 4.8], octoF: [2.7, 2.7, 4.8, 1], wheel: [1.1, 2.6, 5.2], helter: [1.7, 1.7, 4.8, 1] },
      noDoor: ['mainstage', 'discoF', 'guitarF', 'flamingoF', 'campF', 'busstage', 'octoF', 'wheel', 'helter', 'towerF', 'looF'],
      front: ({ deep, main, lane, rnd }) => { const z = rnd(); return pitch(rnd, deep < 1.5 ? (z < .36 ? of(rnd, ['merchF', 'barF']) : z < .9 ? of(rnd, CAMP) : 'looF') : main ? (z < .46 ? of(rnd, TRUCKS) : z < .58 ? 'merchF' : z < .7 ? 'barF' : z < .86 ? 'towerF' : 'camperF') : lane ? (z < .8 ? of(rnd, CAMP) : 'camperF') : z < .54 ? of(rnd, CAMP) : z < .7 ? 'camperF' : z < .75 ? 'looF' : z < .82 ? 'towerF' : of(rnd, TRUCKS)); },
      gap: rnd => .3 + rnd() * .9, fill: ({ rnd }) => pitch(rnd, of(rnd, CAMP)),
      people: 'fest', ride: { small: 'buggyF', big: 'tourbus', smallC: ['#ff4f8b', '#ffb52e', '#3fc8f0', '#8ad84a'], bigC: ['#a86bff', '#ff7a3a', '#2fb8a0'], size: .9 }, shield: 'Big drums', tramText: 'Tour bus! More festival goers hopping off', spotText: 'The spotlight is on! Everyone is running over to dance',
      dropLook: { smoke: 0, crate: 'boomF', name: 'Boombox', near: 'A boombox is landing nearby!', far: 'A boombox is on its way down', crowd: 'Festival goers!', join: 'Festival goers join you!', took: 'grabbed the boombox' }
    }
  };

  /* ---------- 1 to 8: landmarks for the first planets ---------- */
  /* show: the centrepiece, in a square near your ship (left out, the planet's own main landmark goes there). sets: [half depth, half width, height, round?],
     n of them dotted about. arch: what is strung across the streets */
  const strung = (kind, main, side = main * .45) => ({ rnd, main: m }) => rnd() < (m ? main : side) ? kind : null;
  P[1].sights = { show: ['treehouse', 2.6, 2.6, 6.4, 2.4], n: 11, sets: { lido: [2.7, 3.1, 3.4], bandstand: [2.4, 2.4, 3.9, 1], windmillW: [1.8, 1.9, 5], farmW: [2.8, 3.1, 2.1] }, noDoor: ['treehouse', 'lido', 'bandstand', 'windmillW', 'farmW'], arch: strung('archE', .4, .12) };
  P[2].sights = { show: ['spireM', 2.1, 2.1, 14, 0], n: 14, sets: { craneM: [2.3, 2.3, 9], clockM: [2.3, 2.7, 8], screensM: [2.2, 2.2, 7.4], heliM: [2.1, 2.1, 7.2] }, noDoor: ['craneM', 'spireM', 'screensM'], arch: strung('archC', .55, .1) };
  P[3].sights = { show: ['bigtop', 2.9, 2.9, 5.2, 2.7], n: 9, sets: { flume: [3.1, 2.7, 5.4], clownF: [1.7, 2.5, 5.8], waltz: [2.5, 2.5, 3.3, 1] }, noDoor: ['bigtop', 'flume', 'clownF', 'waltz'], arch: strung('archF', .6, .3) };
  P[4].sights = { show: ['holokoi', 2.5, 2.5, 6, 2.4], n: 11, sets: { djstage: [2.5, 3.1, 5.6], arcadeN: [2, 2, 7.4], robotN: [1.7, 2, 7.6] }, noDoor: ['holokoi', 'djstage', 'robotN'], arch: strung('archN', .5, .16) };
  P[5].sights = { n: 12, sets: { wizardM: [1.9, 1.9, 8.2, 1], joustM: [2.7, 3.3, 3.4], millM: [2.4, 2.6, 4.6], maypole: [2.4, 2.4, 5, 1] }, noDoor: ['joustM', 'maypole', 'millM'], arch: strung('archM', .6, .3) };
  P[6].sights = { show: ['globeA', 2.4, 2.4, 6, 2.3], n: 11, sets: { fireA: [2.3, 2.7, 3.6], planeA: [3, 2.9, 5], caseA: [1.5, 2, 5.4] }, noDoor: ['globeA', 'planeA', 'fireA'], arch: strung('archA', .5, .08) };
  P[7].sights = { arch: strung('archR', .6, .4) };
  P[8].sights = { arch: strung('archS', .55, .3) };
  /* ---------- 99: the Training Moon ---------- */
  /* only ever seen in training, so it is kept out of every list of planets: goals, leaderboards, the Galaxy Tour and the map picker */
  const LESSON = ['propH', 'propH', 'podT', 'classT'];
  Object.defineProperty(P, 99, { enumerable: false, value: {
    name: 'Training Moon', boss: 'the Head Teacher', city: 1, size: 34, racers: crews(['Rookie', 'Bruiser', 'Swot', 'Prefect', 'Truant', 'Bookworm']), grid: { n: 3, cut: .16, bend: 2.2, bendMain: 1.2, jitter: 2 },
    tune: tune({ coneT: [40, 0], lampT: [50, 0], crateT: [70, 0], kioskT: [90, 2], rover: [100, 2], island: [160, 0], haulT: [180, 5], treeT: [200, 0], rockT: [200, 0], globeT: [220, 0] }, { humans: 700, minHumans: 620, spawnRate: 10 }),
    kit: {
      lamp: 'lampT', cart: 'crateT', hydrant: 'coneT', car: 'rover', bus: 'haulT', cells: { cup: 1, square: 4, set: 9, park: 4 }, square: [['globeT', 1.3, 3.2]], cup: ['academyT', 3, 3, 9.4, 2.9], looks: { island: ['islandT'] },
      low: ['propH', 'podT', 'classT', 'kioskT', 'saucersT'], tree: ['treeT'], wild: ['rockT', 'rockT', 'treeT'], wildGap: .9, trees: 210, treeGap: 1.1, ponds: 0, dense: .42, plain: 1, court: ['treeT', 'lampT'], scatter: [['craterT', 120, .75, .8], ['pebbleT', 260, .4, .7]],
      sets: { rocketT: [1.8, 1.8, 7.4, 1], dishT: [2.2, 2.2, 4.6, 1], hoopsT: [1.5, 3, 4.6], saucersT: [2.8, 2.8, 2.2] }, noDoor: ['rocketT', 'dishT', 'hoopsT', 'saucersT', 'academyT', 'podT'],
      front: ({ deep, main, square, rnd }) => { const z = rnd(); return deep < 1.5 ? ['kioskT', 1.3 + rnd() * .2] : square && z < .45 ? ['podT', 1.7 + rnd() * .5] : main && z < .7 ? ['classT', 1.9 + rnd() * .5] : [of(rnd, LESSON), 1.6 + rnd() * .5]; },
      gap: rnd => .5 + rnd() * .9, fill: ({ z, rnd }) => z < 1.5 ? ['kioskT', 1.3] : [rnd() < .5 ? 'podT' : 'propH', 1.6 + rnd() * .5],
      people: 'moon', ride: null, shield: 'Homework'
    }
  } });
})(typeof globalThis !== 'undefined' ? globalThis : window);
