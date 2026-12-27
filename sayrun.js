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
  /* 同音字也算對：用課程裡的字查讀音 */
  let RD = null; const flat = s => { if (!RD) { RD = {}; (window.COURSE || []).forEach(l => l.lessons.forEach(x => (x.w || []).concat(x.s || []).forEach(w => (w.t || []).forEach(c => { if (c[0] && c[1] && !RD[c[0]]) RD[c[0]] = c[1].replace(/[ˊˇˋ˙]/g, ''); })))); } return [...s].map(c => RD[c] || c).join('.') + '.'; };
  const heard = (txt, z) => { const h = txt.replace(/[^\u3400-\u9fff]/g, ''); return h.includes(z) || ('.' + flat(h)).includes('.' + flat(z)); };
  function sayrun(K, stg) { const T = K.T, ad = document.body.classList.contains('adult'), t_ = (e, z) => ad ? e : z; let pk = null, tap = false, rec = null, on = false, dead = false, mute = 0;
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
    const o = mount(K, stg, 'cm-sr', '', `<p class="sr-h"></p><button class="sr-ok" hidden>✓ ${t_('Said it!', '說對了')}</button>`), hp = o.bot.querySelector('.sr-h'), okb = o.bot.querySelector('.sr-ok');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let q = [], n = 0, pos = 0, per = 5, st = 'menu', life = 3, hit = 0, miss = [], fx = 0, bad = 0, wait = 0, start = 0, jump = 0, cd = 0;
    const menu = () => { st = 'menu'; stopR(); okb.hidden = true; const e = document.createElement('div'); e.className = 'cm-end sr-m sr-0'; e.innerHTML = `<h2>${t_('Say it before it hits the ring!', '撞到圈圈以前，大聲念出來！')}</h2><div class="sr-gs">${PK.map((g, a) => `<div class="sr-g ${g[0]}"><b>${g[1]}</b><div>${g[2].map((p, b) => `<button data-p="${a}-${b}">${p[0]}<small>${p[1]}</small></button>`).join('')}</div><p>${g[0] === 'tw' ? 'No app can check Taiwanese yet, so a friend listens and taps ✓' : SR ? t_('Uses the microphone. You can also tap ✓ yourself', '會用麥克風聽，也可以自己按 ✓') : t_('Say it out loud, then tap ✓', '大聲念出來，再按 ✓')}</p></div>`).join('')}</div>`; o.root.appendChild(e); e.onclick = v => { const b = v.target.closest('[data-p]'); if (!b) return; const [x, y] = b.dataset.p.split('-').map(Number); e.remove(); go(PK[x][0], PK[x][2][y][2]); }; hp.textContent = ''; };
    const go = (lang, src) => { pk = {lang, src}; tap = lang === 'tw' || !SR; q = K.shuffle(src()); q.forEach(w => w.i && pic(K, w.i)); n = 0; pos = -1; per = ad ? 4.6 : 6; life = 3; hit = 0; miss = []; st = 'run'; cd = 0; jump = 0; wait = 0; start = 0; okb.hidden = false; hp.textContent = tap ? t_('Say it out loud, then tap ✓', '大聲念，再按 ✓') : t_('Listening…', '我在聽…'); if (!tap) startR(); sc(); S.tone(660, .15, .2); };
    const sc = () => T().score(`${'❤️'.repeat(life)} ${hit}`);
    const startR = () => { stopR(); try { rec = new SR(); rec.lang = 'zh-TW'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 3; const me = rec; me.onresult = e => { if (rec !== me || st !== 'run' || wait > 0 || performance.now() < mute) return; let s = ''; for (let i = e.resultIndex; i < e.results.length; i++) for (let k = 0; k < e.results[i].length; k++) s += ' ' + e.results[i][k].transcript; const last = e.results[e.results.length - 1][0].transcript; hp.textContent = `${t_('I heard: ', '我聽到：')}${last.slice(-12)}`; if (s.split(' ').some(p => heard(p, q[n % q.length].z))) good(); };
        me.onerror = e => { if (/not-allowed|service|audio-capture|language|network/.test(e.error || '')) { tap = true; stopR(); hp.textContent = t_('No microphone here. Say it, then tap ✓', '這裡不能用麥克風，念完自己按 ✓'); } }; me.onend = () => { if (rec === me && st === 'run' && o.cv.isConnected && document.querySelector('#gameOv.on')) setTimeout(() => { if (rec === me) try { me.start(); } catch (er) {} }, 150); }; me.start(); } catch (e) { tap = true; rec = null; } };
    const stopR = () => { const r = rec; rec = null; if (r) try { r.abort(); } catch (e) {} };
    const good = () => { if (st !== 'run' || wait > 0) return; hit++; fx = 1; T().sfx('star'); C.buzz(12); n++; jump = 1; per = Math.max(ad ? 1.7 : 2.6, per * .965); if (hit % 10 === 0) S.tone(1320, .4, .15); sc(); };
    const fail = () => { const w = q[n % q.length]; life--; bad = 1; if (!miss.includes(w)) miss.push(w); S.tone(160, .3, .3, 'sawtooth', 70); C.buzz(60); sc(); wait = 1.9; if (pk.lang === 'zh') { mute = performance.now() + 2100; T().say(w.z); } };
    const end = () => { st = 'end'; stopR(); okb.hidden = true; T().sfx('win'); hp.textContent = ''; const e = document.createElement('div'); e.className = 'cm-end sr-m'; e.innerHTML = `<h2>${t_(`${hit} words!`, `念對 ${hit} 個！`)}</h2><p>${t_('These got away:', '這幾個再練練：')}</p><div class="sr-l">${miss.map((w, i) => `<button data-i="${i}">${esc(w.z)}<small>${w.r}${w.m ? '<br>' + esc(w.m) : ''}</small></button>`).join('')}</div>${pk.lang === 'tw' ? '<p>Hear them at <a href="https://sutian.moe.edu.tw/" target="_blank" rel="noopener">教育部台語辭典</a></p>' : ''}<div class="sr-b"><button data-a>${t_('Again', '再玩一次')}</button><button data-m>${t_('Change', '回選單')}</button></div>`; o.root.appendChild(e); e.onclick = v => { const b = v.target.closest('button'); if (!b) return; if ('i' in b.dataset) { if (pk.lang === 'zh') T().say(miss[+b.dataset.i].z); } else { e.remove(); 'a' in b.dataset ? go(pk.lang, pk.src) : menu(); } }; };
    okb.onclick = good; menu();
    const chk = setInterval(() => { if (!o.cv.isConnected || !document.querySelector('#gameOv.on')) { clearInterval(chk); st = 'x'; stopR(); } }, 400);
    o.loop((dt, t) => { const x = o.x, w = o.W, h = o.H, hy = h * .3, cx = w * .5; if (st === 'run') { if (wait > 0) { wait -= dt; if (wait <= 0) { if (life <= 0) end(); else { n++; jump = 1; } } } else { if (jump) { const to = n - 1; pos = lerp(pos, to, Math.min(1, dt * 11)); if (to - pos < .03) { jump = 0; pos = Math.max(pos, to); } } else { pos += dt / per; if (pos >= n) { pos = n; fail(); } } } } fx = Math.max(0, fx - dt * 1.8); bad = Math.max(0, bad - dt * 1.2);
      let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1E2A5A'); g.addColorStop(.3, '#F08A6A'); g.addColorStop(.31, '#3A3F55'); g.addColorStop(1, '#23263A'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#FFD98A'; x.beginPath(); x.arc(cx, hy, Math.min(w, h) * .1, Math.PI, TAU); x.fill(); x.fillStyle = '#2A2F4C'; for (let i = 0; i < 16; i++) { const bw = w / 15, bh = h * (.05 + .07 * Math.abs(Math.sin(i * 7.3))); x.fillRect(i * bw - 4, hy - bh, bw - 3, bh); }
      /* 路面 */ const R = Math.min(w * .5, h * .62); x.fillStyle = '#4A5070'; x.beginPath(); x.moveTo(cx - R * .1, hy); x.lineTo(cx + R * .1, hy); x.lineTo(cx + R * 1.5, h); x.lineTo(cx - R * 1.5, h); x.fill(); const Z = z => 1 / (1 + z * 1.35), gy = z => lerp(hy, h * .93, Z(z)); x.fillStyle = '#F5D27A'; for (let k = 0; k < 9; k++) { const z0 = k * .8 - (pos * 1.6 + 8) % .8 + .8, a = Z(z0), b = Z(z0 + .3); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * R * 1.1 * a, gy(z0)); x.lineTo(cx + s * R * 1.18 * a, gy(z0)); x.lineTo(cx + s * R * 1.18 * b, gy(z0 + .3)); x.lineTo(cx + s * R * 1.1 * b, gy(z0 + .3)); x.fill(); } }
      const card = i => { const c = q[(i + q.length * 9) % q.length], z = (i - pos) * 2.1; if (z < -.35 || !c) return; const s = Z(Math.max(-.35, z)), CW = R * 1.28 * s, CH = R * .86 * s, by = gy(Math.max(-.3, z)), X = cx + (bad && i === n ? Math.sin(t * 60) * 9 * bad : 0), top = by - CH; x.globalAlpha = i < n ? clamp(1 + z * 3.4, 0, 1) : clamp(1.4 - z * .16, 0, 1); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(X, by, CW * .54, CH * .05, 0, 0, TAU); x.fill(); x.fillStyle = '#C9B38A'; rr(x, X - CW / 2 + 7 * s, top - 4 * s, CW, CH, 14 * s); x.fill(); x.fillStyle = i === n && bad ? '#FFE1DC' : '#FFFBF0'; rr(x, X - CW / 2, top, CW, CH, 14 * s); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; const im = c.i && pic(K, c.i), L = [...c.z].length; if (im && im.complete && im.naturalWidth) { const q2 = CH * .8; x.drawImage(im, X - q2 / 2, top + CH * .1, q2, q2); const f = Math.min(CH * .5, CW * .98 / L); x.font = `900 ${f}px "PingFang TC","Noto Sans TC",sans-serif`; x.lineWidth = f * .16; x.lineJoin = 'round'; x.strokeStyle = '#1B2038'; x.strokeText(c.z, X, top - f * .68); x.fillStyle = '#fff'; x.fillText(c.z, X, top - f * .68); } else { const f = Math.min(CH * .62, CW * .86 / L); x.font = `900 ${f}px "PingFang TC","Noto Sans TC",sans-serif`; x.fillStyle = '#22263A'; x.fillText(c.z, X, top + CH * .52); }
        /* 中文念不出來時才看拼音；台語一直有羅馬拼音 */ if (i === n && (pk.lang === 'tw' || !ad || wait > 0 || n - pos < .42)) { const f = Math.max(15, Math.min(30, w * .05, h * .075)), y = Math.min(h - f * 1.6, by - CH * .13); x.font = `800 ${f}px system-ui,"PingFang TC",sans-serif`; const tx = c.r, tw = Math.max(x.measureText(tx).width, 0) + 26; x.fillStyle = 'rgba(27,32,56,.92)'; rr(x, X - tw / 2, y - f * .8, tw, f * 1.6, f * .8); x.fill(); x.fillStyle = '#FFE08A'; x.fillText(tx, X, y + 1); } x.globalAlpha = 1; };
      if (q.length && st === 'run') { for (let i = n + 4; i >= n; i--) card(i); if (jump) card(n - 1);
        const c = q[n % q.length]; if (c.m) { const f = Math.max(13, Math.min(22, w * .036, h * .06)); x.font = `700 ${f}px system-ui,"PingFang TC",sans-serif`; x.textAlign = 'center'; const tw = x.measureText(c.m).width + 24; x.fillStyle = 'rgba(0,0,0,.45)'; rr(x, cx - tw / 2, h - f * 2, tw, f * 1.7, 8); x.fill(); x.fillStyle = '#fff'; x.fillText(c.m, cx, h - f * 1.12); }
        const s = clamp((n - pos) * per, 0, 99), f = Math.min(40, h * .085); x.fillStyle = s < 1.2 ? '#E8463F' : 'rgba(255,255,255,.88)'; const tx = w > h * 1.1 ? f * 1.7 + 12 : cx; rr(x, tx - f * 1.7, 10, f * 3.4, f * 1.45, f * .72); x.fill(); x.fillStyle = s < 1.2 ? '#fff' : '#22263A'; x.font = `900 ${f}px system-ui,sans-serif`; x.textAlign = 'center'; x.fillText(s.toFixed(2), tx, 10 + f * .77); }
      /* 圈圈 */ const ry = h * .8, rr1 = R * .2; x.lineWidth = R * .07; x.strokeStyle = fx ? '#6BE08A' : bad ? '#E8463F' : 'rgba(255,255,255,.92)'; x.globalAlpha = st === 'run' ? .92 : .25; x.beginPath(); x.ellipse(cx - R * .78, ry, rr1 * (1 + fx * .5), rr1 * .86 * (1 + fx * .5), 0, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(cx + R * .78, ry, rr1 * (1 + fx * .5), rr1 * .86 * (1 + fx * .5), 0, 0, TAU); x.stroke(); x.globalAlpha = 1; }); }
  window.GX3 = window.GX3 || {}; GX3.act = (GX3.act || []).concat([{k: 'sayrun', n: '開口挑戰', e: 'Say It!', t: '撞到圈圈以前念出來', i: '1f3a4', fn: sayrun, nc: 1}]);
})();
