function isWide() { return !!(window.matchMedia && matchMedia('(min-width:1000px)').matches); }
var WW = 1600, WRH = 340;
/* 朗讀修正：瀏覽器語音把「籠」唸成三聲；這些詞用同音的「龍」(ㄌㄨㄥˊ)來唸 */
(function () { const U = window.SpeechSynthesisUtterance; if (!U || U.__fixed) return; const fx = t => String(t).replace(/(小|鳥|蒸|燈|雞|竹)籠/g, '$1龍').replace(/籠子/g, '龍子').replace(/籠包/g, '龍包').replace(/棒/g, '傍');
  const W = function (t) { const u = new U(typeof t === 'string' ? fx(t) : t); if (typeof t === 'string') u.__raw = t; /* 原文：找預錄語音用（見 tts.js） */ return u; }; W.prototype = U.prototype; W.__fixed = true; window.SpeechSynthesisUtterance = W; })();
{
try { if (JSON.parse(localStorage.getItem('zyxt_role') || '""') === 'darnell') { let j = JSON.stringify(window.COURSE); j = j.split('["美","ㄇㄟˇ","měi"],["國"').join('["英","ㄧㄥ","yīng"],["國"').split('美國').join('英國').split("I'm American").join("I'm British").split('American').join('British').split('USA').join('UK').split('1f1fa-1f1f8').join('1f1ec-1f1e7').split('měiguó').join('yīngguó'); window.COURSE = JSON.parse(j); } } catch (e) {}
try { window.__GB = JSON.parse(localStorage.getItem('zyxt_role') || '""') === 'darnell'; } catch (e) {}
const C = window.COURSE, STK = window.STK, Sl = window.Slides;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = Sl.esc;
const LS = {get(k, d) { try { const v = localStorage.getItem('zyxt_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('zyxt_' + k, JSON.stringify(v)); } catch (e) {} }};
const RESET_KEYS = ['progress', 'records', 'wip', 'gstars'];
function resetRecords() { RESET_KEYS.forEach(k => { try { localStorage.removeItem('zyxt_' + k); } catch (e) {} }); try { Object.keys(localStorage).filter(k => k.startsWith('zyxt_gstars_')).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
LS.set('reset42', 1); // 自動清除測試紀錄已移除（小朋友已正式使用）；要清除請用老師的「重置紀錄」按鈕
const P = new URLSearchParams(location.search);
const lvOf = k => C.find(l => l.key === (k === 'doc' ? S.prevLv : k)) || C[0]; // doc＝老師上傳的教材，沿用上一個級別的設定
const sImg = e => `${IM(STK[e])}`;
const GFB = {}; const aImg = e => { const g = window.GIFS && GIFS.of(e); if (!g) return sImg(e); GFB[g] = sImg(e); return g; }; // 有動態版就用會動的
const myId = (() => { let v = LS.get('myid', ''); if (!v) { v = Math.random().toString(36).slice(2, 9); LS.set('myid', v); } return v; })(); // 重新整理後還認得自己貼的貼圖

/* Household profiles and standalone student logins are intentionally separate. */
const DEFAULT_PROFILES = [{name: '妹妹', lv: 'k'}, {name: '哥哥', lv: 'k'}, {name: 'Logan', lv: 'a1'}];
let profiles = LS.get('profiles', DEFAULT_PROFILES);
/* v48 migration: remove Evie only from the shared parent profile picker.
   Preserve all progress/records and Evie's separate login. */
if (profiles.some(p => p.name === 'Evie 麻糬')) {
  profiles = profiles.filter(p => p.name !== 'Evie 麻糬');
  LS.set('profiles', profiles);
}
/* 顯示名稱 Daddy → Logan：只改名字，原本的進度、紀錄、作業全部搬過去，不刪資料 */
(function migrateName(from, to) { let ch = 0;
  profiles.forEach(p => { if (p.name === from) { p.name = to; ch = 1; } });
  const pg0 = LS.get('progress', {}); if (pg0[from]) { pg0[to] = Object.assign({}, pg0[from], pg0[to] || {}); delete pg0[from]; LS.set('progress', pg0); }
  const rc0 = LS.get('records', []); if (rc0.some(r => r.name === from)) { rc0.forEach(r => { if (r.name === from) r.name = to; }); LS.set('records', rc0); }
  if (ch) LS.set('profiles', profiles); })('Daddy', 'Logan');
let cur = Math.min(LS.get('cur', 0), profiles.length - 1);
let progress = LS.get('progress', {});
let records = LS.get('records', []);
let homeLv = profiles[cur].lv;
let sndOn = LS.get('snd', true);
let sfxVol = (v => v >= 5 && v <= 100 ? v : 80)(+LS.get('sfxVol', 80)) / 100; // 0% 或壞掉的數值一律回到 80%，避免整堂課沒聲音

function theme(lv) {
  document.body.classList.toggle('adult', !!lv.adult);
  const r = document.documentElement.style; r.setProperty('--lv', lv.color); r.setProperty('--lvd', `color-mix(in srgb, ${lv.color} 72%, #000)`);
}
const prog = (name, lv) => ((progress[name] || {})[lv] || {});
function markDone(name, lv, n, stars) { if (lv === 'doc') return; progress[name] = progress[name] || {}; const p = progress[name][lv] = progress[name][lv] || {};
  p[n] = Math.max(p[n] || 0, stars); LS.set('progress', progress); try { setTimeout(sendProg, 300); } catch (e) {} }

/* ================= 首頁 ================= */
window.__rh = () => renderHome();
function renderHome() {
  const pf = profiles[cur]; const lv = lvOf(homeLv); theme(lv);
  const pr = prog(pf.name, lv.key); const next = lv.lessons.findIndex((_, i) => !pr[i]); const ni = next < 0 ? 0 : next; const L = lv.lessons[ni];
  window.ADULT = !!lv.adult; window.ANN = lv.adult ? 'py' : 'zy'; const Z = Sl.Z;
  $('#heroChip').innerHTML = lv.adult ? esc(`${lv.name} · ${lv.sub}`) : `${Z(lv.name)}・${Z(lv.sub)}`;
  const foc = L.focus.length < 6 && !/[\u3400-\u9fff]/.test(L.focus) ? esc(L.focus) : (L.tt ? Sl.rb(L.tt) : esc(L.title));
  $('#heroTitle').innerHTML = lv.adult ? esc(`${pf.name}, ready for lesson ${ni + 1}?`) : `${Z(pf.name)}${Z('，今天學')}「${foc}」！`;
  const dn = Object.keys(pr).length;
  $('#heroSub').innerHTML = (lv.adult ? esc(`Next: Lesson ${ni + 1} · ${L.title}`) : `${Z('下一課：')}${Z('第')} ${ni + 1} ${Z('課')}「${L.tt ? Sl.rb(L.tt) : esc(L.title)}」`) + `<span class="hprog"><span class="hbar"><i style="width:${dn / lv.lessons.length * 100}%"></i></span><small>${dn} / ${lv.lessons.length}</small></span>`;
  { const art = document.querySelector('#hero .art'); if (art) art.innerHTML = `<div class="hart"><div class="hart-c">${L.icon ? `<img src="${IM(L.icon)}" alt="">` : ''}${(() => { const f = [...(L.focus || '').split(/[\s＋+★、，]/)[0]]; const t = lv.adult && f.length === 2 ? f.join('') : (f[0] || '字'); return `<b${t.length > 1 ? ' class="b2"' : ''}>${esc(t)}</b>`; })()}</div><span class="hart-n">${lv.adult ? 'Lesson' : '第'} ${ni + 1} ${lv.adult ? '' : '課'}</span></div>`; }
  $('#who').innerHTML = profiles.map((p, i) => `<button aria-pressed="${i === cur}" data-i="${i}"><span class="av">${esc(p.name[0] || '?')}</span>${esc(p.name)}<small style="opacity:.8">${esc(p.grade ? p.grade + '・課程：' + lvOf(p.lv).name : lvOf(p.lv).name)}</small></button>`).join('');
  $('#levels').innerHTML = levelsFor(pf).map(l => { const d = Object.keys(prog(pf.name, l.key)).length;
    return `${l.elective ? '<span class="lv-sep">Elective 選修</span>' : ''}<button style="--c:${l.color}" aria-pressed="${l.key === lv.key}" data-lv="${l.key}"><b>${esc(l.elective ? 'Zhuyin ㄅㄆㄇ' : l.name)}</b><small>${esc(l.elective ? 'Elective · 注音入門' : l.sub)}</small><span class="bar"><i style="width:${d / l.lessons.length * 100}%"></i></span></button>`; }).join('');
  const SCN = n => (window.SCENES && SCENES[n]) || `scenes/scene-${String(n).padStart(2, '0')}.webp`;
  if ($('#heroScene')) $('#heroScene').src = SCN(lv.adult ? 7 : 1); // 首頁裝飾圖固定，不再跟某一課的句子綁在一起
  let wip = {}; try { wip = ((JSON.parse(localStorage.getItem('zyxt_wip') || '{}')[pf.name] || {})[lv.key]) || {}; } catch (e) {}
  const card = (L, i) => `<button class="lc ${pr[i] ? 'done' : (wip[i] ? 'wip' : '')} ${i === next ? 'next' : ''}" data-n="${i}"><span class="n">${i + 1}</span>${L.icon ? `<img src="${IM(L.icon)}" alt="" loading="lazy">` : ''}<b>${!lv.adult && L.tt ? Sl.rb(L.tt) : esc(L.title)}</b><span class="f">${esc(L.focus)}</span><span class="st">${pr[i] ? '★'.repeat(pr[i]) : ''}</span>${pr[i] ? `<span class="okb" title="上過了">✓</span>` : (wip[i] ? `<span class="wipb">${lv.adult ? 'Finish me' : '上到一半'}</span>` : '')}</button>`;
  if (!lv.adult && window.ZYC) { const WD = isWide(); $('#grid').innerHTML = (WD ? mapHTMLWide : mapHTML)(lv, pr, wip, next); $('#grid').classList.add('is-map'); $('#grid').classList.toggle('wide', WD); if (!renderHome.scrolled || renderHome.lv !== lv.key) { renderHome.scrolled = 1; renderHome.lv = lv.key; setTimeout(() => { const st = $('#grid').querySelector('.stone.next'); if (!st || window.scrollY > 80) return; const r = st.getBoundingClientRect(); window.scrollTo({top: window.scrollY + r.top - innerHeight * .55, behavior: WD ? 'auto' : 'smooth'}); }, 350); } } else { $('#grid').classList.remove('is-map');
  $('#grid').innerHTML = (lv.units || []).map((u, k) => { const ls = lv.lessons.slice(k * 5, k * 5 + 5); const dn = ls.filter((_, j) => pr[k * 5 + j]).length;
    return `<div class="unit"><div class="uh"><img src="${SCN(ls[0].sc)}" alt=""><div><small>${lv.adult ? 'Unit' : '第'} ${k + 1} ${lv.adult ? '' : '單元'}・${lv.adult ? 'Lessons' : '第'} ${k * 5 + 1}–${k * 5 + 5} ${lv.adult ? '' : '課'}</small><b>${esc(u)}</b></div><span class="ud">${dn} / 5</span></div><div class="grid">${ls.map((L, j) => card(L, k * 5 + j)).join('')}</div></div>`; }).join('');
  }
  const done = Object.keys(pr).length; const li = C.indexOf(lv);
  $('#levelup').innerHTML = done >= lv.lessons.length && C[li + 1] ? `<div class="levelup"><img src="${sImg('🏆')}" alt=""><div><b>${esc(lv.name)} ${lv.lessons.length} 課全部完成！</b><div style="opacity:.8">升級到 ${esc(C[li + 1].name)}・${esc(C[li + 1].sub)}</div></div><span class="sp"></span><button class="btn sun" id="lvUp">升級 →</button></div>`
    : `<p style="color:var(--soft);margin-top:16px">已完成 ${done} / ${lv.lessons.length} 課${C[li + 1] ? `，全部完成後可升級到 ${esc(C[li + 1].name)}` : ''}。</p>`;
  renderRecords(); decoKids(lv);
}

/* ---- 兒童課程地圖：像遊戲關卡一樣的小路、跳石、星星和注音小精靈 ---- */
const MAPW = [
  {g: '#3ED68A', g2: '#2FC47A', w: '#19D3F5', d: 'river'}, {g: '#FFE0A3', g2: '#FFD27A', w: '#19D3F5', d: 'beach'},
  {g: '#7ED957', g2: '#5FC53B', w: '#8FD3FF', d: 'forest'}, {g: '#C9B6FF', g2: '#B49CFF', w: '#FFB3D9', d: 'candy'},
  {g: '#9BE7FF', g2: '#7DD8F5', w: '#FFFFFF', d: 'snow'}, {g: '#FFC9A8', g2: '#FFB088', w: '#FFE27A', d: 'sunset'}];
const STONES = [[13, 74], [31, 46], [50, 70], [68, 40], [86, 62]];
const SPR = {
  tree: c => `<svg viewBox="0 0 100 120"><rect x="44" y="70" width="12" height="46" rx="6" fill="#B07A4F"/><circle cx="50" cy="52" r="40" fill="${c}"/><circle cx="34" cy="38" r="12" fill="#fff" opacity=".18"/><circle cx="38" cy="54" r="4.5" fill="#22263A"/><circle cx="62" cy="54" r="4.5" fill="#22263A"/><path d="M42 64 q8 8 16 0" stroke="#22263A" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="30" cy="62" rx="5" ry="3" fill="#FF8FA3" opacity=".7"/><ellipse cx="70" cy="62" rx="5" ry="3" fill="#FF8FA3" opacity=".7"/></svg>`,
  bush: c => `<svg viewBox="0 0 120 70"><ellipse cx="60" cy="64" rx="54" ry="6" fill="#000" opacity=".1"/><circle cx="34" cy="40" r="24" fill="${c}"/><circle cx="62" cy="30" r="28" fill="${c}"/><circle cx="88" cy="42" r="22" fill="${c}"/><rect x="12" y="40" width="96" height="24" rx="12" fill="${c}"/><circle cx="54" cy="36" r="3.5" fill="#22263A"/><circle cx="70" cy="36" r="3.5" fill="#22263A"/><path d="M57 44 q5 5 10 0" stroke="#22263A" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  rock: () => `<svg viewBox="0 0 90 60"><ellipse cx="45" cy="55" rx="40" ry="5" fill="#000" opacity=".12"/><path d="M8 52 Q4 22 30 12 Q52 4 72 18 Q90 32 84 52Z" fill="#B9C2D6"/><path d="M20 24 Q34 12 50 14" stroke="#fff" stroke-width="5" opacity=".5" fill="none" stroke-linecap="round"/><circle cx="38" cy="34" r="3.5" fill="#22263A"/><circle cx="56" cy="34" r="3.5" fill="#22263A"/><path d="M42 42 q5 4 10 0" stroke="#22263A" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  mush: () => `<svg viewBox="0 0 70 70"><rect x="27" y="34" width="16" height="30" rx="8" fill="#FFF3DD"/><path d="M4 38 Q8 6 35 6 Q62 6 66 38Z" fill="#FF6B6B"/><circle cx="22" cy="22" r="5" fill="#fff"/><circle cx="44" cy="16" r="4" fill="#fff"/><circle cx="52" cy="30" r="4" fill="#fff"/></svg>`,
  flower: c => `<svg viewBox="0 0 40 56"><path d="M20 26 V54" stroke="#3E9B52" stroke-width="4" stroke-linecap="round"/><path d="M20 44 q-10 -2 -12 -10 q10 0 12 10" fill="#4CB860"/><g fill="${c}"><circle cx="20" cy="10" r="8"/><circle cx="30" cy="18" r="8"/><circle cx="26" cy="30" r="8"/><circle cx="14" cy="30" r="8"/><circle cx="10" cy="18" r="8"/></g><circle cx="20" cy="21" r="7" fill="#FFD43B"/></svg>`,
  palm: () => `<svg viewBox="0 0 100 130"><path d="M52 126 Q46 80 56 40" stroke="#B07A4F" stroke-width="10" fill="none" stroke-linecap="round"/><g fill="#3FBF6A"><path d="M56 40 Q30 20 6 34 Q30 30 56 44Z"/><path d="M56 40 Q80 18 98 34 Q76 32 56 44Z"/><path d="M56 40 Q46 8 22 6 Q44 18 54 44Z"/><path d="M56 40 Q70 8 92 10 Q70 20 58 44Z"/></g><circle cx="52" cy="46" r="6" fill="#8B5A2B"/><circle cx="62" cy="48" r="6" fill="#8B5A2B"/></svg>`,
  candy: c => `<svg viewBox="0 0 60 120"><rect x="27" y="50" width="6" height="68" rx="3" fill="#fff" stroke="#E7D7F7" stroke-width="2"/><circle cx="30" cy="32" r="28" fill="${c}"/><path d="M30 32 m-18 0 a18 18 0 1 0 36 0 a12 12 0 1 0 -24 0 a6 6 0 1 0 12 0" stroke="#fff" stroke-width="5" fill="none"/></svg>`,
  snowman: () => `<svg viewBox="0 0 70 100"><circle cx="35" cy="70" r="26" fill="#fff" stroke="#DCEBFA" stroke-width="3"/><circle cx="35" cy="32" r="18" fill="#fff" stroke="#DCEBFA" stroke-width="3"/><circle cx="29" cy="29" r="2.8" fill="#22263A"/><circle cx="41" cy="29" r="2.8" fill="#22263A"/><path d="M35 34 l10 3 l-10 2z" fill="#FF922B"/><path d="M18 46 h34" stroke="#FF6B6B" stroke-width="6" stroke-linecap="round"/></svg>`,
  cloud: () => `<svg viewBox="0 0 120 60"><g fill="#fff"><circle cx="34" cy="36" r="20"/><circle cx="60" cy="26" r="24"/><circle cx="86" cy="36" r="18"/><rect x="20" y="36" width="80" height="20" rx="10"/></g></svg>`};
const MAPSET = {river: ['tree:#FFB347', 'bush:#5BC46B', 'rock', 'flower:#FF8FB1', 'flower:#B197FC', 'mush', 'tree:#7ED957'],
  beach: ['palm', 'rock', 'flower:#FF8FB1', 'palm', 'mush', 'bush:#7ED957'], forest: ['tree:#2FA84F', 'tree:#5FC53B', 'bush:#3E9B52', 'mush', 'rock', 'tree:#FFB347'],
  candy: ['candy:#FF8CC6', 'candy:#74C0FC', 'candy:#FFD43B', 'mush', 'cloud', 'candy:#B197FC'], snow: ['snowman', 'tree:#FFFFFF', 'rock', 'snowman', 'cloud', 'bush:#E7F5FF'],
  sunset: ['tree:#FF922B', 'bush:#F59F00', 'rock', 'flower:#FF6B6B', 'mush', 'tree:#E8590C']};
// 裝飾放在不會擋到跳石的位置（百分比），每個都保持原本比例，不會被拉扁
const DECO_POS = [[5, 26, 9], [92, 18, 10], [44, 14, 6], [24, 86, 5], [62, 90, 5], [78, 84, 7], [96, 72, 8], [3, 70, 7], [57, 22, 5]];
function mapDeco(k, W, flip) { const set = MAPSET[W.d] || MAPSET.river;
  const bg = W.d === 'beach' ? `<path d="M0 0 H1000 V120 Q700 190 380 110 T0 140Z" fill="${W.w}"/>` : `<path d="M1000 ${70 + (k * 37) % 60} C 760 ${230 - (k * 13) % 40}, 560 ${60 + (k * 29) % 50}, 300 ${130 - (k * 7) % 30} S 40 ${60 + (k * 11) % 40}, -20 ${110 + (k * 17) % 40}" stroke="${W.w}" stroke-width="64" fill="none" stroke-linecap="round"/>`;
  let h = `<svg class="map-bg" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true"><rect width="1000" height="500" fill="${W.g}"/>${bg}<path d="M0 400 Q250 350 500 405 T1000 385 V500 H0Z" fill="${W.g2}"/></svg>`;
  DECO_POS.forEach(([x, y, w], i) => { const [n, c] = set[(i + k) % set.length].split(':'); const X = flip ? 100 - x : x; h += `<span class="mdeco" style="left:${X}%;top:${y}%;width:${w}%;animation-delay:${-i * .6}s">${SPR[n](c)}</span>`; });
  return h; }
// 一整張連續的地圖：一條小路從第 1 課一路蜿蜒到最後，每個單元用不同顏色的跳石區分
const UCOL = [['#6FAEFF', '#3C80F2', '#BFD0F7'], ['#FF9A9A', '#EE6670', '#F4C7C7'], ['#69D196', '#38AE70', '#C4E8D3'], ['#B197FF', '#8662EA', '#D8CEF6'], ['#FFBE5C', '#F09224', '#F6DDB8'], ['#56CFDA', '#25A8BA', '#BCE6EB']];
const UBG = ['#E8F5D8', '#FBF0D3', '#D9F0E4', '#ECE4FA', '#DDEFFA', '#FCE5D8'];
const UH = 1750, UW = 1000;
function mapPts(n) { const a = []; for (let i = 0; i < n; i++) { const u = Math.floor(i / 5), j = i % 5; a.push([500 + 270 * Math.sin(i * 0.95 + 0.35), u * UH + 430 + j * 250]); } return a; }
function mapCurve(p) { if (p.length < 2) return ''; let d = `M${p[0][0].toFixed(0)} ${(p[0][1] - 140).toFixed(0)} L${p[0][0].toFixed(0)} ${p[0][1].toFixed(0)}`;
  for (let i = 0; i < p.length - 1; i++) { const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(0)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(0)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(0)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(0)} ${p2[0].toFixed(0)} ${p2[1].toFixed(0)}`; }
  const l = p[p.length - 1]; return d + ` L${l[0].toFixed(0)} ${(l[1] + 150).toFixed(0)}`; }
const MAPTHEME = ['meadow', 'beach', 'forest', 'candy', 'snow', 'meadow'];
const MAPSW = {meadow: [230, 230, 170, 200, 130, 110, 170, 300, 240, 120, 130, 260], beach: [230, 190, 110, 100, 95, 140, 170, 110, 250, 150, 200, 260], forest: [240, 170, 170, 170, 130, 150, 170, 260, 250, 130, 170, 260], candy: [100, 100, 140, 110, 110, 150, 230, 150, 150, 270, 260, 100], snow: [170, 200, 130, 150, 100, 170, 200, 150, 120, 110, 240, 260]};
function mapSprites(p, units, rnd, px) { const S = window.MAPSPR || {}; let h = ''; const placed = [];
  for (let u = 0; u < units; u++) { const th = MAPTHEME[u % MAPTHEME.length]; const sp = S[th] || S.meadow; if (!sp) continue; const ws = MAPSW[th] || MAPSW.meadow; const y0 = u * UH; let tries = 0, n = 0;
    while (n < 17 && tries++ < 260) { const i = Math.floor(rnd() * sp.length); const w = ws[i] * (.85 + rnd() * .3), hh = w * sp[i][2] / sp[i][1]; const y = y0 + 330 + rnd() * (UH - 400); const cx = px(y); const side = rnd() < .5 ? -1 : 1; let x = cx + side * (200 + w / 2 + rnd() * 160); if (x - w / 2 < 14 || x + w / 2 > 986) x = cx - side * (200 + w / 2 + rnd() * 120); if (x - w / 2 < 14 || x + w / 2 > 986) continue;
      if (Math.abs(x - cx) < 150 + w / 2) continue; if (y < y0 + 330 && x < 520) continue;
      if (placed.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 * .8 && Math.abs(q[1] - y) < (q[3] + hh) / 2 * .8)) continue; placed.push([x, y, w, hh, y]); n++;
      h += `<image href="${sp[i][0]}" x="${(x - w / 2).toFixed(0)}" y="${(y - hh / 2).toFixed(0)}" width="${w.toFixed(0)}" height="${hh.toFixed(0)}" data-y="${y.toFixed(0)}"/>`; } }
  return h; }
function mapDecoSVG(p, units) { let s = 1234567; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const px = y => { let i = 0; while (i < p.length - 2 && p[i + 1][1] < y) i++; const a = p[i], b = p[i + 1], t = Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * t; };
  if (window.MAPSPR) return mapSprites(p, units, rnd, px);
  const tone = ['#CFE8B4', '#EBDDB0', '#BFE3CF', '#D9CCF2', '#C6E2F5', '#F6CDB8'], dark = ['#B5DB93', '#E3CF9A', '#A6D6BC', '#C7B6EC', '#AED5EF', '#F0BA9E'];
  const F = (x, y, k, c) => `<g transform="translate(${x} ${y})"><circle cx="0" cy="-16" r="11" fill="${c}"/><circle cx="15" cy="-5" r="11" fill="${c}"/><circle cx="-15" cy="-5" r="11" fill="${c}"/><circle cx="9" cy="12" r="11" fill="${c}"/><circle cx="-9" cy="12" r="11" fill="${c}"/><circle r="9" fill="#FFF3B8"/></g>`;
  const T = (x, y, c, c2) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="62" rx="52" ry="9" fill="#000" opacity=".05"/><rect x="-7" y="18" width="14" height="46" rx="7" fill="#D9BFA3"/><circle cx="0" cy="-6" r="46" fill="${c}"/><circle cx="-16" cy="-22" r="14" fill="#fff" opacity=".28"/></g>`;
  const B = (x, y, c) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="26" rx="52" ry="7" fill="#000" opacity=".05"/><circle cx="-26" cy="8" r="24" fill="${c}"/><circle cx="4" cy="0" r="30" fill="${c}"/><circle cx="32" cy="10" r="22" fill="${c}"/></g>`;
  const P = (x, y, c) => `<g transform="translate(${x} ${y})"><ellipse rx="110" ry="58" fill="${c}"/><ellipse rx="110" ry="58" fill="none" stroke="#fff" stroke-width="10" opacity=".55"/><ellipse cx="-30" cy="-12" rx="40" ry="10" fill="#fff" opacity=".5"/></g>`;
  const C = (x, y) => `<g transform="translate(${x} ${y})" fill="#fff" opacity=".75"><circle cx="-34" cy="6" r="22"/><circle cx="0" cy="-6" r="30"/><circle cx="34" cy="8" r="20"/><rect x="-54" y="6" width="108" height="22" rx="11"/></g>`;
  const fl = ['#FFC2D4', '#FFE08A', '#C9B8FF', '#FFFFFF', '#FFB8A0'];
  let h = '';
  for (let u = 0; u < units; u++) { const y0 = u * UH; const n = 11;
    for (let q = 0; q < n; q++) { const y = y0 + 90 + rnd() * (UH - 180), side = rnd() < .5 ? -1 : 1, kind = Math.floor(rnd() * 6); const cx = px(y); let x = cx + side * (250 + rnd() * 130); if (x < 80 || x > 920) x = cx - side * (250 + rnd() * 100); if (Math.abs(x - cx) < 210 || x < 70 || x > 930) continue; if (y < y0 + 200 && x < 520 && kind !== 5) continue;
      h += kind === 0 ? T(x, y, tone[u % 6], dark[u % 6]) : kind === 1 ? B(x, y, dark[u % 6]) : kind === 2 ? P(x, y, u % 2 ? '#CFE9F5' : '#CDE7F7') : kind === 3 ? C(x, y - 120) : F(x, y, 0, fl[Math.floor(rnd() * 5)]); } }
  return h; }
function MSEL(lv, next) { try { const m = JSON.parse(localStorage.getItem('zyxt_msel') || '{}'); const v = m[(profiles[cur] || {}).name + '|' + lv.key]; return v == null || v >= (lv.lessons || []).length ? next : v; } catch (e) { return next; } }
function mapPick(n, lvk) { try { const m = JSON.parse(localStorage.getItem('zyxt_msel') || '{}'); m[(profiles[cur] || {}).name + '|' + lvk] = n; localStorage.setItem('zyxt_msel', JSON.stringify(m)); } catch (e) {} }
function mapMove(b) { try { const g = $('#grid'); const old = g.querySelector('.sme'); if (!old || b.contains(old)) return; b.appendChild(old); } catch (e) {} }
function mapHTML(lv, pr, wip, next) { const n = (lv.lessons || []).length; const units = (lv.units || []).length; if (!units) return '';
  const p = mapPts(n), H = units * UH; const MOODS = ['happy', 'wow', 'wink', 'happy', 'wow'], POSES = ['wave', 'stand', 'jump', 'stand', 'wave'];
  const stops = UBG.map((c, i) => `<stop offset="${Math.min(1, (i + .5) / UBG.length * UBG.length / units / 1) * 0 + ((i + .5) * UH / H)}" stop-color="${c}"/>`).slice(0, units).join('');
  const d = mapCurve(p);
  let h = `<div class="mapflow" style="aspect-ratio:${UW}/${H}"><svg class="mf-bg" viewBox="0 0 ${UW} ${H}" aria-hidden="true"><defs><linearGradient id="mfg" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs><rect width="${UW}" height="${H}" fill="url(#mfg)"/>${mapDecoSVG(p, units)}<path d="${d}" stroke="#000" stroke-opacity=".05" stroke-width="112" fill="none" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 8)"/><path d="${d}" stroke="#FFF9EA" stroke-width="104" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="#F3E4C2" stroke-width="10" fill="none" stroke-dasharray="1 32" stroke-linecap="round"/></svg>`;
  (lv.units || []).forEach((u, k) => { const ls = lv.lessons.slice(k * 5, k * 5 + 5); const dn = ls.filter((_, j) => pr[k * 5 + j]).length; const c = UCOL[k % UCOL.length]; const left = (p[k * 5] || [500])[0] > 500;
    h += `<div class="map-sign ms" style="top:${(k * UH + 30) / H * 100}%;${left ? 'left' : 'right'}:4%;--c:${c[1]}"><small>第 ${k + 1} 單元</small><b>${esc(u)}</b><span>${'★'.repeat(dn)}${'☆'.repeat(5 - dn)}</span></div>`; });
  (lv.lessons || []).forEach((L, i) => { const [x, y] = p[i]; const k = Math.floor(i / 5), j = i % 5; const c = UCOL[k % UCOL.length];
    const st = pr[i] ? 'done' : (i === next ? 'next' : (wip[i] ? 'wip' : (i > next && next >= 0 ? 'future' : '')));
    const fc = [...(L.focus || '').replace(/[\s＋+★、，]/g, '')]; const sym = fc.find(ch => ZYC.ALL.includes(ch)) || fc.find(ch => /[㐀-鿿]/.test(ch));
    h += `<button class="lc stone ${st}" data-n="${i}" style="left:${x / UW * 100}%;top:${y / H * 100}%;--c1:${c[0]};--c2:${c[1]};--cb:${c[2]}" aria-label="第 ${i + 1} 課 ${esc(L.title)}"><span class="stn">${i + 1}</span>${pr[i] ? '<span class="sstar">★</span>' : ''}${i === MSEL(lv, next) ? `<span class="sme"><svg viewBox="0 0 200 200"><use href="#dou"/></svg></span>` : ''}${wip[i] && !pr[i] ? '<span class="swip">上到一半</span>' : ''}<span class="stt">${esc(L.focus || L.title)}</span></button>`;
    if (sym) { const dx = x > 500 ? -170 : 170; h += `<span class="mapc" style="left:${(x + dx) / UW * 100}%;top:${(y - 20) / H * 100}%;animation-delay:${-j * .7}s">${ZYC.svg(sym, {mood: MOODS[j], pose: POSES[j]})}</span>`; } });
  return h + '</div>'; }

function mapHTMLWide(lv, pr, wip, next) { const n = (lv.lessons || []).length; const units = (lv.units || []).length; if (!units) return '';
  const H = units * WRH, MOODS = ['happy', 'wow', 'wink', 'happy', 'wow'], POSES = ['wave', 'stand', 'jump', 'stand', 'wave'];
  const YS = [205, 130, 215, 125, 200];
  const pts = []; for (let i = 0; i < n; i++) { const k = Math.floor(i / 5), j = i % 5; pts.push([560 + 230 * j, k * WRH + YS[j]]); }
  const stops = UBG.map((c, i) => `<stop offset="${((i + .5) / units).toFixed(3)}" stop-color="${UBG[i % UBG.length]}"/>`).slice(0, 0).join('');
  const gs = []; for (let k = 0; k < units; k++) gs.push(`<stop offset="${((k + .5) / units).toFixed(3)}" stop-color="${UBG[k % UBG.length]}"/>`);
  let d = ''; for (let k = 0; k < units; k++) { const r = pts.slice(k * 5, k * 5 + 5); if (!r.length) break; const y0 = k * WRH;
    d += (k ? ` C560 ${y0 - 4} 520 ${y0 + 110} ${r[0][0]} ${r[0][1]}` : `M${r[0][0] - 190} ${r[0][1] + 30} C${r[0][0] - 100} ${r[0][1] + 30} ${r[0][0] - 80} ${r[0][1]} ${r[0][0]} ${r[0][1]}`);
    for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1], m = (a[0] + b[0]) / 2; d += ` C${m} ${a[1]} ${m} ${b[1]} ${b[0]} ${b[1]}`; }
    if (k < units - 1) { const l = r[r.length - 1]; d += ` C${l[0] + 120} ${l[1]} 1590 ${y0 + 290} 1440 ${y0 + WRH - 14} L700 ${y0 + WRH - 8}`; } }
  let sp = ''; const S = window.MAPSPR || {}; let sd = 7654321; const rnd = () => (sd = (sd * 1664525 + 1013904223) % 4294967296) / 4294967296;
  for (let k = 0; k < units; k++) { const th = MAPTHEME[k % MAPTHEME.length]; const arr = S[th] || S.meadow; if (!arr) continue; const ws = MAPSW[th] || MAPSW.meadow; const y0 = k * WRH; const used = [];
    for (let t = 0, c = 0; t < 80 && c < 9; t++) { const i = Math.floor(rnd() * arr.length), w = ws[i] * (.8 + rnd() * .25) * .85, hh = w * arr[i][2] / arr[i][1]; const x = 470 + rnd() * 1080, y = y0 + 70 + rnd() * 250;
      if (x + w / 2 > 1590 || y + hh / 2 > y0 + WRH - 4 || y - hh / 2 < y0 + 4) continue; if (pts.slice(k * 5, k * 5 + 5).some(q => Math.abs(q[0] - x) < w / 2 + 95 && Math.abs(q[1] - y) < hh / 2 + 80)) continue; if (Math.abs(y - (y0 + WRH - 10)) < hh / 2 + 18) continue;
      if (used.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 * .9 && Math.abs(q[1] - y) < (q[3] + hh) / 2 * .9)) continue; used.push([x, y, w, hh]); c++;
      sp += `<image href="${arr[i][0]}" x="${(x - w / 2).toFixed(0)}" y="${(y - hh / 2).toFixed(0)}" width="${w.toFixed(0)}" height="${hh.toFixed(0)}"/>`; } }
  let h = `<div class="mapflow wide" style="aspect-ratio:${WW}/${H}"><svg class="mf-bg" viewBox="0 0 ${WW} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mfw" x1="0" y1="0" x2="0" y2="1">${gs.join('')}</linearGradient></defs><rect width="${WW}" height="${H}" fill="url(#mfw)"/>${sp}<path d="${d}" stroke="#000" stroke-opacity=".05" stroke-width="92" fill="none" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 8)"/><path d="${d}" stroke="#FFF9EA" stroke-width="84" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="#F3E4C2" stroke-width="9" fill="none" stroke-dasharray="1 30" stroke-linecap="round"/></svg>`;
  (lv.units || []).forEach((u, k) => { const ls = lv.lessons.slice(k * 5, k * 5 + 5); const dn = ls.filter((_, j) => pr[k * 5 + j]).length; const c = UCOL[k % UCOL.length];
    h += `<div class="map-sign ms" style="top:${(k * WRH + 40) / H * 100}%;left:${60 / WW * 100}%;--c:${c[1]}"><small>第 ${k + 1} 單元</small><b>${esc(u)}</b><span>${'★'.repeat(dn)}${'☆'.repeat(5 - dn)}</span></div>`; });
  (lv.lessons || []).forEach((L, i) => { const [x, y] = pts[i]; const k = Math.floor(i / 5), j = i % 5; const c = UCOL[k % UCOL.length];
    const st = pr[i] ? 'done' : (i === next ? 'next' : (wip[i] ? 'wip' : (i > next && next >= 0 ? 'future' : '')));
    const fc = [...(L.focus || '').replace(/[\s＋+★、，]/g, '')]; const sym = fc.find(ch => ZYC.ALL.includes(ch)) || fc.find(ch => /[㐀-鿿]/.test(ch));
    h += `<button class="lc stone ${st}" data-n="${i}" style="left:${x / WW * 100}%;top:${y / H * 100}%;--c1:${c[0]};--c2:${c[1]};--cb:${c[2]}" aria-label="第 ${i + 1} 課 ${esc(L.title)}"><span class="stn">${i + 1}</span>${pr[i] ? '<span class="sstar">★</span>' : ''}${i === MSEL(lv, next) ? `<span class="sme"><svg viewBox="0 0 200 200"><use href="#dou"/></svg></span>` : ''}${wip[i] && !pr[i] ? '<span class="swip">上到一半</span>' : ''}<span class="stt">${esc(L.focus || L.title)}</span></button>`;
    if (sym && j < 4) { h += `<span class="mapc" style="left:${(x + 115) / WW * 100}%;top:${(y + (j % 2 ? 62 : -62)) / H * 100}%">${ZYC.svg(sym, {mood: MOODS[j], pose: POSES[j]})}</span>`; } });
  return h + '</div>'; }
function decoKids(lv) { if (!window.ZYC) return; const kid = !lv.adult;
  const icons = {course: ['ㄅ', 'wave'], games: ['ㄆ', 'jump'], math: ['ㄕ', 'wave'], videos: ['ㄇ', 'stand'], read: ['ㄊ', 'jump'], hw: ['ㄈ', 'stand'], records: ['ㄉ', 'stand']};
  $$('.nav button[data-tab]').forEach(b => { let e = b.querySelector('.zcn'); const ic = icons[b.dataset.tab]; if (b.dataset.tab === 'math') { b.classList.toggle('rd-off', !kid); if (!kid && b.getAttribute('aria-current') === 'true') { const c = $('.nav button[data-tab="course"]'); c && c.click(); } } if (b.dataset.tab === 'read') { b.classList.toggle('rd-off', !kid); if (!kid && b.getAttribute('aria-current') === 'true') { const c = $('.nav button[data-tab="course"]'); c && c.click(); } }
    if (!kid || !ic) { if (e) e.remove(); b.querySelectorAll('svg.ico').forEach(x => x.style.display = ''); return; }
    if (!e) { e = document.createElement('span'); e.className = 'zcn'; e.innerHTML = ZYC.svg(ic[0], {pose: ic[1], mood: 'happy'}); b.prepend(e); }
    b.querySelectorAll('svg.ico').forEach(x => x.style.display = 'none'); });
  const art = document.querySelector('#hero .art'); if (!art) return; art.querySelectorAll('.heroc').forEach(x => x.remove()); const tiles = $('#artA') && $('#artA').closest('g[font-family]'); if (tiles) tiles.style.display = kid ? 'none' : '';
  if (kid) { const L = lv.lessons[Math.max(0, lv.lessons.findIndex((_, i) => !prog(profiles[cur].name, lv.key)[i]))] || lv.lessons[0];
    const syms = [...(L.focus || '')].filter(c => ZYC.ALL.includes(c)); const a1 = syms[0] || 'ㄅ', a2 = syms[1] || ZYC.ALL[(ZYC.ALL.indexOf(a1) + 1) % 37];
    art.insertAdjacentHTML('beforeend', `<span class="heroc" style="left:2%;bottom:6%">${ZYC.svg(a1, {pose: 'wave', mood: 'happy'})}</span><span class="heroc" style="right:3%;bottom:10%;animation-delay:-1.4s">${ZYC.svg(a2, {pose: 'jump', mood: 'wow'})}</span>`); } }
/* ---- 拍照：把目前這一頁（課件＋畫的內容）存成圖片，放進該學生的作品集（存在這台裝置） ---- */
const snapDB = () => new Promise((ok, no) => { const r = indexedDB.open('zyxt_snaps', 1); r.onupgradeneeded = () => r.result.createObjectStore('snaps', {keyPath: 'id'}); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const snapTx = async (mode, fn) => { const db = await snapDB(); return new Promise((ok, no) => { const tx = db.transaction('snaps', mode); const st = tx.objectStore('snaps'); const r = fn(st); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => no(tx.error); }); };
let h2cP = null; const loadH2C = () => h2cP || (h2cP = new Promise((ok, no) => { if (window.html2canvas) return ok(); const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'; sc.onload = ok; sc.onerror = () => { h2cP = null; no(new Error('load')); }; document.head.appendChild(sc); }));
async function takeSnap() { const btn = $('#rSnap'); if (btn.disabled) return; btn.disabled = true; document.body.insertAdjacentHTML('beforeend', '<div id="snapFlash"></div>'); setTimeout(() => $('#snapFlash') && $('#snapFlash').remove(), 500); try { SFX.pop(); } catch (e) {}
  try { await loadH2C(); const st = $('#stage');
    const c = await html2canvas(st, {useCORS: true, backgroundColor: '#ffffff', scale: 1, width: 1280, height: 800, logging: false, imageTimeout: 4000, onclone: d => { const s2 = d.getElementById('stage'); s2.style.transform = 'none'; s2.style.left = '0'; s2.style.top = '0'; } });
    const out = document.createElement('canvas'); out.width = 1024; out.height = 640; const ox = out.getContext('2d'); ox.drawImage(c, 0, 0, 1024, 640); try { ox.drawImage($('#ink'), 0, 0, 1024, 640); } catch (e) {} // 畫的內容再疊一次，確保一定拍得到
    const L = (lvOf(S.lv).lessons || [])[S.n] || {}; const name = S.name || (profiles[cur] || {}).name || '';
    const it = {id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), name, lv: S.lv, n: S.n, page: S.page, title: S.lv === 'doc' ? (DOC ? DOC.name : '教材') : `第 ${S.n + 1} 課・${L.title || ''}`, date: new Date().toLocaleString('zh-TW', {hour12: false}), img: out.toDataURL('image/jpeg', .82)};
    await snapTx('readwrite', s3 => s3.put(it)); popCard(aImg('📸'), `存到 ${name} 的作品集了！`);
  } catch (e) { console.error('snap', e); popCard(aImg('🤔'), '拍照失敗，請再按一次'); } finally { btn.disabled = false; } }
$('#rSnap') && ($('#rSnap').onclick = takeSnap);
async function renderSnaps() { const box = $('#snapBox'); if (!box) return; const name = (profiles[cur] || {}).name;
  let all = []; try { all = (await snapTx('readonly', s3 => s3.getAll())) || []; } catch (e) {}
  const mine = all.filter(x => x.name === name).sort((a, b) => b.id.localeCompare(a.id));
  box.innerHTML = mine.length ? mine.map(x => `<button class="snapc" data-id="${x.id}"><img src="${x.img}" alt="" loading="lazy"><b>${esc(x.title)}</b><small>${esc(x.date)}</small></button>`).join('') : '<div class="empty">還沒有作品。上課時按上方的相機按鈕，就會把那一頁存到這裡。</div>';
  box.onclick = e => { const b = e.target.closest('.snapc'); if (!b) return; const x = mine.find(y => y.id === b.dataset.id); if (!x) return;
    dlg(`<h3>${esc(x.title)}</h3><p style="color:var(--soft)">${esc(x.date)}</p><img src="${x.img}" style="width:100%;border-radius:14px;margin:8px 0;border:1px solid var(--line)" alt=""><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><a class="btn pri" href="${x.img}" download="${esc(x.name)}-${esc(x.title).replace(/[\\/:*?"<>|・ ]+/g, '-')}.jpg">⬇︎ 下載</a><button class="btn" id="snapDel">刪除</button><button class="btn ghost" data-close>關閉</button></div>`);
    $('#snapDel').onclick = async () => { if (!confirm('確定刪除這張作品？')) return; await snapTx('readwrite', s3 => s3.delete(x.id)); closeDlg(); renderSnaps(); }; }; }
function renderRecords() {
  const pf = profiles[cur]; const rs = records.filter(r => r.name === pf.name).slice().reverse();
  $('#recWho').textContent = pf.name; renderSnaps();
  $('#rec').innerHTML = rs.length ? rs.map(r => { const lv = lvOf(r.lv); const L = lv.lessons[r.n] || {};
    return `<div class="rc">${L.icon ? `<img src="${IM(L.icon)}" alt="">` : '<span></span>'}<div><b>${r.lv === 'doc' ? esc(r.tt || '老師的教材') : `${esc(lv.name)} 第 ${r.n + 1} 課・${esc(L.title || '')}`}</b><div class="m">${esc(r.date)}・⭐ ${r.stars || 0}${r.stk && r.stk.length ? '・貼紙 ' + r.stk.length : ''}</div>
    <div class="sc">${Object.entries(r.sc || {}).map(([k, v]) => `<span>${esc(k)} ${'★'.repeat(v)}${'☆'.repeat(5 - v)}</span>`).join('')}</div>${r.test != null ? `<div class="m">小考 ${r.test} 分</div>` : ''}${r.hw ? `<div class="m">作業：${esc(r.hw)}</div>` : ''}${r.cm ? `<div class="cm">「${esc(r.cm)}」</div>` : ''}</div><span></span></div>`; }).join('')
    : `<div class="empty">還沒有紀錄。上完課請老師按「評分與評語」，紀錄就會出現在這裡。</div>`;
}
$('#who').onclick = e => { const b = e.target.closest('button'); if (!b) return; cur = +b.dataset.i; LS.set(ROLE === 'family19' ? 'family19cur' : 'cur', cur); homeLv = profiles[cur].lv; if (ROLE) afterLogin(); else showLogin(); };
$('#levels').onclick = e => { const b = e.target.closest('button'); if (!b) return; homeLv = b.dataset.lv; renderHome(); };
$('#grid').addEventListener('pointerover', e => { const b = e.target.closest('.stone'); if (b && e.pointerType === 'mouse') mapMove(b); });
$('#grid').onclick = e => { const b = e.target.closest('.lc'); if (!b) return; const n = +b.dataset.n; if (b.classList.contains('stone')) { mapPick(n, homeLv); mapMove(b); }
  let pg = 0; try { pg = (((JSON.parse(localStorage.getItem('zyxt_wip') || '{}')[profiles[cur].name] || {})[homeLv] || {})[n]) || 0; } catch (x) {}
  if (pg > 1 && !b.classList.contains('done')) { dlg(`<h3>${RESUME.t}</h3><p>${RESUME.p(pg)}</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:14px"><button class="btn pri" data-rs="${pg - 1}">${RESUME.go(pg)}</button><button class="btn" data-rs="0">${RESUME.new}</button></div>`);
    $$('#dlgBox [data-rs]').forEach(x => x.onclick = () => { $('#dlg').classList.add('hide'); enterRoom({role: 'solo', lv: homeLv, n, page: +x.dataset.rs}); }); return; }
  enterRoom({role: 'solo', lv: homeLv, n}); };
const RESUME = {t: '上次還沒上完喔！', p: pg => `你上次上到第 ${pg} 頁。`, go: pg => `▶ 從第 ${pg} 頁繼續`, new: '↺ 從頭開始'};
$('#levelup').onclick = e => { if (e.target.id === 'lvUp') { const li = C.findIndex(l => l.key === homeLv); homeLv = C[li + 1].key; profiles[cur].lv = homeLv; if (ROLE === 'darnell') LS.set('dlv', homeLv); else if (ROLE === 'evie') LS.set('evielv', homeLv); else if (ROLE === 'momo') LS.set('momolv', homeLv); else if (ROLE === 'family19') LS.set('family19profiles', profiles); else LS.set('profiles', profiles); burst(); SFX.win(); renderHome(); } };
$$('.nav button').forEach(b => b.onclick = () => { try { b.blur(); window.scrollTo(0, 0); } catch (e) {} $$('.nav button').forEach(x => x.setAttribute('aria-current', x === b)); $('#hero') && $('#hero').classList.toggle('hide', b.dataset.tab !== 'course'); $('#tabLib').classList.toggle('hide', b.dataset.tab !== 'course'); $('#tabCourse').classList.toggle('hide', b.dataset.tab !== 'course'); $('#tabRecords').classList.toggle('hide', b.dataset.tab !== 'records'); $('#tabHw').classList.toggle('hide', b.dataset.tab !== 'hw'); $('#tabGames') && $('#tabGames').classList.toggle('hide', b.dataset.tab !== 'games'); $('#tabVideos') && $('#tabVideos').classList.toggle('hide', b.dataset.tab !== 'videos'); $('#tabRead') && $('#tabRead').classList.toggle('hide', b.dataset.tab !== 'read'); $('#tabMath') && $('#tabMath').classList.toggle('hide', b.dataset.tab !== 'math'); if (b.dataset.tab === 'math' && window.MathZone) MathZone.renderHub($('#mzBox')); if (b.dataset.tab === 'read' && window.Reading) Reading.renderHub($('#rdBox')); if (b.dataset.tab === 'videos' && window.Videos) Videos.renderHub($('#vzBox')); if (b.dataset.tab === 'games' && window.Games) Games.renderHub($('#gzBox')); if (b.dataset.tab === 'hw') renderHw(); });
// 大人（Logan／Darnell）只看成人課程；兒童年級只留「大班」當選修的注音入門
function levelsFor(p) { if (!p) return C; if (!lvOf(p.lv).adult) return C.filter(l => !l.adult); return C.filter(l => l.adult).concat(C.filter(l => l.key === 'k').map(l => Object.assign({}, l, {elective: true}))); }
function renderHw() { const sel = $('#hwLv'); const lk = sel.value || homeLv;
  sel.innerHTML = levelsFor(profiles[cur]).map(l => `<option value="${l.key}" ${l.key === lk ? 'selected' : ''}>${esc(l.elective ? 'Elective 選修：Zhuyin ㄅㄆㄇ 入門' : l.name + '・' + l.sub)}</option>`).join('');
  const L = lvOf(lk); const pr = prog(profiles[cur].name, lk);
  { const pf = profiles[cur], hl = lvOf(pf.lv || homeLv), hp = prog(pf.name, hl.key); const done = Object.keys(hp).map(Number).sort((a, b) => a - b); const last = done.length ? done[done.length - 1] : -1; const nx = hl.lessons.findIndex((_, i) => !hp[i]);
    const recs = [last >= 0 ? [last, '剛上完，複習一下'] : null, nx >= 0 ? [nx, '下一課，先預習'] : null].filter(Boolean);
    $('#hwRec').innerHTML = recs.length ? `<div class="rec-h">推薦給${esc(pf.name)}</div><div class="rec-row">${recs.map(([n, why]) => `<button class="rec-card" data-lv="${hl.key}" data-n="${n}"><span class="rec-tag">${why}</span><b>${esc(hl.name)} 第 ${n + 1} 課</b><span>${esc(hl.lessons[n].title)}</span><i><svg class="ico"><use href="#i-print"/></svg> 列印練字單</i></button>`).join('')}</div>` : ''; }
  $('#hwGrid').innerHTML = L.lessons.map((x, n) => `<button class="hwc" data-n="${n}"><b>${n + 1}</b><span>${esc(x.title)}</span>${pr[n] ? '<em class="hw-ok">✓</em>' : ''}<i><svg class="ico"><use href="#i-print"/></svg></i></button>`).join(''); }
$('#hwLv').onchange = renderHw;
$('#hwRec') && ($('#hwRec').onclick = e => { const b = e.target.closest('.rec-card'); if (b) printSheet(b.dataset.lv, +b.dataset.n); });
$('#hwGrid').onclick = e => { const b = e.target.closest('.hwc'); if (b) printSheet($('#hwLv').value, +b.dataset.n); };
const nextOf = () => { const pr = prog(profiles[cur].name, homeLv); const n = lvOf(homeLv).lessons.findIndex((_, i) => !pr[i]); return n < 0 ? 0 : n; };
$('#goSolo').onclick = () => enterRoom({role: 'solo', lv: homeLv, n: nextOf()});
$('#goLive').onclick = () => linkDialog(profiles[cur].name, homeLv, nextOf(), true);

/* ---- 對話框 ---- */
const DLG_BI = [
 ['清除學習紀錄？','Clear learning records? 清除學習紀錄？'],
 ['這台裝置上所有人的「上過的課、上到一半、遊戲星星、老師評分」都會清掉，學生名單和錄音會保留。','This clears everyone\'s completed lessons, in-progress lessons, game stars and teacher ratings on this device. The student list and recordings are kept.<br><small>這台裝置上所有人的上課進度、遊戲星星、老師評分都會清掉，學生名單和錄音會保留。</small>'],
 ['>取消<','>Cancel 取消<'],['>清除<','>Clear 清除<'],['>知道了<','>Got it 知道了<'],['>關閉<','>Close 關閉<'],
 ['同步學習紀錄','Sync records 同步學習紀錄'],
 ['iPhone「加到主畫面的 App」和「Safari 網頁」是分開存紀錄的。<br>① 在有星星的那邊按「匯出」，存到「檔案」。<br>② 到另一邊按「匯入」，選那個檔案。<br>星星會取兩邊最高的，紀錄會合併，不會被蓋掉。','The Home Screen app and Safari keep separate records on iPhone.<br>① Where your progress is, tap Export and save to Files.<br>② On the other side, tap Import and pick that file.<br>The higher stars are kept and records merge — nothing is overwritten.<br><small>主畫面 App 和 Safari 的紀錄是分開的：先在有紀錄的那邊「匯出」，再到另一邊「匯入」。</small>'],
 ['⬇︎ 匯出紀錄','⬇︎ Export 匯出'],['⬆︎ 匯入紀錄','⬆︎ Import 匯入'],
 ['再按一下就好！','One more tap! 再按一下就好！'],
 ['iPhone 的聲音系統卡住了，重新開一次教室就能打開鏡頭和麥克風。','The iPhone audio system is stuck. Reopen the classroom to turn on camera and mic.<br><small>重新開一次教室就能打開鏡頭和麥克風。</small>'],
 ['🔄 重新打開鏡頭','🔄 Reopen camera 重新打開'],
 ['鏡頭／麥克風打不開','Camera / mic can\'t start 鏡頭／麥克風打不開'],
 ['進入教室','Join class 進入教室'],
 ['輸入家長給你的教室代碼，或直接打開家長傳的老師連結。','Enter the room code, or open the teacher link you were sent.<br><small>輸入教室代碼，或直接打開老師連結。</small>'],
 ['以老師身分進入','Join as teacher 以老師身分進入'],
];
function dlgBi(html) { try { if (!document.body.classList.contains('adult')) return html; DLG_BI.forEach(([z, e]) => { html = html.split(z).join(e); }); } catch (x) {} return html; }
function dlg(html) { html = dlgBi(html); $('#dlgBox').innerHTML = html; $('#dlg').classList.remove('hide'); }
function closeDlg() { if (typeof practiceCleanup !== 'undefined' && practiceCleanup) { const fn = practiceCleanup; practiceCleanup = null; fn(); } $('#dlg').classList.add('hide'); }
$('#dlg').onclick = e => { if (e.target.id === 'dlg' || e.target.dataset.close != null) closeDlg(); };
function copy(t, btn) { const done = () => { if (btn) { const o = btn.innerHTML; btn.textContent = '已複製 ✓'; setTimeout(() => btn.innerHTML = o, 1500); } };
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, () => fallback()); else fallback();
  function fallback() { const i = document.createElement('textarea'); i.value = t; document.body.appendChild(i); i.select(); try { document.execCommand('copy'); done(); } catch (e) {} i.remove(); } }
function linkDialog(name, lv, n, fresh) {
  if (!window.Peer) { dlg(`<h3>這個預覽版不能連線</h3><p>目前開啟的是預覽版，瀏覽器不允許它建立視訊與同步連線。正式網址架好後，按這個按鈕就會產生「老師免登入連結」。</p><p>現在可以先用「在家自己練習」試所有課程、白板、獎勵和評分。</p><div class="acts"><button class="btn pri" data-close>好</button></div>`); return; }
  const room = roomFor(rIdx(name));
  if (!room) { dlg('<h3>尚未設定教室</h3><p>請先以 Evie 帳號登入，從「開始線上課」複製老師連結；老師也可以使用「輸入教室代碼」加入。請勿使用空白教室代碼。</p><button class="btn pri" data-close>知道了</button>'); return; }
  const base = location.origin + location.pathname;
  const q = r => `${base}?room=${room}&role=${r}&name=${encodeURIComponent(name)}&lv=${lv}&n=${n}${ROLE === 'family19' ? '&familySlot=' + rIdx(name) : ''}`;
  dlg(`<h3>${esc(name)} 的線上教室</h3><p>這是 ${esc(name)} 固定的教室（代碼 <b style="font-family:var(--num);font-size:18px">${room}</b>）。老師用老師帳號登入、選「${esc(ROSTER[rIdx(name)].name)}」就會進來；也可以直接傳下面的老師連結，<b>不用登入</b>。</p>
  <div class="lnk"><b>👩‍🏫 老師連結（傳給家教）</b><input readonly value="${esc(q('teacher'))}"><div class="row"><button class="btn" data-copy="${esc(q('teacher'))}"><svg class="ico"><use href="#i-copy"/></svg>複製</button><a class="btn" href="${esc(q('teacher'))}" target="_blank" rel="noopener">我是老師，進教室</a></div></div>
  <div class="lnk"><b>🧒 學生連結（${esc(name)} 用）</b><input readonly value="${esc(q('student'))}"><div class="row"><button class="btn" data-copy="${esc(q('student'))}"><svg class="ico"><use href="#i-copy"/></svg>複製</button><button class="btn pri" id="asStudent">學生進入教室</button></div></div>
  <p style="font-size:14px">老師和學生各用自己的電腦或平板打開。上課時記得按「開鏡頭」。</p>
  <div class="acts"><button class="btn" data-close>關閉</button></div>`);
  $('#dlgBox').onclick = e => { const c = e.target.closest('[data-copy]'); if (c) copy(c.dataset.copy, c);
    if (e.target.closest('#asStudent')) { closeDlg(); history.replaceState(null, '', q('student')); enterRoom({role: 'student', room, name, lv, n}); } };
}
$('#editProfiles').onclick = () => { if (ROLE === 'family19') return;
  const row = (p, i) => `<div class="prow" data-i="${i}"><input value="${esc(p.name)}" aria-label="名字"><select aria-label="程度">${C.map(l => `<option value="${l.key}" ${l.key === p.lv ? 'selected' : ''}>${esc(l.name)}・${esc(l.sub)}</option>`).join('')}</select><button class="btn" data-del="${i}" aria-label="刪除" style="padding:0">✕</button></div>`;
  const draw = () => dlg(`<h3>編輯學生</h3><p>每位學生有自己的程度、進度和學習紀錄（存在這台裝置上）。</p><div id="prows">${profiles.map(row).join('')}</div>
    <button class="btn" id="addP">＋ 新增學生</button><div class="acts"><button class="btn" data-close>取消</button><button class="btn pri" id="saveP">儲存</button></div>`);
  draw();
  $('#dlgBox').onclick = e => {
    const read = () => $$('#prows .prow').map(r => ({name: r.querySelector('input').value.trim() || '學生', lv: r.querySelector('select').value}));
    if (e.target.id === 'addP') { profiles = read(); profiles.push({name: '新同學', lv: 'k'}); draw(); }
    const d = e.target.closest('[data-del]'); if (d && profiles.length > 1) { profiles = read(); profiles.splice(+d.dataset.del, 1); draw(); }
    if (e.target.id === 'saveP') { profiles = read(); LS.set('profiles', profiles); cur = Math.min(cur, profiles.length - 1); homeLv = profiles[cur].lv; closeDlg(); renderHome(); }
  };
};

/* ================= 音效與朗讀 ================= */
let ac, bus = null;
document.addEventListener('pointerdown', () => { try { if (ac && ac.state !== 'running') ac.resume(); } catch (e) {} }, true); // iPhone 播過語音後音效會被暫停，點一下就叫醒
/* iPhone 靜音鍵打開時，網頁音效（Web Audio）會沒聲音：改成「播放」模式，再用一段無聲音檔解鎖 */
const ZY_RESUME = (() => { try { const r = JSON.parse(sessionStorage.getItem('zyResume') || 'null'); sessionStorage.removeItem('zyResume'); return r; } catch (e) { return null; } })();
try { if (navigator.audioSession) navigator.audioSession.type = ZY_RESUME ? 'play-and-record' : 'playback'; } catch (e) {}
// iPhone：要開鏡頭前，先把所有正在播的聲音停掉、關掉音效引擎，聲音系統才切得過去
function releaseAudio() { try { speechSynthesis.cancel(); } catch (e) {} document.querySelectorAll('audio,video').forEach(m => { if (!m.srcObject) try { m.pause(); } catch (e) {} }); try { if (zyAud) zyAud.pause(); } catch (e) {} try { if (window.__unlockA) __unlockA.pause(); } catch (e) {} try { if (ac) ac.close(); } catch (e) {} ac = null; bus = null; }
// iPhone：audioSession 設成 playback（為了靜音鍵也有聲音）時，開鏡頭／麥克風會出現 InvalidStateError。
// 所以每次要開鏡頭、麥克風或錄音之前先切成 play-and-record，全部關掉後再切回 playback。
try { if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && !navigator.mediaDevices.__zyWrap) {
  const gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = async c => { try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) {}
    try { return await gum(c); } catch (e) { if (!e || e.name !== 'InvalidStateError') throw e;
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      releaseAudio(); try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (x) {} await sleep(800);
      try { return await gum(c); } catch (e2) { if (!e2 || e2.name !== 'InvalidStateError') throw e2; }
      try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (x) {} await sleep(800); return await gum(c); } };
  navigator.mediaDevices.__zyWrap = 1; } } catch (e) {}
window.zyAudioIdle = () => { try { if (navigator.audioSession && !(localStream && localStream.active)) navigator.audioSession.type = 'playback'; } catch (e) {} };
/* 開關麥克風之後，舊的音效通道會變小聲、變調：不在上課連線時整個換新的 */
window.zyAudioRenew = () => { if (conns.some(c => c.open) || (localStream && localStream.active)) return; try { if (ac) ac.close(); } catch (e) {} ac = null; bus = null; try { window.CALM && CALM.renew && CALM.renew(); } catch (e) {} };
let unlocked = false; document.addEventListener('pointerdown', () => { if (unlocked) return; unlocked = true; try { const a = window.__unlockA = new Audio('data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAADgAABm0ALCwsLCwsLDw8PDw8PDxNTU1NTU1NXV1dXV1dXW1tbW1tbW19fX19fX19jo6Ojo6Ojp6enp6enp6erq6urq6urr6+vr6+vr7Pz8/Pz8/P39/f39/f3+/v7+/v7+//////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQDaQAAAAAAAAZtL+ircQAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80DEpAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsSjAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80DEpAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsSjAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ=='); a.volume = 0.01; a.play().catch(() => {}); } catch (e) {} try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} if (window.__pendSay) { const t = __pendSay; window.__pendSay = null; setTimeout(() => speak(t), 300); } $('#tapSnd') && $('#tapSnd').remove(); }, true);
function A() { if (ac && ac.state === 'closed') { ac = null; bus = null; } ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { try { ac.resume(); } catch (e) {} } return ac; }
// iPhone（尤其加到主畫面的 web app）：音效的 AudioContext 常被系統「暫停／中斷」（播語音、切 App、開麥克風後），
// 而且只能在使用者點擊當下喚醒。所以每次點擊都檢查：沒在跑就喚醒＋播一格無聲；喚醒不了就整個重建。
function wakeAudio() { try { if (wakeAudio.bad && ac && ac.state === 'running' && !conns.some(c => c.open) && !(localStream && localStream.active)) { try { ac.close(); } catch (e) {} ac = null; bus = null; } wakeAudio.bad = false; // 回到畫面或剛播過語音：重建最保險
    const a = A(); if (a.state === 'running') return;
    const b = a.createBuffer(1, 1, 22050), src = a.createBufferSource(); src.buffer = b; src.connect(a.destination); src.start(0);
    const p = a.resume();
    setTimeout(() => { if (ac === a && a.state !== 'running') { try { a.close(); } catch (e) {} ac = null; bus = null; try { const n = A(); const s2 = n.createBufferSource(); s2.buffer = n.createBuffer(1, 1, 22050); s2.connect(n.destination); s2.start(0); } catch (e) {} } }, 250);
    return p; } catch (e) {} }
['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, wakeAudio, {capture: true, passive: true}));
document.addEventListener('visibilitychange', () => { if (!document.hidden) wakeAudio.bad = true; });
window.addEventListener('pageshow', () => { wakeAudio.bad = true; });
document.addEventListener('ended', () => { wakeAudio.bad = true; }, true); // 語音（<audio>）播完後 iPhone 常把音效靜音
function tone(f, t0, d, type = 'sine', g = .18) { if (!sndOn) return; try { const a = A(), o = a.createOscillator(), v = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g * sfxVol, t + .015); v.gain.exponentialRampToValueAtTime(.0008, t + d);
  o.connect(v).connect(a.destination); o.start(t); o.stop(t + d + .05); } catch (e) {} }
function clap() { if (!sndOn) return; try { const a = A(); const len = a.sampleRate * .06; const buf = a.createBuffer(1, len, a.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  for (let k = 0; k < 22; k++) { const s = a.createBufferSource(); s.buffer = buf; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200 + Math.random() * 1400; const g = a.createGain(); g.gain.value = .5 * sfxVol;
    s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + k * .055 + Math.random() * .04); } } catch (e) {} }
function out() { const a = A(); if (!bus) { const m = a.createGain(); m.gain.value = 1; const dl = a.createDelay(); dl.delayTime.value = .13; const fb = a.createGain(); fb.gain.value = .22; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; const wet = a.createGain(); wet.gain.value = .35;
  m.connect(a.destination); m.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(a.destination); bus = m; } return bus; } // 一點點回音，聽起來比較飽滿
function tn(f, t0, d, type = 'sine', g = .16, f2, again) { if (!sndOn) return; try { const a0 = A(); if (a0.state !== 'running' && !again) { a0.resume().then(() => tn(f, t0, d, type, g, f2, 1)).catch(() => {}); return; } const a = a0, o = a.createOscillator(), v = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .8); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g * sfxVol, t + .012); v.gain.exponentialRampToValueAtTime(.0008, t + d);
  o.connect(v).connect(out()); o.start(t); o.stop(t + d + .05); } catch (e) {} }
function nz(t0, d, f1, f2, g = .12, q = 1.2, again) { if (!sndOn) return; try { const a0 = A(); if (a0.state !== 'running' && !again) { a0.resume().then(() => nz(t0, d, f1, f2, g, q, 1)).catch(() => {}); return; } const a = a0, len = Math.floor(a.sampleRate * d), b = a.createBuffer(1, len, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < len; i++) x[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; const t = a.currentTime + t0; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + d);
  const v = a.createGain(); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g * sfxVol, t + d * .3); v.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f).connect(v).connect(out()); s.start(t); s.stop(t + d + .05); } catch (e) {} }
function sparkle(t0 = 0, n = 6) { const P = [2093, 2349, 2637, 3136, 3520, 4186]; for (let k = 0; k < n; k++) tn(P[Math.floor(Math.random() * P.length)], t0 + k * .045 + Math.random() * .03, .22, 'sine', .05); }
const OKS = [[784, 988, 1175, 1568], [659, 880, 1047, 1319], [880, 1109, 1319, 1760], [698, 880, 1047, 1397]];
const SFX = {
  ok() { const p = OKS[Math.floor(Math.random() * OKS.length)]; p.forEach((f, i) => { tn(f, i * .065, .32, 'triangle', .13); tn(f * 2, i * .065, .18, 'sine', .03); }); sparkle(.26, 5); },
  bad() { tn(392, 0, .22, 'sine', .13, 349); tn(311, .2, .36, 'sine', .13, 247); tn(196, .2, .36, 'triangle', .05); }, // 溫和的「喔喔」
  pop() { tn(520, 0, .09, 'sine', .14, 1400); nz(0, .05, 3000, 6000, .025, 2); },
  flip() { nz(0, .2, 500, 3800, .07, .8); tn(1200, .1, .06, 'sine', .03); }, // 翻頁沙沙聲
  win() { nz(0, .55, 300, 1200, .05, .6); for (let k = 0; k < 10; k++) nz(k * .05, .05, 180, 140, .09, 1.5); // 小鼓滾奏
    const m = [523, 659, 784, 1047, 784, 1047, 1319]; m.forEach((f, i) => tn(f, .55 + i * .09, .34, 'triangle', .15));
    [523, 659, 784, 1047].forEach(f => { tn(f, 1.2, 1.1, 'triangle', .07); tn(f / 2, 1.2, 1.1, 'sine', .05); }); sparkle(1.2, 10); setTimeout(clap, 1250); },
  star() { [1568, 2093, 2637, 3136, 4186].forEach((f, i) => tn(f, i * .055, .4, 'sine', .09)); sparkle(.3, 4); },
  ding() { tn(1320, 0, 1, 'sine', .16); tn(1980, .02, .7, 'sine', .06); tn(2640, .04, .4, 'sine', .03); },
  boing() { tn(300, 0, .16, 'sine', .14, 900); tn(900, .15, .22, 'sine', .1, 520); },
  bubble() { nz(0, .07, 2500, 600, .22, 3); tn(900, 0, .08, 'sine', .16, 2200); tn(1800, .05, .1, 'sine', .06, 2600); }, // 啵！
  bonk() { tn(180, 0, .14, 'triangle', .22, 90); nz(0, .06, 900, 300, .12, 2); tn(1400, .06, .12, 'sine', .07); }, // 咚！
  card() { nz(0, .09, 1800, 4200, .06, 1); tn(700, .02, .05, 'sine', .05, 1100); }, // 翻牌
  combo(n) { const b = [523, 587, 659, 784, 880, 1047, 1175, 1319][Math.min(n, 7)]; tn(b, 0, .18, 'square', .05); tn(b * 1.5, .07, .25, 'triangle', .12); tn(b * 2, .14, .3, 'sine', .07); }, // 連續答對音越來越高
  tick() { tn(1500, 0, .03, 'square', .03); },
};
let voice = null;
/* 全站語音：手機中文語音常把「嚇（ㄒㄧㄚˋ）」唸成 ㄏㄜˋ，唸之前換成同音字（恐嚇、嚇阻 除外） */
(function () { try { const ss = window.speechSynthesis; if (!ss || ss.__zyfix) return; ss.__zyfix = 1; const sp = ss.speak.bind(ss);
  ss.speak = function (u) { try { if (u && /^zh/i.test(u.lang || '') && /嚇/.test(u.text || '')) u.text = u.text.replace(/(恐)?嚇(?!阻)/g, (m, k) => k ? m : '下'); } catch (e) {} return sp(u); }; } catch (e) {} })();
window.ZHV = function () { try { const vs = speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang)); if (!vs.length) return null; const sc = v => { let s = 0; const n = v.name || ''; if (/eloquence/i.test(v.voiceURI || '') || /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i.test(n)) s -= 100; /* iPad 內建的機器人聲 */ if (/[-_]TW/i.test(v.lang)) s += 1000; /* 一定先用台灣口音 */ else if (/zh[-_]HK/i.test(v.lang)) s += 10; if (/Premium/i.test(n)) s += 60; if (/Enhanced/i.test(n)) s += 45; if (/Natural|Online/i.test(n)) s += 55; if (/Siri/i.test(n)) s += 35; if (/美佳|Mei-?Jia|Meijia|HsiaoChen|Hsiao|Yating|Hanhan/i.test(n)) s += 8; if (/Google/i.test(n)) s += 6; if (v.localService === false && /Google/i.test(n)) s += 2; if (/compact/i.test(v.voiceURI || '')) s -= 10; return s; }; return vs.slice().sort((x, y) => sc(y) - sc(x))[0]; } catch (e) { return null; } };
function pickVoice() { if (!window.speechSynthesis) return; voice = window.ZHV(); }
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
let spkT = 0;
const SYMV = new Set('玻坡摸佛得特訥勒哥科喝雞七西知吃詩日資疵思衣烏迂啊喔鵝耶哀欸凹歐安恩骯嗡兒'); function isSymSay(t) { const c = [...String(t).replace(/[\s，、→]/g, '')]; return c.length > 0 && c.length <= 3 && c.every(x => SYMV.has(x)); }
let zyAud = null; function playZy(t, el) { const cs = [...String(t).replace(/[\s，、→]/g, '')]; if (!window.ZYA || !cs.every(c => ZYA[c])) return false; try { if (window.speechSynthesis) ownCancel(); if (zyAud) zyAud.pause(); let i = 0; if (el) el.classList.add('speaking'); const nx = () => { if (i >= cs.length) { if (el) el.classList.remove('speaking'); return; } const a = zyAud = (window.__unlockA || new Audio()); a.loop = false; a.src = ZYA[cs[i++]]; a.volume = sfxVol; a.onended = () => setTimeout(nx, 180); a.onerror = () => { if (el) el.classList.remove('speaking'); speak2(t, el); }; a.play().catch(() => { if (el) el.classList.remove('speaking'); speak2(t, el); }); }; nx(); return true; } catch (e) { return false; } }
const ownCancel = () => { window.__ownSay = 1; try { speechSynthesis.cancel(); } finally { window.__ownSay = 0; } }; // 教室自己的朗讀：不用再轉送給對方（見下面「一起上課」）
function speak(t, el) { if (sfxVol < .05 && !speak.warned) { speak.warned = 1; try { popCard(aImg('🔇'), '「音效朗讀」音量是 0%，往右拉就有聲音'); } catch (e) {} } if (window.USE_ZYA && sndOn && t && isSymSay(t) && playZy(t, el)) return; if (!sndOn || !window.speechSynthesis || !t) return; try { if (!voice) pickVoice(); const busy = speechSynthesis.speaking || speechSynthesis.pending; if (busy) ownCancel(); clearTimeout(spkT); spkT = setTimeout(() => speak2(t, el), busy ? 120 : 0); } catch (e) {} }
function speak2(t, el) { try { speechSynthesis.resume(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; if (voice) u.voice = voice;
  u.rate = isSymSay(t) ? (window.ADULT ? .5 : .42) : (window.ADULT ? .82 : .62); if (isSymSay(t)) { u.text = [...t.replace(/[\s，、→]/g, '')].join('，'); u.pitch = 1.05; } u.volume = sfxVol; u.__own = 1; if (el) { el.classList.add('speaking'); u.onend = u.onerror = () => el.classList.remove('speaking'); } speechSynthesis.speak(u); clearTimeout(speak2.wd); speak2.wd = setTimeout(() => { try { if (speechSynthesis.speaking || speechSynthesis.pending) { ownCancel(); if (el) el.classList.remove('speaking'); } } catch (e) {} }, Math.max(9000, 4000 + t.length * 700)); } catch (e) {} }

/* ================= 特效 ================= */
function burst(n = 70) { const fx = $('#fx'); const cols = ['#FF5B4A', '#FFC63A', '#21B07A', '#3D8BFD', '#8A5CF6', '#FF8AC4'];
  for (let i = 0; i < n; i++) { const d = document.createElement('i'); const s = 8 + Math.random() * 10;
    d.style.cssText = `position:absolute;left:${Math.random() * 100}%;top:-20px;width:${s}px;height:${s * .6}px;background:${cols[i % 6]};border-radius:2px`;
    fx.appendChild(d); const dx = (Math.random() - .5) * 300;
    d.animate([{transform: 'translate(0,0) rotate(0)'}, {transform: `translate(${dx}px,${innerHeight + 40}px) rotate(${Math.random() * 900}deg)`}], {duration: 1600 + Math.random() * 1400, easing: 'cubic-bezier(.2,.6,.4,1)'}).onfinish = () => d.remove(); } }
function popCard(img, text) { const fx = $('#fx'); const c = document.createElement('div');
  c.style.cssText = 'position:absolute;left:50%;top:44%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:clamp(14px,3vw,26px) clamp(18px,4vw,40px);border-radius:clamp(20px,4vw,32px);background:#fff;box-shadow:0 30px 80px -20px rgba(0,0,0,.45);font:900 clamp(18px,4.4vw,44px)/1.25 var(--ui);color:var(--ink);max-width:min(1000px,86vw);width:max-content;text-align:center;white-space:normal';
  const zt = !window.ADULT && window.UIZY && window.UIZY[text];
  c.innerHTML = `<img src="${img}" style="width:clamp(56px,15vw,150px);height:clamp(56px,15vw,150px)" alt="" onerror="${GFB[img] && !/undefined/.test(GFB[img]) ? `this.onerror=function(){this.style.display='none'};this.src='${GFB[img]}'` : `this.style.display='none'`}">` + (zt ? `<span class="ptiles">${zt.map(([ch, z]) => z ? `<span class="pt"><span class="pc">${ch}</span>${Sl.zyHTML(z)}</span>` : `<span class="pp">${esc(ch)}</span>`).join('')}</span>` : `<span>${esc(text)}</span>`); fx.appendChild(c);
  c.animate([{transform: 'translate(-50%,-50%) scale(.3) rotate(-8deg)', opacity: 0}, {transform: 'translate(-50%,-50%) scale(1.08) rotate(2deg)', opacity: 1, offset: .25}, {transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .8}, {transform: 'translate(-50%,-60%) scale(.9)', opacity: 0}], {duration: 1900, easing: 'ease-out'}).onfinish = () => c.remove(); }
function flyStar() { const r = $('#starImg').getBoundingClientRect(); const s = document.createElement('img'); s.src = sImg('⭐');
  s.style.cssText = 'position:absolute;width:90px;height:90px;left:50%;top:50%'; $('#fx').appendChild(s);
  s.animate([{transform: 'translate(-50%,-50%) scale(1.4)'}, {transform: `translate(${r.left - innerWidth / 2}px,${r.top - innerHeight / 2}px) scale(.35)`}], {duration: 900, easing: 'cubic-bezier(.5,-.3,.6,1)'}).onfinish = () => s.remove(); }

/* ================= 教室狀態 ================= */
const S = {role: 'solo', room: '', name: '', lv: 'k', n: 0, page: 0, pages: [], ps: {}, ink: {}, stars: 0, stk: [], follow: true, lock: false, tool: 'hand', color: '#22263A', size: 1, fs: 48, stamp: '🌟', timerEnd: 0};
window.ANN = 'zy';
const COLORS = ['#22263A', '#F0514C', '#FF8A3D', '#FFC63A', '#21B07A', '#3D8BFD', '#8A5CF6'];
const SIZES = [4, 8, 16];
const isT = () => S.role === 'teacher' || S.role === 'solo';
const PRAISE = [['好棒！', '👍', 1], ['太厲害了！', '🏆', 1], ['答對了！', '✅', 1], ['好聰明！', '💡', 1], ['寫得真漂亮！', '✏️', 1], ['很專心！', '🌟', 1], ['念得很棒！', '📖', 1], ['聲音好好聽！', '🎤', 1], ['加油加油！', '🔥', 0], ['再試一次', '🙌', 0]];
const PRAISE_EN = {'好棒！': 'Great job!', '太厲害了！': 'Awesome!', '答對了！': 'Correct!', '好聰明！': 'So smart!', '寫得真漂亮！': 'Beautiful writing!', '很專心！': 'Great focus!', '念得很棒！': 'Great reading!', '聲音好好聽！': 'Lovely voice!', '加油加油！': 'You can do it!', '再試一次': 'Try again'};

function enterRoom(o) { window.__lastRoom = {...o};
  Object.assign(S, {role: o.role, room: o.room || '', name: o.name || profiles[cur].name, page: 0, ps: {}, ink: {}, stars: 0, stk: [], test: null, hw: ''});
  $('#home').classList.add('hide'); $('#room').classList.remove('hide');
  $$('.tonly').forEach(e => e.classList.toggle('hide', !isT()));
  $('#rHand').classList.toggle('hide', S.role !== 'student');
  $('#localNm').textContent = S.role === 'teacher' ? `${LS.get('tname', '老師')}（我）` : `${S.name}（我）`;
  $('#remoteNm').textContent = S.role === 'teacher' ? S.name : '老師'; $('#volLbl').textContent = S.role === 'teacher' ? '學生音量' : '老師音量';
  $('#starImg').src = sImg('⭐');
  $('#praise').innerHTML = PRAISE.map(([t, e]) => `<button data-p="${t}"><img src="${sImg(e)}" alt="">${t}</button>`).join('') +
    `<button data-star="1"><img src="${sImg('⭐')}" alt="">＋1 星</button><button data-star="-1"><img src="${sImg('⭐')}" alt="" style="filter:grayscale(1)">－1 星</button>`;
  $('#praisePanel').insertAdjacentHTML('beforeend', $('#rewardStk') ? '' : `<h4 style="margin-top:12px" id="rewardStk">送貼紙</h4><div class="stk" id="stkGrid">${['🦄', '🐼', '🦖', '🍭', '🌈', '🚀', '👑', '🍓', '🐶', '🐱', '🍩', '🎈'].map(e => `<button data-g="${e}"><img src="${sImg(e)}" alt=""></button>`).join('')}</div>`);
  loadLesson(o.lv, o.n, false, o.page || 0);
  document.body.classList.toggle('is-solo', S.role === 'solo'); $('#room').classList.toggle('stu', S.role === 'student'); if (window.CP) setTimeout(CP.warm, 1500);
  if (S.role !== 'solo') { startNet(); if (!MED.mic && !window.__medAsked) { window.__medAsked = 1; setTimeout(() => { if (!MED.mic && S.role !== 'solo' && !$('#room').classList.contains('hide')) mediaDlg(false); }, 900); } } else { stopCam(); setConn('自己練習・家長模式', false); }
  sizeStage(); if (LS.get('big', false) && matchMedia('(orientation:landscape) and (max-height:520px)').matches) setTimeout(() => setFocus(true), 80);
}
function okLesson(lv, n) { if (lv === 'doc') return true; try { const L = C.find(l => l.key === lv); return !!(L && L.lessons && L.lessons[+n]); } catch (e) { return false; } }
function loadLesson(lv, n, send = true, page = 0) {
  if (window.CP) CP.closeAll(false);
  if (lv === 'doc') return loadDocPages(n, send, page);
  S.lv = lv; S.n = n; const L = lvOf(lv); theme(L); window.ANN = L.adult ? 'py' : 'zy'; window.ADULT = !!L.adult;
  const pool = L.lessons.flatMap(x => x.w).filter(w => w.t.some(t => t[1]));
  S.pages = Sl.build(L, L.lessons[n], n, pool); S.ps = {}; S.ink = {}; S.test = null; S.hw = ''; S.page = Math.min(page, S.pages.length - 1);
  $('#rTitle').textContent = `第 ${n + 1} 課・${L.lessons[n].title}`; $('#rSub').textContent = `${L.name}・${L.sub}`;
  $('#rZy').textContent = L.adult ? 'Pīn' : 'ㄅ'; document.body.classList.remove('nozy'); $('#rZy').setAttribute('aria-pressed', 'true');
  if (window.CP && CP.xLoad) CP.xLoad(page); renderPage(); if (send) { net({t: 'go', lv, n, page: S.page}); if (window.CP && CP.xSend) CP.xSend(); }
}
function renderPage() {
  if (S.role !== 'teacher' && S.lv !== 'doc' && S.name) { try { const W = JSON.parse(localStorage.getItem('zyxt_wip') || '{}'); const a = W[S.name] = W[S.name] || {}; const b = a[S.lv] = a[S.lv] || {}; b[S.n] = Math.max(b[S.n] || 0, S.page + 1); localStorage.setItem('zyxt_wip', JSON.stringify(W)); } catch (e) {} }
  const pg = S.pages[S.page]; const st = S.ps[S.page] = S.ps[S.page] || {};
  $('#slide').innerHTML = pg.render(st); document.body.classList.toggle('on-write', pg.kind === 'write'); if (pg.mount) pg.mount($('#slide'), st, WR);
  if (pg.kind === 'end') fillEnd();
  $('#dots').innerHTML = S.pages.map((p, i) => `<button aria-current="${i === S.page}" data-i="${i}" title="${esc(p.title || p.kind)}"></button>`).join('');
  $('#pgN').textContent = `${S.page + 1} / ${S.pages.length}`; $('#prevBtn').disabled = S.page === 0; $('#nextBtn').disabled = S.page === S.pages.length - 1;
  if ($('#rDoc')) $('#rDoc').style.display = isT() ? '' : 'none';
  selItem = null; if ($('#selDel')) $('#selDel').style.display = 'none'; setTool(pg.tool); drawInk();
}
function fillEnd() {
  const r = records.filter(r => r.name === S.name && r.lv === S.lv && r.n === S.n).pop(); const box = $('#endFb'); if (!box) return;
  box.innerHTML = (S.stk.length ? `<div>${S.stk.map(e => `<img src="${sImg(e)}" style="width:56px;height:56px" alt="">`).join('')}</div>` : '') +
    `<div>⭐ × ${S.stars}${S.test != null ? `　小考 ${S.test} 分` : ''}</div>` + (r ? `<div class="s">${'★'.repeat(Math.round(avg(r.sc)))}</div>${r.cm ? `<div>老師說：「${esc(r.cm)}」</div>` : ''}` : '');
}
const avg = sc => { const v = Object.values(sc || {}); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
function writeDoneOK() { const pg = S.pages[S.page]; if (!pg || pg.kind !== 'write' || !pg.items || lvOf(S.lv).adult) return true; if (window.WRSKIP && WRSKIP.has(pg.items)) return true; const w = (S.ps[S.page] || {}).wr || {}; const d = Object.assign({}, (window.WRDONE && WRDONE.get(pg.items)) || {}, w.done || {}), fr = w.freeItems || {};
  const left = pg.items.map((x, k) => k).filter(k => !d[k + ':write'] && !fr[k]); if (!left.length) return true; const k0 = left[0], step = d[k0 + ':trace'] ? '自己寫' : '描寫';
  const ad = lvOf(S.lv).adult; popCard(aImg('✏️'), ad ? `“${pg.items[k0].t}” isn't finished yet!` : `「${pg.items[k0].t}」還要「${step}」喔！`); SFX.boing(); $$(`.wr-modes [data-act="wm:${d[k0 + ':trace'] ? 'write' : 'trace'}"], .wr-skip`).forEach(b => { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }); return false; }
function closeClassBook() { try { const o = document.getElementById('rdOv'); if (window.__rdClass && o && o.classList.contains('on') && window.Reading) { window.__rdRemote = 1; try { Reading.close(); } finally { window.__rdRemote = 0; } } } catch (e) {} }
function openClassBook(id) { if (!window.Reading) return; if (S.role === 'solo' || !S.role || $('#room').classList.contains('hide')) { Reading.openBook(id); return; }
  if (window.__clsBook === id && document.querySelector('#rdOv.on')) return; if (S.role === 'student' && S.follow && conns.some(c => c.open)) { net({t: 'cpr', k: 'book', id}); return; } if (window.CP) CP.closeAll(false);
  window.__clsBook = id; net({t: 'book', id}); window.__rdRemote = 1; window.__rdHost = document.getElementById('stage'); window.__rdClass = 1; try { Reading.openBook(id); } finally { window.__rdRemote = 0; } if (window.CP) { S.ink.bk = []; CP.sync(); } }
window.openClassBook = openClassBook;
function go(i, send = true) { if (i < 0 || i >= S.pages.length) return; if (send && i > S.page && S.role !== 'teacher' && !writeDoneOK()) return; if (send && S.role === 'student' && (S.lockClick || S.follow)) { popCard(aImg('🙌'), '老師會幫你翻頁喔'); return; } if (window.CP) CP.closeAll(false); else closeClassBook(); S.page = i; renderPage(); SFX.flip(); if (S.pages[i].kind === 'add' && window.CP && CP.xGo) CP.xGo(S.pages[i].x);
  if (S.pages[i].kind === 'end' && S.role !== 'teacher' && (S.test != null || !S.pages.some(p => p.kind === 'test') || lvOf(S.lv).adult)) markDone(S.name, S.lv, S.n, Math.max(1, prog(S.name, S.lv)[S.n] || 0));
  if (send && S.follow) net({t: 'pg', page: i}); }
$('#prevBtn').onclick = () => go(S.page - 1); $('#nextBtn').onclick = () => go(S.page + 1);
$('#dots').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
document.addEventListener('pointerdown', () => { try { if (window.speechSynthesis && !window.__warm) { window.__warm = 1; pickVoice(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } A(); } catch (e) {} }, {once: true, capture: true});
document.addEventListener('keydown', e => { if ($('#room').classList.contains('hide') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return; if (window.CP && CP.keys(e)) { e.preventDefault(); return; }
  const nx = e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === '>' || e.key === '.' || e.key === '。', pv = e.key === 'ArrowLeft' || e.key === 'PageUp' || e.key === '<' || e.key === ',' || e.key === '，';
  if (nx) { e.preventDefault(); go(S.page + 1); } else if (pv) { e.preventDefault(); go(S.page - 1); } });

/* ---- 課件互動 ---- */
$('#slide').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return;
  if (S.role === 'student' && S.lockClick) { popCard(aImg('🙌'), '先聽老師說喔'); return; }
  const a = b.dataset.act.split(':'); if (a.length > 2) a[1] = a.slice(1).join(':');
  if (a[0] === 'say') { b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce'); net({t: 'say', x: a[1]}); setTimeout(() => { try { speak(a[1], b); } catch (e) {} }, 30); return; }
  if (a[0] === 'print') { printSheet(); return; }
  if (a[0] === 'hw') { const t = ($('#hwText') || {}).value || ''; if (!t.trim()) return; S.hw = t.trim(); net({t: 'hw', x: S.hw, name: S.name}); chatMsg(S.name, '交作業：' + S.hw, true); popCard(aImg('✅'), lvOf(S.lv).adult ? 'Sent!' : '作業交出去囉！'); SFX.star(); return; }
  if (a[0] === 'score') { if (isT()) scoreDlg(); else net({t: 'chat', name: S.name, x: '老師，請幫我評分 🙋'}); return; }
  if (a[0] === 'endGame' && window.Games) { const f = [...(lvOf(S.lv).lessons[S.n].focus || '')].find(c => /[ㄅ-ㄩ]/.test(c)); const gs = Games.list(); const g = (f && gs.find(x => x.g.s.includes(f) && x.t.k === 'listen')) || gs.find(x => f && x.g.s.includes(f)) || gs[0]; if (g) Games.open(g.id); return; }
  if (a[0] === 'endStory' && window.Reading) { openClassBook(a[1]); return; }
  if (a[0] === 'endVid' && window.Videos) { const f = [...(lvOf(S.lv).lessons[S.n].focus || '')].find(c => /[ㄅ-ㄩ]/.test(c)); if (f) Videos.play(f); return; }
  if (a[0] === 'nextLesson' && S.role === 'student' && S.follow) { popCard(aImg('🙌'), lvOf(S.lv).adult ? 'Your teacher will take you there' : '老師會帶你去下一課喔'); return; }
  if (a[0] === 'nextLesson' && S.lv === 'doc') { const b = S.back || [S.prevLv || 'k', 0]; loadLesson(b[0], b[1]); return; }
  if (a[0] === 'nextLesson') { const L = lvOf(S.lv); if (S.n < 39) loadLesson(S.lv, S.n + 1); else { const li = C.indexOf(L); if (C[li + 1]) loadLesson(C[li + 1].key, 0); } return; }
  applyAct(S.page, a, true);
});
function applyAct(page, a, mine) {
  const pg = S.pages[page]; if (!pg || !pg.act) return; const st = S.ps[page] = S.ps[page] || {};
  const fx = pg.act(st, a) || {}; if (mine) net({t: 'act', page, a});
  if (page === S.page) { if (pg.update) pg.update($('#slide'), st, a, fx, mine, WR); else $('#slide').innerHTML = pg.render(st); }
  if (fx.ok) SFX.ok(); if (fx.bad) SFX.bad(); if (fx.pop) SFX.pop();
  if (fx.win) { SFX.win(); burst(); addStars(1, false); }
  if (fx.test != null) { S.test = fx.test; }
  if (fx.speak) setTimeout(() => speak(fx.speak), fx.ok ? 350 : 0);
  if (fx.speakNext && pg.say) setTimeout(() => speak(pg.say(st)), 300);
  if (fx.after && mine) setTimeout(() => applyAct(page, [fx.after], true), 1100);
}
const WRFX = {win: () => { SFX.win(); burst(); addStars(1, false); }, mistake: () => SFX.bad()};
const WR = {act: a => applyAct(S.page, a, true), win: () => { WRFX.win(); net({t: 'wfx', k: 'win'}); }, mistake: () => { WRFX.mistake(); net({t: 'wfx', k: 'mistake'}); }};
window.__canWrite = () => !(S.role === 'student' && (S.lockClick || S.lock));
function addStars(d, send) { S.stars = Math.max(0, S.stars + d); $('#starN').textContent = S.stars; if (d > 0) { flyStar(); SFX.star(); } if (send) net({t: 'star', d}); }

/* ---- 獎勵 ---- */
function praise(t, send) { const p = PRAISE.find(x => x[0] === t); if (!p) return; const adult = lvOf(S.lv).adult;
  popCard(aImg(p[1]), adult ? `${t} ${PRAISE_EN[t]}` : t); if (p[2]) { SFX.win(); burst(40); setTimeout(() => addStars(1, false), 700); } else SFX.boing();
  setTimeout(() => speak(t.replace('！', '')), 250); if (send) net({t: 'praise', x: t}); }
function gift(e, send) { S.stk.push(e); popCard(aImg(e), lvOf(S.lv).adult ? 'A sticker for you!' : '送你一張貼紙！'); SFX.star(); burst(30); if (send) net({t: 'gift', e}); if (S.pages[S.page].kind === 'end') fillEnd(); }
$('#praise').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) praise(b.dataset.p, true); if (b.dataset.star) addStars(+b.dataset.star, true); };
$('#praisePanel').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) gift(b.dataset.g, true); });

/* ---- 評分 ---- */
function scoreDlg() {
  const adult = lvOf(S.lv).adult; const cats = adult ? ['Pronunciation', 'Listening', 'Reading', 'Writing'] : ['發音', '認讀', '書寫', '專心'];
  const quick = adult ? ['Great pronunciation!', 'Watch your tones', 'Excellent effort', 'Practice the new words 3×', 'Very fluent today'] : ['發音很清楚', '聲調要再練習', '寫字好工整', '注意筆順', '上課很專心', '回家每天唸三遍', '進步好多！'];
  const sc = {};
  dlg(`<h3>${adult ? 'Feedback' : '評分與評語'}・${esc(S.name)}</h3><p>${esc(lvOf(S.lv).name)} ${S.lv === 'doc' ? `「${esc(DOC ? DOC.name : '教材')}」` : `第 ${S.n + 1} 課「${esc(lvOf(S.lv).lessons[S.n].title)}」`}${S.test != null ? `・小考 ${S.test} 分` : ''}</p>${S.hw ? `<div class="lnk"><b>學生作業</b><div style="font-family:var(--kai);font-size:18px">${esc(S.hw)}</div></div>` : ''}
  <div class="score">${cats.map(c => `<div class="row"><b>${c}</b><div class="rate" data-c="${c}">${[1, 2, 3, 4, 5].map(i => `<button data-v="${i}">★</button>`).join('')}</div></div>`).join('')}</div>
  <div class="field"><b>${adult ? 'Comment' : '老師的話'}</b><div class="qc">${quick.map(q => `<button data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div><textarea id="cm" rows="3" placeholder="${adult ? 'Write a note…' : '寫給學生的話…'}"></textarea></div>
  <div class="acts"><button class="btn" data-close>取消</button><button class="btn pri" id="saveScore">${adult ? 'Save & send' : '送出評分'}</button></div>`);
  $('#dlgBox').onclick = e => { const r = e.target.closest('.rate button'); if (r) { const c = r.parentNode.dataset.c; sc[c] = +r.dataset.v; [...r.parentNode.children].forEach((b, i) => b.classList.toggle('on', i < sc[c])); SFX.pop(); }
    const q = e.target.closest('[data-q]'); if (q) { const t = $('#cm'); t.value = (t.value ? t.value + '，' : '') + q.dataset.q; }
    if (e.target.id === 'saveScore') { const miss = cats.filter(c => !sc[c]); if (miss.length) { popCard(aImg('⭐'), adult ? 'Tap the stars first' : `請先幫「${miss[0]}」選星星`); SFX.boing(); return; } const rec = {name: S.name, lv: S.lv, n: S.n, ...(S.lv === 'doc' ? {tt: DOC ? DOC.name : ''} : {}), date: new Date().toLocaleDateString('zh-TW'), sc, cm: $('#cm').value.trim(), stars: S.stars, stk: S.stk.slice(), test: S.test, hw: S.hw};
      saveRecord(rec); net({t: 'score', rec}); closeDlg(); praise('好棒！', true); } };
}
function saveRecord(rec) { records.push(rec); LS.set('records', records); markDone(rec.name, rec.lv, rec.n, Math.max(1, Math.round(avg(rec.sc)))); if (S.pages[S.page] && S.pages[S.page].kind === 'end') fillEnd(); }
$('#tScore').onclick = scoreDlg;

/* ================= 白板 ================= */
const cv = $('#ink'), ctx = cv.getContext('2d'); cv.width = 2560; cv.height = 1600;
const imgCache = {}; const getImg = k => { if (!imgCache[k]) { const i = new Image(); i.onload = drawInk; i.src = IM(k); imgCache[k] = i; } return imgCache[k]; };
let live = {};
const IP = () => window.CP ? CP.inkPage() : S.page; const items = () => { const p = IP(); return S.ink[p] = S.ink[p] || []; };
function drawItem(it) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ctx.fillStyle = it.c; ctx.lineWidth = it.w;
  if (it.k === 'hl') { ctx.globalAlpha = .35; ctx.lineWidth = it.w * 3.5; ctx.lineCap = 'butt'; }
  const p = it.p || [];
  if (it.k === 'pen' || it.k === 'hl') { if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], it.w / 2, 0, 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my); } const l = p[p.length - 1]; ctx.lineTo(l[0], l[1]); ctx.stroke(); } }
  else if (it.k === 'line' && p.length > 1) { ctx.beginPath(); ctx.moveTo(...p[0]); ctx.lineTo(...p[1]); ctx.stroke(); }
  else if (it.k === 'rect' && p.length > 1) { ctx.strokeRect(p[0][0], p[0][1], p[1][0] - p[0][0], p[1][1] - p[0][1]); }
  else if (it.k === 'circle' && p.length > 1) { ctx.beginPath(); ctx.ellipse((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2, Math.abs(p[1][0] - p[0][0]) / 2, Math.abs(p[1][1] - p[0][1]) / 2, 0, 0, 7); ctx.stroke(); }
  else if (it.k === 'text') { ctx.font = `700 ${it.sz}px "LXGW WenKai TC", "Noto Sans TC", serif`; ctx.textBaseline = 'middle'; String(it.t).split('\n').forEach((l, i) => ctx.fillText(l, it.x, it.y + (i + .5) * it.sz * 1.3)); }
  else if (it.k === 'stamp' && it.g) { /* 動態貼圖畫在上層的 <img>，見 syncGifs */ }
  else if (it.k === 'stamp') { const im = getImg(it.s); if (im.complete && im.naturalWidth) ctx.drawImage(im, it.x - it.sz / 2, it.y - it.sz / 2, it.sz, it.sz); }
  ctx.restore();
}
function drawInk() { syncGifs(); ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, 1280, 800); items().forEach(drawItem); Object.values(live).forEach(it => it.page === IP() && drawItem(it));
  if (selItem && items().includes(selItem)) { const b = boxOf(selItem); ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = '#3D8BFD'; ctx.lineWidth = 2; ctx.strokeRect(b[0] - 8, b[1] - 8, b[2] - b[0] + 16, b[3] - b[1] + 16); ctx.restore(); } }
const canDraw = () => !(S.role === 'student' && S.lock);
function setTool(t) { S.tool = t; if (t !== 'eraser') erRing(null); $$('#tbar [data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === t)); cv.classList.toggle('pass', t === 'hand');
  cv.style.cursor = t === 'eraser' ? 'grab' : t === 'move' ? 'move' : t === 'text' ? 'text' : 'crosshair'; $('#stampPop') && $('#stampPop').classList.toggle('hide', t !== 'stamp'); }
$('#swatches').innerHTML = COLORS.map(c => `<button class="sw" style="background:${c}" data-c="${c}" aria-pressed="${c === S.color}" aria-label="顏色"></button>`).join('');
$('#swatches').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; S.color = b.dataset.c; $$('.sw').forEach(x => x.setAttribute('aria-pressed', x === b)); if (S.tool === 'hand' || S.tool === 'eraser') setTool('pen'); };
const FS = [32, 48, 64, 88], FSN = ['小', '中', '大', '特大'];
$('#fsBtn').onclick = () => { S.fs = FS[(FS.indexOf(S.fs) + 1) % FS.length]; $('#fsBtn').textContent = '字 ' + FSN[FS.indexOf(S.fs)]; const e = document.querySelector('.ink-txt'); if (e) e.style.fontSize = S.fs + 'px'; };
$('#fsBtn').onmousedown = e => e.preventDefault();
if (document.fonts) document.fonts.ready.then(drawInk);
$('#sizeBtn').onclick = () => { S.size = (S.size + 1) % 3; $('#sizeDot').setAttribute('r', [2.5, 4.5, 7][S.size]); if (S.tool === 'eraser') { const r = cv.getBoundingClientRect(); erRing({clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, flash: 1}); } };
// 橡皮擦：畫面上顯示一個跟橡皮擦一樣大的圓圈，換大小時看得出來
function erRing(e) { let g = $('#erRing'); if (S.tool !== 'eraser' || !e) { if (g) g.style.display = 'none'; return; }
  if (!g) { document.body.insertAdjacentHTML('beforeend', '<div id="erRing" style="position:fixed;pointer-events:none;z-index:60;border:2.5px dashed #e8590c;background:rgba(255,255,255,.35);border-radius:50%;transform:translate(-50%,-50%);display:none"></div>'); g = $('#erRing'); }
  const rc = cv.getBoundingClientRect(), d = ER[S.size] * 2 * rc.width / 1280; g.style.width = g.style.height = d + 'px'; g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; g.style.display = 'block';
  clearTimeout(erRing.t); if (e.flash) erRing.t = setTimeout(() => { g.style.display = 'none'; }, 900); }
cv.addEventListener('pointerleave', () => { const g = $('#erRing'); if (g) g.style.display = 'none'; });
$('#tbar').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) setTool(b.dataset.tool); });
document.body.insertAdjacentHTML('beforeend', `<div id="stampPop" class="hide"><div class="sp-h">點選貼圖，再點白板貼上；用「移動」工具可以拖曳</div><input id="spQ" type="search" placeholder="搜尋動態貼圖：拍手、恐龍、cat…" autocomplete="off"><div id="spGrid"></div></div>`);
function stampGrid() { const q = $('#spQ').value; const g = window.GIFS ? GIFS.search(q).slice(0, q ? 60 : 36) : [];
  const svgU = cp => `https://fonts.gstatic.com/s/e/notoemoji/latest/${cp}/emoji.svg`;
  $('#spGrid').innerHTML = (q ? '' : `<div class="sp-t">貼圖</div>` + Object.keys(STK).slice(0, 27).map(e => `<button data-s="${e}"${S.stamp === e ? ' class="on"' : ''}><img src="${sImg(e)}" alt=""></button>`).join('')) +
    `<div class="sp-t">會動的貼圖${q ? `（${g.length}）` : ''}</div>` + (g.length ? g.map(x => `<button data-s="gif:${x.cp}" title="${esc(x.zh.split(' ')[0])}"${S.stamp === 'gif:' + x.cp ? ' class="on"' : ''}><img src="${svgU(x.cp)}" loading="lazy" alt=""><i>GIF</i></button>`).join('') : `<div class="sp-none">找不到，換個詞試試（例如：開心、動物、好棒）</div>`); }
stampGrid(); $('#spQ').oninput = stampGrid;
$('#stampPop').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; S.stamp = b.dataset.s; $$('#stampPop [data-s]').forEach(x => x.classList.toggle('on', x === b)); if (/^gif:/.test(S.stamp)) { const pv = $('#spPv') || document.createElement('img'); pv.id = 'spPv'; pv.src = GIFS.url(S.stamp.slice(4)); $('#stampPop').appendChild(pv); setTimeout(() => pv.remove(), 1600); } };
function syncGifs() { const st = $('#stage'); if (!st) return; let L = $('#gifL'); if (!L) { L = document.createElement('div'); L.id = 'gifL'; st.appendChild(L); }
  const want = items().filter(it => it.k === 'stamp' && it.g); const ids = new Set(want.map(it => it.id));
  [...L.children].forEach(el => { if (!ids.has(el.dataset.id)) el.remove(); });
  want.forEach(it => { let el = L.querySelector(`[data-id="${CSS.escape(String(it.id))}"]`); if (!el) { el = document.createElement('img'); el.dataset.id = it.id; el.alt = ''; el.onerror = () => { el.onerror = null; el.src = it.s.replace('/512.gif', '/emoji.svg'); }; el.src = it.s; L.appendChild(el); }
    el.style.cssText = `left:${it.x - it.sz / 2}px;top:${it.y - it.sz / 2}px;width:${it.sz}px;height:${it.sz}px`; }); }
const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1280), Math.round((e.clientY - r.top) / r.height * 800)]; };
let drawing = null, lastSend = 0, drawPid = null; // 只認第一個下筆的手指／筆，手掌和第二根手指不會插進來
cv.addEventListener('pointerdown', e => {
  { const u = document.elementsFromPoint(e.clientX, e.clientY).map(el => el.closest && el.closest('[data-pass]')).find(Boolean); if (u) { e.preventDefault(); u.click(); return; } } // 畫筆模式也能按「畫好了」
  if (S.tool === 'hand') return; if (!canDraw()) { popCard(aImg('✏️'), '老師暫時鎖住畫筆'); return; }
  e.preventDefault(); if (drawing && drawPid !== e.pointerId) return; drawPid = e.pointerId; const p = pt(e);
  const hitIt = (S.tool === 'text' || S.tool === 'stamp' || S.tool === 'move') ? hitItem(p) : null;
  if (hitIt && (isT() || hitIt.by === myId || document.body.classList.contains('is-solo'))) { selItem = hitIt; drawing = {move: hitIt, dx: p[0] - hitIt.x, dy: p[1] - hitIt.y, moved: false}; try { cv.setPointerCapture(e.pointerId); } catch (x) {} showSel(); return; }
  if (selItem) { selItem = null; showSel(); }
  if (S.tool === 'move') return;
  if (S.tool === 'text') return textAt(p);
  if (S.tool === 'stamp') { const gf = /^gif:/.test(S.stamp); const it = {id: myId + Date.now(), by: myId, k: 'stamp', x: p[0], y: p[1], s: gf ? GIFS.url(S.stamp.slice(4)) : STK[S.stamp], sz: [90, 130, 190][S.size] * (gf ? 1.25 : 1)}; if (gf) it.g = 1; addItem(it, true); SFX.pop(); return; }
  if (S.tool === 'eraser') { drawing = {erase: true}; eraseAt(p); try { cv.setPointerCapture(e.pointerId); } catch (x) {} return; }
  drawing = {id: myId + Date.now(), by: myId, k: S.tool, c: S.color, w: SIZES[S.size], p: [p], page: IP(), t0: Date.now(), x0: e.clientX, y0: e.clientY, mv: 0};
  live[drawing.id] = drawing; try { cv.setPointerCapture(e.pointerId); } catch (x) {} drawInk();
});
cv.addEventListener('pointermove', e => { erRing(e); if (!drawing || e.pointerId !== drawPid) return; const p = pt(e);
  if (drawing.erase) return eraseAt(p);
  if (drawing.move) { const it = drawing.move; it.x = p[0] - drawing.dx; it.y = p[1] - drawing.dy; drawing.moved = true; showSel(); const now = Date.now(); if (now - lastSend > 50) { lastSend = now; net({t: 'mv', page: IP(), id: it.id, x: it.x, y: it.y}); } return; }
  if (drawing.k === 'pen' || drawing.k === 'hl') { const l = drawing.p[drawing.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 2) drawing.p.push(p); } else drawing.p[1] = p;
  drawing.mv = Math.max(drawing.mv, Math.hypot(e.clientX - drawing.x0, e.clientY - drawing.y0)); if (drawing.mv < 7) return; drawInk(); const now = Date.now(); if (now - lastSend > 60) { lastSend = now; const d = drawing, inc = d.sent && (d.k === 'pen' || d.k === 'hl'); net(inc ? {t: 'lv', id: d.id, a: d.p.slice(d.sent)} : {t: 'live', it: {id: d.id, by: d.by, k: d.k, c: d.c, w: d.w, p: d.p, page: d.page}}); d.sent = d.p.length; } });
const endDraw = e => { if (!drawing || (e && e.pointerId !== drawPid)) return; drawPid = null; if (drawing.move) { const it = drawing.move; net({t: 'mv', page: IP(), id: it.id, x: it.x, y: it.y}); drawing = null; showSel(); return; } if (!drawing.erase) { delete live[drawing.id]; const it = drawing, pgK = it.page; { const hit = e && e.type === 'pointerup' && it.mv < 7 && Date.now() - it.t0 < 450 && window.CP && CP.under(e); if (hit) { drawing = null; drawInk(); hit(); return; } } ['page', 't0', 'x0', 'y0', 'mv', 'sent'].forEach(k => delete it[k]); if (it.p.length > 1 || it.k === 'pen' || it.k === 'hl') addItem(it, true, pgK); } drawing = null; drawInk(); };
cv.addEventListener('pointerup', endDraw); cv.addEventListener('pointercancel', endDraw);
function addItem(it, send, page = IP()) { (S.ink[page] = S.ink[page] || []).push(it); if (page === IP()) drawInk(); if (send) net({t: 'ink', page, it}); }
function boxOf(it) { if (it.k === 'stamp') return [it.x - it.sz / 2, it.y - it.sz / 2, it.x + it.sz / 2, it.y + it.sz / 2];
  ctx.save(); ctx.font = `700 ${it.sz}px "LXGW WenKai TC", "Noto Sans TC", serif`; const lines = String(it.t).split('\n'); const w = Math.max(...lines.map(l => ctx.measureText(l).width)); ctx.restore();
  return [it.x, it.y, it.x + w, it.y + lines.length * it.sz * 1.3]; }
function inBox(it, p, pad = 0) { const b = boxOf(it); return p[0] > b[0] - pad && p[0] < b[2] + pad && p[1] > b[1] - pad && p[1] < b[3] + pad; }
let selItem = null;
function showSel() { let d = $('#selDel'); if (!d) { $('#stage').insertAdjacentHTML('beforeend', '<button id="selDel" style="position:absolute;z-index:7;display:none;padding:6px 14px;border-radius:99px;background:#F0514C;color:#fff;font:700 22px var(--ui);box-shadow:0 4px 12px rgba(0,0,0,.25)">✕ 刪除</button>'); d = $('#selDel'); d.onclick = delSel; }
  if (!selItem || !items().includes(selItem)) { selItem = null; d.style.display = 'none'; drawInk(); return; } const b = boxOf(selItem); d.style.left = b[2] + 'px'; d.style.top = Math.max(0, b[1] - 46) + 'px'; d.style.display = 'block'; drawInk(); }
function delSel() { if (!selItem) return; delItems(IP(), [selItem.id]); net({t: 'del', page: IP(), ids: [selItem.id]}); selItem = null; showSel(); }
document.addEventListener('keydown', e => { if (selItem && (e.key === 'Delete' || e.key === 'Backspace') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) { e.preventDefault(); delSel(); } });
function hitItem(p) { const list = items();
  for (let i = list.length - 1; i >= 0; i--) { const it = list[i];
    if (it.k === 'stamp' && Math.abs(p[0] - it.x) < it.sz / 2 && Math.abs(p[1] - it.y) < it.sz / 2) return it;
    if (it.k === 'text') { ctx.save(); ctx.font = `700 ${it.sz}px "LXGW WenKai TC", "Noto Sans TC", serif`; const lines = String(it.t).split('\n'); const w = Math.max(...lines.map(l => ctx.measureText(l).width)); ctx.restore();
      if (p[0] > it.x - 12 && p[0] < it.x + w + 12 && p[1] > it.y - 12 && p[1] < it.y + lines.length * it.sz * 1.3 + 12) return it; } }
  return null; }
const ER = [10, 22, 40];
function eraseAt(p) { const r = ER[S.size]; applyErase(IP(), p, r, isT() ? null : myId); net({t: 'er', page: IP(), p, r, by: isT() ? null : myId}); }
function applyErase(page, p, r, onlyBy) {
  const list = S.ink[page] || []; const out = []; let changed = false;
  for (const it of list) {
    if (onlyBy && it.by !== onlyBy) { out.push(it); continue; }
    if (it.k === 'text' || it.k === 'stamp') { if (inBox(it, p, r * .5)) { changed = true; continue; } out.push(it); continue; }
    const pts = it.p || [];
    if (it.k === 'pen' || it.k === 'hl') {
      const segs = []; let cur = [];
      for (const q of pts) { if (Math.hypot(q[0] - p[0], q[1] - p[1]) < r) { if (cur.length) segs.push(cur); cur = []; changed = true; } else cur.push(q); }
      if (cur.length) segs.push(cur);
      if (segs.length === 1 && segs[0].length === pts.length) { out.push(it); continue; }
      segs.forEach((sg, i) => { if (sg.length > 1) out.push(Object.assign({}, it, {id: it.id + '.' + i, p: sg})); });
    } else { // line / rect / circle: remove if eraser touches its outline area
      const [a, b] = pts; const hit = a && b && p[0] > Math.min(a[0], b[0]) - r && p[0] < Math.max(a[0], b[0]) + r && p[1] > Math.min(a[1], b[1]) - r && p[1] < Math.max(a[1], b[1]) + r && nearShape(it, p, r);
      if (hit) { changed = true; continue; } out.push(it);
    }
  }
  if (changed) { S.ink[page] = out; if (page === IP()) drawInk(); }
}
function nearShape(it, p, r) { const [a, b] = it.p;
  if (it.k === 'line') { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]) < r; }
  if (it.k === 'rect') { const x1 = Math.min(a[0], b[0]), x2 = Math.max(a[0], b[0]), y1 = Math.min(a[1], b[1]), y2 = Math.max(a[1], b[1]);
    const inX = p[0] > x1 - r && p[0] < x2 + r, inY = p[1] > y1 - r && p[1] < y2 + r; return (inY && (Math.abs(p[0] - x1) < r || Math.abs(p[0] - x2) < r)) || (inX && (Math.abs(p[1] - y1) < r || Math.abs(p[1] - y2) < r)); }
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rx = Math.abs(b[0] - a[0]) / 2 || 1, ry = Math.abs(b[1] - a[1]) / 2 || 1; const d = Math.hypot((p[0] - cx) / rx, (p[1] - cy) / ry); return Math.abs(d - 1) * Math.min(rx, ry) < r; }
function delItems(page, ids) { S.ink[page] = (S.ink[page] || []).filter(it => !ids.includes(it.id)); if (page === IP()) drawInk(); }
function textAt(p) { const d = document.createElement('div'); d.className = 'ink-txt'; d.contentEditable = 'true'; const fs = S.fs; d.style.left = (p[0] - 10) + 'px'; d.style.top = (p[1] - 6) + 'px'; d.style.color = S.color; d.style.fontSize = fs + 'px';
  $('#stage').appendChild(d); setTimeout(() => d.focus(), 0);
  const pg0 = IP(); const fin = () => { const t = d.innerText.trim(); d.remove(); if (t) addItem({id: myId + Date.now(), by: myId, k: 'text', x: p[0], y: p[1], t, c: S.color, sz: fs}, true, pg0); };
  d.addEventListener('blur', fin, {once: true}); d.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); d.blur(); } }); }
$('#undoBtn').onclick = () => { if (IP() === S.page && S.pages[S.page] && S.pages[S.page].kind === 'write' && !items().some(it => it.by === myId)) return applyAct(S.page, ['wu'], true); const mine = items().filter(it => it.by === myId).pop(); if (mine) { delItems(IP(), [mine.id]); net({t: 'del', page: IP(), ids: [mine.id]}); } };
$('#clearBtn').onclick = () => { if (!canDraw()) return; if (IP() === S.page && S.pages[S.page] && S.pages[S.page].kind === 'write') applyAct(S.page, ['wc'], true); if (isT()) { S.ink[IP()] = []; drawInk(); net({t: 'clr', page: IP()}); } else { const ids = items().filter(it => it.by === myId).map(it => it.id); delItems(IP(), ids); net({t: 'del', page: IP(), ids}); } };

/* ---- 版面縮放 ---- */
function sizeStage() { const w = $('#wrap'); const W = w.clientWidth, H = w.clientHeight; if (!W) return;
  // Mobile shared books reserve real CSS pixels for touch-sized navigation below the board.
  const mobileBook = !!(document.querySelector('#stage #rdOv.rd-class.on') && window.matchMedia('(max-width:900px), (orientation:landscape) and (max-height:560px)').matches);
  const reserve = mobileBook ? 68 : 0;
  const usableH = Math.max(80, H - reserve);
  const s = Math.min(W / 1280, usableH / 800);
  const st = $('#stage'); st.style.transform = `scale(${s})`; st.style.left = (W - 1280 * s) / 2 + 'px'; st.style.top = (usableH - 800 * s) / 2 + 'px'; }
window.__sizeStage = sizeStage;
window.addEventListener('orientationchange', () => requestAnimationFrame(sizeStage));
new ResizeObserver(sizeStage).observe($('#wrap'));

/* ---- 上方工具列 ---- */
$('#rHome').onclick = () => { if (S.role !== 'solo' && !confirmLeave()) return; leave(); };
function confirmLeave() { return true; }
function leave() { NETSES++; if (window.CP) CP.closeAll(false); { const p = $('#clsPick'); if (p) p.remove(); } if (document.body.classList.contains('focus')) setFocus(false); Object.keys(CALLS).forEach(k => { (CALLS[k] || []).forEach(c => { try { c.close(); } catch (e) {} }); delete CALLS[k]; }); $('#stampPop').classList.add('hide'); S.tool = 'hand'; try { peer && peer.destroy(); } catch (e) {} peer = null; conns = []; stopCam(); $('#room').classList.add('hide'); $('#home').classList.remove('hide'); history.replaceState(null, '', location.pathname); homeLv = profiles[cur].lv; renderHome(); }
$('#rZy').onclick = () => { const on = !document.body.classList.toggle('nozy'); $('#rZy').setAttribute('aria-pressed', on); net({t: 'zy', on}); };
$('#rSnd').setAttribute('aria-pressed', sndOn); $('#rSnd').onclick = () => { sndOn = !sndOn; LS.set('snd', sndOn); $('#rSnd').setAttribute('aria-pressed', sndOn); if (!sndOn && window.speechSynthesis) speechSynthesis.cancel(); };
/* 列印練字單：本課的生字＋詞語＋抄寫句子，A4，可存成 PDF */
function printSheet(lk, n) { const L = lvOf(lk || S.lv); n = n == null ? S.n : n; const pool = L.lessons.flatMap(x => x.w).filter(w => w.t.some(t => t[1])); window.ADULT = L.adult;
  const X = (!lk && mkOf()) || L.lessons[n], wp = Sl.build(L, X, n, pool).find(p => p.kind === 'write'); window.Worksheet && Worksheet.open(L, X, n, wp ? wp.items : [{t: X.focus.replace(/\s/g, '')}]); }
$('#rPrint').onclick = () => { if (S.lv === 'doc' && !mkOf()) { popCard(aImg('🖨️'), '自訂教材請直接列印原本的 PDF'); return; } printSheet(); };
/* 全螢幕：支援的瀏覽器用真正全螢幕；iPhone Safari 等不支援時改用「專注模式」（藏起上方列與側欄） */
function setFocus(on) { document.body.classList.toggle('focus', on); let x = $('#focusX'); if (!x) { document.body.insertAdjacentHTML('beforeend', '<button id="focusX" class="hide">✕ 離開專注模式</button>'); x = $('#focusX'); x.onclick = () => setFocus(false); }
  x.classList.toggle('hide', !on); const bb = $('#bigBtn'); if (bb) { bb.setAttribute('aria-pressed', on); bb.querySelector('.bt').textContent = on ? '縮小' : '放大'; } setTimeout(sizeStage, 30); }
$('#rFull').onclick = async () => { const d = document.documentElement, fe = document.fullscreenElement || document.webkitFullscreenElement;
  if (fe) { try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} return; }
  if (document.body.classList.contains('focus')) return setFocus(false);
  const rq = d.requestFullscreen || d.webkitRequestFullscreen;
  try { if (!rq) throw new Error('no fullscreen'); await rq.call(d); }
  catch (e) { setFocus(true); popCard(aImg('📱'), lvOf(S.lv).adult ? 'Focus mode (this browser cannot go full screen)' : '專注模式'); } };
document.addEventListener('fullscreenchange', () => setTimeout(sizeStage, 50)); document.addEventListener('webkitfullscreenchange', () => setTimeout(sizeStage, 50));
window.addEventListener('orientationchange', () => setTimeout(sizeStage, 250));
let handUp = false;
$('#rHand').onclick = () => { handUp = !handUp; $('#rHand').setAttribute('aria-pressed', handUp); net({t: 'hand', up: handUp}); if (handUp) SFX.ding(); };
$('#tFollow').onclick = () => { S.follow = !S.follow; $('#tFollow').setAttribute('aria-pressed', S.follow); $('#tFollow').textContent = S.follow ? '學生跟隨' : '學生自由翻頁'; net({t: 'follow', v: S.follow}); if (S.follow) net({t: 'pg', page: S.page}); };
$('#tLock').onclick = () => { if (S.role === 'solo') { popCard(aImg('🙌'), '在家練習時不用鎖，線上課時才會鎖住學生'); return; } S.lock = !S.lock; $('#tLock').setAttribute('aria-pressed', S.lock); $('#tLock').textContent = S.lock ? '解鎖畫筆' : '鎖住畫筆'; net({t: 'lock', v: S.lock}); };
function lockBadge() { let b = $('#lockBadge'); if (!b) { $('#wrap').insertAdjacentHTML('beforeend', '<div id="lockBadge" style="position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:20;padding:6px 16px;border-radius:99px;background:#22263A;color:#fff;font-weight:700;font-size:14px"><svg class="ico"><use href="#i-lock"/></svg> 老師鎖住了，先聽老師說</div>'); b = $('#lockBadge'); }
  b.style.display = (S.role === 'student' && (S.lockClick || S.lock)) ? 'block' : 'none'; }
$('#tLockC').onclick = () => {
  if (S.role === 'solo') { popCard(aImg('🙌'), '在家練習時不用鎖，線上課時才會鎖住學生'); return; } S.lockClick = !S.lockClick; $('#tLockC').setAttribute('aria-pressed', S.lockClick); $('#tLockC').textContent = S.lockClick ? '解鎖點選' : '鎖住點選'; net({t: 'lockc', v: S.lockClick}); };
/* 計時：老師自己輸入幾分鐘；計時中再按一次就停 */
function startTimer(ms) { S.timerEnd = ms ? Date.now() + ms : 0; net({t: 'timer', end: S.timerEnd, left: ms}); tick(); }
$('#tTimer').onclick = () => { if (S.timerEnd) return startTimer(0); const last = LS.get('timerMin', 3);
  dlg(`<h3>要計時幾分鐘？</h3><form id="tmF"><label class="tm-in"><input id="tmI" type="number" inputmode="decimal" min="0.5" max="120" step="any" value="${last}" aria-label="幾分鐘"><span>分鐘</span></label><div class="tm-q">${[1, 3, 5, 10, 15].map(m => `<button type="button" class="btn" data-m="${m}">${m} 分</button>`).join('')}</div><p id="tmE" role="alert"></p><div class="acts"><button type="button" class="btn" data-close>取消</button><button class="btn pri">開始計時</button></div></form>`);
  const f = $('#tmF'), i = $('#tmI'); i.focus(); i.select(); f.noValidate = true;
  f.querySelector('.tm-q').onclick = e => { const b = e.target.closest('[data-m]'); if (b) i.value = b.dataset.m; };
  f.onsubmit = e => { e.preventDefault(); const m = parseFloat(i.value); if (!(m >= .5 && m <= 120)) { $('#tmE').textContent = '請輸入 0.5 到 120 分鐘'; i.focus(); return; } LS.set('timerMin', m); $('#dlg').classList.add('hide'); startTimer(Math.round(m * 60000)); }; };
$('#tLink').onclick = () => linkDialog(S.name, S.lv, S.n, S.role === 'solo');
let tickT = 0;
function tick() { clearTimeout(tickT); const el = $('#timer'), tb = $('#tTimer'); if (tb) tb.textContent = S.timerEnd ? '停止計時' : '計時'; if (!S.timerEnd) { el.classList.add('hide'); return; } const left = Math.max(0, S.timerEnd - Date.now()); el.classList.remove('hide');
  el.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`; if (!left) { S.timerEnd = 0; SFX.ding(); popCard(aImg('⭐'), lvOf(S.lv).adult ? "Time's up!" : '時間到！'); if (tb) tb.textContent = '計時'; tickT = setTimeout(() => el.classList.add('hide'), 2000); return; } tickT = setTimeout(tick, 500); }
$('#rLessons').onclick = () => { if (S.role === 'student' && S.follow) { popCard(aImg('🙌'), '老師會幫你選課喔'); return; } lessonDrawer(S.lv === 'doc' ? (S.prevLv || 'k') : S.lv); };
function lessonDrawer(lk) { const L = lvOf(lk);
  $('#drTitle').textContent = '選擇課程'; $('#drawer').classList.remove('hide');
  $('#drBody').innerHTML = (isT() ? `<button class="btn" id="drDoc" style="width:100%;margin-bottom:10px"><svg class="ico"><use href="#i-upload"/></svg> 上傳新教材（PDF／圖片）</button><button class="btn" id="drMake" style="width:100%;margin-bottom:10px"><svg class="ico"><use href="#i-pencil"/></svg> 自己做一課（打詞語和句子）</button><div id="drLib"></div>` : '') + `<div class="field"><select id="drLv">${C.map(l => `<option value="${l.key}" ${l.key === lk ? 'selected' : ''}>${esc(l.name)}・${esc(l.sub)}</option>`).join('')}</select></div>
  <div class="lp">${L.lessons.map((x, i) => `<button data-n="${i}" class="${prog(S.name, lk)[i] ? 'lp-done' : ''}" aria-current="${lk === S.lv && i === S.n}"><span class="n">${i + 1}</span>${x.icon ? `<img src="${IM(x.icon)}" alt="">` : ''}<span><b>${esc(x.title)}</b><br><small style="color:var(--soft)">${esc(x.focus)}</small></span>${prog(S.name, lk)[i] ? `<span class="okc" title="上過了">✓</span>` : ''}</button>`).join('')}</div>`;
  $('#drLv').onchange = e => lessonDrawer(e.target.value);
  if ($('#drMake')) $('#drMake').onclick = () => { $('#drawer').classList.add('hide'); MKDOC.edit(); };
  if ($('#drDoc')) $('#drDoc').onclick = () => { $('#drawer').classList.add('hide'); pickDoc(); };
  if (isT()) libList().then(ds => { const el = $('#drLib'); if (!el || !ds.length) return; el.innerHTML = `<div class="dl-h"><svg class="ico"><use href="#i-book"/></svg> 我的教材</div>` + ds.map(d => `<button class="dl-it" data-doc="${d.id}"><img src="${d.thumb}" alt=""><span><b>${esc(d.name)}</b><br><small>${d.mk ? `老師做的課・${d.n} 個詞` : `${d.n} 頁`}</small></span></button>`).join('');
    el.onclick = e => { const b = e.target.closest('[data-doc]'); if (!b) return; $('#drawer').classList.add('hide'); openLibDoc(b.dataset.doc); }; });
  $('#drBody').querySelector('.lp').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; $('#drawer').classList.add('hide'); loadLesson(lk, +b.dataset.n); };
}
$('#drClose').onclick = () => $('#drawer').classList.add('hide');
function chatMsg(name, x, me) { const d = document.createElement('div'); d.className = 'm' + (me ? ' me' : ''); d.textContent = `${name}：${x}`; $('#chat').appendChild(d); $('#chat').scrollTop = 1e6; }
$('#chatF').onsubmit = e => { e.preventDefault(); const x = $('#chatI').value.trim(); if (!x) return; $('#chatI').value = ''; const nm = S.role === 'teacher' ? LS.get('tname', '老師') : S.name; chatMsg(nm, x, true); net({t: 'chat', name: nm, x}); };

/* ================= 連線（PeerJS：免登入點對點） ================= */
let peer = null, conns = [], localStream = null;
function setConn(t, on) { const c = $('#conn'); c.textContent = t; if (S.room) { const i = document.createElement('i'); i.textContent = '・教室 ' + S.room.slice(-4); c.appendChild(i); } c.classList.toggle('on', !!on); }
function net(m) { if (window.__out) window.__out.push(JSON.parse(JSON.stringify(m))); conns.forEach(c => { try { c.open && c.send(m); } catch (e) {} }); }
function snapshot() { return {t: 'state', lv: S.lv, n: S.n, page: S.page, ps: S.ps, ink: S.ink, stars: S.stars, stk: S.stk, follow: S.follow, lock: S.lock, lockClick: S.lockClick, openAdd: !!S.openAdd, xp: window.CP && CP.xList ? CP.xList() : [], timerEnd: S.timerEnd, timerLeft: S.timerEnd ? S.timerEnd - Date.now() : 0, nozy: document.body.classList.contains('nozy')}; }
let NETSES = 0; const CALLS = {};
function startNet() { const ses = ++NETSES;
  if (!window.Peer) { setConn('連線元件載入失敗', false); return; }
  const base = 'zyxt-v1-' + S.room;
  const opts = {debug: 0, config: {iceServers: [{urls: 'stun:stun.l.google.com:19302'}, {urls: 'stun:global.stun.twilio.com:3478'}, {urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turn:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject'}]}};
  if (S.role === 'teacher') {
    setConn('開啟教室中…');
    const open = () => { peer = new Peer(base + '-t', opts);
      peer.on('open', () => setConn('等待學生進入…'));
      peer.on('connection', c => setupConn(c));
      peer.on('error', e => { if (e.type === 'unavailable-id') { setConn('教室重新連線中…'); try { peer.destroy(); } catch (x) {} setTimeout(() => { if (ses === NETSES) open(); }, 3000); } else if (/network|server-error|socket-error|socket-closed|webrtc/.test(e.type)) { setConn('教室重新連線中…'); try { peer.destroy(); } catch (x) {} setTimeout(() => { if (ses === NETSES) open(); }, 3000); } else if (e.type !== 'peer-unavailable') setConn('連線問題：' + e.type); });
      peer.on('call', answerCall); peer.on('disconnected', () => { try { peer.reconnect(); } catch (x) {} }); };
    open();
  } else {
    setConn('連線老師中…');
    peer = new Peer(base + '-s' + myId + Math.random().toString(36).slice(2, 5), opts);
    peer.on('open', () => connectT());
    peer.on('error', e => { if (e.type === 'peer-unavailable') setConn('等待老師上線…'); else if (/network|server-error|socket-error|socket-closed|webrtc|unavailable-id/.test(e.type)) { setConn('重新連線中…'); try { peer.destroy(); } catch (x) {} setTimeout(() => { if (ses === NETSES) startNet(); }, 2500); } else setConn('連線問題：' + e.type); });
    peer.on('call', answerCall); peer.on('disconnected', () => { try { peer.reconnect(); } catch (x) {} });
  }
  function connectT() { if (ses !== NETSES || !peer || peer.destroyed) return; if (conns.some(c => c.open) || (S._try && S._try.ses === ses && !S._try.dead && Date.now() - S._try.at < 7000)) return;
    const c = peer.connect(base + '-t', {reliable: true}); if (!c) return; const tr = S._try = {at: Date.now(), ses}; setupConn(c); setTimeout(() => { if (!c.open) { tr.dead = 1; try { c.close(); } catch (e) {} connectT(); } }, 6000); }
  S._reconnect = connectT;
}
function setupConn(c) {
  c.on('open', () => { if (S.role === 'student' && conns.some(x => x.open && x !== c)) { try { c.close(); } catch (e) {} return; }
    if (S.role === 'teacher') conns.filter(x => x !== c && x.peer === c.peer).forEach(x => { x._old = 1; try { x.close(); } catch (e) {} }); conns = conns.filter(x => (x.open && !x._old) || x === c); if (!conns.includes(c)) conns.push(c);
    setConn(S.role === 'teacher' ? `已連線：${S.name}` : '已連線：老師', true); SFX.ding();
    if (!MED.mic && !window.__medAsked) { window.__medAsked = 1; setTimeout(() => { if (!MED.mic) mediaDlg(true); }, 700); }
    c.send({t: 'hello', role: S.role, name: S.role === 'teacher' ? LS.get('tname', '老師') : S.name}); if (S.role !== 'teacher') { c.send({t: 'pf', name: S.name, hero: LS.get('rd_name_' + S.name, ''), elf: LS.get('elfname', null)}); setTimeout(sendProg, 600); } if (S.role === 'teacher') { c.send(snapshot()); if (window.CP) CP.greet(c); if (DOC) setTimeout(() => sendDoc([c]), 300); const RR = recLoad(); if (Object.keys(RR).length) setTimeout(() => { try { c.send({t: 'zyrec', d: RR}); } catch (e) {} }, 500); }
    if (localStream) callPeer(c.peer); });
  c.on('data', m => { c._last = Date.now(); if (m && m.t === 'ping') return; if (!conns.includes(c)) return; onMsg(m, c); });
  c._last = Date.now(); c._hb = setInterval(() => { if (!c.open) { clearInterval(c._hb); return; } try { c.send({t: 'ping'}); } catch (e) {} if (Date.now() - c._last > 16000) { clearInterval(c._hb); try { c.close(); } catch (e) {} } }, 4000);
  c.on('close', () => { clearInterval(c._hb); conns = conns.filter(x => x !== c); if (conns.some(x => x.open)) return; setConn(S.role === 'teacher' ? '學生離開了，等待中…' : '和老師斷線，重新連線中…', false); $('#remotePh').classList.remove('hide');
    if (S.role === 'student' && S._reconnect) setTimeout(S._reconnect, 2000); });
}
/* 學生進度 → 老師（學生連上老師時、完成課程時自動送；老師端存在自己的裝置上） */
function progSnap(name) { const d = {t: Date.now(), name, progress: (progress[name] || {}), records: (records || []).filter(r => r.name === name).slice(-30)}; try { if (window.PAINT) d.paint = PAINT.snap(name); } catch (e) {}
  try { d.en = LS.get('en_prog_' + name, {}); d.en30 = (LS.get('en30_' + name, []) || []).map(r => { const c = Object.assign({}, r); delete c.audio; if (c.answers) c.answers = c.answers.map(x => { const y = Object.assign({}, x); delete y.audio; return y; }); return c; }); } catch (e) {}
  try { d.wip = (JSON.parse(localStorage.getItem('zyxt_wip') || '{}')[name]) || {}; } catch (e) {}
  return d; }
function sendProg() { if (S.role === 'teacher' || !S.name) return; try { const m = {t: 'prog', name: S.name, d: progSnap(S.name)}; conns.forEach(c => { try { c.open && c.send(m); } catch (e) {} }); } catch (e) {} }
/* 這間教室是哪位學生的（先看教室代碼，再看名字；都對不上就不存，免得蓋到別人的進度） */
function slotOf(name = S.name) { const r = LS.get('rooms', null) || []; const i = r.indexOf(S.room); if (i >= 0) return i; const j = ROSTER.findIndex(x => x && x.name === name); if (j >= 0) return j; const k = nameSlot(name); return k == null ? -1 : k; }
function nameSlot(n) { n = String(n || ''); if (RALIAS[n] != null) return RALIAS[n]; const R = [[/evie|麻糬/i, 4], [/evelyn|莓莓|妹妹/i, 0], [/wade|德德|哥哥/i, 1], [/logan|恩皓/i, 2], [/darnell|康德/i, 3], [/trentino|momo|墨墨/i, 5]]; const x = R.find(q => q[0].test(n)); return x ? x[1] : null; }
function tProgGet() { return LS.get('tprog', {}); }
function onMsg(m, c) { if (!m || typeof m !== 'object') return; if (window.CP && CP.onNet(m, c)) return;
  switch (m.t) {
    case 'prog': if (S.role === 'teacher' && m.d) { const T = tProgGet(); const si = slotOf(m.name); if (si < 0) break; T[si] = m.d; LS.set('tprog', T); try { renderTeach(); } catch (e) {} } break;
    case 'hello': if (m.role === 'teacher' && m.name) { $('#remoteNm').textContent = m.name; } if (m.role === 'student' && m.name) { S.name = m.name; $('#remoteNm').textContent = m.name; setConn(`已連線：${m.name}`, true); } break;
    case 'wfx': if (WRFX[m.k]) WRFX[m.k](); break;
    case 'lv': { const it = live[m.id]; if (it && Array.isArray(m.a)) { it.p.push(...m.a); if (it.page === IP()) drawInk(); } break; }
    case 'pf': if (S.role === 'teacher' && m.name === S.name) { if (m.hero) LS.set('rd_name_' + m.name, m.hero); if (m.elf) LS.set('elfname', m.elf); } break;
    case 'state': if (window.CP) CP.closeAll(false); if (!okLesson(m.lv, m.n)) { setConn('課程版本不同，請雙方重新整理', false); break; } S.follow = m.follow; S.lock = m.lock; S.lockClick = m.lockClick; setTimeout(lockBadge, 0); if (m.lv !== S.lv || m.n !== S.n) loadLesson(m.lv, m.n, false); if (window.CP && CP.xApply) { CP.xApply(m.xp); CP.xOpen(!!m.openAdd); } S.ps = m.ps || {}; S.ink = m.ink || {}; S.stars = m.stars || 0; S.stk = m.stk || [];
      $('#starN').textContent = S.stars; S.want = m.lv === 'doc' && !DOC ? +m.page || 0 : 0; S.page = Math.max(0, Math.min((S.pages || [1]).length - 1, +m.page || 0)); document.body.classList.toggle('nozy', !!m.nozy); renderPage(); S.timerEnd = m.timerLeft != null ? (m.timerLeft > 0 ? Date.now() + m.timerLeft : 0) : m.timerEnd; tick(); if (m.lv !== 'doc') $('#rZy').setAttribute('aria-pressed', !m.nozy); break;
    case 'go': if (okLesson(m.lv, m.n)) loadLesson(m.lv, m.n, false, Math.max(0, +m.page || 0)); break;
    case 'zyrec': if (m.d && S.role !== 'teacher') recSave(m.d); break; // 麻糬也收老師的示範錄音當預設
    case 'docH': docIn[m.id] = {name: m.name, n: m.n, pages: [], got: 0}; break;
    case 'docM': if (m.mk && m.mk.L && (!DOC || DOC.id !== m.id || DOC.v !== m.mk.v)) { DOC = {id: m.id, name: m.name, mk: m.mk, v: m.mk.v}; if (S.lv === 'doc') { const ps = S.ps, ink = S.ink; loadDocPages(S.n, false, S.want || S.page); S.want = 0; if (Object.keys(ps).length) { S.ps = ps; S.ink = ink; renderPage(); } } } break;
    case 'docP': { const d = docIn[m.id]; if (!d) break; if (!d.pages[m.i]) d.got++; d.pages[m.i] = m.d; if (S.lv === 'doc' && !DOC) { const w = $('.docpg.wait b'); if (w) w.textContent = `老師正在傳教材… ${d.got} / ${d.n}`; }
      if (d.got === d.n) { DOC = {id: m.id, name: d.name, pages: d.pages}; delete docIn[m.id]; if (S.lv === 'doc') { const ink = S.want ? S.ink : null; loadDocPages(S.n, false, S.want || S.page); S.want = 0; if (ink) { S.ink = ink; drawInk(); } } } break; }
    case 'pg': if (S.follow || S.role === 'teacher') go(m.page, false); break;
    case 'book': if (window.Reading && !(window.__clsBook === m.id && document.querySelector('#rdOv.on'))) { window.__clsBook = m.id; window.__rdPendingActs = []; window.__rdPend = null; if (window.CP) CP.closeAll(false); window.__clsBook = m.id; window.__rdRemote = 1; window.__rdHost = document.getElementById('stage'); window.__rdClass = 1; try { Reading.openBook(m.id); } catch (e) {} window.__rdRemote = 0; if (window.CP) { S.ink.bk = []; CP.sync(); } } break;
    case 'bpg': { const o = document.getElementById('rdOv'); if (o && o._go) { window.__rdApply = 1; try { o._go(m.p); } catch (e) {} finally { window.__rdApply = 0; } } else window.__rdPend = m.p; break; }
    case 'bact': {
      if (!window.__rdClass || !m || typeof m.id !== 'string' || !Number.isInteger(m.p)) break;
      const bookOverlay = document.getElementById('rdOv');
      if (bookOverlay && bookOverlay.classList.contains('rd-class') && bookOverlay._act) {
        window.__rdApply = 1;
        try { bookOverlay._act(m); } catch (e) {} finally { window.__rdApply = 0; }
      } else {
        window.__rdPendingActs = (window.__rdPendingActs || []).concat([m]).slice(-32);
      }
      break;
    }
    case 'bookEnd': if (window.Reading) { window.__clsBook = null; window.__rdRemote = 1; try { Reading.close(); } catch (e) {} window.__rdRemote = 0; } break;
    case 'act': applyAct(m.page, m.a, false); break;
    case 'say': if (!unlocked && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 0) { window.__pendSay = m.x; if (!$('#tapSnd')) document.body.insertAdjacentHTML('beforeend', '<button id="tapSnd" class="btn pri" style="position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:90;font-size:20px;padding:12px 22px">🔊 點一下聽聲音</button>'); } else speak(m.x); break;
    case 'live': live[m.it.id] = m.it; if (m.it.page === IP()) drawInk(); break;
    case 'ink': delete live[m.it.id]; addItem(m.it, false, m.page); break;
    case 'del': delItems(m.page, m.ids); break;
    case 'er': applyErase(m.page, m.p, m.r, m.by); break;
    case 'mv': { const it = (S.ink[m.page] || []).find(x => x.id === m.id); if (it) { it.x = m.x; it.y = m.y; if (m.page === IP()) drawInk(); } } break;
    case 'clr': S.ink[m.page] = []; drawInk(); break;
    case 'praise': praise(m.x, false); break;
    case 'gift': gift(m.e, false); break;
    case 'star': addStars(m.d, false); break;
    case 'chat': chatMsg(m.name, m.x, false); SFX.pop(); break;
    case 'hand': $('#handIco').src = sImg('🙌'); $('#handIco').classList.toggle('hide', !m.up); if (m.up) { SFX.ding(); chatMsg(S.name, '舉手了 🙋', false); } break;
    case 'follow': S.follow = m.v; break;
    case 'lock': S.lock = m.v; lockBadge(); if (m.v) popCard(aImg('✏️'), '先聽老師說喔'); break;
    case 'timer': S.timerEnd = m.left != null ? (m.left > 0 ? Date.now() + m.left : 0) : m.end; tick(); break;
    case 'zy': document.body.classList.toggle('nozy', !m.on); $('#rZy').setAttribute('aria-pressed', m.on); break;
    case 'score': saveRecord(m.rec); break;
    case 'hw': S.hw = m.x; chatMsg(m.name || S.name, '交作業：' + m.x, false); SFX.ding(); popCard(aImg('✏️'), '學生交作業了'); break;
    case 'lockc': S.lockClick = m.v; lockBadge(); if (m.v) popCard(aImg('🙌'), '先聽老師說喔'); break;
  }
}
/* ---- 音量條與音量調整 ---- */
const meters = {};
function meter(stream, el) { try { const ctxA = A(); const src = ctxA.createMediaStreamSource(stream); const an = ctxA.createAnalyser(); an.fftSize = 512; src.connect(an);
  const buf = new Uint8Array(an.fftSize); const bars = [...el.querySelectorAll('i')]; if (meters[el.id]) cancelAnimationFrame(meters[el.id].raf);
  const m = meters[el.id] = {an}; const loop = () => { an.getByteTimeDomainData(buf); let s = 0; for (const v of buf) { const x = (v - 128) / 128; s += x * x; }
    const lv = Math.min(1, Math.sqrt(s / buf.length) * 4); bars.forEach((b, i) => b.style.height = (4 + Math.max(0, lv * 18 - i * 2.5) * (1 + i * .15)) + 'px'); m.raf = requestAnimationFrame(loop); }; loop(); } catch (e) {} }
let remoteGain = null;
function setVol(v) { const g = v / 100; $('#volN').textContent = v + '%'; const vid = $('#remoteV');
  if (g <= 1 || !remoteGain) { vid.volume = Math.min(1, g); if (remoteGain) remoteGain.gain.value = 0; vid.muted = false; }
  if (g > 1 && remoteGain) { vid.muted = true; remoteGain.gain.value = g; } }
$('#vol').oninput = e => setVol(+e.target.value);
$('#sfxVol').value = Math.round(sfxVol * 100); $('#sfxN').textContent = Math.round(sfxVol * 100) + '%';
$('#sfxVol').oninput = e => { sfxVol = +e.target.value / 100; $('#sfxN').textContent = e.target.value + '%'; LS.set('sfxVol', +e.target.value); };
$('#sfxVol').onchange = () => SFX.pop();
function attachRemoteAudio(s) { try { const ctxA = A(); const src = ctxA.createMediaStreamSource(s); remoteGain = ctxA.createGain(); remoteGain.gain.value = 0; src.connect(remoteGain).connect(ctxA.destination); } catch (e) {} setVol(+$('#vol').value); }

/* ---- 視訊 ---- */
/* 鏡頭和麥克風分開：開麥克風不會連鏡頭一起開，反之亦然 */
const MED = {mic: false, cam: false};
function mediaUI() { const v = localStream && localStream.getVideoTracks().length;
  $('#localV').srcObject = v ? localStream : null; $('#localPh').classList.toggle('hide', !!v);
  $('#camBtn').innerHTML = `<svg class="ico"><use href="#i-cam"/></svg>${MED.cam ? '關鏡頭' : '開鏡頭'}`; $('#camBtn').setAttribute('aria-pressed', MED.cam);
  if ($('#rCam')) $('#rCam').setAttribute('aria-pressed', MED.cam || MED.mic);
  $('#micBtn').innerHTML = `<svg class="ico"><use href="#i-mic"/></svg>${MED.mic ? '關麥克風' : '開麥克風'}`; $('#micBtn').setAttribute('aria-pressed', MED.mic);
  $('#micOff').classList.toggle('hide', MED.mic); }
async function setMedia(mic, cam) { if (S.role === 'solo') return; // 自學模式絕不要求鏡頭／麥克風
  const ses = NETSES, old = localStream; let ns = null;
  if (old) { old.getTracks().forEach(t => t.stop()); localStream = null; }
  if (mic || cam) {
    try { ns = await navigator.mediaDevices.getUserMedia({video: cam ? {width: 640, height: 480} : false, audio: mic ? {echoCancellation: true, noiseSuppression: true} : false}); }
    catch (e) { const n = (e && e.name) || ''; const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const msg = n === 'NotAllowedError' || n === 'SecurityError' ? (ios ? '鏡頭／麥克風被拒絕了：請到 iPhone「設定 → Safari（或 Chrome）→ 相機、麥克風」改成「允許」，再重新整理' : '鏡頭／麥克風被拒絕了：請點網址列左邊的鎖頭，把相機和麥克風改成「允許」，再重新整理')
        : n === 'NotFoundError' || n === 'OverconstrainedError' ? '找不到鏡頭或麥克風' : n === 'NotReadableError' ? '鏡頭正被其他 App（例如 FaceTime、LINE）使用中，請先關掉那個 App' : '沒辦法打開鏡頭（' + (n || '未知原因') + '）';
      if (cam && mic) { try { ns = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}}); popCard(aImg('🎤'), '鏡頭打不開，先只開麥克風'); cam = false; } catch (e2) { ns = null; } }
      if (!ns && n === 'InvalidStateError' && window.__lastRoom) { MED.mic = MED.cam = false; mediaUI();
        dlg(`<h3>再按一下就好！</h3><p>iPhone 的聲音系統卡住了，重新開一次教室就能打開鏡頭和麥克風。</p><button class="btn pri" id="zyReopen" style="font-size:20px;padding:12px 24px">🔄 重新打開鏡頭</button>`);
        $('#zyReopen').onclick = () => { try { sessionStorage.setItem('zyResume', JSON.stringify({o: window.__lastRoom, page: S.page, mic: !!mic, cam: !!(cam || n === 'InvalidStateError'), lv: S.lv, n: S.n})); } catch (x) {} location.reload(); }; return; }
      if (!ns) { MED.mic = MED.cam = false; dlg(`<h3>鏡頭／麥克風打不開</h3><p>${msg}</p><button class="btn pri" data-close>知道了</button>`); mediaUI(); conns.filter(c => c.open).forEach(c => callPeer(c.peer)); return; } }
  }
  if (ses !== NETSES || $('#room').classList.contains('hide')) { if (ns) ns.getTracks().forEach(t => t.stop()); return; }
  localStream = ns; MED.mic = !!mic; MED.cam = !!cam; mediaUI(); if (!ns) setTimeout(() => { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} }, 200);
  if (ns && ns.getAudioTracks().length) meter(ns, $('#lvlL'));
  conns.filter(c => c.open).forEach(c => callPeer(c.peer));
}
const startCam = () => setMedia(MED.mic, true);
function stopCam() { if (localStream) localStream.getTracks().forEach(t => t.stop()); localStream = null; MED.mic = MED.cam = false; mediaUI(); }
$('#camBtn').onclick = () => setMedia(MED.mic, !MED.cam);
$('#micBtn').onclick = () => setMedia(!MED.mic, MED.cam);
function dropCalls(id) { (CALLS[id] || []).forEach(c => { try { c.close(); } catch (e) {} }); CALLS[id] = []; }
function keepCall(call) { const id = call.peer; (CALLS[id] = CALLS[id] || []).push(call); const rm = () => { CALLS[id] = (CALLS[id] || []).filter(x => x !== call); }; call.on('close', rm); call.on('error', rm); }
// 只開麥克風時也要求「收對方的畫面」，不然老師的影像傳不過來
function callPeer(id) { if (!peer || peer.destroyed || !localStream) return; dropCalls(id); try { const call = peer.call(id, localStream, {constraints: {offerToReceiveAudio: true, offerToReceiveVideo: true}}); keepCall(call); bindCall(call); } catch (e) {} }
function answerCall(call) { call.answer(localStream || undefined); keepCall(call); bindCall(call); }
function playRemote(v) { const p = v.play && v.play(); if (!p || !p.catch) return; p.then(() => { const b = $('#rPlay'); if (b) b.remove(); }).catch(() => { if ($('#rPlay')) return;
  $('#vRemote').insertAdjacentHTML('beforeend', '<button class="btn pri" id="rPlay" style="position:absolute;inset:auto 8px 8px 8px;z-index:5;font-size:clamp(12px,3vw,16px);padding:6px">🔊 點我打開聲音和畫面</button>');
  $('#rPlay').onclick = ev => { ev.stopPropagation(); try { A().resume(); } catch (e) {} v.muted = false; v.play().then(() => { $('#rPlay') && $('#rPlay').remove(); }).catch(() => {}); }; }); }
function bindCall(call) { call.on('stream', s => { const v = $('#remoteV'); if (s.getVideoTracks().length || s.getAudioTracks().length) { v.srcObject = s; playRemote(v); $('#remotePh').classList.toggle('hide', !s.getVideoTracks().length); if (s.getAudioTracks().length && v._s !== s) { v._s = s; meter(s, $('#lvlR')); attachRemoteAudio(s); } } }); }


/* ================= 固定教室（每位學生一間） ================= */
const ROSTER = [{name: '妹妹', lv: 'k'}, {name: '哥哥', lv: 'k'}, {name: 'Logan', lv: 'a1'}, {name: 'Darnell', lv: 'a1'}, {name: 'Evie 麻糬', lv: 'k', grade: '幼稚園中班'}, {name: '墨墨', lv: 'k'}];
const RALIAS = {'Evelyn': 0, 'evelyn': 0, '妹妹': 0, 'Wade': 1, 'wade': 1, '哥哥': 1, 'Logan': 2, 'Darnell': 3, 'Evie': 4, 'Evie 麻糬': 4, '麻糬': 4, 'Trentino': 5, 'trentino': 5, '墨墨': 5};
const familyTeacher = LS.get('family19teacher', {});
for (const [slot, data] of Object.entries(familyTeacher)) { if ([6,7].includes(+slot) && data && data.name) ROSTER[+slot] = {name:data.name, lv:'k'}; }
const rIdx = name => { const i = ROSTER.findIndex(r => r && r.name === name); if (i >= 0) return i; { const k = nameSlot(name); if (k != null) return k; } return Math.min(cur, 2); };
function roomFor(i) { const r = LS.get('rooms', null); return r && r[i] ? r[i] : ((ROLE === 'teacher' || P.get('role') === 'teacher') && i >= 6 && familyTeacher[i] ? familyTeacher[i].room : ''); }
async function unlockRooms(u, p, role) { try {
  const enc = new TextEncoder(); const raw = Uint8Array.from(atob(AUTH.rooms[role]), c => c.charCodeAt(0));
  const base = await crypto.subtle.importKey('raw', enc.encode(u.trim().toLowerCase() + '\n' + p), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(AUTH.rooms.s2.match(/../g).map(x => parseInt(x, 16))), iterations: 150000}, base, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: raw.slice(0, 12)}, key, raw.slice(12)); const decoded = JSON.parse(new TextDecoder().decode(pt)); if (role === 'family19') { if (!Array.isArray(decoded.rooms) || !Array.isArray(decoded.profiles) || decoded.profiles.length !== 2) throw Error('Invalid family config'); const old = LS.get('family19profiles', []); LS.set('family19profiles', decoded.profiles.map(p => ({...p, lv: (old.find(o => o.name === p.name) || p).lv}))); LS.set('rooms', decoded.rooms); } else LS.set('rooms', decoded); } catch (e) { LS.set('rooms', null); } }
function progBlock(i) { const T = tProgGet()[i]; if (!T) return `<div class="tprog"><small>學生進度：學生上線（連到老師教室）後會自動同步到這裡</small></div>`;
  const nz = Object.values(T.progress || {}).reduce((a, l) => a + Object.keys(l).length, 0), ne = Object.values(T.en || {}).reduce((a, l) => a + Object.keys(l).length, 0); const dt = new Date(T.t);
  return `<div class="tprog"><b>已完成 ${nz} 課${ne ? ' · 英文 ' + ne + ' 篇' : ''}</b><small>更新：${dt.getMonth() + 1}/${dt.getDate()} ${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}</small><button class="btn" data-prog="${i}" style="margin:6px 0">看詳細進度</button></div>`; }
function progDialog(i) { const T = tProgGet()[i]; if (!T) return; const r = ROSTER[i];
  const rows = C.map(l => { const p = (T.progress || {})[l.key] || {}; const ks = Object.keys(p); if (!ks.length) return ''; return `<div style="margin:6px 0"><b>${esc(l.name)}・${esc(l.sub)}</b>：${ks.map(n => `第${+n + 1}課${'★'.repeat(p[n])}`).join('、')}</div>`; }).join('');
  const en = Object.entries(T.en || {}).map(([k, v]) => { const ks = Object.keys(v); if (!ks.length) return ''; const lv = ((window.ENC && ENC.LEVELS) || []).find(x => x.key === k); const nm = n => (lv && lv.lessons[+n] && (lv.lessons[+n].t || lv.lessons[+n].title)) || ('#' + (+n + 1)); return `<details style="margin:6px 0"><summary style="cursor:pointer"><b>英文故事</b>：${ks.length} 篇完成（點開看清單）</summary><div style="margin:4px 0 0 14px;font-size:14px">${ks.map(n => '• ' + esc(nm(n))).join('<br>')}</div></details>`; }).join('');
  const e30 = (T.en30 || []).slice(-5).reverse().map(x => `<div style="margin:4px 0;font-size:14px">${esc(x.date || '')} · ${esc((x.stories || []).join(' + '))} · ${x.mins != null ? x.mins + ' 分鐘 · ' : ''}測驗 ${x.quiz ? x.quiz[0] + '/' + x.quiz[1] : ''}${(x.answers || []).filter(y => y.text).map(y => `<br><span style="opacity:.75">${esc(y.text)}</span>`).join('')}</div>`).join('');
  const rc = (T.records || []).slice(-5).reverse().map(x => `<div style="margin:4px 0;font-size:14px">${esc(x.date || '')} · ${esc((lvOf(x.lv).name) || '')} 第${(x.n || 0) + 1}課 ⭐${x.stars || 0}${x.cm ? ' · 「' + esc(x.cm) + '」' : ''}</div>`).join('');
  dlg(`<h3>${esc(r.name)} 的學習進度</h3><div style="text-align:left;max-height:60vh;overflow:auto;font-size:15px;line-height:1.6">${rows || '<p>還沒有完成的課</p>'}${en}${e30 ? '<h4 style="margin:10px 0 2px">英文 30 分鐘課</h4>' + e30 : ''}${rc ? '<h4 style="margin:10px 0 2px">老師評語紀錄</h4>' + rc : ''}</div><div style="display:flex;justify-content:center;margin-top:10px"><button class="btn pri" id="pgOk">關閉</button></div>`); const b = $('#pgOk'); if (b) b.onclick = closeDlg; }
function nextN(i, lv) { const m = LS.get('tm' + i, null); if (m && m.lv === lv) return m.n; const T = tProgGet()[i]; const p = T && T.progress && T.progress[lv]; const ks = p ? Object.keys(p).map(Number).filter(x => !isNaN(x)) : []; const len = lvOf(lv).lessons.length; return ks.length ? Math.min(Math.max(...ks) + 1, len - 1) : 0; }
function renderTeach() {
  if (!$('#tnameBox')) $('#tgrid').insertAdjacentHTML('beforebegin', '<div id="tnameBox" style="display:flex;align-items:center;gap:8px;margin:0 0 12px;font-weight:800"><span>我的顯示名字</span><input id="tnameIn" maxlength="12" placeholder="老師" style="padding:8px 12px;border-radius:12px;border:2px solid #E8DDD0;font:inherit;width:140px"></div>'), $('#tnameIn').value = LS.get('tname', ''), $('#tnameIn').oninput = e => LS.set('tname', e.target.value.trim() || '老師');
  $('#tgrid').innerHTML = ROSTER.map((r, i) => `<div class="tcard"><div class="tt"><span class="av">${esc(r.name[0])}</span><div><b>${esc(r.name)}</b><br><small>${roomFor(i) ? '教室代碼 ' + roomFor(i) : (r.name === 'Evie 麻糬' ? '請用 Evie 帳號分享老師連結，或輸入她的教室代碼' : '新學生：請登出再登入老師帳號')}</small></div></div>
    <select data-lv="${i}">${C.map(l => `<option value="${l.key}" ${l.key === (LS.get('tlv' + i, r.lv)) ? 'selected' : ''}>${esc(l.name)}・${esc(l.sub)}</option>`).join('')}</select>
    <select data-n="${i}">${lvOf(LS.get('tlv' + i, r.lv)).lessons.map((L, n) => `<option value="${n}" ${n === nextN(i, LS.get('tlv' + i, r.lv)) ? 'selected' : ''}>第 ${n + 1} 課・${esc(L.title)}</option>`).join('')}</select>
    ${progBlock(i)}
    <button class="btn pri" data-go="${i}" ${roomFor(i) ? '' : 'disabled'}>進入教室，等待學生</button></div>`).join('');
}
$('#tgrid').addEventListener('change', e => { const t = e.target; if (t.dataset.lv != null) { LS.set('tlv' + t.dataset.lv, t.value); LS.set('tm' + t.dataset.lv, null); renderTeach(); } if (t.dataset.n != null) { const k = t.dataset.n; LS.set('tm' + k, {lv: LS.get('tlv' + k, ROSTER[k].lv), n: +t.value}); } });
$('#tgrid').addEventListener('click', e => { const pb = e.target.closest('[data-prog]'); if (pb) return progDialog(+pb.dataset.prog); const b = e.target.closest('[data-go]'); if (!b) return; const i = +b.dataset.go; const r = ROSTER[i];
  const room = roomFor(i); history.replaceState(null, '', `${location.pathname}?room=${room}&role=teacher`);
  enterRoom({role: 'teacher', room, name: r.name, lv: LS.get('tlv' + i, r.lv), n: nextN(i, LS.get('tlv' + i, r.lv))}); });

/* ================= 登入 ================= */
let ROLE = LS.get('role', '');
async function pbk(u, p) {
  const enc = new TextEncoder(); const key = await crypto.subtle.importKey('raw', enc.encode(u.trim().toLowerCase() + '\n' + p), 'PBKDF2', false, ['deriveBits']);
  const salt = new Uint8Array(AUTH.salt.match(/../g).map(x => parseInt(x, 16)));
  const bits = await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: AUTH.iter}, key, 256);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join(''); }
function showLogin() { $('#home').classList.add('hide'); $('#login').classList.remove('hide'); setTimeout(() => $('#lgU').focus(), 50); }
function afterLogin() { $('#login').classList.add('hide'); $('#home').classList.remove('hide');
  if (ROLE === 'darnell') { profiles = [{name: 'Darnell', lv: LS.get('dlv', 'a1')}]; cur = 0; homeLv = profiles[0].lv; }
  else if (ROLE === 'momo') { profiles = [{name: '墨墨', lv: LS.get('momolv', 'k')}]; cur = 0; homeLv = profiles[0].lv; }
  else if (ROLE === 'evie') { profiles = [{name: 'Evie 麻糬', lv: LS.get('evielv', 'k'), grade: '幼稚園中班'}]; cur = 0; homeLv = profiles[0].lv; }
  else if (ROLE === 'family19') { profiles = LS.get('family19profiles', []); if (profiles.length !== 2) { ROLE = ''; LS.set('role', ''); showLogin(); return; } profiles.forEach((p,i) => { ROSTER[i+6] = p; }); cur = Math.max(0, Math.min(LS.get('family19cur', 0), 1)); homeLv = profiles[cur].lv; }
  else { profiles = LS.get('profiles', DEFAULT_PROFILES); cur = Math.max(0, Math.min(LS.get('cur', 0), profiles.length - 1)); homeLv = profiles[cur].lv; }
  document.body.classList.toggle('is-student', ROLE === 'darnell' || ROLE === 'evie' || ROLE === 'momo'); document.body.classList.toggle('is-parent', ROLE === 'parent' || ROLE === 'family19');
  $('#editProfiles').classList.toggle('hide', ROLE === 'family19'); $('#accEditProfiles').classList.toggle('hide', ROLE === 'family19');
  document.body.classList.toggle('is-teacher', ROLE === 'teacher'); $('#who').classList.toggle('hide', ROLE === 'teacher');
  recApply(recLoad()); // 麻糬沒有自己的示範音 → 用媽媽／老師錄的預設示範
  $('#recBtn').classList.toggle('hide', ROLE === 'evie');
  $('#eviePracticeBtn').classList.toggle('hide', ROLE !== 'evie');
  const setAcct = () => { const ad = document.body.classList.contains('adult'); $('#accountName').textContent = ROLE === 'teacher' ? (ad ? 'Teacher account 老師帳號' : '老師帳號') : (ROLE === 'parent' || ROLE === 'family19') ? (ad ? 'Parent account 家長帳號' : '家長帳號') : (profiles[cur] && profiles[cur].name) || '學生帳號'; $('#accountType').textContent = ROLE === 'teacher' ? (ad ? 'Teacher tools 教師管理' : '教師管理') : (ROLE === 'parent' || ROLE === 'family19') ? (ad ? 'Family account 家庭帳號' : '家庭帳號') : (ad ? 'Personal account 個人學習帳號' : '個人學習帳號'); }; setAcct(); try { new MutationObserver(setAcct).observe(document.body, {attributes: true, attributeFilter: ['class']}); } catch (e) {}
  closeAccountMenu();
  try { if (window.Reading) { try { Reading.close(); } catch (e) {} const rb = $('#rdBox'); if (rb) { rb.innerHTML = ''; const tr = $('#tabRead'); if (tr && !tr.classList.contains('hide')) Reading.renderHub(rb); } } } catch (e) {}
  renderHome(); if (ROLE === 'teacher') renderTeach(); }
$('#lgForm').onsubmit = async e => { e.preventDefault(); const b = $('#lgBtn'); b.disabled = true; b.textContent = '登入中… Signing in…'; $('#lgErr').textContent = '';
  try { const hx = await pbk($('#lgU').value, $('#lgP').value); const m = AUTH.acc.find(a => a.h === hx);
    if (m) { ROLE = m.r; LS.set('role', ROLE); await unlockRooms($('#lgU').value, $('#lgP').value, m.r); $('#lgP').value = ''; if (m.r === 'family19' && !LS.get('rooms', null)) { ROLE = ''; LS.set('role',''); $('#lgErr').textContent = '無法載入家庭帳號'; } else afterLogin(); } else $('#lgErr').textContent = '帳號或密碼不正確 Wrong username or password'; }
  catch (err) { $('#lgErr').textContent = '這個瀏覽器無法登入（需要 https 網址）This browser can\'t sign in (https required)'; }
  b.disabled = false; b.textContent = '登入 Sign in'; };
let practiceCleanup = null;
function logoutAccount() {
  if (practiceCleanup) { practiceCleanup(); practiceCleanup = null; }
  closeAccountMenu();
  if (S.role && !$('#room').classList.contains('hide')) leave();
  closeDlg();
  ROLE = '';
  LS.set('role', '');
  LS.set('rooms', null);
  recApply({});
  document.body.classList.remove('is-student', 'is-teacher', 'is-parent', 'is-solo', 'focus');
  const nav = document.querySelector('.nav button[data-tab="course"]');
  if (nav) nav.click();
  $('#lgU').value = '';
  $('#lgP').value = '';
  showLogin();
  history.replaceState(null, '', location.pathname);
}
function closeAccountMenu() {
  $('#accountPop').classList.add('hide');
  $('#accountBtn').setAttribute('aria-expanded', 'false');
}
$('#accountBtn').onclick = () => {
  const open = $('#accountPop').classList.contains('hide');
  $('#accountPop').classList.toggle('hide', !open);
  $('#accountBtn').setAttribute('aria-expanded', String(open));
};
document.addEventListener('pointerdown', e => { if (!$('#accountMenu').contains(e.target)) closeAccountMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAccountMenu(); });
$('#accEditProfiles').onclick = () => { closeAccountMenu(); $('#editProfiles').click(); };
$('#accJoinRoom').onclick = () => { closeAccountMenu(); $('#joinRoom').click(); };
function confirmLogout(inLesson) {
  closeAccountMenu();
  dlg('<h3>確定要登出嗎？</h3><p>' + (inLesson ? '登出後會結束目前的課程，並關閉鏡頭與麥克風。' : '登出後會回到登入畫面，學習進度會保留在目前裝置。') + '</p>' +
    '<div class="acts"><button class="btn ghost" data-close>取消</button><button class="btn pri" id="logoutConfirm">確認登出</button></div>');
  $('#logoutConfirm').onclick = logoutAccount;
}
$('#logout').onclick = () => confirmLogout(false);
$('#rLogout').onclick = () => confirmLogout(true);
$('#joinRoom').onclick = () => { dlg(`<h3>進入教室</h3><p>輸入家長給你的教室代碼，或直接打開家長傳的老師連結。</p><div class="field"><input id="roomIn" placeholder="例如 7K2QX9ABCD" autocomplete="off" style="font-family:var(--num);font-size:20px;letter-spacing:.08em;text-transform:uppercase"></div>
  <div class="field"><select id="roomLv">${C.map(l => `<option value="${l.key}">${esc(l.name)}・${esc(l.sub)}</option>`).join('')}</select></div>
  <div class="acts"><button class="btn" data-close>取消</button><button class="btn pri" id="roomGo">以老師身分進入</button></div>`);
  $('#dlgBox').onclick = e => { if (e.target.id !== 'roomGo') return; const code = $('#roomIn').value.replace(/[^A-Za-z0-9]/g, '').toUpperCase(); if (code.length < 6) return;
    closeDlg(); history.replaceState(null, '', `${location.pathname}?room=${code}&role=teacher`); enterRoom({role: 'teacher', room: code, name: '學生', lv: $('#roomLv').value, n: 0}); }; };

window.__dbg = {S, get conns() { return conns; }, onMsg: m => onMsg(m)};
/* ================= 啟動 ================= */
if (P.get('room')) {
  const role = P.get('role') === 'teacher' ? 'teacher' : 'student';
  const fs = +P.get('familySlot'); if (role === 'teacher' && [6,7].includes(fs) && P.get('name')) { const nm = P.get('name').slice(0,20), rm = P.get('room').replace(/[^A-Za-z0-9]/g,'').slice(0,12); if (rm.length >= 6) { familyTeacher[fs] = {name:nm,room:rm}; ROSTER[fs] = {name:nm,lv:'k'}; LS.set('family19teacher', familyTeacher); } }
  const lv = C.some(l => l.key === P.get('lv')) ? P.get('lv') : 'k';
  enterRoom({role, room: P.get('room').replace(/[^A-Za-z0-9]/g, '').slice(0, 12), name: (P.get('name') || '學生').slice(0, 20), lv, n: Math.min(39, Math.max(0, +P.get('n') || 0))});
  if (role === 'teacher') $('#tLink').textContent = '學生連結';
} else if (ROLE && LS.get('rooms', null)) afterLogin(); else { ROLE = ''; showLogin(); }
// 從「重新打開鏡頭」回來：直接回到同一間教室、同一頁，然後開鏡頭和麥克風
if (ZY_RESUME && ZY_RESUME.o && ROLE) setTimeout(() => { try { const o = {...ZY_RESUME.o, lv: ZY_RESUME.lv || ZY_RESUME.o.lv, n: ZY_RESUME.n != null ? ZY_RESUME.n : ZY_RESUME.o.n, page: ZY_RESUME.page || 0}; window.__medAsked = 1; enterRoom(o); setTimeout(() => setMedia(ZY_RESUME.mic !== false, !!ZY_RESUME.cam).then(() => { if (MED.mic && $('#medOn')) closeDlg(); }), 900); } catch (e) {} }, 400);
/* 手機橫向：把翻頁、復原、清除搬到左邊一列 */
(function () { const mq = window.matchMedia('(orientation:landscape) and (max-height:520px)'); let L = null;
  const big = () => { let b = $('#bigBtn'); if (!b) { const t = document.createElement('button'); t.className = 'tb'; t.id = 'bigBtn'; t.title = '放大畫布'; t.innerHTML = '<svg class="ico"><use href="#i-full"/></svg><span class="bt">放大</span>'; t.onclick = () => { const on = !document.body.classList.contains('focus'); setFocus(on); LS.set('big', on); }; b = t; } return b; };
  const place = () => { const room = $('#room'), tb = $('#tbar'); if (!room || !tb) return; const ids = ['#undoBtn', '#clearBtn', big()];
    if (mq.matches) { if (!L) { L = document.createElement('div'); L.id = 'tbarL'; room.insertBefore(L, room.firstChild); }
      ids.forEach(i => { const e = typeof i === 'string' ? $(i) : i; if (e && e.parentNode !== L) L.appendChild(e); }); const pg = $('#tbarL .pg'); if (pg) tb.appendChild(pg); // 翻頁留在右下角，比較順手
       room.classList.add('has-l'); }
    else if (L) { const ref = tb.querySelector('.pg'); ids.forEach(i => { const e = typeof i === 'string' ? $(i) : i; if (e && e.id !== 'bigBtn') tb.appendChild(e); }); const bb = $('#bigBtn'); if (bb) bb.remove(); if (document.body.classList.contains('focus')) setFocus(false); const pg = L.querySelector('.pg'); if (pg) tb.appendChild(pg); L.remove(); L = null; room.classList.remove('has-l'); }
    setTimeout(() => { try { sizeStage(); } catch (e) {} }, 60); };
  (mq.addEventListener ? mq.addEventListener('change', place) : mq.addListener(place)); place(); })();
/* ---- 老師自己的教材：上傳 PDF 或圖片，當成投影片上課（學生端同步） ---- */
let DOC = null; const docIn = {};
const mkOf = () => S.lv === 'doc' && DOC && DOC.mk ? DOC.mk.L : null; // 老師自己做的課
function docPagesOf(d) { if (d.mk) { const L = C.find(l => l.key === d.mk.lv) || C[0]; Object.assign(window.XIMG, d.mk.img || {}); window.ANN = L.adult ? 'py' : 'zy'; window.ADULT = !!L.adult; return Sl.build(L, d.mk.L, 900, L.lessons.flatMap(x => x.w).filter(w => w.t.some(t => t[1]))); } return d.pages.map((src, i) => ({kind: 'doc', title: `第 ${i + 1} 頁`, tool: 'pen', render: () => `<div class="docpg"><img src="${src}" alt="第 ${i + 1} 頁"></div>`})); }
function loadDocPages(n, send, page) { closeClassBook();
  if (S.lv !== 'doc') { S.prevLv = S.lv; S.prevN = S.n; S.back = [S.lv, S.n]; } S.lv = 'doc'; S.n = n || 0; if (DOC && DOC.mk) { S.prevLv = DOC.mk.lv; theme(lvOf('doc')); $('#rZy').textContent = lvOf('doc').adult ? 'Pīn' : 'ㄅ'; }
  S.pages = DOC ? docPagesOf(DOC) : [{kind: 'doc', title: '教材', tool: 'hand', render: () => `<div class="docpg wait"><b>老師正在傳教材…</b></div>`}];
  S.ps = {}; S.ink = {}; S.test = null; S.page = Math.min(page || 0, S.pages.length - 1);
  $('#rTitle').textContent = DOC ? DOC.name : '老師的教材'; $('#rSub').textContent = DOC ? DOC.mk ? (lvOf('doc').adult ? 'Made by your teacher' : '老師做的課') : `自訂教材・${DOC.pages.length} 頁` : '自訂教材';
  if (window.CP && CP.xLoad) CP.xLoad(page); renderPage(); if (send) { net({t: 'go', lv: 'doc', n: S.n, page: S.page}); if (window.CP && CP.xSend) CP.xSend(); }
}
function sendDoc(list) { if (!DOC) return; (list || conns).forEach(c => { try { if (DOC.mk) { c.send({t: 'docM', id: DOC.id, name: DOC.name, mk: DOC.mk}); return; } c.send({t: 'docH', id: DOC.id, name: DOC.name, n: DOC.pages.length}); DOC.pages.forEach((d, i) => c.send({t: 'docP', id: DOC.id, i, d})); } catch (e) {} }); }
function loadPdfJs() { return window.pdfjsLib ? Promise.resolve(window.pdfjsLib) : new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  sc.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; ok(window.pdfjsLib); }; sc.onerror = no; document.head.appendChild(sc); }); }
function pageToURL(draw, w, h) { const sc = Math.min(1400 / w, 900 / h, 2.2); const cv = document.createElement('canvas'); cv.width = Math.round(w * sc); cv.height = Math.round(h * sc); const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); return Promise.resolve(draw(cx, sc, cv)).then(() => cv.toDataURL('image/jpeg', .74)); }
async function pdfToURLs(f, note) { const lib = await loadPdfJs(); const pdf = await lib.getDocument({data: await f.arrayBuffer()}).promise; const N = Math.min(pdf.numPages, 40), outp = []; if (pdf.numPages > 40) note('（太長了，只讀前 40 頁）');
  for (let i = 1; i <= N; i++) { const p = await pdf.getPage(i); const v0 = p.getViewport({scale: 1}); outp.push(await pageToURL((cx, sc) => p.render({canvasContext: cx, viewport: p.getViewport({scale: sc})}).promise, v0.width, v0.height)); note(`${i} / ${N}`); }
  return outp; }
async function imgToURL(f) { const u = URL.createObjectURL(f); const im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; }); const r = await pageToURL((cx, sc, cv) => cx.drawImage(im, 0, 0, cv.width, cv.height), im.naturalWidth, im.naturalHeight); URL.revokeObjectURL(u); return r; }
function pickDoc(opts) { if (!opts && !isT()) return; const inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true; inp.accept = '.pdf,application/pdf,image/*,.json,application/json,.ppt,.pptx,.key';
  inp.onchange = async () => { const fs = [...inp.files]; if (!fs.length) return;
    if (/\.json$/i.test(fs[0].name)) return MKDOC.load(fs[0]);
    if (fs.some(f => /\.(pptx?|key)$/i.test(f.name))) { dlg(`<h3>PPT 要先轉成 PDF</h3><p>瀏覽器沒辦法直接打開 PowerPoint／Keynote 檔。請先存成 PDF 再上傳：</p><ul style="text-align:left;line-height:1.9"><li>PowerPoint：檔案 → 另存新檔 → 檔案格式選「PDF」</li><li>Keynote：檔案 → 輸出至 → PDF</li><li>Google 簡報：檔案 → 下載 → PDF 文件</li><li>iPad：打開簡報 → 分享 → 列印 → 兩指放大預覽 → 分享 → 存成 PDF</li></ul><button class="btn" onclick="document.getElementById('dlg').classList.add('hide')">知道了</button>`); return; }
    const tip = document.createElement('div'); tip.className = 'doc-load'; tip.textContent = '讀取教材中…'; document.body.appendChild(tip);
    try { const pages = []; for (const f of fs) { if (/pdf/i.test(f.type) || /\.pdf$/i.test(f.name)) pages.push(...await pdfToURLs(f, t => { tip.textContent = `讀取教材中… ${t}`; })); else if (/^image\//.test(f.type)) pages.push(await imgToURL(f)); }
      if (!pages.length) throw new Error('empty');
      DOC = {id: Date.now().toString(36), name: fs[0].name.replace(/\.[^.]+$/, ''), pages}; const sv = libSave(DOC); if (!(opts && opts.saveOnly)) { loadDocPages(0, true, 0); sendDoc(); }
      tip.textContent = '存到我的教材…'; const ok = await sv; renderLib();
      if (ok) { SFX.star(); popCard(aImg('✅'), '已存到「我的教材」'); } else popCard(aImg('⚠️'), opts && opts.saveOnly ? '沒有存起來（空間不夠或是無痕模式），請換小一點的檔案' : '這次可以上課用，但沒有存起來'); }
    catch (e) { popCard(aImg('😵'), '讀不到這個檔案，請換成 PDF 或圖片試試'); }
    tip.remove(); };
  inp.click(); }
$('#rDoc') && ($('#rDoc').onclick = pickDoc);
window.MKAPI = {C, esc, libSave, renderLib, popCard, aImg, speak: t => speak(t), lv: () => S.lv === 'doc' ? S.prevLv || 'k' : S.lv, inClass: () => !$('#room').classList.contains('hide'), open: id => openLibDoc(id, $('#room').classList.contains('hide')), lvs: () => C.map(l => [l.key, l.name, !!l.adult])};
window.GAPI = {stopSpeech: () => { clearTimeout(spkT); try { speechSynthesis.cancel(); } catch (e) {} try { document.querySelectorAll('audio').forEach(a => a.pause()); } catch (e) {} }, SFX, speak: t => speak(t), burst: n => burst(n), sImg, who: () => { const pf = profiles[cur] || {name: '', lv: 'k'}; const lv = lvOf(pf.lv || 'k'); const pr = prog(pf.name, lv.key); const nx = lv.lessons.findIndex((_, i) => !pr[i]); const done = Object.keys(pr).map(Number); return {name: pf.name, lv: lv.key, next: nx < 0 ? null : lv.lessons[nx], doneFocus: done.map(n => lv.lessons[n] && lv.lessons[n].focus)}; }};
/* ---- 真人錄音：家長／老師錄 37 個注音，之後都播真人的聲音（上課時傳給學生） ---- */
function recLoad() { try { return JSON.parse(localStorage.getItem('zyxt_rec') || '{}'); } catch (e) { return {}; } }
function recApply(R) { const SM = (window.Slides && Slides.SYM) || {}; const Z = {}; Object.keys(R || {}).forEach(k => { if (SM[k]) Z[SM[k]] = R[k]; }); window.ZYA = Object.assign({}, window.ZYA_DEF || {}, Z); window.USE_ZYA = Object.keys(window.ZYA).length > 0; }
function recSave(R) { try { localStorage.setItem('zyxt_rec', JSON.stringify(R)); } catch (e) { popCard(aImg('😵'), '空間不夠，錄短一點'); } recApply(R); }
recApply(recLoad());
function recDialog() { const SM = (window.Slides && Slides.SYM) || {}; const syms = Object.keys(SM); let R = recLoad(), mr = null, chunks = [], curS = null, stopT = null;
  const draw = () => { dlg(`<h3><svg class="ico"><use href="#i-mic"/></svg> 錄注音發音</h3><p style="color:var(--soft)">按 ● 開始錄，念完再按一次（最多 3 秒）。按 ▶ 聽聽看。錄好的格子會變綠色，網站就改播你的聲音。</p>
    <div class="rec-grid">${syms.map(k => `<div class="rec-c ${R[k] ? 'ok' : ''} ${curS === k ? 'on' : ''}" data-s="${k}"><b>${k}</b><div class="r"><button class="rec" data-x="rec">●</button><button data-x="play" ${R[k] ? '' : 'disabled'}>▶</button><button data-x="del" ${R[k] ? '' : 'disabled'}>✕</button></div></div>`).join('')}</div>
    <p style="margin-top:10px">已錄 ${Object.keys(R).length} / ${syms.length}　<small style="color:var(--soft)">錄音存在這台裝置，「清除紀錄」不會刪掉它。換裝置可以用匯出／匯入。</small></p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="recDone">完成</button><button class="btn ghost" id="recExp" ${Object.keys(R).length ? '' : 'disabled'}>匯出錄音</button><button class="btn ghost" id="recImp">匯入錄音</button></div>`);
    $('#recExp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(R)], {type: 'application/json'})); a.download = 'zhuyin-recordings.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
    $('#recImp').onclick = () => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = () => { const file = f.files[0]; if (!file) return; file.text().then(t => { const d = JSON.parse(t); if (!d || typeof d !== 'object') throw 0; R = Object.assign({}, R, d); recSave(R); draw(); popCard(aImg('✅'), '已匯入 ' + Object.keys(d).length + ' 個錄音'); }).catch(() => popCard(aImg('😵'), '這個檔案不是錄音檔')); }; f.click(); };
    $('#recDone').onclick = () => { if (mr && mr.state === 'recording') mr.stop(); $('#dlg').classList.add('hide'); if (S.role === 'teacher') net({t: 'zyrec', d: R}); };
    $('#dlgBox').querySelector('.rec-grid').onclick = async e => { const b = e.target.closest('button'); if (!b) return; const k = b.closest('[data-s]').dataset.s; const x = b.dataset.x;
      if (x === 'play') { const a = new Audio(R[k]); a.volume = sfxVol; a.play().catch(() => {}); return; }
      if (x === 'del') { delete R[k]; recSave(R); draw(); return; }
      if (mr && mr.state === 'recording') { mr.stop(); return; }
      try { const st = await navigator.mediaDevices.getUserMedia({audio: true}); chunks = []; curS = k; mr = new MediaRecorder(st);
        mr.ondataavailable = ev => ev.data && ev.data.size && chunks.push(ev.data);
        mr.onstop = () => { clearTimeout(stopT); st.getTracks().forEach(t => t.stop()); const blob = new Blob(chunks, {type: mr.mimeType || 'audio/mp4'}); const fr = new FileReader();
          fr.onload = () => { R[curS] = fr.result; curS = null; recSave(R); draw(); const a = new Audio(fr.result); a.volume = sfxVol; a.play().catch(() => {}); }; fr.readAsDataURL(blob); };
        mr.start(); draw(); stopT = setTimeout(() => { if (mr && mr.state === 'recording') mr.stop(); }, 3000);
      } catch (err) { popCard(aImg('🎙️'), '需要允許使用麥克風才能錄音'); } }; };
  draw(); }
$('#recBtn') && ($('#recBtn').onclick = () => { if (ROLE === 'evie') return; recDialog(); });
$('#eviePracticeBtn') && ($('#eviePracticeBtn').onclick = () => {
  if (ROLE !== 'evie' || !window.EviePractice) return;
  if (practiceCleanup) { practiceCleanup(); practiceCleanup = null; }
  EviePractice.open({
    isEvie: () => ROLE === 'evie',
    speak: t => speak(t),
    show: html => dlg(html),
    close: () => { if (practiceCleanup) { practiceCleanup(); practiceCleanup = null; } closeDlg(); },
    setCleanup: fn => { practiceCleanup = fn; }
  });
});
/* 自動更新：發現網站有新版就重新載入（避免手機一直用舊版） */
(function () { const me = document.querySelector('script[src*="app.js?v="]'); const cur = me ? +(me.getAttribute('src').match(/v=(\d+)/) || [])[1] : 0; if (!cur) return;
  const chk = () => fetch('index.html?t=' + Date.now(), {cache: 'no-store'}).then(r => r.text()).then(t => { const m = t.match(/app\.js\?v=(\d+)/); if (m && +m[1] > cur && $('#room').classList.contains('hide') && !$('#gameOv.on')) { const u = new URL(location.href); u.searchParams.set('up', m[1]); location.replace(u.toString()); } }).catch(() => {});
  setTimeout(chk, 1500); document.addEventListener('visibilitychange', () => { if (!document.hidden) chk(); }); })();

/* ---------- 我的教材庫：上傳過的 PDF／圖片存在這台裝置（IndexedDB），之後上課直接打開 ---------- */
function libDB() { return new Promise((ok, no) => { if (!window.indexedDB) return no(new Error('no idb')); const r = indexedDB.open('zyxt_lib', 1); r.onupgradeneeded = () => r.result.createObjectStore('docs', {keyPath: 'id'}); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
function libTx(mode, fn) { return libDB().then(db => new Promise((ok, no) => { const tx = db.transaction('docs', mode); const st = tx.objectStore('docs'); const out = fn(st); tx.oncomplete = () => ok(out && out.result !== undefined ? out.result : true); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error); })); }
function libSave(d) { return libTx('readwrite', st => st.put(d.mk ? {id: d.id, name: d.name, mk: d.mk, n: d.mk.L.w.length, thumb: d.thumb || '', date: Date.now()} : {id: d.id, name: d.name, pages: d.pages, n: d.pages.length, thumb: d.pages[0], date: Date.now()})).then(() => true).catch(() => false); }
function libAll() { return libTx('readonly', st => st.getAll()).catch(() => []); }
function libList() { return libAll().then(a => (a || []).sort((x, y) => y.date - x.date)); }
function libGet(id) { return libTx('readonly', st => st.get(id)).catch(() => null); }
function libDel(id) { return libTx('readwrite', st => st.delete(id)).catch(() => false); }
function openLibDoc(id, solo) { libGet(id).then(d => { if (!d || !(d.pages || d.mk)) return popCard(aImg('😵'), '找不到這份教材'); if (solo) enterRoom({role: 'solo', lv: homeLv, n: 0}); DOC = {id: d.id, name: d.name, pages: d.pages, mk: d.mk}; if (d.mk) sendDoc(); loadDocPages(0, true, 0); if (!d.mk) sendDoc(); }); }
function renderLib() { const box = $('#libBox'); if (!box) return;
  libList().then(ds => { box.innerHTML = `<button class="libcard add" id="libAdd"><span class="plus">＋</span><b>上傳教材</b><small>PDF・圖片（PPT 請先存成 PDF）</small></button><button class="libcard add" id="libMake"><span class="plus">＋</span><b>自己做一課</b><small>打詞語和句子，自動變成圖卡、遊戲、寫字、小考</small></button>` +
    ds.map(d => `<div class="libcard" data-id="${d.id}"><img src="${d.thumb}" alt=""><b>${esc(d.name)}</b><small>${d.mk ? `${d.n} 個詞` : `${d.n} 頁`}・${new Date(d.date).toLocaleDateString('zh-TW')}</small><div class="lb"><button class="btn" data-open="${d.id}">打開</button>${d.mk ? `<button class="btn" data-edit="${d.id}">修改</button>` : ''}<button class="btn ghost" data-del="${d.id}" title="刪除" aria-label="刪除"><svg class="ico"><use href="#i-trash"/></svg></button></div></div>`).join('');
    $('#libAdd').onclick = () => pickDoc({saveOnly: true}); $('#libMake').onclick = () => MKDOC.edit();
    box.onclick = e => { const o = e.target.closest('[data-open]'), dl = e.target.closest('[data-del]');
      if (o) openLibDoc(o.dataset.open, true); const ed = e.target.closest('[data-edit]'); if (ed) MKDOC.edit(ds.find(x => x.id === ed.dataset.edit));
      if (dl) { const d = ds.find(x => x.id === dl.dataset.del); dlg(`<h3>刪除「${esc(d ? d.name : '')}」？</h3><p>刪除後就找不回來了。</p><div style="display:flex;gap:10px;justify-content:center"><button class="btn ghost" id="libNo">取消</button><button class="btn" id="libYes" style="background:#E5484D">刪除</button></div>`);
        $('#libNo').onclick = () => $('#dlg').classList.add('hide'); $('#libYes').onclick = () => { $('#dlg').classList.add('hide'); libDel(dl.dataset.del).then(renderLib); }; } }; }); }
renderLib();
/* ---------- 清除學習紀錄 ---------- */
function resetDialog() { dlg(`<h3>清除學習紀錄？</h3><p>這台裝置上所有人的「上過的課、上到一半、遊戲星星、老師評分」都會清掉，學生名單和錄音會保留。</p><div style="display:flex;gap:10px;justify-content:center"><button class="btn ghost" id="rsNo">取消</button><button class="btn" id="rsYes" style="background:#E5484D">清除</button></div>`);
  $('#rsNo').onclick = () => $('#dlg').classList.add('hide'); $('#rsYes').onclick = () => { resetRecords(); location.reload(); }; }
$$('.resetBtn').forEach(b => b.onclick = resetDialog);
/* ---- 同步紀錄：iPhone 主畫面 App 和 Safari 的紀錄是分開存的，用檔案搬過去（星星取兩邊最高、紀錄合併，不會互相蓋掉） ---- */
const SYNC_OK = k => /^zyxt_(progress|records|wip|vseen|gstars(_.+)?)$/.test(k);
function syncDump() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && SYNC_OK(k)) o[k] = localStorage.getItem(k); } return {app: 'zyxt', v: 1, at: Date.now(), d: o}; }
function syncMerge(a, b) { if (a == null) return b; if (b == null) return a;
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (Array.isArray(a) && Array.isArray(b)) { const seen = new Set(a.map(x => JSON.stringify(x))); return a.concat(b.filter(x => !seen.has(JSON.stringify(x)))); }
  if (typeof a === 'object' && typeof b === 'object') { const r = {...a}; Object.keys(b).forEach(k => { r[k] = syncMerge(a[k], b[k]); }); return r; }
  return a || b; }
function syncLoad(J) { if (!J || J.app !== 'zyxt' || !J.d) throw new Error('bad'); let n = 0;
  Object.keys(J.d).forEach(k => { if (!SYNC_OK(k)) return; let mine = null, theirs = null; try { mine = JSON.parse(localStorage.getItem(k)); } catch (e) {} try { theirs = JSON.parse(J.d[k]); } catch (e) { return; }
    localStorage.setItem(k, JSON.stringify(syncMerge(mine, theirs))); n++; }); return n; }
function syncDialog() { dlg(`<h3>同步學習紀錄</h3><p style="font-size:15px;line-height:1.6">iPhone「加到主畫面的 App」和「Safari 網頁」是分開存紀錄的。<br>① 在有星星的那邊按「匯出」，存到「檔案」。<br>② 到另一邊按「匯入」，選那個檔案。<br>星星會取兩邊最高的，紀錄會合併，不會被蓋掉。</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:12px"><button class="btn pri" id="syncOut">⬇︎ 匯出紀錄</button><button class="btn" id="syncIn">⬆︎ 匯入紀錄</button><button class="btn ghost" data-close>關閉</button></div><input type="file" id="syncFile" accept="application/json,.json" hidden>`);
  $('#syncOut').onclick = async () => { const blob = new Blob([JSON.stringify(syncDump())], {type: 'application/json'}); const name = `zhuyin-progress-${new Date().toISOString().slice(0, 10)}.json`;
    try { const f = new File([blob], name, {type: 'application/json'}); if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title: '注音學習紀錄'}); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
  $('#syncIn').onclick = () => $('#syncFile').click();
  $('#syncFile').onchange = e => { const f = e.target.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { try { const n = syncLoad(JSON.parse(fr.result)); $('#dlg').classList.add('hide'); popCard(aImg('⭐'), `同步好了！（${n} 項）`); setTimeout(() => location.reload(), 1200); } catch (x) { popCard(aImg('🤔'), '這個檔案不是學習紀錄'); } }; fr.readAsText(f); }; }
$('#syncBtn') && ($('#syncBtn').onclick = syncDialog);
// 自己練習（點課程卡片）不會開鏡頭；這顆按鈕把同一課改成線上課，才能開鏡頭和麥克風
$('#rGoLive') && ($('#rGoLive').onclick = () => { const p = profiles[cur] || {}; linkDialog(p.name, S.lv, S.n); });

/* 開鏡頭／麥克風：連線時自動問一次；之後點自己的視訊格也能打開或關掉（手機上看不到側邊按鈕） */
function mediaDlg(first) { const ad = lvOf(S.lv).adult; const on = MED.mic || MED.cam;
  const title = first ? (S.role === 'teacher' ? '學生進來了！' : (ad ? 'Teacher is here!' : '老師來了！')) : (ad ? 'Camera & mic' : '鏡頭和麥克風');
  dlg(`<h3>${title}</h3><p>${ad ? 'Turn on your mic and camera so you can talk.' : '打開麥克風和鏡頭，就可以跟' + (S.role === 'teacher' ? '學生' : '老師') + '說話囉'}</p><div style="display:flex;flex-direction:column;gap:10px;align-items:center">
    <button class="btn pri" id="medOn" style="font-size:22px;padding:14px 26px">${ad ? 'Mic + camera' : '打開麥克風和鏡頭'}</button><button class="btn" id="medMic">🎤 ${ad ? 'Mic only' : '只開麥克風'}</button>${on ? `<button class="btn" id="medOff">🔇 ${ad ? 'Turn off' : '全部關掉'}</button>` : ''}<button class="btn ghost" data-close>${ad ? 'Not now' : '先不要'}</button></div>`);
  $('#medOn').onclick = () => { closeDlg(); setMedia(true, true); }; $('#medMic').onclick = () => { closeDlg(); setMedia(true, false); }; if ($('#medOff')) $('#medOff').onclick = () => { closeDlg(); setMedia(false, false); }; }
$('#vLocal').addEventListener('click', () => { if (S.role !== 'solo') mediaDlg(false); });
if ($('#rCam')) $('#rCam').onclick = () => { if (S.role !== 'solo') mediaDlg(false); };
/* 手機鎖屏／切換 App 回來、或網路恢復：自動重新連線 */
(function () { const wake = () => { try { if (!S.room || S.role === 'solo' || document.hidden) return; if (!peer || peer.destroyed) { startNet(); return; }
    if (peer.disconnected) { try { peer.reconnect(); } catch (e) {} }
    if (S.role !== 'teacher' && S._reconnect && !conns.some(c => c.open)) S._reconnect(); } catch (e) {} };
  document.addEventListener('visibilitychange', wake); window.addEventListener('online', wake); window.addEventListener('pageshow', wake); setInterval(wake, 8000); })();
/* 遠端視訊：只要真的有畫面就收起 logo；沒畫面才顯示 */
(function () { const sync = () => { try { const v = $('#remoteV'), ph = $('#remotePh'); if (!v || !ph) return; const st = v.srcObject; const ok = !!(st && st.getVideoTracks().some(t => t.readyState === 'live' && !t.muted) && v.videoWidth > 0); ph.classList.toggle('hide', ok); } catch (e) {} };
  ['playing', 'loadedmetadata', 'resize', 'emptied'].forEach(ev => { const v = $('#remoteV'); if (v) v.addEventListener(ev, sync); });
  setInterval(sync, 1500); window.__syncRemotePh = sync; })();
/* 專注模式的浮動「面板」鈕（手機老師用） */
(function () { const f = $('#ctlFab'); if (f) f.onclick = () => document.body.classList.add('ctl-open'); })();
/* 手機控制面板抽屜 */
(function () { const set = on => { document.body.classList.toggle('ctl-open', on); const b = $('#rCtl'); if (b) b.setAttribute('aria-pressed', on); };
  const b = $('#rCtl'); if (b) b.onclick = () => set(!document.body.classList.contains('ctl-open'));
  const x = $('#ctlClose'); if (x) x.onclick = () => set(false); const g = $('#ctlBg'); if (g) g.onclick = () => set(false);
  // On a phone, close the control drawer after selecting an action.
  // Keep it open while adjusting sliders, typing in chat, or using the camera.
  const side = $('#room .side');
  if (side) side.addEventListener('click', e => {
    if (!document.body.classList.contains('ctl-open')) return;
    if (!matchMedia('(max-width:900px), (max-height:520px)').matches) return;
    const action = e.target.closest('button');
    if (!action || action.id === 'ctlClose') return;
    if (action.closest('.chatf') || action.closest('.vid')) return;
    set(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); }); window.addEventListener('resize', () => { if (innerWidth > 900 && innerHeight > 520) set(false); }); })();
window.__ZY = {get progress() { return progress; }, get records() { return records; }, get ROLE() { return ROLE; }, LS, rIdx, progSnap, tProgGet, renderTeach, renderHome};
/* 上課時一起讀書：老師挑書，兩邊同一間教室開同一本，翻頁同步 */
// Book turns discard the current classroom page's annotations on both peers.
// Reuse the classroom's existing whiteboard canvas over the current story illustration.
window.__rdMountInk = root => {
  const art = root && root.querySelector('.rd-art');
  if (!art || !window.__rdClass) return;
  if (cv.parentNode !== art) art.appendChild(cv);
  drawInk();
};
window.__rdUnMountInk = () => {
  const stage = document.getElementById('stage');
  if (stage && cv.parentNode !== stage) stage.appendChild(cv);
  drawInk();
};
window.__rdClearBookInk = () => {
  if (!window.__rdClass) return;
  S.ink.bk = [];
  live = {};
  selItem = null;
  drawInk(); // 兩邊翻頁時各自清掉書上的筆跡；教材頁的筆跡不動
};
window.__rdPg = (id, p) => { if (window.__rdApply || !conns.length) return; net({t: 'bpg', id, p}); };
window.__rdActivity = m => { if (!window.__rdApply && window.__rdClass && m) net({t:'bact', id:m.id, p:m.p, kind:m.kind, i:m.i}); };
window.__rdClose = () => { window.__clsBook = null; setTimeout(() => window.CP && CP.sync(), 0); if (!window.__rdRemote && S.role !== 'solo' && window.__rdClass) net({t: 'bookEnd'}); };

/* 一起上課：一起讀英文書、一起玩遊戲、一起看影片（v276）
   做法：老師那台「真的在跑」，畫面用鏡像即時傳給學生，兩邊看到的永遠是同一個畫面；
   學生按的每一下會傳回老師那台執行，聲音也會一起傳過去，所以誰按，兩邊都有聲音。
   鏡像畫在一個固定 1280×800 的框（iframe）裡，所以手機、iPad、電腦看到的排版完全一樣；
   白板的畫筆在它上面，照常可以用。中文繪本用 reading.js 原本的翻頁同步。 */
(function () {
  const OV = {game: 'gameOv', vid: 'vidOv', en: 'rdOv', math: 'mathOv'}, BIG = 400;
  const inRoom = () => S.role !== 'solo' && !!S.role && !$('#room').classList.contains('hide');
  const online = () => conns.some(c => c.open);
  const adult = () => { try { return !!lvOf(S.lv).adult; } catch (e) { return false; } };
  const el = id => document.getElementById(id);
  let host = null, view = null, own = 0; // host＝這台在跑；view＝畫面（兩邊都有）

  /* ---------- 圖片代碼：網站內建的圖兩邊都有，只傳代碼不傳整張圖 ---------- */
  let REV = null; const rev = u => { if (!REV) { REV = new Map(); [window.IMGS, window.XIMG].forEach(T => T && Object.keys(T).forEach(k => { if (typeof T[k] === 'string') REV.set(T[k], k); })); } return REV.get(u); };

  /* ---------- 隱藏的執行區（只在負責跑的那台） ---------- */
  function box() { let b = el('cpHost'); if (!b) { b = document.createElement('div'); b.id = 'cpHost'; b.setAttribute('aria-hidden', 'true'); b.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:800px;overflow:hidden;opacity:0;pointer-events:none;z-index:-1;transform:translateZ(0);contain:strict'; document.body.appendChild(b); } return b; }

  /* ---------- 送出畫面 ---------- */
  function Host(k, root) {
    const ids = new WeakMap(), nodes = new Map(), dict = new Map(), dictArr = []; let seq = 0, fresh = null, pend = [], last = 0, tm = 0;
    const h = {k, root, v: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nodes};
    const val = s => { if (s.length < BIG) return s; const c = rev(s); if (c != null) return {i: c}; let n = dict.get(s); if (n == null) { n = dictArr.length; dictArr.push(s); dict.set(s, n); (fresh = fresh || {})[n] = s; } return {d: n}; };
    const id = n => { let i = ids.get(n); if (!i) { i = ++seq; ids.set(n, i); nodes.set(i, n); } return i; };
    const skip = n => (n.nodeType !== 1 && n.nodeType !== 3) || (n.nodeType === 1 && (n.classList.contains('go-pt') || /^(script|style|link|iframe|object|embed)$/i.test(n.tagName)));
    const attrs = n => { const a = []; for (const x of n.attributes) if (!/^on/i.test(x.name)) a.push([x.name, val(x.value)]); return a; };
    const ser = n => n.nodeType === 3 ? [id(n), n.data] : [id(n), n.localName, n.namespaceURI === 'http://www.w3.org/2000/svg' ? 1 : 0, attrs(n), [...n.childNodes].filter(c => !skip(c)).map(ser)];
    const forget = n => { const i = ids.get(n); if (i) { nodes.delete(i); ids.delete(n); } n.childNodes.forEach(forget); };
    const out = (m, list) => { m.t = 'cp'; m.v = h.v; if (list) list.forEach(c => { try { c.open && c.send(m); } catch (e) {} }); else { if (view) view.take(m); net(m); } };
    h.snap = list => { if (list) { pend.push(...mo.takeRecords()); flush(); if (host !== h) return; } fresh = null; const tree = ser(root); fresh = null; out({o: 'open', k, tree, D: Object.assign({}, dictArr), g: h.gate}, list); };
    function flush() { tm = 0; last = performance.now(); const R = pend; pend = []; if (!R.length) return;
      if (!root.classList.contains('on') || !root.isConnected) return end();
      const kids = new Set(), at = new Map(), tx = new Set(), gone = [];
      R.forEach(r => { if (r.type === 'childList') { const ch = [...r.addedNodes, ...r.removedNodes]; if (ch.length && ch.every(skip)) return; kids.add(r.target); r.removedNodes.forEach(n => gone.push(n)); }
        else if (r.type === 'attributes') { let a = at.get(r.target); if (!a) at.set(r.target, a = {}); a[r.attributeName] = (a[r.attributeName] || 0) + 1; } else tx.add(r.target); });
      gone.forEach(n => { if (!root.contains(n)) forget(n); });
      const ops = [], was = new Set(); [...kids, ...at.keys(), ...tx].forEach(n => { if (ids.has(n) && root.contains(n)) was.add(n); });
      kids.forEach(n => { if (was.has(n)) ops.push(['c', ids.get(n), [...n.childNodes].filter(c => !skip(c)).map(c => ids.has(c) ? ids.get(c) : ser(c))]); });
      at.forEach((a, n) => { if (!was.has(n)) return; Object.keys(a).forEach(k2 => { if (/^on/i.test(k2)) return; const v = n.getAttribute(k2); const o = ['a', ids.get(n), k2, v == null ? null : val(v)]; if (k2 === 'class' && a[k2] > 1) o.push(1); ops.push(o); }); });
      tx.forEach(n => { if (was.has(n)) ops.push(['t', ids.get(n), n.data]); });
      if (!ops.length) return; const m = {o: 'm', m: ops}; if (fresh) { m.D = fresh; fresh = null; } out(m); }
    const mo = new MutationObserver(R => { pend.push(...R); if (tm) return; const w = 24 - (performance.now() - last); if (w <= 0) flush(); else tm = setTimeout(flush, w); });
    mo.observe(root, {childList: true, subtree: true, attributes: true, characterData: true});
    /* 即時畫面（canvas）的遊戲：老師這邊直接照著畫，學生那邊傳小圖；手指的動作也送回來 */
    let raf = 0, sent = 0, busy = 0; const mini = document.createElement('canvas'), vid = t => { raf = requestAnimationFrame(vid); const w = root.querySelector('.cm-cv'); if (!w) return; const cs = [...w.querySelectorAll('canvas')], c = cs[cs.length - 1]; if (!c || !c.width) return; const i = ids.get(c); if (!i) return; if (view && view.v === h.v) view.paint(i, cs);
      if (busy || !online() || t - sent < 62) return; const open = conns.filter(q => q.open); if (open.some(q => q.dataChannel && q.dataChannel.bufferedAmount > 90000)) return; sent = t; busy = 1; const k = Math.min(1, 760 / c.width); mini.width = Math.round(c.width * k); mini.height = Math.round(c.height * k); const x = mini.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, mini.width, mini.height); try { cs.forEach(q => x.drawImage(q, 0, 0, mini.width, mini.height)); } catch (e) {} try { mini.toBlob(b => { if (!b) { busy = 0; return; } b.arrayBuffer().then(a => { busy = 0; if (host === h) open.forEach(q => { try { q.open && q.send({t: 'cp', o: 'cv', v: h.v, i, b: a}); } catch (e) {} }); }).catch(() => { busy = 0; }); }, 'image/jpeg', .62); } catch (e) { busy = 0; sent = t + 2000; console.warn('cv', e.name); } }; raf = requestAnimationFrame(vid);
    h.ptr = m => { const n = nodes.get(m.id); if (!n || !n.isConnected || !/^pointer(down|move|up|cancel)$/.test(m.k)) return; const e = n.nodeType === 3 ? n.parentNode : n; if (!e.closest('.cm')) return; e.dispatchEvent(new PointerEvent(m.k, {bubbles: true, cancelable: true, pointerId: m.p, clientX: +m.x || 0, clientY: +m.y || 0, pointerType: 'touch', isPrimary: true})); };
    h.stop = () => { cancelAnimationFrame(raf); mo.disconnect(); clearTimeout(tm); }; h.out = out;
    h.act = m => { const n = nodes.get(m.id); if (!n || !n.isConnected) return; const e = n.nodeType === 3 ? n.parentNode : n; if (e.closest(':disabled')) return;
      e.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, view: window})); };
    return h;
  }
  const rootOf = k => el('cpHost') && el('cpHost').querySelector('#' + OV[k]);
  /* 遊戲／影片／英文書要開的時候先問這裡：學生連線中 → 請老師那台開 */
  const take = (k, id) => { if (!inRoom() || S.role !== 'student' || !online()) return false; if (S.lockClick) { popCard(aImg('🙌'), '先聽老師說喔'); return true; } net({t: 'cpr', k, id}); return true; };
  /* 決定視窗放哪裡。上課中：放進隱藏執行區並開始鏡像 */
  function place(o, k) {
    if (!inRoom()) { if (o.parentNode !== document.body) document.body.appendChild(o); return false; }
    closeBook(); closeYT(true); Object.keys(OV).forEach(x => { if (x !== k) shut(x); }); // 一次只開一個
    if (o.parentNode !== box()) box().appendChild(o);
    if (host && host.root === o) { clearInk(); return true; }
    if (host) end(); const h = {starting: 1, root: o, k}; host = h;
    queueMicrotask(() => { if (host !== h) return; host = null; if (!o.classList.contains('on')) return; clearInk(); host = Host(k, o); openView(host.v, k, true); host.snap(); sync(); });
    return true;
  }
  const shut = k => { const r = rootOf(k); if (!r || !r.classList.contains('on')) return; own++; try { if (k === 'game') Games.close(); else if (k === 'vid') Videos.stop(); else if (k === 'math') MathZone.close(); else Reading.close(); } catch (e) {} own--; };
  function end() { const h = host; host = null; if (!h) return; if (h.stop) { h.stop(); net({t: 'cp', o: 'end', v: h.v}); } if (view && view.v === h.v) closeView(); sync(); }

  /* ---------- 顯示畫面 ---------- */
  let frame = null, ready = null;
  function mkFrame() {
    if (frame && frame.isConnected && ready) return ready;
    frame = document.createElement('iframe'); frame.id = 'cpView'; frame.title = '一起上課的畫面'; frame.setAttribute('scrolling', 'no');
    ready = new Promise(res => { frame.onload = () => { const d = frame.contentDocument; if (!d || d.__cp) return res(d); d.__cp = 1;
      document.querySelectorAll('style,link[rel="stylesheet"]').forEach(s => { if (s.closest('#stage,#cpHost')) return; d.head.appendChild(d.importNode(s, true)); });
      const st = d.createElement('style'); st.textContent = 'html,body{margin:0;width:1280px;height:800px;overflow:hidden;background:#fff}html,body,*{-webkit-user-select:none;user-select:none}body{touch-action:manipulation}#gameOv,#vidOv,#rdOv,#mathOv{z-index:1!important}#rdOv.en .en-body{max-width:1120px}#vidOv{background:#1d2740}'; d.head.appendChild(st);
      document.querySelectorAll('body>svg').forEach(s => { if (s.querySelector('symbol,defs')) d.body.appendChild(d.importNode(s, true)); });
      const r = d.createElement('div'); r.id = 'cpRoot'; d.body.appendChild(r); wire(d); res(d); }; });
    frame.srcdoc = '<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"></head><body></body></html>';
    $('#stage').insertBefore(frame, $('#ink')); return ready;
  }
  function openView(v, k, mine) {
    const w = view = {v, k, mine, nodes: new Map(), rev: new WeakMap(), D: {}, q: [], doc: null};
    const dec = x => x && typeof x === 'object' ? (x.i != null ? IM(x.i) : w.D[x.d] || '') : x;
    const okAttr = (n, x) => !/^on/i.test(n) && n !== 'srcdoc' && !(/^(href|src|xlink:href|action)$/i.test(n) && /^\s*javascript:/i.test(x));
    const build = t => { const d = w.doc; let n; if (t.length === 2) n = d.createTextNode(t[1]); else { const tag = /^(script|iframe|object|embed|link|style|base|meta)$/i.test(t[1]) ? 'span' : t[1]; n = t[2] ? d.createElementNS('http://www.w3.org/2000/svg', tag) : d.createElement(tag);
        t[3].forEach(([a, x]) => { x = dec(x); if (okAttr(a, x)) try { n.setAttribute(a, x); } catch (e) {} }); if (tag === 'img') n.onerror = () => { n.style.visibility = 'hidden'; }; t[4].forEach(c => n.appendChild(build(c))); }
      w.nodes.set(t[0], n); w.rev.set(n, t[0]); return n; };
    const run = m => { if (m.D) Object.assign(w.D, m.D);
      if (m.o === 'open') { const r = w.doc.getElementById('cpRoot'); w.nodes.clear(); r.textContent = ''; w.doc.body.className = document.body.className.replace(/\bfocus\b/, '') + (S.role === 'student' ? ' v-s' : ' v-t'); w.root = build(m.tree); r.appendChild(w.root); return; }
      (m.m || []).forEach(o => { const n = w.nodes.get(o[1]); if (!n) return;
        if (o[0] === 't') { n.data = o[2]; return; }
        if (o[0] === 'a') { const x = dec(o[3]); if (x == null) return n.removeAttribute(o[2]); if (!okAttr(o[2], x)) return; if (o[2] === 'src' && n.localName === 'img') n.style.visibility = '';
          if (o[2] === 'style' && n.style && n.style.transition) void n.offsetWidth; if (o[4]) { n.setAttribute('class', ''); void (n.offsetWidth || (n.getBBox && 0)); } try { n.setAttribute(o[2], x); } catch (e) {} return; }
        const want = o[2].map(c => typeof c === 'number' ? w.nodes.get(c) : build(c)).filter(Boolean), keep = new Set(want);
        [...n.childNodes].forEach(c => { if (!keep.has(c) && !(c.classList && c.classList.contains('go-pt'))) { if (window.freeCv && c.querySelectorAll) { if (c.localName === 'canvas') setTimeout(() => { if (!c.isConnected) c.width = c.height = 1; }, 1500); else freeCv(c); } c.remove(); } }); let at = n.firstChild; want.forEach(c => { while (at && at.classList && at.classList.contains('go-pt')) at = at.nextSibling; if (at === c) at = at.nextSibling; else n.insertBefore(c, at); }); }); };
    w.paint = (i, cs) => { const n = w.nodes.get(i); if (!n || n.localName !== 'canvas') return; const c = cs[cs.length - 1]; if (n.width !== c.width || n.height !== c.height) { n.width = c.width; n.height = c.height; } const x = n.getContext('2d'); x.clearRect(0, 0, n.width, n.height); try { cs.forEach(q => x.drawImage(q, 0, 0, n.width, n.height)); } catch (e) {} };
    w.jpg = m => { if (w.dec) { w.nxt = m; return; } w.dec = 1; const u = URL.createObjectURL(new Blob([m.b], {type: 'image/jpeg'})), im = new Image(), fin = () => { URL.revokeObjectURL(u); w.dec = 0; const z = w.nxt; w.nxt = null; if (z && view === w) w.jpg(z); }; im.onload = () => { if (view === w) w.paint(m.i, [im]); fin(); }; im.onerror = fin; im.src = u; };
    w.take = m => { if (m.o === 'open' || m.o === 'm') { if (!w.doc) w.q.push(m); else try { run(m); } catch (e) { console.warn('cp', e); } } };
    mkFrame().then(d => { if (view !== w) return; w.doc = d; frame.classList.add('on'); const q = w.q; w.q = []; q.forEach(w.take); });
  }
  function closeView() { view = null; if (frame) { frame.classList.remove('on'); try { frame.contentDocument.getElementById('cpRoot').textContent = ''; } catch (e) {} } }

  /* ---------- 點畫面 ---------- */
  function mayTap(n) { if (S.role !== 'student') return true; if (S.lockClick) { popCard(aImg('🙌'), '先聽老師說喔'); return false; }
    if (S.follow && online() && n.closest('.go-x,.vo-x,.rd-x,.rd-x2,.mo-x,[data-x="hub"]')) { popCard(aImg('🙌'), adult() ? 'Your teacher will close it' : '老師會幫你關喔'); return false; } return true; }
  function tap(n, x, y, quiet) { const w = view; if (!w || !w.root) return; while (n && !w.rev.has(n)) n = n.parentNode; if (!n) return; const e = n.nodeType === 3 ? n.parentNode : n; if (!mayTap(e)) return; const id = w.rev.get(n);
    if (w.mine) { if (host && host.act) host.act({id}); } else net({t: 'cpi', v: w.v, e: 'click', id, x, y}); if (!quiet) { ring(x, y, 'me'); if (w.mine) net({t: 'cpi', v: w.v, e: 'ring', x, y}); } }
  function ring(x, y, c) { const r = document.createElement('i'); r.className = 'cp-ring ' + (c || ''); r.style.left = x + 'px'; r.style.top = y + 'px'; $('#stage').appendChild(r); setTimeout(() => r.remove(), 650); }
  let scLock = 0;
  function wire(d) {
    const poke = e => { try { document.body.dispatchEvent(new Event(e.type, {bubbles: true})); } catch (x) {} }; ['pointerdown', 'touchend', 'click'].forEach(t => d.addEventListener(t, poke, true)); // 讓外層知道「使用者點過了」，手機才肯出聲
    let s = null; const dir = (x, y) => Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
    d.addEventListener('pointerdown', e => { s = {x: e.clientX, y: e.clientY, n: e.target}; }, true);
    d.addEventListener('pointerup', e => { const a = s; s = null; if (!a || !a.n.closest) return; const dx = e.clientX - a.x, dy = e.clientY - a.y, far = Math.max(Math.abs(dx), Math.abs(dy)); if (far < 26) return;
      if (a.n.closest('.x-bd')) { const b = d.querySelector(`[data-d="${dir(dx, dy)}"]`); if (b) tap(b, e.clientX, e.clientY, 1); s = null; swal = Date.now(); return; } // 數字合體：滑一滑
      const g = a.n.closest('.x-gd [data-p]'), u = d.elementFromPoint(e.clientX, e.clientY), g2 = u && u.closest('.x-gd [data-p]'); if (g && g2 && g !== g2) { tap(g, a.x, a.y, 1); tap(g2, e.clientX, e.clientY, 1); swal = Date.now(); return; } // 找字：從頭拉到尾
      if (Math.abs(dx) > 70 && Math.abs(dx) > 1.6 * Math.abs(dy) && a.n.closest('.en-pp,.en-passage')) { turn(dx < 0); swal = Date.now(); } }, true);
    /* 用手指拖、按住的遊戲：把動作送到老師那台 */
    const PZ = '.cm-cv,.bw,.xg.bd,.be-b,.slz-b', on = new Map(); let mt = 0; const send = (k, id, e) => { const w = view, m = {id, k, x: Math.round(e.clientX * 10) / 10, y: Math.round(e.clientY * 10) / 10, p: (w.mine ? 1000 : 2000) + e.pointerId % 900}; if (w.mine) host && host.ptr && host.ptr(m); else net({t: 'cpi', v: w.v, e: 'ptr', ...m}); };
    d.addEventListener('pointerdown', e => { const z = e.target.closest && e.target.closest(PZ), w = view; if (!z || !w || !w.root || e.target.closest('.cm-cv button')) return; let n = e.target; while (n && !w.rev.has(n)) n = n.parentNode; if (!n || !mayTap(n)) return; on.set(e.pointerId, w.rev.get(n)); try { z.setPointerCapture(e.pointerId); } catch (x) {} send('pointerdown', w.rev.get(n), e); }, true);
    d.addEventListener('pointermove', e => { const i = on.get(e.pointerId); if (i == null || !view) return; const t = performance.now(); if (!view.mine && t - mt < 14) return; mt = t; send('pointermove', i, e); }, true); ['pointerup', 'pointercancel'].forEach(k => d.addEventListener(k, e => { const i = on.get(e.pointerId); if (i == null) return; on.delete(e.pointerId); if (view) { if (!view.mine) send('pointermove', i, e); send(k, i, e); } }, true));
    let swal = 0; d.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (e.target.closest && e.target.closest(PZ) && !e.target.closest('.slz-b,.cm-end,.cm-cv button')) return; if (Date.now() - swal < 350) return; tap(e.target, e.clientX, e.clientY); }, true);
    d.addEventListener('contextmenu', e => e.preventDefault());
    d.addEventListener('scroll', e => { const w = view, n = e.target; if (!w || Date.now() < scLock || !n || n.nodeType !== 1 || !w.rev.has(n)) return; const m = {id: w.rev.get(n), y: n.scrollTop / Math.max(1, n.scrollHeight - n.clientHeight)}; if (w.mine) net({t: 'cp', o: 'scr', v: w.v, ...m}); else net({t: 'cpi', e: 'scr', v: w.v, ...m}); }, true);
    d.addEventListener('keydown', e => { if (keys(e)) e.preventDefault(); });
  }
  const scr = m => { const n = view && view.nodes.get(m.id); if (!n || !(m.y >= 0)) return; scLock = Date.now() + 250; n.scrollTop = m.y * (n.scrollHeight - n.clientHeight); };
  const vis = q => view && view.doc && [...view.doc.querySelectorAll(q)].find(b => !b.disabled && !b.hidden && b.offsetParent);
  function turn(fwd) { const b = vis(fwd ? '.nx,.en-next' : '.pv'); if (b) { tap(b, 0, 0, 1); return true; } return false; }

  /* ---------- 聲音：老師那台發出什麼，學生那台也發 ---------- */
  const snd = (e, o) => { if (host && host.out && online()) net(Object.assign({t: 'cp', o: 's', v: host.v, e}, o)); };
  function hear(m) {
    if (!unlocked) { needTap(m); return; }
    try { if (m.e === 'S') { const z = window.CALM && CALM.raw; if (z && z[m.k]) z[m.k](...(m.a || [])); } else if (m.e === 'fx') { if (SFX[m.k]) SFX[m.k](m.a); } else if (m.e === 'burst') burst(m.n); else if (m.e === 'say') speak(m.x); else if (m.e === 'x') { clearTimeout(spkT); speechSynthesis.cancel(); }
      else if (m.e === 'ph') Reading.phon(m.k); else if (m.e === 'pre') { if (window.TTS) TTS.preload(m.x, m.l); } else if (m.e === 'pt') { if (view && view.root) pt2(m.x, m.y); }
      else if (m.e === 'ss') { const u = new SpeechSynthesisUtterance(m.x); u.lang = m.l; u.rate = m.r || 1; u.pitch = m.p || 1; if (m.vol != null) u.volume = m.vol; if (/^zh/.test(m.l)) { const v = window.ZHV && ZHV(); if (v) u.voice = v; } else if (Reading.enVoice) { const v = Reading.enVoice(); if (v) u.voice = v; } speechSynthesis.speak(u); } } catch (e) {} }
  function needTap(m) { if (m && /^(say|ss)$/.test(m.e)) window.__pendSay = m.x; if ($('#tapSnd')) return; document.body.insertAdjacentHTML('beforeend', `<button id="tapSnd" class="btn pri" style="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:170;font-size:22px;padding:16px 28px">${adult() ? 'Tap for sound' : '點一下，打開聲音'}</button>`); }
  function pt2(x, y) { const d = view.doc, o = view.root; if (!d || !o) return; for (let k = 0; k < 10; k++) { const p = d.createElement('i'); p.className = 'go-pt'; p.textContent = ['⭐', '✨', '💛', '🎈'][k % 4]; p.style.left = x + 'px'; p.style.top = y + 'px'; o.appendChild(p); const a = Math.random() * 6.283, r = 60 + Math.random() * 80; p.animate([{transform: 'translate(-50%,-50%) scale(.4)', opacity: 1}, {transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(1.1)`, opacity: 0}], {duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)'}).onfinish = () => p.remove(); } }
  /* 遊戲、影片、英文書都走 GAPI 或 speechSynthesis，在這兩個地方攔就夠了；教室自己的音效（稱讚、星星）另有同步，不重複送 */
  { const G = window.GAPI, fx = {}; Object.keys(SFX).forEach(k => { fx[k] = a => { snd('fx', {k, a}); return SFX[k](a); }; }); G.SFX = fx;
    const b0 = G.burst, s0 = G.speak, x0 = G.stopSpeech; G.burst = n => { snd('burst', {n}); return b0(n); }; G.speak = t => { snd('say', {x: t}); own++; try { return s0(t); } finally { own--; } }; G.stopSpeech = () => { snd('x'); own++; try { return x0(); } finally { own--; } };
    const w0 = G.who; G.who = () => { const w = w0(); if (!inRoom() || !S.name) return w; if (S.role === 'student' && w.name === S.name) return w; // 上課時用「這位學生」的名字和進度（主角、題目、星星才會對）
      const T = S.role === 'teacher' ? tProgGet()[slotOf()] : null, lv = S.lv === 'doc' ? (S.prevLv || 'k') : S.lv, L = lvOf(lv), pr = (T && T.name === S.name && T.progress && T.progress[lv]) || prog(S.name, lv) || {}, done = Object.keys(pr).map(Number); return {name: S.name, lv, next: L.lessons[S.n] || null, doneFocus: done.concat(Array.from({length: S.n}, (_, i) => i)).map(n => L.lessons[n] && L.lessons[n].focus)}; }; }
  try { const ss = window.speechSynthesis; if (ss) { const sp = ss.speak.bind(ss), cn = ss.cancel.bind(ss);
    ss.speak = u => { if (u && !u.__own && !own && String(u.text || '').trim()) snd('ss', {x: u.__raw || u.text, l: u.lang || 'zh-TW', r: u.rate, p: u.pitch, vol: u.volume < 1 && u.volume > 0 ? u.volume : undefined}); return sp(u); }; ss.cancel = () => { if (!own && !window.__ownSay) snd('x'); return cn(); }; } } catch (e) {}
  if (window.TTS) { const p0 = TTS.preload; TTS.preload = (x, l) => { snd('pre', {x, l}); return p0(x, l); }; }

  /* ---------- 成績：老師那台玩完，記到學生自己的裝置 ---------- */
  const SAVE = /^zyxt_(gstars|books_done|en_prog|math|paint|geo)_(.+)$|^zyxt_vseen$/, set0 = Storage.prototype.setItem; let saving = 0;
  Storage.prototype.setItem = function (k, v) { const r = set0.apply(this, arguments); try { if (!saving && this === localStorage && S.role === 'teacher' && inRoom() && host && host.out && SAVE.test(k)) { const m = k.match(SAVE); if (!m[2] || m[2] === S.name) net({t: 'cps', k, v: JSON.parse(v)}); } } catch (e) {} return r; };
  const merge = (a, b) => { if (a == null) return b; if (b == null) return a; if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b); if (Array.isArray(a) && Array.isArray(b)) { const s = new Set(a.map(x => JSON.stringify(x))); return a.concat(b.filter(x => !s.has(JSON.stringify(x)))).slice(-80); } if (typeof a === 'object' && typeof b === 'object') { const o = Object.assign({}, a); Object.keys(b).forEach(k => { if (k !== '__proto__') o[k] = merge(a[k], b[k]); }); return o; } return a; };
  function gotSave(m) { if (S.role !== 'student' || typeof m.k !== 'string' || !SAVE.test(m.k)) return; const x = m.k.match(SAVE); if (x[2] && x[2] !== S.name) return; let a = null; try { a = JSON.parse(localStorage.getItem(m.k) || 'null'); } catch (e) {} saving = 1; try { localStorage.setItem(m.k, JSON.stringify(x[1] === 'paint' && window.PAINT ? PAINT.merge(a, m.v) : merge(a, m.v))); } finally { saving = 0; }
    try { if (window.QUEST && x[1] !== 'paint' && x[1] !== 'geo') QUEST.mark(m.k === 'zyxt_vseen' ? 'l' : /books|en_prog/.test(m.k) ? 'r' : 'p'); } catch (e) {} try { window.sendProg && setTimeout(window.sendProg, 400); } catch (e) {} }

  /* ---------- YouTube：播放、暫停、快轉兩邊一起 ---------- */
  let yt = null; const ytApi = () => window.YT && YT.Player ? Promise.resolve() : (ytApi.p = ytApi.p || new Promise((ok, no) => { const o = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { o && o(); ok(); }; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytApi.p = null; no(); }; document.head.appendChild(s); }));
  const ytNow = () => yt && yt.play ? yt.at + (Date.now() - yt.t0) / 1000 : yt ? yt.at : 0;
  function openYT(id, at, play) {
    if (!/^[\w-]{11}$/.test(id)) return; closeBook(); Object.keys(OV).forEach(shut); if (host) end(); closeView(); closeYT(true);
    const o = document.createElement('div'); o.id = 'cpYT'; o.innerHTML = '<div id="cpYTp"></div><div class="cp-ytm"></div>'; $('#stage').insertBefore(o, $('#ink')); const y = yt = {id, o, p: null, at: at || 0, t0: Date.now(), play: play !== false, ok: 0, hush: 0};
    const msg = t => { const e = o.querySelector('.cp-ytm'); e.textContent = t; e.classList.toggle('on', !!t); }; clearInk(); sync();
    ytApi().then(() => { if (yt !== y) return; y.p = new YT.Player('cpYTp', {width: 1280, height: 800, videoId: id, host: 'https://www.youtube-nocookie.com', playerVars: {autoplay: y.play ? 1 : 0, start: Math.floor(ytNow()), rel: 0, modestbranding: 1, playsinline: 1}, events: {
      onReady: () => { if (y.play) { y.p.playVideo(); setTimeout(() => { if (yt === y && !y.ok && !y.err) msg(adult() ? 'Tap the video to start' : '點一下影片，就會開始'); }, 2500); } },
      onError: () => { y.err = 1; msg(adult() ? 'This video cannot be played here. Please pick another one.' : '這支影片不能在這裡播放，請換一支'); },
      onStateChange: e => { const s = e.data; if (s === 1) msg(''); if (s !== 1 && s !== 2) return; const t = y.p.getCurrentTime();
        if (s === 1 && !y.ok) { y.ok = 1; if (y.play && Math.abs(ytNow() - t) > 1.5) { y.hush = Date.now() + 1200; y.p.seekTo(ytNow(), true); } return; } // 第一次開始播：追上對方的時間
        if (Date.now() < y.hush) return; if (S.role === 'student' && S.lockClick) { ytCmd({play: y.play, at: ytNow()}); popCard(aImg('🙌'), '先聽老師說喔'); return; }
        y.play = s === 1; y.at = t; y.t0 = Date.now(); net({t: 'yt', o: 'st', id, play: y.play, at: t}); } }}); }).catch(() => msg(adult() ? 'Cannot reach YouTube' : '連不上 YouTube，請檢查網路'));
    y.hb = setInterval(() => { if (yt !== y || S.role !== 'teacher' || !y.p || !y.p.getCurrentTime || !y.ok) return; try { y.at = y.p.getCurrentTime(); y.t0 = Date.now(); net({t: 'yt', o: 'st', id, play: y.play, at: y.at, hb: 1}); } catch (e) {} }, 5000);
  }
  function ytCmd(m) { const y = yt; if (!y) return; y.play = !!m.play; y.at = +m.at || 0; y.t0 = Date.now(); if (!y.p || !y.p.getPlayerState || !y.ok) return; const s = y.p.getPlayerState(), d = Math.abs(y.p.getCurrentTime() - y.at); if (m.hb && d < 1.5 && (s === 3 || (s === 1) === y.play)) return; y.hush = Date.now() + 500; if (d > .8) y.p.seekTo(y.at, true); if (y.play) y.p.playVideo(); else y.p.pauseVideo(); }
  function closeYT(quiet) { const y = yt; if (!y) return; yt = null; clearInterval(y.hb); try { y.p && y.p.destroy(); } catch (e) {} y.o.remove(); if (!quiet) net({t: 'yt', o: 'end'}); sync(); }
  const playYT = id => { if (!inRoom()) return false; openYT(id, 0, true); net({t: 'yt', o: 'open', id, at: 0, play: true}); return true; };

  /* ---------- 白板狀態 ---------- */
  const kind = () => yt ? 'yt' : view ? view.k : document.querySelector('#stage>#rdOv.rd-class.on') ? 'book' : '';
  const inkPage = () => { const k = kind(); return k === 'book' ? 'bk' : k ? 'ov' : S.page; };
  let was = ''; function sync() { const k = kind(); document.body.classList.toggle('ov-open', !!k); document.body.dataset.ov = k; const pg = S.pages && S.pages[S.page], xp = !!k && !!pg && pg.kind === 'add'; document.body.classList.toggle('on-xp', xp); if (k === was) return; $('#ovBack').textContent = adult() && S.role === 'student' ? 'Back to class' : '回到教室'; const had = was; was = k; $('#stampPop').classList.add('hide'); selItem = null; if ($('#selDel')) $('#selDel').style.display = 'none'; if (k) setTool('hand'); else if (had && S.pages[S.page]) setTool(S.pages[S.page].tool); drawInk(); }
  const clearInk = () => { S.ink.ov = []; live = {}; drawInk(); };
  const closeBook = () => closeClassBook();
  function closeAll(tell) { const b = el('rdOv'); if (b && b.classList.contains('rd-class') && b.classList.contains('on')) { if (tell && window.__rdClass) Reading.close(); else closeClassBook(); } Object.keys(OV).forEach(shut); if (host) end(); if (view && !view.mine) { if (tell) net({t: 'cpi', v: view.v, e: 'end'}); closeView(); } closeYT(!tell); sync(); }
  const back = () => { if (S.role === 'student' && S.follow && online()) { popCard(aImg('🙌'), adult() ? 'Your teacher will close it' : '老師會幫你關喔'); return; } closeAll(true); };

  /* ---------- 收訊息 ---------- */
  function onNet(m, c) {
    if (m.t === 'cp') {
      if (m.o === 'open') { if (S.role === 'teacher' || !m.tree) return true; closeClassBook(); Object.keys(OV).forEach(shut); if (host) end(); closeYT(true); closeView(); openView(m.v, m.k, false); view.take(m); clearInk(); sync(); return true; }
      if (m.o === 'end') { if (view && !view.mine && view.v === m.v) { closeView(); sync(); } return true; }
      if (!view || view.mine || view.v !== m.v) return true; if (m.o === 'm') view.take(m); else if (m.o === 'cv') { if (m.b) view.jpg(m); } else if (m.o === 's') hear(m); else if (m.o === 'scr') scr(m); return true; }
    if (m.t === 'cpi') { if (m.e === 'ring') { if (view && view.v === m.v) ring(+m.x || 0, +m.y || 0); return true; } if (!host || !host.act || host.v !== m.v) return true;
      if (m.e === 'click') { if (S.lockClick) return true; window.__cpStu = 1; try { host.act(m); } finally { window.__cpStu = 0; } if (m.x) ring(+m.x || 0, +m.y || 0); } else if (m.e === 'ptr') { if (!S.lockClick || /up|cancel/.test(m.k)) host.ptr(m); } else if (m.e === 'scr') scr(m); else if (m.e === 'end') closeAll(false); return true; }
    if (m.t === 'cpr') { if (S.role !== 'teacher' || S.lockClick) return true; open(m.k, m.id); return true; }
    if (m.t === 'cps') { gotSave(m); return true; }
    if (/^xp/.test(m.t)) { xNet(m); return true; }
    if (m.t === 'yt') { if (m.o === 'open') openYT(m.id, m.at, m.play); else if (m.o === 'st') { if (yt && yt.id === m.id) ytCmd(m); else if (!yt && S.role === 'student') openYT(m.id, m.at, m.play); } else closeYT(true); return true; }
    return false;
  }
  /* 有人剛連上：把正在進行的東西補給他 */
  function greet(c) { if (host && host.snap) host.snap([c]); else if (yt) { try { c.send({t: 'yt', o: 'open', id: yt.id, at: ytNow(), play: yt.play}); } catch (e) {} } else if (kind() === 'book' && window.__clsBook) { const o = el('rdOv'); try { c.send({t: 'book', id: window.__clsBook, solo: 1}); c.send({t: 'bpg', id: window.__clsBook, p: o._p ? o._p() : 0}); } catch (e) {} } }
  function open(k, id) { if (k === 'book') { openClassBook(String(id)); return; } if (k === 'game') Games.open(String(id)); else if (k === 'math') MathZone.open(String(id)); else if (k === 'ad') Games.openAd(String(id)); else if (k === 'vid') Videos.play(String(id)); else if (k === 'phr') Videos.playPhr([+id], 0); else if (k === 'en') Reading.openEn(+id); else if (k === 'yt') playYT(String(id)); }
  /* 鍵盤：書用左右鍵翻頁，遊戲不會翻到下面的教材 */
  function keys(e) { const k = kind(); if (!k) return false; const nx = /^(ArrowRight|PageDown|>|\.|。)$/.test(e.key), pv = /^(ArrowLeft|PageUp|<|,|，)$/.test(e.key);
    if (k === 'game') { const b = !view.mine && /^Arrow/.test(e.key) && view.doc && view.doc.querySelector(`[data-d="${e.key.slice(5).toLowerCase()}"]`); if (b) { tap(b, 0, 0, 1); return true; } return nx || pv; }
    if (!nx && !pv) return false; if (k === 'book') { const b = document.querySelector('#rdOv ' + (nx ? '.rd-next' : '.rd-prev')); if (b && !b.disabled) b.click(); } else if (k === 'en') turn(nx); return true; }

  /* ---------- 畫筆模式也能按按鈕：輕點一下＝按；拖著畫＝畫 ---------- */
  function under(e) { const st = $('#stage').getBoundingClientRect(), x = (e.clientX - st.left) * 1280 / st.width, y = (e.clientY - st.top) * 800 / st.height; const BT = 'button,[role=button],[data-act],a,.w,.zc[data-c],.rd-nm,.rd-opt';
    if (view && view.doc) { const n = view.doc.elementFromPoint(x, y); const b = n && n.closest && n.closest(BT + ',.mz-cell,.mz-box,.mz-d.bw,.gw-hole,.gm-card,.gb-b,.gq-img'); return b ? () => tap(n, x, y) : null; }
    const n = document.elementsFromPoint(e.clientX, e.clientY).find(a => a.id !== 'ink' && a.id !== 'gifL'); const b = n && n.closest && n.closest('#stage') && n.closest(BT); return b && !b.disabled ? () => (n.click ? n : b).click() : null; }

  document.addEventListener('visibilitychange', () => { if (document.hidden && host && host.out && host.k === 'game' && online()) net({t: 'chat', name: '系統', x: '老師暫時離開畫面，遊戲會變慢'}); });
  const pt = (x, y) => { snd('pt', {x, y}); if (view && view.mine && view.doc) pt2(x, y); };
  /* 療癒、反應遊戲自己做的聲音，也傳給學生 */
  if (window.CALM && CALM.S) { const Q = CALM.S, raw = CALM.raw = {}; ['tone', 'noise', 'asmr', 'ring', 'hush'].forEach(k => { raw[k] = Q[k]; Q[k] = (...a) => { snd('S', {k, a: a.map(v => v == null ? 0 : v)}); return raw[k](...a); }; }); }
  window.CP = {pt, wipe: () => { if (!inRoom() || !(S.ink.ov || []).length) return; clearInk(); net({t: 'clr', page: 'ov'}); }, inRoom, take, place, snd, tap, open, playYT, closeAll, back, kind, inkPage, sync, keys, under, onNet, greet, warm: () => { if (inRoom()) mkFrame(); }, get hosting() { return !!(host && host.out); }, get view() { return view; }, get yt() { return yt; }};
  window.__clsPlace = place;
  $('#ovBack') && ($('#ovBack').onclick = back);

  /* ================= 老師挑選：書、遊戲、影片 ================= */
  const h = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const mem = {}; let tabs = null;
  /* ================= 老師自己加的頁面：插在課程裡，兩邊一起翻 ================= */
  const XK = {blank: ['📝', '空白頁'], book: ['📖', '一起讀書'], en: ['📚', '一起讀英文書'], game: ['🎮', '一起玩遊戲'], ad: ['🎮', 'Game'], math: ['➕', '練習數學'], vid: ['🎬', '看注音動畫'], phr: ['🎬', 'Video'], yt: ['📺', '一起看影片']}, xKey = () => S.lv + '-' + (S.lv === 'doc' ? (DOC ? DOC.name : '') : S.n);
  const xOk = x => x && XK[x.k] ? {k: x.k, id: String(x.id == null ? '' : x.id).slice(0, 90), n: String(x.n || XK[x.k][1]).slice(0, 44), by: x.by ? 1 : 0} : null;
  const xIcon = x => { try { if (x.k === 'game') { const g = Games.list().find(q => q.id === x.id) || GX.find(x.id); const i = g && (g.icon || (window.GICON && GICON(g.t.k))); if (i) return `<span class="xp-i">${i}</span>`; } if (x.k === 'yt' && /^[\w-]{11}$/.test(x.id)) return `<img class="xp-c w" src="https://i.ytimg.com/vi/${x.id}/hqdefault.jpg" alt="">`; if (x.k === 'book' || x.k === 'en') { const b = Reading.catalog().find(q => x.k === 'book' ? q.id === x.id : String(q.idx) === x.id && q.lang === 'en'); if (b && b.cover) return `<img class="xp-c" src="${b.cover}" alt="">`; } } catch (e) {} return `<span class="xp-i">${XK[x.k][0]}</span>`; };
  const xPage = x => ({kind: 'add', x, title: x.n, tool: x.k === 'blank' ? 'pen' : 'hand', render: () => { const T = S.role !== 'student', en = adult(); return `<div class="xpg ${x.k === 'blank' ? 'bl' : ''}">${x.k === 'blank' ? '' : `${xIcon(x)}<small>${en ? '' : XK[x.k][1]}</small><h2>${h(x.n)}</h2><button class="btn pri xp-go" data-xp="go">▶ ${en ? 'Start' : '開始'}</button>`}${T ? `<div class="xp-e"><button data-xp="up">◀ 往前移</button><button data-xp="dn">往後移 ▶</button><button data-xp="del">🗑 刪掉這頁</button></div>` : ''}</div>`; }});
  const xList = () => (S.pages || []).map((p, i) => p.kind === 'add' ? [i, p.x] : 0).filter(Boolean), xStore = () => { if (S.role !== 'teacher') return; const a = LS.get('xpages', {}), l = xList(); if (l.length) a[xKey()] = l; else delete a[xKey()]; LS.set('xpages', a); };
  const xApply = l => { S.pages = S.pages.filter(p => p.kind !== 'add'); (Array.isArray(l) ? l : []).forEach(q => { const x = xOk(q && q[1]); if (x) S.pages.splice(Math.max(0, Math.min(S.pages.length, +q[0] || 0)), 0, xPage(x)); }); S.xl = {key: xKey(), l: xList()}; };
  const xLoad = page => { if (S.role === 'teacher') xApply(LS.get('xpages', {})[xKey()] || []); else if (S.role === 'student' && S.xl && S.xl.key === xKey()) xApply(S.xl.l); if (page) S.page = Math.min(page, S.pages.length - 1); }, xSend = () => { if (S.role === 'teacher') net({t: 'xpl', l: xList(), page: S.page}); };
  /* 頁碼變了，每頁的筆跡和作答也要跟著搬 */ const xShift = f => ['ps', 'ink'].forEach(k => { const a = S[k] || {}, b = {}; Object.keys(a).forEach(i => { if (!/^\d+$/.test(i)) { b[i] = a[i]; return; } const j = f(+i); if (j != null) { b[j] = a[i]; if (k === 'ink' && Array.isArray(a[i])) a[i].forEach(q => { if (q && q.page === +i) q.page = j; }); } }); S[k] = b; });
  const xDo = m => { const at = +m.at; let cur = S.page, re = false; if (m.o === 'add') { const x = xOk(m.x); if (!x || !(at >= 0 && at <= S.pages.length)) return; xShift(i => i >= at ? i + 1 : i); S.pages.splice(at, 0, xPage(x)); if (at <= cur) cur++; } else { const p = S.pages[at]; if (!p || p.kind !== 'add') return; if (m.o === 'del') { xShift(i => i === at ? null : i > at ? i - 1 : i); S.pages.splice(at, 1); if (at < cur) cur--; else if (at === cur) { re = true; cur = Math.min(cur, S.pages.length - 1); } } else { const b = at + (m.o === 'up' ? -1 : 1); if (b < 0 || b >= S.pages.length) return; xShift(i => i === at ? b : i === b ? at : i); [S.pages[at], S.pages[b]] = [S.pages[b], S.pages[at]]; if (cur === at) cur = b; else if (cur === b) cur = at; } }
    S.page = cur; S.xl = {key: xKey(), l: xList()}; if (re && !kind()) renderPage(); else { $('#dots').innerHTML = S.pages.map((p, i) => `<button aria-current="${i === S.page}" data-i="${i}" title="${h(p.title || p.kind)}"></button>`).join(''); $('#pgN').textContent = `${S.page + 1} / ${S.pages.length}`; $('#prevBtn').disabled = S.page === 0; $('#nextBtn').disabled = S.page === S.pages.length - 1; } xStore(); };
  const xRun = m => { xDo(m); net(Object.assign({t: 'xpo'}, m)); };
  const xAt = () => { let i = S.page + 1; while (S.pages[i] && S.pages[i].kind === 'add') i++; return i; }; // 連續加幾頁，照加的順序排
  function xAdd(x) { x = xOk(x); if (!x) return; if (S.role === 'student' && online()) { net({t: 'xpq', x}); popCard(aImg('📄'), adult() ? 'Added!' : '加好了！'); return; } const at = xAt(); xRun({o: 'add', at, x}); popCard(aImg('📄'), `「${x.n}」加在第 ${at + 1} 頁`); }
  const xOpen = v => { S.openAdd = v; const can = inRoom() && (S.role === 'teacher' || v); document.body.classList.toggle('can-add', !!can); const b = el('xOpenB'); if (b) { b.setAttribute('aria-pressed', !!v); b.lastChild.textContent = v ? '學生可以加' : '開放學生加'; } };
  function xNet(m) { if (m.t === 'xpq') { if (S.role !== 'teacher' || !S.openAdd || S.lockClick) return; const x = xOk(m.x); if (!x) return; x.by = 1; xRun({o: 'add', at: xAt(), x}); popCard(aImg('📄'), `${S.name || '學生'}加了一頁「${x.n}」`); return; } if (S.role === 'teacher') return; if (m.t === 'xpa') { xOpen(!!m.v); if (m.v) popCard(aImg('📄'), adult() ? 'You can add pages now' : '你也可以加頁面囉！'); } else if (m.t === 'xpl') { xApply(m.l); S.page = Math.max(0, Math.min(S.pages.length - 1, +m.page || 0)); if (!kind()) renderPage(); } else if (m.t === 'xpo') xDo(m); }
  const xGo = x => { if (S.role !== 'teacher' || x.k === 'blank') return; const p = S.page; setTimeout(() => { const q = S.pages[S.page]; if (S.page === p && q && q.x === x && !kind()) open(x.k, x.id); }, 700); };
  $('#slide').addEventListener('click', e => { const b = e.target.closest('[data-xp]'), p = S.pages[S.page]; if (!b || !p || p.kind !== 'add') return; e.stopPropagation(); const o = b.dataset.xp; if (o === 'go') { if (S.role === 'student' && online()) { if (S.lockClick) return popCard(aImg('🙌'), '先聽老師說喔'); net({t: 'cpr', k: p.x.k, id: p.x.id}); } else open(p.x.k, p.x.id); return; } if (S.role === 'student') return; SFX.pop(); xRun({o, at: S.page}); });
  let adding = false; { const b = document.createElement('button'); b.id = 'addPg'; b.className = 'tb'; b.title = '加頁面'; b.innerHTML = '<span>＋</span>'; $('#nextBtn').after(b); b.onclick = () => { if (S.role === 'student' && S.lockClick) return popCard(aImg('🙌'), '先聽老師說喔'); adding = true; pick('game'); };
    const w = document.createElement('div'); w.className = 'tog xp-t'; w.innerHTML = '<button id="xAddB"><b>＋</b>加一頁</button><button id="xOpenB" aria-pressed="false"><b>🙋</b>開放學生加</button>'; $('#togPanel').appendChild(w); el('xAddB').onclick = () => { adding = true; pick('game'); }; el('xOpenB').onclick = () => { xOpen(!S.openAdd); SFX.pop(); net({t: 'xpa', v: S.openAdd}); }; setInterval(() => xOpen(!!S.openAdd), 1500); }
  Object.assign(window.CP, {xLoad, xSend, xList, xApply, xOpen, xGo, xAdd});
  function pick(tab) {
    if (tab === 'art') { SFX.pop(); if (S.role === 'student' && online()) net({t: 'cpr', k: 'game', id: 'x-paint-1'}); else open('game', 'x-paint-1'); return; }
    const ad = adult(); tabs = ad ? [['game', 'Games', 'i-game'], ['vid', 'Videos', 'i-film']] : [['book', '一起讀書', 'i-book'], ['game', '一起玩', 'i-game'], ['math', '算數學', 'i-pencil'], ['vid', '一起看', 'i-film']]; if (!tabs.some(t => t[0] === tab)) tab = tabs[0][0];
    let o = el('clsPick'); if (!o) { o = document.createElement('div'); o.id = 'clsPick'; document.body.appendChild(o); }
    /* 開在白板的位置，鏡頭還看得到 */ if (inRoom()) { const q = $('#stage').getBoundingClientRect(), v = $('#vRemote').getBoundingClientRect(), H = innerHeight, W = innerWidth, st = o.style; if (q.width > 560 && q.height > 430) { st.left = q.left + 'px'; st.top = q.top + 'px'; st.right = W - q.right + 'px'; st.bottom = Math.min(H - q.bottom, 90) + 'px'; } else if (v.height && v.bottom < H * .45 && W < H) { st.left = st.right = st.bottom = '0'; st.top = v.bottom + 6 + 'px'; } o.classList.add('in'); }
    o.innerHTML = `<div class="cp-box" role="dialog" aria-modal="true"><header><div class="cp-tabs">${tabs.map(t => `<button data-t="${t[0]}" aria-pressed="${t[0] === tab}"><svg class="ico"><use href="#${t[2]}"/></svg>${t[1]}</button>`).join('')}</div><button class="cp-x" aria-label="${ad ? 'Close' : '關閉'}">✕</button></header>${adding ? `<p class="cp-add"><b>${ad ? 'Pick one to add as a new page' : '選一個，加成新的一頁'}</b><button data-blank>📝 ${ad ? 'Blank page' : '空白頁'}</button></p>` : ''}<div class="cp-sub"></div><div class="cp-grid g-${tab}"></div></div>`;
    const sub = o.querySelector('.cp-sub'), grid = o.querySelector('.cp-grid'); const go = (k, id, n) => { o.remove(); if (adding) { adding = false; return xAdd({k, id, n}); } if (S.role === 'student' && online()) net({t: 'cpr', k, id}); else open(k, id); };
    const chips = (list, cur) => list.map(c => `<button data-c="${c[0]}" aria-pressed="${c[0] === cur}">${h(c[1])}</button>`).join('');
    const draw = () => { let c = mem[tab];
      if (tab === 'book') { const C2 = [['zh', '中文'], ['zy', '注音故事'], ['en1', 'English K–1'], ['en2', 'English 小二＋']]; c = c || 'zh'; sub.innerHTML = chips(C2, c) + `<input type="search" placeholder="找書名" value="${h(mem.q || '')}">`;
        const list = Reading.catalog().filter(b => c === 'zh' ? b.lang === 'zh' && !b.zy : c === 'zy' ? !!b.zy : b.lang === 'en' && (c === 'en1' ? b.gr <= 1 : b.gr >= 2)).filter(b => !mem.q || b.title.toLowerCase().includes(mem.q.toLowerCase()));
        grid.innerHTML = list.map(b => `<button data-k="${b.lang === 'zh' ? 'book' : 'en'}" data-id="${b.lang === 'zh' ? b.id : b.idx}"><span class="cv">${b.cover ? `<img src="${b.cover}" alt="" loading="lazy" onerror="this.remove()">` : ''}<i>${h(b.title)}</i></span><b>${h(b.title)}</b></button>`).join('') || '<p>沒有找到</p>'; }
      else if (tab === 'game' && ad) { const D = Games.adData(); c = c === 'fun' || c && D.units.some(u => String(u.k) === c) ? c : String(D.units[0].k); sub.innerHTML = chips([['fun', '🎉 Party & Relax']].concat(D.units.map(u => [String(u.k), u.k === 'all' ? u.name : `${u.k + 1}. ${u.name}`])), c); grid.innerHTML = c === 'fun' ? Games.aplay().map(g => `<button data-k="game" data-id="${g.id}"><span class="ic">${g.icon || ''}</span><b>${h(g.t.en)}</b></button>`).join('') : D.games.filter(g => String(g.u.k) === c).map(g => `<button data-k="ad" data-id="${g.id}"><span class="ic">${window.GICON ? GICON(g.t.k) || g.t.ic : g.t.ic}</span><b>${h(g.t.name)}</b></button>`).join(''); }
      else if (tab === 'math') { const LV = MathZone.LV; c = c || MathZone.myLv(); const L = LV.find(l => l.k === c) || LV[1]; sub.innerHTML = chips(LV.map(l => [l.k, l.name]), L.k); grid.innerHTML = L.t.map(t => `<button data-k="math" data-id="${L.k}-${t[0]}"><span class="ic mt" style="color:${L.c}">${h(t[2])}</span><b>${h(t[1])}</b></button>`).join(''); }
      else if (tab === 'game') { const Z = [...new Set(Games.list().map(g => g.g))], X = [['write', '練字'], ['doc', '小醫院'], ['safe', '安全'], ['life', '生活'], ['geo', '地圖'], ['hot', '熱門'], ['math', '數學'], ['en', '英文'], ['zh', '中文'], ['sci', '自然'], ['think', '動腦'], ['art', '著色'], ['duo', '雙人'], ['act', '反應'], ['calm', '療癒']]; const f = [...((lvOf(S.lv).lessons[S.n] || {}).focus || '')].find(x => /[ㄅ-ㄩ]/.test(x)); if (!c) c = (Z.find(g => f && g.k !== 'all' && g.s.includes(f)) || Z[0]).k; const L = mem.lv || 1, sj = X.find(x => x[0] === c);
        sub.innerHTML = chips(Z.map(g => [g.k, g.name]).concat(X), c) + (sj ? `<span class="cp-lv">${['簡單', '普通', '挑戰'].map((n, i) => `<button data-l="${i + 1}" aria-pressed="${L === i + 1}">${n}</button>`).join('')}</span>` : '');
        grid.innerHTML = (sj ? GX.list.filter(g => g.sub === c && g.L === (/duo|calm/.test(c) ? 1 : L)) : Games.list().filter(g => g.g.k === c)).map(g => `<button data-k="game" data-id="${g.id}"><span class="ic">${g.icon || (window.GICON ? GICON(g.t.k) : '')}</span><b>${h(g.t.name)}</b><small>${h(g.t.tip || '')}</small></button>`).join(''); }
      else { let Y = []; try { Y = JSON.parse(localStorage.getItem('zyxt_yt') || '[]'); } catch (e) {} if (!ad && window.Videos) Y = Videos.OFF.concat(Y); const cats = ad && window.PHR ? PHR.cats.map(x => [x[0], x[1]]) : [['zy', '注音動畫']]; c = c || cats[0][0]; sub.innerHTML = chips(cats.concat([['yt', 'YouTube']]), c);
        if (c === 'yt') grid.innerHTML = `<div class="cp-yt"><input id="cpUrl" placeholder="${ad ? 'Paste a YouTube link' : '貼上 YouTube 連結'}" autocomplete="off"><button class="btn pri" id="cpUrlGo">${ad ? 'Play together' : '一起看'}</button></div>` + Y.map(v => `<button data-k="yt" data-id="${h(v.id)}"><span class="cv w"><img src="https://i.ytimg.com/vi/${h(v.id)}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"></span><b>${h(v.t || 'YouTube')}</b></button>`).join('');
        else if (ad) grid.innerHTML = PHR.list.map((p, i) => [p, i]).filter(([p]) => p.cat === c).map(([p, i]) => `<button data-k="phr" data-id="${i}" class="tx"><b>${h(p.toks.map(t => t[0]).join(''))}</b><small>${h(p.toks.map(t => t[1] || '').join(' '))}<br>${h(p.en)}</small></button>`).join('');
        else grid.innerHTML = Object.keys(Games.data()).map(s => `<button data-k="vid" data-id="${s}"><span class="ic">${window.ZYC ? ZYC.svg(s) : s}</span><b>${s}</b></button>`).join(''); }
    };
    draw(); if (tab === 'book') Reading.loadCovers().then(() => { if (o.isConnected && grid.classList.contains('g-book')) { const y = grid.scrollTop; draw(); grid.scrollTop = y; } });
    o.oninput = e => { if (e.target.type !== 'search') return; mem.q = e.target.value; draw(); const i = sub.querySelector('input'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
    o.onclick = e => { if (e.target === o || e.target.closest('.cp-x')) { adding = false; return o.remove(); } if (e.target.closest('[data-blank]')) return go('blank', '', ad ? 'Blank page' : '空白頁'); const t = e.target.closest('[data-t]'); if (t) return pick(t.dataset.t); const c = e.target.closest('[data-c]'); if (c) { mem[tab] = c.dataset.c; SFX.pop(); return draw(); } const l = e.target.closest('[data-l]'); if (l) { mem.lv = +l.dataset.l; SFX.pop(); return draw(); }
      if (e.target.id === 'cpUrlGo') { const u = el('cpUrl'), m = u.value.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || u.value.trim().match(/^([\w-]{11})$/); if (!m) { u.value = ''; u.placeholder = ad ? 'That is not a YouTube link' : '這不是 YouTube 連結喔'; return; } return go('yt', m[1], 'YouTube'); }
      const b = e.target.closest('[data-k]'); if (b) go(b.dataset.k, b.dataset.id, (b.querySelector('b') || b).textContent.trim()); };
  }
  /* 大人學生看不懂中文：教室裡的按鈕換成英文（只換學生那邊） */
  const EN = [['#camBtn', /關鏡頭/, 'Camera off'], ['#camBtn', /開鏡頭/, 'Camera on'], ['#micBtn', /關麥克風/, 'Mic off'], ['#micBtn', /麥克風/, 'Mic on'], ['.ph-tip', /點我開鏡頭/, 'Tap for camera'], ['#rCtl span', /面板/, 'Panel'], ['#ctlClose', /收起面板/, 'Close ▾'], ['#volLbl', /音量/, 'Teacher'], ['.side .vol span', /音效朗讀/, 'Sounds'], ['#micOff', /已靜音/, 'Muted'], ['.side h4', /^聊天$/, 'Chat'], ['.chatf .btn', /送出/, 'Send'], ['#localNm', /（我）/, 'Me'], ['#remoteNm', /^老師$/, 'Teacher'], ['#conn', /已連線/, 'Connected'], ['#conn', /等待老師|連線老師|重新連線|斷線/, 'Waiting for teacher…']];
  const enKeep = new Map(); const enUI = () => { if (S.role !== 'student' || !adult() || !inRoom()) { enKeep.forEach((v, n) => { n.data = v; }); enKeep.clear(); return; } EN.forEach(([q, re, to]) => document.querySelectorAll('#room ' + q).forEach(e => { if (!re.test(e.textContent)) return; const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim()); if (t.length) { if (!/conn|Btn|Nm/.test(q)) enKeep.set(t[0], t[0].data); t[0].data = to; t.slice(1).forEach(n => n.remove()); const i = e.querySelector('i'); if (i && q === '#conn') i.remove(); } })); const c = $('#chatI'); if (c) c.placeholder = 'Type…'; const f = $('#fsBtn'); if (f) f.textContent = 'Aa ' + ['S', 'M', 'L', 'XL'][FS.indexOf(S.fs)]; };
  setInterval(enUI, 700);
  window.CP.pick = pick;
  document.querySelectorAll('[data-cp]').forEach(b => { b.onclick = () => pick(b.dataset.cp); });
})();
}

;(function () { let w = isWide(); let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { const n = isWide(); if (n !== w) { w = n; try { const q = document.querySelector('#grid'); if (q && q.getClientRects().length && (q.classList.contains('is-map') || n)) window.__rh(); } catch (e) {} } }, 250); }); })();

;(function () { const b = document.querySelector('.brand'); if (!b) return; b.style.cursor = 'pointer'; b.setAttribute('role', 'button'); b.setAttribute('tabindex', '0'); b.setAttribute('aria-label', 'Home'); const go = () => { const n = document.querySelector('.nav button[data-tab="course"]'); if (n) n.click(); try { window.scrollTo({top: 0, behavior: 'smooth'}); } catch (e) { window.scrollTo(0, 0); } }; b.onclick = go; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; })();


