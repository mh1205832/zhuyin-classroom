/* 熱門區（v308）：照現在 App Store 流行的玩法，自己重新設計的小遊戲。全部是 canvas，上課會自動同步。
   這個檔是共用的底：def(代號, 名字, 英文, 說明, 圖示, 玩法)；玩法收到 g。 */
(function () {
  const C = window.CALM, {mount, S, word, nz, clamp, lerp, ri, buzz, rr, pic, pimg} = C, TAU = Math.PI * 2;
  const V = {}; `apple|蘋果|ㄆㄧㄥˊ ㄍㄨㄛˇ|1f34e
banana|香蕉|ㄒㄧㄤ ㄐㄧㄠ|1f34c
grape|葡萄|ㄆㄨˊ ㄊㄠˊ|1f347
melon|西瓜|ㄒㄧ ㄍㄨㄚ|1f349
berry|草莓|ㄘㄠˇ ㄇㄟˊ|1f353
orange|橘子|ㄐㄩˊ ㄗ˙|1f34a
peach|桃子|ㄊㄠˊ ㄗ˙|1f351
pine|鳳梨|ㄈㄥˋ ㄌㄧˊ|1f34d
cherry|櫻桃|ㄧㄥ ㄊㄠˊ|1f352
lemon|檸檬|ㄋㄧㄥˊ ㄇㄥˊ|1f34b
pear|梨子|ㄌㄧˊ ㄗ˙|1f350
kiwi|奇異果|ㄑㄧˊ ㄧˋ ㄍㄨㄛˇ|1f95d
tomato|番茄|ㄈㄢ ㄑㄧㄝˊ|1f345
corn|玉米|ㄩˋ ㄇㄧ˙|1f33d
carrot|紅蘿蔔|ㄏㄨㄥˊ ㄌㄨㄛˊ ㄅㄛ˙|1f955
milk|牛奶|ㄋㄧㄡˊ ㄋㄞˇ|1f95b
juice|果汁|ㄍㄨㄛˇ ㄓ|1f9c3
cookie|餅乾|ㄅㄧㄥˇ ㄍㄢ|1f36a
cake|蛋糕|ㄉㄢˋ ㄍㄠ|1f370
ice|冰淇淋|ㄅㄧㄥ ㄑㄧˊ ㄌㄧㄣˊ|1f366
bread|麵包|ㄇㄧㄢˋ ㄅㄠ|1f35e
candy|糖果|ㄊㄤˊ ㄍㄨㄛˇ|1f36c
donut|甜甜圈|ㄊㄧㄢˊ ㄊㄧㄢˊ ㄑㄩㄢ|1f369
cheese|起司|ㄑㄧˇ ㄙ|1f9c0
egg|雞蛋|ㄐㄧ ㄉㄢˋ|1f95a
bear|小熊|ㄒㄧㄠˇ ㄒㄩㄥˊ|1f9f8
ball|足球|ㄗㄨˊ ㄑㄧㄡˊ|26bd
car|車子|ㄔㄜ ㄗ˙|1f697
train|火車|ㄏㄨㄛˇ ㄔㄜ|1f682
plane|飛機|ㄈㄟ ㄐㄧ|2708-fe0f
robot|機器人|ㄐㄧ ㄑㄧˋ ㄖㄣˊ|1f916
block|積木|ㄐㄧ ㄇㄨˋ|1f9f1
book|書|ㄕㄨ|1f4d5
pencil|鉛筆|ㄑㄧㄢ ㄅㄧˇ|270f-fe0f
bag|書包|ㄕㄨ ㄅㄠ|1f392
hat|帽子|ㄇㄠˋ ㄗ˙|1f9e2
sock|襪子|ㄨㄚˋ ㄗ˙|1f9e6
shirt|衣服|ㄧ ㄈㄨ˙|1f455
pants|褲子|ㄎㄨˋ ㄗ˙|1f456
shoe|鞋子|ㄒㄧㄝˊ ㄗ˙|1f45f
umb|雨傘|ㄩˇ ㄙㄢˇ|2602-fe0f
clock|時鐘|ㄕˊ ㄓㄨㄥ|23f0
cat|貓|ㄇㄠ|1f431
dog|狗|ㄍㄡˇ|1f436
rabbit|兔子|ㄊㄨˋ ㄗ˙|1f430
panda|熊貓|ㄒㄩㄥˊ ㄇㄠ|1f43c
pig|豬|ㄓㄨ|1f437
cow|牛|ㄋㄧㄡˊ|1f42e
frog|青蛙|ㄑㄧㄥ ㄨㄚ|1f438
lion|獅子|ㄕ ㄗ˙|1f981
tiger|老虎|ㄌㄠˇ ㄏㄨˇ|1f42f
monkey|猴子|ㄏㄡˊ ㄗ˙|1f435
elep|大象|ㄉㄚˋ ㄒㄧㄤˋ|1f418
duck|鴨子|ㄧㄚ ㄗ˙|1f986
chick|小雞|ㄒㄧㄠˇ ㄐㄧ|1f424
fish|魚|ㄩˊ|1f41f
turtle|烏龜|ㄨ ㄍㄨㄟ|1f422
bee|蜜蜂|ㄇㄧˋ ㄈㄥ|1f41d
butter|蝴蝶|ㄏㄨˊ ㄉㄧㄝˊ|1f98b
dino|恐龍|ㄎㄨㄥˇ ㄌㄨㄥˊ|1f995
croc|鱷魚|ㄜˋ ㄩˊ|1f40a
hippo|河馬|ㄏㄜˊ ㄇㄚˇ|1f99b
flower|花|ㄏㄨㄚ|1f338
tree|樹|ㄕㄨˋ|1f333
star|星星|ㄒㄧㄥ ㄒㄧㄥ˙|2b50
sun|太陽|ㄊㄞˋ ㄧㄤˊ|1f31e
moon|月亮|ㄩㄝˋ ㄌㄧㄤˋ|1f319
gem|寶石|ㄅㄠˇ ㄕˊ|1f48e
key|鑰匙|ㄧㄠˋ ㄕ˙|1f511
crown|皇冠|ㄏㄨㄤˊ ㄍㄨㄢ|1f451
ring|戒指|ㄐㄧㄝˋ ㄓˇ|1f48d
bone|骨頭|ㄍㄨˊ ㄊㄡ˙|1f9b4
shell|貝殼|ㄅㄟˋ ㄎㄜˊ|1f41a
gift|禮物|ㄌㄧˇ ㄨˋ|1f381
house|房子|ㄈㄤˊ ㄗ˙|1f3e0
rocket|火箭|ㄏㄨㄛˇ ㄐㄧㄢˋ|1f680`.split('\n').forEach(l => { const [k, z, y, i] = l.split('|'); V[k] = {k, z, y, i}; });
  const COL = [['紅色', 'ㄏㄨㄥˊ ㄙㄜˋ', '#EF5B5B', '#B93A42'], ['黃色', 'ㄏㄨㄤˊ ㄙㄜˋ', '#FFC93C', '#C98F12'], ['藍色', 'ㄌㄢˊ ㄙㄜˋ', '#4C8DF0', '#2C5FB4'], ['綠色', 'ㄌㄩˋ ㄙㄜˋ', '#52B96A', '#2F8548'], ['紫色', 'ㄗˇ ㄙㄜˋ', '#9B6BE0', '#6A42AC'], ['橘色', 'ㄐㄩˊ ㄙㄜˋ', '#FF9344', '#C8621B'], ['粉紅色', 'ㄈㄣˇ ㄏㄨㄥˊ ㄙㄜˋ', '#F88FB4', '#C75A83']].map(a => ({z: a[0], y: a[1], c: a[2], d: a[3]}));
  const LIST = [], SV = (s, v = 48) => `<svg class="ei" viewBox="0 0 ${v} ${v}">${s}</svg>`;
  function def(k, n, e, t, icon, fn, o = {}) { (o.list || LIST).push({k, n, e, t, i: '熱' + k, fn: (K, stg, L) => run(K, stg, L, fn, o), nc: o.nc}); if (window.EICO) EICO.M['熱' + k] = icon; }
  function run(K, stg, L, fn, op) { const T = K.T, o = mount(K, stg, 'cm-hot ' + (op.cls || ''), '<div class="cm-w" hidden></div>', `<p class="cm-tip"></p>${op.tools ? `<div class="cm-tools sm">${op.tools(K, L)}</div>` : ''}`), wb = o.top.querySelector('.cm-w'), fx = [], tx = []; let over = 0, wt = null;
    const g = {K, L, o, x: o.x, V, COL, get W() { return o.W; }, get H() { return o.H; }, T: T(), score: s => T().score(s), sfx: s => T().sfx(s), say: s => T().say(s), later: (f, ms) => T().later(() => o.cv.isConnected && f(), ms), tip: s => { o.bot.querySelector('.cm-tip').textContent = s; },
      bar: h => { wb.hidden = !h; wb.innerHTML = h || ''; }, ask: (html, s) => { g.bar(html); if (s) g.say(s); }, w: (z, y) => word(K, z, y), im: c => K.im(c),
      word: (v, say = v.z) => { g.bar(`${v.i ? K.im(v.i) : `<i class="hc" style="background:${v.c}"></i>`}${word(K, v.z, v.y)}`); g.say(say); },
      pick: (a, n) => { const s = K.shuffle(a); return n ? s.slice(0, n) : s[0]; }, pics: (...k) => k.flat().map(q => { const v = typeof q === 'string' ? V[q] : q; pic(K, v.i); return v; }), P: (v, px, py, s) => pimg(o.x, pic(K, (typeof v === 'string' ? V[v] : v).i), px, py, s),
      /* 特效 */ pop: (px, py, c = '#FFD23F', n = 12, sp = 160) => { for (let i = 0; i < n && fx.length < 240; i++) { const a = ri(0, TAU), v = ri(.4, 1) * sp; fx.push({x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .4, r: ri(2.5, 6), c: Array.isArray(c) ? c[i % c.length] : c, t: 0, l: ri(.5, .9)}); } }, fly: (s, px, py, c = '#22263A', z = 26) => tx.push({s, x: px, y: py, c, z, t: 0}),
      text: (s, px, py, z, c = '#22263A', al = 'center', st) => { const x = o.x; x.font = `800 ${z}px "PingFang TC","Noto Sans TC",system-ui,sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; if (st) { x.lineWidth = z * .2; x.lineJoin = 'round'; x.strokeStyle = st; x.strokeText(s, px, py); } x.fillStyle = c; x.fillText(s, px, py); },
      /* 立體圓角塊 */ tile: (px, py, w, h, r, c, d, lift = .1) => { if (w < 2 || h < 2) return; r = Math.min(r, w / 2, h / 2); const x = o.x, e = Math.min(w, h) * lift; x.fillStyle = d; rr(x, px, py, w, h, r); x.fill(); x.fillStyle = c; rr(x, px, py, w, h - e, r); x.fill(); x.fillStyle = 'rgba(255,255,255,.3)'; rr(x, px + w * .12, py + h * .08, w * .76, h * .16, h * .08); x.fill(); },
      bg: (a, b) => { const x = o.x, q = x.createLinearGradient(0, 0, 0, o.H); q.addColorStop(0, a); q.addColorStop(1, b); x.fillStyle = q; x.fillRect(0, 0, o.W, o.H); }, grid: (c, r, pad = 10, top = 0, bot = 0) => { const s = Math.floor(Math.min((o.W - pad * 2) / c, (o.H - pad * 2 - top - bot) / r)); return {s, x: (o.W - s * c) / 2, y: top + (o.H - top - bot - s * r) / 2}; },
      wide: () => o.W > o.H * 1.15, asmr: (k2, v, n) => S.asmr(k2, v || .7, 0, n || 0), tone: S.tone, buzz,
      win: (miss = 0, n = 5, s) => { if (over) return; over = 1; T().sfx('win'); if (s) g.say(s); for (let i = 0; i < 5; i++) g.later(() => g.pop(ri(.2, .8) * o.W, ri(.2, .6) * o.H, COL.map(c => c.c), 22, 240), i * 180); g.later(() => T().finish(miss, n), 1900); }, get over() { return over; }, draw: null, upd: null, find: null};
    fn(g); if (g.down) o.down = p => over || g.down(p); if (g.move) o.move = p => over || g.move(p); if (g.up) o.up = p => over || g.up(p); o.size = () => g.size && g.size(); if (g.click) o.root.onclick = e => { const b = e.target.closest('button'); b && !over && g.click(b.dataset, b); };
    o.loop((dt, t) => { const x = o.x; g.t = t; try { g.draw(dt, t); } catch (e) { if (!g.er) { g.er = e; console.error('hot', e); } } for (let i = fx.length; i--;) { const f = fx[i]; f.t += dt; f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t > f.l) { fx.splice(i, 1); continue; } x.globalAlpha = 1 - f.t / f.l; x.fillStyle = f.c; x.beginPath(); x.arc(f.x, f.y, f.r, 0, TAU); x.fill(); } x.globalAlpha = 1; for (let i = tx.length; i--;) { const f = tx[i]; f.t += dt; if (f.t > 1.1) { tx.splice(i, 1); continue; } x.globalAlpha = clamp(2.2 - f.t * 2, 0, 1); g.text(f.s, f.x, f.y - f.t * 46, f.z, f.c, 'center', '#fff'); } x.globalAlpha = 1; });
    window.__HT = g; }
  window.HOT = {def, V, COL, SV, LIST, TAU, clamp, lerp, ri, rr, nz, pic, go: () => { GX3.hot = LIST; }};
})();
