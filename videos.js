/* 影片區：① 37 支「注音小動畫」（App 自己播的動畫短片：符號登場 → 嘴型示範 → 例詞 → 跟我唸）
            ② 老師／家長貼上的 YouTube 影片（存在這台裝置） */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const G = () => window.GAPI || {};
  const LSK = 'zyxt_yt';
  const ytList = () => { try { return JSON.parse(localStorage.getItem(LSK) || '[]'); } catch (e) { return []; } };
  const ytSave = a => { try { localStorage.setItem(LSK, JSON.stringify(a)); } catch (e) {} };
  const ytId = u => { const m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || String(u).trim().match(/^([\w-]{11})$/); return m ? m[1] : null; };
  const COL = ['#FF8A3D', '#F25C54', '#22B07D', '#3D8BFD', '#A855F7', '#14B8A6', '#EAB308', '#EC4899', '#6366F1'];
  const seen = () => { try { return JSON.parse(localStorage.getItem('zyxt_vseen') || '{}'); } catch (e) { return {}; } };

  function renderHub(el) {
    const SY = (window.Games && Games.data()) || {}; const syms = Object.keys(SY); const sn = seen(); const yt = ytList();
    el.innerHTML = `<div class="vz-h">🎬 注音小動畫<span>看嘴型、聽聲音、跟著唸，每支 20 秒</span></div>
      <div class="vz-grid">${syms.map((s, i) => { const w = SY[s].words[0]; return `<button class="vz-card" data-sym="${s}" style="--c:${COL[i % COL.length]}"><b>${s}</b>${w ? `<img src="${Games.img(w)}" alt="" loading="lazy">` : ''}<i>▶</i>${sn[s] ? '<em>✓</em>' : ''}</button>`; }).join('')}</div>
      <div class="vz-h">📺 老師推薦的影片<span>貼上 YouTube 連結，就會存在這台裝置</span></div>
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

  function overlay() { let o = $('#vidOv'); if (!o) { o = document.createElement('div'); o.id = 'vidOv'; document.body.appendChild(o); } o.classList.add('on'); return o; }
  let timers = [];
  function stop() { timers.forEach(clearTimeout); timers = []; try { speechSynthesis.cancel(); } catch (e) {} const o = $('#vidOv'); if (o) { o.classList.remove('on'); o.innerHTML = ''; } }
  function playYT(id) { const o = overlay(); o.innerHTML = `<button class="vo-x" aria-label="關閉">✕</button><div class="vo-yt"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`; o.querySelector('.vo-x').onclick = stop; }

  // 注音小動畫：一連串場景，每幕有動畫 + 語音
  function play(sym) {
    const SY = Games.data(); const d = SY[sym]; if (!d) return;
    const ws = d.words.slice(0, 3); const say = t => G().speak && G().speak(t); const sfx = k => G().SFX && G().SFX[k] && G().SFX[k]();
    const o = overlay(); const ci = Object.keys(SY).indexOf(sym);
    o.innerHTML = `<button class="vo-x" aria-label="關閉">✕</button><div class="vo-st" style="--c:${COL[ci % COL.length]}"><div class="vo-bg">${[...'✨⭐🎈🌈💫🎵'].map((x, i) => `<span style="left:${8 + i * 15}%;animation-delay:${i * .7}s">${x}</span>`).join('')}</div><div class="vo-sc"></div><div class="vo-bar"><i></i></div><svg class="vo-dou" viewBox="0 0 200 200"><use href="#dou"/></svg></div>`;
    o.querySelector('.vo-x').onclick = stop;
    const sc = o.querySelector('.vo-sc'), bar = o.querySelector('.vo-bar i'), dou = o.querySelector('.vo-dou');
    const show = (h, cls) => { sc.innerHTML = `<div class="vo-f ${cls || ''}">${h}</div>`; };
    const jump = () => { dou.classList.remove('jmp'); void dou.offsetWidth; dou.classList.add('jmp'); };
    const scenes = [
      [0, () => { show(`<div class="vo-title">今天的主角是</div><div class="vo-big pop">${sym}</div>`); sfx('ding'); jump(); }],
      [1800, () => say(d.say)],
      [3600, () => { show(`<div class="vo-row"><div class="vo-big sm">${sym}</div>${window.Mouth ? Mouth.html(sym, false) : ''}</div>`); say(d.say); }],
      [7600, () => { say(d.say); const m = sc.querySelector('.mouth'); if (m && window.Mouth) Mouth.play(sym, m); }],
    ];
    let t = 10200;
    ws.forEach((w, k) => { const tx = Games.wtxt(w);
      scenes.push([t, () => { show(`<img class="vo-pic pop" src="${Games.img(w)}" alt=""><div class="vo-word">${esc(tx)}</div><div class="vo-hint">${sym} ～ ${esc(tx)}</div>`, k % 2 ? 'fromL' : 'fromR'); sfx('pop'); jump(); }]);
      scenes.push([t + 500, () => say(tx)]); scenes.push([t + 2300, () => say(tx)]); t += 3800; });
    scenes.push([t, () => { show(`<div class="vo-title">跟我一起唸！</div><div class="vo-chant">${ws.map(w => `<span>${sym}・${esc(Games.wtxt(w))}</span>`).join('')}</div>`); say(ws.map(w => d.say + '，' + Games.wtxt(w)).join('。')); }]);
    t += 5200;
    scenes.push([t, () => { show(`<div class="vo-big pop">${sym}</div><div class="vo-title">你學會了！🎉</div><button class="btn vo-again">🔁 再看一次</button>`); sfx('win'); G().burst && G().burst(40); jump();
      const s = seen(); s[sym] = 1; try { localStorage.setItem('zyxt_vseen', JSON.stringify(s)); } catch (e) {}
      const a = sc.querySelector('.vo-again'); if (a) a.onclick = () => { stop(); play(sym); }; }]);
    bar.style.transition = `width ${t / 1000}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = '100%'; }));
    timers = scenes.map(([ms, f]) => setTimeout(() => { if ($('#vidOv.on')) f(); }, ms));
  }
  window.Videos = {renderHub, play, stop};
})();
