/* 開口挑戰（v326）：字卡從路的那頭衝過來，撞到圈圈以前要念出來。中文先問麥克風、試講一句，再用 asr/ 裡的模型在這台裝置上聽念得對不對（不用網路、不靠 Siri）；不能用就自己按；台語沒有辨識，由旁邊的人判斷。
   台語用字和羅馬拼音：教育部臺灣台語常用詞辭典（創用 CC 姓名標示-禁止改作 3.0 臺灣）。 */
(function () {
  const C = window.CALM, {mount, S, rr, pic, clamp, lerp} = C, TAU = Math.PI * 2, esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const W = s => s.trim().split('\n').map(l => { const [z, r, m, i] = l.trim().split('|'); return {z, r, m, i}; });
  const FOOD = W(`珍珠奶茶|zhēn zhū nǎi chá|bubble tea|1f9cb
    小籠包|xiǎo lóng bāo|soup dumplings|1f95f
    牛肉麵|niú ròu miàn|beef noodle soup|1f35c
    滷肉飯|lǔ ròu fàn|braised pork rice|1f35a
    水餃|shuǐ jiǎo|boiled dumplings|1f95f
    臭豆腐|chòu dòu fǔ|stinky tofu|
    蛋餅|dàn bǐng|egg crepe|
    飯糰|fàn tuán|rice ball|1f359
    豆漿|dòu jiāng|soy milk|1f95b
    油條|yóu tiáo|fried dough stick|
    火鍋|huǒ guō|hot pot|1f372
    鳳梨酥|fèng lí sū|pineapple cake|1f34d
    芒果冰|máng guǒ bīng|mango shaved ice|1f367
    雞排|jī pái|fried chicken cutlet|1f357
    蔥油餅|cōng yóu bǐng|scallion pancake|
    鍋貼|guō tiē|potstickers|1f95f
    西瓜汁|xī guā zhī|watermelon juice|1f349
    便當|biàn dāng|lunch box|1f371`);
  const TW1 = W(`蚵仔煎|ô-á-tsian|蚵仔煎 · oyster omelette|
    滷肉飯|lóo-bah-pn̄g|滷肉飯 · braised pork rice|1f35a
    擔仔麵|tànn-á-mī|擔仔麵 · Tainan noodles|1f35c
    肉圓|bah-uân|肉圓 · meat ball in chewy skin|
    肉粽|bah-tsàng|肉粽 · sticky rice dumpling|
    貢丸|kòng-uân|貢丸 · pork balls|
    臭豆腐|tshàu-tāu-hū|臭豆腐 · stinky tofu|
    鹹酥雞|kiâm-soo-ke|鹹酥雞 · popcorn chicken|1f357
    雞卵糕|ke-nn̄g-ko|雞蛋糕 · egg cake|
    豆花|tāu-hue|豆花 · tofu pudding|
    割包|kuah-pau|刈包 · pork belly bun|
    麵線|mī-suànn|麵線 · thin noodles|1f35c
    冬瓜茶|tang-kue-tê|冬瓜茶 · winter melon tea|
    王梨|ông-lâi|鳳梨 · pineapple|1f34d
    弓蕉|king-tsio|香蕉 · banana|1f34c
    檨仔|suāinn-á|芒果 · mango|1f96d
    菝仔|pua̍t-á|芭樂 · guava|
    西瓜|si-kue|西瓜 · watermelon|1f349`);
  const TW2 = W(`多謝|to-siā|謝謝 · thank you|1f64f
    歹勢|pháinn-sè|不好意思 · excuse me / sorry|1f605
    食飽|tsia̍h-pá|吃飽 · to have eaten|1f60b
    古錐|kóo-tsui|可愛 · cute|1f970
    緣投|iân-tâu|帥 · handsome|1f60e
    媠|suí|漂亮 · beautiful|1f338
    愛睏|ài-khùn|想睡 · sleepy|1f634
    好額|hó-gia̍h|有錢 · rich|1f4b0
    佗位|tó-uī|哪裡 · where|1f4cd
    阿公|a-kong|爺爺 · grandpa|1f474
    阿媽|a-má|奶奶 · grandma|1f475
    囡仔|gín-á|小孩 · child|1f9d2
    目睭|ba̍k-tsiu|眼睛 · eyes|1f440
    頭毛|thâu-mn̂g|頭髮 · hair|
    鳥鼠|niáu-tshí|老鼠 · mouse|1f42d
    水雞|tsuí-ke|青蛙 · frog|1f438
    蠓仔|báng-á|蚊子 · mosquito|1f99f
    月娘|gue̍h-niû|月亮 · moon|1f31b
    日頭|ji̍t-thâu|太陽 · sun|1f31e
    飛行機|hue-lîng-ki|飛機 · airplane|2708-fe0f
    鐵馬|thih-bé|腳踏車 · bicycle|1f6b2
    便所|piān-sóo|廁所 · toilet|1f6bd
    𨑨迌|tshit-thô|玩 · to play, hang out|1f3a1
    恭喜|kiong-hí|恭喜 · congratulations|1f389`);
  /* 同音字、平翹舌、ㄣㄥ分不清都算對；小孩的詞對一半以上就算 */
  let RD = null; const nm = z => z.replace(/[ˊˇˋ˙]/g, '').replace('ㄓ', 'ㄗ').replace('ㄔ', 'ㄘ').replace('ㄕ', 'ㄙ').replace('ㄥ', 'ㄣ'), rd = c => { if (!RD) { RD = {}; const add = (h, z) => { (RD[h] = RD[h] || new Set()).add(nm(z) || 'x'); }; (window.ZYFLAT || '').split(' ').forEach(g => { const m = g.match(/^([ㄅ-ㄩ]+)(.*)$/); m && [...m[2]].forEach(h => add(h, m[1])); }); (window.COURSE || []).forEach(l => l.lessons.forEach(x => (x.w || []).concat(x.s || []).forEach(w => (w.t || []).forEach(q => q[0] && q[1] && add(q[0], q[1]))))); } return RD[c] || new Set([c]); };
  const same = (a, b) => a === b || [...rd(a)].some(z => rd(b).has(z));
  const han = z => [...z].filter(c => /[\u3400-\u9fff]/.test(c));
  const PEN = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>';
  /* 長句子分行：盡量一樣長，遇到標點或空格先換行 */
  const wid = s => [...s].reduce((a, c) => a + (/[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]|[\ud800-\udfff]/.test(c) ? 1 : .58), 0), wrap = (z, max) => { const n = Math.min(3, Math.ceil(wid(z) / max - .01)); if (n < 2) return [z]; const out = [], a = [...z]; let left = n; while (left > 1 && a.length) { const t = wid(a.join('')) / left; let k = 0, w = 0; while (k < a.length && w + .5 < t) w += wid(a[k++]); for (const d of [0, 1, -1, 2, -2]) if (k + d > 0 && k + d < a.length && /[，。！？、,!? ]/.test(a[k + d - 1])) { k += d; break; } if (k < a.length && /[，。！？、,!?]/.test(a[k])) k++; out.push(a.splice(0, k).join('').trim()); left--; } if (a.length) out.push(a.join('').trim()); return out.filter(Boolean); };
  function sayrun(K, stg) { const T = K.T, ad = document.body.classList.contains('adult'), t_ = (e, z) => ad ? e : z; let pk = null, mode = 'tap', grace = 0, again = null, mstr = null, mid = 0, mute = 0, talk = 0, tries = 0, said = '', self = false;
    const lesson = () => { const D = Games.adData(), a = D.units.find(u => u.k === 'all'); return a.words.filter(w => w.zh.length <= 4).map(w => ({z: w.zh, r: w.py, m: w.en, i: ''})); };
    const kids = () => C.FR.map(f => ({z: f[0], r: f[1], m: '', i: f[2]})).concat(W(`貓|ㄇㄠ||1f431
      狗|ㄍㄡˇ||1f436
      兔子|ㄊㄨˋ ㄗ˙||1f430
      獅子|ㄕ ㄗ˙||1f981
      大象|ㄉㄚˋ ㄒㄧㄤˋ||1f418
      飛機|ㄈㄟ ㄐㄧ||2708-fe0f
      火車|ㄏㄨㄛˇ ㄔㄜ||1f682
      太陽|ㄊㄞˋ ㄧㄤˊ||1f31e
      月亮|ㄩㄝˋ ㄌㄧㄤˋ||1f319
      蛋糕|ㄉㄢˋ ㄍㄠ||1f382
      恐龍|ㄎㄨㄥˇ ㄌㄨㄥˊ||1f995
      雨傘|ㄩˇ ㄙㄢˇ||2602-fe0f`));
    const PK = ad ? [['zh', '中文 Mandarin', [['Your lessons', '課程單字', lesson], ['Taiwan food', '台灣美食', () => FOOD]]], ['tw', '台語 Taiwanese', [['Night market', '夜市美食', () => TW1], ['Everyday words', '生活常用', () => TW2]]]] : [['zh', '中文', [['開始', '看圖說中文', kids]]]];
    const o = mount(K, stg, 'cm-sr', '', `<p class="sr-h"></p><button class="sr-ok" hidden>✓ ${t_('Said it!', '說對了')}</button><div class="cm-tools sm sr-wy" hidden><button data-w="asr">${t_('Listen to me', '聽我念')}</button><button data-w="tap">${t_('Tap myself', '自己按')}</button></div><button class="sr-ch" hidden>${t_('Change words', '換題目')}</button>`), chb = o.bot.querySelector('.sr-ch'), ways = o.bot.querySelector('.sr-wy'), hp = o.bot.querySelector('.sr-h'), okb = o.bot.querySelector('.sr-ok');
    const GUM = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); if (!window.ZYFLAT && !document.querySelector('[data-zyf]')) { const e = document.createElement('script'); e.src = 'zyflat.js?v=1'; e.dataset.zyf = 1; document.head.appendChild(e); } let q = [], n = 0, pos = 0, per = 5, st = 'menu', life = 3, hit = 0, miss = [], fx = 0, bad = 0, wait = 0, start = 0, jump = 0, cd = 0;
    const MY = window.SAYX, kd = ad ? 'py' : 'zy', mine = (lang, l) => { const f = () => MY.words(l, kd); if (lang === 'zh') MY.ready().then(() => { if (o.cv.isConnected) go(lang, f); }); else go(lang, f); }, ask = (lang, l) => { if (window.__cpStu) { T().tip(t_('Your teacher makes the lists', '請老師出題喔')); return; } MY.edit({lang, k: kd, en: ad, list: l, done: (r, play) => { if (!o.cv.isConnected) return; o.root.querySelectorAll('.sr-m').forEach(q => q.remove()); r && play ? mine(lang, r) : menu(); }}); };
    const menu = () => { chb.hidden = ways.hidden = true; st = 'menu'; stopM(); okb.hidden = true; const e = document.createElement('div'); e.className = 'cm-end sr-m sr-0'; e.innerHTML = `<h2>${t_('Say it before it hits the ring!', '撞到圈圈以前，大聲念出來！')}</h2><div class="sr-gs">${PK.map((g, a) => `<div class="sr-g ${g[0]}"><b>${g[1]}</b><div>${g[2].map((p, b) => `<button data-p="${a}-${b}">${p[0]}<small>${p[1]}</small></button>`).join('')}</div>${MY ? `<div class="sr-my">${MY.lists(g[0]).slice(0, 12).map(l => `<span><button data-l="${esc(l.id)}">${esc(l.n)}<small>${l.w.length} ${t_('words', '個')}</small></button><button class="sr-e" data-ed="${esc(l.id)}" aria-label="${t_('Edit', '修改')}">${PEN}</button></span>`).join('')}<button class="sr-new" data-nw="${g[0]}">${PEN} ${t_('Make my own', '自己出題')}</button></div>` : ''}<p>${g[0] === 'tw' ? 'No app can check Taiwanese yet, so a friend listens and taps ✓' : GUM && window.ASR && ASR.ok() ? t_('The mic checks what you say, right on this device', '會用麥克風聽你念得對不對，聲音不會傳出去') : t_('Say it out loud, then tap ✓', '大聲念出來，再按 ✓')}</p></div>`).join('')}</div>`; o.root.appendChild(e); e.onclick = v => { const k = v.target.closest('[data-l],[data-ed],[data-nw]'); if (k) { const d = k.dataset; if (d.nw) return ask(d.nw, null); const l = ['zh', 'tw'].flatMap(a => MY.lists(a)).find(a => a.id === (d.l || d.ed)); if (!l) return; if (d.ed) return ask(l.lang, l); e.remove(); return mine(l.lang, l); } const b = v.target.closest('[data-p]'); if (!b) return; const [x, y] = b.dataset.p.split('-').map(Number); e.remove(); go(PK[x][0], PK[x][2][y][2]); }; hp.textContent = ''; };
    const go = (lang, src) => { pk = {lang, src}; q = K.shuffle(src()); q.forEach(w => w.i && pic(K, w.i)); n = 0; pos = -1; per = ad ? 5.2 : 8; life = 3; hit = 0; miss = []; jump = 0; wait = 0; grace = 0; again = null; okb.hidden = chb.hidden = false; sc(); st = 'prep'; const w = want(); if (lang === 'tw' || w === 'tap' || cls() && !REM()) { begin('tap'); if (cls()) hp.textContent = t_('Student says it — teacher taps ✓', '學生念出來，老師按 ✓'); } else mic(); };
    const LSG = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, LSS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, want = () => LSG(cls() ? 'zyxt_srwayc' : 'zyxt_srway') === 'tap' || cls() && !LSG('zyxt_srwayc') || !window.ASR || !ASR.ok() || !cls() && !GUM ? 'tap' : 'asr', mark = () => { ways.hidden = !pk || pk.lang === 'tw' || !window.ASR || !ASR.ok() || (cls() ? !REM() : !GUM); ways.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === mode)); };
    const begin = m => { mode = m; mark(); st = 'run'; if (m === 'tap') stopM(); hp.textContent = m === 'asr' ? t_('Say it out loud!', '大聲念出來！') : t_('Say it out loud, then tap ✓', '大聲念，再按 ✓'); S.tone(660, .15, .2); mute = ASR_ ? performance.now() + 350 : 0; if (m === 'asr') { ASR.mute = mute; aim(); } };
    /* ---------- 麥克風：先問可不可以用，再試講一句，聽到了才開始 ---------- */
    const ASR_ = window.ASR, cls = () => !!stg.closest('#cpHost'), REM = () => { const v = document.querySelector('#remoteV'), m = v && v.srcObject; return m && m.getAudioTracks && m.getAudioTracks().some(t => t.readyState === 'live') ? m : null; };
    /* keep：同一局再玩一次時麥克風先不關，iPhone 才不會每次都再問一次可不可以用 */ const stopM = keep => { mid++; ASR_ && ASR_.stop(); if (ASR_) ASR_.on = null; if (keep && mstr && mstr.getAudioTracks().some(t => t.readyState === 'live')) return; if (mstr) { mstr.getTracks().forEach(t => t.stop()); mstr = null; setTimeout(() => { if (mstr) return; window.zyAudioIdle && zyAudioIdle(); window.zyAudioRenew && zyAudioRenew(); }, 250); } };
    /* 麥克風斷掉（切到別的 App、電話進來）就自動重開 */ let lost = 0; const watch = () => { if (mode !== 'asr' || st !== 'run' || !ASR_) { lost = 0; return; } const dead = mstr && !mstr.getAudioTracks().some(t => t.readyState === 'live'); if (dead || (ASR_.alive() && performance.now() - ASR_.alive() > 3500)) { if (!document.hidden && !lost) { lost = 1; mic(); } } else lost = 0; };
    const TH = ad ? -4.2 : -5, zhu = z => SAYX.zy(z).map(x => x[1]).filter(Boolean), show = h => h.map(x => x.z + ['˙', '', 'ˊ', 'ˇ', 'ˋ'][x.t]).join(' ');
    /* 換字的時候把題目交給辨識；沒有注音的字（英文、數字）就自己按 */ const aim = () => { said = ''; if (mode !== 'asr' || !q.length) return; const w = q[n % q.length], z = han(w.z).length === [...w.z].filter(c => /[A-Za-z0-9]/.test(c)).length + han(w.z).length ? zhu(w.z) : []; const all = z.length && !/[A-Za-z0-9]/.test(w.z); self = !ASR_.reset(false, all ? z : null); if (self) hp.textContent = t_('Tap ✓ after you say this one', '這一題念完自己按 ✓'); };
    const hear = (h, sil, ch, k) => { if (st !== 'run' || mode !== 'asr' || wait > 0 || performance.now() < mute) return; if (h.length) { talk = sil < .7 ? performance.now() : talk; } if (k != null && k >= TH) { hp.textContent = t_('Correct!', '念對了！'); return good(); } if (h.length && sil >= .6 && show(h) !== said) { said = show(h); tries++; hp.textContent = `${t_('I heard: ', '我聽到：')}${said.split(' ').slice(-6).join(' ')}　${t_('Try again!', '再念一次！')}`; const w = q[n % q.length]; ASR_.reset(false, zhu(w.z)); said = ''; } };
    const mic = () => { stopM(true); const id = ++mid, rm = cls() && REM(); st = 'mic'; mode = 'asr'; mark(); ways.hidden = okb.hidden = true; hp.textContent = ''; o.root.querySelectorAll('.sr-m').forEach(q => q.remove()); const e = document.createElement('div'); e.className = 'cm-end sr-m sr-mic'; o.root.appendChild(e); let step = '', ok = 0, loaded = ASR_.ready, zyOk = 0, got = '', raf = 0;
      const MIC = '<svg viewBox="0 0 64 64" width="84" height="84"><rect x="22" y="6" width="20" height="34" rx="10" fill="#3D6FE0"/><rect x="25" y="10" width="5" height="18" rx="2.500" fill="#fff" opacity=".5"/><path d="M13 30a19 19 0 0 0 38 0M32 49v9M22 58h20" fill="none" stroke="#2A4FA8" stroke-width="5" stroke-linecap="round"/></svg>', end1 = () => { cancelAnimationFrame(raf); e.remove(); }, tapB = `<button class="g" data-t>${t_('No mic, tap myself', '不用麥克風，自己按')}</button>`;
      const draw = s => { step = s; e.innerHTML = s === 'ask' ? `${MIC}<h2>${t_('Turn on the microphone', '先打開麥克風')}</h2><p>${t_('Your device will ask. Tap Allow.', '等一下會問「可以使用麥克風嗎」，請按「允許」')}</p><div class="sr-b"><button data-o>${t_('Turn on', '打開麥克風')}</button>${tapB}</div>` : s === 'no' ? `${MIC}<h2>${t_('The microphone is off', '麥克風沒有打開')}</h2><p>${got || t_('Settings → Apps → Safari → Microphone → Allow. Then try again.', '到「設定」裡的 Safari，把「麥克風」改成「允許」，再回來試一次')}</p><div class="sr-b"><button data-o>${t_('Try again', '再試一次')}</button>${tapB}</div>` : `<h2>${loaded && zyOk ? t_('Say: 你好', '說說看：「你好」') : t_('Getting ready…', '準備中…')}</h2><div class="sr-lv"><i></i></div><p class="sr-s"></p><div class="sr-b"><button data-go${ok ? '' : ' disabled'}>${t_('Start', '開始')}</button>${tapB}</div>`; if (s === 'try') say2(); };
      const say2 = () => { const p = e.querySelector('.sr-s'); if (!p) return; p.className = 'sr-s' + (ok ? ' y' : ''); p.textContent = ok ? t_('I can hear you! Ready to go', '聽得到！可以開始了') : !loaded ? t_(`Loading the listener ${Math.round(ASR_.pct() * 100)}% (15 MB, first time only)`, `正在準備聽力 ${Math.round(ASR_.pct() * 100)}%（第一次要下載 15 MB，之後不用）`) : got ? `${t_('I heard: ', '我聽到：')}${got}　${t_('Say it again', '再說一次')}` : performance.now() - t1 > 5000 && !ASR_.alive() ? t_('No sound at all. Is another app using the mic?', '完全沒有聲音，是不是別的 App 正在用麥克風？') : t_('Speak in your normal voice', '用平常的聲音說就好'); };
      let t1 = performance.now(); const live = () => { if (mid !== id || !e.isConnected) return; raf = requestAnimationFrame(live); const b = e.querySelector('.sr-lv i'); if (b) b.style.width = Math.min(100, 4 + ASR_.level() * 420) + '%'; if (step === 'try' && !ok && (live.k = (live.k || 0) + 1) % 30 === 0) say2(); };
      const test = () => { if (!loaded || !zyOk || !e.isConnected || mid !== id) return; if (LSG('zyxt_mic_ok') === '1' || rm) { end1(); okb.hidden = false; return begin('asr'); } t1 = performance.now(); draw('try'); ASR_.on = (h, sil, ch, k) => { if (mid !== id || ok) return; if (k != null && k >= -6 || h.some(x => x.z === 'ㄏㄠ' || x.z === 'ㄋㄧ')) { ok = 1; LSS('zyxt_mic_ok', '1'); T().sfx('star'); e.querySelector('[data-go]').disabled = false; say2(); } else if (h.length && sil > .5) { got = show(h).split(' ').slice(-5).join(' '); say2(); ASR_.reset(false, ['ㄋㄧˇ', 'ㄏㄠˇ']); e.querySelector('[data-go]').disabled = false; } }; ASR_.reset(true, ['ㄋㄧˇ', 'ㄏㄠˇ']); };
      const open = () => { ASR_.wake(); draw('try'); t1 = performance.now(); live(); ASR_.load(() => say2()).then(() => { loaded = 1; test(); }).catch(er => { if (mid !== id) return; console.warn('asr', er); end1(); okb.hidden = false; LSS('zyxt_srway', ''); begin('tap'); hp.textContent = t_('Listening is not available here. Say it, then tap ✓', '這台裝置沒辦法聽，念完自己按 ✓'); }); Promise.resolve(window.SAYX && SAYX.ready()).then(() => { zyOk = 1; test(); }).catch(() => {});
        /* 不開系統的「消回音、降噪」：iPhone 一開，遊戲的聲音會被壓得很小聲、悶悶的，小孩的聲音也會被切掉。大小聲自己調（asr.js 的 agc） */ (rm ? Promise.resolve(rm) : mstr && mstr.getAudioTracks().some(t => t.readyState === 'live') ? Promise.resolve(mstr) : navigator.mediaDevices.getUserMedia({audio: {echoCancellation: false, noiseSuppression: false, autoGainControl: false}})).then(m => { if (mid !== id || !o.cv.isConnected) return rm || m.getTracks().forEach(t => t.stop()); if (!rm && mstr !== m) { mstr = m; window.zyAudioRenew && zyAudioRenew(); } const f = ASR_.on; ASR_.listen(new MediaStream(m.getAudioTracks())); ASR_.on = f; if (step === 'try' && loaded && zyOk) ASR_.reset(true, ['ㄋㄧˇ', 'ㄏㄠˇ']); }).catch(er => { if (mid !== id) return; LSS('zyxt_mic_ok', ''); got = /NotFound/.test(er && er.name || '') ? t_('No microphone found on this device', '這台裝置找不到麥克風') : ''; draw('no'); }); };
      e.onclick = v => { const b = v.target.closest('button'); if (!b || b.disabled) return; T().sfx('pop'); if ('t' in b.dataset) { end1(); LSS('zyxt_srway', 'tap'); okb.hidden = false; return begin('tap'); } if ('go' in b.dataset) { end1(); okb.hidden = false; return begin('asr'); } got = ''; open(); };
      if (LSG('zyxt_mic_ok') === '1' || rm) open(); else draw('ask'); };
    const PT = () => per * Math.max(1, 1 + ([...q[n % q.length].z].length - 4) * .14), sc = () => T().score(`${'❤️'.repeat(life)} ${hit}`);
    const good = () => { if (st !== 'run' || wait > 0) return; hit++; fx = 1; T().sfx('star'); C.buzz(12); n++; jump = 1; grace = 0; again = null; tries = 0; mute = performance.now() + 420; if (mode === 'asr') { ASR_.mute = mute; aim(); } per = Math.max(ad ? 2 : 3.6, per * .97); if (hit % 10 === 0) S.tone(1320, .4, .15); sc(); };
    const fail = () => { const w = q[n % q.length]; life--; bad = 1; if (!miss.includes(w)) miss.push(w); S.tone(160, .3, .3, 'sawtooth', 70); C.buzz(60); sc(); wait = 1.9; if (pk.lang === 'zh') { T().say(w.z); if (mode === 'asr') { hp.textContent = `${t_('It is: ', '是：')}${w.z}`; ASR_.mute = mute = performance.now() + 2000; } } };
    /* 什麼都沒聽到時，不扣心，再給一次 */
    const crash = () => { const w = q[n % q.length]; grace = 0; if (mode === 'asr' && !self && !tries && again !== w) { again = w; pos = n - 1; hp.textContent = t_('Louder! Try again', '沒聽到，大聲一點，再一次！'); return; } fail(); };
    const end = () => { chb.hidden = ways.hidden = true; st = 'end'; stopM(true); okb.hidden = true; T().sfx('win'); hp.textContent = ''; const e = document.createElement('div'); e.className = 'cm-end sr-m'; e.innerHTML = `<h2>${t_(`${hit} words!`, `念對 ${hit} 個！`)}</h2><p>${t_('These got away:', '這幾個再練練：')}</p><div class="sr-l">${miss.map((w, i) => `<button data-i="${i}">${esc(w.z)}<small>${esc(w.r)}${w.m ? '<br>' + esc(w.m) : ''}</small></button>`).join('')}</div>${pk.lang === 'tw' ? '<p>Hear them at <a href="https://sutian.moe.edu.tw/" target="_blank" rel="noopener">教育部台語辭典</a></p>' : ''}<div class="sr-b"><button data-a>${t_('Again', '再玩一次')}</button><button data-m>${t_('Change', '回選單')}</button></div>`; o.root.appendChild(e); e.onclick = v => { const b = v.target.closest('button'); if (!b) return; if ('i' in b.dataset) { if (pk.lang === 'zh') T().say(miss[+b.dataset.i].z); } else { e.remove(); 'a' in b.dataset ? go(pk.lang, pk.src) : menu(); } }; };
    okb.onclick = good; chb.onclick = () => { o.root.querySelectorAll('.sr-m').forEach(q => q.remove()); menu(); }; menu();
    ways.onclick = e => { const b = e.target.closest('[data-w]'); if (!b || !pk) return; T().sfx('pop'); LSS(cls() ? 'zyxt_srwayc' : 'zyxt_srway', b.dataset.w); again = null; tries = 0; pos = Math.min(pos, n - 1); grace = 0; if (b.dataset.w === 'tap') begin('tap'); else mic(); };
    const chk = setInterval(() => { if (!o.cv.isConnected || !document.querySelector('#gameOv.on')) { clearInterval(chk); st = 'x'; stopM(); } else watch(); }, 400);
    o.loop((dt, t) => { const x = o.x, w = o.W, h = o.H, hy = h * (w > h * 1.1 ? .3 : .42), cx = w * .5; if (mode === 'asr' && ASR_ && st === 'run' && ASR_.on !== hear) ASR_.on = hear; if (st === 'run') { if (wait > 0) { wait -= dt; if (wait <= 0) { if (life <= 0) end(); else { n++; jump = 1; grace = 0; again = null; tries = 0; aim(); } } } else { if (jump) { const to = n - 1; pos = lerp(pos, to, Math.min(1, dt * 11)); if (to - pos < .03) { jump = 0; pos = Math.max(pos, to); } } else { pos += dt / PT(); if (pos >= n) { pos = n; grace += dt; const talking = mode === 'asr' && grace < 2.6 && performance.now() - talk < 900; if (mode === 'tap' || grace > 1.1 && !talking) crash(); } } } } fx = Math.max(0, fx - dt * 1.8); bad = Math.max(0, bad - dt * 1.2);
      let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1E2A5A'); g.addColorStop(.3, '#F08A6A'); g.addColorStop(.31, '#3A3F55'); g.addColorStop(1, '#23263A'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#FFD98A'; x.beginPath(); x.arc(cx, hy, Math.min(w, h) * .1, Math.PI, TAU); x.fill(); x.fillStyle = '#2A2F4C'; for (let i = 0; i < 16; i++) { const bw = w / 15, bh = h * (.05 + .07 * Math.abs(Math.sin(i * 7.3))); x.fillRect(i * bw - 4, hy - bh, bw - 3, bh); }
      /* 路面 */ const R = Math.min(w * .5, h * .62); x.fillStyle = '#4A5070'; x.beginPath(); x.moveTo(cx - R * .1, hy); x.lineTo(cx + R * .1, hy); x.lineTo(cx + R * 1.5, h); x.lineTo(cx - R * 1.5, h); x.fill(); const Z = z => 1 / (1 + z * 1.35), gy = z => lerp(hy, h * .93, Z(z)); x.fillStyle = '#F5D27A'; for (let k = 0; k < 9; k++) { const z0 = k * .8 - (pos * 1.6 + 8) % .8 + .8, a = Z(z0), b = Z(z0 + .3); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * R * 1.1 * a, gy(z0)); x.lineTo(cx + s * R * 1.18 * a, gy(z0)); x.lineTo(cx + s * R * 1.18 * b, gy(z0 + .3)); x.lineTo(cx + s * R * 1.1 * b, gy(z0 + .3)); x.fill(); } }
      const card = i => { const c = q[(i + q.length * 9) % q.length], z = (i - pos) * 2.1; if (z < -.35 || !c) return; const s = Z(Math.max(-.35, z)), CW = R * 1.28 * s, CH = R * .86 * s, by = gy(Math.max(-.3, z)), X = cx + (bad && i === n ? Math.sin(t * 60) * 9 * bad : 0), top = by - CH; x.globalAlpha = i < n ? clamp(1 + z * 3.4, 0, 1) : clamp(1.4 - z * .16, 0, 1); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(X, by, CW * .54, CH * .05, 0, 0, TAU); x.fill(); x.fillStyle = '#C9B38A'; rr(x, X - CW / 2 + 7 * s, top - 4 * s, CW, CH, 14 * s); x.fill(); x.fillStyle = i === n && bad ? '#FFE1DC' : '#FFFBF0'; rr(x, X - CW / 2, top, CW, CH, 14 * s); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; const im = c.i && pic(K, c.i), L = [...c.z].length; if (im && im.complete && im.naturalWidth) { const q2 = CH * .84; x.drawImage(im, X - q2 / 2, top + CH * .08, q2, q2); } else { const l = wrap(c.z, 6), f = Math.min(CH * .78 / l.length / 1.2, CH * .62, CW * .86 / Math.max(...l.map(wid))); x.font = `900 ${f}px "PingFang TC","Noto Sans TC",sans-serif`; x.fillStyle = '#22263A'; l.forEach((s, i) => x.fillText(s, X, top + CH * .52 + (i - (l.length - 1) / 2) * f * 1.2)); } x.globalAlpha = 1; };
      if (mode === 'asr' && st === 'run') { const lv = Math.min(1, ASR_.level() * 4.5), hv = performance.now() - talk < 700; const bw = Math.min(w * .3, 180); x.fillStyle = 'rgba(0,0,0,.35)'; rr(x, w - bw - 12, 20, bw, 14, 7); x.fill(); x.fillStyle = hv ? '#6BE08A' : '#FFE08A'; rr(x, w - bw - 10, 22, Math.max(10, (bw - 4) * lv), 10, 5); x.fill(); x.font = '800 13px system-ui'; x.textAlign = 'right'; x.textBaseline = 'top'; x.fillStyle = '#fff'; x.fillText(hv ? t_('I hear you', '聽到聲音了') : t_('Microphone is on', '麥克風開著'), w - 12, 38); } if (q.length && st === 'run') { for (let i = n + 4; i >= n; i--) card(i); if (jump) card(n - 1);
        /* 字和注音固定放上面，不會擋到圖片 */ const c = q[n % q.length], wd = w > h * 1.1, l = wrap(c.z, wd ? 6 : 9), L = Math.max(...l.map(wid)), s = clamp((n - pos) * PT(), 0, 99), f = Math.min(34, h * .075), bf = Math.min(h * (wd ? .15 : .115), w * (wd ? .3 : .86) / L, 84) * (l.length > 1 ? .86 : 1), px = wd ? w * .19 : cx, sh = pk.lang === 'tw' || !ad || wait > 0 || n - pos < .42, pf = Math.max(15, Math.min(30, bf * .46)); x.textAlign = 'center'; x.textBaseline = 'middle';
        const tx = wd ? px : f * 1.7 + 12; x.fillStyle = s < 1.2 ? '#E8463F' : 'rgba(255,255,255,.88)'; rr(x, tx - f * 1.7, 10, f * 3.4, f * 1.45, f * .72); x.fill(); x.fillStyle = s < 1.2 ? '#fff' : '#22263A'; x.font = `900 ${f}px system-ui,sans-serif`; x.fillText(s.toFixed(2), tx, 10 + f * .77);
        const y0 = wd ? h * .34 : 14 + f * 1.45 + bf * .62; x.font = `900 ${bf}px "PingFang TC","Noto Sans TC",sans-serif`; x.lineWidth = bf * .16; x.lineJoin = 'round'; x.strokeStyle = '#1B2038'; l.forEach((q2, i) => x.strokeText(q2, px, y0 + i * bf * 1.16)); x.fillStyle = '#fff'; l.forEach((q2, i) => x.fillText(q2, px, y0 + i * bf * 1.16)); if (sh && c.r) { const mw = wd ? w * .36 : w * .92; let p2 = pf; x.font = `800 ${p2}px system-ui,"PingFang TC",sans-serif`; let rl = [c.r]; const full = x.measureText(c.r).width + 24; if (full > mw) { const a = c.r.split(' '), k = Math.min(3, Math.ceil(full / mw)), m = Math.ceil(a.length / k); rl = []; for (let i = 0; i < a.length; i += m) rl.push(a.slice(i, i + m).join(' ')); p2 = Math.max(11, Math.min(pf, pf * mw / (Math.max(...rl.map(v => x.measureText(v).width)) + 24))); x.font = `800 ${p2}px system-ui,"PingFang TC",sans-serif`; } const tw = Math.max(...rl.map(v => x.measureText(v).width)) + 24, y1 = y0 + (l.length - 1) * bf * 1.16 + bf * .62 + p2 * .75; x.fillStyle = 'rgba(27,32,56,.92)'; rr(x, px - tw / 2, y1 - p2 * .75, tw, p2 * (.3 + 1.2 * rl.length), p2 * .75); x.fill(); x.fillStyle = '#FFE08A'; rl.forEach((v, i) => x.fillText(v, px, y1 + 1 + i * p2 * 1.2)); }
        if (c.m) { const mf = Math.max(13, Math.min(22, w * .036, h * .06)); x.font = `700 ${mf}px system-ui,"PingFang TC",sans-serif`; const tw = x.measureText(c.m).width + 24; x.fillStyle = 'rgba(0,0,0,.5)'; rr(x, cx - tw / 2, h - mf * 2, tw, mf * 1.7, 8); x.fill(); x.fillStyle = '#fff'; x.fillText(c.m, cx, h - mf * 1.12); } }
      /* 圈圈 */ const ry = h * .8, rr1 = R * .2; x.lineWidth = R * .07; x.strokeStyle = fx ? '#6BE08A' : bad ? '#E8463F' : 'rgba(255,255,255,.92)'; x.globalAlpha = st === 'run' ? .92 : .25; x.beginPath(); x.ellipse(cx - R * .78, ry, rr1 * (1 + fx * .5), rr1 * .86 * (1 + fx * .5), 0, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(cx + R * .78, ry, rr1 * (1 + fx * .5), rr1 * .86 * (1 + fx * .5), 0, 0, TAU); x.stroke(); x.globalAlpha = 1; }); }
  window.GX3 = window.GX3 || {}; GX3.act = (GX3.act || []).concat([{k: 'sayrun', n: '開口挑戰', e: 'Say It!', t: '撞到圈圈以前念出來', i: '1f3a4', fn: sayrun, nc: 1}]);
})();
