/* 刮玻璃珠的另一組聲音「玻璃聲」（v332 的版本）：叮叮噹噹，一顆一顆清楚。主要的聲音在 bead.js。 */
(function () {
  const TAU = Math.PI * 2, KIND = ['gem', 'ball', 'tiny', 'bar', 'tile'];
  /* ================= 聲音 =================
     真的玻璃碰一下，是好幾個音一起響、很快消失（模態合成）。每種材質先算好 10 個單顆的聲音，再把幾百顆疊成一段「整堆在滾」的底聲；
     播的時候只放算好的聲音，舊平板也跑得動。 */
  const PENT = [0, 2, 4, 7, 9, 12, 14, 16], MAT = {
    /* f 基音範圍、m 各個泛音的倍數、d 消失的速度（秒）、c 碰撞的「喀」、b 低音的身體、n 一秒幾顆、r 摩擦的沙沙聲 */
    gem: {f: [1350, 2300], m: [1, 1.58, 2.24, 2.92, 3.76], a: [1, .62, .4, .22, .12], d: [.042, .032, .022, .014, .009], c: .42, b: [330, .5, .016], len: .28, n: 75, r: .05},
    ball: {f: [1650, 2700], m: [1, 1.71, 2.43, 3.2], a: [1, .5, .26, .1], d: [.024, .017, .011, .007], c: .34, b: [430, .42, .011], len: .17, n: 190, r: .05},
    tiny: {f: [2200, 3900], m: [1, 1.63, 2.2], a: [1, .4, .15], d: [.0095, .006, .004], c: .3, b: [700, .25, .006], len: .06, n: 780, r: .1},
    bar: {f: null, m: [1, 2.756, 5.404], a: [1, .3, .1], d: [.34, .13, .045], c: .12, b: [420, .16, .012], len: 1.1, n: 34, r: .035},
    tile: {f: [820, 1350], m: [1, 1.47, 2.09, 2.56, 3.39], a: [1, .7, .5, .3, .16], d: [.03, .026, .019, .013, .009], c: .5, b: [205, .85, .024], len: .3, n: 46, r: .045, two: 1}};
  function hit(k, sr, j, rnd) { const M = MAT[k], n = Math.floor(M.len * sr), o = new Float32Array(n), f0 = M.f ? M.f[0] * Math.pow(M.f[1] / M.f[0], rnd()) : 1046.5 * Math.pow(2, PENT[j % 8] / 12), T = [];
    const one = (st, g) => { M.m.forEach((m, i) => { const f = f0 * m * (1 + (rnd() - .5) * .025), a = M.a[i] * g * (.75 + rnd() * .5), d = M.d[i] * (.8 + rnd() * .4), w = TAU * f / sr, ph = rnd() * .6; if (f > sr * .45) return; for (let q = st; q < n; q++) { const t = (q - st) / sr; o[q] += a * Math.exp(-t / d) * Math.sin(w * (q - st) + ph) * Math.min(1, t * 2600); } }); { const [f, a, d] = M.b, w = TAU * f * (.9 + rnd() * .2) / sr; for (let q = st; q < Math.min(n, st + sr * d * 7); q++) { const t = (q - st) / sr; o[q] += a * g * Math.exp(-t / d) * Math.sin(w * (q - st)) * Math.min(1, t * 1500); } } let y = 0; for (let q = st; q < Math.min(n, st + sr * .006); q++) { const t = (q - st) / sr; y += ((rnd() * 2 - 1) - y) * .55; o[q] += M.c * g * y * Math.exp(-t / .0011); } };
    one(0, 1); if (M.two) one(Math.floor(sr * (.014 + rnd() * .02)), .32 + rnd() * .2); let p = 0; for (let q = 0; q < n; q++) p = Math.max(p, Math.abs(o[q])); const e = Math.floor(sr * .008); for (let q = 0; q < n; q++) o[q] *= .9 / p * Math.min(1, (n - q) / e); return o; }
  function bed(k, sr, hits, rnd) { const M = MAT[k], n = Math.floor(sr * 2.4), o = new Float32Array(n), N = Math.floor(M.n * 2.4); for (let i = 0; i < N; i++) { const h = hits[Math.floor(rnd() * hits.length)], st = Math.floor(rnd() * n), g = Math.pow(rnd(), 2.4) * .9 + .06; for (let q = 0; q < h.length; q++) o[(st + q) % n] += h[q] * g; }
    /* 摩擦的沙沙聲＋整堆在板子上滾的低音，再把太尖的磨掉 */ let y = 0, z = 0, lo = 0, l2 = 0, s1 = 0; for (let q = 0; q < n; q++) { const w = rnd() * 2 - 1; y += (w - y) * .32; z += (y - z) * .05; lo += (w - lo) * .03; l2 += (lo - l2) * .03; o[q] += (y - z) * M.r * 6 + l2 * 1.5; s1 += (o[q] - s1) * .52; o[q] = s1; } let e = 0; for (let q = 0; q < n; q++) e += o[q] * o[q]; e = Math.sqrt(e / n); let p = 0; for (let q = 0; q < n; q++) { o[q] = Math.tanh(o[q] * .16 / e); p = Math.max(p, Math.abs(o[q])); } return o; }
  /* 第二次刮：橡皮刮過乾淨玻璃，滑滑的「唰——」，帶一點點玻璃的歌聲 */
  function glide(sr, rnd) { const n = Math.floor(sr * 2.4), o = new Float32Array(n); let a = 0, b = 0, c = 0; for (let q = 0; q < n; q++) { const w = rnd() * 2 - 1, t = q / sr; a += (w - a) * .24; b += (a - b) * .035; c += (w - c) * .02; const am = .78 + .22 * Math.sin(TAU * 9 * t) * Math.sin(TAU * 1.25 * t); o[q] = ((a - b) * .5 + c * .42) * am + .022 * Math.sin(TAU * 880 * t + 2.2 * Math.sin(TAU * 5 * t)) + .011 * Math.sin(TAU * 1318.5 * t + 1.6 * Math.sin(TAU * 3.75 * t)); } return o; }
  const BK = {}, buf = (a, d) => { const b = a.createBuffer(1, d.length, a.sampleRate); b.copyToChannel(d, 0); return b; }, bank = (a, k) => { const id = k + a.sampleRate; if (BK[id]) return BK[id]; const r = Math.random; if (k === 'glide') return BK[id] = {bed: buf(a, glide(a.sampleRate, r))}; const h = Array.from({length: k === 'bar' ? 8 : 10}, (_, j) => hit(k, a.sampleRate, j, r)); return BK[id] = {hit: h.map(x => buf(a, x)), bed: buf(a, bed(k, a.sampleRate, h, r))}; };
  const GAIN = {gem: .3, ball: .24, tiny: .2, bar: .17, tile: .34}, BED = {gem: .5, ball: .46, tiny: .42, bar: .4, tile: .52};
  const grain = (a, t, to, b, g, rate, d) => { const s = a.createBufferSource(), v = a.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + d * .45); v.gain.linearRampToValueAtTime(.0001, t + d); s.connect(v); v.connect(to); s.start(t, Math.random() * 2.2); s.stop(t + d + .02); };
  const Q = {
    /* 單顆：n＝材質×100＋第幾音 */ bh(a, t, to, g, n, V) { const k = KIND[n / 100 | 0] || 'gem', j = n % 100, B = bank(a, k), s = a.createBufferSource(), v = a.createGain(); s.buffer = B.hit[k === 'bar' ? j % 8 : Math.random() * B.hit.length | 0]; s.playbackRate.value = k === 'bar' ? 1 : .92 + Math.random() * .16; v.gain.value = GAIN[k] * g * V; s.connect(v); v.connect(to); s.start(t); },
    /* 整堆往前推 */ bb(a, t, to, g, n, V) { const k = KIND[n] || 'gem'; grain(a, t, to, bank(a, k).bed, BED[k] * g * V, .9 + g * .16, .26); },
    /* 嘩啦啦倒下去：先多後少 */ bp(a, t, to, g, n, V) { const k = KIND[n] || 'gem', b = bank(a, k).bed; for (let i = 0; i < 6; i++) grain(a, t + i * .11, to, b, BED[k] * g * V * (1 - i * .14), 1.06 - i * .035, .3); },
    /* 第二次刮 */ bg(a, t, to, g, n, V) { grain(a, t, to, bank(a, 'glide').bed, .85 * g * V, .9 + n * .012, .27); },
    ready(a, k) { bank(a, k); bank(a, 'glide'); }};
  Object.keys(Q).forEach(k => { window.BEADSND['g' + k] = Q[k]; });
})();
