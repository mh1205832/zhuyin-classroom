/* 幫幫他（v300）：有劇情的小故事。聽聽看他需要什麼，就給他什麼；幫過的朋友會一起走。用點的，上課可同步。 */
(function () {
  const C = window.CALM, {word, pic} = C;
  const I = {}; `雨傘|ㄩˇ ㄙㄢˇ|2602-fe0f
    魚|ㄩˊ|1f41f
    冰淇淋|ㄅㄧㄥ ㄑㄧˊ ㄌㄧㄣˊ|1f366
    香蕉|ㄒㄧㄤ ㄐㄧㄠ|1f34c
    鞋子|ㄒㄧㄝˊ ㄗ˙|1f45f
    球|ㄑㄧㄡˊ|26bd
    書|ㄕㄨ|1f4d5
    帽子|ㄇㄠˋ ㄗ˙|1f9e2
    船|ㄔㄨㄢˊ|26f5
    蛋糕|ㄉㄢˋ ㄍㄠ|1f382
    花|ㄏㄨㄚ|1f33b
    圍巾|ㄨㄟˊ ㄐㄧㄣ|1f9e3
    外套|ㄨㄞˋ ㄊㄠˋ|1f9e5
    果汁|ㄍㄨㄛˇ ㄓ|1f9c3
    鑰匙|ㄧㄠˋ ㄕ˙|1f511
    手電筒|ㄕㄡˇ ㄉㄧㄢˋ ㄊㄨㄥˇ|1f526
    帳篷|ㄓㄤˋ ㄆㄥˊ|26fa
    地圖|ㄉㄧˋ ㄊㄨˊ|1f5fa-fe0f
    扳手|ㄅㄢ ㄕㄡˇ|1f527
    繃帶|ㄅㄥ ㄉㄞˋ|1fa79
    電話|ㄉㄧㄢˋ ㄏㄨㄚˋ|1f4de
    火箭|ㄏㄨㄛˇ ㄐㄧㄢˋ|1f680`.split('\n').forEach(l => { const [z, y, c] = l.trim().split('|'); I[z] = [z, y, c]; });
  /* 誰、名字、圖；他說的話；狀況小圖；要的東西；給錯時說什麼；幫完說什麼；背景 */
  const ST = [
    {n: ['小兔的生日', 'ㄒㄧㄠˇ ㄊㄨˋ ㄉㄜ˙ ㄕㄥ ㄖˋ'], i: '1f430', go: '今天是小兔的生日，小熊要去小兔家', end: ['生日快樂', 'ㄕㄥ ㄖˋ ㄎㄨㄞˋ ㄌㄜˋ', '1f389', '大家一起說，小兔，生日快樂'], s: [
      {w: ['小鴨', '1f986'], t: ['我好濕', 'ㄨㄛˇ ㄏㄠˇ ㄕ'], l: '下雨了，我好濕', e: '1f327-fe0f', a: '雨傘', x: {冰淇淋: '好冰喔，我更冷了', 魚: '魚不能擋雨啦'}, k: '不會淋到雨了，我跟你一起去', b: 'rain'},
      {w: ['猴子', '1f412'], t: ['我好餓', 'ㄨㄛˇ ㄏㄠˇ ㄜˋ'], l: '我的肚子好餓', e: '1f924', a: '香蕉', x: {鞋子: '鞋子不能吃啦', 雨傘: '雨傘不能吃啦'}, k: '好好吃，我也一起去', b: 'tree'},
      {w: ['小狗', '1f415'], t: ['球不見了', 'ㄑㄧㄡˊ ㄅㄨˊ ㄐㄧㄢˋ ㄌㄜ˙'], l: '我的球不見了，好難過', e: '1f622', a: '球', x: {書: '書不能踢啦', 帽子: '這是帽子，不是球'}, k: '找到我的球了，我也一起去', b: 'park'},
      {w: ['小貓', '1f408'], t: ['我要過河', 'ㄨㄛˇ ㄧㄠˋ ㄍㄨㄛˋ ㄏㄜˊ'], l: '前面有一條河，我們過不去', e: '1f30a', a: '船', x: {花: '花太小了，坐不下', 圍巾: '圍巾會濕掉'}, k: '大家坐船過河囉', b: 'river'},
      {w: ['小兔', '1f407'], t: ['還要蛋糕', 'ㄏㄞˊ ㄧㄠˋ ㄉㄢˋ ㄍㄠ'], l: '今天是我的生日，可是沒有蛋糕', e: '1f388', a: '蛋糕', x: {鑰匙: '鑰匙不能吹蠟燭啦', 鞋子: '鞋子上面不能插蠟燭'}, k: '哇，好大的蛋糕，謝謝大家', b: 'home'}]},
    {n: ['一起去露營', 'ㄧˋ ㄑㄧˇ ㄑㄩˋ ㄌㄨˋ ㄧㄥˊ'], i: '26fa', go: '天氣真好，小熊要去山上露營', end: ['晚安', 'ㄨㄢˇ ㄢ', '1f319', '大家在帳篷裡睡著了，晚安'], s: [
      {w: ['小豬', '1f416'], t: ['我好熱', 'ㄨㄛˇ ㄏㄠˇ ㄖㄜˋ'], l: '太陽好大，我好熱', e: '1f31e', a: '帽子', x: {圍巾: '更熱了啦', 外套: '穿外套會更熱'}, k: '戴帽子好舒服，我也要去露營', b: 'sun'},
      {w: ['松鼠', '1f43f-fe0f'], t: ['我口渴', 'ㄨㄛˇ ㄎㄡˇ ㄎㄜˇ'], l: '爬山好累，我口渴了', e: '1f975', a: '果汁', x: {鑰匙: '鑰匙不能喝啦', 書: '書不能喝啦'}, k: '好好喝，我們一起走', b: 'tree'},
      {w: ['貓頭鷹', '1f989'], t: ['好黑喔', 'ㄏㄠˇ ㄏㄟ ㄛ˙'], l: '天黑了，我看不到路', e: '1f311', a: '手電筒', x: {香蕉: '香蕉不會亮啦', 球: '球不會亮啦'}, k: '好亮喔，看得到路了', b: 'night'},
      {w: ['刺蝟', '1f994'], t: ['我好冷', 'ㄨㄛˇ ㄏㄠˇ ㄌㄥˇ'], l: '晚上風好大，我好冷', e: '1f976', a: '圍巾', x: {冰淇淋: '吃冰更冷了啦', 船: '船不能穿啦'}, k: '好溫暖，謝謝你', b: 'night'},
      {w: ['小豬', '1f416'], t: ['我想睡覺', 'ㄨㄛˇ ㄒㄧㄤˇ ㄕㄨㄟˋ ㄐㄧㄠˋ'], l: '好晚了，我們要睡在哪裡', e: '1f634', a: '帳篷', x: {蛋糕: '蛋糕裡面不能睡啦', 鞋子: '鞋子太小了，睡不下'}, k: '哇，大家睡在一起', b: 'camp'}]},
    {n: ['外星人回家', 'ㄨㄞˋ ㄒㄧㄥ ㄖㄣˊ ㄏㄨㄟˊ ㄐㄧㄚ'], i: '1f47d', go: '小熊坐太空船，遇到一個外星人', end: ['再見', 'ㄗㄞˋ ㄐㄧㄢˋ', '1f44b', '外星人回家了，再見，下次再來玩'], s: [
      {w: ['外星人', '1f47d'], t: ['我迷路了', 'ㄨㄛˇ ㄇㄧˊ ㄌㄨˋ ㄌㄜ˙'], l: '我不知道家在哪裡，我迷路了', e: '2753', a: '地圖', x: {香蕉: '香蕉不會告訴我路啦', 帽子: '帽子不會說話啦'}, k: '看到了，我家在那邊', b: 'space'},
      {w: ['機器人', '1f916'], t: ['我壞了', 'ㄨㄛˇ ㄏㄨㄞˋ ㄌㄜ˙'], l: '我的手不會動，壞掉了', e: '1f4a5', a: '扳手', x: {冰淇淋: '冰淇淋會滴到我的手', 花: '花很香，可是不能修'}, k: '修好了，我的手會動了', b: 'moon'},
      {w: ['恐龍', '1f995'], t: ['我好痛', 'ㄨㄛˇ ㄏㄠˇ ㄊㄨㄥˋ'], l: '我跌倒受傷了，好痛', e: '1f62d', a: '繃帶', x: {球: '現在不能踢球啦', 鑰匙: '鑰匙不會讓我不痛'}, k: '不痛了，謝謝你', b: 'moon'},
      {w: ['外星人', '1f47d'], t: ['我想媽媽', 'ㄨㄛˇ ㄒㄧㄤˇ ㄇㄚ ㄇㄚ˙'], l: '我好想媽媽，想聽她的聲音', e: '1f97a', a: '電話', x: {魚: '魚不會說話啦', 雨傘: '雨傘不能打電話啦'}, k: '媽媽，我要回家了', b: 'space'},
      {w: ['外星人', '1f47d'], t: ['我要回家', 'ㄨㄛˇ ㄧㄠˋ ㄏㄨㄟˊ ㄐㄧㄚ'], l: '我家好遠，走路到不了', e: '1f30c', a: '火箭', x: {鞋子: '太遠了，走不到啦', 船: '太空沒有水啦'}, k: '三，二，一，起飛', b: 'space'}]}];
  const hill = (a, b, c) => `<path d="M0 66q30-18 62-6t60-8 78 4v64H0z" fill="${a}"/><path d="M0 84q50-14 100-2t100-4v42H0z" fill="${b}"/>${c || ''}`, sky = (a, b) => `<defs><linearGradient id="hpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="120" fill="url(#hpg)"/>`;
  const tr = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2.5" y="0" width="5" height="16" fill="#9A6A3C"/><circle cx="0" cy="-6" r="13" fill="#5FAE57"/><circle cx="-8" cy="1" r="8" fill="#54A04D"/><circle cx="8" cy="1" r="8" fill="#6BBA62"/></g>`, cl = (x, y, f) => `<g fill="${f || '#fff'}"><circle cx="${x}" cy="${y}" r="7"/><circle cx="${x + 9}" cy="${y + 2}" r="6"/><circle cx="${x - 8}" cy="${y + 2}" r="5"/></g>`, star = n => Array.from({length: n}, (_, i) => `<circle cx="${i * 37 % 200}" cy="${4 + i * 23 % 56}" r="${.6 + i % 3 * .35}" fill="#fff"/>`).join('');
  const BG = {rain: () => sky('#8FA6BC', '#C6D5DF') + cl(40, 18, '#E1E8EE') + cl(120, 14, '#D3DCE4') + cl(170, 24, '#E1E8EE') + Array.from({length: 40}, (_, i) => `<path d="M${i * 29 % 200} ${26 + i * 17 % 60}l-2 7" stroke="#6E9CC4" stroke-width="1.1" stroke-linecap="round"/>`).join('') + hill('#8DBB7C', '#76A868'), tree: () => sky('#A9DDF6', '#E4F6FC') + cl(60, 18) + hill('#A5D68B', '#86C46D', tr(24, 58, 1.3) + tr(120, 50, 1) + tr(182, 60, 1.4)), park: () => sky('#BDE6F9', '#EFFAFD') + cl(150, 20) + hill('#B5DE95', '#97CE78', '<path d="M20 120q30-34 90-30t90-14v18q-60 4-90 8t-50 18z" fill="#EBD9B0"/>' + tr(170, 54, 1.1)), river: () => sky('#B4E3F8', '#EAF8FD') + cl(48, 20) + hill('#A5D68B', '#8AC871', '<path d="M0 92q50-9 100 0t100 0v28H0z" fill="#4FB0DC"/><path d="M8 102q8-4 16 0t16 0M70 108q8-4 16 0t16 0M132 101q8-4 16 0t16 0" fill="none" stroke="#fff9" stroke-width="2"/>'), home: () => sky('#FFE3B8', '#FFF5E1') + hill('#BFE0A0', '#A4D184', '<g transform="translate(150 34)"><path d="M-28 22L0-4l28 26z" fill="#E8728F"/><rect x="-22" y="22" width="44" height="30" fill="#FFF3DA"/><rect x="-6" y="32" width="12" height="20" fill="#B9783A"/></g>') + Array.from({length: 9}, (_, i) => `<path d="M${10 + i * 22} ${8 + Math.abs(i - 4) * -1.2 + 6}l7 0-3.5 8z" fill="${['#E8463F', '#FFC928', '#3F7DE8'][i % 3]}"/>`).join(''), sun: () => sky('#8FD4F7', '#FFF2C9') + '<circle cx="170" cy="22" r="13" fill="#FFD23F"/>' + hill('#C6DE86', '#AFD06C', tr(30, 58, .9)), night: () => sky('#1F2A5C', '#4A5690') + star(34) + '<circle cx="168" cy="22" r="10" fill="#FFE9A8"/><circle cx="173" cy="19" r="8.6" fill="#2B3669"/>' + hill('#3F5B52', '#334C44', tr(26, 58, 1.2)), camp: () => sky('#1F2A5C', '#5A5F98') + star(40) + '<circle cx="30" cy="20" r="9" fill="#FFE9A8"/>' + hill('#3F5B52', '#334C44', '<g transform="translate(100 96)"><path d="M-7 6L7 0M-7 0L7 6" stroke="#8A5A2B" stroke-width="3.4" stroke-linecap="round"/><path d="M0-15q9 9 5 15h-10q-4-6 5-15z" fill="#FF8A2B"/><path d="M0-7q5 4 3 7h-6q-2-3 3-7z" fill="#FFE07A"/></g>'), space: () => sky('#141A44', '#3B2F77') + star(56) + '<circle cx="40" cy="26" r="11" fill="#E9A25C"/><ellipse cx="40" cy="26" rx="19" ry="4" fill="none" stroke="#F4D3A2" stroke-width="2.4" transform="rotate(-16 40 26)"/><path d="M0 92q100-26 200 0v28H0z" fill="#7C74B8"/><circle cx="50" cy="104" r="6" fill="#6A62A6"/><circle cx="150" cy="106" r="8" fill="#6A62A6"/>', moon: () => sky('#141A44', '#2D3570') + star(50) + '<circle cx="164" cy="24" r="12" fill="#4FA3E0"/><path d="M156 20q6-6 10 0t8 4-6 6-12-4z" fill="#6CC27A"/><path d="M0 88q100-20 200 0v32H0z" fill="#C9CBDD"/><circle cx="36" cy="104" r="7" fill="#AEB1C9"/><circle cx="120" cy="100" r="5" fill="#AEB1C9"/><circle cx="170" cy="110" r="8" fill="#AEB1C9"/>'};
  function help(K, stg, L) { const T = K.T, im = c => `<img src="${pic(K, c).src}" alt="">`; let s = null, n = 0, fr = [], miss = 0, lock = true, first = true, root;
    const menu = () => { root = K.put(stg, 'cm hp hp-m', `<h2>${word(K, '選一個故事', 'ㄒㄩㄢˇ ㄧˊ ㄍㄜ˙ ㄍㄨˋ ㄕ˙')}</h2><div>${ST.map((q, i) => `<button data-st="${i}">${im(q.i)}${word(K, ...q.n)}</button>`).join('')}</div>`); T().score(''); };
    const crew = () => [im('1f43b')].concat(fr.map(im)).map((h, i) => `<i style="--i:${i}">${h}</i>`).join('');
    const scene = () => { const q = s.s[n]; first = true; lock = true; const it = K.shuffle([q.a].concat(Object.keys(q.x), L > 1 ? K.pick(Object.keys(I).filter(k => k !== q.a && !q.x[k] && !(q.t[0] === '我好餓' && /蛋糕|魚|冰淇淋|果汁/.test(k)) && !(q.t[0] === '我口渴' && /冰淇淋/.test(k)) && !(q.t[0] === '我好冷' && /外套/.test(k)) && !(q.t[0] === '我要過河' && /地圖/.test(k)) && !(q.t[0] === '我好熱' && /冰淇淋|果汁|雨傘/.test(k)) && !(q.t[0] === '我好濕' && /帽子|外套/.test(k))), 1) : []));
      root = K.put(stg, 'cm hp', `<div class="hp-s b-${q.b}"><svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMax slice">${BG[q.b]()}</svg><div class="hp-c">${crew()}</div><div class="hp-w">${im(q.w[1])}</div><button class="hp-b" data-s>${L === 1 ? `<em>${im(q.e)}</em>` : ''}${L === 3 ? '<b>聽聽看</b>' : word(K, ...q.t)}<u>🔊</u></button></div><p class="hp-q">${word(K, '他需要什麼', 'ㄊㄚ ㄒㄩ ㄧㄠˋ ㄕㄣˊ ㄇㄜ˙')}？</p><div class="hp-o">${it.map(k => `<button data-k="${k}">${im(I[k][2])}${word(K, I[k][0], I[k][1])}</button>`).join('')}</div>`); T().score(`${n + 1} / ${s.s.length}`); T().later(() => { T().say(`${q.w[0]}說，${L === 1 ? q.t[0] : q.l}`); lock = false; }, n ? 900 : 3600); };
    const end = () => { const e = s.end; T().sfx('win'); T().say(e[3]); root = K.put(stg, 'cm hp', `<div class="hp-s hp-f b-${s.s[4].b}"><svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMax slice">${BG[s.s[4].b]()}</svg><h2>${im(e[2])}${word(K, e[0], e[1])}！${im(e[2])}</h2><div class="hp-c">${crew()}</div></div>`); T().later(() => T().finish(miss, s.s.length), 5200); };
    menu(); K.speak('選一個故事');
    K.on(stg, e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.st) { s = ST[+b.dataset.st]; n = 0; fr = []; T().sfx('star'); T().say(s.go); return scene(); } const q = s && s.s[n]; if (!q) return; if ('s' in b.dataset) return T().say(L === 1 ? q.t[0] : q.l); const k = b.dataset.k; if (!k || lock) return; const bb = root.querySelector('.hp-w');
      if (k !== q.a) { if (first) miss++; first = false; T().sfx('bad'); bb.classList.remove('no'); void bb.offsetWidth; bb.classList.add('no'); b.classList.add('no'); T().say(q.x[k] || `這是${k}，我不需要`); T().tip(q.x[k] || `這是${k}，我不需要`); T().later(() => { if (!root.isConnected) return; b.classList.remove('no'); const y = root.querySelector(`.hp-o [data-k="${q.a}"]`); L === 1 && y && y.classList.add('hn'); }, 1900); return; }
      lock = true; T().sfx('star'); T().say(k); root.querySelectorAll('.hp-o .hn').forEach(x => x.classList.remove('hn')); b.classList.add('yes'); const g = document.createElement('span'); g.className = 'hp-g'; g.innerHTML = im(I[k][2]); root.querySelector('.hp-s').appendChild(g); bb.classList.add('ok'); T().later(() => { T().say(q.k); root.querySelector('.hp-b').innerHTML = `${word(K, '謝謝你', 'ㄒㄧㄝˋ ㄒㄧㄝ˙ ㄋㄧˇ')} 💛`; root.querySelector('.hp-s').classList.add('go'); }, 1100); T().later(() => { if (!fr.includes(q.w[1])) fr.push(q.w[1]); n++; n >= s.s.length ? end() : scene(); }, 4300); }); }
  window.GX3 = window.GX3 || {}; GX3.think = [{k: 'help', n: '幫幫他', e: 'Help a Friend', t: '他需要什麼？給他什麼', i: '1f49d', fn: help}].concat(GX3.think || []);
})();
