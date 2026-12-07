/* 大人（Logan／Darnell）介面：把固定的中文介面字樣換成英文；切回小孩帳號會還原 */
(function () {
  const R = [
    [/^課程地圖$/, 'Course Map'], [/^遊戲區$/, 'Games'], [/^影片區$/, 'Videos'], [/^功課區$/, 'Homework'], [/^學習紀錄$/, 'Records'],
    [/^開始線上課（老師連結）$/, 'Start live class (teacher link)'], [/^在家自己練習$/, 'Practice at home'],
    [/^每一級 40 課，完成後升級$/, '40 lessons per level · finish to level up'],
    [/^已完成 (\d+) \/ (\d+) 課，全部完成後可升級到 (.+)。$/, 'Completed $1 / $2 lessons. Finish them all to unlock $3.'],
    [/^我的教材$/, 'My materials'], [/^上傳一次就會存在這台裝置.*$/, 'Upload once — it stays on this device and you can open it in class.'], [/^上傳教材$/, 'Upload a file'], [/^PDF・圖片.*$/, 'PDF or image (save slides as PDF first)'],
    [/^Elective 選修$/, 'Elective'], [/^Elective · 注音入門$/, 'Elective · Zhuyin basics'],
    [/^功課區・列印練字單$/, 'Homework · Printable practice sheets'], [/^每課一張 A4.*$/, 'One A4 sheet per lesson: characters, vocabulary and sentences. Tap Print to save as PDF.'],
    [/^推薦給(.+)$/, 'Recommended for $1'], [/^下一課，先預習$/, 'Next lesson — preview'], [/^剛上完，複習一下$/, 'Just finished — review'], [/^(Adult \d) 第 (\d+) 課$/, '$1 · Lesson $2'], [/^列印練字單$/, 'Print practice sheet'],
    [/^學習紀錄$/, 'Records'], [/^\s*同步紀錄$/, 'Sync records'], [/^\s*清除紀錄$/, 'Clear records'],
    [/^還沒有紀錄。.*$/, 'No records yet. After a class, your teacher’s feedback will show up here.'],
    [/^📸 作品集$/, '📸 Portfolio'], [/^上課時按上方的相機按鈕.*$/, 'Tap the camera button during class to save a page here.'], [/^還沒有作品。.*$/, 'Nothing saved yet. Tap the camera button during class to save a page here.'],
    [/^插圖：Microsoft Fluent Emoji.*$/, 'Illustrations: Microsoft Fluent Emoji (MIT), ChatGPT. Stroke order: Taiwan MOE. Pinyin is auto-generated; a few multi-reading characters may need a teacher’s check.'],
    [/^先看動畫再上課，記得更快！$/, 'Watch first, then class — you’ll remember faster!'],
    [/^遊戲區・注音記憶小遊戲$/, 'Games · Practice what you learned'], [/^每天玩幾個.*$/, 'A few games a day makes the words stick!'],
    [/^選擇學生，進入教室$/, 'Choose a student to enter the class']
  ];
  const keep = new Map(); // node → 原文
  const SKIP = 'script,style,svg,.unit,.lc,.zc,.zy,.h,.msg,textarea,input,#gameOv,#vidOv,.rd-box,#rdBox';
  function tr(s) { const t = s.trim(); if (!t || !/[一-鿿]/.test(t)) return null; for (const [re, to] of R) if (re.test(t)) return s.replace(t, t.replace(re, to)); return null; }
  function walk(root, ad) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const arr = [];
    while ((n = w.nextNode())) arr.push(n);
    arr.forEach(n => { const p = n.parentElement; if (!p || p.closest(SKIP)) return;
      if (ad) { if (keep.has(n)) { return; } const r = tr(n.nodeValue); if (r != null) { keep.set(n, n.nodeValue); n.nodeValue = r; } } });
  }
  function restore() { keep.forEach((v, n) => { n.nodeValue = v; }); keep.clear(); }
  let busy = false, tm = 0;
  function apply() {
    if (busy) return; busy = true;
    try {
      const ad = document.body.classList.contains('adult');
      if (!ad) { restore(); document.querySelectorAll('.ad-off').forEach(e => e.classList.remove('ad-off')); return; }
      ['.nav', '#hero', '#tabLib', '#tabCourse', '#tabHw', '#tabRecords', '#tabGames', '#tabVideos', 'footer'].forEach(s => document.querySelectorAll(s).forEach(r => walk(r, true)));
      ['#recBtn', '#eviePracticeBtn'].forEach(s => { const e = document.querySelector(s); if (e) e.classList.add('ad-off'); });
      const sp = document.querySelector('#tabVideos .sec-h h2'); if (sp && /影片區/.test(sp.textContent)) sp.textContent = 'Videos · Everyday Chinese';
    } finally { setTimeout(() => { busy = false; }, 0); }
  }
  const sched = () => { clearTimeout(tm); tm = setTimeout(apply, 80); };
  new MutationObserver(sched).observe(document.body, {childList: true, subtree: true, characterData: false, attributes: true, attributeFilter: ['class']});
  document.addEventListener('click', sched, true);
  window.AdultUI = {apply};
  document.addEventListener('DOMContentLoaded', sched); sched();
})();
