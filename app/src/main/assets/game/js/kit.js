// building blocks shared by the newer maps
const geoOf = (P, I) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); if (I) g.setIndex(I); g.computeVertexNormals(); return g; };
/* a flat four-cornered piece */
const quad = (a, b, c, d) => geoOf([...a, ...b, ...c, ...d], [0, 1, 2, 0, 2, 3]);
/* a straight strip on one side of a building (k: which of the four sides), however it slopes */
const strip = (x0, y0, x1, y1, w, c, tint = 0, k = 0, z = 1.008) => [quad([x0 - w / 2, y0, 0], [x0 + w / 2, y0, 0], [x1 + w / 2, y1, 0], [x1 - w / 2, y1, 0]), c, tint, turnY(k).multiply(M4(0, 0, z))];
/* round or many-sided shapes with a pattern: prof is [[radius, height], ...], pick(row, side) gives [colour, tint] or nothing. twist turns each row a little more than the last */
function facets(prof, segs, pick, twist = 0, m = null, turn0 = 0) {
  const by = new Map(), at = (i, s) => { const a = turn0 + s / segs * 6.283185 + i * twist, [r, y] = prof[i]; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  for (let i = 0; i < prof.length - 1; i++) for (let s = 0; s < segs; s++) { const c = pick(i, s); if (!c) continue; const key = c.join('|'); if (!by.has(key)) by.set(key, [[], c]); const P = by.get(key)[0], A = at(i, s), B = at(i, s + 1), D = at(i + 1, s + 1), E = at(i + 1, s); if (prof[i][0] > 1e-4) P.push(...A, ...B, ...D); if (prof[i + 1][0] > 1e-4) P.push(...A, ...D, ...E); }
  return [...by.values()].map(([P, [c, t = 0]]) => [geoOf(P), c, t, m || M4(0, 0, 0)]);
}
/* rows of windows as long glass bands, some of them lit */
const glassBands = (n, y0, y1, w, z, { lit = 4, thick = .5, sides = [0, 1, 2, 3], glass = PANE, glow = GLOW, seed = 0 } = {}) => sides.flatMap(k => Array.from({ length: n }, (_, i) => [pane(w, (y1 - y0) / n * thick), (i * 3 + k * 2 + seed) % lit ? glass : glow, 0, turnY(k).multiply(M4(0, y0 + (i + .5) / n * (y1 - y0), z))]));
const panes = (sides, xs, ys, w, h, z, { lit = 3, glass = PANE, glow = GLOW, seed = 0 } = {}) => sides.flatMap(k => xs.flatMap((x, i) => ys.map((y, j) => [pane(w, h), (i * 2 + j * 3 + k + seed) % lit ? glass : glow, 0, turnY(k).multiply(M4(x, y, z))])));
const spread = (n, a, b) => Array.from({ length: n }, (_, i) => n < 2 ? (a + b) / 2 : a + (b - a) * i / (n - 1));
const ringOf = (n, r, f, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283185; return f(Math.cos(a) * r, Math.sin(a) * r, a, i); }).flat();
const dome = (r, c, x, y, z, sy = 1, tint = 0, n = 16) => [new T.SphereGeometry(r, n, 6, 0, 6.2832, 0, 1.5708), c, tint, M4(x, y, z, 1, sy, 1)];
const shifted = (parts, x, y, z, s = 1, ry = 0, sy = s) => { const m = new T.Matrix4().makeTranslation(x, y, z).multiply(new T.Matrix4().makeRotationY(ry)).multiply(new T.Matrix4().makeScale(s, sy, s)); return parts.map(([g, c, t, q, ...more]) => [g, c, t, q ? m.clone().multiply(q) : m.clone(), ...more]); };
/* move a whole group of parts */
const place = (m, parts) => parts.map(([g, c, t, q, ...more]) => [g, c, t, q ? m.clone().multiply(q) : m, ...more]);
const at = (x, y, z, parts, ry = 0, s = 1) => place(new T.Matrix4().makeTranslation(x, y, z).multiply(new T.Matrix4().makeRotationY(ry)).multiply(new T.Matrix4().makeScale(s, s, s)), parts);
/* model something in real sizes, then squash it into the unit box that the game stretches back out */
const fit = (g, tall, h, parts) => glue(place(new T.Matrix4().makeScale(1 / g, 1 / tall, 1 / h), parts));
const only = names => Object.fromEntries(names.map(k => [k, 1]));
/* one call sets up a new map: its look, its colours, its rivals, what things are called and how they cast shadows */
function newMap(n, { theme, dot, pal = {}, foes, people, food = {}, logo, cast = {}, loose = {}, blob = {}, marks = [], variants = {} }) {
  THEMES[n] = theme; MAPC[n] = dot; Object.assign(PAL, pal); if (foes) FOES[n] = foes; if (people) more(LOOKS, people); if (food) Object.assign(FOODS, food); LOGOS[n] = logo;
  Object.assign(CAST, cast); Object.assign(LOOSE, loose); Object.assign(BLOB, blob); for (const k of marks) MARKS[k] = 1; Object.assign(VARIANTS, variants);
}
const FOODS = {};
/* ---------- words and lights ---------- */
const GLYPH = Object.fromEntries(Object.entries({ A: '0110 1001 1111 1001 1001', B: '1110 1001 1110 1001 1110', C: '0111 1000 1000 1000 0111', D: '1110 1001 1001 1001 1110', E: '1111 1000 1110 1000 1111', F: '1111 1000 1110 1000 1000', G: '0111 1000 1011 1001 0111', H: '1001 1001 1111 1001 1001', I: '111 010 010 010 111', J: '0011 0001 0001 1001 0110', K: '1001 1010 1100 1010 1001', L: '1000 1000 1000 1000 1111', M: '10001 11011 10101 10001 10001', N: '1001 1101 1011 1001 1001', O: '0110 1001 1001 1001 0110', P: '1110 1001 1110 1000 1000', Q: '0110 1001 1001 1011 0111', R: '1110 1001 1110 1010 1001', S: '0111 1000 0110 0001 1110', T: '11111 00100 00100 00100 00100', U: '1001 1001 1001 1001 0110', V: '10001 10001 01010 01010 00100', W: '10001 10001 10101 10101 01010', X: '10001 01010 00100 01010 10001', Y: '10001 01010 00100 00100 00100', Z: '1111 0001 0110 1000 1111', 1: '010 110 010 010 111', 2: '1110 0001 0110 1000 1111', 3: '1110 0001 0110 0001 1110', 4: '1001 1001 1111 0001 0001', 7: '1111 0001 0010 0100 0100', 8: '0110 1001 0110 1001 0110', 9: '0110 1001 0111 0001 0110', '!': '1 1 1 0 1', '&': '0100 1010 0100 1011 0111' }).map(([k, v]) => [k, v.split(' ')]));
/* a word as one flat piece, w wide and h high, facing the street */
function lettering(text, w, h, c, tint = 3, m = null) {
  const wide = ch => ch === ' ' ? 2 : GLYPH[ch][0].length + 1, cols = [...text].reduce((s, ch) => s + wide(ch), -1), px = w / cols, py = h / 5, P = [], I = []; let x = -w / 2;
  for (const ch of text) { if (ch !== ' ') GLYPH[ch].forEach((row, r) => { for (let a = 0; a < row.length;) { if (row[a] !== '1') { a++; continue; } let b = a; while (row[b] === '1') b++; const n = P.length / 3, y = h / 2 - r * py; P.push(x + a * px, y - py, 0, x + b * px, y - py, 0, x + b * px, y, 0, x + a * px, y, 0); I.push(n, n + 1, n + 2, n, n + 2, n + 3); a = b; } }); x += wide(ch) * px; }
  return [geoOf(P, I), c, tint, m || M4(0, 0, 0)];
}
/* a tiny eight-sided lamp, and a run of them that light up one after another */
const lampG = geoOf([[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], [0, 0, -1], [1, 0, 0], [0, 1, 0], [-1, 0, 0], [0, 0, -1], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, 1], [1, 0, 0], [0, -1, 0], [1, 0, 0], [0, 0, -1], [0, -1, 0], [0, 0, -1], [-1, 0, 0], [0, -1, 0], [-1, 0, 0], [0, 0, 1]].flat());
const chase = (pts, r = .04, ry = r, c = '#ffe14d', step = 3) => pts.map(([x, y, z], i) => [lampG, c, bulb((i % step) / step), M4(x, y, z, r, ry, r)]);
const lineOf = (a, b, n) => Array.from({ length: n }, (_, i) => { const k = n < 2 ? 0 : i / (n - 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; });
const frameOf = (w, h, cx, cy, z, nx, ny) => [...lineOf([cx - w / 2, cy + h / 2, z], [cx + w / 2, cy + h / 2, z], nx), ...lineOf([cx + w / 2, cy + h / 2 - h / (ny + 1), z], [cx + w / 2, cy - h / 2 + h / (ny + 1), z], ny), ...lineOf([cx + w / 2, cy - h / 2, z], [cx - w / 2, cy - h / 2, z], nx), ...lineOf([cx - w / 2, cy - h / 2 + h / (ny + 1), z], [cx - w / 2, cy + h / 2 - h / (ny + 1), z], ny)];
/* the four suits, flat and facing the street. k: size, sy: how much to squash or stretch */
const tri = (a, b, c) => geoOf([...a, ...b, ...c]);
function suit(s, c, m, tint = 0) {
  const O = (x, y, r = .27) => new T.CircleGeometry(r, 10).applyMatrix4(M4(x, y, 0)), g = { h: () => [O(-.22, .17), O(.22, .17), tri([-.47, .06, 0], [0, -.56, 0], [.47, .06, 0]), quad([-.4, .06, 0], [.4, .06, 0], [.2, .26, 0], [-.2, .26, 0])], d: () => [quad([0, -.56, 0], [.4, 0, 0], [0, .56, 0], [-.4, 0, 0])], s: () => [O(-.22, -.1), O(.22, -.1), tri([-.47, .02, 0], [.47, .02, 0], [0, .58, 0]), quad([-.4, -.2, 0], [.4, -.2, 0], [.3, .1, 0], [-.3, .1, 0]), tri([-.17, -.52, 0], [.17, -.52, 0], [0, -.05, 0])], c: () => [O(-.24, -.08), O(.24, -.08), O(0, .27), tri([-.17, -.52, 0], [.17, -.52, 0], [0, .2, 0])] }[s]();
  return g.map(q => [q, c, tint, m]);
}
/* a pitched roof, and the triangles of wall under its two ends */
const gable = (len, half, y, rise, c, x = 0, z = 0, ry = 0, tint = 0) => { const q = [[quad([-len / 2, y, half], [len / 2, y, half], [len / 2, y + rise, 0], [-len / 2, y + rise, 0]), c, tint], [quad([len / 2, y, -half], [-len / 2, y, -half], [-len / 2, y + rise, 0], [len / 2, y + rise, 0]), c, tint]]; return place(new T.Matrix4().makeTranslation(x, 0, z).multiply(new T.Matrix4().makeRotationY(ry)), q); };
const gableEnd = (len, half, y, rise, c, x = 0, z = 0, ry = 0, tint = 0) => place(new T.Matrix4().makeTranslation(x, 0, z).multiply(new T.Matrix4().makeRotationY(ry)), [[tri([len / 2, y, half], [len / 2, y, -half], [len / 2, y + rise, 0]), c, tint], [tri([-len / 2, y, -half], [-len / 2, y, half], [-len / 2, y + rise, 0]), c, tint]]);
