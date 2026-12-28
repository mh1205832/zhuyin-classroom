/* 自然語音：全站的朗讀先播「預先錄好的語音檔」（audio/），沒有檔案的句子才用裝置內建語音。
   為什麼：iPad／iPhone 的 Safari 只給網頁用最陽春的機器人語音，在「設定」下載好聽的聲音，網頁也用不到。
   做法：接管 speechSynthesis.speak／cancel，原本所有朗讀程式都不用改。要在 reading.js、app.js 之前載入。
   語音檔由 Kokoro TTS（Apache 2.0 開源）產生，讀音照網站上的注音。索引在 audio/index.js。 */
/* 數量的「二」要念「兩」：兩片、兩個、兩點、兩分鐘。第二個、十二個、二十、三分之二、二年級、二位數、二月不變。全站朗讀和注音都走這裡。 */
window.LIANG = (() => { const M = /[2２二](\s*)(?=個|片|隻|顆|條|根|次|張|塊|杯|步|組|題|種|歲|樣|天|元|把|棵|間|件|雙|盤|碗|份|層|口|秒|頁|球|瓶|包|粒|支|枝|台|輛|堆|袋|盒|朵|本|匹|隊|邊|排|株|串|滴|圈|籃|桶|罐|箱|束|幅|座|艘|架|格|關|倍|勺|匙|小時|公斤|公分|公尺|公里|公升|位(?!數)|分(?!之|數)|年(?!級)|頭(?!肌)|下(?!面|方|午|學)|點(?![零〇一二三四五六七八九\d]+(?![零〇一二三四五六七八九十\d]*分)))/g;
  return t => { t = String(t == null ? '' : t); return /[2２二]/.test(t) ? t.replace(M, (m, sp, i) => /(?:[\d０-９.．/:：第十百千萬點零〇一二三四五六七八九期月初之]|星期|禮拜)$/.test(t.slice(0, i).replace(/\s+$/, '')) ? m : '兩' + sp) : t; }; })();
(function () {
  const ss = window.speechSynthesis, IDX = window.TTS_IDX; if (!ss || ss.__clip) return; ss.__clip = 1;
  const P = Object.getPrototypeOf(ss), nat = {speak: ss.speak.bind(ss), cancel: ss.cancel.bind(ss)};
  const getter = k => { try { const d = Object.getOwnPropertyDescriptor(P, k); return d && d.get ? () => d.get.call(ss) : () => false; } catch (e) { return () => false; } };
  const natSpeaking = getter('speaking'), natPending = getter('pending');
  const M = {z: new Map(), e: new Map()}; if (IDX) ['z', 'e'].forEach(l => (IDX[l] || '').split(',').forEach(x => { if (!x) return; const i = x.indexOf(':'); M[l].set(i < 0 ? x : x.slice(0, i), i < 0 ? '' : x.slice(i + 1)); }));

  /* ---------- 文字 → 檔名（和產生語音的程式用同一套規則） ---------- */
  function hash(s) { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ h1 >>> 16, 2246822507) ^ Math.imul(h2 ^ h2 >>> 13, 3266489909); h2 = Math.imul(h2 ^ h2 >>> 16, 2246822507) ^ Math.imul(h1 ^ h1 >>> 13, 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }
  const nz = t => t.replace(/[\s「」『』“”"]/g, '').replace(/[她牠它祂]/g, '他').replace(/嚇/g, '下').replace(/!/g, '！').replace(/\?/g, '？').replace(/,/g, '，').replace(/^[。，、：；…]+|[。，、：；…]+$/g, '');
  const ne = t => t.replace(/[’‘]/g, "'").replace(/[“”"]/g, '').toLowerCase().replace(/\s+/g, ' ').trim().replace(/^['\s.,;:—-]+|['\s.,;:—-]+$/g, '');
  const find = (t, l) => { const n = l === 'z' ? nz(t) : ne(t); if (!n) return null; const k = hash(l + '|' + n); return M[l].has(k) ? k : ''; };
  const ABB = /^["“‘'(]*(Mr|Mrs|Ms|Dr|St|Jr|vs)\.$/, END = /[.!?…]["”’')]*$/, CLO = /[,;:—–]["”’')]*$/, NXT = /^["“‘'(—]*[A-Z0-9]/;
  function sentE(t) { const w = t.split(/\s+/).filter(Boolean), o = []; let c = []; w.forEach((x, i) => { c.push(x); if (i === w.length - 1 || (END.test(x) && !ABB.test(x) && NXT.test(w[i + 1])) || (c.length >= 38 && CLO.test(x))) { o.push(c.join(' ')); c = []; } }); return o; }
  const sentZ = t => t.match(/[^。！？!?…]+[。！？!?…]*[」』”"]*|[。！？!?…]+[」』”"]*/g) || [];
  const D = '零一二三四五六七八九';
  const numZ = n => { const o = []; if (n >= 1000) { o.push(D[Math.floor(n / 1000)] + '千'); n %= 1000; if (n && n < 100) o.push('零'); } if (n >= 100) { o.push(D[Math.floor(n / 100)] + '百'); n %= 100; if (n && n < 10) { o.push('零' + D[n]); return o; } if (n >= 10 && n < 20) { o.push('一', numZ(n)[0]); return o; } } if (n || !o.length) { const a = Math.floor(n / 10), b = n % 10; o.push((a ? (a > 1 ? D[a] : '') + '十' : '') + (b || !n ? D[b] : '')); } return o; };
  /* 回傳 [{k, t}] 或 null（有任何一段沒有檔案，就整句改用裝置語音，避免一句話兩種聲音） */
  function resolve(t, l) {
    const k0 = find(t, l); if (k0) return [{k: k0, t}]; const out = [];
    const put = x => { let k = find(x, l); if (k === '' && l === 'z') k = find(x.replace(/[？！]/g, ''), l); if (k === null) { if (out.length) out[out.length - 1].t += x; return true; } if (k) { out.push({k, t: x}); return true; } return false; };
    const parts = l === 'z' ? sentZ(t) : sentE(t);
    for (const s of parts) { if (put(s)) continue; const cl = l === 'z' ? s.match(/[^，、：；]+[，、：；]*/g) || [] : (s.match(/[^,]+,?\s*/g) || []);
      for (const c of cl) { if (put(c)) continue; if (l !== 'z' || !/\d/.test(c)) return null;
        for (const p of c.match(/\d+|\D+/g)) { if (!/\d/.test(p)) { if (!put(p)) return null; continue; } const nx = c[c.indexOf(p) + p.length] || ''; if (+p > 9999) return null; for (const q of (p === '2' && /[個隻顆朵條根張本枝輛盒盤元位]/.test(nx) ? ['兩'] : numZ(+p))) if (!put(q)) return null; } } }
    return out.length ? out : null;
  }

  /* ---------- 播放 ---------- */
  const SIL = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQgAAAAAAAAAAAAAAA==';
  const els = [0, 1].map(() => { const a = new Audio(); a.preload = 'auto'; a.setAttribute('playsinline', ''); return a; }); let ei = 0, unlocked = false, unlocking = false;
  const unlock = () => { if (unlocked || unlocking || cur) return; unlocking = true; Promise.all(els.map(a => { a.src = SIL; const p = a.play(); return p ? p.then(() => { if (a.src === SIL) a.pause(); }) : 0; })).then(() => { unlocked = true; }).catch(() => {}).then(() => { unlocking = false; if (unlocked) ['pointerdown', 'touchend', 'click'].forEach(e => document.removeEventListener(e, unlock, true)); }); };
  ['pointerdown', 'touchend', 'click'].forEach(e => document.addEventListener(e, unlock, true));
  const url = (k, l) => 'audio/' + (l === 'z' ? 'zh' : 'en') + '/' + k + '.mp3';
  const blobs = new Map(); const load = (k, l) => { const id = l + k; if (blobs.has(id)) return; blobs.set(id, ''); fetch(url(k, l)).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { blobs.set(id, URL.createObjectURL(new Blob([b], {type: 'audio/mpeg'}))); if (blobs.size > 90) { const f = blobs.keys().next().value, u = blobs.get(f); blobs.delete(f); if (u && !els.some(a => a.src === u)) URL.revokeObjectURL(u); } }).catch(() => blobs.delete(id)); };

  /* 中文一律台灣口音：裝置有台灣（zh-TW）聲音就用裝置的；沒有才播錄音（Kokoro 的中文是大陸口音）。
     將來 audio/zh 換成台灣口音的錄音，把 ZH_CLIP_TW 改成 true 就會改回播錄音。 */
  const ZH_CLIP_TW = false, APPLE = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);
  const twV = () => { try { const v = window.ZHV && window.ZHV(); return v && /[-_]TW/i.test(v.lang) ? v : null; } catch (e) { return null; } };
  const dev = () => { if (ZH_CLIP_TW) return false; if (twV()) return true; try { return APPLE && !ss.getVoices().length; } catch (e) { return false; } }; // iPad 剛開時清單是空的，但 zh-TW 一定有
  let Q = [], cur = null;
  const fire = (u, n, x) => { try { const e = Object.assign(new Event(n), x || {}); const h = u['on' + n]; if (typeof h === 'function') h.call(u, e); } catch (e) { console.warn(e); } };
  const langOf = u => /^zh/i.test(u.lang || '') ? 'z' : /^en/i.test(u.lang || '') ? 'e' : '';
  /* 每個字開始的時間（單位 10 毫秒，兩位 36 進位） */
  const times = (k, l) => { const s = M[l].get(k) || ''; const o = []; for (let i = 0; i < s.length; i += 2) o.push(parseInt(s.slice(i, i + 2), 36) / 100); return o; };
  const units = (t, l) => { const o = []; const re = l === 'z' ? /[\u3400-\u9fff]|[A-Za-z]+/g : /\S+/g; let m; while ((m = re.exec(t))) o.push(m.index); return o; };
  function next() { if (cur || !Q.length) return; const u = Q.shift(); cur = {u};
    const l = langOf(u), raw = u.__raw || u.text || ''; const seq = l && !(l === 'z' && dev()) && !(l === 'e' && /GB/i.test(u.lang)) ? resolve(raw, l) : null;
    if (seq) return clip(u, seq, l, raw); native(u); }
  /* iPhone 的系統語音偶爾會卡住：取消後馬上唸、或切過 App 之後，叫它唸卻沒有聲音也沒有錯誤。
     所以取消後先等一下再唸；一秒多還沒開口就重來一次；再不行就改播錄音，不會整句沒聲音。 */
  let cut = 0; const HN = ['onstart', 'onend', 'onerror', 'onboundary'];
  function native(u, again) { const c = cur; c.native = 1; let done = 0; const fin = () => { if (done || c.re) return; done = 1; clearTimeout(c.wd); clearTimeout(c.w1); if (cur === c) { cur = null; next(); } }; try { u.addEventListener('end', fin); u.addEventListener('error', fin); } catch (e) {}
    if (/^zh/i.test(u.lang || '')) { const v = twV(); try { if (v) u.voice = v; u.lang = 'zh-TW'; u.rate = Math.max(u.rate < .55 ? .6 : .8, u.rate); } catch (e) {} } // 放太慢聲音會拖長變怪
    const on = () => { c.on = 1; clearTimeout(c.w1); }; try { u.addEventListener('start', on); u.addEventListener('boundary', on); } catch (e) {}
    const stuck = () => { if (cur !== c || c.on || done) return; c.re = 1; clearTimeout(c.wd); const h = {}; HN.forEach(k => { h[k] = u[k]; u[k] = null; }); const U = window.SpeechSynthesisUtterance, n = new U(u.text); n.lang = u.lang; n.rate = u.rate; n.pitch = u.pitch; n.volume = u.volume; n.__raw = u.__raw; if (u.voice && !again) n.voice = u.voice; HN.forEach(k => { n[k] = h[k]; }); cur = {u: n}; cut = Date.now(); nat.cancel();
      if (!again) return native(n, 1); const l = langOf(n), seq = l ? resolve(n.__raw || n.text || '', l) : null; if (seq) return clip(n, seq, l, n.__raw || n.text); cur = null; fire(n, 'end'); next(); };
    const say = () => { if (cur !== c) return; c.wd = setTimeout(fin, 3000 + (u.text || '').length * 700); c.w1 = setTimeout(stuck, APPLE ? 1500 : 3000); try { if (ss.paused) ss.resume(); } catch (e) {} nat.speak(u); }; const w = 90 - (Date.now() - cut); APPLE && w > 0 ? setTimeout(say, w) : say(); }
  function clip(u, seq, l, raw) {
    const c = cur; let i = 0, base = 0, ord = 0, raf = 0; const rt = +u.rate || 1; const rate = rt < .5 ? .75 : rt < .6 ? .82 : (l === 'z' && window.ADULT ? 1.06 : 1);
    { let p = 0; seq.forEach(s => { const q = raw.indexOf(s.t.trim(), p); s.off = q < 0 ? p : q; s.t = s.t.trim(); p = s.off + s.t.length; }); }
    c.stop = () => { cancelAnimationFrame(raf); clearTimeout(c.wd); els.forEach(a => { a.onended = a.onerror = a.onplaying = null; try { a.pause(); } catch (e) {} }); };
    const end = () => { c.stop(); if (cur !== c) return; cur = null; fire(u, 'end'); next(); };
    const bad = () => { c.stop(); if (cur !== c) return; if (i > 0) { cur = null; fire(u, 'end'); next(); } else native(u); };
    seq.slice(0, 4).forEach(s => load(s.k, l));
    const play = () => { if (cur !== c) return; const s = seq[i], a = els[ei = 1 - ei]; const tm = times(s.k, l), un = units(s.t, l); let j = 0; clearTimeout(c.wd);
      a.onended = () => { i++; ord += un.length; if (seq[i + 2]) load(seq[i + 2].k, l); if (i >= seq.length) return end(); setTimeout(play, /[。！？!?.…]["”’」』]*$/.test(s.t) ? 260 : 60); };
      a.onerror = bad; a.src = blobs.get(l + s.k) || url(s.k, l); a.playbackRate = a.defaultPlaybackRate = rate; try { a.preservesPitch = a.webkitPreservesPitch = true; } catch (e) {} a.volume = Math.max(0, Math.min(1, u.volume == null ? 1 : u.volume)); a.currentTime = 0;
      c.wd = setTimeout(() => { if (cur === c && a.currentTime < .05) bad(); }, 6000); // 網路太慢或被系統擋住 → 改用裝置語音
      const pr = a.play(); if (pr) pr.catch(e => { if (cur === c && e && e.name !== 'AbortError') bad(); });
      if (!i) fire(u, 'start');
      const tick = () => { if (cur !== c || els[ei] !== a) return; const t = a.currentTime + .05; while (j < un.length && tm.length && t >= (tm[j] == null ? 1e9 : tm[j])) { fire(u, 'boundary', {name: 'word', charIndex: s.off + un[j], unit: ord + j}); j++; } raf = requestAnimationFrame(tick); }; cancelAnimationFrame(raf); if (tm.length) tick(); };
    play();
  }
  ss.speak = u => { if (!u) return; if (/^zh/i.test(u.lang || '') || /[\u4e00-\u9fff]/.test(u.text || '')) try { const l = LIANG(u.text); if (l !== u.text) u.text = l; } catch (e) {} if (!String(u.text || '').trim()) { if (!cur && !Q.length) nat.speak(u); return; } Q.push(u); next(); };
  ss.cancel = () => { Q = []; const c = cur; cur = null; if (c) { if (c.stop && !c.native) { c.stop(); setTimeout(() => fire(c.u, 'error', {error: 'canceled'}), 0); } clearTimeout(c.wd); clearTimeout(c.w1); } if (natSpeaking() || natPending() || c && c.native) { cut = Date.now(); nat.cancel(); } };
  try { Object.defineProperty(ss, 'speaking', {configurable: true, get: () => !!cur || natSpeaking()}); Object.defineProperty(ss, 'pending', {configurable: true, get: () => Q.length > 0 || natPending()}); } catch (e) {}
  window.TTS = {dev, has: (t, l) => !(l === 'z' && dev()) && !!resolve(t, l), resolve, preload: (t, l) => { try { if (l === 'z' && dev()) return; const s = resolve(t, l); if (s) s.forEach(x => load(x.k, l)); } catch (e) {} }};
})();
