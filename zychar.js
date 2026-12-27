/* 注音小精靈：每個注音都是一隻有眼睛、手腳的可愛角色（原創設計） */
(function () {
  const PAL = ['#FF6B6B', '#4DABF7', '#FFC53D', '#51CF66', '#B197FC', '#FF922B', '#22B8CF', '#F783AC', '#94D82D', '#5C7CFA'];
  const ALL = 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ';
  const dark = h => { const n = parseInt(h.slice(1), 16); const f = c => Math.max(0, Math.round(c * .62)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  const colorOf = s => PAL[(ALL.indexOf(s) >= 0 ? ALL.indexOf(s) : s.codePointAt(0)) % PAL.length];
  let uid = 0;
  // mood: happy | wow | wink | sleepy ; pose: stand | wave | jump
  function svg(sym, o = {}) {
    const c = o.color || colorOf(sym), d = dark(c), id = 'zc' + (++uid), mood = o.mood || 'happy', pose = o.pose || 'stand';
    const eyes = mood === 'wink'
      ? `<circle cx="40" cy="44" r="7.5" fill="#fff" stroke="#22263A" stroke-width="2.5"/><circle cx="41.5" cy="45.5" r="3.6" fill="#22263A"/><path d="M53 45 q6 -6 12 0" stroke="#22263A" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : mood === 'sleepy'
      ? `<path d="M33 45 q7 5 14 0 M53 45 q7 5 14 0" stroke="#22263A" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : `<g class="zc-eye"><circle cx="40" cy="44" r="8" fill="#fff" stroke="#22263A" stroke-width="2.5"/><circle cx="60" cy="44" r="8" fill="#fff" stroke="#22263A" stroke-width="2.5"/><circle cx="41.5" cy="45.5" r="${mood === 'wow' ? 4.8 : 3.8}" fill="#22263A"/><circle cx="61.5" cy="45.5" r="${mood === 'wow' ? 4.8 : 3.8}" fill="#22263A"/><circle cx="43" cy="43.5" r="1.4" fill="#fff"/><circle cx="63" cy="43.5" r="1.4" fill="#fff"/></g>`;
    const mouth = mood === 'wow' ? `<ellipse cx="50" cy="57" rx="4" ry="5" fill="#22263A"/><ellipse cx="50" cy="59" rx="2.4" ry="2" fill="#FF8A8A"/>` : `<path d="M44 55 q6 7 12 0" stroke="#22263A" stroke-width="3.2" fill="#FF8A8A" stroke-linecap="round" stroke-linejoin="round"/>`;
    const armL = pose === 'wave' ? `<path class="zc-wave zc-al" d="M22 50 q-10 -8 -8 -22" />` : `<path class="zc-al" d="M22 54 q-9 4 -12 13"/>`;
    const armR = pose === 'jump' ? `<path class="zc-ar" d="M78 50 q10 -8 9 -20"/>` : `<path class="zc-ar" d="M78 54 q9 4 12 13"/>`;
    const ly = sym === 'ㄕ' ? 58 : 86; /* ㄕ 下面是空的，腳要往上接到身體 */
    return `<svg class="zc zc-${pose}${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 100 112" aria-hidden="true"${o.size ? ` width="${o.size}" height="${o.size * 1.12}"` : ''}>
<ellipse cx="50" cy="106" rx="26" ry="5" fill="#000" opacity=".13"/>
<g stroke="${d}" stroke-width="6" stroke-linecap="round" fill="none">${armL}${armR}<path d="M40 ${ly} V100 h-6"/><path d="M60 ${ly} V100 h6"/></g>
<g class="zc-body"><text x="50" y="80" text-anchor="middle" font-size="86" font-weight="900" font-family="'Noto Sans TC','PingFang TC','LXGW WenKai TC',sans-serif" fill="${c}" stroke="${d}" stroke-width="13" stroke-linejoin="round" paint-order="stroke">${sym}</text>
<text x="50" y="80" text-anchor="middle" font-size="86" font-weight="900" font-family="'Noto Sans TC','PingFang TC','LXGW WenKai TC',sans-serif" fill="${c}" stroke="${c}" stroke-width="7" stroke-linejoin="round">${sym}</text>
<ellipse cx="31" cy="55" rx="5" ry="3" fill="#FF8FA3" opacity=".75"/><ellipse cx="69" cy="55" rx="5" ry="3" fill="#FF8FA3" opacity=".75"/>${eyes}${mouth}</g></svg>`;
  }
  window.ZYC = {svg, colorOf, ALL, dark};
})();
