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
const only = names => Object.fromEntries(names.map(k => [k, 1]));
/* one call sets up a new map: its look, its colours, its rivals, what things are called and how they cast shadows */
function newMap(n, { theme, dot, pal = {}, foes, people, food = {}, logo, cast = {}, loose = {}, blob = {}, marks = [], variants = {} }) {
  THEMES[n] = theme; MAPC[n] = dot; Object.assign(PAL, pal); if (foes) FOES[n] = foes; if (people) more(LOOKS, people); if (food) Object.assign(FOODS, food); LOGOS[n] = logo;
  Object.assign(CAST, cast); Object.assign(LOOSE, loose); Object.assign(BLOB, blob); for (const k of marks) MARKS[k] = 1; Object.assign(VARIANTS, variants);
}
const FOODS = {};
