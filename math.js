/* 字遊小學堂・數學區：看圖數數 → 加減 → 直式 → 九九乘法 → 除法、分數
   練習（手寫或按鍵作答）、和豆豆比賽、列印練習單（附答案）。進度依學生各自存，並跟著雲端同步。 */
(function () {
  const $ = s => document.querySelector(s);
  const G = () => window.GAPI || {};
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const say = t => { try { G().speak && G().speak(t); } catch (e) {} };
  const sfx = (n, x) => { try { G().SFX && G().SFX[n] && G().SFX[n](x); } catch (e) {} };
  const IMG = k => (window.IM ? IM(k) : '');

  /* ---------- 學生、存檔 ---------- */
  const who = () => { try { return (G().who && G().who()) || {}; } catch (e) { return {}; } };
  const sname = () => who().name || '';
  const LSx = {get(k, d) { try { if (window.__ZY && __ZY.LS) return __ZY.LS.get(k, d); const v = localStorage.getItem('zyxt_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { if (window.__ZY && __ZY.LS) return __ZY.LS.set(k, v); localStorage.setItem('zyxt_' + k, JSON.stringify(v)); } catch (e) {} }};
  const mget = () => { const m = LSx.get('math_' + sname(), {}) || {}; m.stars = m.stars || {}; m.log = Array.isArray(m.log) ? m.log : Object.values(m.log || {}); return m; };
  const mset = m => { LSx.set('math_' + sname(), m); try { window.CLOUD && CLOUD.push && setTimeout(CLOUD.push, 800); } catch (e) {} };
  const guessLv = n => /哥哥|德德|wade/i.test(n) ? 'g2' : /妹妹|莓莓|evelyn/i.test(n) ? 'k5' : /evie|麻糬/i.test(n) ? 'k4' : 'k5';
  const myLv = () => { const m = mget(); return m.lv || guessLv(sname()); };

  /* ---------- 圖片素材（和課程同一套插畫） ---------- */
  const ITEMS = [{n: '蘋果', i: '1f34e', q: '個', e: 'apple', ep: 'apples'}, {n: '草莓', i: '1f353', q: '顆', e: 'strawberry', ep: 'strawberries'}, {n: '小鴨', i: '1f986', q: '隻', e: 'duck', ep: 'ducks'}, {n: '金魚', i: '1f420', q: '條', e: 'goldfish', ep: 'goldfish'}, {n: '星星', i: '2b50', q: '顆', e: 'star', ep: 'stars'},
    {n: '氣球', i: '1f388', q: '個', e: 'balloon', ep: 'balloons'}, {n: '小貓', i: '1f431', q: '隻', e: 'cat', ep: 'cats'}, {n: '花', i: '1f338', q: '朵', e: 'flower', ep: 'flowers'}, {n: '香蕉', i: '1f34c', q: '根', e: 'banana', ep: 'bananas'}, {n: '足球', i: '26bd', q: '顆', e: 'soccer ball', ep: 'soccer balls'},
    {n: '烏龜', i: '1f422', q: '隻', e: 'turtle', ep: 'turtles'}, {n: '小鳥', i: '1f426', q: '隻', e: 'bird', ep: 'birds'}, {n: '橘子', i: '1f34a', q: '顆', e: 'orange', ep: 'oranges'}, {n: '蛋糕', i: '1f382', q: '個', e: 'cake', ep: 'cakes'}, {n: '小狗', i: '1f436', q: '隻', e: 'puppy', ep: 'puppies'}];
  const en = (it, n) => n === 1 ? it.e : it.ep;
  /* 中文下面加英文 */
  const bi = (zh, e) => `${zh}<small class="mz-en">${e}</small>`;
  const ask = (zh, e, cls) => `<div class="mz-ask${cls ? ' ' + cls : ''}">${bi(zh, e)}</div>`;
  const pics = (it, n, cls) => { let h = '<span class="mz-pics ' + (cls || '') + '">'; for (let k = 0; k < n; k++) h += `<img src="${IMG(it.i)}" alt="" draggable="false"${k && k % 5 === 0 ? ' class="br5"' : ''}>`; return h + '</span>'; };
  const picsX = (it, n, x) => { let h = '<span class="mz-pics">'; for (let k = 0; k < n; k++) h += `<span class="mz-pw${k >= n - x ? ' gone' : ''}"><img src="${IMG(it.i)}" alt="" draggable="false"></span>`; return h + '</span>'; };
  const NAMES = [['德德', 'Wade'], ['莓莓', 'Evelyn'], ['墨墨', 'Momo'], ['麻糬', 'Evie']];

  /* ---------- 小插圖：時鐘、形狀、積木、分數 ---------- */
  function clockSVG(h, m, sz) { sz = sz || 200; let t = ''; for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; t += `<text x="${100 + 72 * Math.cos(a)}" y="${100 + 72 * Math.sin(a) + 7}" text-anchor="middle" font-size="19" font-weight="700" fill="#4A4E63" font-family="Fredoka,Arial">${i}</text>`; }
    let ticks = ''; for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 88 : 84; ticks += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 92 * Math.sin(a)}" y2="${100 - 92 * Math.cos(a)}" stroke="#B9B2A4" stroke-width="${i % 5 ? 1 : 2.4}"/>`; }
    const ha = ((h % 12) + m / 60) * 30 * Math.PI / 180, ma = m * 6 * Math.PI / 180;
    return `<svg class="mz-clock" viewBox="0 0 200 200" width="${sz}" height="${sz}"><circle cx="100" cy="100" r="96" fill="#FFFDF8" stroke="#D9CDB8" stroke-width="5"/>${ticks}${t}<line x1="100" y1="100" x2="${100 + 46 * Math.sin(ha)}" y2="${100 - 46 * Math.cos(ha)}" stroke="#3E4258" stroke-width="8" stroke-linecap="round"/><line x1="100" y1="100" x2="${100 + 70 * Math.sin(ma)}" y2="${100 - 70 * Math.cos(ma)}" stroke="#D9826B" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#3E4258"/></svg>`; }
  const SHAPES = {
    '圓形': c => `<circle cx="50" cy="50" r="38" fill="${c}"/>`, '三角形': c => `<path d="M50 12L90 86H10z" fill="${c}" stroke-linejoin="round"/>`,
    '正方形': c => `<rect x="15" y="15" width="70" height="70" rx="6" fill="${c}"/>`, '長方形': c => `<rect x="6" y="28" width="88" height="46" rx="6" fill="${c}"/>`};
  const SHAPE_EN = {'圓形': 'circle', '三角形': 'triangle', '正方形': 'square', '長方形': 'rectangle'};
  const SCOL = ['#E8A87C', '#85B79D', '#8DAED6', '#C9A0C9', '#E3C16F'];
  const shapeSVG = (k, c, sz) => `<svg viewBox="0 0 100 100" width="${sz || 96}" height="${sz || 96}">${SHAPES[k](c)}</svg>`;
  function blocksSVG(t, o) { const W = t * 26 + (o ? 18 + Math.ceil(o / 5) * 24 : 0); let s = `<svg class="mz-blk" viewBox="0 0 ${W} 132" width="${Math.min(W * 1.5, 520)}">`;
    for (let i = 0; i < t; i++) { s += `<rect x="${i * 26 + 2}" y="2" width="20" height="128" rx="3" fill="#8DAED6" stroke="#5F7FA8" stroke-width="1.5"/>`; for (let k = 1; k < 10; k++) s += `<line x1="${i * 26 + 2}" x2="${i * 26 + 22}" y1="${2 + k * 12.8}" y2="${2 + k * 12.8}" stroke="#5F7FA8" stroke-width="1"/>`; }
    for (let j = 0; j < o; j++) { const x = t * 26 + 18 + Math.floor(j / 5) * 24, y = 130 - 20 - (j % 5) * 22; s += `<rect x="${x}" y="${y}" width="18" height="18" rx="3" fill="#E8A87C" stroke="#B9774E" stroke-width="1.5"/>`; }
    return s + '</svg>'; }
  function pieSVG(n, k, sz) { sz = sz || 150; let s = `<svg viewBox="0 0 120 120" width="${sz}" height="${sz}">`; for (let i = 0; i < n; i++) { const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      s += `<path d="M60 60L${60 + 52 * Math.cos(a0)} ${60 + 52 * Math.sin(a0)}A52 52 0 ${1 / n > .5 ? 1 : 0} 1 ${60 + 52 * Math.cos(a1)} ${60 + 52 * Math.sin(a1)}Z" fill="${i < k ? '#E8A87C' : '#FFFDF8'}" stroke="#8A7A66" stroke-width="2"/>`; }
    return s + '</svg>'; }
  const fracH = (a, b) => `<span class="mz-frac"><i>${a}</i><i>${b}</i></span>`;
  const frame10 = n => `<span class="mz-f10">${Array.from({length: 10}, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

  /* ---------- 題目產生器 ----------
     q = {kind:'choice'|'h'|'v', q: 顯示的題目 HTML, say: 唸出來的話, ans: 正解（字串）, ch: [選項], chH: [選項 HTML], f: 欄位（橫式）, v:{a,b,op}（直式）} */
  const C = (q, say, ans, ch, chH, extra) => Object.assign({kind: 'choice', q, say, ans: String(ans), ch: ch.map(String), chH}, extra || {});
  const nearby = (a, lo, hi, n) => { const s = new Set([a]); let guard = 0; while (s.size < n && guard++ < 200) { const x = a + ri(-3, 3); if (x >= lo && x <= hi) s.add(x); } for (let x = lo; s.size < n && x <= hi; x++) s.add(x); return shuffle([...s]); };
  const H = (expr, ans, say, extra) => Object.assign({kind: 'h', q: expr, ans: String(ans), say}, extra || {});
  const V = (a, b, op) => { const r = op === '+' ? a + b : op === '-' ? a - b : a * b; return {kind: 'v', v: {a, b, op}, ans: String(r), say: a + {'+': '加', '-': '減', '×': '乘'}[op] + b}; };
  const box = '<b class="mz-box" data-f="0"></b>';
  const ops = {'+': '＋', '-': '－', '×': '×', '÷': '÷'};
  const eq = (a, op, b) => `<span class="mz-eq">${a} ${ops[op]} ${b} ＝ ${box}</span>`;

  const tH = (a, b) => b > 1 ? [`${a} × ${b - 1} ＝ ${a * (b - 1)}，再加一個 ${a}`, `${a} × ${b - 1} = ${a * (b - 1)}, then add one more ${a}`] : [`任何數乘以 1，還是它自己`, 'Any number times 1 stays the same'];
  /* 依單元給的提示（題目自己沒帶提示時用） */
  const HINT = {count: ['用手指一個一個點著數', 'Touch and count one by one'], clk: ['先看短針到哪裡，再看長針', 'Look at the short hand first, then the long hand'], fr: ['先數全部有幾份，再數塗顏色的有幾份', 'Count all the parts, then the colored parts'], fc: ['下面的數字一樣，比上面的就好', 'The bottoms match, so compare the tops'], cmp: ['開口要朝向比較大的數字', 'The open side faces the bigger number'], pv: ['十位是幾，就有幾個十', 'The tens digit tells how many tens'], a100: ['十位和十位算，個位和個位算', 'Tens with tens, ones with ones'], next: ['從最前面的數字開始，一個一個往下唸', 'Start at the first number and count up'], m10: ['數一數還有幾個空格', 'Count the empty boxes'], sub: ['數一數沒有劃掉的', 'Count the ones that are not crossed out'], fing: ['用手指幫忙數數看', 'Use your fingers to count'], big: ['數數的時候，後面才數到的比較大', 'The number you count later is bigger'], shape: ['數一數有幾個角、幾條邊', 'Count the corners and sides']};
  const HK = {c5: 'count', c10: 'count', c20: 'count', f5: 'count', more: 'count', ap: 'count', ap10: 'count', sp: 'sub', a10: 'fing', s10: 'fing', big: 'big', shape: 'shape', next5: 'next', next: 'next', m10: 'm10', clk: 'clk', clk5: 'clk', fr: 'fr', fc: 'fc', cmp: 'cmp', pv: 'pv', a100: 'a100'};
  const GEN = {
    count(max, min) { return () => { const it = pick(ITEMS), n = ri(min || 1, max); return C(`${ask(`有幾${it.q}${it.n}？`, `How many ${it.ep}?`)}${pics(it, n)}`, `有幾${it.q}${it.n}？`, n, nearby(n, 1, max, 3)); }; },
    findGroup(max) { return () => { const it = pick(ITEMS), n = ri(1, max); const ch = nearby(n, 1, max, 3); return C(ask(`哪一盒有 <b class="mz-n">${n}</b> ${it.q}${it.n}？`, `Which box has ${n} ${en(it, n)}?`), `哪一盒有${n}${it.q}${it.n}？`, n, ch, ch.map(x => pics(it, x, 'sm'))); }; },
    more() { return () => { const it = pick(ITEMS); let a = ri(1, 7), b = ri(1, 7); while (a === b) b = ri(1, 7); const big = a > b ? 'L' : 'R'; const less = Math.random() < .35;
      return C(ask(`哪一邊比較${less ? '少' : '多'}？`, `Which side has ${less ? 'fewer' : 'more'}?`), `哪一邊的${it.n}比較${less ? '少' : '多'}？`, less ? (big === 'L' ? 'R' : 'L') : big, ['L', 'R'], [pics(it, a, 'sm'), pics(it, b, 'sm')]); }; },
    shape() { return () => { const ks = Object.keys(SHAPES), k = pick(ks), ch = shuffle(ks).slice(0, 3); if (!ch.includes(k)) ch[ri(0, 2)] = k; const cs = shuffle(SCOL);
      return C(ask(`哪一個是<b>${k}</b>？`, `Which one is the <b>${SHAPE_EN[k]}</b>?`), `哪一個是${k}？`, k, ch, ch.map((x, i) => shapeSVG(x, cs[i]))); }; },
    next(max) { return () => { const s = ri(1, max - 3), miss = ri(0, 3); const seq = [s, s + 1, s + 2, s + 3]; const a = seq[miss];
      return C(`${ask('少了哪一個數字？', 'Which number is missing?')}<div class="mz-seq">${seq.map((x, i) => i === miss ? '<b class="mz-q">?</b>' : `<span>${x}</span>`).join('')}</div>`, '少了哪一個數字？', a, nearby(a, 1, max, 3)); }; },
    addPic(max) { return () => { const it = pick(ITEMS), a = ri(1, max - 1), b = ri(1, max - a); return C(`${ask(`${a} ${it.q}${it.n}，又來了 ${b} ${it.q}，一共幾${it.q}？`, `${a} ${en(it, a)}, and ${b} more come. How many in all?`)}<div class="mz-row">${pics(it, a, 'sm')}<span class="mz-op">＋</span>${pics(it, b, 'sm')}</div><div class="mz-eqs">${a} ＋ ${b} ＝ ？</div>`, `${a}${it.q}${it.n}，又來了${b}${it.q}，一共幾${it.q}？`, a + b, nearby(a + b, 1, max, 3)); }; },
    subPic(max) { return () => { const it = pick(ITEMS), a = ri(2, max), b = ri(1, a - 1); return C(`${ask(`有 ${a} ${it.q}${it.n}，拿走 ${b} ${it.q}，還剩幾${it.q}？`, `There are ${a} ${en(it, a)}. Take away ${b}. How many are left?`)}${picsX(it, a, b)}<div class="mz-eqs">${a} － ${b} ＝ ？</div>`, `有${a}${it.q}${it.n}，拿走${b}${it.q}，還剩幾${it.q}？`, a - b, nearby(a - b, 0, max, 3)); }; },
    make10() { return () => { const a = ri(1, 9); return C(`${ask(`${a} 和幾合起來是 10？`, `${a} and what make 10?`)}${frame10(a)}<div class="mz-eqs">${a} ＋ ？ ＝ 10</div>`, `${a}和幾合起來是十？`, 10 - a, nearby(10 - a, 1, 9, 3)); }; },
    bigger(max) { return () => { let a = ri(1, max), b = ri(1, max); while (a === b) b = ri(1, max); const sm = Math.random() < .3;
      return C(ask(`哪個數字比較${sm ? '小' : '大'}？`, `Which number is ${sm ? 'smaller' : 'bigger'}?`), `哪個數字比較${sm ? '小' : '大'}？`, sm ? Math.min(a, b) : Math.max(a, b), [a, b], [a, b].map(x => `<b class="mz-big">${x}</b>`)); }; },
    add20c() { return () => { let a = ri(2, 9), b = ri(2, 9); while (a + b < 11) { a = ri(2, 9); b = ri(2, 9); } { const x = Math.max(a, b), y = Math.min(a, b); return H(eq(a, '+', b), a + b, `${a}加${b}`, {hint: [`${x} 先加 ${10 - x} 湊成 10，再加 ${y - 10 + x}`, `Make 10 first: ${x} + ${10 - x}, then add ${y - 10 + x}`]}); } }; },
    sub20b() { return () => { const b = ri(2, 9), a = ri(11, b + 9); return H(eq(a, '-', b), a - b, `${a}減${b}`, {hint: [`先用 10 減 ${b}，剩下的再加 ${a - 10}`, `Take ${b} from 10 first, then add ${a - 10}`]}); }; },
    pv() { return () => { const t = ri(1, 9), o = ri(0, 9); return Math.random() < .5 ? H(`${ask(`${t} 個十和 ${o} 個一是多少？`, `${t} ten${t > 1 ? 's' : ''} and ${o} one${o === 1 ? '' : 's'} make what number?`)}${blocksSVG(t, o)}<span class="mz-eq">${box}</span>`, t * 10 + o, `${t}個十和${o}個一是多少？`)
      : H(`${ask(`${t * 10 + o} 裡面有幾個十？`, `How many tens are in ${t * 10 + o}?`)}<span class="mz-eq">${t * 10 + o} ＝ ${box} ${bi('個十', 'tens')} ${bi('和', 'and')} ${o} ${bi('個一', 'ones')}</span>`, t, `${t * 10 + o}裡面有幾個十？`); }; },
    add100() { return () => { const k = ri(0, 2); let a, b;
      if (k === 0) { a = ri(1, 8) * 10; b = ri(1, 9 - a / 10) * 10; } else if (k === 1) { a = ri(1, 9) * 10 + ri(0, 8); b = ri(1, 9 - (a % 10)); } else { a = ri(1, 8) * 10 + ri(0, 9); b = ri(1, 9 - Math.floor(a / 10)) * 10; }
      return Math.random() < .5 ? H(eq(a, '+', b), a + b, `${a}加${b}`) : H(eq(a + b, '-', b), a, `${a + b}減${b}`); }; },
    a10() { return () => { const a = ri(1, 9), b = ri(1, 10 - a); return H(eq(a, '+', b), a + b, `${a}加${b}`); }; },
    s10() { return () => { const a = ri(2, 10), b = ri(1, a); return H(eq(a, '-', b), a - b, `${a}減${b}`); }; },
    cmp(max) { return () => { let a = ri(1, max), b = Math.random() < .15 ? a : ri(1, max); const r = a > b ? '>' : a < b ? '<' : '=';
      return C(`${ask('圈圈裡要填什麼？', 'What goes in the circle?')}<div class="mz-eq">${a} <b class="mz-q o">?</b> ${b}</div>`, '圈圈裡要填什麼？', r, ['>', '<', '='], ['＞', '＜', '＝'].map(x => `<b class="mz-big">${x}</b>`)); }; },
    clock(step) { return () => { const h = ri(1, 12), m = step === 30 ? pick([0, 30]) : ri(0, 11) * 5; const lab = (h, m) => m === 0 ? `${h} 點` : m === 30 && step === 30 ? `${h} 點半` : `${h} 點 ${m} 分`;
      const H12 = x => ((x - 1 + 12) % 12) + 1; const cand = step === 30 ? [[h, 30 - m], [H12(h + 1), m], [H12(h - 1), m], [H12(h + 1), 30 - m]] : [[h, (m + 30) % 60], [H12(h + 1), m], [H12(h - 1), m], [m / 5 || 12, h * 5 % 60], [h, (m + 5) % 60]];
      const opts = [lab(h, m)]; shuffle(cand).forEach(([a, b]) => { const l = lab(a, b); if (opts.length < 3 && !opts.includes(l)) opts.push(l); });
      const enT = l => { const m = l.match(/(\d+) 點(半| (\d+) 分)?/); const hh = m[1], mm = m[2] === '半' ? 30 : m[3] ? +m[3] : 0; return hh + ':' + String(mm).padStart(2, '0'); }; const so = shuffle(opts);
      return C(`${ask('時鐘上是幾點？', 'What time is it?')}${clockSVG(h, m)}`, '時鐘上是幾點？', lab(h, m), so, so.map(l => `<b class="mz-clk">${bi(l, enT(l))}</b>`)); }; },
    vadd(da, db, carryOnly) { return () => { let a, b, g = 0; do { a = ri(10 ** (da - 1), 10 ** da - 1); b = ri(10 ** (db - 1), 10 ** db - 1); g++; } while (g < 99 && carryOnly && !String(a).split('').reverse().some((d, i) => +d + (+String(b).split('').reverse()[i] || 0) >= 10)); return V(a, b, '+'); }; },
    vsub(da, db, borrowOnly) { return () => { let a, b, g = 0; do { a = ri(10 ** (da - 1) + 1, 10 ** da - 1); b = ri(10 ** (db - 1), Math.min(a - 1, 10 ** db - 1)); g++; } while (g < 99 && (b < 1 || (borrowOnly && !String(a).split('').reverse().some((d, i) => +d < (+String(b).split('').reverse()[i] || 0))))); return V(a, b, '-'); }; },
    vmul(da) { return () => V(ri(10 ** (da - 1) + 1, 10 ** da - 1), ri(2, 9), '×'); },
    times(set) { return () => { const a = pick(set), b = ri(1, 9); return Math.random() < .5 ? H(eq(a, '×', b), a * b, `${a}乘${b}`, {hint: tH(a, b)}) : H(eq(b, '×', a), a * b, `${b}乘${a}`, {hint: tH(b, a)}); }; },
    timesMiss(set) { return () => { const a = pick(set), b = ri(2, 9); return H(`<span class="mz-eq">${a} × ${box} ＝ ${a * b}</span>`, b, `${a}乘多少等於${a * b}？`, {hint: [`背背看 ${a} 的乘法，背到 ${a * b} 停下來`, `Say the ${a} times table until you reach ${a * b}`]}); }; },
    mulPic() { return () => { const it = pick(ITEMS), g = ri(2, 5), e = ri(2, 5); let grp = ''; for (let i = 0; i < g; i++) grp += `<span class="mz-plate">${pics(it, e, 'xs')}</span>`;
      return H(`${ask(`${g} 盤，每盤 ${e} ${it.q}${it.n}，一共幾${it.q}？`, `${g} plates with ${e} ${en(it, e)} on each plate. How many in all?`)}<div class="mz-row wrap">${grp}</div><span class="mz-eq">${e} × ${g} ＝ ${box}</span>`, e * g, `${g}盤，每盤${e}${it.q}${it.n}，一共幾${it.q}？`, {hint: [`${e} 個 ${e} 個數，數 ${g} 次`, `Count by ${e}s, ${g} times`]}); }; },
    miss(max) { return () => { const a = ri(2, max - 2), b = ri(1, max - a); return Math.random() < .5 ? H(`<span class="mz-eq">${a} ＋ ${box} ＝ ${a + b}</span>`, b, `${a}加多少等於${a + b}？`, {hint: [`從 ${a} 數到 ${a + b}，數了幾個？`, `Count from ${a} up to ${a + b}. How many steps?`]}) : H(`<span class="mz-eq">${box} － ${b} ＝ ${a}</span>`, a + b, `多少減${b}等於${a}？`, {hint: [`拿走 ${b} 還有 ${a}，把它們加回去`, `${b} were taken and ${a} are left. Add them back.`]}); }; },
    word(kind) { return () => { const [[A, Ae], [B, Be]] = shuffle(NAMES); let a, b, t, te, r;
      if (kind === 'as') { const k = ri(0, 3); a = ri(25, 89); b = ri(11, k % 2 ? a - 5 : 99 - a);
        t = [`${A}有 ${a} 張貼紙，${B}又送他 ${b} 張，${A}現在有幾張？`, `${A}有 ${a} 顆彈珠，送給${B} ${b} 顆，還剩幾顆？`, `${A}跳繩跳了 ${a} 下，${B}比${A}多跳 ${b} 下，${B}跳了幾下？`, `書架上有 ${a} 本書，借走了 ${b} 本，還有幾本？`][k];
        te = [`${Ae} has ${a} stickers. ${Be} gives ${Ae} ${b} more. How many stickers does ${Ae} have now?`, `${Ae} has ${a} marbles and gives ${Be} ${b} of them. How many marbles are left?`, `${Ae} jumped rope ${a} times. ${Be} jumped ${b} more times than ${Ae}. How many times did ${Be} jump?`, `There are ${a} books on the shelf. ${b} books are borrowed. How many books are still there?`][k]; r = k % 2 ? a - b : a + b; }
      else if (kind === 'm') { const k = ri(0, 2); a = ri(2, 9); b = ri(2, 9); t = [`一盒有 ${a} 枝鉛筆，${b} 盒一共有幾枝？`, `一張貼紙 ${a} 元，${A}買了 ${b} 張，要付幾元？`, `每輛腳踏車有 2 個輪子，${b} 輛有幾個輪子？`][k];
        te = [`One box has ${a} pencils. How many pencils are in ${b} boxes?`, `One sticker costs ${a} dollars. ${Ae} buys ${b} stickers. How many dollars does ${Ae} pay?`, `A bike has 2 wheels. How many wheels do ${b} bikes have?`][k]; r = k === 2 ? 2 * b : a * b; }
      else { const k = ri(0, 1); b = ri(2, 9); r = ri(2, 9); a = b * r; t = [`${a} 顆糖果平分給 ${b} 個小朋友，每人幾顆？`, `${a} 個餅乾，每盒裝 ${b} 個，可以裝幾盒？`][k];
        te = [`${a} candies are shared equally among ${b} kids. How many candies does each kid get?`, `There are ${a} cookies. Each box holds ${b} cookies. How many boxes can be filled?`][k]; }
      return H(`${ask(t, te, 'mz-wp')}<span class="mz-eq">${bi('答：', 'Answer:')}${box}</span>`, r, t, {hint: kind === 'as' ? ['想想看：變多用加法，變少用減法', 'More? Add. Fewer? Subtract.'] : kind === 'm' ? ['每一份一樣多，可以用乘法', 'Equal groups? Multiply.'] : [`想想看：${b} 乘以多少等於 ${a}？`, `Think: ${b} times what makes ${a}?`]}); }; },
    div() { return () => { const b = ri(2, 9), r = ri(1, 9); return H(eq(b * r, '÷', b), r, `${b * r}除以${b}`, {hint: [`想想看：${b} 乘以多少等於 ${b * r}？`, `Think: ${b} times what makes ${b * r}?`]}); }; },
    divR() { return () => { const b = ri(2, 9), q = ri(1, 9), m = ri(1, b - 1), a = b * q + m; return H(`<span class="mz-eq">${a} ÷ ${b} ＝ <b class="mz-box" data-f="0"></b> ${bi('餘', 'R')} <b class="mz-box" data-f="1"></b></span>`, `${q},${m}`, `${a}除以${b}，商多少，餘多少？`, {two: 1, hint: [`${b} 乘以多少最接近 ${a}，又不會超過？剩下的就是餘數`, `What times ${b} is closest to ${a} without going over? The rest is the remainder.`]}); }; },
    frac() { return () => { const n = pick([2, 3, 4, 5, 6, 8]), k = ri(1, n - 1); const cand = [`${n - k}/${n}`, `${k}/${n + 1}`, `${k}/${n - 1}`, `${Math.min(n - 1, k + 1)}/${n}`, `${Math.max(1, k - 1)}/${n}`, `${n}/${k}`];
      const ch = [`${k}/${n}`]; shuffle(cand).forEach(c => { const [x, y] = c.split('/').map(Number); if (ch.length < 3 && !ch.includes(c) && y >= 2 && x >= 1) ch.push(c); });
      const sh = shuffle(ch); return C(`${ask('塗顏色的部分是幾分之幾？', 'What fraction is colored?')}${pieSVG(n, k)}`, '塗顏色的部分是幾分之幾？', `${k}/${n}`, sh, sh.map(x => fracH(...x.split('/')))); }; },
    fcmp() { return () => { const n = pick([4, 5, 6, 8, 10]); let a = ri(1, n - 1), b = ri(1, n - 1); while (a === b) b = ri(1, n - 1); return C(ask('哪一個比較大？', 'Which one is bigger?'), '哪一個分數比較大？', `${Math.max(a, b)}/${n}`, [`${a}/${n}`, `${b}/${n}`], [fracH(a, n), fracH(b, n)]); }; }
  };

  /* ---------- 各級主題（依臺灣國小數學進度安排） ---------- */
  const LV = [
    {k: 'k4', e: 'Pre-K', name: '中班', c: '#D99A73', t: [['c5', '數一數 1–5', '1·2·3', GEN.count(5)], ['f5', '找一找', '●●', GEN.findGroup(5)], ['more', '哪邊比較多', '多少', GEN.more()], ['shape', '認識形狀', '△□', GEN.shape()], ['c10', '數一數 1–10', '10', GEN.count(10)], ['next5', '少了哪個數', '1 _ 3', GEN.next(10)]]},
    {k: 'k5', e: 'Kindergarten', name: '大班', c: '#7EAE8E', t: [['c10', '數一數 1–10', '10', GEN.count(10)], ['c20', '數一數 1–20', '20', GEN.count(20, 8)], ['next', '數字排隊', '5 _ 7', GEN.next(20)], ['big', '哪個比較大', '7 > 3', GEN.bigger(20)], ['ap', '合起來', '2＋1', GEN.addPic(5)], ['sp', '拿走了', '3－1', GEN.subPic(5)], ['ap10', '合起來（10 以內）', '4＋5', GEN.addPic(10)], ['m10', '湊成 10', '7＋3', GEN.make10()]]},
    {k: 'g1', e: 'Grade 1', name: '一年級', c: '#7C9FCB', t: [['a10', '10 以內的加法', '3＋4', GEN.a10()], ['s10', '10 以內的減法', '9－5', GEN.s10()], ['a20', '進位加法', '8＋5', GEN.add20c()], ['s20', '退位減法', '13－6', GEN.sub20b()], ['pv', '幾個十幾個一', '十 一', GEN.pv()], ['a100', '100 以內加減', '40＋30', GEN.add100()], ['cmp', '比大小', '＞＜', GEN.cmp(100)], ['clk', '認識時鐘', '3:30', GEN.clock(30)], ['miss1', '填填看', '4＋□', GEN.miss(20)]]},
    {k: 'g2', e: 'Grade 2', name: '二年級', c: '#A28CC4', t: [['va', '直式加法（進位）', '直式＋', GEN.vadd(2, 2, true)], ['vs', '直式減法（退位）', '直式－', GEN.vsub(2, 2, true)], ['wp', '加減應用題', '應用題', GEN.word('as')], ['x2548', '乘法 2、5、4、8', '×2 ×5', GEN.times([2, 5, 4, 8])], ['x3697', '乘法 3、6、9、7', '×3 ×6', GEN.times([3, 6, 9, 7])], ['mp', '看圖學乘法', '3×4', GEN.mulPic()], ['x99', '九九乘法大挑戰', '9×9', GEN.times([2, 3, 4, 5, 6, 7, 8, 9])], ['xm', '乘法填空', '6×□', GEN.timesMiss([2, 3, 4, 5, 6, 7, 8, 9])], ['va3', '三位數加法', '百＋', GEN.vadd(3, 3, true)], ['vs3', '三位數減法', '百－', GEN.vsub(3, 3, true)], ['clk5', '幾點幾分', '8:25', GEN.clock(5)], ['wm', '乘法應用題', '應用題', GEN.word('m')]]},
    {k: 'g3', e: 'Grade 3', name: '三年級', c: '#C98C9B', t: [['vm', '二位數×一位數', '直式×', GEN.vmul(2)], ['vm3', '三位數×一位數', '百×', GEN.vmul(3)], ['d', '除法', '24÷6', GEN.div()], ['dr', '有餘數的除法', '餘數', GEN.divR()], ['va4', '四位數加法', '千＋', GEN.vadd(4, 4, true)], ['vs4', '四位數減法', '千－', GEN.vsub(4, 4, true)], ['fr', '認識分數', '¼', GEN.frac()], ['fc', '分數比大小', '⅖ ⅗', GEN.fcmp()], ['wd', '除法應用題', '應用題', GEN.word('d')]]}];
  const TE = {c5: 'Count 1–5', f5: 'Find the group', more: 'Which has more?', shape: 'Shapes', c10: 'Count 1–10', next5: 'Missing number', c20: 'Count 1–20', next: 'Number order', big: 'Which is bigger?', ap: 'Put together', sp: 'Take away', ap10: 'Put together (to 10)', m10: 'Make 10',
    a10: 'Adding within 10', s10: 'Subtracting within 10', a20: 'Adding with regrouping', s20: 'Subtracting with regrouping', pv: 'Tens and ones', a100: 'Add & subtract to 100', cmp: 'Compare numbers', clk: 'Telling time', miss1: 'Fill in the blank',
    va: 'Column addition (carrying)', vs: 'Column subtraction (borrowing)', wp: 'Word problems (+ −)', x2548: 'Times tables 2, 5, 4, 8', x3697: 'Times tables 3, 6, 9, 7', mp: 'Picture multiplication', x99: 'Times tables challenge', xm: 'Multiplication fill-in', va3: '3-digit addition', vs3: '3-digit subtraction', clk5: 'Time to 5 minutes', wm: 'Word problems (×)',
    vm: '2-digit × 1-digit', vm3: '3-digit × 1-digit', d: 'Division', dr: 'Division with remainders', va4: '4-digit addition', vs4: '4-digit subtraction', fr: 'Fractions', fc: 'Compare fractions', wd: 'Word problems (÷)'};
  const TOP = {}; LV.forEach(l => l.t.forEach(t => { TOP[l.k + '-' + t[0]] = {id: l.k + '-' + t[0], lv: l, name: t[1], en: TE[t[0]] || '', ic: t[2], gen: t[3]}; }));
  const lvOf = k => LV.find(l => l.k === k) || LV[1];
  const little = lk => lk === 'k4' || lk === 'k5';

  /* ---------- 數學區首頁 ---------- */
  let hubLv = null;
  function renderHub(box) {
    if (!box) return; const m = mget(); const lk = hubLv || myLv(); const L = lvOf(lk); const st = m.stars;
    const tops = L.t.map(t => TOP[L.k + '-' + t[0]]); const nx = tops.find(t => (st[t.id] || 0) < 3) || tops[0];
    const card = t => { const s = st[t.id] || 0; return `<button class="mz-card ${s ? 'done' : ''}" data-t="${t.id}" style="--c:${L.c}"><span class="mz-ic">${esc(t.ic)}</span><b>${bi(esc(t.name), esc(t.en))}</b><small>${'★'.repeat(s)}<i>${'☆'.repeat(3 - s)}</i></small></button>`; };
    const recent = m.log.slice(-6).reverse();
    box.innerHTML = `<div class="mz-hub" style="--c:${L.c}">
      <div class="mz-lvls">${LV.map(l => `<button class="mz-lv ${l.k === lk ? 'on' : ''}" data-lv="${l.k}" style="--c:${l.c}">${bi(l.name, l.e)}${l.k === myLv() ? '<i>我的 Mine</i>' : ''}</button>`).join('')}</div>
      ${lk !== myLv() ? `<div class="mz-setlv"><span>${bi(`現在看的是${L.name}`, `Looking at ${L.e}`)}</span><button data-setlv="${lk}">${bi('設成我的程度', 'Make this my level')}</button></div>` : ''}
      <div class="mz-acts"><button class="mz-go" data-t="${nx.id}"><small>今天的練習 · Today's practice</small><b>${bi(esc(nx.name), esc(nx.en))}</b><span>開始 10 題 Start ▶</span></button>
        <button class="mz-pk" data-pk="1"><span class="mz-pkdou">${window.Dou ? Dou.svg('run') : '<svg viewBox="0 0 200 200"><use href="#dou"/></svg>'}</span><b>${bi('和豆豆比賽', 'Race Dou Dou')}</b><small>${bi('誰先答對 10 題？', 'Who gets 10 right first?')}</small></button>
        <button class="mz-pr" data-print="1"><svg class="ico"><use href="#i-pencil"/></svg><b>${bi('列印練習單', 'Print a worksheet')}</b><small>${bi('A4・附答案', 'A4 · answer key')}</small></button></div>
      <div class="mz-grid">${tops.map(card).join('')}</div>
      ${recent.length ? `<div class="mz-recent"><h4>${bi('最近的練習', 'Recent practice')}</h4>${recent.map(r => { const T = TOP[r.id]; return `<div><span>${esc(r.d || '')}</span><b>${T ? bi(esc(T.lv.name + '・' + T.name), esc(T.lv.e + ' · ' + T.en)) : esc(r.id)}</b><em>${r.pk ? (r.win ? bi('贏了豆豆', 'Beat Dou Dou') : bi('和豆豆比賽', 'Raced Dou Dou')) : bi(`答對 ${r.ok}/${r.n}`, `${r.ok}/${r.n} correct`)}</em><i>${'★'.repeat(r.s || 0)}</i></div>`; }).join('')}</div>` : ''}
      </div>`;
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.lv) { hubLv = b.dataset.lv; renderHub(box); return; }
      if (b.dataset.setlv) { const mm = mget(); mm.lv = b.dataset.setlv; mset(mm); sfx('ok'); return renderHub(box); }
      if (b.dataset.t) return open(b.dataset.t); if (b.dataset.pk) return openPK(lk); if (b.dataset.print) return printPanel(lk); };
  }

  /* ---------- 練習畫面 ---------- */
  let S = null, T0 = [];
  const later = (f, ms) => { const t = setTimeout(f, ms); T0.push(t); return t; };
  const clearT = () => { T0.forEach(t => { clearTimeout(t); clearInterval(t); }); T0 = []; };
  const room = () => !!(window.CP && CP.inRoom());
  function ov() { const o = mkOv(); if (window.CP) CP.place(o, 'math'); return o; }
  function mkOv() { let o = $('#mathOv'); if (o) return o; o = document.createElement('div'); o.id = 'mathOv';
    o.innerHTML = `<div class="mo-bar"><button class="mo-x" aria-label="離開">✕</button><b class="mo-t"></b><span class="mo-dots"></span><button class="mo-say" aria-label="再唸一次"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg></button></div><div class="mo-race hide"></div><div class="mo-main"><div class="mo-q"></div><div class="mo-in"></div></div><div class="mo-dou">${window.Dou ? Dou.svg('run') : ''}</div><div class="mo-msg"></div>`;
    document.body.appendChild(o); o.querySelector('.mo-x').onclick = close; o.querySelector('.mo-say').onclick = () => S && S.q && say(S.q.say || ''); return o; }
  function close() { clearT(); S = null; document.removeEventListener('keydown', onKey); const o = $('#mathOv'); if (o) o.classList.remove('on'); document.documentElement.classList.remove('mz-lock'); try { speechSynthesis.cancel(); } catch (e) {} renderHub($('#mzBox')); }
  function dou(k) { const d = $('#mathOv .mo-dou'); if (d && window.Dou) Dou.play(d, k, k === 'cheer' ? 0 : 1300); }
  function msg(t, cls) { const e = $('#mathOv .mo-msg'); if (!e) return; e.className = 'mo-msg ' + (cls || ''); e.innerHTML = Array.isArray(t) ? bi(esc(t[0]), esc(t[1])) : esc(t); void e.offsetWidth; e.classList.add('on'); }
  function open(id, race) {
    const T = TOP[id]; if (!T || (window.CP && CP.take('math', id))) return; clearT(); const o = ov(); o.classList.add('on'); if (!room()) document.documentElement.classList.add('mz-lock'); o.style.setProperty('--c', T.lv.c);
    S = {T, n: race ? 999 : 10, i: 0, ok: 0, miss: 0, race: race || null, tries: 0, mode: room() ? 'key' : LSx.get('math_in', 'pad')};
    o.querySelector('.mo-t').innerHTML = bi(esc((race ? '和豆豆比賽・' : '') + T.lv.name + '・' + T.name), esc((race ? 'Race · ' : '') + T.lv.e + ' · ' + T.en)); o.querySelector('.mo-race').classList.toggle('hide', !race);
    document.removeEventListener('keydown', onKey); document.addEventListener('keydown', onKey); dou('run'); nextQ();
  }
  function dots() { const d = $('#mathOv .mo-dots'); if (!d) return; if (S.race) { d.textContent = ''; return; } d.innerHTML = Array.from({length: S.n}, (_, i) => `<i class="${i < S.i ? (S.res && S.res[i] ? 'ok' : 'x') : i === S.i ? 'cur' : ''}"></i>`).join(''); }
  function nextQ() {
    if (!S) return; if (!S.race && S.i >= S.n) return finish();
    let q, g = 0; const key = q => (q.q || '') + JSON.stringify(q.v || '') + (q.q && !/\d/.test(q.q) ? q.ans + (q.chH || q.ch || []).join('') : ''); S.seen = S.seen || []; do { q = S.T.gen(); g++; } while (g < 40 && S.seen.includes(key(q))); // 同一回不出一樣的題目
    S.seen.push(key(q)); if (S.race) S.seen = S.seen.slice(-12); S.q = q; S.okc = null; S.tries = 0; S.f = 0; S.vals = q.two ? ['', ''] : ['']; dots(); if (window.CP) CP.wipe();
    const qe = $('#mathOv .mo-q'), ie = $('#mathOv .mo-in'); const main = $('#mathOv .mo-main'); main.dataset.k = q.kind;
    if (q.kind === 'choice') { qe.innerHTML = q.q; ie.innerHTML = `<div class="mz-chs n${q.ch.length}">${q.ch.map((c, i) => `<button class="mz-ch" data-c="${esc(c)}">${q.chH ? q.chH[i] : `<b>${esc(c)}</b>`}</button>`).join('')}</div>`;
      ie.onclick = e => { const b = e.target.closest('.mz-ch'); if (b && !b.disabled) checkChoice(b); }; }
    else { qe.innerHTML = q.kind === 'v' ? vHTML(q) : q.q; ie.innerHTML = inputHTML(); bindInput(ie); paint(); }
    if (little(S.T.lv.k) || /mz-wp/.test(q.q || '')) later(() => say(q.say), 250);
  }
  /* 直式：上面兩列數字＋答案列；加法、乘法上方有進位格；減法每個數字上面有借位格，點了就能寫（14 或 10 都可以，不算分），寫了下面的數字會劃掉 */
  function vHTML(q) { const {a, b, op} = q.v; const A = String(a), B = String(b); const W = Math.max(A.length, B.length + (op === '-' ? 0 : 0)) + (op === '-' ? 0 : 1);
    S.bb = null; const cols = Math.max(W, String(q.ans).length); q.cols = cols; const pad = (s, c) => Array(c - s.length).fill('').concat(s.split(''));
    const ra = pad(A, cols), rb = pad(B, cols); let h = `<div class="mz-v" style="--n:${cols + 1}">`;
    h += '<span></span>' + ra.map((d, i) => op === '-' ? (d ? `<button class="mz-bb" data-bb="${i}" aria-label="借位格"></button>` : '<span></span>') : i < cols - 1 && (d || rb[i]) ? `<button class="mz-bb cy" data-bb="${i}" aria-label="進位格"></button>` : '<span></span>').join('');
    h += '<span></span>' + ra.map((d, i) => d ? `<b class="mz-d ${op === '-' ? 'bw' : ''}" data-bw="${i}">${d}</b>` : '<span></span>').join('');
    h += `<b class="mz-d op">${ops[op]}</b>` + rb.map(d => d ? `<b class="mz-d">${d}</b>` : '<span></span>').join('');
    h += `<i class="mz-ln"></i><span></span>` + Array.from({length: cols}, (_, i) => `<b class="mz-cell" data-c="${i}"></b>`).join('');
    return h + '</div><div class="mz-vtip">' + (op === '-' ? bi('不夠減？點上面的格子，寫借位後的數字', 'Need to borrow? Tap a box on top and write the new number.') : bi('要進位？點上面的格子，寫進位的數字', 'Need to carry? Tap a box on top and write the number.')) + '</div>'; }
  const PADH = '把答案寫在這裡<small class="mz-en">Write your answer here</small>';
  function inputHTML() { const pad = S.mode === 'pad';
    return `${room() ? '' : `<div class="mz-tabs"><button data-m="pad" class="${pad ? 'on' : ''}">手寫 Write</button><button data-m="key" class="${pad ? '' : 'on'}">按鍵 Keypad</button></div>`}
      ${pad ? `<div class="mz-padw"><canvas class="mz-pad" width="1000" height="500"></canvas><span class="mz-padh">${PADH}</span></div>` : `<div class="mz-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="0" class="z">0</button></div>`}
      <div class="mz-btns"><button class="mz-del" data-k="del">${bi('擦掉', 'Erase')}</button><button class="mz-ok" data-k="ok">${bi('好了 ✓', 'Done')}</button></div>`; }
  function bindInput(ie) {
    ie.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { S.mode = b.dataset.m; LSx.set('math_in', S.mode); ie.innerHTML = inputHTML(); bindInput(ie); return; }
      const k = b.dataset.k; if (k === 'del') del(); else if (k === 'ok') submit(); else if (k != null) put(k); };
    const qe = $('#mathOv .mo-q'); qe.onclick = e => { const c = e.target.closest('.mz-cell'); if (c) { S.bb = null; S.f = +c.dataset.c; paint(); return; } const bx = e.target.closest('.mz-box'); if (bx) { S.f = +bx.dataset.f; paint(); return; }
      const bw = e.target.closest('.mz-bb,.mz-d.bw'); if (bw && !S.lock) { S.bb = +(bw.dataset.bb || bw.dataset.bw); S.bbNew = 1; sfx('pop'); paint(); } };
    const cv = ie.querySelector('.mz-pad'); if (cv) padInit(cv);
  }
  /* 手寫板 */
  function padInit(cv) { const ctx = cv.getContext('2d'); let strokes = [], curS = null, tm = 0;
    const P = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    const draw = () => { ctx.clearRect(0, 0, cv.width, cv.height); ctx.lineWidth = 26; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#3E4258'; strokes.forEach(s => { ctx.beginPath(); s.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (s.length === 1) ctx.lineTo(s[0][0] + .1, s[0][1]); ctx.stroke(); }); };
    const done = () => { if (!strokes.length) return; const ds = window.MathRec ? (MathRec.recognizeMany ? MathRec.recognizeMany(strokes) : [MathRec.recognize(strokes)].filter(Boolean).map(r => r.d)) : []; strokes = []; draw(); cv.parentNode.classList.remove('ink');
      if (ds.length) { putMany(ds.map(String)); const h = cv.parentNode.querySelector('.mz-padh'); if (h) { h.textContent = ds.join(''); h.classList.add('got'); setTimeout(() => { h.innerHTML = PADH; h.classList.remove('got'); }, 800); } } };
    cv.onpointerdown = e => { e.preventDefault(); clearTimeout(tm); try { cv.setPointerCapture(e.pointerId); } catch (x) {} curS = [P(e)]; strokes.push(curS); cv.parentNode.classList.add('ink'); draw(); };
    cv.onpointermove = e => { if (!curS) return; e.preventDefault(); curS.push(P(e)); draw(); };
    cv.onpointerup = cv.onpointercancel = () => { if (!curS) return; curS = null; clearTimeout(tm); tm = setTimeout(done, 900); T0.push(tm); };
  }
  /* 作答欄 */
  const bbEl = i => document.querySelector(`#mathOv .mz-bb[data-bb="${i}"]`);
  /* 借位格：最左邊只會有一位數；其他格先寫 1 就等第二位（10～18），寫完自動回到答案格 */
  function putBB(t) { const b = bbEl(S.bb); if (!b) { S.bb = null; return; } const v = (S.bbNew ? '' : b.textContent) + t; b.textContent = v.slice(0, 2); S.bbNew = 0; const left = !bbEl(S.bb - 1) || S.q.v.op !== '-'; if (left) b.textContent = b.textContent.slice(0, 1); if (v.length > 1 || left || v !== '1') { S.bb = null; if (S.cells) { const e = S.cells.lastIndexOf(''); if (e >= 0) S.f = e; } } paint(); }
  function putMany(ds) { if (!S || !S.q) return; if (S.q.kind === 'v' && S.bb != null) { if (!S.lock) { sfx('tick'); putBB(ds.join('')); } return; } if (S.q.kind === 'v') ds.slice().reverse().forEach(put); else ds.forEach(put); }
  function put(d) { if (!S || !S.q || S.lock) return; sfx('tick'); const q = S.q; if (q.kind === 'v' && S.bb != null) return putBB(d);
    if (q.kind === 'v') { if (!S.cells) S.cells = Array(q.cols).fill(''); if (S.f == null || S.f < 0 || S.f >= q.cols) S.f = q.cols - 1; S.cells[S.f] = d; let n = S.f - 1; while (S.okc && n > 0 && S.okc[n] && S.okc[n] === S.cells[n]) n--; S.f = Math.max(0, n); }
    else { const v = S.vals[S.f] || ''; if (v.length >= 5) return; S.vals[S.f] = (v === '0' ? '' : v) + d; }
    paint(); }
  function del() { if (!S || S.lock) return; const q = S.q; if (q.kind === 'v' && S.bb != null) { const b = bbEl(S.bb); if (b) b.textContent = ''; S.bbNew = 1; return paint(); } if (q.kind === 'v') { if (!S.cells) return; let i = S.f; if (!S.cells[i]) i = Math.min(q.cols - 1, i + 1); S.cells[i] = ''; S.f = i; } else { S.vals[S.f] = (S.vals[S.f] || '').slice(0, -1); if (!S.vals[S.f] && S.f > 0) S.f--; } paint(); }
  function paint() { const q = S.q; if (!q) return;
    if (q.kind === 'v') { if (!S.cells) { S.cells = Array(q.cols).fill(''); S.f = q.cols - 1; } document.querySelectorAll('#mathOv .mz-cell').forEach((c, i) => { c.textContent = S.cells[i] || ''; c.classList.toggle('right', !!(S.okc && S.okc[i] && S.okc[i] === S.cells[i])); c.classList.toggle('foc', i === S.f && S.bb == null && !S.lock); });
      document.querySelectorAll('#mathOv .mz-bb').forEach(b => { const i = +b.dataset.bb; b.classList.toggle('foc', i === S.bb && !S.lock); const d = document.querySelector(`#mathOv .mz-d[data-bw="${i}"]`); if (d && q.v.op === '-') d.classList.toggle('bwon', !!b.textContent && b.textContent !== d.textContent); }); }
    else document.querySelectorAll('#mathOv .mz-box').forEach(b => { const f = +b.dataset.f; b.textContent = S.vals[f] || ''; b.classList.toggle('foc', f === S.f && !S.lock); }); }
  const answerOf = () => { const q = S.q; if (q.kind === 'v') { const parts = (S.cells || []); const first = parts.findIndex(x => x !== ''); if (first < 0) return ''; const tail = parts.slice(first); if (tail.some(x => x === '')) return null; return String(+tail.join('')); } return S.vals.map(v => v === '' ? '' : String(+v)).join(','); };
  function submit() { if (!S || S.lock) return; const a = answerOf(); if (a === null) { msg(['中間還有空格喔', 'There is a blank in the middle'], 'warn'); return; } if (a === '' || /(^,|,$)/.test(a)) { msg(['先寫答案喔', 'Write your answer first'], 'warn'); return; } judge(a === S.q.ans); }
  function checkChoice(b) { const ok = b.dataset.c === S.q.ans; if (ok) b.classList.add('good'); else { b.classList.add('bad'); b.disabled = true; } judge(ok, b); }
  function judge(ok, el) { const q = S.q;
    if (ok) { if (!S.tries) S.ok++; (S.res = S.res || [])[S.i] = !S.tries; sfx(S.tries ? 'ok' : 'star'); dou('clap'); msg(pick(S.tries ? [['對了！', 'Right!'], ['答對了！', 'Correct!']] : [['太棒了！', 'Awesome!'], ['答對了！', 'Correct!'], ['好厲害！', 'Amazing!'], ['完全正確！', 'Perfect!']]), 'good'); S.lock = true; markRight(true);
      if (S.race) { S.race.me++; race(); if (S.race.me >= 10) return later(() => raceEnd(true), 900); } S.i++; later(() => { S.lock = false; S.cells = null; nextQ(); }, 1000); return; }
    S.tries++; sfx('bad'); dou('comfort');
    if (S.tries === 1) { if (!S.race) S.miss++; msg(q.kind === 'choice' ? ['再看看別的', 'Try another one'] : ['再想一想，再寫一次', 'Think again and try once more'], 'bad'); const qe = $('#mathOv .mo-q'); qe.classList.remove('shake'); void qe.offsetWidth; qe.classList.add('shake');
      if (q.kind !== 'choice') { if (q.kind === 'v') vFix(q); else { S.vals = S.vals.map(() => ''); S.f = 0; } paint(); } tip(q.vh || q.hint || HINT[HK[S.T.id.split('-')[1]]]); return; }
    if (S.race) { msg(['答案是 ' + q.ans.replace(',', ' 餘 '), 'The answer is ' + q.ans.replace(',', ' R ')], 'bad'); S.lock = true; markRight(false); if (q.kind === 'v') vShow(q); S.i++; later(() => { S.lock = false; S.cells = null; nextQ(); }, 1600); return; }
    (S.res = S.res || [])[S.i] = false; S.lock = true; markRight(false); if (q.kind === 'v') vShow(q); msg(['正確答案是 ' + (q.kind === 'choice' && q.chH ? '綠色的那個' : q.ans.replace(',', ' 餘 ')), 'The answer is ' + (q.kind === 'choice' && q.chH ? 'the green one' : q.ans.replace(',', ' R '))], 'bad');
    const ie = $('#mathOv .mo-in'); if (q.kind !== 'choice') { ie.querySelector('.mz-btns').innerHTML = `<button class="mz-ok" data-k="nx">${bi('知道了，下一題 ➜', 'Got it — next ➜')}</button>`; ie.onclick = e => { if (e.target.closest('[data-k="nx"]')) { S.i++; S.lock = false; S.cells = null; nextQ(); } }; }
    else later(() => { S.i++; S.lock = false; nextQ(); }, 1800); }
  /* 提示：留在題目下面，不會一閃就不見 */
  function tip(t) { const qe = $('#mathOv .mo-q'); if (!qe) return; let e = qe.querySelector('.mz-tip'); if (!t) { if (e) e.remove(); return; } if (!e) { e = document.createElement('div'); e.className = 'mz-tip'; qe.appendChild(e); } const v = qe.querySelector('.mz-vtip'); if (v) v.remove(); e.innerHTML = bi(esc(t[0]), esc(t[1])); }
  /* 直式每一位怎麼算（個位在最前面） */
  const PL = [['個位', 'ones'], ['十位', 'tens'], ['百位', 'hundreds'], ['千位', 'thousands'], ['萬位', 'ten-thousands']];
  function vCols(q) { const {a, b, op} = q.v, A = String(a).split('').reverse().map(Number), B = String(b).split('').reverse().map(Number), out = []; let c = 0;
    for (let p = 0; p < q.cols; p++) { const x = A[p] || 0, y = op === '×' ? B[0] : B[p] || 0, o = {p, x, y, cin: c, has: p < A.length}; if (op === '-') { o.top = x - c; o.need = o.top < y; o.eff = o.top + (o.need ? 10 : 0); c = o.need ? 1 : 0; } else { const s = op === '+' ? x + y + c : (o.has ? x * y : 0) + c; o.sum = s; c = Math.floor(s / 10); } o.cout = c; out.push(o); } return out; }
  function vHint(q, p) { const o = vCols(q)[p], op = q.v.op, [z, e] = PL[p], [z1, e1] = PL[p + 1] || PL[4];
    if (op === '-') { if (o.need) return o.cin ? [`${z}的 ${o.x} 借走了 1，${o.top < 0 ? '不夠借' : '剩 ' + o.top + (o.y ? `，不夠減 ${o.y}` : '')}，要再跟${z1}借，變成 ${o.eff}`, `The ${e} digit lent 1, so borrow from the ${e1}: it becomes ${o.eff}`] : [`${z} ${o.x} 不夠減 ${o.y}，跟${z1}借 1，變成 ${o.eff}`, `${o.x} is less than ${o.y}. Borrow from the ${e1}: it becomes ${o.eff}`];
      return o.cin ? [`${z}的 ${o.x} 借走了 1，剩 ${o.top}，再減 ${o.y}`, `The ${e} digit lent 1. Now it is ${o.top} − ${o.y}`] : [`${z}再算一次：${o.x} － ${o.y}`, `Check the ${e}: ${o.x} − ${o.y}`]; }
    const has = op === '+' ? o.x || o.y || o.has : o.has; if (!has) return o.cin ? [`最前面要寫進位的 ${o.cin}`, `Write the carried ${o.cin} in front`] : ['最前面這格不用寫', 'Leave the first box empty'];
    const t = op === '+' ? `${o.x} ＋ ${o.y}` : `${o.x} × ${o.y}`; return o.cin ? [`${z}：${t}，還要加進位的 ${o.cin}`, `${e[0].toUpperCase() + e.slice(1)}: ${t}, plus the carried ${o.cin}`] : o.sum > 9 ? [`${z}：${t} ＝ ${o.sum}，寫 ${o.sum % 10}，進位 ${o.cout}`, `${e[0].toUpperCase() + e.slice(1)}: ${t} = ${o.sum}. Write ${o.sum % 10}, carry ${o.cout}`] : [`${z}再算一次：${t}`, `Check the ${e}: ${t}`]; }
  /* 第一次答錯：對的留著，錯的清掉，從最右邊錯的那一位開始提示 */
  function vFix(q) { const A = String(q.ans).padStart(q.cols, ' ').split('').map(x => x === ' ' ? '' : x); let w = -1; S.okc = A.map((x, i) => { const c = S.cells[i] || ''; if (c === x || (x === '' && c === '0' && i < q.cols - q.ans.length)) return x; S.cells[i] = ''; w = i; return null; }); S.bb = null; if (w >= 0) { S.f = w; q.vh = vHint(q, q.cols - 1 - w); } }
  /* 第二次答錯：把借位（進位）的寫法示範出來 */
  function vShow(q) { S.bb = null; let any = 0; vCols(q).forEach(o => { const b = bbEl(q.cols - 1 - o.p); if (!b) return; const v = q.v.op === '-' ? (o.need || o.cin ? String(o.eff) : '') : o.cin ? String(o.cin) : ''; b.textContent = v; b.classList.remove('foc'); b.classList.toggle('demo', !!v); if (v) any = 1; const d = document.querySelector(`#mathOv .mz-d[data-bw="${b.dataset.bb}"]`); if (d && q.v.op === '-') d.classList.toggle('bwon', !!v); });
    tip(any ? q.v.op === '-' ? ['看上面橘色的數字，借位是這樣寫的', 'See the orange numbers: this is how to borrow'] : ['看上面橘色的數字，進位是這樣寫的', 'See the orange numbers: this is how to carry'] : null); }
  function markRight(ok) { const q = S.q; if (q.kind === 'choice') { const g = [...document.querySelectorAll('#mathOv .mz-ch')].find(b => b.dataset.c === q.ans); g && g.classList.add('good'); return; }
    if (q.kind === 'v') { const A = String(q.ans).padStart(q.cols, ' ').split(''); document.querySelectorAll('#mathOv .mz-cell').forEach((c, i) => { c.classList.remove('foc'); if (A[i] !== ' ') { if (!ok && c.textContent !== A[i]) { c.innerHTML = `<s>${c.textContent}</s>${A[i]}`; c.classList.add('fix'); } else c.classList.add('right'); } }); return; }
    const parts = q.ans.split(','); document.querySelectorAll('#mathOv .mz-box').forEach((b, i) => { b.classList.remove('foc'); if (!ok) { b.textContent = parts[i]; b.classList.add('fix'); } else b.classList.add('right'); }); }
  function onKey(e) { if (!S || !$('#mathOv.on')) return; if (/^[0-9]$/.test(e.key)) { if (S.q.kind === 'choice') { const bs = [...document.querySelectorAll('#mathOv .mz-ch')]; const b = bs[+e.key - 1]; if (b && !b.disabled) checkChoice(b); } else put(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { del(); e.preventDefault(); } else if (e.key === 'Enter') { const nx = document.querySelector('#mathOv [data-k="nx"]'); if (nx) nx.click(); else submit(); e.preventDefault(); } else if (e.key === 'Escape') close(); else if (e.key === 'Tab' && S.q && S.q.two) { S.f = 1 - S.f; paint(); e.preventDefault(); } }
  function today() { const d = new Date(); return `${d.getMonth() + 1}/${d.getDate()}`; }
  function finish() { clearT(); const n = S.n, ok = S.ok; const stars = S.miss === 0 ? 3 : S.miss <= 2 ? 2 : 1; const m = mget(); m.stars[S.T.id] = Math.max(m.stars[S.T.id] || 0, stars);
    m.log.push({id: S.T.id, d: today(), t: Date.now(), ok, n, s: stars}); m.log = m.log.slice(-80); mset(m); sfx('win'); dou('cheer'); try { G().burst && G().burst(60); } catch (e) {}
    const T = S.T; const tops = T.lv.t.map(t => T.lv.k + '-' + t[0]); const nx = tops[(tops.indexOf(T.id) + 1) % tops.length];
    $('#mathOv .mo-main').dataset.k = 'end'; $('#mathOv .mo-q').innerHTML = `<div class="mz-end"><div class="mz-stars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}" style="animation-delay:${i * .25}s">★</span>`).join('')}</div><h2>${stars === 3 ? bi('全部答對，太厲害了！', 'All correct — amazing!') : stars === 2 ? bi('好棒！再練一次拿三顆星！', 'Great job! Try again for 3 stars!') : bi('完成了！多練幾次會更快喔！', 'Done! Practice makes you faster!')}</h2><p>${bi(`答對 ${ok} / ${n} 題`, `${ok} / ${n} correct`)}</p></div>`;
    $('#mathOv .mo-in').innerHTML = `<div class="mz-endb"><button data-x="again">${bi('再練一次', 'Practice again')}</button><button data-x="next" class="alt">${bi(`下一個：${esc(TOP[nx].name)} ➜`, `Next: ${esc(TOP[nx].en)} ➜`)}</button><button data-x="hub" class="ghost">${($('#mathOv').closest('#cpHost') || document.querySelector('#cpHost #mathOv') ? bi('回到教室', 'Back to class') : bi('回數學區', 'Back to Math'))}</button></div>`;
    $('#mathOv .mo-in').onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'again') open(T.id); else if (b.dataset.x === 'next') open(nx); else close(); };
    say(stars === 3 ? '全部答對，太厲害了' : '完成了，好棒'); dots(); }

  /* ---------- 和豆豆比賽 ---------- */
  function openPK(lk) { const L = lvOf(lk); const o = ov(); o.classList.add('on'); document.documentElement.classList.add('mz-lock'); o.style.setProperty('--c', L.c); clearT(); S = null;
    o.querySelector('.mo-t').innerHTML = bi('和豆豆比賽', 'Race Dou Dou'); o.querySelector('.mo-race').classList.add('hide'); o.querySelector('.mo-dots').innerHTML = ''; $('#mathOv .mo-main').dataset.k = 'pk';
    $('#mathOv .mo-q').innerHTML = `<div class="mz-pksel"><h3>${bi('選一個題目', 'Pick a topic')}</h3><div class="mz-pkt">${L.t.map(t => `<button data-t="${L.k}-${t[0]}">${bi(esc(t[1]), esc(TE[t[0]] || ''))}</button>`).join('')}</div><h3>${bi('豆豆跑多快？', 'How fast is Dou Dou?')}</h3><div class="mz-pks"><button data-sp="slow" class="on">${bi('慢慢跑', 'Slow')}</button><button data-sp="mid">${bi('普通', 'Medium')}</button><button data-sp="fast">${bi('很快', 'Fast')}</button></div></div>`;
    $('#mathOv .mo-in').innerHTML = `<div class="mz-endb"><button data-go="1">${bi('開始比賽！', 'Start the race!')}</button></div>`; let sp = 'slow', tid = L.k + '-' + L.t[0][0]; $('#mathOv .mz-pkt button').classList.add('on');
    const f = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.sp) { sp = b.dataset.sp; document.querySelectorAll('#mathOv [data-sp]').forEach(x => x.classList.toggle('on', x === b)); }
      if (b.dataset.t) { tid = b.dataset.t; document.querySelectorAll('#mathOv .mz-pkt button').forEach(x => x.classList.toggle('on', x === b)); } if (b.dataset.go) startPK(tid, sp); };
    $('#mathOv .mo-q').onclick = f; $('#mathOv .mo-in').onclick = f; }
  function startPK(tid, sp) { const T = TOP[tid]; const base = (little(T.lv.k) ? 6 : /^g[23]-v/.test(tid) ? 20 : 10) * {slow: 1.5, mid: 1, fast: .65}[sp];
    open(tid, {me: 0, dou: 0, sp, base}); S.race.tick = () => { if (!S || !S.race) return; S.race.dou++; race(); if (S.race.dou >= 10) return raceEnd(false); later(S.race.tick, base * 1000 * (.8 + Math.random() * .4)); };
    race(); later(S.race.tick, base * 1000); }
  function race() { const r = S.race, e = $('#mathOv .mo-race'); if (!e) return; const nm = sname() || '我';
    e.innerHTML = `<div class="mrl"><span class="rn">${esc(nm.slice(0, 2))}</span><div class="rt"><i style="width:${r.me * 10}%"></i><span class="rr me" style="left:${r.me * 10}%">${esc(nm.slice(0, 1))}</span></div><b>${r.me}</b></div><div class="mrl"><span class="rn">豆豆</span><div class="rt dou"><i style="width:${r.dou * 10}%"></i><span class="rr" style="left:${r.dou * 10}%">${window.Dou ? Dou.svg('run') : ''}</span></div><b>${r.dou}</b></div>`; }
  function raceEnd(win) { clearT(); const r = S.race; const T = S.T; const m = mget(); m.log.push({id: T.id, d: today(), t: Date.now(), ok: r.me, n: 10, pk: 1, win: win ? 1 : 0, s: win ? 3 : 0}); m.log = m.log.slice(-80); mset(m);
    sfx(win ? 'win' : 'ding'); dou(win ? 'cheer' : 'comfort'); if (win) try { G().burst && G().burst(80); } catch (e) {}
    $('#mathOv .mo-main').dataset.k = 'end'; $('#mathOv .mo-q').innerHTML = `<div class="mz-end"><div class="mz-trophy">${win ? '<svg viewBox="0 0 64 64" width="110"><path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="#E3C16F"/><path d="M18 12H8v4a10 10 0 0 0 10 10M46 12h10v4a10 10 0 0 1-10 10" fill="none" stroke="#C9A24E" stroke-width="4"/><rect x="28" y="36" width="8" height="10" fill="#C9A24E"/><rect x="20" y="46" width="24" height="8" rx="3" fill="#B98F45"/></svg>' : (window.Dou ? Dou.svg('cheer') : '')}</div><h2>${win ? bi('你贏了！比豆豆還快！', 'You won! Faster than Dou Dou!') : bi('豆豆先到了，再比一次！', 'Dou Dou got there first. Try again!')}</h2><p>${r.me} : ${r.dou}</p></div>`;
    $('#mathOv .mo-in').innerHTML = `<div class="mz-endb"><button data-x="again">${bi('再比一次', 'Race again')}</button><button data-x="hub" class="ghost">${($('#mathOv').closest('#cpHost') || document.querySelector('#cpHost #mathOv') ? bi('回到教室', 'Back to class') : bi('回數學區', 'Back to Math'))}</button></div>`;
    $('#mathOv .mo-in').onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'again') startPK(T.id, r.sp); else close(); };
    say(win ? '你贏了，好厲害' : '豆豆先到了，再比一次'); S.race = null; }

  /* ---------- 列印練習單 ---------- */
  function printPanel(lk) { const L = lvOf(lk); const o = ov(); o.classList.add('on'); document.documentElement.classList.add('mz-lock'); o.style.setProperty('--c', L.c); clearT(); S = null;
    o.querySelector('.mo-t').innerHTML = bi('列印練習單・' + L.name, 'Print a worksheet · ' + L.e); o.querySelector('.mo-race').classList.add('hide'); o.querySelector('.mo-dots').innerHTML = ''; $('#mathOv .mo-main').dataset.k = 'pk';
    $('#mathOv .mo-q').innerHTML = `<div class="mz-pksel"><h3>${bi('要練哪些？（可以選好幾個）', 'What to practice? (pick one or more)')}</h3><div class="mz-pkt">${L.t.map((t, i) => `<button data-t="${L.k}-${t[0]}" class="${i === 0 ? 'on' : ''}">${bi(esc(t[1]), esc(TE[t[0]] || ''))}</button>`).join('')}</div><h3>${bi('幾題？', 'How many questions?')}</h3><div class="mz-pks"><button data-n="10">10 題</button><button data-n="20" class="on">20 題</button><button data-n="30">30 題</button></div><label class="mz-chk"><input type="checkbox" id="mzAns" checked> ${bi('最後一頁附答案', 'Answer key on the last page')}</label></div>`;
    $('#mathOv .mo-in').innerHTML = `<div class="mz-endb"><button data-go="1">${bi('產生練習單 ➜', 'Make worksheet ➜')}</button></div>`; let n = 20;
    const f = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) { b.classList.toggle('on'); if (!document.querySelector('#mathOv .mz-pkt .on')) b.classList.add('on'); }
      if (b.dataset.n) { n = +b.dataset.n; document.querySelectorAll('#mathOv [data-n]').forEach(x => x.classList.toggle('on', x === b)); }
      if (b.dataset.go) { const ids = [...document.querySelectorAll('#mathOv .mz-pkt .on')].map(x => x.dataset.t); printSheet(L, ids, n, $('#mzAns').checked); } };
    $('#mathOv .mo-q').onclick = f; $('#mathOv .mo-in').onclick = f; }
  function pq(q) { // 列印版題目
    if (q.kind === 'v') { const {a, b, op} = q.v; const cols = Math.max(String(a).length, String(b).length) + (op === '-' ? 0 : 1), c2 = Math.max(cols, String(q.ans).length); const pad = s => Array(c2 - String(s).length).fill('').concat(String(s).split(''));
      return `<table class="pv"><tr class="bb"><td></td>${pad(a).map((d, i) => `<td>${(op === '-' ? d !== '' : i < c2 - 1 && (d !== '' || pad(b)[i] !== '')) ? '<i></i>' : ''}</td>`).join('')}</tr><tr><td></td>${pad(a).map(d => `<td>${d}</td>`).join('')}</tr><tr><td>${ops[op]}</td>${pad(b).map(d => `<td>${d}</td>`).join('')}</tr><tr class="ln"><td></td>${pad('').map(() => '<td class="w"></td>').join('')}</tr></table>`; }
    let h = q.q.replace(/<b class="mz-box"[^>]*><\/b>/g, '<b class="bx"></b>');
    if (q.kind === 'choice') h += `<div class="pch">${q.ch.map((c, i) => `<span><i>${'ABCD'[i]}</i>${q.chH ? q.chH[i] : esc(c)}</span>`).join('')}</div>`;
    return h; }
  const pans = q => q.kind === 'choice' ? 'ABCD'[q.ch.indexOf(q.ans)] + (q.chH && !/mz-clk/.test(q.chH[0]) ? '' : '（' + q.ans + '）') : q.ans.replace(',', ' 餘 ');
  function printSheet(L, ids, n, withAns) { const qs = []; for (let i = 0; i < n; i++) { const T = TOP[ids[i % ids.length]]; let q, g = 0; do { q = T.gen(); g++; } while (g < 15 && qs.some(x => x.q === q.q && x.ans === q.ans && x.kind !== 'v')); q.T = T; qs.push(q); }
    const vert = qs.filter(q => q.kind === 'v').length > qs.length / 2, kid = little(L.k); const cols = kid ? 2 : vert ? 4 : 2;
    const ttl = ids.map(i => TOP[i].name).join('、'), ttlE = ids.map(i => TOP[i].en).join(', ');
    const html = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><title>數學練習單・${esc(L.name)}</title><style>
.mz-en{display:block;font:500 9.5pt/1.3 Arial,sans-serif;color:#666;margin-top:.5mm}h1 .mz-en{font-size:11pt;font-weight:600}.mz-eq .mz-en,.pch .mz-en{display:inline;margin-left:1mm;font-size:8.5pt}
@page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;font-family:"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;color:#222}
h1{font-size:19pt;margin:0 0 2mm}.meta{display:flex;justify-content:space-between;font-size:11pt;color:#555;margin-bottom:5mm;border-bottom:1.5px solid #ccc;padding-bottom:2mm}
.g{display:grid;grid-template-columns:repeat(${cols},1fr);gap:${vert ? '6mm 6mm' : '6mm 8mm'}}.it{break-inside:avoid;display:flex;gap:2mm;align-items:flex-start;font-size:${kid ? 15 : 16}pt;min-height:${vert ? 36 : kid ? 40 : 14}mm}.it>div>svg{width:26mm;height:26mm}
.no{font:700 11pt Arial;color:#777;min-width:7mm;padding-top:1mm}.mz-eq{font:600 17pt/1.6 Arial,"PingFang TC",sans-serif;white-space:nowrap}.mz-eqs{font:600 14pt Arial;margin-top:1mm}
.bx{display:inline-block;min-width:16mm;height:10mm;border:1.5px solid #999;border-radius:2mm;vertical-align:middle}.mz-ask{font-size:12.5pt;margin-bottom:1.5mm;white-space:normal}.mz-ask b{font-weight:700}
.mz-pics{display:flex;flex-wrap:wrap;gap:1mm;max-width:70mm}.mz-pics img{width:${kid ? 9 : 7}mm;height:${kid ? 9 : 7}mm}.mz-pics.sm img{width:7.5mm;height:7.5mm}.mz-pics.xs img{width:5.5mm;height:5.5mm}.mz-pw.gone img{opacity:.35}.mz-pw{position:relative}.mz-pw.gone:after{content:"";position:absolute;left:0;right:0;top:50%;border-top:1.5px solid #c55;transform:rotate(-35deg)}
.mz-row{display:flex;align-items:center;gap:2mm;flex-wrap:wrap}.mz-plate{border:1px solid #bbb;border-radius:50%;padding:2mm}.mz-op{font-size:15pt}.mz-seq{display:flex;gap:4mm;font:700 18pt Arial}.mz-q{display:inline-block;min-width:10mm;border:1.5px solid #999;border-radius:2mm;color:transparent;text-align:center}
.mz-clock{width:34mm;height:34mm}.mz-blk{max-width:60mm;height:auto}.mz-f10{display:inline-grid;grid-template-columns:repeat(5,6mm);border:1px solid #888}.mz-f10 i{height:6mm;border:1px solid #bbb;display:block}.mz-f10 i.on{background:radial-gradient(circle,#E8A87C 55%,transparent 58%)}
.mz-frac{display:inline-flex;flex-direction:column;align-items:center;font:700 13pt Arial;vertical-align:middle}.mz-frac i{font-style:normal;padding:0 1.5mm}.mz-frac i:first-child{border-bottom:1.5px solid #222}
.pch{display:flex;gap:5mm;flex-wrap:wrap;margin-top:2mm;align-items:center}.pch span{display:flex;align-items:center;gap:1.5mm}.pch i{font:700 10pt Arial;border:1.3px solid #888;border-radius:50%;width:5.5mm;height:5.5mm;display:inline-flex;align-items:center;justify-content:center;font-style:normal}.pch svg{width:16mm;height:16mm}.mz-big{font:700 15pt Arial}
.pv{border-collapse:collapse;font:600 18pt "Courier New",monospace}.pv td{width:9mm;height:10mm;text-align:center}.pv tr.bb td{height:7mm;padding:0}.pv tr.bb i{display:inline-block;width:7.5mm;height:6mm;border:1px dashed #aaa;border-radius:1.5mm;vertical-align:middle}.pv tr.ln td{border-top:2px solid #222}.pv td.w{border:1px dashed #bbb;border-top:2px solid #222}
.ans{break-before:page}.ans .g{grid-template-columns:repeat(5,1fr);gap:3mm}.ans .it{min-height:0;font-size:12pt}.foot{margin-top:8mm;font-size:11pt;color:#555;display:flex;justify-content:space-between}
.back{position:fixed;top:10px;left:10px;padding:10px 16px;border-radius:99px;border:0;background:#1F2A44;color:#fff;font-weight:800;font-size:15px;z-index:9}.btn{position:fixed;top:10px;right:10px;padding:10px 16px;border-radius:99px;border:0;background:#E8584F;color:#fff;font-weight:800;font-size:15px}
@media print{.btn,.back{display:none}}@media screen{body{padding:56px 16px 16px;max-width:210mm;margin:auto}}
</style></head><body><button class="back" onclick="try{if(window.opener){window.close();setTimeout(function(){history.back()},300)}else{history.back()}}catch(e){history.back()}">← 返回 Back</button><button class="btn" onclick="print()">列印／存成 PDF · Print</button>
<h1>數學練習單・${esc(L.name)}<small class="mz-en">Math Worksheet · ${esc(L.e)}</small></h1><div class="meta"><span>${esc(ttl)}　共 ${n} 題<small class="mz-en">${esc(ttlE)} · ${n} questions</small></span><span>姓名 Name：＿＿＿＿＿＿　日期 Date：＿＿＿＿＿＿</span></div>
<div class="g">${qs.map((q, i) => `<div class="it"><span class="no">${i + 1}.</span><div>${pq(q)}</div></div>`).join('')}</div>
<div class="foot"><span>答對 Correct：＿＿＿ / ${n}</span><span>家長簽名 Parent signature：＿＿＿＿＿＿</span></div>
${withAns ? `<div class="ans"><h1>答案 Answers</h1><div class="g">${qs.map((q, i) => `<div class="it"><span class="no">${i + 1}.</span><b>${esc(pans(q))}</b></div>`).join('')}</div></div>` : ''}
<script>(function(){var im=[].slice.call(document.images),n=0,go=function(){try{print()}catch(e){}},t=setTimeout(go,4000);if(!im.length){clearTimeout(t);setTimeout(go,500);return}im.forEach(function(i){if(i.complete){if(++n===im.length){clearTimeout(t);setTimeout(go,300)}}else i.onload=i.onerror=function(){if(++n===im.length){clearTimeout(t);setTimeout(go,300)}}})})()<\/script></body></html>`;
    const w = window.open('', '_blank'); if (w) { w.document.open(); w.document.write(html); w.document.close(); return; }
    const blob = new Blob([html], {type: 'text/html'}); location.href = URL.createObjectURL(blob); }

  window.MathZone = {myLv, renderHub, open, openPK, close, TOP, LV, _gen: GEN, _print: printSheet};
})();
