/* 開口挑戰（v297）：字卡從路的那頭衝過來，撞到圈圈以前要念出來。中文會用瀏覽器的語音辨識聽（沒有就自己按）；台語沒有辨識，由旁邊的人判斷。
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
  const heard = (txt, z, easy) => { const h = han(txt), w = han(z); if (!w.length) { const f = s => s.toLowerCase().replace(/[^a-z0-9]/g, ''); return !!f(z) && f(txt).includes(f(z)); } for (let i = 0; i <= h.length - w.length; i++) if (w.every((c, k) => same(c, h[i + k]))) return true; /* 句子：照順序對到八成就算 */ if (w.length > 4) { let k = 0, j = 0; for (const c of w) { const p = h.findIndex((x, i) => i >= j && i < j + 4 && same(c, x)); if (p >= 0) { k++; j = p + 1; } } if (k >= Math.ceil(w.length * (easy ? .6 : .8))) return true; } if (easy && w.length > 1) { const k = w.filter(c => c !== '子'); if (k.filter(c => h.some(x => same(c, x))).length >= Math.max(1, Math.ceil(k.length / 2))) return true; } return false; };
  const PEN = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>';
  /* 長句子分行：盡量一樣長，遇到標點或空格先換行 */
  const wid = s => [...s].reduce((a, c) => a + (/[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]|[\ud800-\udfff]/.test(c) ? 1 : .58), 0), wrap = (z, max) => { const n = Math.min(3, Math.ceil(wid(z) / max - .01)); if (n < 2) return [z]; const out = [], a = [...z]; let left = n; while (left > 1 && a.length) { const t = wid(a.join('')) / left; let k = 0, w = 0; while (k < a.length && w + .5 < t) w += wid(a[k++]); for (const d of [0, 1, -1, 2, -2]) if (k + d > 0 && k + d < a.length && /[，。！？、,!? ]/.test(a[k + d - 1])) { k += d; break; } if (k < a.length && /[，。！？、,!?]/.test(a[k])) k++; out.push(a.splice(0, k).join('').trim()); left--; } if (a.length) out.push(a.join('').trim()); return out.filter(Boolean); };
  function sayrun(K, stg) { const T = K.T, ad = document.body.classList.contains('adult'), t_ = (e, z) => ad ? e : z; let pk = null, tap = false, rec = null, mode = 'tap', ev = 0, cev = 0, grace = 0, again = null, late = null, mic = null, vad = null, prep = 0, mute = 0, t0r = 0, snd = 0, deaf = 0;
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
    const o = mount(K, stg, 'cm-sr', '', `<p class="sr-h"></p><button class="sr-ok" hidden>✓ ${t_('Said it!', '說對了')}</button><div class="cm-tools sm sr-wy" hidden><button data-w="sr">${t_('Check words', '聽我念什麼')}</button><button data-w="vad">${t_('Hear my voice', '有聲音就過')}</button><button data-w="tap">${t_('Tap myself', '自己按')}</button></div><button class="sr-ch" hidden>${t_('Change words', '換題目')}</button>`), chb = o.bot.querySelector('.sr-ch'), ways = o.bot.querySelector('.sr-wy'), hp = o.bot.querySelector('.sr-h'), okb = o.bot.querySelector('.sr-ok');
    const SR = navigator.standalone ? null : window.SpeechRecognition || window.webkitSpeechRecognition, GUM = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); if (!window.ZYFLAT && !document.querySelector('[data-zyf]')) { const e = document.createElement('script'); e.src = 'zyflat.js?v=1'; e.dataset.zyf = 1; document.head.appendChild(e); } let q = [], n = 0, pos = 0, per = 5, st = 'menu', life = 3, hit = 0, miss = [], fx = 0, bad = 0, wait = 0, start = 0, jump = 0, cd = 0;
    const MY = window.SAYX, kd = ad ? 'py' : 'zy', mine = (lang, l) => { const f = () => MY.words(l, kd); if (lang === 'zh') MY.ready().then(() => { if (o.cv.isConnected) go(lang, f); }); else go(lang, f); }, ask = (lang, l) => { if (window.__cpStu) { T().tip(t_('Your teacher makes the lists', '請老師出題喔')); return; } MY.edit({lang, k: kd, en: ad, list: l, done: (r, play) => { if (!o.cv.isConnected) return; o.root.querySelectorAll('.sr-m').forEach(q => q.remove()); r && play ? mine(lang, r) : menu(); }}); };
    const menu = () => { chb.hidden = ways.hidden = true; st = 'menu'; stopR(); stopV(); okb.hidden = true; const e = document.createElement('div'); e.className = 'cm-end sr-m sr-0'; e.innerHTML = `<h2>${t_('Say it before it hits the ring!', '撞到圈圈以前，大聲念出來！')}</h2><div class="sr-gs">${PK.map((g, a) => `<div class="sr-g ${g[0]}"><b>${g[1]}</b><div>${g[2].map((p, b) => `<button data-p="${a}-${b}">${p[0]}<small>${p[1]}</small></button>`).join('')}</div>${MY ? `<div class="sr-my">${MY.lists(g[0]).slice(0, 12).map(l => `<span><button data-l="${esc(l.id)}">${esc(l.n)}<small>${l.w.length} ${t_('words', '個')}</small></button><button class="sr-e" data-ed="${esc(l.id)}" aria-label="${t_('Edit', '修改')}">${PEN}</button></span>`).join('')}<button class="sr-new" data-nw="${g[0]}">${PEN} ${t_('Make my own', '自己出題')}</button></div>` : ''}<p>${g[0] === 'tw' ? 'No app can check Taiwanese yet, so a friend listens and taps ✓' : SR ? t_('Uses the microphone. You can also tap ✓ yourself', '會用麥克風聽，也可以自己按 ✓') : GUM ? t_('Here the mic only hears that you spoke, not which word. Open in Safari for real checking', '從主畫面打開時，只聽得出有沒有開口，聽不出對錯。用 Safari 開才會聽字') : t_('Say it out loud, then tap ✓', '大聲念出來，再按 ✓')}</p></div>`).join('')}</div>`; o.root.appendChild(e); e.onclick = v => { const k = v.target.closest('[data-l],[data-ed],[data-nw]'); if (k) { const d = k.dataset; if (d.nw) return ask(d.nw, null); const l = ['zh', 'tw'].flatMap(a => MY.lists(a)).find(a => a.id === (d.l || d.ed)); if (!l) return; if (d.ed) return ask(l.lang, l); e.remove(); return mine(l.lang, l); } const b = v.target.closest('[data-p]'); if (!b) return; const [x, y] = b.dataset.p.split('-').map(Number); e.remove(); go(PK[x][0], PK[x][2][y][2]); }; hp.textContent = ''; };
    const go = (lang, src) => { pk = {lang, src}; q = K.shuffle(src()); q.forEach(w => w.i && pic(K, w.i)); n = 0; pos = -1; per = ad ? 5.2 : 8; life = 3; hit = 0; miss = []; jump = 0; wait = 0; grace = 0; ev = cev = 0; again = late = null; okb.hidden = chb.hidden = false; sc(); st = 'prep'; prep = 0; const w = want(); ways.hidden = lang === 'tw'; if (lang === 'tw' || w === 'tap' || cls() && !REM()) { begin('tap'); if (cls()) hp.textContent = t_('Student says it — teacher taps ✓', '學生念出來，老師按 ✓'); } else if (w === 'sr' && SR && !cls()) { mode = 'sr'; hp.textContent = t_('Turning on the microphone…', '正在打開麥克風…'); startR(); } else toVad(); mark(); };
    const want = () => { let v = ''; try { v = localStorage.getItem(cls() ? 'zyxt_srwayc' : 'zyxt_srway') || ''; } catch (e) {} return v || cls() && 'tap' || (SR ? 'sr' : 'vad'); }, mark = () => { ways.querySelector('[data-w=sr]').hidden = !SR || cls(); ways.querySelector('[data-w=vad]').hidden = cls() ? !REM() : !GUM; ways.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === mode)); ways.hidden = !pk || pk.lang === 'tw' || ways.querySelectorAll('[data-w]:not([hidden])').length < 2; };
    const begin = m => { mode = m; mark(); t0r = performance.now(); snd = 0; deaf = 0; st = 'run'; prep = 0; hp.textContent = m === 'sr' ? t_('Listening…', '我在聽，開始念！') : m === 'vad' ? t_('Say it out loud!', '大聲念出來！') : t_('Say it out loud, then tap ✓', '大聲念，再按 ✓'); S.tone(660, .15, .2); };
    /* 沒有辨識可用：改聽有沒有開口（分不出念對念錯） */
    /* 平板（iPad）的重點（v325）：麥克風打開後取樣率會變，一定要「拿到麥克風以後」才開新的聲音通道，不然只會收到一片安靜。
       上課時聽的是學生那邊傳過來的聲音。門檻放低、開自動增益，小朋友小聲講也聽得到。連續三秒完全沒有訊號就重開一次，再不行才改成自己按。 */
    const REM = () => { const v = document.querySelector('#remoteV'), m = v && v.srcObject; return m && m.getAudioTracks && m.getAudioTracks().some(t => t.readyState === 'live') ? m : null; };
    const toVad = re => { stopR(); stopV(); st = 'prep'; prep = -30; mode = 'vad'; const rm = cls() && REM(); if (!GUM && !rm) return begin('tap'); hp.textContent = t_('Turning on the microphone…', '正在打開麥克風…'); const id = vad = {re: re || 0}; (rm ? Promise.resolve(rm) : navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}})).then(m => { if (vad !== id || !o.cv.isConnected) return rm || m.getTracks().forEach(t => t.stop()); if (!rm) mic = m; id.ac = new (window.AudioContext || window.webkitAudioContext)(); const a = id.ac, an = a.createAnalyser(); a.resume && a.resume().catch(() => {}); try { C.A(); } catch (e) {} an.fftSize = 1024; id.src = a.createMediaStreamSource(new MediaStream(m.getAudioTracks())); id.src.connect(an); id.an = an; id.b = new Uint8Array(1024); id.f = an.getFloatTimeDomainData ? new Float32Array(1024) : null; id.fl = .004; id.on = 0; id.off = 0; id.lv = 0; id.z = 0; begin('vad'); }).catch(e => { if (vad !== id) return; begin('tap'); hp.textContent = /NotAllowed|Permission/.test(e && e.name || '') ? t_('Microphone is blocked. Allow it in Settings, or tap ✓', '麥克風被關掉了。請在設定裡打開，或自己按 ✓') : t_('No microphone. Say it, then tap ✓', '找不到麥克風。大聲念，再按 ✓'); }); };
    const cls = () => !!stg.closest('#cpHost'), stopV = () => { if (vad && vad.src) try { vad.src.disconnect(); } catch (e) {} if (vad && vad.ac) try { vad.ac.close(); } catch (e) {} vad = null; if (mic) mic.getTracks().forEach(t => t.stop()); mic = null; };
    const listen = dt => { const v = vad; if (!v || !v.an) return; if (v.ac.state !== 'running') v.ac.resume().catch(() => {}); let e = 0, r; if (v.f) { v.an.getFloatTimeDomainData(v.f); for (const x of v.f) e += x * x; r = Math.sqrt(e / v.f.length); } else { v.an.getByteTimeDomainData(v.b); for (const x of v.b) e += (x - 128) * (x - 128); r = Math.sqrt(e / v.b.length) / 128; }
      if (r < 1e-5 && !v.ok) { v.z += dt; if (v.z > 3) { v.z = 0; if (cls()) { v.dead = 1; hp.textContent = t_('No sound from the student yet. Tap ✓ when they say it', '還沒聽到學生的聲音，念對了老師按 ✓'); } else if (v.re < 1) return toVad(v.re + 1); else { v.dead = 1; hp.textContent = t_('No sound yet. Say it louder, or tap ✓', '還沒聽到聲音。大聲一點，或自己按 ✓'); } } } else if (r >= 1e-5) { v.z = 0; v.dead = 0; v.ok = 1; }
      v.lv = lerp(v.lv, Math.min(1, r * 12), .3); if (performance.now() < mute || wait > 0) { v.on = v.off = 0; return; } const up = r > Math.max(.011, v.fl * 2.4); if (!up) v.fl = lerp(v.fl, r, Math.min(1, dt * 1.5)); else if (v.on > 2.5) v.fl = lerp(v.fl, r, Math.min(1, dt)); if (up) { v.on += dt; v.off = 0; } else if (v.on) { v.off += dt; const need = Math.min(.34, .07 * [...q[n % q.length].z].length); if (v.off > .2) { if (v.on > need) { good(); hp.textContent = t_('Heard you!', '聽到你開口了！'); } v.on = 0; } } };
    const IOS = /iP(ad|hone|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
    /* 有聲音卻一直沒有字：三秒後重開，再三秒就改成聽聲音 */ const watch = () => { if (mode !== 'sr' || st !== 'run' || wait > 0 || cev) return; const t = performance.now(), a = snd ? t - snd : 0; if (a > 3000 || !ev && t - t0r > 6500) { if (deaf++ || !ev && !snd) { toVad(); T().tip(t_('Switching: now I listen for your voice', '換個方法：有聲音就過關')); } else { snd = 0; hp.textContent = t_('I heard a sound. Say it again!', '有聽到聲音，再念一次！'); startR(); } } };
    const PT = () => per * Math.max(1, 1 + ([...q[n % q.length].z].length - 4) * .14), sc = () => T().score(`${'❤️'.repeat(life)} ${hit}`);
    const startR = () => { stopR(); try { rec = new SR(); rec.lang = 'zh-TW'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 3; const me = rec; me.onstart = me.onaudiostart = () => { if (rec === me && st === 'prep') begin('sr'); }; me.onsoundstart = me.onspeechstart = () => { if (rec === me && !snd) snd = performance.now(); }; me.onresult = e => { if (rec !== me || st !== 'run') return; ev++; cev++; snd = 0; deaf = 0; let a = []; for (let i = e.resultIndex; i < e.results.length; i++) for (let k = 0; k < e.results[i].length; k++) a.push(e.results[i][k].transcript); const last = e.results[e.results.length - 1][0].transcript; hp.textContent = `${t_('I heard: ', '我聽到：')}${last.slice(-12)}`; const w = q[n % q.length]; if (a.some(p => heard(p, w.z, !ad))) { if (wait > 0) { life++; miss = miss.filter(x => x !== w); wait = 0; bad = 0; } good(); } };
        me.onerror = e => { if (/not-allowed|service|audio-capture|language|network/.test(e.error || '')) { if (rec === me) toVad(); } }; me.onend = () => { if (rec === me && (st === 'run' || st === 'prep') && o.cv.isConnected && document.querySelector('#gameOv.on')) setTimeout(() => { if (rec === me) try { me.start(); } catch (er) {} }, 150); }; me.start(); } catch (e) { rec = null; toVad(); } };
    const stopR = () => { const r = rec; rec = null; if (r) try { r.abort(); } catch (e) {} };
    const good = () => { if (st !== 'run' || wait > 0) return; hit++; fx = 1; T().sfx('star'); C.buzz(12); n++; jump = 1; cev = 0; grace = 0; again = null; snd = 0; deaf = 0; mute = performance.now() + 700; if (mode === 'sr' && IOS) { const k = n; setTimeout(() => { if (mode === 'sr' && st === 'run' && n === k && !cev) startR(); }, 350); } per = Math.max(ad ? 2 : 3.6, per * .97); if (hit % 10 === 0) S.tone(1320, .4, .15); sc(); };
    const fail = () => { const w = q[n % q.length]; life--; bad = 1; if (!miss.includes(w)) miss.push(w); S.tone(160, .3, .3, 'sawtooth', 70); C.buzz(60); sc(); wait = 1.9; if (pk.lang === 'zh' && mode === 'tap') T().say(w.z); };
    /* 什麼都沒聽到時，不扣心，再給一次；辨識一直沒反應就換方法 */
    const crash = () => { const w = q[n % q.length]; grace = 0; if (mode === 'sr' && !cev && again !== w) { again = w; pos = n - 1; if (!ev) { toVad(); T().tip(t_('Speech recognition is not answering — switching', '語音辨識沒反應，換一種方法')); } else { hp.textContent = t_('I heard nothing. Try again!', '沒聽到聲音，再念一次！'); startR(); } return; } if (mode === 'vad' && again !== w) { again = w; pos = n - 1; hp.textContent = t_('Louder! Try again', '沒聽到，大聲一點，再一次！'); return; } fail(); };
    const end = () => { chb.hidden = ways.hidden = true; st = 'end'; stopR(); stopV(); okb.hidden = true; T().sfx('win'); hp.textContent = ''; const e = document.createElement('div'); e.className = 'cm-end sr-m'; e.innerHTML = `<h2>${t_(`${hit} words!`, `念對 ${hit} 個！`)}</h2><p>${t_('These got away:', '這幾個再練練：')}</p><div class="sr-l">${miss.map((w, i) => `<button data-i="${i}">${esc(w.z)}<small>${esc(w.r)}${w.m ? '<br>' + esc(w.m) : ''}</small></button>`).join('')}</div>${pk.lang === 'tw' ? '<p>Hear them at <a href="https://sutian.moe.edu.tw/" target="_blank" rel="noopener">教育部台語辭典</a></p>' : ''}<div class="sr-b"><button data-a>${t_('Again', '再玩一次')}</button><button data-m>${t_('Change', '回選單')}</button></div>`; o.root.appendChild(e); e.onclick = v => { const b = v.target.closest('button'); if (!b) return; if ('i' in b.dataset) { if (pk.lang === 'zh') T().say(miss[+b.dataset.i].z); } else { e.remove(); 'a' in b.dataset ? go(pk.lang, pk.src) : menu(); } }; };
    okb.onclick = good; chb.onclick = () => { o.root.querySelectorAll('.sr-m').forEach(q => q.remove()); menu(); }; menu();
    /* 三種方法隨時可以換：聽字、聽聲音、自己按 */ ways.onclick = e => { const b = e.target.closest('[data-w]'); if (!b || !pk) return; T().sfx('pop'); try { localStorage.setItem(cls() ? 'zyxt_srwayc' : 'zyxt_srway', b.dataset.w); } catch (er) {} o.root.querySelectorAll('.sr-m').forEach(q => q.remove()); stopR(); stopV(); again = null; pos = Math.min(pos, n - 1); grace = 0; st = 'prep'; prep = 0; const w = b.dataset.w; if (w === 'tap' || cls() && !REM()) begin('tap'); else if (w === 'sr' && SR && !cls()) { mode = 'sr'; hp.textContent = t_('Turning on the microphone…', '正在打開麥克風…'); startR(); } else toVad(); mark(); };
    const chk = setInterval(() => { if (!o.cv.isConnected || !document.querySelector('#gameOv.on')) { clearInterval(chk); st = 'x'; stopR(); stopV(); } }, 400);
    o.loop((dt, t) => { const x = o.x, w = o.W, h = o.H, hy = h * (w > h * 1.1 ? .3 : .42), cx = w * .5; if (st === 'prep') { prep += dt; if (mode === 'sr' && prep > 9) toVad(); } if (mode === 'vad') listen(dt); else watch(); if (st === 'run') { if (wait > 0) { wait -= dt; if (wait <= 0) { if (life <= 0) end(); else { n++; jump = 1; cev = 0; grace = 0; again = null; } } } else { if (jump) { const to = n - 1; pos = lerp(pos, to, Math.min(1, dt * 11)); if (to - pos < .03) { jump = 0; pos = Math.max(pos, to); } } else { pos += dt / PT(); if (pos >= n) { pos = n; grace += dt; const talking = mode === 'vad' && vad && (vad.on > 0 && grace < 2 || vad.dead); if (mode === 'tap' || (grace > (mode === 'sr' ? 1.3 : .5) && !talking)) crash(); } } } } fx = Math.max(0, fx - dt * 1.8); bad = Math.max(0, bad - dt * 1.2);
      let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1E2A5A'); g.addColorStop(.3, '#F08A6A'); g.addColorStop(.31, '#3A3F55'); g.addColorStop(1, '#23263A'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#FFD98A'; x.beginPath(); x.arc(cx, hy, Math.min(w, h) * .1, Math.PI, TAU); x.fill(); x.fillStyle = '#2A2F4C'; for (let i = 0; i < 16; i++) { const bw = w / 15, bh = h * (.05 + .07 * Math.abs(Math.sin(i * 7.3))); x.fillRect(i * bw - 4, hy - bh, bw - 3, bh); }
      /* 路面 */ const R = Math.min(w * .5, h * .62); x.fillStyle = '#4A5070'; x.beginPath(); x.moveTo(cx - R * .1, hy); x.lineTo(cx + R * .1, hy); x.lineTo(cx + R * 1.5, h); x.lineTo(cx - R * 1.5, h); x.fill(); const Z = z => 1 / (1 + z * 1.35), gy = z => lerp(hy, h * .93, Z(z)); x.fillStyle = '#F5D27A'; for (let k = 0; k < 9; k++) { const z0 = k * .8 - (pos * 1.6 + 8) % .8 + .8, a = Z(z0), b = Z(z0 + .3); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * R * 1.1 * a, gy(z0)); x.lineTo(cx + s * R * 1.18 * a, gy(z0)); x.lineTo(cx + s * R * 1.18 * b, gy(z0 + .3)); x.lineTo(cx + s * R * 1.1 * b, gy(z0 + .3)); x.fill(); } }
      const card = i => { const c = q[(i + q.length * 9) % q.length], z = (i - pos) * 2.1; if (z < -.35 || !c) return; const s = Z(Math.max(-.35, z)), CW = R * 1.28 * s, CH = R * .86 * s, by = gy(Math.max(-.3, z)), X = cx + (bad && i === n ? Math.sin(t * 60) * 9 * bad : 0), top = by - CH; x.globalAlpha = i < n ? clamp(1 + z * 3.4, 0, 1) : clamp(1.4 - z * .16, 0, 1); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(X, by, CW * .54, CH * .05, 0, 0, TAU); x.fill(); x.fillStyle = '#C9B38A'; rr(x, X - CW / 2 + 7 * s, top - 4 * s, CW, CH, 14 * s); x.fill(); x.fillStyle = i === n && bad ? '#FFE1DC' : '#FFFBF0'; rr(x, X - CW / 2, top, CW, CH, 14 * s); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; const im = c.i && pic(K, c.i), L = [...c.z].length; if (im && im.complete && im.naturalWidth) { const q2 = CH * .84; x.drawImage(im, X - q2 / 2, top + CH * .08, q2, q2); } else { const l = wrap(c.z, 6), f = Math.min(CH * .78 / l.length / 1.2, CH * .62, CW * .86 / Math.max(...l.map(wid))); x.font = `900 ${f}px "PingFang TC","Noto Sans TC",sans-serif`; x.fillStyle = '#22263A'; l.forEach((s, i) => x.fillText(s, X, top + CH * .52 + (i - (l.length - 1) / 2) * f * 1.2)); } x.globalAlpha = 1; };
      if (mode === 'vad' && vad && vad.an) { const bw = Math.min(w * .3, 180); x.fillStyle = 'rgba(0,0,0,.35)'; rr(x, w - bw - 12, 20, bw, 14, 7); x.fill(); x.fillStyle = vad.on ? '#6BE08A' : '#FFE08A'; rr(x, w - bw - 10, 22, Math.max(10, (bw - 4) * vad.lv), 10, 5); x.fill(); x.font = '800 13px system-ui'; x.textAlign = 'right'; x.textBaseline = 'top'; x.fillStyle = '#fff'; x.fillText(vad.on ? t_('I hear you', '聽到聲音了') : t_('Microphone is on', '麥克風開著'), w - 12, 38); } if (q.length && st === 'run') { for (let i = n + 4; i >= n; i--) card(i); if (jump) card(n - 1);
        /* 字和注音固定放上面，不會擋到圖片 */ const c = q[n % q.length], wd = w > h * 1.1, l = wrap(c.z, wd ? 6 : 9), L = Math.max(...l.map(wid)), s = clamp((n - pos) * PT(), 0, 99), f = Math.min(34, h * .075), bf = Math.min(h * (wd ? .15 : .115), w * (wd ? .3 : .86) / L, 84) * (l.length > 1 ? .86 : 1), px = wd ? w * .19 : cx, sh = pk.lang === 'tw' || !ad || wait > 0 || n - pos < .42, pf = Math.max(15, Math.min(30, bf * .46)); x.textAlign = 'center'; x.textBaseline = 'middle';
        const tx = wd ? px : f * 1.7 + 12; x.fillStyle = s < 1.2 ? '#E8463F' : 'rgba(255,255,255,.88)'; rr(x, tx - f * 1.7, 10, f * 3.4, f * 1.45, f * .72); x.fill(); x.fillStyle = s < 1.2 ? '#fff' : '#22263A'; x.font = `900 ${f}px system-ui,sans-serif`; x.fillText(s.toFixed(2), tx, 10 + f * .77);
        const y0 = wd ? h * .34 : 14 + f * 1.45 + bf * .62; x.font = `900 ${bf}px "PingFang TC","Noto Sans TC",sans-serif`; x.lineWidth = bf * .16; x.lineJoin = 'round'; x.strokeStyle = '#1B2038'; l.forEach((q2, i) => x.strokeText(q2, px, y0 + i * bf * 1.16)); x.fillStyle = '#fff'; l.forEach((q2, i) => x.fillText(q2, px, y0 + i * bf * 1.16)); if (sh && c.r) { const mw = wd ? w * .36 : w * .92; let p2 = pf; x.font = `800 ${p2}px system-ui,"PingFang TC",sans-serif`; let rl = [c.r]; const full = x.measureText(c.r).width + 24; if (full > mw) { const a = c.r.split(' '), k = Math.min(3, Math.ceil(full / mw)), m = Math.ceil(a.length / k); rl = []; for (let i = 0; i < a.length; i += m) rl.push(a.slice(i, i + m).join(' ')); p2 = Math.max(11, Math.min(pf, pf * mw / (Math.max(...rl.map(v => x.measureText(v).width)) + 24))); x.font = `800 ${p2}px system-ui,"PingFang TC",sans-serif`; } const tw = Math.max(...rl.map(v => x.measureText(v).width)) + 24, y1 = y0 + (l.length - 1) * bf * 1.16 + bf * .62 + p2 * .75; x.fillStyle = 'rgba(27,32,56,.92)'; rr(x, px - tw / 2, y1 - p2 * .75, tw, p2 * (.3 + 1.2 * rl.length), p2 * .75); x.fill(); x.fillStyle = '#FFE08A'; rl.forEach((v, i) => x.fillText(v, px, y1 + 1 + i * p2 * 1.2)); }
        if (c.m) { const mf = Math.max(13, Math.min(22, w * .036, h * .06)); x.font = `700 ${mf}px system-ui,"PingFang TC",sans-serif`; const tw = x.measureText(c.m).width + 24; x.fillStyle = 'rgba(0,0,0,.5)'; rr(x, cx - tw / 2, h - mf * 2, tw, mf * 1.7, 8); x.fill(); x.fillStyle = '#fff'; x.fillText(c.m, cx, h - mf * 1.12); } }
      /* 圈圈 */ const ry = h * .8, rr1 = R * .2; x.lineWidth = R * .07; x.strokeStyle = fx ? '#6BE08A' : bad ? '#E8463F' : 'rgba(255,255,255,.92)'; x.globalAlpha = st === 'run' ? .92 : .25; x.beginPath(); x.ellipse(cx - R * .78, ry, rr1 * (1 + fx * .5), rr1 * .86 * (1 + fx * .5), 0, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(cx + R * .78, ry, rr1 * (1 + fx * .5), rr1 * .86 * (1 + fx * .5), 0, 0, TAU); x.stroke(); x.globalAlpha = 1; }); }
  window.GX3 = window.GX3 || {}; GX3.act = (GX3.act || []).concat([{k: 'sayrun', n: '開口挑戰', e: 'Say It!', t: '撞到圈圈以前念出來', i: '1f3a4', fn: sayrun, nc: 1}]);
})();
