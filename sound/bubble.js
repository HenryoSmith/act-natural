/* the collecting bubble, made from seven settings (0 to 10). The sound tester page and the game's sound builder both use this file, so they always match */
const BUB = (() => {
  const SR = 48000, TAU = Math.PI * 2;
  const look = p => ({ f0: 330 * 2 ** ((p.pitch - 5) * 2 / 12), a: .004 + p.soft * .0016, top: 4300 - p.soft * 300, r: .025 + p.length * .007, b: p.bounce * .08, tb: .012 + p.bounce * .0018, wet: p.echo * .05, tail: .16 + p.echo * .055 });
  const rise = (t, a) => t < a ? .5 - .5 * Math.cos(Math.PI * t / a) : 1;
  /* a small soft room: a few quiet repeats that blur together and get darker */
  function room(x, wet, tail) {
    const n = x.length, out = Float32Array.from(x); if (wet <= 0) return out; const sum = new Float32Array(n);
    for (const [d, s] of [[.0297, 1], [.0371, -1], [.0411, 1], [.0437, -1], [.0533, 1]]) { const D = Math.round(d * SR), g = 10 ** (-3 * d / tail), y = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { const v = i >= D ? y[i - D] : 0; lp += .22 * (v - lp); y[i] = (i >= 300 ? x[i - 300] : 0) + lp * g; sum[i] += y[i] * s * .3; } }
    let l = 0; for (let i = 0; i < n; i++) { l += .3 * (sum[i] - l); out[i] += l * wet; } return out;
  }
  /* one bubble. up: it slides upwards instead, for going into the ship. semi: the note. k: which of the small variations */
  function make(p, { up = 0, semi = 0, k = 0, sub = 0 } = {}) {
    const q = look(p), d = q.a + q.r * 6.5 + q.tail * (q.wet > 0 ? 1.3 : 0) + (up ? .08 : 0) + .05, n = Math.round(d * SR), x = new Float32Array(n), f = q.f0 * 2 ** (semi / 12), v = 1 + .05 * (k - 1.5) / 1.5; let ph = 0, l1 = 0, l2 = 0; const c = 1 - Math.exp(-TAU * q.top / SR), a = up ? q.a + .028 : q.a, r = q.r * v;
    for (let i = 0; i < n; i++) {
      const t = i / SR, hz = up ? f * (.62 + .38 * Math.min(1, t / .1) ** .8) * (1 + .03 * t / d) : f * (1 - q.b * Math.exp(-t / (q.tb * v))) * (1 + .05 * Math.min(1, t / .3)); ph += TAU * hz / SR;
      const y = (Math.sin(ph) + .07 * Math.sin(2 * ph) + sub * Math.sin(ph / 2)) * rise(t, a) * Math.exp(-Math.max(0, t - a) / r); l1 += c * (y - l1); l2 += c * (l1 - l2); x[i] = l2;
    }
    const z = room(x, q.wet, q.tail), m = Math.round(.03 * SR); for (let i = 0; i < m; i++) z[n - 1 - i] *= i / m; return z;
  }
  const put = (out, x, at, g) => { const s = Math.round(at * SR); for (let i = 0; i < x.length && s + i < out.length; i++) out[s + i] += x[i] * g; };
  const steal = p => { const out = new Float32Array(Math.round(.9 * SR)); put(out, make(p, { semi: -5, sub: .2 }), 0, 1); put(out, make(p, { semi: 2, k: 2 }), .06, .55); return out; };
  /* everybody is in: the bubbles open out into a warm chord */
  function end(p) {
    const n = Math.round(2.1 * SR), out = new Float32Array(n), pad = new Float32Array(n);
    [[-4, .8], [3, .7], [8, .6], [12, .45], [15, .28]].forEach(([s, g], i) => { put(out, make(p, { semi: s, k: i % 4 }), .03 + i * .075, g); const f = 330 * 2 ** (s / 12), at = .05 + i * .075; for (let j = 0; j < n; j++) { const t = j / SR - at; if (t < 0) continue; pad[j] += (Math.sin(TAU * f * t) + .06 * Math.sin(TAU * 2 * f * t)) * rise(t, .12) * Math.exp(-Math.max(0, t - .12) / .45) * g * .32; } });
    const w = room(pad, .5, .9); for (let i = 0; i < n; i++) out[i] = (out[i] + w[i]) * Math.min(1, (n - i) / (.5 * SR)); return out;
  }
  return { SR, make, steal, end, look };
})();
if (typeof module !== 'undefined') module.exports = BUB;
