/* 影片區：① 37 支「注音小動畫」（App 自己播的動畫短片：符號登場 → 嘴型示範 → 例詞 → 跟我唸）
            ② 老師／家長貼上的 YouTube 影片（存在這台裝置） */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const G = () => window.GAPI || {};
  const LSK = 'zyxt_yt';
  const ytList = () => { try { return JSON.parse(localStorage.getItem(LSK) || '[]'); } catch (e) { return []; } };
  /* 官方頻道自己上傳、開放嵌入的繪本影片（只嵌入 YouTube，不複製書的文字和圖） */
  const OFF = [{id: 'svuN5AMwbnM', t: 'The Very Hungry Caterpillar 好餓的毛毛蟲', by: 'World of Eric Carle 官方頻道'}, {id: 'vkYmvxP0AJI', t: '作者 Eric Carle 親自唸 Very Hungry Caterpillar', by: 'Puffin Books 出版社'}];
  const ytSave = a => { try { localStorage.setItem(LSK, JSON.stringify(a)); } catch (e) {} };
  const ytId = u => { const m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || String(u).trim().match(/^([\w-]{11})$/); return m ? m[1] : null; };
  const KJ = {"ㄅ": ["像一隻小耳朵", "包子香香大家嚐"], "ㄆ": ["像交叉的小樹枝", "葡萄甜甜掛樹梢"], "ㄇ": ["像一扇小門框", "媽媽摸貓喵喵叫"], "ㄈ": ["像一把彎彎刀", "飛機飛高雲上飄"], "ㄉ": ["像把小刀向右彎", "大象到河邊洗澡"], "ㄊ": ["像伸出去的小手", "兔子跳跳笑彎腰"], "ㄋ": ["像小路彎個彎", "奶牛哞哞笑哈哈"], "ㄌ": ["像小湯匙彎彎", "老虎張嘴嗷嗷叫"], "ㄍ": ["像彎彎的小魚鉤", "哥哥逗鴿子唱歌"], "ㄎ": ["像兩隻翅膀張開", "恐龍開口嗷嗷叫"], "ㄏ": ["像小椅子的椅背", "河馬喝水哈哈笑"], "ㄐ": ["像倒掛的小雨傘", "雞蛋滾下小木橋"], "ㄑ": ["像一隻小腳踢球", "氣球飄飄真自由"], "ㄒ": ["像兩條斜線交叉", "西瓜切開笑哈哈"], "ㄓ": ["像彎彎的小樹枝", "蜘蛛織網掛樹枝"], "ㄔ": ["像伸出的小手臂", "吃青菜吃飽飽"], "ㄕ": ["像小蛇轉個彎", "獅子一吼震山頭"], "ㄖ": ["像彎彎的手臂", "熱狗好香快來嚐"], "ㄗ": ["像毛毛蟲彎腰", "紫色葡萄掛得高"], "ㄘ": ["像長刺的小刺蝟", "草莓香香快來嚐"], "ㄙ": ["像彎彎的小絲帶", "三隻松鼠跳得高"], "ㄧ": ["像一根橫躺的筆", "衣服晾高風中飄"], "ㄨ": ["像兩座小山峰", "烏龜慢慢爬回家"], "ㄩ": ["像兩隻小魚尾", "雨衣穿好笑一笑"], "ㄚ": ["像張開的小嘴巴", "媽媽張嘴笑哈哈"], "ㄛ": ["像圓圓的小漩渦", "波浪一朵又一朵"], "ㄜ": ["像白鵝彎脖子", "白鵝唱歌笑呵呵"], "ㄝ": ["像小葉子斜斜長", "葉子一片貼一貼"], "ㄞ": ["像兩手往外開", "海浪拍拍湧過來"], "ㄟ": ["像彎彎小水杯", "飛機飛飛向北飛"], "ㄠ": ["像兩手抱一抱", "小貓喵喵跳得高"], "ㄡ": ["像小船搖悠悠", "小狗走走點點頭"], "ㄢ": ["像一把小雨傘", "飯糰放盤轉一轉"], "ㄣ": ["像門框彎一邊", "門鈴響了先問人"], "ㄤ": ["像小羊的彎彎角", "糖果香香大家嚐"], "ㄥ": ["像一盞小路燈", "風聲呼呼吹不停"], "ㄦ": ["像耳朵彎個圈", "兒歌聲聲傳入耳"]}; // 字形聯想｜口訣（GPT 撰寫、已逐條核對）
  const COL = ['#FF8A3D', '#F25C54', '#22B07D', '#3D8BFD', '#A855F7', '#14B8A6', '#EAB308', '#EC4899', '#6366F1'];
  const seen = () => { try { return JSON.parse(localStorage.getItem('zyxt_vseen') || '{}'); } catch (e) { return {}; } };

  function renderHub(el) {
    if (document.body.classList.contains('adult') && window.PHR) return renderAdult(el);
    const SY = (window.Games && Games.data()) || {}; const syms = Object.keys(SY); const sn = seen(); const yt = ytList();
    el.innerHTML = `<div class="vz-h"><svg class="ico"><use href="#i-film"/></svg> 注音小動畫<span>看嘴型、聽聲音、跟著唸，每支 20 秒</span></div>
      <div class="vz-grid">${syms.map((s, i) => { const w = SY[s].words[0]; return `<button class="vz-card" data-sym="${s}" style="--c:${COL[i % COL.length]}"><b>${s}</b>${w ? `<img src="${Games.img(w)}" alt="" loading="lazy">` : ''}<i>▶</i>${sn[s] ? '<em>✓</em>' : ''}</button>`; }).join('')}</div>
      <div class="vz-h"><svg class="ico"><use href="#i-tv"/></svg> 繪本影片 Story videos<span>出版社、作者官方頻道的 YouTube 影片</span></div>
      <div class="vz-yt">${OFF.map(v => `<div class="vz-y" data-yt="${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""><b>${esc(v.t)}</b><small style="display:block;padding:0 10px 10px;font-weight:700;color:#7b7188">${esc(v.by)}</small></div>`).join('')}</div>
      <div class="vz-h"><svg class="ico"><use href="#i-tv"/></svg> 老師推薦的影片<span>貼上 YouTube 連結，就會存在這台裝置</span></div>
      <div class="vz-yt">${yt.map((v, i) => `<div class="vz-y" data-yt="${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""><b>${esc(v.t || 'YouTube 影片')}</b><button class="vz-del" data-ydel="${i}" title="刪除">✕</button></div>`).join('')}
        <div class="vz-add"><input id="vzUrl" placeholder="貼上 YouTube 連結…" autocomplete="off"><input id="vzT" placeholder="影片名稱（可不填）" autocomplete="off"><button class="btn" id="vzAdd">＋ 加入</button></div></div>`;
    el.onclick = e => {
      const c = e.target.closest('[data-sym]'); if (c) return play(c.dataset.sym);
      const d = e.target.closest('[data-ydel]'); if (d) { e.stopPropagation(); const a = ytList(); a.splice(+d.dataset.ydel, 1); ytSave(a); return renderHub(el); }
      const y = e.target.closest('[data-yt]'); if (y) return playYT(y.dataset.yt);
      if (e.target.id === 'vzAdd') { const id = ytId($('#vzUrl').value); if (!id) { $('#vzUrl').style.borderColor = '#E5484D'; $('#vzUrl').placeholder = '這不是 YouTube 連結喔'; $('#vzUrl').value = ''; return; }
        const a = ytList(); a.unshift({id, t: $('#vzT').value.trim()}); ytSave(a); G().SFX && G().SFX.star(); renderHub(el); }
    };
  }

  function overlay() { let o = $('#vidOv'); if (!o) { o = document.createElement('div'); o.id = 'vidOv'; document.body.appendChild(o); } try { window.__clsPlace && __clsPlace(o, 'vid'); } catch (e) {} o.classList.add('on'); return o; }
  let timers = [];
  function stop() { timers.forEach(clearTimeout); timers = []; G().stopSpeech ? G().stopSpeech() : (() => { try { speechSynthesis.cancel(); } catch (e) {} })(); const o = $('#vidOv'); if (o) { o.classList.remove('on'); o.innerHTML = ''; } const hb = $('#vzBox'); if (hb && document.body.classList.contains('adult') && window.PHR && hb.offsetParent) renderAdult(hb); }
  function playYT(id) { if (window.CP && CP.playYT(id)) return; const o = overlay(); o.innerHTML = `<button class="vo-x" aria-label="關閉">✕</button><div class="vo-yt"><iframe referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`; o.querySelector('.vo-x').onclick = stop; }

  // 注音小動畫：一連串場景，每幕有動畫 + 語音
  function play(sym) {
    if (window.CP && CP.take('vid', sym)) return;
    timers.forEach(clearTimeout); timers = []; G().stopSpeech && G().stopSpeech();
    const SY = Games.data(); const d = SY[sym]; if (!d) return; 
    const ws = d.words.slice(0, 3); const say = t => { try { G().speak && G().speak(t); } catch (e) {} if (window.TTS && (TTS.dev() || TTS.has(t, 'z'))) return; /* 有錄音就不用補唸，不然短的詞會唸兩次 */ setTimeout(() => { try { const ss = window.speechSynthesis; const zy = window.__unlockA && !window.__unlockA.paused && !window.__unlockA.ended; if (!zy && ss && !ss.speaking && !ss.pending && $('#vidOv.on')) { ss.resume(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; { const zv = window.ZHV && window.ZHV(); if (zv) u.voice = zv; } u.rate = (window.ADULT ? .8 : .62); ss.speak(u); } } catch (e) {} }, 700); }; const sfx = k => G().SFX && G().SFX[k] && G().SFX[k]();
    /* 在點擊當下先解鎖聲音（iOS 之後在計時器裡發聲會被擋） */
    try { const ss = window.speechSynthesis; if (ss) { ss.resume(); const u0 = new SpeechSynthesisUtterance(' '); u0.volume = 0; ss.speak(u0); } if (window.__unlockA) { const pr = window.__unlockA.play(); if (pr && pr.catch) pr.catch(() => {}); } } catch (e) {}
    const o = overlay(); const ci = Object.keys(SY).indexOf(sym);
    o.innerHTML = `<button class="vo-x" aria-label="關閉">✕</button><div class="vo-st" style="--c:${COL[ci % COL.length]}"><div class="vo-bg">${[...'✨⭐🎈🌈💫🎵'].map((x, i) => `<span style="left:${8 + i * 15}%;animation-delay:${i * .7}s">${x}</span>`).join('')}</div><div class="vo-sc"></div><div class="vo-bar"><i></i></div>${window.Dou ? Dou.svg('wave', 'vo-dou') : '<svg class="vo-dou" viewBox="0 0 200 200"><use href="#dou"/></svg>'}</div>`;
    o.querySelector('.vo-x').onclick = stop;
    const sc = o.querySelector('.vo-sc'), bar = o.querySelector('.vo-bar i'), dou = o.querySelector('.vo-dou');
    const show = (h, cls) => { sc.innerHTML = `<div class="vo-f ${cls || ''}">${h}</div>`; };
    const jump = () => { if (window.Dou) { Dou.play(dou, ['jump', 'clap', 'wave'][Math.floor(Math.random() * 3)], 1500); return; } dou.classList.remove('jmp'); void dou.offsetWidth; dou.classList.add('jmp'); };
    const ki = Object.keys(KJ).indexOf(sym), zyp = 'art/zy/zy' + String(ki).padStart(2, '0') + '.webp'; /* 目前只畫了前 12 個 */
    const scenes = [
      [0, () => { show(`<div class="vo-title">今天的主角是</div><div class="vo-big pop">${sym}</div>${ki < 12 ? `<img class="vo-kpic sm pop" src="${zyp}" alt="" onerror="this.remove()">` : ''}`); sfx('ding'); jump(); }],
      [1800, () => say(d.say)],
      [3600, () => { show(`<div class="vo-row"><div class="vo-big sm">${sym}</div>${window.Mouth ? Mouth.html(sym, false) : ''}</div>`); say(d.say); }],
      [7600, () => { say(d.say); const m = sc.querySelector('.mouth'); if (m && window.Mouth) Mouth.play(sym, m); }],
    ];
    const kj = KJ[sym];
    if (kj) { scenes.push([10200, () => { show(`<div class="vo-row"><div class="vo-big sm pop">${sym}</div>${zyp ? `${ki < 12 ? `<img class="vo-kpic pop" src="${zyp}" alt="" onerror="this.remove()">` : ''}` : ''}<div class="vo-kj"><b>${esc(kj[0])}</b><span>${esc(kj[1])}</span></div></div>`); sfx('ding'); jump(); }]); scenes.push([10600, () => say(kj[0])]); scenes.push([12600, () => say(kj[1])]); }
    let t = kj ? 15600 : 10200;
    ws.forEach((w, k) => { const tx = Games.wtxt(w);
      scenes.push([t, () => { show(`<img class="vo-pic pop" src="${Games.img(w)}" alt=""><div class="vo-word">${esc(tx)}</div><div class="vo-hint">${sym} ～ ${esc(tx)}</div>`, k % 2 ? 'fromL' : 'fromR'); sfx('pop'); jump(); }]);
      scenes.push([t + 500, () => say(tx)]); scenes.push([t + 2300, () => say(tx)]); t += 3800; });
    scenes.push([t, () => { show(`<div class="vo-title">跟我一起唸！</div><div class="vo-chant">${ws.map(w => `<span>${sym}・${esc(Games.wtxt(w))}</span>`).join('')}</div>`); }]); ws.forEach((w, k) => { scenes.push([t + 300 + k * 1700, () => say(d.say)]); scenes.push([t + 1000 + k * 1700, () => say(Games.wtxt(w))]); }); // 注音用錄音、詞語用語音，分開唸才準
    t += Math.max(5200, 600 + ws.length * 1700);
    scenes.push([t, () => { show(`<div class="vo-big pop">${sym}</div>${ki < 12 ? `<img class="vo-kpic sm pop" src="${zyp}" alt="" onerror="this.remove()">` : ''}<div class="vo-title">你學會了！🎉</div><button class="btn vo-again">🔁 再看一次</button>`); sfx('win'); G().burst && G().burst(40); jump();
      const s = seen(); s[sym] = 1; try { localStorage.setItem('zyxt_vseen', JSON.stringify(s)); } catch (e) {}
      const a = sc.querySelector('.vo-again'); if (a) a.onclick = () => { stop(); play(sym); }; }]);
    bar.style.transition = `width ${t / 1000}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '100%'; }));
    timers = scenes.map(([ms, f]) => setTimeout(() => { if ($('#vidOv.on')) f(); }, ms));
  }

  /* ===== 大人：Everyday Chinese 常用句子動畫 ===== */
  const TC = {1: '#E5484D', 2: '#E08A00', 3: '#2F8F5B', 4: '#3D6FE0', 0: '#8A8F9C'};
  const toneOf = p => /[āēīōūǖ]/.test(p) ? 1 : /[áéíóúǘ]/.test(p) ? 2 : /[ǎěǐǒǔǚ]/.test(p) ? 3 : /[àèìòùǜ]/.test(p) ? 4 : 0;
  const pkey = 'zyxt_phr_seen'; const pseen = () => { try { return JSON.parse(localStorage.getItem(pkey) || '{}'); } catch (e) { return {}; } };
  let aCat = 'all';
  const ptxt = p => p.toks.map(t => t[0]).join('');
  const slow = (t, r) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; { const zv = window.ZHV && window.ZHV(); if (zv) u.voice = zv; } u.rate = r || .6; speechSynthesis.speak(u); } catch (e) {} };
  const toksHTML = (p, cls) => `<div class="ap-line ${cls || ''}">${p.toks.map((t, i) => t[1] ? `<span class="ap-t" data-i="${i}" style="--tc:${TC[toneOf(t[1])]}"><i>${esc(t[1])}</i><b>${esc(t[0])}</b></span>` : `<span class="ap-p">${esc(t[0])}</span>`).join('')}</div>`;
  function renderAdult(el) {
    const {cats, list} = window.PHR; const sn = pseen(); const done = list.filter((p, i) => sn[i]).length;
    const vis = list.map((p, i) => [p, i]).filter(([p]) => aCat === 'all' || p.cat === aCat);
    el.innerHTML = `<div class="vz-h"><svg class="ico"><use href="#i-film"/></svg> Everyday Chinese<span>${list.length} short clips · hear it, see the tones, say it · ${done}/${list.length} watched</span></div>
      <div class="ap-chips"><button class="${aCat === 'all' ? 'on' : ''}" data-cat="all">All</button>${cats.map(c => `<button class="${aCat === c[0] ? 'on' : ''}" data-cat="${c[0]}">${c[2]} ${c[1]}</button>`).join('')}</div>
      <div class="ap-bar"><button class="btn pri" data-playall="1">▶ Play these ${vis.length} in a row</button><span class="ap-leg">Tones: <i style="--tc:${TC[1]}">1 ˉ</i><i style="--tc:${TC[2]}">2 ˊ</i><i style="--tc:${TC[3]}">3 ˇ</i><i style="--tc:${TC[4]}">4 ˋ</i><i style="--tc:${TC[0]}">neutral</i></span></div>
      <div class="ap-grid">${vis.map(([p, i]) => `<button class="ap-card" data-ap="${i}">${toksHTML(p, 'sm')}<span class="ap-en">${esc(p.en)}</span><span class="ap-go">▶</span>${sn[i] ? '<em>✓</em>' : ''}</button>`).join('')}</div>
      <div class="vz-h"><svg class="ico"><use href="#i-tv"/></svg> Videos from your teacher<span>Paste a YouTube link — it is saved on this device</span></div>
      <div class="vz-yt">${ytList().map((v, i) => `<div class="vz-y" data-yt="${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt=""><b>${esc(v.t || 'YouTube video')}</b><button class="vz-del" data-ydel="${i}" title="Delete">✕</button></div>`).join('')}
        <div class="vz-add"><input id="vzUrl" placeholder="Paste a YouTube link…" autocomplete="off"><input id="vzT" placeholder="Title (optional)" autocomplete="off"><button class="btn" id="vzAdd">＋ Add</button></div></div>`;
    el.onclick = e => {
      const c = e.target.closest('[data-cat]'); if (c) { aCat = c.dataset.cat; return renderAdult(el); }
      if (e.target.closest('[data-playall]')) return playPhr(vis.map(v => v[1]), 0);
      const a = e.target.closest('[data-ap]'); if (a) return playPhr([+a.dataset.ap], 0);
      const d = e.target.closest('[data-ydel]'); if (d) { e.stopPropagation(); const x = ytList(); x.splice(+d.dataset.ydel, 1); ytSave(x); return renderAdult(el); }
      const y = e.target.closest('[data-yt]'); if (y) return playYT(y.dataset.yt);
      if (e.target.id === 'vzAdd') { const id = ytId($('#vzUrl').value); if (!id) { $('#vzUrl').style.borderColor = '#E5484D'; $('#vzUrl').placeholder = 'That is not a YouTube link'; $('#vzUrl').value = ''; return; }
        const x = ytList(); x.unshift({id, t: $('#vzT').value.trim()}); ytSave(x); renderAdult(el); }
    };
  }
  function playPhr(queue, qi) {
    if (window.CP && CP.take('phr', queue[qi])) return;
    timers.forEach(clearTimeout); timers = []; try { speechSynthesis.cancel(); } catch (e) {}
    const idx = queue[qi], p = window.PHR.list[idx]; if (!p) return stop();
    const cat = window.PHR.cats.find(c => c[0] === p.cat) || ['', '', '']; const full = ptxt(p).replace(/[…]/g, '');
    const o = overlay(); const say = t => { try { G().speak && G().speak(t); } catch (e) {} if (window.TTS && (TTS.dev() || TTS.has(t, 'z'))) return; /* 有錄音就不用補唸，不然短的詞會唸兩次 */ setTimeout(() => { try { const ss = window.speechSynthesis; if (ss && !ss.speaking && !ss.pending && $('#vidOv.on')) { ss.resume(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; { const zv = window.ZHV && window.ZHV(); if (zv) u.voice = zv; } u.rate = (window.ADULT ? .8 : .62); u.volume = 1; ss.speak(u); } } catch (e) {} }, 600); }; try { const ss = window.speechSynthesis; if (ss) { ss.resume(); const u0 = new SpeechSynthesisUtterance(' '); u0.volume = 0; ss.speak(u0); } } catch (e) {} const sfx = k => G().SFX && G().SFX[k] && G().SFX[k]();
    o.innerHTML = `<button class="vo-x" aria-label="Close">✕</button><div class="ap-st"><div class="vo-bar"><i></i></div><div class="ap-sc"></div><div class="ap-foot"><span>${queue.length > 1 ? `${qi + 1} / ${queue.length}` : ''}</span><span>${cat[2]} ${esc(cat[1])}</span></div></div>`;
    o.querySelector('.vo-x').onclick = stop;
    const sc = o.querySelector('.ap-sc'), bar = o.querySelector('.vo-bar i'); const show = h => { sc.innerHTML = `<div class="ap-f">${h}</div>`; };
    const hl = i => sc.querySelectorAll('.ap-t').forEach(x => x.classList.toggle('hl', +x.dataset.i === i));
    const syl = p.toks.map((t, i) => [t, i]).filter(([t]) => t[1]); const S = [];
    S.push([0, () => { show(`<div class="ap-tag">${cat[2]} ${esc(cat[1])}</div><div class="ap-en-big">${esc(p.en)}</div><div class="ap-hint">How do you say it in Chinese?</div>`); sfx('ding'); }]);
    S.push([2200, () => { show(toksHTML(p, 'lg') + `<div class="ap-en-s">${esc(p.en)}</div>`); say(full); }]);
    S.push([4800, () => { show(toksHTML(p, 'lg') + `<div class="ap-en-s">Slowly, one sound at a time</div>`); }]);
    syl.forEach(([t, i], k) => S.push([5000 + k * 1300, () => { hl(i); slow(t[0], .42); }]));
    let t = 5000 + syl.length * 1300 + 400; S.push([t, () => { hl(-1); slow(full, .55); }]); t += 3600 + syl.length * 400;
    S.push([t, () => { show(toksHTML(p, 'lg') + `<div class="ap-say"><b>Your turn</b><span>Say it out loud ↓</span></div>`); say(full); }]); t += 3200;
    S.push([t, () => { show(toksHTML(p, 'lg') + `<div class="ap-say"><b>Once more</b><span>Say it with me</span></div>`); say(full); }]); t += 3200;
    S.push([t, () => { show(`${toksHTML(p, 'md')}<div class="ap-note"><small>Tip</small>${esc(p.note)}</div>`); sfx('star'); }]); t += 4200;
    S.push([t, () => { show(`${toksHTML(p, 'md')}<div class="ap-done">✓ Got it!</div><div class="ap-btns"><button class="btn" data-a="again">↻ Replay</button>${qi + 1 < queue.length ? '<button class="btn pri" data-a="next">Next ➜</button>' : ''}</div>`); sfx('win');
      const s = pseen(); s[idx] = 1; try { localStorage.setItem(pkey, JSON.stringify(s)); } catch (e) {}
      sc.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'again') playPhr(queue, qi); else playPhr(queue, qi + 1); };
      if (qi + 1 < queue.length) timers.push(setTimeout(() => { if ($('#vidOv.on')) playPhr(queue, qi + 1); }, 3500)); else { const h = $('#vzBox'); if (h) timers.push(setTimeout(() => {}, 0)); } }]);
    bar.style.transition = `width ${t / 1000}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '100%'; }));
    timers = timers.concat(S.map(([ms, f]) => setTimeout(() => { if ($('#vidOv.on')) f(); }, ms)));
  }
  window.Videos = {OFF, renderHub, play, playPhr, stop};
})();
