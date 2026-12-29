/* 雲端同步：學生進度依帳號存到 Firebase Realtime Database（sync/<學生編號>），換裝置登入會自動還原；老師端自動讀取所有學生進度。 */
(function () {
  const Z = () => window.__ZY || {};
  const LS = {get: (k, d) => Z().LS.get(k, d), set: (k, v) => Z().LS.set(k, v)};
  const DB = 'https://zhuyin-classroom-sync-default-rtdb.firebaseio.com/sync';
  const url = i => `${DB}/${i}.json`;
  let pulled = '', lastKey = '', pushT = 0, tPoll = 0;
  const nameNow = () => { try { return (GAPI.who() || {}).name || ''; } catch (e) { return ''; } };
  const role = () => Z().ROLE || '';
  const isStudent = () => role() && role() !== 'teacher';
  const arr = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);

  function snap(name) {
    const d = Z().progSnap(name);
    try { d.books = LS.get('books_done_' + name, {}); } catch (e) {}
    try { d.math = LS.get('math_' + name, {}); } catch (e) {}
    try { d.hz = JSON.parse(localStorage.getItem('zyxt_hz_' + name) || '{}'); const m = localStorage.getItem('zyxt_hzme_' + name); if (m) d.hzme = JSON.parse(m); } catch (e) {}
    try { d.gstars = JSON.parse(localStorage.getItem('zyxt_gstars_' + name) || '{}'); } catch (e) {}
    try { if (window.GEOM) d.geo = GEOM.snap(name); } catch (e) {}
    try { if (window.QUEST) d.quest = QUEST.snap(name); } catch (e) {}
    try { if (window.SAYX) d.say = SAYX.snap(name); } catch (e) {}
    d.t = Date.now(); return d;
  }
  async function push() {
    const name = nameNow(); if (!isStudent() || !name || pulled !== role() + '|' + name) return;
    try { if (window.PAINT) { const r = await fetch(`${DB}/${Z().rIdx(name)}/paint.json`); if (r.ok) PAINT.put(name, await r.json()); } } catch (e) {} // 別台裝置剛畫的先合併，才不會被蓋掉
    try { if (window.GEOM) { const r = await fetch(`${DB}/${Z().rIdx(name)}/geo.json`); if (r.ok) GEOM.put(name, await r.json()); } } catch (e) {} // 地圖去過的地方
    try { if (window.SAYX) { const r = await fetch(`${DB}/${Z().rIdx(name)}/say.json`); if (r.ok) SAYX.put(name, await r.json()); } } catch (e) {} // 老師幫他出的題目
    if (nameNow() !== name) return;
    try { await fetch(url(Z().rIdx(name)), {method: 'PUT', body: JSON.stringify(snap(name))}); } catch (e) {}
  }
  function pushSoon() { clearTimeout(pushT); pushT = setTimeout(push, 1500); }

  function mergeIn(name, d) {
    if (!d) return;
    let ch = false;
    try { if (window.QUEST && d.quest) QUEST.merge(name, d.quest); } catch (e) {}
    const progress = Z().progress, records = Z().records;
    const pg = progress[name] || (progress[name] = {});
    Object.entries(d.progress || {}).forEach(([lv, ls]) => { const m = pg[lv] || (pg[lv] = {}); Object.entries(ls || {}).forEach(([n, s]) => { if ((m[n] || 0) < s) { m[n] = s; ch = true; } }); });
    const seen = new Set(records.map(r => [r.date, r.lv, r.n, r.name, r.t].join('|')));
    arr(d.records).forEach(r => { const k = [r.date, r.lv, r.n, r.name, r.t].join('|'); if (!seen.has(k)) { records.push(r); seen.add(k); ch = true; } });
    if (d.en) { const en = LS.get('en_prog_' + name, {}); Object.entries(d.en).forEach(([k, v]) => { const m = en[k] || (en[k] = {}); Object.entries(v || {}).forEach(([n, s]) => { if (m[n] == null) { m[n] = s; ch = true; } }); }); LS.set('en_prog_' + name, en); }
    const e30 = arr(d.en30); if (e30.length) { const cur30 = LS.get('en30_' + name, []) || []; const ks = new Set(cur30.map(r => r.date + '|' + (r.stories || []).join('+'))); e30.forEach(r => { const k = r.date + '|' + arr(r.stories).join('+'); if (!ks.has(k)) { cur30.push(r); ks.add(k); ch = true; } }); LS.set('en30_' + name, cur30); }
    if (d.books) { const b = LS.get('books_done_' + name, {}); Object.entries(d.books).forEach(([k, v]) => { if ((b[k] || 0) < v) { b[k] = v; ch = true; } }); LS.set('books_done_' + name, b); }
    if (d.math) { const m = LS.get('math_' + name, {}) || {}; m.stars = m.stars || {}; const ml = Array.isArray(m.log) ? m.log : arr(m.log); Object.entries(d.math.stars || {}).forEach(([k, v]) => { if ((m.stars[k] || 0) < v) { m.stars[k] = v; ch = true; } }); const ts = new Set(ml.map(r => r.t)); arr(d.math.log).forEach(r => { if (r && !ts.has(r.t)) { ml.push(r); ts.add(r.t); ch = true; } }); ml.sort((a, b) => (a.t || 0) - (b.t || 0)); m.log = ml.slice(-80); if (!m.lv && d.math.lv) { m.lv = d.math.lv; ch = true; } LS.set('math_' + name, m); }
    if (d.hz) { try { const hk = 'zyxt_hz_' + name, h = JSON.parse(localStorage.getItem(hk) || '{}'); Object.entries(d.hz).forEach(([k, v]) => { if (Array.isArray(v) && (!h[k] || h[k][2] < v[2])) h[k] = [Math.max(v[0], h[k] ? h[k][0] : 0), v[1], v[2]]; }); localStorage.setItem(hk, JSON.stringify(h)); if (d.hzme && !localStorage.getItem('zyxt_hzme_' + name)) localStorage.setItem('zyxt_hzme_' + name, JSON.stringify(d.hzme)); } catch (e) {} }
    if (d.gstars) { try { const gk = 'zyxt_gstars_' + name, g = JSON.parse(localStorage.getItem(gk) || '{}'); Object.entries(d.gstars).forEach(([k, v]) => { if ((g[k] || 0) < v) g[k] = v; }); localStorage.setItem(gk, JSON.stringify(g)); } catch (e) {} }
    if (d.say && window.SAYX) try { SAYX.put(name, d.say); } catch (e) {}
    if (d.geo && window.GEOM) try { GEOM.put(name, d.geo); } catch (e) {}
    if (d.paint && window.PAINT) try { PAINT.put(name, d.paint); } catch (e) {}
    if (ch) { LS.set('progress', progress); LS.set('records', records); try { Z().renderHome(); } catch (e) {} }
  }
  async function pull() {
    const name = nameNow(); if (!isStudent() || !name) return;
    const key = role() + '|' + name;
    try { const r = await fetch(url(Z().rIdx(name))); const d = r.ok ? await r.json() : null; mergeIn(name, d); pulled = key; push(); } catch (e) { pulled = key; }
  }
  /* 老師出的題目，放進這位學生的帳號 */
  async function say(name, l) { const i = Z().rIdx(name); if (!(i >= 0)) return; try { const u = `${DB}/${i}/say.json`, r = await fetch(u); if (!r.ok) return; await fetch(u, {method: 'PUT', body: JSON.stringify(SAYX.merge(await r.json(), [l]))}); } catch (e) {} }
  async function teacherPull() {
    try { const r = await fetch(DB + '.json'); const all = r.ok ? await r.json() : null; if (!all) return;
      const T = Z().tProgGet(); let ch = false;
      Object.entries(all).forEach(([i, d]) => { if (d && (!T[i] || (T[i].t || 0) < (d.t || 0))) { d.records = arr(d.records); d.en30 = arr(d.en30); T[i] = d; ch = true; } });
      if (ch) { LS.set('tprog', T); try { Z().renderTeach(); } catch (e) {} } } catch (e) {}
  }
  setInterval(() => {
    if (!window.__ZY) return; const key = role() + '|' + nameNow();
    if (key !== lastKey) { lastKey = key; pulled = ''; if (role() === 'teacher') { teacherPull(); clearInterval(tPoll); tPoll = setInterval(teacherPull, 30000); } else { clearInterval(tPoll); if (isStudent()) pull(); } }
  }, 2000);
  setInterval(push, 60000);
  const o = window.sendProg; window.sendProg = function () { try { o.apply(this, arguments); } catch (e) {} pushSoon(); };
  window.addEventListener('pagehide', () => { try { push(); } catch (e) {} });
  window.CLOUD = {push, pull, teacherPull, say};
})();
