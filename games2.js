/* 字遊小學堂・遊戲區第二批：數學、英文、中文、自然 各 5 款（共 20 款）＋ PhET 開源實驗
   每款分三級（簡單／普通／挑戰），依學生自動選。全部用「點一下」操作，上課時老師和學生的畫面可以同步。
   數字合體的玩法源自開源遊戲 2048（Gabriele Cirulli，MIT License），程式為本站重寫。
   圖片：Fluent Emoji（Microsoft，MIT License），和課程同一套。 */
(function () {
  const rnd = n => Math.floor(Math.random() * n), ri = (a, b) => a + rnd(b - a + 1);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => n == null ? a[rnd(a.length)] : shuffle(a).slice(0, n);
  const range = (n, f) => Array.from({length: n}, (_, i) => f ? f(i) : i);
  const T = () => Games.kit;
  const im = (c, cls) => `<img src="${IM(c)}" class="${cls || ''}" alt="" draggable="false">`;
  const zc = (h, z) => `<span class="x-zc"><span>${h}</span>${Slides.zyHTML(z)}</span>`;
  const zw = (h, z) => { if (window.GEN && GEN.on) { const e = GEN.t(h); if (e != null) return `<span class="x-en">${e}</span>`; } const zs = z.split(' '), h2 = window.LIANG ? LIANG(h) : h; if (h2 !== h && [...h2].length === [...h].length) { [...h2].forEach((c, i) => { if (c === '兩' && [...h][i] !== '兩') zs[i] = 'ㄌㄧㄤˇ'; }); h = h2; } return [...h].map((c, i) => zc(c, zs[i])).join(''); };
  const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M15 9c1.2 1 1.8 2 1.8 3s-.6 2-1.8 3M17.6 6.6c2 1.6 3 3.4 3 5.4s-1 3.8-3 5.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  /* ---------- 語音 ---------- */
  let env = null;
  const pickEn = () => { try { const bad = /Fred|Albert|Junior|Ralph|Daniel|Alex|Eddy|Reed|Rocko|Grand|Flo|Sandy|Shelley|Kathy|Whisper|Zarvox|Trinoids|Bells|Boing|Bubbles|Cellos|Jester|Organ|Superstar|Wobble|Bad|Good|Bahh/i;
    const sc = v => (/premium/i.test(v.name) ? 50 : 0) + (/enhanced|natural/i.test(v.name) ? 40 : 0) + (/Samantha|Ava|Allison|Susan|Zoe|Joelle|Nicky|Aria|Jenny|Google US English/i.test(v.name) ? 20 : 0) + (/en[-_]US/i.test(v.lang) ? 5 : 0) - (bad.test(v.name) || /eloquence/i.test(v.voiceURI || '') ? 100 : 0);
    env = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)).sort((a, b) => sc(b) - sc(a))[0] || null; } catch (e) {} };
  const sayEn = (t, rate) => { try { speechSynthesis.cancel(); if (!env) pickEn(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; if (env) u.voice = env; u.rate = rate || .82; u.pitch = 1.05; setTimeout(() => speechSynthesis.speak(u), 60); } catch (e) {} };
  const say = t => T().say(t);
  let again = null;
  let askE = ''; if (window.GEN) GEN.sayEn = t => sayEn(t, .9);
  const speak = (zh, en) => { const q = window.GEN && GEN.on && !en ? GEN.D[zh] ? '' : askE : ''; askE = ''; again = () => en ? sayEn(en) : q ? sayEn(q, .9) : say(zh); T().later(again, 260); };

  /* ---------- 共用：題目列、關卡 ---------- */
  const ask = (zh, en) => (askE = en.replace(/<[^>]*>/g, ''), 0) || `<div class="x-q"><button class="x-spk" aria-label="再聽一次 Listen again">${SPK}</button><div><b>${zh}</b><small>${en}</small></div></div>`;
  const on = (stg, h) => { stg.onclick = e => { if (e.target.closest('.x-spk')) { again && again(); return; } h(e); }; };
  function rounds(stg, N, fn) {
    let r = 0, miss = 0, flag = false;
    const go = () => { if (r >= N) return T().finish(miss, N); flag = false; stg.onclick = null; T().score(`${r + 1} / ${N}`);
      fn(r, {miss() { if (!flag) { flag = true; miss++; } }, next(ms) { r++; T().later(go, ms == null ? 1100 : ms); }}); };
    go();
  }
  const put = (stg, cls, html) => { stg.innerHTML = `<div class="xg ${cls}" data-g="${stg.dataset.g || ''}">${html}</div>`; return stg.firstChild; };

  /* ================= 數學 ================= */
  const FRUIT = [['蘋果', '1f34e', '顆', 'apple', 'apples'], ['香蕉', '1f34c', '根', 'banana', 'bananas'], ['草莓', '1f353', '顆', 'strawberry', 'strawberries'], ['橘子', '1f34a', '顆', 'orange', 'oranges'], ['西瓜', '1f349', '顆', 'watermelon', 'watermelons'], ['水梨', '1f350', '顆', 'pear', 'pears']];
  const GUEST = ['1f43b', '1f430', '1f98a', '1f43c', '1f431', '1f436', '1f981', '1f437'];
  const coin = v => `<span class="x-coin c${v}"><i>${v}</i></span>`;

  function shop(stg, L) {
    const gs = shuffle(GUEST);
    rounds(stg, 5, (r, R) => {
      const fr = pick(FRUIT, L === 1 ? 3 : 4); let lock = false;
      if (L < 3) {
        const want = L === 1 ? [[0, ri(1, 5)]] : [[0, ri(2, 5)], [1, ri(1, 5)]]; const bag = [];
        const zh = '我要' + want.map(([i, n]) => `${n === 2 ? '兩' : n}${fr[i][2]}${fr[i][0]}`).join('和'), en = want.map(([i, n]) => `${n} ${fr[i][n === 1 ? 3 : 4]}`).join(' and ');
        const order = shuffle(range(fr.length));
        const root = put(stg, 'x-shop', `${ask(zh, en + ', please')}<div class="x-guest">${im(gs[r], 'g')}<div class="x-bub">${want.map(([i, n]) => `<span><em>${n}</em>${im(fr[i][1])}</span>`).join('')}</div></div>
          <div class="x-bag" aria-label="籃子"></div><div class="x-shelf">${order.map(i => `<button class="x-it" data-f="${i}">${im(fr[i][1])}</button>`).join('')}</div><button class="x-ok">給客人<small>Give</small></button>`);
        const bagE = root.querySelector('.x-bag'); const draw = () => { bagE.innerHTML = bag.map((f, i) => `<button data-b="${i}">${im(fr[f][1])}</button>`).join('') || '<p>點水果放進籃子<small>Tap fruit to fill the basket</small></p>'; }; draw(); speak(zh);
        on(stg, e => { if (lock) return; const f = e.target.closest('[data-f]'), b = e.target.closest('[data-b]');
          if (f) { if (bag.length >= 14) return T().tip('籃子滿了！'); bag.push(+f.dataset.f); T().sfx('pop'); draw(); }
          else if (b) { bag.splice(+b.dataset.b, 1); T().sfx('flip'); draw(); }
          else if (e.target.closest('.x-ok')) { const cnt = i => bag.filter(x => x === i).length; const ok = bag.length === want.reduce((a, w) => a + w[1], 0) && want.every(([i, n]) => cnt(i) === n);
            if (ok) { lock = true; T().good(root.querySelector('.x-guest')); say('謝謝你！'); R.next(1400); }
            else { R.miss(); T().bad(bagE); const w = want.find(([i, n]) => cnt(i) !== n); T().tip(w ? (cnt(w[0]) < w[1] ? `${fr[w[0]][0]}還不夠喔` : `${fr[w[0]][0]}太多了`) : '有客人沒點的水果喔'); } } });
      } else {
        const f = fr[0], price = ri(12, 98); let sum = 0; const paid = [];
        const root = put(stg, 'x-shop pay', `${ask(`付 ${price} 元，要剛剛好`, `Pay exactly ${price} dollars`)}<div class="x-guest">${im(gs[r], 'g')}<div class="x-bub"><span>${im(f[1])}<em>${price} 元</em></span></div></div>
          <div class="x-bag"></div><div class="x-sum">目前 <b>0</b> 元</div><div class="x-shelf">${[50, 10, 5, 1].map(v => `<button class="x-it" data-c="${v}">${coin(v)}</button>`).join('')}</div>`);
        const bagE = root.querySelector('.x-bag'), sE = root.querySelector('.x-sum b'); const draw = () => { sum = paid.reduce((a, b) => a + b, 0); bagE.innerHTML = paid.map((v, i) => `<button data-b="${i}">${coin(v)}</button>`).join('') || '<p>點錢幣付錢<small>Tap coins to pay</small></p>'; sE.textContent = sum; }; draw(); speak(`這個${price}元，請付剛剛好`);
        on(stg, e => { if (lock) return; const c = e.target.closest('[data-c]'), b = e.target.closest('[data-b]');
          if (c) { if (paid.length >= 20) return T().tip('換大一點的錢幣試試'); paid.push(+c.dataset.c); T().sfx('pop'); draw(); if (sum === price) { lock = true; T().good(root.querySelector('.x-guest')); R.next(1300); } else if (sum > price) { R.miss(); T().bad(bagE); T().tip('太多了，點錢幣拿回來'); } }
          else if (b) { paid.splice(+b.dataset.b, 1); T().sfx('flip'); draw(); if (sum === price) { lock = true; T().good(root.querySelector('.x-guest')); R.next(1300); } } });
      }
    });
  }

  function frog(stg, L) {
    const max = L === 1 ? 10 : L === 2 ? 20 : 30, col = L === 3 ? 6 : 5;
    rounds(stg, 6, (r, R) => {
      let a, k, times = 1, zh, en, eq, dir = 1;
      if (L < 3) { dir = r % 2 && (L === 2 || r > 2) ? -1 : 1; k = ri(2, L === 1 ? 4 : 8); a = dir > 0 ? ri(1, max - k) : ri(k + 1, max); zh = `青蛙在 ${a}，往${dir > 0 ? '前' : '後'}跳 ${k} 格`; en = `Start at ${a}. Hop ${dir > 0 ? 'forward' : 'back'} ${k}.`; eq = `${a} ${dir > 0 ? '＋' : '－'} ${k} ＝ ?`; }
      else { k = ri(2, 6); times = ri(2, Math.min(5, Math.floor(max / k))); a = 0; zh = `每次跳 ${k} 格，跳 ${times} 次`; en = `Hop ${k} pads, ${times} times.`; eq = `${k} × ${times} ＝ ?`; }
      const t = a + dir * k * times; let lock = false;
      const root = put(stg, 'x-frog', `${ask(zh + '，會到哪裡？', en + ' Where does it land?')}<div class="x-eq">${eq}</div><div class="x-pond" style="--col:${col}">${L === 3 ? '<span class="x-start">0</span>' : ''}${range(max, i => `<button class="x-pad" data-n="${i + 1}">${i + 1}</button>`).join('')}<div class="x-fr">${im('1f438')}</div></div>`);
      const pond = root.querySelector('.x-pond'), fr = root.querySelector('.x-fr'); const at = n => n === 0 ? pond.querySelector('.x-start') : pond.querySelector(`[data-n="${n}"]`);
      const move = n => { const p = at(n); fr.style.left = p.offsetLeft + p.offsetWidth / 2 + 'px'; fr.style.top = p.offsetTop + p.offsetHeight / 2 + 'px'; };
      move(a); speak(zh + '，會到哪裡？');
      const hop = done => { const st = L === 3 ? k : 1, n = L === 3 ? times : k; range(n, i => T().later(() => { const q = a + dir * st * (i + 1); move(q); fr.classList.remove('hop'); void fr.offsetWidth; fr.classList.add('hop'); T().sfx('pop'); at(q).classList.add('step'); }, i * 420)); T().later(done, n * 420 + 150); };
      on(stg, e => { const p = e.target.closest('.x-pad'); if (!p || lock) return; lock = true;
        if (+p.dataset.n === t) hop(() => { T().good(at(t)); root.querySelector('.x-eq').textContent = eq.replace('?', t); R.next(1200); });
        else { R.miss(); T().bad(p); T().tip('看青蛙跳一次！'); hop(() => T().later(() => { pond.querySelectorAll('.step').forEach(x => x.classList.remove('step')); move(a); lock = false; }, 900)); } });
    });
  }

  function pairs(stg, L) {
    const tg = [5, 10, 100][L - 1];
    rounds(stg, 2, (r, R) => {
      const ps = range(6, () => { const a = L === 3 ? ri(1, 19) * 5 : ri(1, tg - 1); return [a, tg - a]; }); const all = shuffle(ps.flat()); let sel = null, left = 12, lock = false;
      const dots = n => L === 1 ? `<span class="x-dots">${'<i></i>'.repeat(n)}</span>` : '';
      const root = put(stg, 'x-pairs', `${ask(`找兩顆泡泡，合起來是 ${tg}`, `Find two bubbles that make ${tg}`)}<div class="x-bb">${all.map((n, i) => `<button class="x-b h${i % 5}" data-i="${i}" style="--dl:${(i * .37).toFixed(2)}s"><b>${n}</b>${dots(n)}</button>`).join('')}</div>`);
      speak(`找兩顆泡泡，合起來是${tg}`);
      on(stg, e => { const b = e.target.closest('.x-b'); if (!b || lock || b.classList.contains('gone')) return; T().sfx('bubble');
        if (sel === b) { b.classList.remove('sel'); sel = null; return; } if (!sel) { sel = b; b.classList.add('sel'); return; }
        const a = all[+sel.dataset.i], c = all[+b.dataset.i], s0 = sel; sel = null; s0.classList.remove('sel');
        if (a + c === tg) { T().good(b); s0.classList.add('gone'); b.classList.add('gone'); left -= 2; T().tip(`${a} ＋ ${c} ＝ ${tg}`); if (!left) { lock = true; R.next(900); } }
        else { R.miss(); T().bad(b); T().tip(`${a} ＋ ${c} ＝ ${a + c}`); } });
    });
  }

  function merge(stg, L) {
    const goal = [32, 64, 256][L - 1], S = 4; let id = 0, tiles = [], lock = false, best = 2, over = false;
    const arrow = (d, rot) => `<button class="x-ar ${d}" data-d="${d}" aria-label="${d}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5.5 11.5L12 5l6.5 6.5" transform="rotate(${rot} 12 12)" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    const root = put(stg, 'x-2048', `${ask(`一樣的數字撞在一起會合體，做出 ${goal}`, `Slide to join matching numbers. Make ${goal}!`)}<div class="x-bd">${range(16, () => '<i></i>').join('')}<div class="x-ts"></div></div><div class="x-ars">${arrow('left', -90)}${arrow('up', 0)}${arrow('down', 180)}${arrow('right', 90)}</div>`);
    const ts = root.querySelector('.x-ts'), bd = root.querySelector('.x-bd');
    const cell = (r, c) => tiles.find(t => t.r === r && t.c === c && !t.dead);
    const add = () => { const f = []; for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) if (!cell(r, c)) f.push([r, c]); if (!f.length) return; const [r, c] = pick(f); tiles.push({id: ++id, v: rnd(10) ? 2 : 4, r, c}); };
    const draw = () => { tiles.forEach(t => { let e = ts.querySelector(`[data-t="${t.id}"]`); if (!e) { e = document.createElement('div'); e.className = 'x-t'; e.dataset.t = t.id; ts.appendChild(e); } e.style.left = t.c * 25 + '%'; e.style.top = t.r * 25 + '%'; if (e.dataset.v !== String(t.v)) { e.dataset.v = t.v; e.innerHTML = `<b>${t.v}</b>`; } }); };
    const stuck = () => { for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) { const t = cell(r, c); if (!t) return false; const a = cell(r + 1, c), b = cell(r, c + 1); if ((a && a.v === t.v) || (b && b.v === t.v)) return false; } return true; };
    const go = d => { if (lock || over) return; const hz = d === 'left' || d === 'right', rev = d === 'right' || d === 'down'; let mv = false; const up = [];
      for (let k = 0; k < S; k++) { let line = range(S, i => rev ? S - 1 - i : i).map(i => hz ? cell(k, i) : cell(i, k)).filter(Boolean); let pos = 0, last = null;
        line.forEach(t => { if (last && last.v === t.v && !last.mg) { t.dead = true; last.mg = true; const p = pos - 1, q = rev ? S - 1 - p : p; hz ? t.c = q : t.r = q; up.push([last, t]); mv = true; } else { const q = rev ? S - 1 - pos : pos; if ((hz ? t.c : t.r) !== q) mv = true; hz ? t.c = q : t.r = q; last = t; pos++; } }); }
      if (!mv) return; lock = true; draw(); T().sfx(up.length ? 'pop' : 'tick');
      T().later(() => { up.forEach(([a, b]) => { a.v *= 2; a.mg = false; best = Math.max(best, a.v); const e = ts.querySelector(`[data-t="${b.id}"]`); e && e.remove(); }); tiles = tiles.filter(t => !t.dead); add(); draw(); up.forEach(([a]) => { const e = ts.querySelector(`[data-t="${a.id}"]`); e.classList.remove('mg'); void e.offsetWidth; e.classList.add('mg'); }); T().score(`${best} / ${goal}`); lock = false;
        if (best >= goal) { over = true; T().good(bd); T().later(() => T().finish(0, 4), 1100); } else if (stuck()) { over = true; T().tip('格子滿了！'); T().later(() => T().finish(best * 2 >= goal ? 1 : 3, 4), 1300); } }, 130); };
    add(); add(); draw(); T().score(`2 / ${goal}`); speak('一樣的數字撞在一起，會合體變大');
    on(stg, e => { const b = e.target.closest('[data-d]'); if (b) go(b.dataset.d); });
    let s = null; const press = d => root.querySelector(`[data-d="${d}"]`).click();
    bd.addEventListener('pointerdown', e => { s = [e.clientX, e.clientY]; }); const end = e => { if (!s) return; const x = e.clientX - s[0], y = e.clientY - s[1]; s = null; if (Math.max(Math.abs(x), Math.abs(y)) < 22) return; press(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up')); };
    window.addEventListener('pointerup', end);
    const key = e => { if (!root.isConnected || !document.querySelector('#gameOv.on')) { document.removeEventListener('keydown', key); window.removeEventListener('pointerup', end); return; } const d = {ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down'}[e.key]; if (d) { e.preventDefault(); press(d); } }; document.addEventListener('keydown', key);
  }

  function balance(stg, L) {
    rounds(stg, 5, (r, R) => {
      const set = L === 2 ? [1, 2, 3, 5] : [1, 2, 5, 10, 20]; let N, tray;
      if (L === 1) { N = ri(2, 6); tray = [1]; } else { const base = range(ri(2, 3), () => pick(set)); N = base.reduce((a, b) => a + b, 0); tray = shuffle(base.concat(range(L === 2 ? 2 : 3, () => pick(set)))); }
      const used = []; let lock = false; const wt = v => `<span class="x-w w${v}"><b>${v}</b></span>`;
      const root = put(stg, 'x-bal', `${ask(L === 1 ? '讓兩邊一樣重' : `讓天平平衡：另一邊放 ${N}`, L === 1 ? 'Make both sides the same' : `Balance the scale: make ${N}`)}<div class="x-sc"><div class="x-post"></div><div class="x-beam"><div class="x-pan l"><div class="ld">${L === 1 ? im('1f34e').repeat(N) : `<span class="x-gift">${im('1f381')}<b>${N}</b></span>`}</div></div><div class="x-pan r"><div class="ld"></div></div></div></div>
        <div class="x-tray">${L === 1 ? `<button data-w="0">${im('1f34e')}<small>放一顆</small></button>` : tray.map((v, i) => `<button data-w="${i}">${wt(v)}</button>`).join('')}</div>`);
      const beam = root.querySelector('.x-beam'), rp = root.querySelector('.r .ld'); const val = i => L === 1 ? 1 : tray[i];
      const draw = () => { const s = used.reduce((a, i) => a + val(i), 0), d = Math.max(-1, Math.min(1, (s - N) / Math.max(3, N * .6))); beam.style.setProperty('--t', (d * 13).toFixed(1) + 'deg'); rp.innerHTML = used.map((i, k) => `<button data-u="${k}">${L === 1 ? im('1f34e') : wt(tray[i])}</button>`).join(''); if (L > 1) root.querySelectorAll('[data-w]').forEach((b, i) => { b.disabled = used.includes(i); }); return s; };
      draw(); speak(L === 1 ? '點蘋果，讓兩邊一樣重' : `讓天平平衡，另一邊放${N}`);
      const chk = s => { if (s === N) { lock = true; T().later(() => { T().good(beam); T().tip(L === 1 ? `兩邊都是 ${N} 顆！` : used.map(i => tray[i]).join(' ＋ ') + ` ＝ ${N}`); R.next(1600); }, 450); } else if (s > N) { R.miss(); T().tip('太重了！點一下拿下來'); } };
      on(stg, e => { if (lock) return; const w = e.target.closest('[data-w]'), u = e.target.closest('[data-u]'); if (w && !w.disabled) { if (L === 1 && used.length >= 9) return; used.push(+w.dataset.w); T().sfx('pop'); chk(draw()); } else if (u) { used.splice(+u.dataset.u, 1); T().sfx('flip'); chk(draw()); } });
    });
  }

  /* ================= 英文 ================= */
  const EW = {cat: '1f431', dog: '1f436', pig: '1f437', sun: '1f31e', bus: '1f68c', hat: '1f3a9', bat: '1f987', fox: '1f98a', box: '1f4e6', hen: '1f414', bug: '1f41b', key: '1f511', pin: '1f4cc', pen: '1f58a-fe0f', ten: 'N-10', bag: '1f45c', log: '1fab5', leg: '1f9b5', bow: '1f380', cow: '1f42e',
    fish: '1f41f', duck: '1f986', frog: '1f438', star: '2b50', tree: '1f333', ball: '26bd', cake: '1f382', moon: '1f319', book: '1f4d6', bear: '1f43b', ship: '1f6a2', boat: '26f5', milk: '1f95b', bell: '1f514', goat: '1f410', coat: '1f9e5', boot: '1f462', hook: '1fa9d', nose: '1f443', rose: '1f339', pear: '1f350', ring: '1f48d',
    apple: '1f34e', banana: '1f34c', tiger: '1f42f', train: '1f682', house: '1f3e0', mouse: '1f42d', robot: '1f916', snake: '1f40d', zebra: '1f993', lemon: '1f34b', pizza: '1f355', rocket: '1f680', rabbit: '1f430', cookie: '1f36a', flower: '1f338', monkey: '1f435', guitar: '1f3b8', dragon: '1f409', castle: '1f3f0', carrot: '1f955'};
  const E1 = 'cat dog pig sun bus hat bat fox box hen bug key'.split(' '), E2 = 'fish duck frog star tree ball cake moon book bear ship boat milk bell'.split(' '), E3 = 'apple banana tiger train house mouse robot snake zebra lemon pizza rocket rabbit cookie flower monkey guitar dragon castle carrot'.split(' ');

  function rocket(stg, L) {
    const N = 6, ws = pick([E1, E2, E3][L - 1], N);
    rounds(stg, N, (r, R) => {
      const w = ws[r]; const ex = L === 1 ? 0 : L; const extra = pick([...'abcdefghiklmnoprstuwy'].filter(c => !w.includes(c)), ex); const lt = shuffle([...w].concat(extra)); let i = 0, lock = false;
      const root = put(stg, 'x-rk', `${ask('拼出這個字，幫火箭加油', 'Spell the word to fuel the rocket')}<div class="x-sky"><div class="x-ship" style="--p:${r / N}">${im('1f680')}</div>${im('1f319', 'mn')}</div><div class="x-pic">${im(EW[w])}</div><div class="x-sl">${[...w].map(c => `<span>${L === 1 ? c : ''}</span>`).join('')}</div><div class="x-lt">${lt.map(c => `<button data-c="${c}">${c}</button>`).join('')}</div>`);
      speak('', w); const sl = root.querySelectorAll('.x-sl span'); let wrong = 0;
      on(stg, e => { if (e.target.closest('.x-pic')) return sayEn(w); const b = e.target.closest('[data-c]'); if (!b || b.disabled || lock) return;
        if (b.dataset.c === w[i]) { b.disabled = true; sl[i].textContent = w[i]; sl[i].classList.add('on'); i++; wrong = 0; T().sfx('pop'); if (i === w.length) { lock = true; T().good(root.querySelector('.x-sl')); sayEn(w); root.querySelector('.x-ship').style.setProperty('--p', (r + 1) / N); root.querySelector('.x-ship').classList.add('go'); R.next(1800); } }
        else { R.miss(); T().bad(b); wrong++; if (wrong >= 2) { sl[i].textContent = w[i]; sl[i].classList.add('hint'); } } });
    });
  }

  const SIGHT = 'the said was you they have with come what when who does because always around before many people little some want where there could would again pretty please'.split(' ');
  const CONF = {b: 'dp', d: 'bp', p: 'bq', q: 'p', m: 'nw', n: 'mh', w: 'mv', c: 'k', k: 'c', i: 'l', l: 'i'};
  function fishing(stg, L) {
    const N = 7, abc = [...'abcdefghijklmnopqrstuvwxyz'], tl = pick(abc, N), sw = pick(SIGHT, N); const pool = E1.concat(E2, E3.filter(w => w.length < 6)); const firsts = pick([...new Set(pool.map(w => w[0]))].filter(c => c !== 'k'), N);
    const COL = ['#E9A98B', '#8FB6D9', '#A9C99A', '#E5C27A', '#C3A6D1', '#E29CA8'];
    rounds(stg, N, (r, R) => {
      let ans, items, zh, en, sp;
      if (L === 1) { ans = tl[r]; items = [ans].concat(pick(abc.filter(c => c !== ans && !(CONF[ans] || '').includes(c)), 4)); zh = `釣起字母 <span class="x-ltr">${ans.toUpperCase()}</span>`; en = `Catch the letter ${ans.toUpperCase()}`; sp = `Catch the letter ${ans.toUpperCase()}`; }
      else if (L === 2) { const f = firsts[r]; ans = pick(pool.filter(w => w[0] === f)); items = [ans].concat(pick(pool.filter(w => w[0] !== f && !(f === 'c' && w[0] === 'k')), 4)); zh = `哪個東西是 <span class="x-ltr">${f}</span> 開頭？`; en = `Which one starts with ${f}?`; sp = `Which one starts with ${f.toUpperCase()}?`; }
      else { ans = sw[r]; items = [ans].concat(pick(SIGHT.filter(w => w !== ans), 5)); zh = '聽聽看，釣起這個字'; en = 'Listen and catch the word'; sp = ans; }
      const lanes = shuffle(items); let lock = false;
      const fish = (it, i) => `<button class="x-fish ${i % 2 ? 'rv' : ''}" data-v="${it}" style="--y:${(i + .5) / lanes.length};--du:${11 + (i * 37 % 5)}s;--de:-${(i * 2.7 + 1).toFixed(1)}s;--k:${COL[i % 6]}"><svg viewBox="0 0 140 80"><g class="tl"><path d="M100 40Q122 8 137 10Q126 40 137 70Q122 72 100 40Z" fill="var(--k)"/><path d="M112 32L130 20M114 40h16M112 48L130 60" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></g><path d="M40 8Q62-10 90 14ZM46 72Q62 84 82 68Z" fill="var(--k)"/><path d="M40 8Q62-10 90 14ZM46 72Q62 84 82 68Z" fill="#00000022"/><ellipse cx="60" cy="40" rx="56" ry="35" fill="var(--k)"/><path d="M6 48Q24 75 60 75T113 48Q90 62 60 62T6 48Z" fill="#00000017"/><ellipse cx="56" cy="17" rx="34" ry="7" fill="#fff" opacity=".38"/><circle cx="26" cy="46" r="5" fill="#F27F7F" opacity=".45"/><circle cx="20" cy="32" r="6" fill="#fff"/><circle cx="19" cy="32" r="3" fill="#2B2F45"/><path d="M8 50Q16 55 22 50" fill="none" stroke="#2B2F45" stroke-width="2.4" stroke-linecap="round"/></svg><span>${L === 2 ? im(EW[it]) : it}</span></button>`;
      const root = put(stg, 'x-pondf', `${ask(zh, en)}<div class="x-sea">${lanes.map(fish).join('')}<div class="x-line"></div></div>`); speak('', sp);
      on(stg, e => { const f = e.target.closest('.x-fish'); if (!f || lock) return;
        if (f.dataset.v === ans) { lock = true; const sea = root.querySelector('.x-sea'), a = f.getBoundingClientRect(), b = sea.getBoundingClientRect(), k = sea.offsetWidth / b.width || 1; const x = (a.left - b.left) * k, y = (a.top - b.top) * k; f.classList.add('got'); f.style.left = x + 'px'; f.style.top = y + 'px'; const ln = root.querySelector('.x-line'); ln.style.left = x + a.width * k / 2 + 'px'; ln.style.height = y + 12 + 'px'; T().good(null, 'bubble'); sayEn(L === 1 ? ans.toUpperCase() : ans); T().later(() => { f.style.top = '-140px'; ln.style.height = 0; }, 550); R.next(1500); }
        else { R.miss(); T().bad(null); f.classList.add('no'); T().later(() => f.classList.remove('no'), 500); T().later(() => sayEn(L === 1 ? f.dataset.v.toUpperCase() : f.dataset.v), 350); T().tip(L === 2 ? f.dataset.v : `這是 ${f.dataset.v}`); } });
    });
  }

  function wsearch(stg, L) {
    const S = [5, 6, 8][L - 1], cnt = [3, 4, 5][L - 1], dirs = [[[0, 1]], [[0, 1], [1, 0]], [[0, 1], [1, 0], [1, 1]]][L - 1];
    const src = [E1, E1.concat(E2), E2.concat(E3.filter(w => w.length <= 6))][L - 1]; let g, pos, ws, ok = false, tries = 0;
    while (!ok && tries++ < 300) { ws = pick(src, cnt); g = range(S, () => Array(S).fill('')); pos = {}; ok = ws.every(w => { for (let t = 0; t < 60; t++) { const [dr, dc] = pick(dirs), r = rnd(S), c = rnd(S); const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1); if (er >= S || ec >= S) continue; if ([...w].every((ch, i) => !g[r + dr * i][c + dc * i] || g[r + dr * i][c + dc * i] === ch)) { [...w].forEach((ch, i) => { g[r + dr * i][c + dc * i] = ch; }); pos[w] = [r, c, er, ec]; return true; } } return false; }); }
    for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) if (!g[r][c]) g[r][c] = pick([...'bcdfghklmnprstwy']);
    let first = null, found = 0, miss = 0; const done = {};
    const root = put(stg, 'x-ws', `${ask('找出圖片的英文字：點第一個和最後一個字母', 'Find each word. Tap its first and last letter.')}<div class="x-wl">${ws.map(w => `<button data-w="${w}">${im(EW[w])}<b>${L === 3 ? '' : w}</b></button>`).join('')}</div><div class="x-gd" style="--s:${S}">${g.flatMap((row, r) => row.map((ch, c) => `<button data-p="${r},${c}">${ch}</button>`)).join('')}</div>`);
    const gd = root.querySelector('.x-gd'), at = (r, c) => gd.children[r * S + c]; T().score(`0 / ${cnt}`); speak('找出圖片的英文字，點第一個和最後一個字母');
    const clr = () => { gd.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); first = null; };
    on(stg, e => { const w = e.target.closest('[data-w]'); if (w) return sayEn(w.dataset.w); const b = e.target.closest('[data-p]'); if (!b) return; T().sfx('tick');
      if (first === b) return clr(); if (!first) { first = b; b.classList.add('sel'); return; }
      const [r1, c1] = first.dataset.p.split(',').map(Number), [r2, c2] = b.dataset.p.split(',').map(Number); const n = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)), dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1); const line = (r1 + dr * n === r2 && c1 + dc * n === c2) ? range(n + 1, i => [r1 + dr * i, c1 + dc * i]) : null;
      const str = line ? line.map(([r, c]) => g[r][c]).join('') : '', hit = ws.find(x => !done[x] && (x === str || x === [...str].reverse().join('')));
      clr(); if (hit) { done[hit] = 1; line.forEach(([r, c]) => at(r, c).classList.add('hit', 'k' + found % 5)); found++; T().good(b); sayEn(hit); const li = root.querySelector(`[data-w="${hit}"]`); li.classList.add('on'); li.querySelector('b').textContent = hit; T().score(`${found} / ${cnt}`); if (found === cnt) T().later(() => T().finish(miss, cnt + 2), 1200); }
      else if (line && n >= 2) { miss++; T().bad(b); if (miss % 3 === 0) { const h = ws.find(x => !done[x]), [hr, hc] = pos[h]; at(hr, hc).classList.add('hintc'); T().tip('提示：從亮亮的字母開始'); T().later(() => at(hr, hc).classList.remove('hintc'), 2600); } } else { first = b; b.classList.add('sel'); } });
    let dn = null; const cellAt = e => { const x = document.elementFromPoint(e.clientX, e.clientY); return x && x.closest && x.closest('[data-p]'); };
    gd.addEventListener('pointerdown', e => { dn = cellAt(e); }); gd.addEventListener('pointerup', e => { const u = cellAt(e), d = dn; dn = null; if (d && u && d !== u) { if (first) first.click(); d.click(); u.click(); } });
  }

  const SENT = [[['I see a cat.', 'cat'], ['I like my dog.', 'dog'], ['The sun is hot.', 'sun'], ['He has a hat.', 'hat'], ['This is a bus.', 'bus'], ['The pig is big.', 'pig'], ['I have a book.', 'book'], ['Look at the fish.', 'fish']],
    [['The frog can jump very high.', 'frog'], ['I eat an apple every day.', 'apple'], ['My dog likes to play ball.', 'ball'], ['We go to school by bus.', 'bus'], ['The hen sat in the box.', 'hen'], ['She has a red flower.', 'flower'], ['The moon is out at night.', 'moon'], ['He gave me a birthday cake.', 'cake']],
    [['Do you want to ride the train with me?', 'train'], ['My sister and I baked cookies for Grandma.', 'cookie'], ['The rabbit hid under the bed all night.', 'rabbit'], ['How many stars can you see tonight?', 'star'], ['We built a robot that can dance.', 'robot'], ['The mouse ran away when it saw the cat.', 'mouse'], ['I put on my coat because it was cold.', 'coat'], ['A dragon lived in the old castle.', 'dragon']]];
  function train(stg, L) {
    const qs = pick(SENT[L - 1], 5);
    rounds(stg, 5, (r, R) => {
      const [s, p] = qs[r], ws = s.split(' '); let mix = shuffle(ws), g = 0; while (mix.join() === ws.join() && g++ < 9) mix = shuffle(ws); let i = 0, lock = false, wrong = 0;
      const root = put(stg, 'x-tr', `${ask('聽一聽，把車廂照順序接起來', 'Listen. Hook up the words in order.')}<div class="x-pic">${im(EW[p])}</div><div class="x-rail"><span class="eng">${im('1f682')}</span>${ws.map(() => '<span class="car"></span>').join('')}</div><div class="x-lt w">${mix.map(w => `<button data-w="${w}">${w}</button>`).join('')}</div>`); speak('', s);
      const cars = root.querySelectorAll('.car');
      on(stg, e => { const b = e.target.closest('[data-w]'); if (!b || b.disabled || lock) return;
        if (b.dataset.w === ws[i]) { b.disabled = true; cars[i].textContent = ws[i]; cars[i].classList.add('on'); i++; wrong = 0; T().sfx('pop'); if (i === ws.length) { lock = true; T().good(root.querySelector('.x-pic')); sayEn(s); root.querySelector('.x-rail').classList.add('go'); R.next(1400 + ws.length * 330); } }
        else { R.miss(); T().bad(b); if (++wrong >= 2) { const h = [...root.querySelectorAll('[data-w]')].find(x => !x.disabled && x.dataset.w === ws[i]); h && h.classList.add('hintc'); } else sayEn(s); } });
    });
  }

  const LAD = [[['cat', 'hat', 'bat', 'bag', 'bug', 'bus'], ['fox', 'box', 'bow', 'cow'], ['pig', 'pin', 'pen', 'hen', 'ten']], [['cat', 'hat', 'bat', 'bag', 'bug', 'bus'], ['fox', 'box', 'bow', 'cow'], ['pig', 'pin', 'pen', 'hen', 'ten'], ['dog', 'log', 'leg']], [['boat', 'goat', 'coat'], ['boot', 'book', 'hook'], ['bell', 'ball'], ['nose', 'rose'], ['bear', 'pear'], ['house', 'mouse'], ['bat', 'bag', 'bug', 'bus']]];
  function magic(stg, L) {
    const chain = L === 1 ? [pick(LAD[0])] : shuffle(LAD[L - 1]); const st = []; chain.forEach(c => { for (let i = 1; i < c.length; i++) st.push([c[i - 1], c[i]]); }); if (st.length < 5) { const o = LAD[0].find(c => c !== chain[0]); for (let i = 1; i < o.length; i++) st.push([o[i - 1], o[i]]); }
    const q = st.slice(0, L === 1 ? 5 : 7);
    rounds(stg, q.length, (r, R) => {
      const [a, b] = q[r], k = [...a].findIndex((c, i) => c !== b[i]); const opts = shuffle([b[k]].concat(pick([...'abdfghlmnprstw'].filter(c => c !== b[k] && c !== a[k] && !Object.keys(EW).includes(a.slice(0, k) + c + a.slice(k + 1))), 3))); let sel = L < 3 ? k : -1, lock = false;
      const root = put(stg, 'x-mg', `${ask(`把 <span class="x-ltr">${a}</span> 變成 <span class="x-ltr">${L === 3 ? '?' : b.slice(0, k) + '_' + b.slice(k + 1)}</span>，只能換一個字母`, L === 3 ? 'Change one letter to match the picture' : 'Pick the new letter')}<div class="x-two"><div class="c1">${im(EW[a])}</div><svg viewBox="0 0 40 24"><path d="M3 12h30M25 4l9 8-9 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="c2">${im(EW[b])}</div></div><div class="x-sl big">${[...a].map((c, i) => `<button data-i="${i}" class="${i === sel ? 'sel' : ''}">${c}</button>`).join('')}</div><div class="x-lt">${opts.map(c => `<button data-c="${c}">${c}</button>`).join('')}</div>`); speak('', b);
      on(stg, e => { if (lock) return; if (e.target.closest('.c1')) return sayEn(a); if (e.target.closest('.c2')) return sayEn(b); const p = e.target.closest('[data-i]'), c = e.target.closest('[data-c]');
        if (p && L === 3) { root.querySelectorAll('[data-i]').forEach(x => x.classList.remove('sel')); if (+p.dataset.i !== k) { R.miss(); T().bad(p); sel = -1; T().tip('這個字母不用換喔'); } else { sel = k; p.classList.add('sel'); T().sfx('pop'); } }
        else if (c) { if (sel < 0) return T().tip('先點要換掉的字母'); if (c.dataset.c === b[k]) { lock = true; const s = root.querySelectorAll('[data-i]')[k]; s.textContent = b[k]; s.classList.add('on'); T().good(root.querySelector('.x-sl')); sayEn(b); R.next(1500); } else { R.miss(); T().bad(c); T().tip(a.slice(0, k) + c.dataset.c + a.slice(k + 1) + ' 不對喔'); } } });
    });
  }

  /* ================= 中文 ================= */
  const ZW = [[['貓', 'ㄇ', 'ㄠ', '', '1f431'], ['馬', 'ㄇ', 'ㄚ', 'ˇ', '1f434'], ['狗', 'ㄍ', 'ㄡ', 'ˇ', '1f436'], ['刀', 'ㄉ', 'ㄠ', '', '1f52a'], ['書', 'ㄕ', 'ㄨ', '', '1f4d5'], ['豬', 'ㄓ', 'ㄨ', '', '1f437'], ['車', 'ㄔ', 'ㄜ', '', '1f697'], ['包', 'ㄅ', 'ㄠ', '', '1f45c'], ['手', 'ㄕ', 'ㄡ', 'ˇ', '270b'], ['雞', 'ㄐ', 'ㄧ', '', '1f414']],
    [['鹿', 'ㄌ', 'ㄨ', 'ˋ', '1f98c'], ['兔', 'ㄊ', 'ㄨ', 'ˋ', '1f430'], ['筆', 'ㄅ', 'ㄧ', 'ˇ', '270f-fe0f'], ['傘', 'ㄙ', 'ㄢ', 'ˇ', '2602-fe0f'], ['茶', 'ㄔ', 'ㄚ', 'ˊ', '1f375'], ['燈', 'ㄉ', 'ㄥ', '', '1f4a1'], ['糖', 'ㄊ', 'ㄤ', 'ˊ', '1f36c'], ['馬', 'ㄇ', 'ㄚ', 'ˇ', '1f434'], ['狗', 'ㄍ', 'ㄡ', 'ˇ', '1f436'], ['手', 'ㄕ', 'ㄡ', 'ˇ', '270b'], ['樹', 'ㄕ', 'ㄨ', 'ˋ', '1f333'], ['麵', 'ㄇ', 'ㄧㄢ', 'ˋ', '1f35c']],
    [['花', 'ㄏ', 'ㄨㄚ', '', '1f338'], ['熊', 'ㄒ', 'ㄩㄥ', 'ˊ', '1f43b'], ['船', 'ㄔ', 'ㄨㄢ', 'ˊ', '26f5'], ['星', 'ㄒ', 'ㄧㄥ', '', '2b50'], ['牛', 'ㄋ', 'ㄧㄡ', 'ˊ', '1f42e'], ['球', 'ㄑ', 'ㄧㄡ', 'ˊ', '26bd'], ['象', 'ㄒ', 'ㄧㄤ', 'ˋ', '1f418'], ['鳥', 'ㄋ', 'ㄧㄠ', 'ˇ', '1f426'], ['鞋', 'ㄒ', 'ㄧㄝ', 'ˊ', '1f45f'], ['心', 'ㄒ', 'ㄧㄣ', '', '2764-fe0f'], ['橋', 'ㄑ', 'ㄧㄠ', 'ˊ', '1f309'], ['床', 'ㄔ', 'ㄨㄤ', 'ˊ', '1f6cf-fe0f']]];
  const INI = [...'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄗㄙ'], FIN = [['ㄚ', 'ㄧ', 'ㄨ', 'ㄜ', 'ㄠ', 'ㄡ'], ['ㄚ', 'ㄧ', 'ㄨ', 'ㄠ', 'ㄡ', 'ㄢ', 'ㄤ', 'ㄥ', 'ㄧㄢ'], ['ㄨㄚ', 'ㄩㄥ', 'ㄨㄢ', 'ㄧㄥ', 'ㄧㄡ', 'ㄧㄤ', 'ㄧㄠ', 'ㄧㄝ', 'ㄧㄣ', 'ㄨㄤ']];
  const TN = ['', 'ˊ', 'ˇ', 'ˋ'], TNN = {'': '一聲', 'ˊ': '二聲', 'ˇ': '三聲', 'ˋ': '四聲'};
  function reels(stg, L) {
    const ws = pick(ZW[L - 1], 6);
    rounds(stg, 6, (r, R) => {
      const [h, a, b, t, ic] = ws[r]; const n = L === 1 ? 3 : 4; const mk = (v, pool) => { const o = shuffle([v].concat(pick(pool.filter(x => x !== v), n - 1))); return {v, o, k: 0}; };
      const rs = [mk(a, INI), mk(b, FIN[L - 1])]; if (L > 1) rs.push({v: t, o: shuffle(TN), k: 0}); let g = 0; rs.forEach(x => { x.k = rnd(x.o.length); }); while (rs.every(x => x.o[x.k] === x.v) && g++ < 9) rs[0].k = (rs[0].k + 1) % rs[0].o.length;
      let lock = false; const lab = (x, i) => { const v = x.o[x.k]; return i === 2 ? `<b class="tn">${v || '－'}</b><small>${TNN[v]}</small>` : `<b class="v${v.length}">${v}</b>`; }; const ar = (d, i) => `<button class="x-tw" data-r="${i}" data-d="${d}" aria-label="${d > 0 ? '下一個' : '上一個'}"><svg viewBox="0 0 24 14"><path d="M3 ${d < 0 ? 12 : 2}L12 ${d < 0 ? 3 : 11}L21 ${d < 0 ? 12 : 2}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
      const root = put(stg, 'x-rl', `${ask('轉一轉，拼出這個字的注音', 'Turn the wheels to spell the sound')}<div class="x-pic">${im(ic)}<span>${h}</span></div><div class="x-mc">${rs.map((x, i) => `<div class="xrl">${ar(-1, i)}<div class="xwin" data-w="${i}">${lab(x, i)}</div>${ar(1, i)}</div>`).join('')}${L === 1 && t ? `<div class="xrl fx"><div class="xwin"><b class="tn">${t}</b><small>${TNN[t]}</small></div></div>` : ''}</div><button class="x-ok">拉！<small>Pull!</small></button>`); speak(h);
      on(stg, e => { if (lock) return; if (e.target.closest('.x-pic')) return say(h); const b2 = e.target.closest('[data-r]');
        if (b2) { const i = +b2.dataset.r, x = rs[i]; x.k = (x.k + +b2.dataset.d + x.o.length) % x.o.length; const w = root.querySelector(`[data-w="${i}"]`); w.innerHTML = lab(x, i); w.classList.remove('dn', 'up'); void w.offsetWidth; w.classList.add(+b2.dataset.d > 0 ? 'up' : 'dn'); w.classList.remove('no', 'yes'); T().sfx('tick'); }
        else if (e.target.closest('.x-ok')) { let ok = true; rs.forEach((x, i) => { const w = root.querySelector(`[data-w="${i}"]`), y = x.o[x.k] === x.v; w.classList.toggle('yes', y); w.classList.toggle('no', !y); ok = ok && y; }); if (ok) { lock = true; root.querySelector('.x-pic span').innerHTML = zc(h, a + b + t); T().good(root.querySelector('.x-mc')); say(h); R.next(1700); } else { R.miss(); T().bad(root.querySelector('.x-mc')); T().tip('綠色的對了，再轉紅色的'); T().later(() => say(h), 500); } } });
    });
  }

  /* 象形字：自己畫的古字線條 */
  const PG = {日: ['ㄖˋ', '1f31e', '<circle cx="50" cy="50" r="32"/><circle cx="50" cy="50" r="4" fill="currentColor"/>'], 月: ['ㄩㄝˋ', '1f319', '<path d="M62 14A38 38 0 1 0 62 86A46 46 0 0 1 62 14Z"/><path d="M36 44v14"/>'], 山: ['ㄕㄢ', '26f0-fe0f', '<path d="M8 82L26 42L38 62L50 16L63 62L75 42L92 82Z"/>'], 水: ['ㄕㄨㄟˇ', '1f4a7', '<path d="M54 10Q36 30 50 50T46 90"/><path d="M26 22q-6 8 0 16M24 58q-6 8 0 16M76 22q-6 8 0 16M76 58q-6 8 0 16"/>'], 火: ['ㄏㄨㄛˇ', '1f525', '<path d="M50 10Q40 40 26 26Q8 62 30 84Q50 92 70 84Q92 62 74 26Q60 40 50 10Z"/>'], 木: ['ㄇㄨˋ', '1f333', '<path d="M50 10v80M50 40Q26 38 20 14M50 40Q74 38 80 14M50 60Q28 64 20 88M50 60Q72 64 80 88"/>'], 人: ['ㄖㄣˊ', '1f9cd', '<path d="M60 10Q54 40 58 90M56 34Q36 44 26 66"/>'], 口: ['ㄎㄡˇ', '1f444', '<path d="M16 28Q16 80 50 82T84 28M16 40h68"/>'], 目: ['ㄇㄨˋ', '1f440', '<path d="M8 50Q50 8 92 50Q50 92 8 50Z"/><circle cx="50" cy="50" r="15"/><circle cx="50" cy="50" r="4" fill="currentColor"/>'], 田: ['ㄊㄧㄢˊ', '1f33e', '<rect x="14" y="14" width="72" height="72" rx="6"/><path d="M50 14v72M14 50h72"/>'], 雨: ['ㄩˇ', '1f327-fe0f', '<path d="M10 16h80M26 34v10M42 34v10M58 34v10M74 34v10M26 56v10M42 56v10M58 56v10M74 56v10M34 76v10M50 76v10M66 76v10"/>'], 門: ['ㄇㄣˊ', '1f6aa', '<path d="M18 10v80M82 10v80M18 16h24v36H18M82 16H58v36h24M42 52v38M58 52v38M30 16v36M70 16v36"/>'], 魚: ['ㄩˊ', '1f41f', '<path d="M50 6L30 28Q18 50 40 68L26 92L50 80L74 92L60 68Q82 50 70 28Z"/><path d="M30 34h40M27 48h46M34 60h32M50 24v42"/>'], 耳: ['ㄦˇ', '1f442', '<path d="M66 88Q60 72 72 54Q90 14 52 12Q22 14 28 46M44 40Q44 26 56 28T56 52Q44 60 54 72"/>'], 手: ['ㄕㄡˇ', '270b', '<path d="M50 92V34M50 60Q22 54 18 22M50 60Q78 54 82 22M50 46Q36 42 34 12M50 46Q64 42 66 12"/>']};
  const glyph = k => `<svg class="x-gl" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${PG[k][2]}</svg>`;
  function ancient(stg, L) {
    const n = [3, 4, 5][L - 1], bag = shuffle(L === 1 ? [...'日月山水火木人口田'] : Object.keys(PG));
    rounds(stg, 3, (r, R) => {
      const ks = bag.slice(r * n, r * n + n), bt = shuffle(ks), tp = shuffle(ks); let sel = null, left = n, lock = false;
      const root = put(stg, 'x-an', `${ask('三千年前的字，長得像圖畫！把古字和現在的字連起來', 'Match each ancient picture-word to today’s character')}<div class="x-r1">${tp.map(k => `<button data-a="${k}" class="old">${glyph(k)}${L === 1 ? im(PG[k][1], 'xmini') : ''}</button>`).join('')}</div><div class="x-r2">${bt.map(k => `<button data-b="${k}">${L < 3 ? zc(k, PG[k][0]) : `<span class="x-zc"><span>${k}</span></span>`}</button>`).join('')}</div>`); speak(r ? '再來連連看' : '古時候的字，長得像圖畫。連連看！');
      on(stg, e => { if (lock) return; const b = e.target.closest('[data-a],[data-b]'); if (!b || b.classList.contains('ok')) return; const k = b.dataset.a || b.dataset.b, up = !!b.dataset.a; T().sfx('card'); if (!up || L === 1) say(k);
        if (!sel || !!sel.dataset.a === up) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
        const k2 = sel.dataset.a || sel.dataset.b, s = sel; sel = null; s.classList.remove('sel');
        if (k === k2) { const o = up ? b : s, w = up ? s : b; o.classList.add('ok'); w.classList.add('ok'); o.innerHTML = im(PG[k][1]) + `<em>${glyph(k)}</em>`; T().good(w); w.innerHTML = zc(k, PG[k][0]); say(k); if (!--left) { lock = true; R.next(1700); } }
        else { R.miss(); T().bad(b); T().tip('看看形狀像什麼？'); } });
    });
  }

  /* [字, 注音, 左(上), 右(下), 例詞, 例詞裡用□代表, 英文] */
  const CB = [['明', 'ㄇㄧㄥˊ', '日', '月', '明天', 'tomorrow', 1], ['好', 'ㄏㄠˇ', '女', '子', '你好', 'hello', 1], ['林', 'ㄌㄧㄣˊ', '木', '木', '樹林', 'woods', 1], ['男', 'ㄋㄢˊ', '田', '力', '男生', 'boy', 1], ['尖', 'ㄐㄧㄢ', '小', '大', '尖尖的', 'pointy', 1], ['看', 'ㄎㄢˋ', '手', '目', '看書', 'read a book', 1], ['星', 'ㄒㄧㄥ', '日', '生', '星星', 'star', 1], ['炎', 'ㄧㄢˊ', '火', '火', '炎熱', 'burning hot', 1], ['岩', 'ㄧㄢˊ', '山', '石', '岩石', 'rock', 1],
    ['雷', 'ㄌㄟˊ', '雨', '田', '打雷', 'thunder', 2], ['問', 'ㄨㄣˋ', '門', '口', '問問題', 'ask', 2], ['晴', 'ㄑㄧㄥˊ', '日', '青', '晴天', 'sunny day', 2], ['睛', 'ㄐㄧㄥ', '目', '青', '眼睛', 'eye', 2], ['媽', 'ㄇㄚ', '女', '馬', '媽媽', 'mom', 2], ['歪', 'ㄨㄞ', '不', '正', '歪歪的', 'crooked', 2], ['鳴', 'ㄇㄧㄥˊ', '口', '鳥', '鳥鳴', 'birdsong', 2], ['地', 'ㄉㄧˋ', '土', '也', '草地', 'grass', 2], ['音', 'ㄧㄣ', '立', '日', '音樂', 'music', 2], ['休', 'ㄒㄧㄡ', '人', '木', '休息', 'rest', 2]];
  function combine(stg, L) {
    const qs = pick(CB.filter(x => L === 1 ? x[6] === 1 : L === 2 ? true : x[6] === 2), 6); const parts = [...'日月女子木田力小大手目生火山石雨門口青馬土人'];
    rounds(stg, 6, (r, R) => {
      const [c, z, a, b, w, en] = qs[r]; const bad = parts.filter(p => p !== a && p !== b); const tray = shuffle([a, b].concat(pick(bad, [2, 3, 4][L - 1]))); let sel = [], lock = false;
      const root = put(stg, 'x-cb', `${ask(L === 1 ? `哪兩個字合起來是「<span class="kai">${c}</span>」？` : `拼出「<span class="kai">${w.replace(c, '□').split(c).join('□')}</span>」的□`, `Make the word for “${en}”`)}<div class="x-mx"><span class="s"></span><i>＋</i><span class="s"></span><i>＝</i><span class="s t">${L === 1 ? c : '?'}</span></div><div class="x-lt k">${tray.map(p => `<button data-p="${p}">${p}</button>`).join('')}</div>`); const s = root.querySelectorAll('.s'); speak(L === 1 ? `哪兩個字，合起來是，${c}，${w}的${c}` : `${w}，的，${c}`);
      const draw = () => { s[0].textContent = sel[0] ? sel[0].dataset.p : ''; s[1].textContent = sel[1] ? sel[1].dataset.p : ''; root.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('sel', sel.includes(x))); };
      on(stg, e => { const p = e.target.closest('[data-p]'); if (!p || lock) return; T().sfx('pop'); if (sel.includes(p)) { sel = sel.filter(x => x !== p); return draw(); } sel.push(p); draw(); if (sel.length < 2) return;
        const v = sel.map(x => x.dataset.p).sort().join(''); lock = true;
        if (v === [a, b].sort().join('')) T().later(() => { s[0].textContent = a; s[1].textContent = b; root.querySelector('.x-mx').classList.add('fuse'); s[2].innerHTML = zc(c, z); T().good(s[2]); say(`${c}，${w}`); T().tip(`${a} ＋ ${b} ＝ ${c}`); R.next(2000); }, 350);
        else { R.miss(); T().bad(root.querySelector('.x-mx')); T().later(() => { sel = []; draw(); lock = false; }, 800); } });
    });
  }

  const MW = {隻: ['ㄓ', [['貓', '1f431'], ['小鳥', '1f426'], ['兔子', '1f430'], ['老虎', '1f42f'], ['猴子', '1f435']]], 朵: ['ㄉㄨㄛˇ', [['花', '1f338'], ['玫瑰', '1f339'], ['雲', '2601-fe0f'], ['向日葵', '1f33b']]], 輛: ['ㄌㄧㄤˋ', [['汽車', '1f697'], ['公車', '1f68c'], ['腳踏車', '1f6b2'], ['計程車', '1f695']]], 本: ['ㄅㄣˇ', [['書', '1f4d5'], ['筆記本', '1f4d3']]], 把: ['ㄅㄚˇ', [['雨傘', '2602-fe0f'], ['剪刀', '2702-fe0f'], ['鑰匙', '1f511'], ['刀子', '1f52a']]], 條: ['ㄊㄧㄠˊ', [['魚', '1f41f'], ['褲子', '1f456'], ['圍巾', '1f9e3']]], 件: ['ㄐㄧㄢˋ', [['衣服', '1f455'], ['洋裝', '1f457'], ['外套', '1f9e5']]], 雙: ['ㄕㄨㄤ', [['襪子', '1f9e6'], ['手套', '1f9e4'], ['筷子', '1f962']]], 棵: ['ㄎㄜ', [['大樹', '1f333'], ['松樹', '1f332'], ['椰子樹', '1f334']]], 架: ['ㄐㄧㄚˋ', [['飛機', '2708-fe0f'], ['直升機', '1f681']]]};
  function measure(stg, L) {
    const set = L === 1 ? ['隻', '朵', '輛'] : L === 2 ? pick(['隻', '朵', '輛', '把', '本', '條', '棵'], 4) : pick(['把', '條', '件', '雙', '棵', '架', '本'], 5); const N = 10; const pool = shuffle(set.flatMap(m => MW[m][1].map(x => [m, ...x]))); const q = pool.slice(0, N); while (q.length < N) q.push(pick(pool));
    const root = put(stg, 'x-ms', `${ask('這個東西要說「一□」？放進對的箱子', 'Which counting word fits? Tap its box.')}<div class="x-belt"><div class="x-item"></div></div><div class="x-bins n${set.length}">${set.map(m => `<button data-m="${m}">${zc(m, MW[m][0])}<span class="in"></span></button>`).join('')}</div>`);
    let r = 0, miss = 0, first = true, lock = true; const it = root.querySelector('.x-item');
    const go = () => { if (r >= N) return T().finish(miss, N); first = true; T().score(`${r + 1} / ${N}`); const [, n, ic] = q[r]; it.className = 'x-item'; it.innerHTML = im(ic) + `<b>一<u>？</u>${n}</b>`; void it.offsetWidth; it.classList.add('in'); lock = false; speak(n); };
    on(stg, e => { const b = e.target.closest('[data-m]'); if (!b || lock) return; const [m, n, ic] = q[r]; if (b.dataset.m === m) { lock = true; T().good(b); say(`一${m}${n}`); it.querySelector('u').textContent = m; it.classList.add('out'); T().later(() => { b.querySelector('.in').insertAdjacentHTML('beforeend', im(ic)); }, 500); r++; T().later(go, 1500); } else { if (first) miss++; first = false; T().bad(b); T().tip(`一${b.dataset.m}${n}？怪怪的喔`); } }); go();
  }

  const HF = [['蘋果', 'ㄆㄧㄥˊ ㄍㄨㄛˇ', '1f34e', '紅紅圓圓的水果，咬起來脆脆的'], ['兔子', 'ㄊㄨˋ ㄗ˙', '1f430', '耳朵長長的，走路蹦蹦跳跳'], ['雨傘', 'ㄩˇ ㄙㄢˇ', '2602-fe0f', '下雨天出門要帶它'], ['月亮', 'ㄩㄝˋ ㄌㄧㄤˋ', '1f319', '晚上在天空，有時圓有時彎'], ['青蛙', 'ㄑㄧㄥ ㄨㄚ', '1f438', '小時候是蝌蚪，長大會呱呱叫'], ['鑰匙', 'ㄧㄠˋ ㄕ˙', '1f511', '回家開門要用它'], ['蜜蜂', 'ㄇㄧˋ ㄈㄥ', '1f41d', '黃黑條紋，飛來飛去採花蜜'], ['烏龜', 'ㄨ ㄍㄨㄟ', '1f422', '背著硬硬的殼，走得慢慢的'], ['氣球', 'ㄑㄧˋ ㄑㄧㄡˊ', '1f388', '吹得大大的，會飄起來'], ['蛋糕', 'ㄉㄢˋ ㄍㄠ', '1f382', '過生日的時候，上面插蠟燭'], ['火車', 'ㄏㄨㄛˇ ㄔㄜ', '1f682', '有很多車廂，在鐵軌上跑'], ['飛機', 'ㄈㄟ ㄐㄧ', '2708-fe0f', '載著很多人在天上飛'], ['大象', 'ㄉㄚˋ ㄒㄧㄤˋ', '1f418', '鼻子長長的，身體很大'], ['襪子', 'ㄨㄚˋ ㄗ˙', '1f9e6', '穿鞋子以前，先穿上它'], ['星星', 'ㄒㄧㄥ ㄒㄧㄥ', '2b50', '晚上在天空一閃一閃'], ['香蕉', 'ㄒㄧㄤ ㄐㄧㄠ', '1f34c', '黃黃彎彎的，猴子也喜歡吃'], ['時鐘', 'ㄕˊ ㄓㄨㄥ', '23f0', '看它就知道現在幾點'], ['剪刀', 'ㄐㄧㄢˇ ㄉㄠ', '2702-fe0f', '可以剪紙，要小心用'], ['企鵝', 'ㄑㄧˋ ㄜˊ', '1f427', '是鳥卻不會飛，很會游泳'], ['蝴蝶', 'ㄏㄨˊ ㄉㄧㄝˊ', '1f98b', '小時候是毛毛蟲，翅膀很漂亮']];
  function seek(stg, L) {
    const n = [9, 14, 18][L - 1], its = pick(HF, n), N = [6, 8, 8][L - 1], q = pick(its, N); const wide = stg.clientWidth > stg.clientHeight * 1.1; const col = L === 1 ? 3 : wide ? 6 : 4, rows = Math.ceil(n / col);
    const scat = its.map((x, i) => `<button data-n="${x[0]}" style="left:${((i % col + .5) / col * 100 + ri(-3, 3)).toFixed(1)}%;top:${((Math.floor(i / col) + .5) / rows * 100 + ri(-3, 3)).toFixed(1)}%;--r:${ri(-18, 18)}deg;--z:${Math.min(1, (88 + ri(-8, 14)) / 100)}">${im(x[2])}</button>`).join('');
    const root = put(stg, 'x-sk', `<div class="x-qh"></div><div class="x-sceneb" style="--c0:${col};--r0:${rows}">${scat}</div>`); const qh = root.querySelector('.x-qh'); let r = 0, miss = 0, first = true, lock = false;
    const go = () => { if (r >= N) return T().finish(miss, N); first = true; lock = false; const x = q[r]; T().score(`${r + 1} / ${N}`); qh.innerHTML = ask(L === 3 ? x[3] : `找一找：<span class="wz">${zw(x[0], x[1])}</span>`, L === 3 ? 'Listen to the riddle. What is it?' : 'Listen and find it'); speak(L === 3 ? x[3] : x[0]); };
    on(stg, e => { const b = e.target.closest('[data-n]'); if (!b || lock || b.classList.contains('fd')) return; if (b.dataset.n === q[r][0]) { lock = true; T().good(b); b.classList.add('fd'); say(q[r][0]); T().tip(q[r][0]); r++; T().later(go, 1400); } else { if (first) miss++; first = false; T().bad(b); T().tip(`這是${b.dataset.n}`); } }); go();
  }

  /* ================= 自然 ================= */
  const FD = [['兔子', '1f430', '1f96c', '菜葉', '兔子最愛吃草和菜葉，紅蘿蔔只能偶爾吃。', 'rabbit', '草'], ['猴子', '1f435', '1f34c', '香蕉', '猴子喜歡吃水果和嫩葉。', 'monkey', '果'], ['小鳥', '1f426', '1fab1', '蟲', '很多小鳥會抓蟲餵寶寶。', 'bird', '蟲'], ['獅子', '1f981', '1f969', '肉', '獅子是肉食動物，只吃肉。', 'lion', '肉'], ['乳牛', '1f42e', '1f33f', '草', '牛是草食動物，會把草吃下去再吐出來慢慢嚼。', 'cow', '草'], ['無尾熊', '1f428', '1f343', '尤加利葉', '無尾熊幾乎只吃尤加利葉。', 'koala', '葉'], ['企鵝', '1f427', '1f41f', '魚', '企鵝會潛進海裡抓魚吃。', 'penguin', '魚'], ['青蛙', '1f438', '1fab0', '蒼蠅', '青蛙用長長黏黏的舌頭抓蟲。', 'frog', '蟲'], ['蜜蜂', '1f41d', '1f338', '花蜜', '蜜蜂採花蜜，做成蜂蜜。', 'bee', '花'], ['松鼠', '1f43f-fe0f', '1f330', '堅果', '松鼠會把堅果藏起來，冬天再吃。', 'squirrel', '果']];
  const CHAIN = [[['草', '1f33f'], ['兔子', '1f430'], ['狐狸', '1f98a']], [['葉子', '1f343'], ['毛毛蟲', '1f41b'], ['小鳥', '1f426'], ['貓', '1f431']], [['草', '1f33f'], ['蚱蜢', '1f997'], ['青蛙', '1f438'], ['蛇', '1f40d'], ['老鷹', '1f985']], [['稻穀', '1f33e'], ['老鼠', '1f401'], ['貓頭鷹', '1f989']], [['小蝦', '1f990'], ['小魚', '1f41f'], ['鯊魚', '1f988']]];
  function feed(stg, L) {
    if (L === 3) return order(stg, shuffle(CHAIN).slice(0, 4).map(c => ({it: c.map(x => [x[0], im(x[1])]), zh: '誰被誰吃？從最先被吃的開始排', en: 'Build the food chain. Start with what gets eaten first.', end: c.map(x => x[0]).join('，再來是，') + '。這就是食物鏈', cls: 'chain'})));
    const an = pick(FD, 6);
    rounds(stg, 6, (r, R) => {
      const x = an[r], food = {}; shuffle(FD).forEach(f => { if (f[6] !== x[6] && !food[f[2]] && !(x[6] === '草' && f[6] === '葉') && !(x[6] === '葉' && f[6] === '草')) food[f[2]] = f[3]; }); let ks = Object.keys(food); if (x[0] === '猴子') ks = ks.filter(k => k !== '1f343'); if (x[0] === '小鳥') ks = ks.filter(k => !['1f41f', '1f34c', '1f330'].includes(k)); if (x[0] === '蜜蜂' || x[0] === '松鼠') ks = ks.filter(k => k !== '1f34c'); if (x[0] === '獅子') ks = ks.filter(k => k !== '1f41f'); if (x[0] === '企鵝') ks = ks.filter(k => k !== '1f969');
      const op = shuffle([x[2]].concat(ks.slice(0, L === 1 ? 2 : 4))); let lock = false; const nm = c => (FD.find(f => f[2] === c) || [])[3];
      const root = put(stg, 'x-fd', `${ask(`${x[0]}肚子餓了，牠想吃什麼？`, `The ${x[5]} is hungry. What does it eat?`)}<div class="x-an1">${im(x[1])}<span class="x-hv"></span></div><div class="x-lt f">${op.map(c => `<button data-f="${c}">${im(c)}${L === 2 ? `<small>${nm(c)}</small>` : ''}</button>`).join('')}</div>`); speak(`${x[0]}肚子餓了，牠想吃什麼？`);
      on(stg, e => { const b = e.target.closest('[data-f]'); if (!b || lock) return; if (b.dataset.f === x[2]) { lock = true; const a = root.querySelector('.x-an1'); a.classList.add('eat'); a.querySelector('.x-hv').innerHTML = im(x[2]); b.style.visibility = 'hidden'; T().good(a); factBox(root, x[4]); say(x[4]); R.next(4200); } else { R.miss(); T().bad(b); b.disabled = true; T().tip(`${x[0]}不吃${nm(b.dataset.f)}`); } });
    });
  }
  const factBox = (root, t) => { let f = root.querySelector('.x-fact'); if (!f) { f = document.createElement('div'); f.className = 'x-fact'; root.appendChild(f); } f.textContent = t; };

  /* 通用：把圖片照順序點 */
  function order(stg, qs) {
    rounds(stg, qs.length, (r, R) => {
      const Q = qs[r], n = Q.it.length; let i = 0, lock = false, mix = shuffle(range(n)), g = 0; while (mix.every((v, k) => v === k) && g++ < 9) mix = shuffle(range(n));
      const root = put(stg, 'x-or ' + (Q.cls || ''), `${ask(Q.zh, Q.en)}<div class="x-ln">${range(n, k => `<span class="s"><i>${k + 1}</i></span>`).join('<svg class="ar" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>')}</div><div class="x-lt o">${mix.map(k => `<button data-k="${k}">${Q.it[k][1]}<small>${Q.it[k][0]}</small></button>`).join('')}</div>`); speak(Q.zh); const s = root.querySelectorAll('.s');
      on(stg, e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled || lock) return; const k = +b.dataset.k; if (k === i) { b.disabled = true; s[i].innerHTML = Q.it[k][1] + `<small>${Q.it[k][0]}</small>`; s[i].classList.add('on'); i++; T().sfx('pop'); say(Q.it[k][0]); if (i === n) { lock = true; T().good(root.querySelector('.x-ln')); factBox(root, Q.end.replace(/，再來是，/g, ' → ')); T().later(() => say(Q.end), 800); R.next(Q.ms || 4600); } } else { R.miss(); T().bad(b); T().tip(i ? `「${Q.it[i - 1][0]}」的下一個是什麼？` : '哪一個最先？'); } });
    });
  }

  const SF = [['蘋果', '1f34e', 1, '蘋果裡面有很多小空氣，所以浮起來。', 1], ['石頭', '1faa8', 0, '石頭很重很密，會沉下去。', 1], ['木頭', '1fab5', 1, '木頭比水輕，會浮在水上。', 1], ['鑰匙', '1f511', 0, '鑰匙是金屬做的，會沉下去。', 1], ['氣球', '1f388', 1, '氣球裡都是空氣，會浮起來。', 1], ['錢幣', '1fa99', 0, '錢幣是金屬做的，會沉下去。', 1], ['葉子', '1f343', 1, '葉子很輕，會浮在水上。', 1], ['湯匙', '1f944', 0, '鐵湯匙是金屬做的，會沉下去。', 1], ['籃球', '1f3c0', 1, '籃球裡面都是空氣，會浮起來。', 1],
    ['冰塊', '1f9ca', 1, '水結成冰會變輕一點，所以冰會浮。', 2], ['西瓜', '1f349', 1, '西瓜雖然很重，可是裡面有空隙，還是會浮！', 2], ['葡萄', '1f347', 0, '葡萄雖然小，可是比水密，會沉下去。', 2], ['馬鈴薯', '1f954', 0, '馬鈴薯很結實，會沉下去。', 2], ['橘子', '1f34a', 1, '橘子皮裡有很多小空氣，像穿了救生衣。', 2], ['紅蘿蔔', '1f955', 0, '紅蘿蔔很結實，會沉下去。', 2], ['大船', '1f6a2', 1, '船是鐵做的，可是裡面空空的，所以會浮。', 2], ['檸檬', '1f34b', 1, '檸檬皮裡有很多小空氣，會浮起來。', 2], ['螺絲', '1f529', 0, '螺絲是金屬做的，會沉下去。', 2], ['生雞蛋', '1f95a', 0, '新鮮的雞蛋會沉。放很久的壞蛋會浮起來。', 2]];
  function floats(stg, L) {
    const q = L === 1 ? pick(SF.filter(x => x[4] === 1), 6) : L === 2 ? pick(SF, 8) : pick(SF.filter(x => x[4] === 2), 8);
    rounds(stg, q.length, (r, R) => {
      const x = q[r]; let lock = false; const ic = d => `<svg viewBox="0 0 48 48"><path d="M4 24q5-6 10 0t10 0t10 0t10 0" fill="none" stroke="#6FA8CF" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="${d ? 15 : 38}" r="7" fill="#E9A98B"/></svg>`;
      const root = put(stg, 'x-sf', `${ask(`${x[0]}放進水裡，會浮還是沉？`, 'Will it float or sink?')}<div class="x-tank"><div class="x-obj">${im(x[1])}</div><div class="x-wat"></div></div><div class="x-two2"><button data-a="1">${ic(1)}<b>浮起來<small>Float</small></b></button><button data-a="0">${ic(0)}<b>沉下去<small>Sink</small></b></button></div>`); speak(`${x[0]}放進水裡，會浮起來，還是沉下去？`);
      on(stg, e => { const b = e.target.closest('[data-a]'); if (!b || lock) return; lock = true; const ok = +b.dataset.a === x[2]; b.classList.add('sel'); T().sfx('flip'); root.querySelector('.x-obj').classList.add(x[2] ? 'fl' : 'sk'); T().later(() => { if (ok) T().good(b); else { R.miss(); T().bad(b); } factBox(root, x[3]); say(x[3]); R.next(4400); }, 1300); });
    });
  }

  const sv = b => `<svg class="x-sv" viewBox="0 0 100 100">${b}</svg>`;
  const LEAF = '<path d="M10 66Q46 24 92 40Q74 88 10 66Z" fill="#9CC48A"/><path d="M12 65Q50 52 88 42" stroke="#6E9A5E" stroke-width="3" fill="none"/>';
  const SVG = {bfegg: sv(LEAF + '<circle cx="46" cy="52" r="5" fill="#FFF6D8" stroke="#D8C48E" stroke-width="1.5"/><circle cx="58" cy="50" r="5" fill="#FFF6D8" stroke="#D8C48E" stroke-width="1.5"/><circle cx="52" cy="61" r="5" fill="#FFF6D8" stroke="#D8C48E" stroke-width="1.5"/>'),
    pupa: sv('<path d="M6 16Q50 6 94 18" stroke="#A98563" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 14v10" stroke="#C9B79A" stroke-width="3"/><path d="M50 22Q72 34 64 64Q58 86 50 92Q42 86 36 64Q28 34 50 22Z" fill="#B9C98A" stroke="#8B9C5E" stroke-width="3"/><path d="M37 46q13 8 26 0M36 60q14 8 28 0M41 74q9 6 18 0" stroke="#8B9C5E" stroke-width="2.6" fill="none"/>'),
    fregg: sv('<rect x="4" y="14" width="92" height="76" rx="22" fill="#CFE5F0"/>' + [[34, 42], [52, 36], [68, 46], [42, 58], [60, 62], [30, 66], [74, 66]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="10" fill="#F4FAFC" stroke="#A8C7D6" stroke-width="2"/><circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="#4A4E63"/>`).join('')),
    tad: sv('<rect x="4" y="14" width="92" height="76" rx="22" fill="#CFE5F0"/><path d="M42 52Q62 34 72 54T92 48" fill="none" stroke="#5C6B5A" stroke-width="7" stroke-linecap="round"/><ellipse cx="34" cy="54" rx="20" ry="16" fill="#5C6B5A"/><circle cx="25" cy="49" r="4" fill="#fff"/><circle cx="24" cy="49" r="2" fill="#222"/>'),
    tad2: sv('<rect x="4" y="14" width="92" height="76" rx="22" fill="#CFE5F0"/><path d="M56 52Q74 44 88 54" fill="none" stroke="#6F8F5F" stroke-width="8" stroke-linecap="round"/><path d="M52 62q14 4 10 18l10 2M34 64q-4 8-12 8" fill="none" stroke="#6F8F5F" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="38" cy="50" rx="23" ry="17" fill="#7FA36C"/><circle cx="27" cy="40" r="6" fill="#fff"/><circle cx="26" cy="40" r="3" fill="#222"/>'),
    seed: sv('<path d="M4 62Q50 50 96 62V92H4Z" fill="#B48C68"/><ellipse cx="50" cy="74" rx="11" ry="8" fill="#5D4A3C"/><path d="M42 72q8-5 16 0" stroke="#D9C7AE" stroke-width="2" fill="none"/>'),
    grow: sv('<path d="M4 76Q50 66 96 76V94H4Z" fill="#B48C68"/><path d="M50 76V22" stroke="#7FA36C" stroke-width="6" stroke-linecap="round"/><path d="M50 60Q24 58 18 38Q44 38 50 60ZM50 48Q76 46 82 26Q56 28 50 48Z" fill="#9CC48A"/><circle cx="50" cy="20" r="9" fill="#8DB57A"/>'),
    sea: sv('<rect x="4" y="8" width="92" height="84" rx="16" fill="#EAF4FA"/><circle cx="74" cy="28" r="10" fill="#F2CB6B"/><path d="M4 62q12-8 23 0t23 0t23 0t23 0V78a14 14 0 0 1-14 14H18A14 14 0 0 1 4 78Z" fill="#7FB2D3"/><path d="M28 52q-5-7 0-13t0-13M46 52q-5-7 0-13t0-13" fill="none" stroke="#A9C6D8" stroke-width="4" stroke-linecap="round"/>'),
    river: sv('<rect x="4" y="8" width="92" height="84" rx="16" fill="#DCEBD2"/><path d="M14 50L36 18L58 50Z" fill="#B7A58E"/><path d="M36 18L29 29h14Z" fill="#fff"/><path d="M40 48Q66 54 52 66T84 92H50Q24 74 38 62Q42 56 34 50Z" fill="#7FB2D3"/>')};
  const LC = {hen: {it: [['雞蛋', im('1f95a')], ['小雞出來了', im('1f423')], ['小雞', im('1f425')], ['大雞', im('1f414')]], end: '蛋孵出小雞，小雞長成大雞'}, plant3: {it: [['種子', SVG.seed], ['發芽', im('1f331')], ['開花', im('1f33b')]], end: '種子發芽，慢慢長大，最後開花'}, hen3: {it: [['雞蛋', im('1f95a')], ['小雞', im('1f425')], ['大雞', im('1f414')]], end: '蛋孵出小雞，小雞長成大雞'}, fly3: {it: [['毛毛蟲', im('1f41b')], ['蛹', SVG.pupa], ['蝴蝶', im('1f98b')]], end: '毛毛蟲變成蛹，再變成蝴蝶'}, frog3: {it: [['蝌蚪', SVG.tad], ['長出腳了', SVG.tad2], ['青蛙', im('1f438')]], end: '蝌蚪長出腳，變成青蛙'},
    plant: {it: [['種子', SVG.seed], ['發芽', im('1f331')], ['長高', SVG.grow], ['開花', im('1f33b')]], end: '種子發芽，長高，最後開花'}, fly: {it: [['卵', SVG.bfegg], ['毛毛蟲', im('1f41b')], ['蛹', SVG.pupa], ['蝴蝶', im('1f98b')]], end: '蝴蝶的一生：卵，幼蟲，蛹，成蟲'}, frog: {it: [['蛙卵', SVG.fregg], ['蝌蚪', SVG.tad], ['長出腳了', SVG.tad2], ['青蛙', im('1f438')]], end: '青蛙的一生：蛙卵，蝌蚪，長出腳，變成青蛙'},
    water: {it: [['海水變水蒸氣', SVG.sea], ['變成雲', im('2601-fe0f')], ['下雨', im('1f327-fe0f')], ['流進河裡', SVG.river]], end: '海水被太陽晒熱，變成雲，下成雨，再流回大海', zh: '水的旅行：從大海開始排', en: 'The water cycle: start from the sea.'}, moon: {it: [['看不見', im('1f311')], ['彎彎的', im('1f312')], ['一半', im('1f313')], ['快圓了', im('1f314')], ['圓圓的', im('1f315')]], end: '從農曆初一到十五，月亮越來越圓', zh: '月亮越來越圓：照順序排', en: 'The moon gets rounder. Put it in order.'}};
  function life(stg, L) { const ks = L === 1 ? ['hen3', 'plant3', 'fly3', 'frog3'] : L === 2 ? ['hen', 'plant', 'fly', 'frog'] : ['fly', 'frog', 'water', 'moon', 'plant']; order(stg, shuffle(ks).slice(0, 4).map(k => Object.assign({zh: '牠們怎麼長大？照順序排', en: 'How does it grow? Put it in order.'}, k.startsWith('plant') ? {zh: '植物怎麼長大？照順序排'} : {}, LC[k]))); }

  const PL = [['水星', '#B9ADA0', '#8E8378', .5, '離太陽最近、最小的行星', 'Mercury', 'the smallest planet, closest to the Sun'], ['金星', '#EBCB8E', '#C99F5A', .72, '最熱的行星，包著厚厚的雲', 'Venus', 'the hottest planet, wrapped in thick clouds'], ['地球', '#7FB2D3', '#4F86AE', .75, '我們住的行星，有藍藍的海', 'Earth', 'our home, with blue oceans'], ['火星', '#D98B6A', '#AE5F41', .6, '紅紅的行星', 'Mars', 'the red planet'], ['木星', '#DDB892', '#B98A62', 1.15, '最大的行星，有條紋和大紅斑', 'Jupiter', 'the biggest planet, with stripes and a red spot'], ['土星', '#E8CF9C', '#C2A264', .95, '有一圈漂亮的大光環', 'Saturn', 'the planet with big beautiful rings'], ['天王星', '#A9D8DA', '#74AEB3', .85, '淡藍綠色，躺著轉的行星', 'Uranus', 'the pale blue-green planet that spins on its side'], ['海王星', '#6E8FD0', '#4866A6', .85, '離太陽最遠，風最大的藍色行星', 'Neptune', 'the blue, windy planet farthest from the Sun']];
  const planet = i => { const [, a, b, s] = PL[i], u = 'pg' + i; let x = ''; if (i === 1) x = '<path d="M14 40q36-12 72 0M12 58q38 12 76 0" stroke="#F7E6C4" stroke-width="6" fill="none" opacity=".7"/>'; if (i === 2) x = '<path d="M24 34q14-14 26-6t4 18t-18 6t-12-18ZM58 58q16-6 20 4t-12 16t-8-20Z" fill="#9CC48A"/><path d="M20 66q20-6 30 0M52 22q14 0 22 8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>'; if (i === 3) x = '<circle cx="36" cy="40" r="6" fill="#B96A4C"/><circle cx="62" cy="60" r="8" fill="#B96A4C"/><path d="M36 14q14 6 28 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>'; if (i === 4) x = '<path d="M13 34h74M10 50h80M14 66h72" stroke="#B98A62" stroke-width="7" opacity=".55"/><ellipse cx="64" cy="62" rx="11" ry="7" fill="#C4694F"/>'; if (i === 0) x = '<circle cx="36" cy="40" r="7" fill="#988C80"/><circle cx="60" cy="34" r="4" fill="#988C80"/><circle cx="58" cy="62" r="9" fill="#988C80"/>'; if (i === 7) x = '<path d="M20 44q16-6 30 0t28-2M24 64q16 6 32 0" stroke="#A9BFEA" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>';
    const ball = `<circle cx="50" cy="50" r="40" fill="url(#${u})"/>`; const ring = i === 5 ? ['<path d="M6 60A50 14 -14 0 1 94 40" fill="none" stroke="#CDB07A" stroke-width="7"/>', '<path d="M6 60A50 14 -14 0 0 94 40" fill="none" stroke="#E6D3A6" stroke-width="7"/>'] : i === 6 ? ['', '<ellipse cx="50" cy="50" rx="9" ry="48" fill="none" stroke="#D9EEF0" stroke-width="2.6" transform="rotate(8 50 50)"/>'] : ['', ''];
    const r = i === 5 ? 30 : 40; return `<svg class="x-pn" viewBox="0 0 100 100" style="--s:${s}"><defs><radialGradient id="${u}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>${ring[0]}${ball.replace('r="40"', `r="${r}"`)}${x}${ring[1]}</svg>`; };
  function space(stg, L) {
    if (L === 3) { const root = put(stg, 'x-sp ord', `${ask('從太陽出發，由近到遠點行星', 'Fly from the Sun outward. Tap the planets in order.')}<div class="x-orb"><span class="sun"></span>${range(8, i => `<span class="s"><i>${i + 1}</i></span>`).join('')}</div><div class="x-lt p">${shuffle(range(8)).map(i => `<button data-k="${i}">${planet(i)}<small>${PL[i][0]}</small></button>`).join('')}</div>`); let i = 0, miss = 0; const s = root.querySelectorAll('.s'); T().score('0 / 8'); speak('從太陽出發，由近到遠，點行星');
      return on(stg, e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; if (+b.dataset.k === i) { b.disabled = true; s[i].innerHTML = planet(i); s[i].classList.add('on'); say(PL[i][0]); T().tip(`${PL[i][0]}：${PL[i][4]}`); T().sfx('star'); i++; T().score(`${i} / 8`); if (i === 8) { T().good(root.querySelector('.x-orb')); T().later(() => T().finish(miss, 8), 1800); } } else { miss++; T().bad(b); T().tip(`第 ${i + 1} 顆：${PL[i][4]}`); } }); }
    const N = L === 1 ? 5 : 8, q = L === 1 ? pick([2, 3, 4, 5, 7], 5) : shuffle(range(8));
    rounds(stg, N, (r, R) => {
      const a = q[r], op = shuffle([a].concat(pick((L === 1 ? [2, 3, 4, 5, 7] : range(8)).filter(x => x !== a), L === 1 ? 2 : 4))); let lock = false;
      const root = put(stg, 'x-sp', `${ask(L === 1 ? `找到${PL[a][0]}：${PL[a][4]}` : `${PL[a][4]}，是哪一顆？`, L === 1 ? `Find ${PL[a][5]}, ${PL[a][6]}` : `Find ${PL[a][6]}`)}<div class="x-sky2 n${op.length}">${op.map((i, k) => `<button data-k="${i}" style="--d:${(k * .8).toFixed(1)}s">${planet(i)}<small>${L === 1 ? '' : PL[i][0]}</small></button>`).join('')}</div>`); speak(L === 1 ? `找到${PL[a][0]}，${PL[a][4]}` : `${PL[a][4]}，是哪一顆？`);
      on(stg, e => { const b = e.target.closest('[data-k]'); if (!b || lock || b.disabled) return; if (+b.dataset.k === a) { lock = true; T().good(b); b.classList.add('ok'); b.querySelector('small').textContent = PL[a][0]; say(PL[a][0]); T().tip(`${PL[a][0]} ${PL[a][5]}`); R.next(1700); } else { R.miss(); T().bad(b); b.disabled = true; b.querySelector('small').textContent = PL[+b.dataset.k][0]; T().tip(`這是${PL[+b.dataset.k][0]}`); } });
    });
  }

  /* 小電工：轉電線，讓電繞一圈回到電池 */
  function circuit(stg, L) {
    const S = [3, 4, 5][L - 1], D = [[-1, 0], [0, 1], [1, 0], [0, -1]], minL = [6, 8, 14][L - 1], maxL = [8, 12, 20][L - 1];
    const loop = () => { for (let t = 0; t < 500; t++) { const st = [rnd(S), rnd(S)], path = [st], seen = {[st]: 1}; for (;;) { const [r, c] = path[path.length - 1]; if (path.length >= minL && Math.abs(r - st[0]) + Math.abs(c - st[1]) === 1) return path; const o = D.map(d => [r + d[0], c + d[1]]).filter(p => p[0] >= 0 && p[1] >= 0 && p[0] < S && p[1] < S && !seen[p]); if (!o.length || path.length >= maxL) break; const nx = pick(o); seen[nx] = 1; path.push(nx); } } const p = []; for (let c = 0; c < S; c++) p.push([0, c]); for (let r = 1; r < S; r++) p.push([r, S - 1]); for (let c = S - 2; c >= 0; c--) p.push([S - 1, c]); for (let r = S - 2; r > 0; r--) p.push([r, 0]); return p; };
    rounds(stg, 3, (r, R) => {
      const p = loop(), n = p.length, dir = (a, b) => D.findIndex(d => a[0] + d[0] === b[0] && a[1] + d[1] === b[1]); const cells = {}; p.forEach((q, i) => { cells[q] = {m: [dir(q, p[(i + n - 1) % n]), dir(q, p[(i + 1) % n])], rot: 0, k: 'w'}; });
      cells[p[0]].k = 'bat'; const nb = L === 3 ? 2 : 1; const bl = nb === 1 ? [Math.floor(n / 2)] : [Math.floor(n / 3), Math.floor(2 * n / 3)]; bl.forEach(i => { cells[p[i]].k = 'bulb'; });
      const wires = Object.values(cells).filter(c => c.k === 'w'); wires.forEach(c => { c.rot = ri(0, 3); }); wires.slice(0, 2).forEach(c => { const st = (c.m[0] + c.m[1]) % 2 === 0; c.rot = st ? 1 : ri(1, 3); });
      const arm = d => `<path d="M50 50L${50 + D[d][1] * 50} ${50 + D[d][0] * 50}"/>`; let lock = false, taps = 0; const need = wires.length * 2 + 3;
      const face = c => c.k === 'bat' ? `<g class="fx"><rect x="24" y="30" width="48" height="40" rx="8" fill="#8DB57A"/><rect x="24" y="30" width="17" height="40" rx="8" fill="#E5C27A"/><rect x="72" y="41" width="7" height="18" rx="2" fill="#8E8378"/><path d="M57 42v16M49 50h16" stroke="#fff" stroke-width="5"/></g>` : c.k === 'bulb' ? '<g class="fx bulb"><circle class="glow" cx="50" cy="46" r="40"/><path class="gl" d="M50 20a24 24 0 0 0-13 44v8h26v-8a24 24 0 0 0-13-44Z"/><path d="M39 78h22M42 85h16" stroke="#8E8378" stroke-width="5" stroke-linecap="round"/><path d="M43 48l4 10h6l4-10" fill="none" stroke="#B98A62" stroke-width="3"/></g>' : '';
      const root = put(stg, 'x-ci', `${ask('轉動電線，讓電繞一圈回到電池', 'Turn the wires. Electricity needs a full loop.')}<div class="x-cg" style="--s:${S}">${range(S * S, i => { const k = [Math.floor(i / S), i % S], c = cells[k]; return c ? `<button data-c="${k}" class="${c.k}" ${c.k === 'w' ? '' : 'tabindex="-1"'}><svg viewBox="0 0 100 100"><g class="wr" style="transform:rotate(${c.rot * 90}deg)">${c.m.map(arm).join('')}<circle cx="50" cy="50" r="8"/></g>${face(c)}</svg></button>` : '<span></span>'; }).join('')}</div>`); speak(r ? '再接一次電線' : '轉動電線，讓電繞一圈，燈泡就會亮');
      const ports = c => c.m.map(d => (d + c.rot) % 4);
      const trace = () => { const hot = new Set([String(p[0])]); let bulbs = 0, cur = p[0], d = ports(cells[p[0]])[1]; for (let g = 0; g < S * S + 1; g++) { const nx = [cur[0] + D[d][0], cur[1] + D[d][1]], c = cells[nx]; if (!c) break; const ps = ports(c), bk = (d + 2) % 4; if (!ps.includes(bk)) break; if (String(nx) === String(p[0])) return {hot, ok: bulbs === nb}; if (c.k === 'bulb') bulbs++; hot.add(String(nx)); d = ps[0] === bk ? ps[1] : ps[0]; cur = nx; } return {hot, ok: false}; };
      const draw = () => { const t = trace(); root.querySelectorAll('[data-c]').forEach(b => { b.classList.toggle('hot', t.hot.has(b.dataset.c)); b.classList.toggle('lit', t.ok); }); return t.ok; }; if (draw()) { wires[0].rot++; const e = root.querySelector('.w .wr'); if (e) e.style.transform = `rotate(${cells[root.querySelector('.w').dataset.c].rot * 90}deg)`; draw(); }
      on(stg, e => { const b = e.target.closest('[data-c]'); if (!b || lock) return; const c = cells[b.dataset.c]; if (c.k !== 'w') return T().tip(c.k === 'bat' ? '這是電池，不用轉' : '這是燈泡，不用轉'); c.rot++; taps++; T().sfx('tick'); b.querySelector('.wr').style.transform = `rotate(${c.rot * 90}deg)`; if (draw()) { lock = true; if (taps > need * 2) R.miss(); T().good(root.querySelector('.bulb').closest('button')); say('燈泡亮了！'); T().tip('電繞一圈，燈泡就亮了！'); R.next(2100); } });
    });
  }

  /* ================= 圖示（同一套粗描邊手繪風） ================= */
  const K = '#2B2F45', G = b => `<svg viewBox="0 0 64 64" class="gico" aria-hidden="true"><ellipse cx="32" cy="58" rx="20" ry="3.2" fill="#000" opacity=".08"/><g stroke="${K}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${b}</g></svg>`;
  const tx = (x, y, s, t, c) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="900" fill="${c || K}" stroke="none" text-anchor="middle" font-family="Fredoka,'Noto Sans TC',system-ui">${t}</text>`;
  const IC = {
    shop: G('<path d="M10 26h44v28H10z" fill="#FFF6E6"/><path d="M8 12h48l4 14H4z" fill="#E9A98B"/><path d="M20 12l-3 14M32 12v14M44 12l3 14"/><circle cx="24" cy="42" r="7" fill="#D9776A"/><circle cx="40" cy="42" r="7" fill="#E5C27A"/>'),
    frog: G('<ellipse cx="32" cy="50" rx="24" ry="6" fill="#9CC48A"/><path d="M14 38c0-14 36-14 36 0s-36 14-36 0z" fill="#8DB57A"/><circle cx="22" cy="24" r="7" fill="#8DB57A"/><circle cx="42" cy="24" r="7" fill="#8DB57A"/><circle cx="22" cy="24" r="2" fill="#2B2F45"/><circle cx="42" cy="24" r="2" fill="#2B2F45"/><path d="M23 39q9 6 18 0" fill="none"/>'),
    pairs: G('<circle cx="22" cy="26" r="15" fill="#BFDCEC"/><circle cx="44" cy="40" r="14" fill="#F3C9CF"/>' + tx(22, 33, 18, 7) + tx(44, 47, 18, 3)),
    merge: G('<rect x="7" y="22" width="20" height="20" rx="5" fill="#F3E3C3"/><rect x="37" y="16" width="24" height="24" rx="6" fill="#E9A98B"/><path d="M29 32h5" />' + tx(17, 37, 14, 2) + tx(49, 34, 16, 4) + '<path d="M10 52h44" opacity=".25"/>'),
    balance: G('<path d="M32 12v40M20 54h24" fill="none"/><path d="M10 22l44-6" fill="none"/><path d="M4 36a8 6 0 0 0 14 0l-7-14z" fill="#BFDCEC"/><path d="M46 30a8 6 0 0 0 14 0l-7-14z" fill="#E5C27A"/><circle cx="32" cy="12" r="3.5" fill="#E9A98B"/>'),
    rocket: G('<path d="M32 6c12 10 13 24 9 36H23c-4-12-3-26 9-36z" fill="#F7F3EC"/><circle cx="32" cy="24" r="6" fill="#8FB6D9"/><path d="M22 32l-9 12 10-1M42 32l9 12-10-1" fill="#D9776A"/><path d="M27 44q5 14 10 0z" fill="#E5C27A"/>'),
    fishing: G('<path d="M46 34l12-9v18z" fill="#8FB6D9"/><ellipse cx="30" cy="34" rx="20" ry="13" fill="#8FB6D9"/><circle cx="18" cy="31" r="2" fill="#2B2F45"/>' + tx(33, 41, 18, 'b', '#fff') + '<path d="M10 6v18a4 4 0 0 0 7 2" fill="none"/>'),
    wsearch: G('<rect x="8" y="8" width="36" height="36" rx="6" fill="#FFF6E6"/>' + tx(18, 24, 13, 'c') + tx(33, 24, 13, 'a') + tx(18, 40, 13, 't') + '<circle cx="40" cy="38" r="12" fill="#BFDCEC" fill-opacity=".75"/><path d="M49 47l8 8" stroke-width="5"/>'),
    train: G('<path d="M8 22h16v22H8z" fill="#D9776A"/><path d="M24 30h16v14H24z" fill="#E9A98B"/><rect x="45" y="28" width="15" height="16" rx="3" fill="#E5C27A"/><path d="M32 30V20" stroke-width="5"/><circle cx="15" cy="47" r="4.5" fill="#fff"/><circle cx="32" cy="47" r="4.5" fill="#fff"/><circle cx="52" cy="47" r="4.5" fill="#fff"/>' + tx(52, 41, 11, 'I')),
    magic: G('<path d="M12 52L40 20" stroke-width="6"/><path d="M46 6l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#E5C27A"/><path d="M18 10l1.6 4.4L24 16l-4.4 1.6L18 22l-1.6-4.4L12 16l4.4-1.6z" fill="#C3A6D1"/>' + tx(48, 50, 20, 'a')),
    reels: G('<rect x="7" y="14" width="46" height="36" rx="8" fill="#C3A6D1"/><rect x="12" y="21" width="16" height="22" rx="4" fill="#fff"/><rect x="32" y="21" width="16" height="22" rx="4" fill="#fff"/><path d="M53 34h5V18"/><circle cx="58" cy="15" r="4" fill="#D9776A"/>' + tx(20, 38, 14, 'ㄇ') + tx(40, 38, 14, 'ㄠ')),
    ancient: G('<path d="M32 6c18 0 22 12 20 26S44 56 32 56 14 46 12 32 14 6 32 6z" fill="#E6D3B3"/><circle cx="32" cy="24" r="8" fill="none"/><circle cx="32" cy="24" r="1.4" fill="#2B2F45"/><path d="M20 46l6-9 4 5 3-8 4 8 4-5 4 9" fill="none"/>'),
    combine: G('<rect x="5" y="18" width="24" height="28" rx="6" fill="#F3C9CF"/><rect x="35" y="18" width="24" height="28" rx="6" fill="#BFDCEC"/><path d="M29 32h6"/>' + tx(17, 39, 18, '日') + tx(47, 39, 18, '月')),
    measure: G('<path d="M8 28h48l-4 26H12z" fill="#E6C79C"/><path d="M8 28l6-8h36l6 8" fill="#F3E3C3"/><circle cx="32" cy="14" r="8" fill="#E9A98B"/>' + tx(32, 47, 16, '個')),
    seek: G('<path d="M6 46q14-16 28-6t24-2v14H6z" fill="#9CC48A"/><circle cx="46" cy="16" r="6" fill="#E5C27A"/><circle cx="25" cy="25" r="13" fill="#fff" fill-opacity=".85"/><path d="M34 35l10 11" stroke-width="5"/><circle cx="21" cy="24" r="2" fill="#2B2F45"/><circle cx="29" cy="24" r="2" fill="#2B2F45"/><path d="M22 30q3 2.5 6 0" fill="none"/>'),
    feed: G('<path d="M20 30L16 8q8 0 11 14M36 22Q39 8 47 8L43 30" fill="#F7F3EC"/><circle cx="32" cy="36" r="17" fill="#F7F3EC"/><circle cx="26" cy="33" r="2" fill="#2B2F45"/><circle cx="38" cy="33" r="2" fill="#2B2F45"/><path d="M28 41q4 4 8 0" fill="none"/><path d="M46 52q0-12 12-12q0 12-12 12z" fill="#9CC48A"/>'),
    floats: G('<path d="M8 14v34a6 6 0 0 0 6 6h36a6 6 0 0 0 6-6V14" fill="#F4FAFC"/><path d="M9 26q6-5 12 0t12 0 12 0 10 0v22a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5z" fill="#A9CDE2"/><circle cx="22" cy="22" r="7" fill="#D9776A"/><path d="M36 50l3-8h9l4 8z" fill="#A39B92"/>'),
    life: G('<path d="M32 22v26" stroke-width="3.5"/><path d="M32 26C20 6 4 14 12 30c-6 10 8 20 20 8zM32 26C44 6 60 14 52 30c6 10-8 20-20 8z" fill="#E9A98B"/><circle cx="18" cy="24" r="3" fill="#fff"/><circle cx="46" cy="24" r="3" fill="#fff"/><path d="M32 20q-3-8-7-9M32 20q3-8 7-9" fill="none"/>'),
    space: G('<circle cx="32" cy="32" r="15" fill="#E5C27A"/><path d="M16 38C4 46 6 50 22 44s36-20 34-26c-1-4-7-2-12 2" fill="none" stroke-width="4"/><circle cx="12" cy="14" r="1.6" fill="#2B2F45"/><circle cx="54" cy="48" r="1.6" fill="#2B2F45"/>'),
    circuit: G('<path d="M12 46h40V24M12 46V32" fill="none" stroke-width="3.5"/><rect x="5" y="18" width="15" height="24" rx="3" fill="#8DB57A"/><path d="M10 18v-4h5v4M12.500 26v8M9 30h7"/><path d="M52 6a12 12 0 0 0-6 22v5h12v-5A12 12 0 0 0 52 6z" fill="#F2CB6B"/>'),
    lab: G('<path d="M25 8h14M28 8v16L14 48a5 5 0 0 0 4 8h28a5 5 0 0 0 4-8L36 24V8" fill="#F4FAFC"/><path d="M20 40h24l5 9a5 5 0 0 1-4 6H19a5 5 0 0 1-4-6z" fill="#A9CDE2"/><circle cx="28" cy="47" r="2.4" fill="#fff"/><circle cx="37" cy="44" r="1.8" fill="#fff"/>')};
  const SUB = {
    math: {name: '數學', en: 'Math', c: '#C97B4A', g: [['shop', '豆豆水果攤', 'Fruit Shop', '客人要幾個？放進籃子', shop], ['frog', '青蛙跳荷葉', 'Frog Hop', '猜猜青蛙會跳到哪裡', frog], ['pairs', '泡泡湊湊看', 'Bubble Pairs', '兩顆泡泡合起來剛剛好', pairs], ['merge', '數字合體', 'Number Merge', '滑一滑，一樣的數字會合體', merge], ['balance', '平衡天平', 'Balance It', '讓兩邊一樣重', balance]]},
    en: {name: '英文', en: 'English', c: '#4F7FB5', g: [['rocket', '拼字火箭', 'Spelling Rocket', '拼對字，火箭飛上月球', rocket], ['fishing', '字母釣魚池', 'Word Fishing', '釣起對的那條魚', fishing], ['wsearch', '找字尋寶', 'Word Search', '英文字藏在格子裡', wsearch], ['train', '句子小火車', 'Sentence Train', '把車廂照順序接好', train], ['magic', '一字變變變', 'Word Magic', '換一個字母，變成別的東西', magic]]},
    zh: {name: '中文', en: 'Chinese', c: '#B5607A', g: [['reels', '注音拉霸機', 'Zhuyin Spinner', '轉一轉，拼出注音', reels], ['ancient', '古字連連看', 'Ancient Words', '三千年前的字長這樣', ancient], ['combine', '合體字工廠', 'Word Builder', '兩個字合成一個新字', combine], ['measure', '量詞大分類', 'Counting Words', '一隻、一朵、一輛', measure], ['seek', '聽聽找找', 'Listen & Find', '聽一聽，把它找出來', seek]]},
    geo: {name: '地圖', en: 'Maps', c: '#3F8FA8', g: []},
    sci: {name: '自然', en: 'Science', c: '#5B8F6A', g: [['feed', '動物吃什麼', 'Feed the Animals', '幫肚子餓的動物找食物', feed], ['floats', '浮起來沉下去', 'Float or Sink', '先猜猜看，再放進水裡', floats], ['life', '長大變變變', 'Life Cycles', '照長大的順序排', life], ['space', '太空找行星', 'Planet Hunt', '認識太陽系的行星', space], ['circuit', '小電工', 'Light the Bulb', '接好電線，燈泡就會亮', circuit]]}};
  const LABS = {math: [['number-play', '認識數目', 'Number Play'], ['make-a-ten', '湊到 10', 'Make a Ten']], sci: [['balloons-and-static-electricity', '氣球和靜電', 'Balloons & Static'], ['energy-skate-park-basics', '能量滑板場', 'Skate Park']]};
  /* 第三批（games3.js） */
  SUB.art = {name: '著色', en: 'Coloring', c: '#D0648A', g: []};
  SUB.think = {name: '動腦', en: 'Think', c: '#8A6BB0', g: []}; const K3 = {rnd, ri, shuffle, pick, range, T, im, zc, zw, ask, on, rounds, put, sayEn, say, speak};
  SUB.write = {name: '練字', en: 'Writing', c: '#D0594E', g: [], nolv: 1}; SUB.hot = {name: '熱門', en: 'Popular', c: '#D9486E', g: []}; SUB.doc = {name: '小醫院', en: 'Hospital', c: '#3F8F8B', g: []}; SUB.safe = {name: '安全', en: 'Safety', c: '#3E7CC4', g: []}; SUB.life = {name: '生活', en: 'Life', c: '#C9803A', g: []}; SUB.act = {name: '反應', en: 'Action', c: '#C9622F', g: []}; SUB.duo = {name: '雙人', en: 'Together', c: '#8A5AD6', g: [], nolv: 1}; SUB.calm = {name: '療癒', en: 'Relax', c: '#4E8F9E', g: [], nolv: 1};
  Object.entries(window.GX3 || {}).forEach(([k, a]) => a.forEach(x => { IC[x.k] = window.EICO && EICO.M[x.i] ? `<span class="y-ic ei-t">${EICO.M[x.i]}</span>` : `<img src="${IM(x.i)}" class="y-ic" alt="" draggable="false">`; SUB[k].g.push([x.k, x.n, x.e, x.t, (stg, L) => x.fn(K3, stg, L), x.nc, x.i]); }));
  { const seen = {}; Object.entries(SUB).forEach(([s, S]) => S.g.forEach(x => { if (seen[x[0]]) console.error('遊戲代號重複', x[0], seen[x[0]], s); seen[x[0]] = s; })); }
  const LVN = [['簡單', 'Easy'], ['普通', 'Medium'], ['挑戰', 'Hard']];

  const who = () => { try { return GAPI.who() || {}; } catch (e) { return {}; } };
  const lvKey = () => 'zyxt_gxlv_' + (who().name || '');
  const autoLv = () => { let m = {}; try { m = __ZY.LS.get('math_' + who().name, {}) || {}; } catch (e) {} const g = m.lv || (/德德|wade|哥哥/i.test(who().name || '') ? 'g2' : 'k5'); return {k4: 1, k5: 1, g1: 2, g2: 3, g3: 3}[g] || 1; };
  const getLv = () => { let v = 0; try { v = +localStorage.getItem(lvKey()); } catch (e) {} return v >= 1 && v <= 3 ? v : autoLv(); };
  const setLv = v => { try { localStorage.setItem(lvKey(), v); } catch (e) {} };

  const LIST = []; Object.entries(SUB).forEach(([s, S]) => S.g.forEach(([k, name, en, tip, fn, nc, ei]) => [1, 2, 3].forEach(L => LIST.push({nc, ei, id: `x-${k}-${L}`, sub: s, L, g: {k: s, name: S.nolv ? S.name : LVN[L - 1][0], c: S.c, s: ''}, t: {k: 'x-' + k, name, en, tip}, icon: IC[k], run: stg => { stg.dataset.g = k; size(stg); fn(stg, L); }}))));
  /* 尺寸：用舞台大小算，手機直橫、電腦、上課畫布都能剛好放滿 */
  function size(stg) { const w = stg.clientWidth, h = stg.clientHeight, u = Math.min(w, h * 1.05, 820) / 100; stg.style.setProperty('--w', w / 100 + 'px'); stg.style.setProperty('--h', h / 100 + 'px'); stg.style.setProperty('--u', u + 'px'); stg.classList.toggle('low', h < 430); stg.classList.toggle('shrt', h >= 430 && h < 530 && h > w); stg.classList.toggle('wide', w > h * 1.1); }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const s = document.querySelector('#gameOv.on[data-game^="x-"] .go-stage'); if (s) size(s); }, 120); });

  /* ---------- 遊戲區首頁：科目分頁 ---------- */
  let tab = 'zy';
  function hub(box, renderZy) {
    const st = Games.kit.stars(); const L = getLv();
    const tabs = [['zy', '注音', 'Zhuyin', '#D08A3E']].concat(Object.entries(SUB).sort((a, b) => ['geo', 'life', 'safe', 'doc', 'hot', 'write'].indexOf(b[0]) - ['geo', 'life', 'safe', 'doc', 'hot', 'write'].indexOf(a[0])).map(([k, S]) => [k, S.name, S.en, S.c]));
    box.innerHTML = `<div class="x-tabs" role="tablist">${tabs.map(([k, n, e, c]) => `<button role="tab" aria-selected="${k === tab}" data-tab2="${k}" style="--c:${c}"><b>${n}</b><small>${e}</small></button>`).join('')}</div><div class="x-hub"></div>`;
    box.onclick = e => { const t = e.target.closest('[data-tab2]'); if (t) { tab = t.dataset.tab2; hub(box, renderZy); } };
    const h = box.querySelector('.x-hub'); if (tab === 'zy') return renderZy(h);
    if (tab === 'art' && window.PAINT) return PAINT.hub(h); if (tab === 'write' && window.HZ) return HZ.hub(h);
    const S = SUB[tab], lab = LABS[tab];
    const LL = S.nolv ? 1 : L; h.innerHTML = `<div class="x-lvs"${S.nolv ? ' hidden' : ''}>${LVN.map((n, i) => `<button data-lv="${i + 1}" aria-pressed="${i + 1 === L}" style="--c:${S.c}">${n[0]}<small>${n[1]}</small></button>`).join('')}</div><div class="gz-kgrid x-grid">${S.g.map(([k, n, e]) => { const s = st[`x-${k}-${LL}`] || 0; return `<button class="gz-card gz-kid ${s ? 'gz-done' : ''}" data-x="x-${k}-${LL}" style="--c:${S.c}"><span class="ic">${IC[k]}</span><b>${n}</b><em class="gz-en">${e}</em>${S.nolv ? '' : `<small aria-label="${s} 顆星">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</small>`}</button>`; }).join('')}</div>` +
      (lab ? `<h3 class="x-lh">玩玩看實驗室<small>Open-source labs, best on a big screen</small></h3><div class="gz-kgrid x-grid">${lab.map(([k, n, e]) => `<button class="gz-card gz-kid" data-lab="${k}" data-n="${n}" style="--c:${S.c}"><span class="ic">${IC.lab}</span><b>${n}</b><em class="gz-en">${e}</em></button>`).join('')}</div><p class="x-cr">Simulation by PhET Interactive Simulations, University of Colorado Boulder, licensed under CC-BY-4.0 (https://phet.colorado.edu).</p>` : '') + (tab === 'math' ? '<p class="x-cr">「數字合體」玩法源自開源遊戲 2048（Gabriele Cirulli，MIT License）。</p>' : '');
    h.onclick = e => { const l = e.target.closest('[data-lv]'); if (l) { setLv(+l.dataset.lv); hub(box, renderZy); return; } const g = e.target.closest('[data-x]'); if (g) { Games.open(g.dataset.x); return; } const b = e.target.closest('[data-lab]'); if (b) openLab(b.dataset.lab, b.dataset.n); };
  }
  function openLab(k, n) {
    const o = document.createElement('div'); o.id = 'labOv'; o.innerHTML = `<div class="go-bar"><button class="go-x" aria-label="離開 Close">✕</button><b class="go-t">${n}</b></div><iframe title="${n}" allow="fullscreen" src="https://phet.colorado.edu/sims/html/${k}/latest/${k}_zh_TW.html"></iframe><p>PhET Interactive Simulations, University of Colorado Boulder (https://phet.colorado.edu), CC-BY-4.0</p>`;
    o.querySelector('.go-x').onclick = () => o.remove(); document.body.appendChild(o);
  }
  window.GX = {find: id => LIST.find(x => x.id === id), next: id => { const x = LIST.find(q => q.id === id); const s = LIST.filter(q => q.sub === x.sub && q.L === x.L); return s[(s.indexOf(x) + 1) % s.length].id; }, hub, list: LIST};
})();
