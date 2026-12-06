/* 嘴型小動畫：每個注音符號示範「嘴唇、牙齒、舌頭」怎麼動
   Mouth.html(sym) → 面板 HTML；Mouth.play(sym, el) → 播放；點 [data-mouth] 會自動播放 */
(function () {
  // 嘴型參數：o 張嘴(0–1)、w 嘴角往兩邊(0–1)、r 嘟圓(0–1)、t 舌頭位置、b 咬下唇、tb 上下牙都露
  const V = {
    rest: {o: .04, w: .45, r: 0},
    A: {o: .95, w: .55, r: 0}, O: {o: .55, w: .2, r: .85}, E: {o: .45, w: .45, r: 0}, EH: {o: .42, w: .8, r: 0},
    I: {o: .24, w: 1, r: 0, tb: 1}, U: {o: .1, w: 0, r: 1}, Y: {o: .12, w: .05, r: .9, t: 'front'},
    CL: {o: 0, w: .45, r: 0, p: 1}, BITE: {o: .14, w: .5, r: 0, b: 1},
    TIP: {o: .5, w: .5, r: 0, t: 'tip'}, BACK: {o: .5, w: .45, r: 0, t: 'back'}, CURL: {o: .48, w: .35, r: .15, t: 'curl'},
    TEETH: {o: .17, w: .65, r: 0, tb: 1, t: 'low'}, JQX: {o: .2, w: .95, r: 0, tb: 1, t: 'front'},
  };
  // 每個符號：動作步驟 [嘴型, 毫秒, 特效]；特效 puff 噴氣、nose 鼻音、air 吹氣、buzz 喉嚨震動
  const C = (init, vow, fx, hold) => [['rest', 180], [init, hold || 480, fx && fx.pre], [vow, 1300, fx && fx.post]];
  const M = {
    ㄅ: C('CL', 'O'), ㄆ: C('CL', 'O', {post: 'puff'}), ㄇ: C('CL', 'O', {pre: 'nose'}, 700), ㄈ: C('BITE', 'O', {pre: 'air'}, 650),
    ㄉ: C('TIP', 'E'), ㄊ: C('TIP', 'E', {post: 'puff'}), ㄋ: C('TIP', 'E', {pre: 'nose'}, 700), ㄌ: C('TIP', 'E', {pre: 'buzz'}, 600),
    ㄍ: C('BACK', 'E'), ㄎ: C('BACK', 'E', {post: 'puff'}), ㄏ: C('BACK', 'E', {pre: 'air'}, 650),
    ㄐ: C('JQX', 'I'), ㄑ: C('JQX', 'I', {post: 'puff'}), ㄒ: C('JQX', 'I', {pre: 'air'}, 650),
    ㄓ: [['rest', 180], ['CURL', 1700]], ㄔ: [['rest', 180], ['CURL', 400], ['CURL', 1400, 'puff']], ㄕ: [['rest', 180], ['CURL', 1700, 'air']], ㄖ: [['rest', 180], ['CURL', 1700, 'buzz']],
    ㄗ: [['rest', 180], ['TEETH', 1700]], ㄘ: [['rest', 180], ['TEETH', 400], ['TEETH', 1400, 'puff']], ㄙ: [['rest', 180], ['TEETH', 1700, 'air']],
    ㄧ: [['rest', 180], ['I', 1800]], ㄨ: [['rest', 180], ['U', 1800]], ㄩ: [['rest', 180], ['Y', 1800]],
    ㄚ: [['rest', 180], ['A', 1800]], ㄛ: [['rest', 180], ['O', 1800]], ㄜ: [['rest', 180], ['E', 1800]], ㄝ: [['rest', 180], ['EH', 1800]],
    ㄞ: [['rest', 180], ['A', 800], ['I', 900]], ㄟ: [['rest', 180], ['EH', 800], ['I', 900]], ㄠ: [['rest', 180], ['A', 800], ['U', 900]], ㄡ: [['rest', 180], ['O', 800], ['U', 900]],
    ㄢ: [['rest', 180], ['A', 800], ['TIP', 900, 'nose']], ㄣ: [['rest', 180], ['E', 700], ['TIP', 1000, 'nose']],
    ㄤ: [['rest', 180], ['A', 800], ['BACK', 900, 'nose']], ㄥ: [['rest', 180], ['E', 700], ['BACK', 1000, 'nose']], ㄦ: [['rest', 180], ['E', 600], ['CURL', 1100]],
  };
  const TIP = {
    ㄅ: ['嘴唇閉緊，輕輕彈開：ㄅ～', 'Lips together, then pop open gently: “bo”'],
    ㄆ: ['嘴唇閉緊，用力噴一口氣：ㄆ～（手放嘴前有風）', 'Lips together, pop with a puff of air: “po” (feel the wind!)'],
    ㄇ: ['嘴唇閉起來，鼻子先「嗯～」再張開：ㄇ～', 'Lips closed, hum through the nose, then open: “mo”'],
    ㄈ: ['上牙齒輕輕咬下嘴唇，吹氣：ㄈ～', 'Top teeth on bottom lip, blow: “fo”'],
    ㄉ: ['舌尖頂在上牙後面，彈開：ㄉ～', 'Tongue tip behind top teeth, then release: “de”'],
    ㄊ: ['舌尖頂上牙後面，噴氣：ㄊ～', 'Tongue tip up, release with a puff: “te”'],
    ㄋ: ['舌尖頂上牙後面，聲音從鼻子出來：ㄋ～', 'Tongue tip up, sound through the nose: “ne”'],
    ㄌ: ['舌尖頂上牙後面，聲音從舌頭兩邊出來：ㄌ～', 'Tongue tip up, sound flows around the sides: “le”'],
    ㄍ: ['舌頭後面頂上去，彈開：ㄍ～', 'Back of tongue up, then release: “ge”'],
    ㄎ: ['舌頭後面頂上去，噴氣：ㄎ～', 'Back of tongue up, release with a puff: “ke”'],
    ㄏ: ['舌頭後面靠近，從喉嚨吹氣：ㄏ～', 'Back of tongue close, breathe out from the throat: “he”'],
    ㄐ: ['嘴角往兩邊笑開，舌面貼上去：ㄐ～', 'Smile wide, tongue flat up: “ji”'],
    ㄑ: ['嘴角笑開，噴一口氣：ㄑ～', 'Smile wide, release with a puff: “qi”'],
    ㄒ: ['嘴角笑開，輕輕吹氣：ㄒ～', 'Smile wide, blow softly: “xi”'],
    ㄓ: ['舌尖翹起來，碰一下上面：ㄓ～', 'Curl the tongue tip up: “zhi”'],
    ㄔ: ['舌尖翹起來，噴氣：ㄔ～', 'Curl the tongue tip up, puff: “chi”'],
    ㄕ: ['舌尖翹起來，吹氣：ㄕ～', 'Curl the tongue tip up, blow: “shi”'],
    ㄖ: ['舌尖翹起來，喉嚨震動：ㄖ～', 'Curl the tongue tip up, hum: “ri”'],
    ㄗ: ['舌尖抵下牙，牙齒靠近：ㄗ～', 'Tongue behind bottom teeth, teeth close: “zi”'],
    ㄘ: ['牙齒靠近，噴一口氣：ㄘ～', 'Teeth close, puff of air: “ci”'],
    ㄙ: ['牙齒靠近，像蛇一樣「嘶～」', 'Teeth close, hiss like a snake: “si”'],
    ㄧ: ['嘴角往兩邊拉，笑笑的：ㄧ～', 'Stretch your smile: “yi”'],
    ㄨ: ['嘴巴嘟圓圓，像吹蠟燭：ㄨ～', 'Round your lips like blowing a candle: “wu”'],
    ㄩ: ['嘟嘴，舌頭像唸ㄧ一樣：ㄩ～', 'Round lips, tongue like “yi”: “yu”'],
    ㄚ: ['嘴巴張得大大的：ㄚ～', 'Open wide: “a”'], ㄛ: ['嘴巴圓圓的：ㄛ～', 'Round mouth: “o”'],
    ㄜ: ['嘴巴半開，不要嘟：ㄜ～', 'Half open, relaxed: “e”'], ㄝ: ['嘴巴扁扁半開：ㄝ～', 'Half open and flat: “ê”'],
    ㄞ: ['從ㄚ滑到ㄧ：ㄞ～', 'Slide from “a” to “i”: “ai”'], ㄟ: ['從ㄝ滑到ㄧ：ㄟ～', 'Slide to “i”: “ei”'],
    ㄠ: ['從ㄚ滑到ㄨ：ㄠ～', 'Slide from “a” to “u”: “ao”'], ㄡ: ['從ㄛ滑到ㄨ：ㄡ～', 'Slide from “o” to “u”: “ou”'],
    ㄢ: ['張大ㄚ，最後舌尖頂上去：ㄢ～', '“a”, then tongue tip up: “an”'], ㄣ: ['唸ㄜ，最後舌尖頂上去：ㄣ～', '“e”, then tongue tip up: “en”'],
    ㄤ: ['張大ㄚ，最後聲音往鼻子走：ㄤ～', '“a”, then hum at the back: “ang”'], ㄥ: ['唸ㄜ，最後聲音往鼻子走：ㄥ～', '“e”, then hum at the back: “eng”'],
    ㄦ: ['唸ㄜ，舌尖往後捲：ㄦ～', '“e”, then curl the tongue back: “er”'],
  };
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const mix = (a, b, k) => ({o: lerp(a.o, b.o || 0, k), w: lerp(a.w, b.w || 0, k), r: lerp(a.r || 0, b.r || 0, k), b: lerp(a.b || 0, b.b || 0, k), tb: lerp(a.tb || 0, b.tb || 0, k), p: lerp(a.p || 0, b.p || 0, k), t: k < .5 ? a.t : b.t});

  let NN = 0;
  function face() { const N = ++NN;
    return `<svg class="mo-svg" viewBox="0 0 200 200" aria-hidden="true">
      <defs><clipPath id="moClip${N}"><path class="mo-clip"/></clipPath></defs>
      <circle cx="100" cy="100" r="92" fill="#FFE2C6"/><ellipse cx="40" cy="108" rx="16" ry="10" fill="#FFB8A8" opacity=".6"/><ellipse cx="160" cy="108" rx="16" ry="10" fill="#FFB8A8" opacity=".6"/>
      <ellipse cx="70" cy="62" rx="8" ry="10" fill="#2B2B33"/><ellipse cx="130" cy="62" rx="8" ry="10" fill="#2B2B33"/><circle cx="73" cy="58" r="3" fill="#fff"/><circle cx="133" cy="58" r="3" fill="#fff"/>
      <path d="M92 90 Q100 98 108 90" fill="none" stroke="#E2A07E" stroke-width="4" stroke-linecap="round"/>
      <g class="mo-fx"></g>
      <path class="mo-in" fill="#7A2235"/>
      <g clip-path="url(#moClip${N})"><rect class="mo-tt" x="30" width="140" height="16" rx="4" fill="#fff"/><rect class="mo-bt" x="30" width="140" height="13" rx="4" fill="#fff"/><path class="mo-tg" fill="#F27C8E"/></g>
      <path class="mo-lip" fill="none" stroke="#E8546B" stroke-width="7" stroke-linejoin="round"/>
      <rect class="mo-bite" x="64" width="72" height="13" rx="3" fill="#fff" stroke="#eee"/>
    </svg>`;
  }
  function draw(svg, s) {
    const cx = 100, cy = 142;
    const hw = (lerp(18, 36, s.w) * (1 - .45 * s.r) + 4) * 1.45;         // 半寬
    const ho = s.o < .03 ? 1.6 : lerp(1.6, 8 + s.o * 48 * (1 - .2 * s.r) + s.r * 6, Math.min(1, s.o / .08)); // 開口
    const top = cy - ho * .55, bot = cy + ho * .45, pinch = s.r * .45;
    const d = `M${cx - hw} ${cy} C${cx - hw} ${top - 2}, ${cx - hw * pinch - 6} ${top}, ${cx} ${top} C${cx + hw * pinch + 6} ${top}, ${cx + hw} ${top - 2}, ${cx + hw} ${cy}
      C${cx + hw} ${bot + 2}, ${cx + hw * pinch + 6} ${bot}, ${cx} ${bot} C${cx - hw * pinch - 6} ${bot}, ${cx - hw} ${bot + 2}, ${cx - hw} ${cy} Z`;
    const q = c => svg.querySelector(c);
    q('.mo-lip').setAttribute('d', d); q('.mo-in').setAttribute('d', d); q('.mo-clip').setAttribute('d', d);
    q('.mo-in').style.opacity = s.o < .03 ? 0 : 1;
    q('.mo-lip').setAttribute('stroke-width', s.p > .5 ? 10 : 7);
    const tt = q('.mo-tt'), bt = q('.mo-bt');
    if (s.tb > .4) { tt.setAttribute('y', top - 4); tt.setAttribute('height', cy - top + 3.5); bt.setAttribute('y', cy + .8); bt.setAttribute('height', bot - cy + 4); }
    else { const th = Math.max(8, Math.min(15, ho * .3)); tt.setAttribute('y', top - 3); tt.setAttribute('height', th + 3); bt.setAttribute('y', bot - 7); bt.setAttribute('height', 10); }
    tt.style.opacity = (s.o > .06 && s.r < .6) ? 1 : 0; bt.style.opacity = s.tb > .4 ? 1 : 0;
    const bite = q('.mo-bite'); bite.setAttribute('y', cy - 8); bite.style.opacity = s.b > .5 ? 1 : 0;
    // 舌頭
    let tg = '';
    const ty = s.t === 'tip' ? top + 4 : s.t === 'curl' ? top + 2 : s.t === 'back' ? bot - ho * .25 : s.t === 'front' ? cy - 1 : s.t === 'low' ? bot - 3 : bot - ho * .15;
    if (s.t === 'tip') tg = `M${cx - hw * .7} ${bot + 4} Q${cx - 14} ${ty} ${cx} ${top + 1} Q${cx + 14} ${ty} ${cx + hw * .7} ${bot + 4} Z`;
    else if (s.t === 'curl') tg = `M${cx - hw * .7} ${bot + 4} Q${cx - 12} ${cy - 2} ${cx - 6} ${top + 4} Q${cx} ${top - 2} ${cx + 6} ${top + 5} Q${cx + 12} ${cy} ${cx + hw * .7} ${bot + 4} Z`;
    else if (s.t === 'back') tg = `M${cx - hw * .9} ${bot + 6} Q${cx} ${top - ho * .15} ${cx + hw * .9} ${bot + 6} Z`;
    else tg = `M${cx - hw * .85} ${bot + 6} Q${cx} ${ty - (s.t === 'back' ? 10 : 4)} ${cx + hw * .85} ${bot + 6} Z`;
    q('.mo-tg').setAttribute('d', tg);
  }
  function fx(svg, kind) {
    const g = svg.querySelector('.mo-fx'); if (!g || !kind) return;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.setAttribute('class', 'mo-' + kind);
    if (kind === 'puff') el.innerHTML = [0, 1, 2].map(i => `<circle cx="100" cy="150" r="${7 - i}" fill="#BFE3FF" style="animation-delay:${i * .12}s"/>`).join('');
    else if (kind === 'air') el.innerHTML = [0, 1, 2].map(i => `<path d="M${88 + i * 12} 162 q4 10 0 20" fill="none" stroke="#9FD3FF" stroke-width="4" stroke-linecap="round" style="animation-delay:${i * .15}s"/>`).join('');
    else if (kind === 'nose') el.innerHTML = [0, 1].map(i => `<path d="M${76 - i * 10} ${92 - i * 6} q-6 8 0 16 M${124 + i * 10} ${92 - i * 6} q6 8 0 16" fill="none" stroke="#FFB020" stroke-width="4" stroke-linecap="round" style="animation-delay:${i * .2}s"/>`).join('');
    else if (kind === 'buzz') el.innerHTML = `<path d="M84 190 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="none" stroke="#FFB020" stroke-width="4" stroke-linecap="round"/>`;
    g.appendChild(el); setTimeout(() => el.remove(), 1400);
  }
  const runs = new WeakMap();
  function play(syms, root) {
    const svg = root && (root.matches('.mo-svg') ? root : root.querySelector('.mo-svg')); if (!svg) return;
    const steps = []; [...syms].forEach(c => (M[c] || []).forEach((st, i) => { if (!(i === 0 && steps.length)) steps.push(st); }));
    if (!steps.length) return;
    steps.push(['rest', 400]);
    const id = {}; runs.set(svg, id);
    let cur = V.rest, i = 0;
    const next = () => {
      if (runs.get(svg) !== id || !svg.isConnected) return;
      if (i >= steps.length) return;
      const [vk, dur, ef] = steps[i++]; const tgt = V[vk]; const from = cur; const t0 = performance.now(); const tr = Math.min(260, dur * .6);
      if (ef) setTimeout(() => fx(svg, ef), tr * .6);
      const frame = now => {
        if (runs.get(svg) !== id) return;
        const k = Math.min(1, (now - t0) / tr); draw(svg, mix(from, tgt, ease(k)));
        if (now - t0 < dur) requestAnimationFrame(frame); else { cur = tgt; next(); }
      };
      requestAnimationFrame(frame);
    };
    next();
  }
  function html(sym, adult, sayTxt) {
    const one = [...sym].length === 1 ? TIP[sym] : null;
    return `<button class="mouth" data-mouth="${sym}"${sayTxt ? ` data-act="say:${sayTxt}"` : ''}>${face()}<span class="mo-play">▶</span>${one ? `<span class="mo-tip">${one[adult ? 1 : 0]}</span>` : ''}</button>`;
  }
  // 新面板出現 → 畫靜止嘴型並自動示範一次
  const seen = new WeakSet();
  const scan = () => document.querySelectorAll('.mouth .mo-svg').forEach(svg => { if (seen.has(svg)) return; seen.add(svg); draw(svg, V.rest); const b = svg.closest('.mouth'); setTimeout(() => play(b.dataset.mouth, b), 700); });
  new MutationObserver(scan).observe(document.documentElement, {childList: true, subtree: true});
  // 點符號卡或嘴型面板 → 播放
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-mouth]'); if (!t) return;
    const sym = t.dataset.mouth; const panel = t.matches('.mouth') ? t : (t.closest('.lr-sym') || document).querySelector(`.mouth[data-mouth="${sym}"]`) || (t.closest('.lr-sym') || document).querySelector('.mouth');
    if (panel) play(sym, panel);
  }, true);
  window.Mouth = {pose: (el, k) => draw(el.querySelector('.mo-svg'), mix(V[k], V[k], 1)), V, html, play, has: s => { const a = [...s].filter(c => !/[ˊˇˋ˙\s]/.test(c)); return a.length > 0 && a.every(c => M[c]); }};
})();
