/* 字遊小學堂・遊戲區：注音記憶小遊戲（不用連線，自己玩） */
(function () {
  const $ = s => document.querySelector(s);
  const G = () => window.GAPI || {};
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

  /* ---------- 題材：37 個注音符號，各配一個例詞與圖 ---------- */
  let SY = null;
  function data() {
    if (SY) return SY;
    const K = (window.COURSE || []).find(l => l.key === 'k'); const SYM = (window.Slides && Slides.SYM) || {};
    SY = {};
    (K ? K.lessons : []).forEach(L => { if (L.type !== 'sym' || [...L.focus].length !== 1) return;
      const w = (L.w || []).filter(x => x.i && x.t && x.t[0] && x.t[0][1] && x.t[0][1][0] === L.focus);
      const zs = x => (x.t || []).map(c => c[1] || '').join(''); const inw = (L.w || []).filter(x => x.i && zs(x).includes(L.focus));
      SY[L.focus] = {s: L.focus, say: SYM[L.focus] || L.focus, head: !!w.length, words: w.length ? w : (inw.length ? inw : (L.w || []).filter(x => x.i)), zs}; });
    return SY;
  }
  const GROUPS = [
    {k: 'g1', name: 'ㄅㄆㄇㄈ', s: 'ㄅㄆㄇㄈ', c: '#FF8A3D'}, {k: 'g2', name: 'ㄉㄊㄋㄌ', s: 'ㄉㄊㄋㄌ', c: '#F25C54'},
    {k: 'g3', name: 'ㄍㄎㄏ', s: 'ㄍㄎㄏ', c: '#21B07A'}, {k: 'g4', name: 'ㄐㄑㄒ', s: 'ㄐㄑㄒ', c: '#3D8BFD'},
    {k: 'g5', name: 'ㄓㄔㄕㄖ', s: 'ㄓㄔㄕㄖ', c: '#8A5CF6'}, {k: 'g6', name: 'ㄗㄘㄙ', s: 'ㄗㄘㄙ', c: '#E0457B'},
    {k: 'g7', name: 'ㄧㄨㄩ', s: 'ㄧㄨㄩ', c: '#0EA5A4'}, {k: 'g8', name: 'ㄚㄛㄜㄝ', s: 'ㄚㄛㄜㄝ', c: '#F59E0B'},
    {k: 'g9', name: 'ㄞㄟㄠㄡ', s: 'ㄞㄟㄠㄡ', c: '#6366F1'}, {k: 'g10', name: 'ㄢㄣㄤㄥㄦ', s: 'ㄢㄣㄤㄥㄦ', c: '#14B8A6'},
    {k: 'all', name: '全部大挑戰', en: 'Big Challenge', s: 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ', c: '#22263A'}];
  const TYPES = [
    {k: 'match', en: 'Memory Match', name: '翻翻記憶卡', ic: '🃏', tip: '翻兩張，找出一樣的符號和圖'},
    {k: 'listen', en: 'Listen & Pick', name: '聽聽選選', ic: '👂', tip: '聽聲音，點出對的符號'},
    {k: 'mole', en: 'Whack-a-Mole', name: '打地鼠', ic: '🔨', tip: '只打有目標符號的地鼠'},
    {k: 'bubble', en: 'Pop the Bubbles', name: '戳泡泡', ic: '🫧', tip: '戳破有目標符號的泡泡'},
    {k: 'pic', en: 'Picture Sounds', name: '看圖找開頭', ic: '🖼️', tip: '這個東西是哪個注音開頭？'},
    {k: 'simon', en: 'Memory Chain', name: '記憶接龍', ic: '🧠', tip: '記住亮起來的順序，再照著按'},
    {k: 'order', en: 'Line Up', name: '排排隊', ic: '🚂', tip: '照ㄅㄆㄇㄈ的順序點'},
    {k: 'flash', en: 'True or False', name: '對不對快問快答', ic: '⚡', tip: '聽聲音，看符號，對就按⭕'},
    {k: 'spot', en: 'Hide & Seek', name: '躲貓貓', ic: '🙈', tip: '記住符號躲在哪一格'},
    {k: 'catch', en: 'Catch the Stars', name: '接星星', ic: '🌟', tip: '接住掉下來的目標符號'}];
  const PLAN = {g1: 'match listen mole bubble pic simon order flash spot catch', g2: 'match listen mole bubble pic simon order flash', g3: 'match listen mole bubble pic flash',
    g4: 'match listen mole bubble pic flash', g5: 'match listen mole bubble pic flash', g6: 'match listen mole bubble pic flash', g7: 'match listen bubble pic spot',
    g8: 'match listen bubble pic catch', g9: 'match listen bubble pic catch', g10: 'match listen bubble pic catch', all: 'listen mole bubble pic simon flash spot catch'};
  const learnedSet = () => { const st = new Set(); try { const w = G().who && G().who(); if (w) { (w.doneFocus || []).forEach(f => [...String(f || '')].forEach(c => st.add(c))); if (w.next && w.next.focus) [...w.next.focus].forEach(c => st.add(c)); } } catch (e) {} return st; };
  const gsyms = g => { const all = [...g.s]; if (window.__gzAll || g.k === 'all') return all; const L = learnedSet(); const r = all.filter(c => L.has(c)); return r.length >= 2 ? r : all.slice(0, 2); };
  const gState = g => { const L = learnedSet(); const a = [...g.s]; const n = a.filter(c => L.has(c)).length; return n === 0 ? 'future' : n === a.length ? 'done' : 'now'; };
  const GAMES = []; GROUPS.forEach(g => PLAN[g.k].split(' ').forEach(t => GAMES.push({id: g.k + '-' + t, g, t: TYPES.find(x => x.k === t)})));
  const gKey = () => { let n = ''; try { n = (window.GAPI && GAPI.who && GAPI.who().name) || ''; } catch (e) {} return 'zyxt_gstars' + (n ? '_' + n : ''); }; // 每個學生各自的星星
  const LSG = {get() { try { return JSON.parse(localStorage.getItem(gKey()) || '{}'); } catch (e) { return {}; } }, set(v) { try { localStorage.setItem(gKey(), JSON.stringify(v)); } catch (e) {} }};

  /* ---------- 遊戲區首頁 ---------- */
  function renderHub(box) { if (isAd()) return renderAd(box); if (window.GX) return GX.hub(box, renderZy); renderZy(box); }
  function renderZy(box) {
    data(); const st = LSG.get(); const total = Object.values(st).reduce((a, b) => a + b, 0);
    let rec = []; try { const w = G().who && G().who(); if (w) { const f = w.next && w.next.focus; const grp = (f && GROUPS.find(g => g.k !== 'all' && g.s.includes(f))) || (w.lv === 'k' ? GROUPS[0] : GROUPS[GROUPS.length - 1]);
      const pool = GAMES.filter(x => x.g === grp); rec = pool.filter(x => (st[x.id] || 0) < 3).slice(0, 3); if (rec.length < 3) rec = rec.concat(pool.filter(x => !rec.includes(x))).slice(0, 3);
      rec.__why = f ? `配合下一課「${f}」` : '配合目前進度'; rec.__name = w.name; } } catch (e) {}
    const g0 = (GROUPS.find(x => x.k === window.__gzGrp)) || (rec.length ? rec[0].g : GROUPS[0]); const list = GAMES.filter(x => x.g === g0);
    const card = x => `<button class="gz-card gz-kid ${st[x.id] ? 'gz-done' : ''}" data-g="${x.id}" style="--c:${g0.c}"><span class="ic">${window.GICON ? GICON(x.t.k) : x.t.ic}</span><b>${x.t.name}</b><small>${'★'.repeat(st[x.id] || 0)}${'☆'.repeat(3 - (st[x.id] || 0))}</small></button>`;
    const pick = list[Math.floor(Math.random() * list.length)];
    box.innerHTML = `<button class="gz-play big" data-g="${pick.id}" style="--c:${g0.c}"><b>玩遊戲！</b><span>▶ 隨便來一個</span></button><div class="gz-lvl"><div class="gz-kgrp">${GROUPS.filter(g => g.k !== 'all').concat(GROUPS.filter(g => g.k === 'all')).map(g => { const stt = g.k === 'all' ? 'all' : gState(g); return `<button class="gz-gt ${g === g0 ? 'on' : ''} s-${stt}" data-grp="${g.k}" style="--c:${g.c}"><b>${g.name}</b><i>${stt === 'done' ? '學完了' : stt === 'now' ? '正在學' : stt === 'future' ? '還沒學' : '大挑戰'}</i></button>`; }).join('')}</div><label class="gz-only"><input type="checkbox" id="gzAll" ${window.__gzAll ? '' : 'checked'}> 只玩學過的符號（${gsyms(g0).join(' ')}）</label></div><div class="gz-kgrid">${list.map(card).join('')}</div>
      `;
    box.onclick = e => { const bk = e.target.closest('[data-back]'); if (bk) { window.__gzGrp = null; renderZy(box); window.scrollTo(0, 0); return; } if (e.target.id === 'gzAll') { window.__gzAll = !e.target.checked; renderZy(box); return; } const gp = e.target.closest('[data-grp]'); if (gp) { window.__gzGrp = gp.dataset.grp; renderZy(box); window.scrollTo(0, 0); return; } const b = e.target.closest('[data-g]'); if (b) open(b.dataset.g); };
  }

  /* ---------- 共用的遊戲畫面 ---------- */
  let cur = null, timers = [];
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const every = (f, ms) => { const t = setInterval(f, ms); timers.push(t); return t; };
  function clearT() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; }
  function ov() {
    let o = $('#gameOv'); if (o) return o;
    o = document.createElement('div'); o.id = 'gameOv'; o.innerHTML = `<div class="go-bg" aria-hidden="true">${['☁️', '⭐', '🎈', '☁️', '🌈', '✨', '🫧', '⭐'].map((e, i) => `<i style="--i:${i}">${e}</i>`).join('')}</div><div class="go-bar"><button class="go-x" aria-label="離開">✕</button><b class="go-t"></b><span class="go-sc"></span></div>
      <div class="go-stage"></div><div class="go-dou">${window.Dou ? Dou.svg('run') : '<svg viewBox="0 0 200 200"><use href="#dou"/></svg>'}</div><div class="go-tip"></div>`;
    document.body.appendChild(o); o.querySelector('.go-x').onclick = close; return o;
  }
  /* 換遊戲時把舊畫布的記憶體還回去：平板的畫布有上限，一堂課開很多款才不會變慢或當掉 */
  const freeCv = (box, all) => { const a = [...box.querySelectorAll('canvas')]; if (a.length) setTimeout(() => { if (all && cur) return; a.forEach(c => { if (all || !c.isConnected) c.width = c.height = 1; }); }, 1500); }; window.freeCv = freeCv;
  function close() { clearT(); cur = null; { const q = $('#gameOv .go-stage'); if (q) freeCv(q, 1); } window.GEN && GEN.end(); const o = $('#gameOv'); if (o) o.classList.remove('on'); try { speechSynthesis.cancel(); } catch (e) {} const h = $('#gzBox'); if (h) renderHub(h); }
  function say(t) { if (window.GEN && GEN.on) { const e = GEN.say(t); if (e != null && GEN.sayEn) return GEN.sayEn(e); } try { G().speak && G().speak(t); } catch (e) {} }
  let streak = 0;
  function sfx(n, x) { try { G().SFX && G().SFX[n] && G().SFX[n](x); } catch (e) {} }
  function dou(kind) { const d = $('#gameOv .go-dou'); if (!d) return; if (window.Dou) { Dou.play(d, {jump: 'clap', shake: 'comfort', cheer: 'cheer', run: 'run', think: 'think'}[kind] || kind, kind === 'cheer' ? 0 : 1300); return; } d.classList.remove('jump', 'shake', 'cheer'); void d.offsetWidth; d.classList.add(kind); }
  function img(w) { return w && w.i ? (window.IM ? IM(w.i) : '') : ''; }
  function wtxt(w) { return w.t.map(x => x[0]).join(''); }
  function score(txt) { const s = $('#gameOv .go-sc'); if (s) s.textContent = txt; }
  function tip(t) { const e = $('#gameOv .go-tip'); if (e) { e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } }
  function good(el, kind) { streak++; if (kind) sfx(kind); if (streak >= 2) sfx('combo', streak - 2); else sfx('ok'); dou('jump'); if (streak >= 3 && streak % 3 === 0) tip(['連續答對！', '太厲害了！', '好棒好棒！', '超級厲害！'][Math.floor(streak / 3) % 4] + ` 🔥×${streak}`); if (el) { el.classList.remove('gbad'); el.classList.add('ggood'); const r = el.getBoundingClientRect(); pop(r.left + r.width / 2, r.top + r.height / 2); } }
  function bad(el) { streak = 0; sfx('bad'); dou('shake'); if (el) { el.classList.remove('gbad'); void el.offsetWidth; el.classList.add('gbad'); } }
  function pop(x, y) { const o = $('#gameOv'); if (!o) return; if (window.CP && CP.hosting) return CP.pt(x, y); for (let k = 0; k < 10; k++) { const p = document.createElement('i'); p.className = 'go-pt'; p.textContent = ['⭐', '✨', '💛', '🎈'][k % 4];
    p.style.left = x + 'px'; p.style.top = y + 'px'; o.appendChild(p); const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 80;
    p.animate([{transform: 'translate(-50%,-50%) scale(.4)', opacity: 1}, {transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.1)`, opacity: 0}], {duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)'}).onfinish = () => p.remove(); } }
  function finish(miss, total) {
    clearT(); const stars = miss === 0 ? 3 : miss <= Math.max(1, Math.round(total * .25)) ? 2 : 1;
    const st = LSG.get(); st[cur.id] = Math.max(st[cur.id] || 0, stars); LSG.set(st); try { window.CLOUD && CLOUD.push && setTimeout(CLOUD.push, 800); } catch (e) {}
    sfx('win'); dou('cheer'); try { G().burst && G().burst(60); } catch (e) {}
    const g = cur; const stg = $('#gameOv .go-stage'); if (g.ad) return finishAd(g, stars, stg);
    stg.innerHTML = `<div class="go-end"><div class="go-stars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}" style="animation-delay:${i * .25}s">★</span>`).join('')}</div>
      <h2>${stars === 3 ? '太厲害了！全部答對！' : stars === 2 ? '好棒！再玩一次拿三顆星！' : '完成了！多練幾次會更快喔！'}</h2>
      <div class="go-btns"><button class="go-b" data-x="again"><svg class="gi"><use href="#i-undo"/></svg> 再玩一次</button><button class="go-b alt" data-x="next">下一個遊戲 ➜</button><button class="go-b ghost" data-x="hub">${stg.closest('#cpHost') ? '回到教室' : '回遊戲區'}</button></div></div>`;
    say(stars === 3 ? '太厲害了，全部答對' : '完成了，好棒');
    stg.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x; if (x === 'again') open(g.id); else if (x === 'next' && g.run) open(GX.next(g.id)); else if (x === 'next') { const i = GAMES.findIndex(q => q.id === g.id); open(GAMES[(i + 1) % GAMES.length].id); } else close(); };
  }
  function open(id) {
    if (window.CP && CP.take('game', id)) return; data(); const g = GAMES.find(x => x.id === id) || (window.GX && GX.find(id)); if (!g) return; clearT(); cur = g; streak = 0; const o = ov(); try { window.__clsPlace && __clsPlace(o, 'game'); } catch (e) {} o.classList.add('on'); o.style.setProperty('--c', g.g.c); o.dataset.game = g.t.k;
    o.querySelector('.go-t').innerHTML = `<span class="go-ic">${g.icon || (window.GICON ? GICON(g.t.k) : g.t.ic)}</span>${g.t.name}・${g.g.name}<em class="go-en">${g.t.en}</em>`; score(''); const stg = o.querySelector('.go-stage'); stg.onclick = null; freeCv(stg); stg.innerHTML = '';
    window.GEN && GEN.begin(stg, g); if (g.run) { dou('run'); return g.run(stg); }
    const syms = gsyms(g.g).filter(s => SY[s]); tip(g.t.tip); dou('run');
    (ENG[g.t.k] || ENG.listen)(stg, syms);
  }

  function countdown(stg, then) { const c = document.createElement('div'); c.className = 'go-cd'; stg.appendChild(c); let n = 3;
    const step = () => { if (n === 0) { c.textContent = '開始！'; sfx('star'); c.classList.remove('k'); void c.offsetWidth; c.classList.add('k'); later(() => { c.remove(); then(); }, 600); return; }
      c.textContent = n; sfx('tick'); c.classList.remove('k'); void c.offsetWidth; c.classList.add('k'); n--; later(step, 700); }; step(); }
  function timebar(stg, secs) { const t = document.createElement('div'); t.className = 'go-tb'; t.innerHTML = '<i></i>'; stg.appendChild(t); const i = t.firstChild; i.style.transition = `width ${secs}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => { i.style.width = '0%'; })); }
  /* ---------- 十種玩法 ---------- */
  const ENG = {
    match(stg, syms) { // 符號 ↔ 圖片 配對
      const use = pick(syms, Math.min(syms.length, 6)); const cards = shuffle(use.flatMap(s => [{s, k: 'sym'}, {s, k: 'pic', w: SY[s].words[0]}]));
      let open1 = null, lock = false, found = 0, miss = 0;
      stg.innerHTML = `<div class="gm-grid n${cards.length}">${cards.map((c, i) => `<button class="gm-card" data-i="${i}"><span class="bk">?</span><span class="fr">${c.k === 'sym' ? `<b>${c.s}</b>` : `<img src="${img(c.w)}" alt="">`}</span></button>`).join('')}</div>`;
      score(`配對 0 / ${use.length}`);
      stg.onclick = e => { const b = e.target.closest('.gm-card'); if (!b || lock || b.classList.contains('up')) return; const c = cards[+b.dataset.i]; b.classList.add('up'); sfx('card');
        say(c.k === 'sym' ? SY[c.s].say : wtxt(c.w));
        if (!open1) { open1 = b; return; } const a = open1, ca = cards[+a.dataset.i]; open1 = null;
        if (ca.s === c.s && ca.k !== c.k) { found++; later(() => { good(a); good(b); a.classList.add('done'); b.classList.add('done'); score(`配對 ${found} / ${use.length}`); if (found === use.length) later(() => finish(miss, use.length), 700); }, 350); }
        else { miss++; lock = true; later(() => { bad(b); a.classList.remove('up'); b.classList.remove('up'); lock = false; }, 900); } };
    },
    listen(stg, syms) { quiz(stg, syms, 8, (s, opts) => ({q: `<button class="gq-spk"><svg class="gi"><use href="#i-spk"/></svg></button><p>聽一聽，是哪一個？</p>`, opts: opts.map(o => `<b>${o}</b>`), sayQ: SY[s].say})); },
    pic(stg, syms) { let w = null; quiz(stg, syms, 8, (s, opts) => ({q: `<img class="gq-img" src="${img(w)}" alt=""><p>${esc(wtxt(w))}　${SY[s].head ? '是哪個注音開頭？' : '裡面有哪個注音？'}</p>`, opts: opts.map(o => `<b>${o}</b>`), sayQ: wtxt(w)}),
      s => { w = SY[s].words[rnd(SY[s].words.length)]; return SY[s].zs ? SY[s].zs(w) : ''; }); },
    flash(stg, syms) { // 對不對
      let r = 0, miss = 0; const N = 10;
      const next = () => { if (r >= N) return finish(miss, N); const s = syms[rnd(syms.length)]; const yes = Math.random() < .5; const show = yes ? s : pick(syms.filter(x => x !== s).concat(syms.length < 2 ? ['ㄚ'] : []), 1)[0];
        stg.innerHTML = `<div class="gf"><button class="gq-spk"><svg class="gi"><use href="#i-spk"/></svg></button><div class="gf-sym">${show}</div><div class="gf-btns"><button class="gf-y"><svg class="gi" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="3"/></svg> 對</button><button class="gf-n"><svg class="gi" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg> 不對</button></div></div>`; score(`第 ${r + 1} / ${N} 題`); say(SY[s].say);
        stg.onclick = e => { if (e.target.closest('.gq-spk')) return say(SY[s].say); const y = e.target.closest('.gf-y'), n = e.target.closest('.gf-n'); if (!y && !n) return; stg.onclick = e2 => { if (e2.target.closest('.gq-spk')) say(SY[s].say); }; // 一題只算一次
          if ((y && yes) || (n && !yes)) { good(y || n); r++; later(next, 650); } else { miss++; bad(y || n); tip(yes ? `這就是 ${s}！` : `這是 ${show}，不是 ${s}`); r++; later(next, 1300); } }; };
      next();
    },
    mole(stg, syms) { // 打地鼠
      const target = syms[rnd(syms.length)]; let hit = 0, miss = 0, left = 25; const N = 8;
      stg.innerHTML = `<div class="gw-head">要打 <b>${target}</b>　<button class="gq-spk"><svg class="gi"><use href="#i-spk"/></svg></button></div><div class="gw-grid">${Array.from({length: 9}, (_, i) => `<div class="gw-hole" data-i="${i}"><button class="gw-mole"><b></b></button></div>`).join('')}</div>`;
      say(SY[target].say); score(`打中 0 / ${N}`);
      const holes = [...stg.querySelectorAll('.gw-hole')];
      countdown(stg, () => { timebar(stg, left); every(() => { const free = holes.filter(h => !h.classList.contains('up')); if (!free.length) return; const h = free[rnd(free.length)]; const isT = Math.random() < .45; const s = isT ? target : pick(syms.filter(x => x !== target).concat(['ㄚ', 'ㄧ'].filter(x => x !== target)), 1)[0];
        h.querySelector('b').textContent = s; h.dataset.s = s; h.classList.add('up'); sfx('tick'); later(() => h.classList.remove('up'), 1500); }, 700);
      every(() => { left--; if (left <= 0) finish(miss + Math.max(0, N - hit), N); }, 1000); });
      stg.onclick = e => { if (e.target.closest('.gq-spk')) return say(SY[target].say); const h = e.target.closest('.gw-hole.up'); if (!h) return; h.classList.remove('up');
        if (h.dataset.s === target) { hit++; good(h, 'bonk'); score(`打中 ${hit} / ${N}`); if (hit >= N) finish(miss, N); } else { miss++; bad(h); tip(`那是 ${h.dataset.s}，要打 ${target}`); } };
    },
    bubble(stg, syms) { float(stg, syms, 'up'); },
    catch(stg, syms) { float(stg, syms, 'down'); },
    simon(stg, syms) { // 記憶接龍
      const use = pick(syms, Math.min(4, syms.length)); let seq = [], step = 0, miss = 0, level = 0, busy = true; const MAX = 6;
      stg.innerHTML = `<div class="gs-wrap"><div class="gs-msg">看清楚、聽清楚，再照順序按！</div><div class="gs-dots"></div><div class="gs-pads n${use.length}">${use.map((s, i) => `<button class="gs-pad" data-s="${s}" style="--h:${i * 80}">${ZG(s, i)}</button>`).join('')}</div></div>`;
      const pads = [...stg.querySelectorAll('.gs-pad')], msg = stg.querySelector('.gs-msg'), dots = stg.querySelector('.gs-dots'), wrap = stg.querySelector('.gs-wrap');
      const dd = () => { dots.innerHTML = seq.map((_, i) => `<i class="${i < step ? 'on' : ''}"></i>`).join(''); };
      const flash = s => { const p = pads.find(x => x.dataset.s === s); if (!p) return; p.classList.add('lit'); say(SY[s].say); later(() => p.classList.remove('lit'), 650); };
      const play = () => { busy = true; step = 0; wrap.classList.add('watch'); dd(); msg.textContent = `第 ${level} 關：看清楚…`; seq.forEach((s, i) => later(() => flash(s), 900 + i * 1200)); later(() => { busy = false; wrap.classList.remove('watch'); msg.textContent = '換你按！'; }, 900 + seq.length * 1200); };
      const grow = () => { level++; seq.push(use[rnd(use.length)]); score(`第 ${level} / ${MAX} 關`); play(); };
      stg.onclick = e => { const p = e.target.closest('.gs-pad'); if (!p || busy) return; flash(p.dataset.s);
        if (p.dataset.s === seq[step]) { step++; dd(); if (step === seq.length) { good(p); busy = true; msg.textContent = '答對了！'; later(() => pads.forEach(x => x.classList.remove('ggood', 'gbad')), 700); if (level >= MAX) later(() => finish(miss, MAX), 800); else later(grow, 1300); } else sfx('pop'); }
        else { miss++; bad(p); busy = true; msg.textContent = '沒關係，再看一次！'; tip('沒關係，再看一次！'); later(() => pads.forEach(x => x.classList.remove('ggood', 'gbad')), 700); later(play, 1500); } };
      later(grow, 600);
    },
    order(stg, syms) { // 照順序點
      const list = syms.slice(0, 8); let i = 0, miss = 0; const pos = shuffle(list);
      stg.innerHTML = `<div class="go-line">${list.map(s => `<span class="slot">?</span>`).join('')}</div><div class="go-pile">${pos.map(s => `<button class="go-tile" data-s="${s}" style="--r:${rnd(16) - 8}deg">${ZG(s)}</button>`).join('')}</div>`;
      score(`0 / ${list.length}`);
      stg.onclick = e => { const b = e.target.closest('.go-tile'); if (!b || b.disabled) return; say(SY[b.dataset.s].say);
        if (b.dataset.s === list[i]) { b.disabled = true; good(b); stg.querySelectorAll('.slot')[i].innerHTML = ZG(list[i]); stg.querySelectorAll('.slot')[i].classList.add('on'); i++; score(`${i} / ${list.length}`); if (i === list.length) later(() => finish(miss, list.length), 700); }
        else { miss++; bad(b); tip(`下一個是 ${list[i]}`); } };
    },
    spot(stg, syms) { // 記位置：每一個躲起來的符號都要找到
      let r = 0, miss = 0; const N = 5;
      const next = () => { if (r >= N) return finish(miss, N * 3); const pool = [...new Set(syms.concat(syms.length < 3 ? Object.keys(SY).filter(x => !syms.includes(x)).slice(0, 3) : []))]; const n = Math.min(2 + Math.floor(r / 2) + 1, 5, pool.length); const cells = shuffle([...Array(9).keys()]).slice(0, n); const ss = pick(pool, n);
        stg.innerHTML = `<div class="gp-wrap"><div class="gp-msg">記住它們躲在哪裡！</div><div class="gp-grid">${[...Array(9).keys()].map(i => `<button class="gp-c" data-i="${i}">${cells.includes(i) ? `<b>${ZG(ss[cells.indexOf(i)])}</b>` : ''}</button>`).join('')}</div></div>`;
        score(`第 ${r + 1} / ${N} 關`); let ready = false; const order = shuffle([...Array(n).keys()]); let q = 0;
        const ask = () => { const k = order[q]; stg.querySelector('.gp-msg').innerHTML = `找出 <b>${ss[k]}</b>（${q + 1} / ${n}）`; say(SY[ss[k]].say); ready = true; };
        later(() => { stg.querySelectorAll('.gp-c b').forEach(b => b.classList.add('hid')); ask(); }, 1600 + n * 500);
        stg.onclick = e => { const c = e.target.closest('.gp-c'); if (!c || !ready) return; const i = +c.dataset.i, k = order[q], at = cells[k];
          if (i === at) { ready = false; const b = c.querySelector('b'); if (b) b.classList.remove('hid'); c.classList.add('found'); good(c); q++; if (q >= n) { r++; later(next, 1000); } else later(ask, 700); }
          else { miss++; bad(c); ready = false; const t = stg.querySelector(`.gp-c[data-i="${at}"]`); t.querySelector('b').classList.remove('hid'); t.classList.add('found', 'ggood'); tip(`${ss[k]} 在這裡！`); q++; if (q >= n) { r++; later(next, 1500); } else later(ask, 1300); } }; };
      next();
    }
  };
  const ZG = (s, i) => { try { return (window.ZYC && ZYC.ALL.includes(s)) ? ZYC.svg(s, {mood: 'happy', pose: ['wave', 'jump', 'stand', 'wave'][(i || 0) % 4], cls: 'gz'}) : s; } catch (e) { return s; } };
  const little = () => { try { const w = (window.GAPI && GAPI.who && GAPI.who()) || {}; return /evie|麻糬|妹妹/i.test(w.name || '') || /幼稚園/.test(w.grade || ''); } catch (e) { return false; } };
  const HINTS = {big: [['差一點點！再想一下看看。', '沒關係，仔細看看，再試一次。'], [s => `給你一個小提示：注意「${s}」。聽我唸一次！`, s => `聽聽看，這個聲音是「${s}」，再選一次！`]],
    small: [['沒關係，我們再玩一次！', '再試試看，你可以的！'], [s => `小耳朵準備好！聽我唸「${s}」。`, s => `聽！「${s}」，我們一起找找看！`]]}; // 文案：GPT
  const hint = (lvl, s) => { const h = HINTS[little() ? 'small' : 'big'][lvl]; const x = h[rnd(h.length)]; return typeof x === 'function' ? x(s) : x; };
  function quiz(stg, syms, N, mk, avoid) {
    let r = 0, miss = 0, wrongNow = false;
    const next = () => { if (r >= N) return finish(miss, N); const s = syms[r % syms.length === 0 ? rnd(syms.length) : rnd(syms.length)];
      const bad0 = avoid ? avoid(s) : ''; const pool = syms.filter(x => x !== s && !bad0.includes(x)); const extra = Object.keys(SY).filter(x => x !== s && !pool.includes(x) && !bad0.includes(x)); const opts = shuffle([s].concat(pick(pool.length >= 2 ? pool : pool.concat(pick(extra, 2)), 2)));
      const q = mk(s, opts); wrongNow = false; let wc = 0;
      stg.innerHTML = `<div class="gq"><div class="gq-q">${q.q}</div><div class="gq-opts">${q.opts.map((h, i) => `<button class="gq-o" data-v="${opts[i]}" style="animation-delay:${i * .08}s">${h}</button>`).join('')}</div></div>`;
      score(`第 ${r + 1} / ${N} 題`); later(() => say(q.sayQ), 250);
      stg.onclick = e => { if (e.target.closest('.gq-spk,.gq-img')) return say(q.sayQ); const b = e.target.closest('.gq-o'); if (!b || b.disabled) return;
        if (b.dataset.v === s) { good(b); later(() => say(SY[s].say), 450); stg.querySelectorAll('.gq-o').forEach(x => x.disabled = true); r++; later(next, 900); }
        else { if (!wrongNow) miss++; wrongNow = true; bad(b); b.disabled = true; wc++;
          if (wc === 1) { tip(hint(0, s)); dou('think'); }
          else { tip(hint(1, s)); later(() => say(SY[s].say), 500); const t = stg.querySelector(`.gq-o[data-v="${s}"]`); if (t) { t.classList.remove('ghint'); void t.offsetWidth; t.classList.add('ghint'); } } } }; };
    next();
  }
  function float(stg, syms, dir) {
    const target = syms[rnd(syms.length)]; let hit = 0, miss = 0, left = 30; const N = 8;
    stg.innerHTML = `<div class="gw-head">${dir === 'up' ? '戳破' : '接住'} <b>${target}</b>　<button class="gq-spk"><svg class="gi"><use href="#i-spk"/></svg></button></div><div class="gb-field ${dir}"></div>`;
    const field = stg.querySelector('.gb-field'); say(SY[target].say); score(`${hit} / ${N}`);
    countdown(stg, () => { timebar(stg, left); every(() => { const isT = Math.random() < .45; const s = isT ? target : pick(syms.filter(x => x !== target).concat(['ㄚ', 'ㄨ'].filter(x => x !== target)), 1)[0];
      const b = document.createElement('button'); b.className = 'gb-b'; b.dataset.s = s; b.innerHTML = `<span class="wob"><b>${s}</b></span>`; const size = 90 + rnd(40);
      b.style.cssText = `left:${5 + rnd(80)}%;width:${size}px;height:${size}px;--d:${5 + rnd(3)}s;--hue:${rnd(360)}`; field.appendChild(b);
      later(() => b.remove(), 8500); }, 900);
    every(() => { left--; if (left <= 0) finish(miss + Math.max(0, N - hit), N); }, 1000); });
    stg.onclick = e => { if (e.target.closest('.gq-spk')) return say(SY[target].say); const b = e.target.closest('.gb-b'); if (!b || b.classList.contains('popd')) return; b.classList.add('popd'); if (b.dataset.s !== target) sfx('bubble');
      if (b.dataset.s === target) { hit++; good(b, 'bubble'); score(`${hit} / ${N}`); later(() => b.remove(), 300); if (hit >= N) finish(miss, N); } else { miss++; bad(b); tip(`那是 ${b.dataset.s}`); later(() => b.remove(), 300); } };
  }


  /* ================= 大人遊戲（英文介面；用大人課程的詞彙與句子，跟小孩的注音遊戲不同） ================= */
  function isAd() { return document.body.classList.contains('adult'); }
  const ATYPES = [
    {k: 'listen', name: 'Listen & Pick', ic: '👂', tip: 'Listen, then pick the meaning'},
    {k: 'see', name: 'Read & Match', ic: '🔤', tip: 'Read the word, pick the meaning'},
    {k: 'hanzi', name: 'Find the Word', ic: '🔎', tip: 'Pick the Chinese for the English'},
    {k: 'tone', name: 'Tone Trainer', ic: '🎵', tip: 'Listen — which tones do you hear?'},
    {k: 'match', name: 'Memory Match', ic: '🃏', tip: 'Flip two cards: Chinese ↔ English'},
    {k: 'build', name: 'Sentence Builder', ic: '🧩', tip: 'Tap the words in the right order'},
    {k: 'speed', name: 'Quick True / False', ic: '⚡', tip: 'Does the word match the meaning?'}];
  const AC = ['#2F7D5B', '#3D6FE0', '#C2410C', '#7C3AED', '#0E7490', '#B45309', '#BE185D', '#475569'];
  let ADS = null;
  function adData() {
    let lvk = 'a1'; try { const w = G().who && G().who(); if (w && /^a\d/.test(w.lv)) lvk = w.lv; } catch (e) {}
    if (ADS && ADS.key === lvk) return ADS;
    const L = (window.COURSE || []).find(l => l.key === lvk) || (window.COURSE || []).find(l => l.adult); const units = [];
    const names = (L && L.units) || [];
    for (let k = 0; k < 8; k++) { const ls = (L ? L.lessons : []).slice(k * 5, k * 5 + 5); const words = [], sents = [], seen = {};
      ls.forEach(x => { (x.w || []).forEach(w => { const o = avOf(w); if (o && !seen[o.zh]) { seen[o.zh] = 1; words.push(o); } }); (x.s || []).forEach(q => { const t = (q.t || []).filter(c => c[0] && c[1]); const zh = t.map(c => c[0]).join(''); if (t.length >= 2 && t.length <= 8 && q.en) sents.push({toks: t, zh, en: q.en}); }); });
      units.push({k, name: names[k] || ('Unit ' + (k + 1)), words, sents, c: AC[k % AC.length]}); }
    const all = {k: 'all', name: 'Mixed Review', words: units.flatMap(u => u.words), sents: units.flatMap(u => u.sents), c: '#14213A'};
    ADS = {key: lvk, units: units.concat([all])}; ADS.games = []; ADS.units.forEach(u => ATYPES.forEach(t => { if (u.words.length >= 4 && (t.k !== 'build' || u.sents.length >= 3)) ADS.games.push({id: `ad-${lvk}-${u.k}-${t.k}`, u, t, ad: true}); })); return ADS;
  }
  function avOf(w) { const t = (w.t || []).filter(c => c[0]); const zh = t.map(c => c[0]).join(''); const py = t.map(c => c[2] || '').filter(Boolean).join(' '); if (!zh || !py || !w.en) return null; return {zh, py, en: w.en, toks: t}; }
  const TM = {a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ'};
  const BASE = {}; Object.keys(TM).forEach(b => [...TM[b]].forEach(c => { BASE[c] = b; }));
  const baseOf = c => BASE[c] || c;
  function toneNum(syl) { for (const c of syl) { const b = BASE[c]; if (b) return TM[b].indexOf(c) + 1; } return 0; }
  function setTone(syl, n) { const plain = [...syl].map(baseOf).join(''); const vs = [...plain].map((c, i) => 'aeiouü'.includes(c) ? i : -1).filter(i => i >= 0); if (!vs.length) return syl; let at = vs[vs.length - 1]; const a = plain.indexOf('a'), e = plain.indexOf('e'), o = plain.indexOf('o'); if (a >= 0) at = a; else if (e >= 0) at = e; else if (plain.includes('ou')) at = o; const ch = [...plain]; ch[at] = TM[ch[at]][n - 1]; return ch.join(''); }
  const ADS_EN = {ok: ['Nice!', 'Great ear!', 'Exactly!', 'Well done!'], close: 'Not quite — listen again.'};
  function adOpts(item, pool, n, key) { const others = shuffle(pool.filter(x => x[key] !== item[key] && x.en !== item.en)); return shuffle([item].concat(others.slice(0, n - 1))); }
  function aquiz(stg, g, N, mk) {
    const pool = g.u.words; let r = 0, miss = 0, wc = 0;
    const next = () => { if (r >= N) return finish(miss, N); const it = pool[rnd(pool.length)]; const q = mk(it, pool); wc = 0; const wrong = new Set();
      stg.innerHTML = `<div class="gq ad"><div class="gq-q">${q.q}</div><div class="gq-opts ad">${q.opts.map((h, i) => `<button class="gq-o t" data-v="${esc(q.vals[i])}" style="animation-delay:${i * .08}s">${h}</button>`).join('')}</div></div>`;
      score(`${r + 1} / ${N}`); if (q.say) later(() => say(q.say), 250);
      stg.onclick = e => { if (e.target.closest('.gq-spk')) return say(q.say); const b = e.target.closest('.gq-o'); if (!b || b.disabled) return;
        if (b.dataset.v === q.ans) { good(b); if (q.say && !q.noRep) later(() => say(q.say), 450); stg.querySelectorAll('.gq-o').forEach(x => x.disabled = true); if (q.reveal) tip(q.reveal); r++; later(next, 1100); }
        else { if (!wc) miss++; wc++; bad(b); b.disabled = true; dou('think'); if (wc === 1) tip('Not quite — try again!'); else { tip(q.reveal || 'Look at the green answer'); const t = stg.querySelector(`.gq-o[data-v="${CSS.escape(q.ans)}"]`); if (t) { t.classList.remove('ghint'); void t.offsetWidth; t.classList.add('ghint'); } if (q.say) later(() => say(q.say), 400); } } }; };
    next();
  }
  const spk = '<button class="gq-spk"><svg class="gi"><use href="#i-spk"/></svg></button>';
  const ZH = it => `<span class="ad-zh">${esc(it.zh)}</span><span class="ad-py">${esc(it.py)}</span>`;
  const AENG = {
    listen(stg, g) { aquiz(stg, g, 8, (it, pool) => { const o = adOpts(it, pool, 4, 'zh'); return {q: spk + '<p>What does it mean?</p>', opts: o.map(x => esc(x.en)), vals: o.map(x => x.zh), ans: it.zh, say: it.zh, reveal: `${it.zh} · ${it.py} = ${it.en}`}; }); },
    see(stg, g) { aquiz(stg, g, 8, (it, pool) => { const o = adOpts(it, pool, 4, 'zh'); return {q: `<div class="ad-big">${ZH(it)}</div><p>Pick the meaning</p>`, opts: o.map(x => esc(x.en)), vals: o.map(x => x.zh), ans: it.zh, say: it.zh, noRep: 0}; }); },
    hanzi(stg, g) { aquiz(stg, g, 8, (it, pool) => { const o = adOpts(it, pool, 4, 'zh'); return {q: `<div class="ad-en">${esc(it.en)}</div><p>Which one is it in Chinese?</p>`, opts: o.map(x => ZH(x)), vals: o.map(x => x.zh), ans: it.zh, say: it.zh}; }); },
    tone(stg, g) { const pool = g.u.words.filter(x => x.toks.length <= 2 && x.toks.some(c => toneNum(c[2]))); if (pool.length < 3) return AENG.listen(stg, g);
      const sub = {u: Object.assign({}, g.u, {words: pool})}; aquiz(stg, sub, 8, (it) => { const sy = it.py.split(' '); const alts = new Set([it.py]); let tries = 0; while (alts.size < 4 && tries++ < 40) { const i = rnd(sy.length); const t0 = toneNum(sy[i]); let n = 1 + rnd(4); if (n === t0 && t0) continue; const a = sy.slice(); a[i] = setTone([...sy[i]].map(baseOf).join(''), n); alts.add(a.join(' ')); }
        const o = shuffle([...alts]); return {q: spk + '<p>Which tones did you hear?</p>', opts: o.map(x => `<span class="ad-py big">${esc(x)}</span>`), vals: o, ans: it.py, say: it.zh, reveal: `${it.py} — ${it.zh} (${it.en})`}; }); },
    match(stg, g) {
      const use = pick(g.u.words, 6); const cards = shuffle(use.flatMap(w => [{w, k: 'zh'}, {w, k: 'en'}])); let open1 = null, lock = false, found = 0, miss = 0;
      stg.innerHTML = `<div class="gm-grid n${cards.length} ad">${cards.map((c, i) => `<button class="gm-card" data-i="${i}"><span class="bk">?</span><span class="fr ${c.k}">${c.k === 'zh' ? ZH(c.w) : `<span class="ad-enc">${esc(c.w.en)}</span>`}</span></button>`).join('')}</div>`;
      score(`0 / ${use.length}`);
      stg.onclick = e => { const b = e.target.closest('.gm-card'); if (!b || lock || b.classList.contains('up')) return; const c = cards[+b.dataset.i]; b.classList.add('up'); sfx('card'); if (c.k === 'zh') say(c.w.zh);
        if (!open1) { open1 = b; return; } const a = open1, ca = cards[+a.dataset.i]; open1 = null;
        if (ca.w === c.w && ca.k !== c.k) { found++; later(() => { good(a); good(b); a.classList.add('done'); b.classList.add('done'); score(`${found} / ${use.length}`); if (found === use.length) later(() => finish(miss, use.length), 700); }, 350); }
        else { miss++; lock = true; later(() => { bad(b); a.classList.remove('up'); b.classList.remove('up'); lock = false; }, 1000); } };
    },
    build(stg, g) {
      const S = pick(g.u.sents, Math.min(5, g.u.sents.length)); let r = 0, miss = 0;
      const next = () => { if (r >= S.length) return finish(miss, S.length * 2); const sn = S[r]; let i = 0; const tiles = shuffle(sn.toks.map((t, k) => ({t, k})));
        stg.innerHTML = `<div class="ab"><div class="ad-en">${esc(sn.en)}</div>${spk}<div class="ab-slots">${sn.toks.map(() => '<span class="ab-s">?</span>').join('')}</div><div class="ab-pile">${tiles.map(x => `<button class="ab-t" data-k="${x.k}" data-c="${esc(x.t[0])}"><i>${esc(x.t[2])}</i><b>${esc(x.t[0])}</b></button>`).join('')}</div></div>`;
        score(`${r + 1} / ${S.length}`); later(() => say(sn.zh), 300);
        stg.onclick = e => { if (e.target.closest('.gq-spk')) return say(sn.zh); const b = e.target.closest('.ab-t'); if (!b || b.disabled) return;
          if (b.dataset.c === sn.toks[i][0]) { b.disabled = true; b.classList.add('used'); const sl = stg.querySelectorAll('.ab-s')[i]; sl.innerHTML = `<i>${esc(sn.toks[i][2])}</i><b>${esc(sn.toks[i][0])}</b>`; sl.classList.add('on'); good(b); i++; if (i >= sn.toks.length) { say(sn.zh); tip(sn.en); r++; later(next, 1600); } }
          else { miss++; bad(b); tip('Think about the word order'); } }; };
      next();
    },
    speed(stg, g) {
      const pool = g.u.words; let r = 0, miss = 0; const N = 10;
      const next = () => { if (r >= N) return finish(miss, N); const it = pool[rnd(pool.length)]; const yes = Math.random() < .5; const other = yes ? it : pick(pool.filter(x => x.en !== it.en), 1)[0];
        stg.innerHTML = `<div class="gf"><div class="ad-big">${ZH(it)}</div>${spk}<div class="ad-en">= ${esc(other.en)} ?</div><div class="gf-btns"><button class="gf-y"><svg class="gi" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="3"/></svg></button><button class="gf-n"><svg class="gi" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></div></div>`;
        score(`${r + 1} / ${N}`); later(() => say(it.zh), 250);
        stg.onclick = e => { if (e.target.closest('.gq-spk')) return say(it.zh); const y = e.target.closest('.gf-y'), n = e.target.closest('.gf-n'); if (!y && !n) return; stg.onclick = null;
          if ((y && yes) || (n && !yes)) { good(y || n); r++; later(next, 700); } else { miss++; bad(y || n); tip(yes ? `Yes — ${it.zh} means “${it.en}”` : `No — ${it.zh} means “${it.en}”`); r++; later(next, 1600); } }; };
      next();
    }
  };
  const APLAY = ['sayrun', 'walk', 'charade', 'help', 'ear', 'soap', 'bead', 'sand', 'gfruit', 'boba', 'dump', 'fish', 'beat', 'pimple', 'squish', 'wrap', 'wash', 'psort', 'pmatch', 'pshoot', 'piano', 'stack', 'hockey', 'tower', 'drive', 'four', 'snake'];
  function renderAd(box) {
    const D = adData(); const st = LSG.get(); const total = D.games.reduce((a, g) => a + (st[g.id] || 0), 0);
    box.innerHTML = `<div class="gz-top"><b><svg class="ico"><use href="#i-game"/></svg> ${D.games.length} games <em class="gz-en">built from your Mandarin lessons</em></b><span>⭐ ${total} / ${D.games.length * 3}</span></div>` +
      (window.GX ? `<div class="gz-grp"><h3 style="--c:#C2410C"><span>Party &amp; Relax</span><em class="gz-en">just for fun</em></h3><div class="gz-row">${APLAY.map(id => GX.find(`x-${id}-1`)).filter(Boolean).map(g => `<button class="gz-card" data-xg="${g.id}" style="--c:#C2410C"><span class="ic">${g.icon || ''}</span><b>${esc(g.t.en)}</b></button>`).join('')}</div></div>` : '') +
      D.units.map(u => { const gs = D.games.filter(g => g.u === u); if (!gs.length) return ''; return `<div class="gz-grp"><h3 style="--c:${u.c}"><span>${u.k === 'all' ? '' : `Unit ${u.k + 1} · `}${esc(u.name)}</span><em class="gz-en">${u.words.length} words</em></h3><div class="gz-row">${gs.map(g => `<button class="gz-card ${st[g.id] ? 'gz-done' : ''}" data-ag="${g.id}" style="--c:${u.c}">${st[g.id] ? `<span class="gz-ok">✓ ${st[g.id] === 3 ? 'Perfect' : 'Done'}</span>` : ''}<span class="ic">${g.t.ic}</span><b>${g.t.name}</b><small>${'★'.repeat(st[g.id] || 0)}${'☆'.repeat(3 - (st[g.id] || 0))}</small></button>`).join('')}</div></div>`; }).join('');
    box.onclick = e => { const y = e.target.closest('[data-xg]'); if (y) return open(y.dataset.xg); const b = e.target.closest('[data-ag]'); if (b) openAd(b.dataset.ag); };
  }
  function openAd(id) {
    if (window.CP && CP.take('ad', id)) return; const D = adData(); const g = D.games.find(x => x.id === id); if (!g) return; clearT(); cur = g; streak = 0; const o = ov(); try { window.__clsPlace && __clsPlace(o, 'game'); } catch (e) {} o.classList.add('on'); o.style.setProperty('--c', g.u.c); o.dataset.game = 'ad-' + g.t.k;
    o.querySelector('.go-t').innerHTML = `<span class="go-ic">${g.t.ic}</span>${g.t.name}・${esc(g.u.name)}`; score(''); const stg = o.querySelector('.go-stage'); stg.onclick = null; freeCv(stg); stg.innerHTML = ''; tip(g.t.tip); dou('run');
    AENG[g.t.k](stg, g);
  }
  function finishAd(g, stars, stg) {
    stg.innerHTML = `<div class="go-end"><div class="go-stars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}" style="animation-delay:${i * .25}s">★</span>`).join('')}</div>
      <h2>${stars === 3 ? 'Perfect! Every one right!' : stars === 2 ? 'Great! Play again for three stars.' : 'Done! A little more practice and it will click.'}</h2>
      <div class="go-btns"><button class="go-b" data-x="again">↻ Play again</button><button class="go-b alt" data-x="next">Next game ➜</button><button class="go-b ghost" data-x="hub">${stg.closest('#cpHost') ? 'Back to class' : 'Back to games'}</button></div></div>`;
    stg.onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x; const D = adData(); if (x === 'again') openAd(g.id); else if (x === 'next') { const i = D.games.findIndex(q => q.id === g.id); openAd(D.games[(i + 1) % D.games.length].id); } else close(); };
  }
  window.Games = {aplay: () => APLAY.map(id => GX.find(`x-${id}-1`)).filter(Boolean), openAd, adData, kit: {say, sfx, dou, score, tip, good, bad, finish, later, stars: () => LSG.get()}, renderHub, open, close, list: () => GAMES, data: () => data(), img, wtxt};

  /* 遊戲裡單一注音符號 → 改用可愛的注音小精靈 */
  (function () {
    const fix = root => { if (!window.ZYC) return; root.querySelectorAll('b,.gf-sym,.slot,.gq-sym').forEach(e => {
      if (e.children.length || e.dataset.zc) return; const t = e.textContent.trim(); if (t.length !== 1 || ZYC.ALL.indexOf(t) < 0) return;
      e.innerHTML = `<span class="zcs">${ZYC.svg(t)}</span>`; }); };
    const start = () => { const o = document.getElementById('gameOv'); if (!o) return setTimeout(start, 800); let b = 0;
      new MutationObserver(() => { if (b) return; b = 1; requestAnimationFrame(() => { b = 0; fix(o); }); }).observe(o, {childList: true, subtree: true, characterData: true}); };
    start();
  })();
})();
