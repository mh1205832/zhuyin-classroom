/* 今天的任務：每天三件小事（學、讀、玩），做完就「孵」出一隻注音小精靈，37 隻慢慢收集。
   ・不扣東西、沒有連續天數壓力：漏一天也不會少。
   ・自動判斷：完成一課／看完動畫、讀完一本書、玩完一個遊戲或數學，就會自己打勾。
   ・資料：zyxt_quest_<學生> = {got: {'2026-12-26': 'ㄅ'}, day, l, r, p}，跟著 cloud.js 同步。大人帳號不顯示。 */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const G = () => window.GAPI || {}; const who = () => { try { return (G().who() || {}).name || ''; } catch (e) { return ''; } };
  const KEY = n => 'zyxt_quest_' + n;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const get = n => { let q = {}; try { q = JSON.parse(localStorage.getItem(KEY(n)) || '{}'); } catch (e) {} q.got = q.got || {}; if (q.day !== today()) { q.day = today(); q.l = q.r = q.p = 0; } return q; };
  const rawSet = Storage.prototype.setItem;
  const put = (n, q) => { try { rawSet.call(localStorage, KEY(n), JSON.stringify(q)); } catch (e) {} };
  const kidMode = () => !document.body.classList.contains('adult') && !document.body.classList.contains('is-teacher');
  const on = s => { const e = $(s); return !!(e && e.classList.contains('on')); };
  const inRoom = () => { const r = $('#room'); return !!(r && !r.classList.contains('hide')); };

  /* 只有孩子真的在書、遊戲、數學、動畫或教室裡時才算（雲端還原資料時不算） */
  Storage.prototype.setItem = function (k, v) { const r = rawSet.apply(this, arguments);
    try { if (this === localStorage && typeof k === 'string') {
      const t = /^zyxt_(books_done_|en_prog_|en30_)/.test(k) && on('#rdOv') ? 'r' : (/^zyxt_gstars/.test(k) && on('#gameOv')) || (/^zyxt_math_(?!in$)/.test(k) && /"log":\[\{/.test(v) && on('#mathOv')) ? 'p' : (k === 'zyxt_vseen' && on('#vidOv')) || (k === 'zyxt_progress' && inRoom()) ? 'l' : '';
      if (t) setTimeout(() => mark(t), 60); } } catch (e) {} return r; };
  function mark(t) { const n = who(); if (!n || !kidMode()) return; const q = get(n); if (q[t]) return; q[t] = 1; const full = q.l && q.r && q.p; let sym = '';
    if (full && !q.got[q.day]) { const has = new Set(Object.values(q.got)); sym = [...ZYC.ALL].find(c => !has.has(c)) || ZYC.ALL[Object.keys(q.got).length % 37]; q.got[q.day] = sym; }
    put(n, q); render(); try { window.CLOUD && CLOUD.push && setTimeout(CLOUD.push, 900); } catch (e) {}
    if (sym) hatch(sym); else toast(t); }
  const NAME = {l: ['學一課', '或看一支注音動畫', 'i-play'], r: ['讀一本書', '中文、英文都可以', 'i-book'], p: ['玩一玩', '遊戲或數學', 'i-game']};
  const Z = t => window.Slides && Slides.Z ? Slides.Z(t) : t;
  function toast(t) { const d = document.createElement('div'); d.className = 'q-toast'; const q = get(who()); d.innerHTML = `<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>今天的任務 ${q.l + q.r + q.p} / 3</b>`; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
  function hatch(sym) { setTimeout(() => { if ($('#qHatch')) return; const o = document.createElement('div'); o.id = 'qHatch'; const n = Object.keys(get(who()).got).length;
      o.innerHTML = `<div class="q-box"><div class="q-egg"><svg viewBox="0 0 120 150" aria-hidden="true"><ellipse cx="60" cy="142" rx="34" ry="6" opacity=".12"/><path d="M60 8C88 8 110 56 110 88a50 50 0 0 1-100 0C10 56 32 8 60 8Z" fill="#FFF3D9" stroke="#E9C98F" stroke-width="4"/><circle cx="40" cy="70" r="9" fill="#F6C6B6"/><circle cx="78" cy="54" r="7" fill="#BFD9EA"/><circle cx="70" cy="100" r="11" fill="#CFE3C2"/><circle cx="34" cy="108" r="6" fill="#E3CDE8"/></svg></div><p class="q-h">點一點蛋蛋！</p></div>`;
      document.body.appendChild(o); let k = 0; const egg = $('.q-egg', o);
      egg.onclick = () => { k++; egg.classList.remove('shake'); void egg.offsetWidth; egg.classList.add('shake'); try { G().SFX && G().SFX[k < 3 ? 'pop' : 'win'](); } catch (e) {} if (k < 3) return; egg.onclick = null;
        $('.q-box', o).innerHTML = `<div class="q-new">${ZYC.svg(sym, {mood: 'wow', pose: 'jump'})}</div><h2>${Z('新朋友')}「${sym}」</h2><p>${n} / 37</p><button class="btn pri q-ok">${Z('好')}</button>`; try { G().burst && G().burst(60); G().speak && setTimeout(() => G().speak((Slides.SYM || {})[sym] || sym), 500); } catch (e) {}
        $('.q-ok', o).onclick = () => o.remove(); }; }, 1800); }
  function book() { const q = get(who()), has = {}; Object.entries(q.got).forEach(([d, s]) => { if (!has[s]) has[s] = d; }); const o = document.createElement('div'); o.id = 'qBook';
    o.innerHTML = `<div class="q-pg"><header><b>${Z('我的小精靈')}</b><span>${Object.keys(has).length} / 37</span><button class="q-x" aria-label="關閉">✕</button></header><div class="q-grid">${[...ZYC.ALL].map(c => has[c] ? `<button data-s="${c}">${ZYC.svg(c, {pose: 'wave'})}</button>` : `<span class="q-no">?</span>`).join('')}</div></div>`;
    document.body.appendChild(o); o.onclick = e => { if (e.target === o || e.target.closest('.q-x')) return o.remove(); const b = e.target.closest('[data-s]'); if (b) { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); try { G().speak(Slides.SYM[b.dataset.s]); } catch (x) {} } }; }
  const tab = k => { const b = $(`.nav button[data-tab="${k}"]`); if (b) b.click(); };
  function render() { const host = $('#tabCourse'); if (!host) return; let c = $('#qCard'); const n = who(); if (!n || !kidMode() || !window.ZYC) { if (c) c.remove(); return; }
    if (!c) { c = document.createElement('div'); c.id = 'qCard'; host.insertBefore(c, host.firstChild); }
    const q = get(n), cnt = q.l + q.r + q.p, last = Object.values(q.got).pop(), num = Object.keys(q.got).length; const sig = [n, q.day, q.l, q.r, q.p, num].join(); if (c.dataset.sig === sig) return; c.dataset.sig = sig;
    c.innerHTML = `<div class="q-t"><b>${Z('今天的任務')}</b><span class="q-dots">${[0, 1, 2].map(i => `<i class="${i < cnt ? 'on' : ''}"></i>`).join('')}</span><button class="q-col" aria-label="我的小精靈">${last ? ZYC.svg(last) : '<svg viewBox="0 0 60 75"><path d="M30 4c14 0 25 24 25 40a25 25 0 0 1-50 0C5 28 16 4 30 4Z" fill="#FFF3D9" stroke="#E9C98F" stroke-width="3"/></svg>'}<em>${num} / 37</em></button></div>
      <div class="q-row">${['l', 'r', 'p'].map(k => `<button class="q-i ${q[k] ? 'ok' : ''}" data-q="${k}"><span class="q-ic"><svg class="ico"><use href="#${NAME[k][2]}"/></svg></span><span><b>${Z(NAME[k][0])}</b><small>${NAME[k][1]}</small></span></button>`).join('')}</div>${q.got[q.day] ? `<p class="q-d">今天完成了！明天再來找新的小精靈。</p>` : ''}`;
    c.onclick = e => { if (e.target.closest('.q-col')) return book(); const b = e.target.closest('[data-q]'); if (!b) return; try { G().SFX.pop(); } catch (x) {} const k = b.dataset.q; if (k === 'l') { const s = $('#goSolo'); if (s) s.click(); } else tab(k === 'r' ? 'read' : 'games'); }; }
  setInterval(render, 1500); document.addEventListener('DOMContentLoaded', render); setTimeout(render, 50);
  window.QUEST = {snap: n => { const q = get(n); return {got: q.got, day: q.day, l: q.l, r: q.r, p: q.p}; }, merge: (n, d) => { if (!d) return; const q = get(n); q.got = Object.assign({}, d.got || {}, q.got); if (d.day === q.day) ['l', 'r', 'p'].forEach(k => { q[k] = q[k] || d[k] || 0; }); put(n, q); render(); }, mark, render};
})();
