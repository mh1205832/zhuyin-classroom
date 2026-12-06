/* Evie's private zhuyin speak/record/listen practice.
 * Does not write to zyxt_rec (parent/teacher demo recordings).
 * Saved blobs remain in the browser's IndexedDB, not across devices.
 */
(function () {
  'use strict';
  const DB_NAME = 'zyxt_evie_practice';
  const STORE = 'clips';
  const PREFIX = 'evie:';
  const $ = s => document.querySelector(s);
  const ico = id => '<svg class="ico" aria-hidden="true"><use href="#' + id + '"/></svg>';
  const closeTracks = stream => { if (stream) stream.getTracks().forEach(t => t.stop()); };
  function dbOpen() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, {keyPath: 'id'});
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Database error'));
    });
  }
  async function operation(mode, apply) {
    const db = await dbOpen();
    return new Promise((resolve, reject) => {
      let request;
      const tx = db.transaction(STORE, mode);
      try { request = apply(tx.objectStore(STORE)); }
      catch (err) { db.close(); reject(err); return; }
      tx.oncomplete = () => { const result = request && request.result; db.close(); resolve(result); };
      tx.onerror = () => { db.close(); reject(tx.error || new Error('Storage error')); };
      tx.onabort = () => { db.close(); reject(tx.error || new Error('Storage cancelled')); };
    });
  }
  const readAll = () => operation('readonly', s => s.getAll());
  const save = (s, blob) => operation('readwrite', st => st.put({id: PREFIX + s, blob, updated: Date.now()}));
  const remove = s => operation('readwrite', st => st.delete(PREFIX + s));

  function open(opts) {
    if (!opts || !opts.isEvie || !opts.isEvie()) return;
    const SYM = (window.Slides && window.Slides.SYM) || {};
    const symbols = Object.keys(SYM);
    if (!symbols.length) { opts.show('<h3>注音練習暫時無法開啟</h3><p>注音教材尚未載入。</p><button class="btn" data-close>關閉</button>'); return; }
    let stopped = false, active = null, sound = null, soundUrl = null;
    let items = {}, info = '點「聽示範」，跟著唸，再錄下自己的聲音。';
    function cleanup() {
      stopped = true;
      if (active) {
        clearTimeout(active.timer);
        active.mr.onstop = null;
        try { if (active.mr.state !== 'inactive') active.mr.stop(); } catch (_) {}
        closeTracks(active.stream);
        active = null;
      }
      if (sound) { sound.pause(); sound.src = ''; sound = null; }
      if (soundUrl) { URL.revokeObjectURL(soundUrl); soundUrl = null; }
    }
    opts.setCleanup(cleanup);
    opts.show('<h3>麻糬的注音練習</h3><p>準備練習中…</p>');
    function status(s) {
      info = s;
      const el = $('#eviePracticeStatus');
      if (el) el.textContent = s;
    }
    function draw() {
      if (stopped || !opts.isEvie()) return;
      const done = Object.keys(items).length;
      const root = $('#dlgBox');
      if (!root) return;
      root.innerHTML = '<div class="practice-head"><h3>麻糬的注音練習</h3><p>聽示範 → 自己唸 → 錄音 → 重聽。錄音只存在麻糬的練習資料中，不會取代家長的示範發音。</p>' +
        '<strong>已練習 ' + done + ' / ' + symbols.length + ' 個注音</strong></div>' +
        '<p id="eviePracticeStatus" class="practice-status" role="status" aria-live="polite"></p>' +
        '<div id="eviePracticeGrid" class="practice-grid">' + symbols.map(s => {
          const has = !!items[s], busy = active && active.sym === s, recording = busy && active.mr.state === 'recording';
          return '<div class="practice-card' + (has ? ' saved' : '') + '" data-s="' + s + '">' +
            '<b>' + s + '</b>' +
            '<button type="button" data-action="sample" aria-label="聽示範 ' + s + '">' + ico('i-spk') + '聽示範</button>' +
            '<button type="button" data-action="record" class="practice-record" aria-label="' + (recording ? '停止錄音 ' : '錄音 ') + s + '">' + ico('i-mic') + (recording ? '停止' : (has ? '重新錄' : '自己錄')) + '</button>' +
            '<button type="button" data-action="play" ' + (has ? '' : 'disabled') + ' aria-label="聽自己的 ' + s + '">' + ico('i-play') + '聽我的</button></div>';
        }).join('') + '</div>' +
        '<div class="acts"><button type="button" id="eviePracticeClose" class="btn pri">完成練習</button></div>' +
        '<p class="practice-note">錄音只儲存在目前這台裝置；換手機或平板後不會自動同步。請允許麥克風權限。</p>';
      status(info);
      $('#eviePracticeClose').onclick = opts.close;
      $('#eviePracticeGrid').onclick = async e => {
        const btn = e.target.closest('button[data-action]');
        if (!btn || btn.disabled) return;
        const sym = btn.closest('[data-s]').dataset.s;
        switch (btn.dataset.action) {
          case 'sample':
            if (active && active.mr.state === 'recording') return status('錄音中，請先按停止。');
            opts.speak(SYM[sym] || sym);
            return status('跟著唸「' + sym + '」，然後按「自己錄」。');
          case 'play':
            if (active) return status('正在錄製或儲存，請先完成。');
            if (!items[sym]) return;
            if (sound) { sound.pause(); sound.src = ''; }
            if (soundUrl) URL.revokeObjectURL(soundUrl);
            soundUrl = URL.createObjectURL(items[sym]);
            sound = new Audio(soundUrl);
            sound.onended = sound.onerror = () => {
              if (soundUrl) URL.revokeObjectURL(soundUrl);
              soundUrl = null; sound = null;
            };
            sound.play().catch(() => status('無法播放錄音，請再按一次「聽我的」。'));
            return status('正在播放麻糬唸的「' + sym + '」。');
          case 'record':
            if (active) {
              if (active.sym !== sym) return status('先完成目前正在錄的「' + active.sym + '」。');
              if (active.mr.state === 'recording') {
                clearTimeout(active.timer);
                active.mr.stop();
                return status('正在儲存錄音…');
              }
              return;
            }
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder)
              return status('這台裝置不支援錄音，請用 Safari 或 Chrome 開啟 HTTPS 網站。');
            try {
              const stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}, video: false});
              if (stopped || !opts.isEvie()) return closeTracks(stream);
              let mr;
              try { mr = new MediaRecorder(stream); }
              catch (err) { closeTracks(stream); throw err; }
              const entry = {sym, mr, stream, chunks: [], timer: null};
              active = entry;
              mr.ondataavailable = ev => { if (ev.data && ev.data.size) entry.chunks.push(ev.data); };
              mr.onerror = () => status('錄音發生錯誤，請重新試一次。');
              mr.onstop = async () => {
                clearTimeout(entry.timer);
                closeTracks(stream);
                if (stopped || !opts.isEvie()) { active = null; return; }
                try {
                  const blob = new Blob(entry.chunks, {type: mr.mimeType || (entry.chunks[0] && entry.chunks[0].type) || 'audio/mp4'});
                  if (!blob.size) throw new Error('Empty recording');
                  await save(sym, blob);
                  items[sym] = blob;
                  active = null;
                  status('「' + sym + '」錄好了！按「聽我的」重聽。');
                  draw();
                } catch (err) {
                  active = null;
                  status('錄音沒有儲存成功，請確認裝置儲存空間後再試。');
                  draw();
                }
              };
              mr.start();
              entry.timer = setTimeout(() => { if (active === entry && mr.state === 'recording') mr.stop(); }, 4500);
              status('正在錄「' + sym + '」；念完按「停止」，最多 4.5 秒。');
              draw();
            } catch (err) {
              status(err && err.name === 'NotAllowedError' ? '麥克風權限被拒絕，請到瀏覽器設定允許麥克風。' : '無法開啟麥克風，請檢查權限與裝置。');
            }
        }
      };
    }
    draw();
    readAll().then(rows => {
      if (stopped) return;
      items = {};
      rows.filter(x => x.id.startsWith(PREFIX) && x.blob).forEach(x => { items[x.id.slice(PREFIX.length)] = x.blob; });
      draw();
    }).catch(() => status('無法使用裝置儲存空間；請關閉無痕模式後重試。'));
  }
  window.EviePractice = {open};
})();