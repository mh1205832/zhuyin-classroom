/* 字遊小學堂・數學區：手寫數字辨識（$P 點雲辨識法，不用網路，0–9） */
(function (W) {
  const N = 40;
  const arc = (cx, cy, rx, ry, a0, a1, n) => { n = n || 24; const p = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return p; };
  const ln = (...xy) => { const p = []; for (let i = 0; i < xy.length - 1; i++) { const [x1, y1] = xy[i], [x2, y2] = xy[i + 1]; for (let k = 0; k < 10; k++) p.push([x1 + (x2 - x1) * k / 10, y1 + (y2 - y1) * k / 10]); } p.push(xy[xy.length - 1]); return p; };
  const cat = (...a) => a.flat();
  /* 每個數字幾種常見寫法（座標 0–100，y 往下） */
  const T = {
    0: [[arc(50, 50, 30, 45, -90, 270)], [arc(50, 50, 20, 45, -90, 270)], [arc(50, 50, 36, 42, -100, 265)]],
    1: [[ln([50, 5], [50, 95])], [ln([34, 22], [50, 5], [50, 95])], [ln([34, 22], [50, 5], [50, 95]), ln([32, 95], [68, 95])], [ln([56, 5], [44, 95])]],
    2: [[cat(arc(50, 30, 28, 24, 195, 370), ln([76, 40], [22, 95], [82, 95]))], [cat(arc(50, 30, 26, 24, 190, 390), arc(10, 95, 60, 50, -50, -90, 10), ln([10, 45 + 50], [82, 95]))].map(s => s), [cat(arc(48, 32, 28, 26, 200, 360), arc(48, 62, 28, 33, 0, 110), ln([38, 95], [82, 95]))]],
    3: [[cat(arc(48, 28, 26, 22, 200, 450), arc(48, 72, 30, 23, -90, 160))], [cat(ln([22, 6], [76, 6], [46, 42]), arc(46, 70, 30, 25, -90, 160))], [cat(arc(48, 27, 24, 21, 210, 440), arc(48, 72, 32, 24, -80, 150))]],
    4: [[ln([62, 5], [18, 66], [86, 66]), ln([66, 34], [66, 95])], [ln([24, 5], [22, 60], [82, 60]), ln([70, 5], [70, 95])], [ln([70, 95], [70, 5], [18, 66], [86, 66])], [ln([30, 5], [24, 55], [78, 55]), ln([66, 20], [66, 95])]],
    5: [[ln([74, 7], [30, 7]), cat(ln([30, 7], [27, 46]), arc(47, 68, 30, 27, -115, 155))], [cat(ln([74, 7], [30, 7], [27, 46]), arc(47, 68, 30, 27, -115, 155))], [ln([30, 7], [74, 7]), cat(ln([32, 7], [30, 44]), arc(48, 67, 28, 28, -120, 140))]],
    6: [[cat(arc(78, 62, 52, 56, -108, -180), arc(48, 70, 25, 24, 180, 540))], [cat(ln([66, 5], [28, 62]), arc(48, 72, 22, 22, 200, 560))], [cat(arc(74, 60, 48, 55, -112, -170), arc(46, 72, 24, 22, 170, 530))]],
    7: [[ln([18, 8], [82, 8], [40, 95])], [ln([18, 8], [82, 8], [40, 95]), ln([34, 52], [72, 52])], [ln([18, 22], [18, 8], [82, 8], [44, 95])], [ln([20, 8], [80, 8], [58, 52], [50, 95])]],
    8: [[cat(arc(50, 27, 22, 21, 90, 450), arc(50, 72, 27, 23, -90, 270))], [cat(arc(50, 26, 20, 21, 0, 360), arc(50, 72, 28, 24, 0, 360))], [cat(arc(50, 27, 24, 21, 30, 270), ln([38, 8], [70, 60]), arc(50, 72, 22, 23, -60, 220), ln([30, 60], [66, 42]))]],
    9: [[cat(arc(48, 30, 24, 23, 0, 360), ln([72, 30], [70, 95]))], [cat(arc(48, 30, 24, 23, 0, 360), arc(30, 30, 42, 64, 0, 80))], [arc(48, 30, 24, 23, 0, 360), ln([72, 10], [72, 95])], [cat(arc(46, 30, 24, 22, 10, 370), ln([70, 34], [50, 95]))]]
  };
  function resample(strokes, n) {
    const pts = []; strokes.forEach((s, id) => s.forEach(p => pts.push({x: p[0], y: p[1], id})));
    let L = 0; for (let i = 1; i < pts.length; i++) if (pts[i].id === pts[i - 1].id) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    const I = L / (n - 1); if (!(I > 0)) return null; let D = 0; const out = [pts[0]]; const q = pts.slice();
    for (let i = 1; i < q.length; i++) { if (q[i].id !== q[i - 1].id) continue; const d = Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y);
      if (D + d >= I) { const t = (I - D) / d; const p = {x: q[i - 1].x + t * (q[i].x - q[i - 1].x), y: q[i - 1].y + t * (q[i].y - q[i - 1].y), id: q[i].id}; out.push(p); q.splice(i, 0, p); D = 0; } else D += d; }
    while (out.length < n) out.push(q[q.length - 1]); return out.slice(0, n);
  }
  function norm(strokes) {
    const p = resample(strokes, N); if (!p) return null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; p.forEach(o => { x0 = Math.min(x0, o.x); y0 = Math.min(y0, o.y); x1 = Math.max(x1, o.x); y1 = Math.max(y1, o.y); });
    const s = Math.max(x1 - x0, y1 - y0) || 1; let cx = 0, cy = 0; const r = p.map(o => ({x: (o.x - x0) / s, y: (o.y - y0) / s})); r.forEach(o => { cx += o.x; cy += o.y; }); cx /= N; cy /= N;
    const pts = r.map(o => ({x: o.x - cx, y: o.y - cy})); pts.ar = (x1 - x0) / ((y1 - y0) || 1); return pts;
  }
  function cloudDist(a, b, st) { const m = new Array(N).fill(false); let sum = 0, i = st; do { let mn = 1e9, idx = -1; for (let j = 0; j < N; j++) if (!m[j]) { const d = Math.hypot(a[i].x - b[j].x, a[i].y - b[j].y); if (d < mn) { mn = d; idx = j; } } m[idx] = true; const w = 1 - ((i - st + N) % N) / N; sum += w * mn; i = (i + 1) % N; } while (i !== st); return sum; }
  function match(a, b) { const step = Math.floor(Math.pow(N, .5)); let mn = 1e9; for (let i = 0; i < N; i += step) mn = Math.min(mn, cloudDist(a, b, i), cloudDist(b, a, i)); return mn; }
  const TPL = []; Object.entries(T).forEach(([d, vs]) => vs.forEach(v => { const p = norm(v); if (p) TPL.push({d: +d, p}); }));
  /* strokes: [[[x,y],...], ...]（任何座標都可以） → {d, score, ranks} */
  function recognize(strokes) {
    strokes = (strokes || []).filter(s => s.length > 0); if (!strokes.length) return null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; strokes.forEach(s => s.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }));
    const w = x1 - x0, h = y1 - y0; if (Math.max(w, h) < 6) return null;
    if (w < h * .28 && strokes.length <= 2) { const big = strokes.filter(s => { let a = 1e9, b = -1e9; s.forEach(p => { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }); return b - a > h * .5; }); if (big.length === 1) return {d: 1, score: 0}; }
    const strokes2 = strokes.map(s => s.length === 1 ? [s[0], [s[0][0] + .5, s[0][1] + .5]] : s);
    const p = norm(strokes2); if (!p) return null; const best = {};
    TPL.forEach(t => { const d = match(p, t.p); if (best[t.d] == null || d < best[t.d]) best[t.d] = d; });
    const ranks = Object.entries(best).map(([d, s]) => ({d: +d, s})).sort((a, b) => a.s - b.s);
    return {d: ranks[0].d, score: ranks[0].s, ranks};
  }
  /* 一次寫好幾個數字（例如 14）：依左右位置把筆畫分成一個一個數字，再分別辨識 */
  function split(strokes) {
    const bx = s => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; s.forEach(([x, y]) => { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }); return {x0: a, x1: b, y0: c, y1: d}; };
    const items = strokes.filter(s => s.length).map(s => ({s, b: bx(s)})).sort((p, q) => (p.b.x0 + p.b.x1) - (q.b.x0 + q.b.x1));
    if (!items.length) return []; let H = 0; { let y0 = 1e9, y1 = -1e9; items.forEach(i => { y0 = Math.min(y0, i.b.y0); y1 = Math.max(y1, i.b.y1); }); H = y1 - y0; }
    const groups = [];
    items.forEach(it => { const cx = (it.b.x0 + it.b.x1) / 2, w = it.b.x1 - it.b.x0;
      const g = groups.find(g => { const ov = Math.min(g.x1, it.b.x1) - Math.max(g.x0, it.b.x0); return (cx >= g.x0 - H * .04 && cx <= g.x1 + H * .04) || ov > Math.min(w, g.x1 - g.x0) * .3 || (ov > -H * .02 && (w < H * .12 || g.x1 - g.x0 < H * .12) && ov > 0); });
      if (g) { g.s.push(it.s); g.x0 = Math.min(g.x0, it.b.x0); g.x1 = Math.max(g.x1, it.b.x1); } else groups.push({s: [it.s], x0: it.b.x0, x1: it.b.x1}); });
    /* 兩組之間如果還重疊很多，合成同一個數字 */
    groups.sort((a, b) => a.x0 - b.x0); for (let i = 0; i < groups.length - 1; i++) { const a = groups[i], b = groups[i + 1]; const ov = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0); if (ov > Math.min(a.x1 - a.x0, b.x1 - b.x0) * .5) { a.s.push(...b.s); a.x1 = Math.max(a.x1, b.x1); groups.splice(i + 1, 1); i--; } }
    return groups.map(g => g.s);
  }
  function recognizeMany(strokes) { const out = []; split(strokes).forEach(g => { const r = recognize(g); if (r) out.push(r.d); }); return out; }
  W.MathRec = {recognize, recognizeMany, split, T};
})(typeof window !== 'undefined' ? window : globalThis);
