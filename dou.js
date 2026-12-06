/* 豆豆動畫角色：可動的 SVG（翅膀、眼睛、嘴巴、葉子、腳分開），用 class 切換動作
   Dou.svg(action) → HTML；Dou.play(el, action, ms) 播放一次後回到 idle
   動作：idle wave jump clap cheer think comfort run sleep */
(function () {
  const svg = (act, cls) => `<svg class="dou2 a-${act || 'idle'}${cls ? ' ' + cls : ''}" data-c="${cls || ''}" viewBox="0 0 200 210" aria-hidden="true">
    <ellipse class="d-sh" cx="100" cy="196" rx="58" ry="9" fill="#000" opacity=".14"/>
    <g class="d-all">
      <g class="d-feet"><path class="d-fl" d="M82 176 l-6 10 M90 176 l0 11" stroke="#E8832A" stroke-width="5" stroke-linecap="round"/><path class="d-fr" d="M112 176 l0 11 M120 176 l6 10" stroke="#E8832A" stroke-width="5" stroke-linecap="round"/></g>
      <g class="d-body">
        <g class="d-leaf"><path d="M96 38 C88 18 104 8 112 20 C118 10 132 16 124 34" fill="#5BC27A"/><path d="M104 40 C104 28 108 22 112 20" stroke="#3E9A5A" stroke-width="3" fill="none" stroke-linecap="round"/></g>
        <ellipse cx="100" cy="110" rx="74" ry="70" fill="#FFC63A" stroke="#E79A12" stroke-width="3"/>
        <ellipse cx="100" cy="132" rx="46" ry="40" fill="#FFF2C9"/>
        <g class="d-eyes"><g class="d-eo"><ellipse cx="76" cy="98" rx="10" ry="12" fill="#22263A"/><ellipse cx="124" cy="98" rx="10" ry="12" fill="#22263A"/><circle cx="80" cy="93" r="3.6" fill="#fff"/><circle cx="128" cy="93" r="3.6" fill="#fff"/></g>
          <g class="d-ec"><path d="M66 99 Q76 106 86 99 M114 99 Q124 106 134 99" stroke="#22263A" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>
          <g class="d-eh"><path d="M66 102 Q76 90 86 102 M114 102 Q124 90 134 102" stroke="#22263A" stroke-width="4.5" fill="none" stroke-linecap="round"/></g></g>
        <ellipse cx="62" cy="118" rx="11" ry="7" fill="#FF8A8A" opacity=".55"/><ellipse cx="138" cy="118" rx="11" ry="7" fill="#FF8A8A" opacity=".55"/>
        <g class="d-mouth"><path class="d-m1" d="M92 112 Q100 106 108 112 Q100 124 92 112Z" fill="#F07B2C"/><path class="d-m2" d="M90 110 Q100 104 110 110 Q100 132 90 110Z" fill="#F07B2C"/><path class="d-m3" d="M93 116 Q100 112 107 116" stroke="#F07B2C" stroke-width="4" fill="none" stroke-linecap="round"/></g>
        <g class="d-wl"><path d="M28 112 C14 124 18 146 38 146 C44 132 40 118 28 112Z" fill="#F5AE22"/></g>
        <g class="d-wr"><path d="M172 112 C186 124 182 146 162 146 C156 132 160 118 172 112Z" fill="#F5AE22"/></g>
      </g>
    </g>
    <g class="d-fx">
      <path class="d-star" d="M160 20l5 10 11 1.6-8 7.8 1.9 11L160 45l-9.8 5.4 1.9-11-8-7.8 11-1.6z" fill="#FFC53D" stroke="#E79A12" stroke-width="2"/>
      <g class="d-q"><circle cx="162" cy="36" r="17" fill="#fff" stroke="#22263A" stroke-width="3"/><text x="162" y="44" font-size="22" font-weight="900" text-anchor="middle" fill="#3D8BFD" font-family="system-ui">?</text></g>
      <path class="d-heart" d="M160 50c-12-8-18-15-18-22a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 7-6 14-18 22z" fill="#FF7A8A" stroke="#E0457B" stroke-width="2"/>
      <g class="d-z" fill="#6366F1" font-family="system-ui" font-weight="900"><text x="150" y="44" font-size="20">Z</text><text x="166" y="28" font-size="14">z</text></g>
      <g class="d-burst" stroke="#FFC53D" stroke-width="4" stroke-linecap="round"><path d="M30 40l10 10M170 40l-10 10M100 4v12M18 92h12M182 92h-12"/></g>
    </g>
  </svg>`;
  const timers = new WeakMap();
  function setAct(el, act) { const s = el && (el.matches && el.matches('.dou2') ? el : el.querySelector('.dou2')); if (!s) return null; s.setAttribute('class', 'dou2 a-' + act + (s.dataset.c ? ' ' + s.dataset.c : '')); return s; }
  function play(el, act, ms) {
    const s = setAct(el, act); if (!s) return; clearTimeout(timers.get(s));
    if (ms !== 0) timers.set(s, setTimeout(() => setAct(s, 'idle'), ms || 1600));
  }
  // 太久沒操作就打瞌睡，一動就醒來
  let idleT = null;
  const wake = () => { document.querySelectorAll('.dou2.a-sleep').forEach(s => play(s, 'wave', 1200)); clearTimeout(idleT); idleT = setTimeout(() => document.querySelectorAll('.dou2.a-idle').forEach(s => setAct(s, 'sleep')), 60000); };
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, wake, {passive: true, capture: true})); wake();
  window.Dou = {svg, play, set: setAct};
})();
