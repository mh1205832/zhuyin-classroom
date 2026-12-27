// 注音故事：stories.txt → books_zy.js。讀音用 zyword.js（教育部辭典）標，FIX 是人工改的。用法：node tools/zy/build.js
const fs = require('fs'), R = __dirname + '/../../'; global.window = {}; eval(fs.readFileSync(R + 'zyword.js', 'utf8')); const ZYWORD = window.ZYWORD;
const src = fs.readFileSync(R + 'saymine.js', 'utf8'), HAN = /[\u3400-\u9fff]/; const CH = {}, WD = {};
ZYWORD.c.split(' ').forEach(g => { const m = g.match(/^([ㄅ-ㄩˊˇˋ˙]+)(.+)$/); if (m) [...m[2]].forEach(h => { CH[h] = m[1]; }); }); ZYWORD.w.split('|').forEach(l => { const a = l.split(' '); WD[a[0]] = a.slice(1); });
const NUM = '〇零一二三四五六七八九十月號樓'; const zy = eval('(' + src.match(/const zy = (s => \{[\s\S]*?return a\.map\(\(c, i\) => \[c, r\[i\]\]\); \})/)[1] + ')');
const FIX = fs.existsSync(__dirname + '/fix.txt') ? fs.readFileSync(__dirname + '/fix.txt', 'utf8').trim().split('\n').map(l => l.split('=')).map(([w, z]) => [w, z.split(' ')]) : []; const used = new Set();
const T = t => { const u = t.replace(/\{N\}/g, '◆'), a = zy(u), f = [...u]; FIX.forEach(([w, z]) => { let i = -1; while ((i = u.indexOf(w, i + 1)) >= 0) { used.add(w); z.forEach((q, k) => { a[i + k][1] = q; }); } }); return a.map(([c, z]) => c === '◆' ? '{N}' : c + (z || '')).join(''); };
const act = s => { const [k, ...r] = s.split(' '); if (k === 'C') return {type: 'count', item: r[0], n: +r[1], opts: r.slice(2).map(Number)}; if (k === 'F') return {type: 'find', target: r[0], n: +r[1], among: r[2]}; return {type: 'choice', opts: s.slice(2).split(' / ').map(o => { const m = o.trim().match(/^(\S+) (.+?)=(.+)$/); return {i: m[1], l: T(m[2]), t: T(m[3])}; })}; };
const B = []; let b; fs.readFileSync(__dirname + '/stories.txt', 'utf8').split('\n').forEach(l => { if (!l || l[0] === '#') return; if (l[0] === '@') { const [z, id, t, c] = l.slice(1).split('|'); b = {id, z, title: T(t), cv: c, pages: []}; B.push(b); return; }
  const [m, a] = l.split('||'), [v, p, ...t] = m.split('|'); const q = {v, p, t: T(t.join('|'))}; if (a) q.act = act(a); b.pages.push(q); });
FIX.forEach(([w]) => used.has(w) || console.log('沒用到的 FIX', w));
fs.writeFileSync(R + 'books_zy.js', '/* 自動產生：注音故事 ㄉ–ㄦ 33 本（tools/zy/stories.txt → build.js）。文字自編，畫面是課文插畫＋Fluent Emoji 排的場景，程式在 zystory.js。 */\nwindow.ZYSTORY=' + JSON.stringify(B) + ';\n');
if (process.argv[2]) { const o = []; B.forEach(b => { o.push([b.z, b.title]); b.pages.forEach(p => { o.push([b.z, p.t]); if (p.act && p.act.opts && p.act.opts[0].l) p.act.opts.forEach(x => o.push([b.z, x.l], [b.z, x.t])); }); }); fs.writeFileSync(process.argv[2], JSON.stringify(o)); }
console.log(B.length, '本', B.map(b => b.pages.length).join(''));
