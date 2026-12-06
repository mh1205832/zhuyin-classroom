/* 字遊小學堂：可列印練字單（A4，直接用瀏覽器「列印 → 存成 PDF」） */
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const txt = t => t.map(x => x[0]).join('');
  const isHan = c => /[㐀-鿿ㄅ-ㄩ]/.test(c);
  function zyV(z) { // 直排注音（聲調放右邊）
    if (!z) return '';
    let tone = '', s = z; if (/[ˊˇˋ˙]$/.test(z)) { tone = z.slice(-1); s = z.slice(0, -1); }
    return `<span class="zy">${tone === '˙' ? '<i class="q">˙</i>' : ''}${[...s].map(c => `<i>${c}</i>`).join('')}${tone && tone !== '˙' ? `<i class="t">${tone}</i>` : ''}</span>`;
  }
  function build(level, L, items) {
    const adult = level.adult;
    const tok = {}; [...L.w.flatMap(w => w.t), ...L.s.flatMap(s => s.t), ...(L.ft || [])].forEach(x => { if (x[1] && !tok[x[0]]) tok[x[0]] = x; });
    const chars = [...new Set(items.flatMap(it => [...it.t]).filter(isHan))].slice(0, 8);
    const row = c => { const t = tok[c] || []; const ann = adult ? `<span class="py">${esc(t[2] || '')}</span>` : zyV(t[1]);
      return `<div class="row"><div class="g model"><b>${esc(c)}</b></div><div class="ann">${ann}</div>${[1, 2, 3].map(() => `<div class="g trace"><b>${esc(c)}</b></div>`).join('')}${[1, 2, 3, 4].map(() => '<div class="g"></div>').join('')}</div>`; };
    const words = L.w.map(w => `<span class="w">${adult ? `<ruby>${esc(txt(w.t))}<rt>${esc(w.t.map(x => x[2] || '').join(' '))}</rt></ruby>` : w.t.map(x => x[1] ? `<span class="zc">${esc(x[0])}${zyV(x[1])}</span>` : esc(x[0])).join('')}${w.en ? `<small>${esc(w.en)}</small>` : ''}</span>`).join('');
    const sents = L.s.slice(0, 2).map(s => `<div class="sent"><div class="sm">${adult ? esc(txt(s.t)) + (s.en ? ` <small>${esc(s.en)}</small>` : '') : s.t.map(x => x[1] ? `<span class="zc">${esc(x[0])}${zyV(x[1])}</span>` : esc(x[0])).join('')}</div><div class="lines">${[...txt(s.t)].map(c => isHan(c) ? '<div class="g s"></div>' : '<div class="g s p"></div>').join('')}</div></div>`).join('');
    return `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><title>${esc(level.name)} 第 ${L.__n} 課 練字單</title><style>
@page{size:A4;margin:12mm}
*{box-sizing:border-box}body{margin:0;font-family:"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;color:#222}
h1{font-size:20pt;margin:0 0 2mm}.meta{display:flex;justify-content:space-between;font-size:11pt;color:#555;margin-bottom:4mm;border-bottom:1.5px solid #E8584F;padding-bottom:2mm}
.row{display:flex;align-items:center;gap:1.6mm;margin-bottom:2.4mm;break-inside:avoid}
.g{position:relative;width:18mm;height:18mm;border:1.2px solid #E8584F;flex:none;background:
linear-gradient(#F4B5B0,#F4B5B0) center/100% .5px no-repeat,linear-gradient(90deg,#F4B5B0,#F4B5B0) center/.5px 100% no-repeat}
.g b{position:absolute;inset:0;display:grid;place-items:center;font:400 14mm/1 "TW-Kai","BiauKai","Kaiti TC","STKaiti","DFKai-SB","KaiTi",serif}
.g.model b{color:#222}.g.trace b{color:#C9CDD3}
.ann{width:7mm;display:flex;justify-content:center}
.zy{display:inline-flex;flex-direction:column;align-items:center;font-size:7.5pt;line-height:1.05;position:relative;vertical-align:middle;margin-left:.5mm}.zy i{font-style:normal}.zy .t{position:absolute;right:-2.2mm;top:35%}.zy .q{font-size:7pt}
.py{font-size:10pt;color:#0E7C66;font-weight:700;writing-mode:vertical-rl}
h2{font-size:13pt;margin:5mm 0 2mm;color:#E8584F}
.words{display:flex;flex-wrap:wrap;gap:3mm 6mm;font-size:16pt}.w small{display:block;font-size:8pt;color:#666}.zc{display:inline-flex;align-items:center}
ruby rt{font-size:8pt;color:#0E7C66}
.sent{margin-bottom:4mm;break-inside:avoid}.sm{font-size:15pt;margin-bottom:1.5mm}.sm small{font-size:9pt;color:#666}
.lines{display:flex;flex-wrap:wrap;gap:1mm}.g.s{width:13mm;height:13mm}.g.p{border-color:#eee;background:none}
.foot{margin-top:6mm;font-size:10pt;color:#666;display:flex;gap:10mm}
.back{position:fixed;top:10px;left:10px;padding:10px 16px;border-radius:99px;border:0;background:#1F2A44;color:#fff;font-weight:800;font-size:15px;z-index:9}
.btn{position:fixed;top:10px;right:10px;padding:10px 16px;border-radius:99px;border:0;background:#E8584F;color:#fff;font-weight:800;font-size:15px}
@media print{.btn,.back{display:none}}
@media screen{body{padding-top:56px}}
</style></head><body><button class="back" onclick="try{if(window.opener){window.close();setTimeout(function(){history.back()},300)}else{history.back()}}catch(e){history.back()}">${adult ? '← Back' : '← 返回'}</button><button class="btn" onclick="print()">${adult ? 'Print / Save PDF' : '列印／存成 PDF'}</button>
<h1>${esc(L.title)}</h1><div class="meta"><span>${esc(level.name)}・${adult ? 'Lesson' : '第'} ${L.__n} ${adult ? '' : '課'}　${adult ? 'Writing practice' : '練字單'}</span><span>${adult ? 'Name' : '姓名'}：＿＿＿＿＿＿　${adult ? 'Date' : '日期'}：＿＿＿＿＿＿</span></div>
${chars.map(row).join('')}
<h2>${adult ? 'Words' : '詞語'}</h2><div class="words">${words}</div>
<h2>${adult ? 'Copy the sentences' : '抄寫句子'}</h2>${sents}
<div class="foot"><span>${adult ? 'Parent / teacher check' : '家長簽名'}：＿＿＿＿＿＿</span><span>⭐⭐⭐⭐⭐</span></div>
<script>setTimeout(function(){try{print()}catch(e){}},600)<\/script></body></html>`;
  }
  window.Worksheet = {open(level, L, n, items) {
    L.__n = n + 1; const html = build(level, L, items);
    const w = window.open('', '_blank');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); return; }
    const blob = new Blob([html], {type: 'text/html'}); location.href = URL.createObjectURL(blob); // 被擋彈出視窗時改在本頁開
  }, build};
})();
