/* 遊戲圖示：手繪風 SVG（取代 emoji），同一套圓角、粗描邊、柔和配色 */
(function () {
  const K = '#2B2F45'; // 描邊色
  const S = (body) => `<svg viewBox="0 0 64 64" class="gico" aria-hidden="true"><ellipse cx="32" cy="58" rx="20" ry="3.2" fill="#000" opacity=".08"/>${body}</svg>`;
  const ICON = {
    // 翻翻記憶卡：一張背面「？」、一張正面「ㄅ」
    match: S(`<g transform="rotate(-12 22 32)"><rect x="8" y="14" width="26" height="36" rx="6" fill="#FF8A3D" stroke="${K}" stroke-width="2.5"/><rect x="12" y="18" width="18" height="28" rx="4" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3" opacity=".8"/><text x="21" y="38" font-size="18" font-weight="900" fill="#fff" text-anchor="middle" font-family="system-ui">?</text></g>
      <g transform="rotate(10 42 32)"><rect x="29" y="12" width="26" height="36" rx="6" fill="#fff" stroke="${K}" stroke-width="2.5"/><text x="42" y="37" font-size="19" font-weight="900" fill="#3D8BFD" text-anchor="middle" font-family="'BpmfZihiKaiStd','Noto Sans TC',system-ui">ㄅ</text><circle cx="49" cy="17" r="2" fill="#FFC53D"/></g>`),
    // 聽聽選選：喇叭 + 聲波
    listen: S(`<path d="M10 26h9l12-10v32L19 38h-9a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z" fill="#FFC53D" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M38 24c3 2 4.5 5 4.5 8s-1.5 6-4.5 8" fill="none" stroke="#3D8BFD" stroke-width="3.5" stroke-linecap="round"/><path d="M44 18c5 3.5 7.5 8.5 7.5 14s-2.5 10.5-7.5 14" fill="none" stroke="#3D8BFD" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>
      <circle cx="14" cy="31" r="1.6" fill="${K}" opacity=".35"/>`),
    // 打地鼠：地洞冒出小地鼠 + 槌子
    mole: S(`<ellipse cx="28" cy="50" rx="20" ry="6" fill="#7A4B2A" stroke="${K}" stroke-width="2.5"/>
      <path d="M14 50c0-14 6-22 14-22s14 8 14 22z" fill="#B57A4F" stroke="${K}" stroke-width="2.5"/><ellipse cx="28" cy="42" rx="7" ry="5" fill="#E8B48A"/>
      <circle cx="23.5" cy="36" r="2" fill="${K}"/><circle cx="32.5" cy="36" r="2" fill="${K}"/><ellipse cx="28" cy="40" rx="2.6" ry="2" fill="#F27C8E"/>
      <g transform="rotate(-35 46 22)"><rect x="43" y="16" width="5" height="26" rx="2.5" fill="#C98A4B" stroke="${K}" stroke-width="2.2"/><rect x="35" y="8" width="22" height="12" rx="4" fill="#F25C54" stroke="${K}" stroke-width="2.5"/></g>`),
    // 戳泡泡：三顆有亮點的泡泡
    bubble: S(`<circle cx="24" cy="34" r="15" fill="#BDE6FF" stroke="${K}" stroke-width="2.5"/><path d="M15 29a10 10 0 0 1 8-8" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      <circle cx="45" cy="22" r="10" fill="#FFD6E8" stroke="${K}" stroke-width="2.5"/><path d="M39 19a6 6 0 0 1 5-5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>
      <circle cx="46" cy="44" r="6" fill="#D4F5E3" stroke="${K}" stroke-width="2.2"/><circle cx="44" cy="42" r="1.5" fill="#fff"/>
      <text x="24" y="40" font-size="15" font-weight="900" fill="#3D8BFD" text-anchor="middle" font-family="'BpmfZihiKaiStd','Noto Sans TC',system-ui">ㄆ</text>`),
    // 看圖找開頭：相框 + 小標籤
    pic: S(`<rect x="8" y="12" width="40" height="34" rx="5" fill="#fff" stroke="${K}" stroke-width="2.5"/><rect x="12" y="16" width="32" height="26" rx="3" fill="#CFEFFF"/>
      <circle cx="35" cy="23" r="4" fill="#FFC53D"/><path d="M12 42l10-12 7 8 5-5 10 9z" fill="#21B07A"/>
      <rect x="38" y="36" width="18" height="18" rx="5" fill="#FF8A3D" stroke="${K}" stroke-width="2.5"/><text x="47" y="50" font-size="13" font-weight="900" fill="#fff" text-anchor="middle" font-family="'BpmfZihiKaiStd','Noto Sans TC',system-ui">ㄇ</text>`),
    // 記憶接龍：四色按鈕圓盤，其中一顆亮起
    simon: S(`<circle cx="32" cy="32" r="23" fill="#2B2F45"/>
      <path d="M32 12a20 20 0 0 1 20 20H35a3 3 0 0 0-3-3z" fill="#F25C54"/><path d="M52 34a20 20 0 0 1-20 20V37a3 3 0 0 0 3-3z" fill="#3D8BFD"/>
      <path d="M30 54a20 20 0 0 1-20-20h17a3 3 0 0 0 3 3z" fill="#FFC53D"/><path d="M10 30a20 20 0 0 1 20-20v17a3 3 0 0 0-3 3z" fill="#21B07A"/>
      <path d="M32 12a20 20 0 0 1 20 20H35a3 3 0 0 0-3-3z" fill="#fff" opacity=".45"/><circle cx="32" cy="32" r="5" fill="#fff" stroke="${K}" stroke-width="2"/>
      <path d="M50 8l2 4 4 1-4 2-2 4-2-4-4-2 4-1z" fill="#FFC53D" stroke="${K}" stroke-width="1.5"/>`),
    // 排排隊：小火車三節車廂
    order: S(`<rect x="6" y="22" width="18" height="20" rx="4" fill="#F25C54" stroke="${K}" stroke-width="2.5"/><rect x="9" y="25" width="9" height="7" rx="2" fill="#CFEFFF"/><rect x="18" y="14" width="5" height="9" rx="1.5" fill="${K}"/>
      <rect x="27" y="26" width="14" height="16" rx="3" fill="#FFC53D" stroke="${K}" stroke-width="2.5"/><text x="34" y="38" font-size="10" font-weight="900" fill="${K}" text-anchor="middle" font-family="'BpmfZihiKaiStd','Noto Sans TC',system-ui">ㄅ</text>
      <rect x="44" y="26" width="14" height="16" rx="3" fill="#21B07A" stroke="${K}" stroke-width="2.5"/><text x="51" y="38" font-size="10" font-weight="900" fill="#fff" text-anchor="middle" font-family="'BpmfZihiKaiStd','Noto Sans TC',system-ui">ㄆ</text>
      <path d="M24 36h3M41 36h3" stroke="${K}" stroke-width="2.5"/>
      ${[12, 20, 31, 37, 48, 54].map(x => `<circle cx="${x}" cy="45" r="3.4" fill="#fff" stroke="${K}" stroke-width="2.2"/>`).join('')}
      <circle cx="16" cy="9" r="3" fill="#E6E9F2"/><circle cx="11" cy="5" r="2" fill="#E6E9F2"/>`),
    // 對不對：閃電 + ⭕❌
    flash: S(`<circle cx="16" cy="20" r="9" fill="none" stroke="#21B07A" stroke-width="4.5"/>
      <path d="M41 11l12 12M53 11L41 23" stroke="#F25C54" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M34 22L22 40h9l-4 16 15-21h-9l4-13z" fill="#FFC53D" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`),
    // 躲貓貓：小動物眼睛從方塊後偷看
    spot: S(`<ellipse cx="32" cy="26" rx="15" ry="13" fill="#FFB25C" stroke="${K}" stroke-width="2.5"/><path d="M19 18l-3-9 9 5M45 18l3-9-9 5" fill="#FFB25C" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="26" cy="25" r="3" fill="${K}"/><circle cx="38" cy="25" r="3" fill="${K}"/><circle cx="27" cy="24" r="1" fill="#fff"/><circle cx="39" cy="24" r="1" fill="#fff"/>
      <rect x="8" y="30" width="48" height="22" rx="6" fill="#8A5CF6" stroke="${K}" stroke-width="2.5"/>
      <path d="M20 30v-3a3 3 0 0 1 6 0v3M38 30v-3a3 3 0 0 1 6 0v3" fill="#FFB25C" stroke="${K}" stroke-width="2.2"/>
      <text x="32" y="46" font-size="11" font-weight="900" fill="#fff" text-anchor="middle" font-family="system-ui">? ? ?</text>`),
    // 接星星：籃子接住掉落星星
    catch: S(`<path d="M32 6l3.5 7 7.5 1.1-5.5 5.3 1.3 7.6L32 23.4l-6.8 3.6 1.3-7.6L21 14.1l7.5-1.1z" fill="#FFC53D" stroke="${K}" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M48 20l1.6 3.2 3.4.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4-2.5-2.4 3.4-.5z" fill="#FFE08A" stroke="${K}" stroke-width="1.6"/>
      <path d="M12 36h40l-5 16a4 4 0 0 1-4 3H21a4 4 0 0 1-4-3z" fill="#C98A4B" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M15 42h34M17 48h30" stroke="${K}" stroke-width="1.6" opacity=".35"/><rect x="9" y="33" width="46" height="6" rx="3" fill="#E0A96D" stroke="${K}" stroke-width="2.5"/>`),
  };
  window.GICON = k => ICON[k] || ICON.listen;
})();
