/* 翠微有信 · 校园风物贴纸（原创 SVG）
   12 枚窗景风物贴纸 + 1 枚隐藏款；用于窗景热点收集、贴纸手账与手账图片导出。 */
(function () {
  'use strict';
  function rnd(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function roundSticker(id, bg, inner) {
    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="sticker-svg" aria-hidden="true">' +
      '<defs><clipPath id="stc-' + id + '"><circle cx="60" cy="60" r="50"/></clipPath></defs>' +
      '<circle cx="60" cy="60" r="55" fill="#FBF7EE" stroke="#D9B36C" stroke-width="2.2"/>' +
      '<circle cx="60" cy="60" r="50" fill="' + bg + '"/>' +
      '<g clip-path="url(#stc-' + id + ')">' + inner + '</g>' +
      '<circle cx="60" cy="60" r="50" fill="none" stroke="#F7EAD2" stroke-width="1.8" opacity=".85"/>' +
      '</svg>';
  }
  function leaves(list) {
    return list.map(function (l) {
      return '<path d="M0 0 C 5 -6 15 -6 22 0 C 15 5 5 5 0 0Z" fill="' + l[3] + '" transform="translate(' + l[0] + ' ' + l[1] + ') rotate(' + l[2] + ') scale(' + (l[4] || 1) + ')" opacity="' + (l[5] || 0.95) + '"/>';
    }).join('');
  }
  function pagoda(o) {
    var cx = o.cx, base = o.base, top = o.top, tiers = o.tiers, step = (base - top) / tiers;
    var fill = o.fill || '#071E2B', gold = o.gold || '#D9A441', out = '';
    for (var i = 0; i < tiers; i++) {
      var yb = base - i * step, yt = yb - step, t = tiers === 1 ? 0 : i / (tiers - 1);
      var bw = o.wBase + (o.wTop - o.wBase) * t, bw2 = bw * 0.84, eaveY = yt + step * 0.28;
      out += '<polygon points="' + (cx - bw2 / 2) + ',' + eaveY + ' ' + (cx + bw2 / 2) + ',' + eaveY + ' ' + (cx + bw / 2) + ',' + yb + ' ' + (cx - bw / 2) + ',' + yb + '" fill="' + fill + '"/>';
      out += '<path d="M' + (cx - bw / 2 - 3.5) + ' ' + (yt + step * 0.36) + ' Q' + (cx - bw / 2) + ' ' + (eaveY - 0.8) + ' ' + (cx - bw2 / 2 - 0.8) + ' ' + yt + ' L' + (cx + bw2 / 2 + 0.8) + ' ' + yt + ' Q' + (cx + bw / 2) + ' ' + (eaveY - 0.8) + ' ' + (cx + bw / 2 + 3.5) + ' ' + (yt + step * 0.36) + ' L' + (cx + bw / 2 + 0.6) + ' ' + (yt + step * 0.46) + ' Q' + (cx + bw2 / 2) + ' ' + (eaveY + 1.5) + ' ' + (cx - bw2 / 2) + ' ' + (eaveY + 1.5) + ' Q' + (cx - bw / 2) + ' ' + (yt + step * 0.46) + ' ' + (cx - bw / 2 - 3.5) + ' ' + (yt + step * 0.36) + 'Z" fill="' + fill + '" stroke="' + gold + '" stroke-width="1" stroke-linejoin="round"/>';
      if (o.snow) out += '<path d="M' + (cx - bw2 / 2 - 0.8) + ' ' + yt + ' L' + (cx + bw2 / 2 + 0.8) + ' ' + yt + '" stroke="#F5F3F2" stroke-width="1.8" stroke-linecap="round"/>';
      if (o.windows !== false && i > 0) out += '<rect x="' + (cx - bw * 0.1) + '" y="' + (eaveY + (yb - eaveY) * 0.34) + '" width="' + (bw * 0.2) + '" height="' + Math.max(2, step * 0.22) + '" fill="' + gold + '" opacity=".85"/>';
    }
    out += '<path d="M' + cx + ' ' + top + ' V' + (top - 10) + '" stroke="' + gold + '" stroke-width="1.3" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + (top - 4) + '" r="1.8" fill="' + gold + '"/>';
    return out;
  }
  function blossoms(points, c1, c2) {
    return points.map(function (p, i) {
      var col = i % 2 ? c1 : (c2 || c1);
      return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><circle cy="-2.2" r="1.9" fill="' + col + '"/><circle cx="2.2" r="1.9" fill="' + col + '"/><circle cx="1.4" cy="2" r="1.9" fill="' + col + '"/><circle cx="-1.4" cy="2" r="1.9" fill="' + col + '"/><circle cx="-2.2" r="1.9" fill="' + col + '"/><circle r="1" fill="#FFF3CC"/></g>';
    }).join('');
  }

  var S = [];

  // 1 王澍图书馆
  S.push({ id: 'lib', name: '王澍图书馆', scene: 'lake', x: 50, y: 51, desc: '浮在水面上的书房', svg: roundSticker('lib', '#1B4E6B',
    '<circle cx="88" cy="30" r="11" fill="#E6A01E"/>' +
    '<path d="M10 24 C 24 22 34 28 42 38" fill="none" stroke="#D9B36C" stroke-width="1.6" stroke-linecap="round"/>' +
    leaves([[24, 30, 128, '#3B7C63', 0.5], [34, 44, 132, '#5C9C83', 0.45], [16, 44, 120, '#C9A15B', 0.4]]) +
    '<rect x="24" y="50" width="68" height="24" rx="1" fill="#F5F3F2"/><rect x="31" y="55" width="50" height="14" fill="#2A6B8C"/>' +
    '<g stroke="#F5F3F2" stroke-width="1.2"><path d="M38 55 V69 M45 55 V69 M52 55 V69 M59 55 V69 M66 55 V69 M73 55 V69 M39 62 H81"/></g>' +
    '<rect x="82" y="42" width="12" height="32" rx="1" fill="#F5F3F2"/><rect x="85.5" y="46" width="5" height="7" fill="#2A6B8C"/><rect x="85.5" y="58" width="5" height="9" fill="#2A6B8C" opacity=".8"/>' +
    '<rect x="20" y="46" width="70" height="5" fill="#FBF8F0"/>' +
    '<g fill="#E9E4D8"><rect x="33" y="74" width="4" height="15"/><rect x="49" y="74" width="4" height="15"/><rect x="65" y="74" width="4" height="14"/><rect x="81" y="74" width="4" height="14"/></g>' +
    '<path d="M10 92 H110 V114 H10Z" fill="#0B2B36"/><g fill="none" stroke="#E6A01E" stroke-width="1.3" opacity=".8" stroke-linecap="round"><path d="M28 94 q 8 -3 16 0 t 16 0 t 16 0 t 16 0"/><path d="M40 103 q 7 -2 14 0 t 14 0 t 14 0"/></g>'
  )});

  // 2 垂柳归燕
  S.push({ id: 'willow', name: '垂柳归燕', scene: 'lake', x: 21, y: 25, desc: '柳丝与归燕，写下春信', svg: roundSticker('willow', '#DCE8E1',
    '<circle cx="88" cy="26" r="10" fill="#F2D08A" opacity=".9"/>' +
    '<path d="M10 26 C 32 22 54 34 76 60" fill="none" stroke="#0A2635" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M26 26 C 32 42 38 56 46 72" fill="none" stroke="#0A2635" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M48 36 C 56 50 62 64 66 80" fill="none" stroke="#0A2635" stroke-width="1.6" stroke-linecap="round"/>' +
    leaves([[28, 32, 126, '#2E6B58', 0.62], [38, 46, 130, '#3B7C63', 0.58], [46, 62, 124, '#2E6B58', 0.58], [48, 72, 132, '#C9A15B', 0.52], [58, 48, 132, '#3B7C63', 0.55], [64, 64, 128, '#2E6B58', 0.52], [68, 78, 134, '#3B7C63', 0.5], [18, 40, 138, '#2E6B58', 0.5], [74, 34, 122, '#1E5246', 0.42]]) +
    '<g fill="none" stroke="#0A2635" stroke-width="1.9" stroke-linecap="round"><path d="M70 34 q 5 -5 10 -1 q 5 -4 10 1"/><path d="M80 52 q 4 -4 8 -1 q 4 -3 8 1"/></g>' +
    '<g fill="none" stroke="#2064A9" stroke-width="1.5" opacity=".65" stroke-linecap="round"><path d="M18 92 q 12 -4 24 0 t 24 0 t 24 0"/><path d="M32 102 q 10 -3 20 0 t 20 0"/></g>'
  )});

  // 3 春水金日
  S.push({ id: 'sun', name: '春水金日', scene: 'lake', x: 70, y: 25, desc: '暖阳、金波与三两只归燕', svg: roundSticker('sun', '#1C5878',
    '<circle cx="64" cy="46" r="30" fill="none" stroke="#F4D69A" stroke-opacity=".45" stroke-width="1.6"/><circle cx="64" cy="46" r="21" fill="#F0C46E"/><circle cx="64" cy="46" r="14" fill="#F7DDA1" opacity=".55"/>' +
    '<g fill="none" stroke="#0A2635" stroke-width="1.8" stroke-linecap="round"><path d="M28 38 q 4 -4 8 -1 q 4 -3 8 1"/><path d="M80 66 q 3 -3 6 -1 q 3 -2 6 1"/></g>' +
    '<path d="M10 74 H110 V114 H10Z" fill="#0E3A55"/>' +
    '<g fill="none" stroke="#F4D69A" stroke-linecap="round" opacity=".85"><path d="M40 80 H88 M48 88 H94 M34 96 H78 M52 104 H90" stroke-width="2"/></g>' +
    '<g fill="none" stroke="#F5F3F2" stroke-width="1.2" opacity=".5" stroke-linecap="round"><path d="M20 92 q 7 -2 14 0 t 14 0"/><path d="M20 106 q 7 -2 14 0 t 14 0"/></g>'
  )});

  // 4 八角花窗
  S.push({ id: 'window8', name: '八角花窗', scene: 'garden', x: 50, y: 44, desc: '一窗一景，移步换景', svg: roundSticker('window8', '#EFE7D7',
    '<path d="M10 12 H110 V27 Q 60 22 10 27Z" fill="#223C3C"/><path d="M14 25 Q 60 21 106 25" fill="none" stroke="#E6A01E" stroke-width="1.4" opacity=".8"/>' +
    '<g fill="#3B5A58"><circle cx="24" cy="22" r="2.4"/><circle cx="40" cy="21" r="2.4"/><circle cx="56" cy="20" r="2.4"/><circle cx="72" cy="21" r="2.4"/><circle cx="88" cy="22" r="2.4"/></g>' +
    '<rect x="18" y="30" width="84" height="74" fill="#F6F1E5"/>' +
    '<polygon points="87.7,65.5 71.5,81.7 48.5,81.7 32.3,65.5 32.3,42.5 48.5,26.3 71.5,26.3 87.7,42.5" fill="#1C3B36"/>' +
    '<polygon points="83.3,63.7 69.7,77.2 50.3,77.2 36.7,63.7 36.7,44.3 50.3,30.8 69.7,30.8 83.3,44.3" fill="#2E665B"/>' +
    '<circle cx="68" cy="44" r="7" fill="#E6A01E"/><circle cx="68" cy="44" r="11" fill="none" stroke="#F4D69A" stroke-opacity=".4" stroke-width="1"/>' +
    '<g fill="none" stroke="#8FB79B" stroke-width="1.6" stroke-linecap="round"><path d="M47 78 C 46 64 49 50 47 36"/><path d="M58 78 C 60 64 57 50 59 36"/></g>' +
    '<path d="M47 58 q -8 -4 -12 -10 M58 50 q 8 -4 12 -9" fill="none" stroke="#C9A15B" stroke-width="1.2" stroke-linecap="round"/>' +
    '<g fill="#5C9C83"><path d="M35 48 q -8 -2 -12 2 q 7 3 12 -2Z"/><path d="M70 46 q 8 -3 12 1 q -7 4 -12 -1Z"/></g>' +
    '<path d="M93 34 V44" stroke="#7A2C24" stroke-width="1.2"/><rect x="89" y="43" width="8" height="10" rx="3" fill="#B03A2E"/><path d="M93 53 V60" stroke="#E6A01E" stroke-width="1.1"/>'
  )});

  // 5 荷风送香
  S.push({ id: 'lotus', name: '荷风送香', scene: 'garden', x: 40, y: 82, desc: '一池荷风，半窗清凉', svg: roundSticker('lotus', '#1D4F47',
    '<ellipse cx="40" cy="78" rx="30" ry="14" fill="#2E6B59" transform="rotate(-10 40 78)"/><ellipse cx="84" cy="86" rx="22" ry="10" fill="#24594C" transform="rotate(8 84 86)"/>' +
    '<g fill="none" stroke="#0F3432" stroke-width="1.1" opacity=".65"><path d="M40 78 L18 70 M40 78 L52 69 M40 78 L32 90 M84 86 L68 82 M84 86 L96 80"/></g>' +
    '<g transform="translate(64 62)">' +
    '<path d="M0 0 C -8 -11 -6 -24 0 -30 C 6 -24 8 -11 0 0Z" fill="#F1D2CD" transform="rotate(0)"/>' +
    '<path d="M0 0 C -8 -11 -6 -24 0 -30 C 6 -24 8 -11 0 0Z" fill="#E2A3A4" transform="rotate(48)"/>' +
    '<path d="M0 0 C -8 -11 -6 -24 0 -30 C 6 -24 8 -11 0 0Z" fill="#F1D2CD" transform="rotate(-48)"/>' +
    '<path d="M0 0 C -8 -11 -6 -24 0 -30 C 6 -24 8 -11 0 0Z" fill="#D98D93" transform="rotate(96)"/>' +
    '<path d="M0 0 C -8 -11 -6 -24 0 -30 C 6 -24 8 -11 0 0Z" fill="#D98D93" transform="rotate(-96)"/>' +
    '<path d="M0 0 C -7 -9 -5 -20 0 -25 C 5 -20 7 -9 0 0Z" fill="#FBE6DF" transform="rotate(24)"/>' +
    '<path d="M0 0 C -7 -9 -5 -20 0 -25 C 5 -20 7 -9 0 0Z" fill="#FBE6DF" transform="rotate(-24)"/>' +
    '<circle r="5" fill="#E6A01E"/></g>' +
    '<path d="M62 64 Q 58 78 50 86" fill="none" stroke="#123B37" stroke-width="2"/>' +
    '<path d="M92 68 V82" stroke="#123B37" stroke-width="1.8"/><path d="M92 70 C 86 64 87 55 92 50 C 97 55 98 64 92 70Z" fill="#D9898B"/>' +
    '<g fill="none" stroke="#E6D3A4" stroke-linecap="round" opacity=".6"><path d="M20 96 q 8 -3 16 0 t 16 0" stroke-width="1.2"/><path d="M62 100 q 8 -3 16 0 t 16 0" stroke-width="1"/></g>'
  )});

  // 6 朱檐红灯
  S.push({ id: 'lantern', name: '朱檐红灯', scene: 'garden', x: 80, y: 33, desc: '白墙朱檐，一盏灯火', svg: roundSticker('lantern', '#F1E7D5',
    '<path d="M10 22 Q 56 10 110 22 L110 30 Q 56 20 10 30Z" fill="#1B3334"/><path d="M12 29 Q 56 19 108 29" fill="none" stroke="#E6A01E" stroke-width="1.4" opacity=".8"/>' +
    '<rect x="86" y="26" width="10" height="86" fill="#7A2C24"/><rect x="84" y="76" width="14" height="4" fill="#D9B36C" opacity=".85"/>' +
    '<g fill="none" stroke="#3B5A58"><path d="M18 12 V38 M28 10 V40 M38 12 V37" stroke-width="1.6" stroke-linecap="round"/></g>' +
    leaves([[22, 32, 44, '#2E6B58', 0.45], [34, 30, 60, '#3B7C63', 0.42], [44, 24, 30, '#2E6B58', 0.36]]) +
    '<path d="M58 28 V42" stroke="#7A2C24" stroke-width="1.6"/><rect x="50" y="41" width="16" height="5" rx="2" fill="#E6A01E"/>' +
    '<ellipse cx="58" cy="62" rx="17" ry="19" fill="#B03A2E"/><ellipse cx="53" cy="57" rx="8" ry="12" fill="#C9523F" opacity=".55"/>' +
    '<g fill="none" stroke="#E6A01E" stroke-width="1" opacity=".75"><path d="M58 43 V81 M46 52 Q 58 60 70 52 M45 68 Q 58 76 71 68"/></g>' +
    '<rect x="49" y="80" width="18" height="5" rx="2" fill="#E6A01E"/><path d="M58 85 V100 M53 86 V97 M63 86 V97" stroke="#E6A01E" stroke-width="1.3" stroke-linecap="round"/>' +
    '<g fill="none" stroke="#2064A9" stroke-width="1.5" opacity=".55" stroke-linecap="round"><path d="M24 98 q 10 -4 20 0 t 20 0"/><path d="M34 106 q 8 -3 16 0 t 16 0"/></g>'
  )});

  // 7 楞伽塔影
  S.push({ id: 'pagoda', name: '楞伽塔影', scene: 'mountain', x: 30, y: 42, desc: '上方山巅，七层塔影', svg: roundSticker('pagoda', '#123B4B',
    '<rect x="10" y="82" width="100" height="32" fill="#B97B2D" opacity=".55"/>' +
    '<circle cx="86" cy="34" r="19" fill="none" stroke="#F4D69A" stroke-opacity=".3" stroke-width="1.4"/><circle cx="86" cy="34" r="13" fill="#F0C46E"/>' +
    '<path d="M10 84 L32 66 L48 76 L64 62 L80 78 L96 68 L110 82 L110 114 L10 114Z" fill="#0B2836" opacity=".9"/>' +
    '<path d="M10 96 Q 32 80 54 86 Q 72 92 90 84 Q 102 80 110 86 L110 114 L10 114Z" fill="#123C48"/>' +
    pagoda({ cx: 50, base: 92, top: 34, tiers: 6, wBase: 27, wTop: 12, fill: '#071D29', gold: '#E2AE4D' }) +
    '<g fill="none" stroke="#F4C25E" stroke-linecap="round" opacity=".65"><path d="M22 102 q 7 -3 14 0 t 14 0 t 14 0" stroke-width="1.3"/><path d="M48 106 q 6 -2 12 0 t 12 0" stroke-width="1"/></g>' +
    leaves([[18, 22, 28, '#D9A441', 0.38], [30, 26, 18, '#C9A15B', 0.34]])
  )});

  // 8 行春桥月
  S.push({ id: 'bridge', name: '行春桥月', scene: 'mountain', x: 50, y: 79, desc: '九孔串月，石湖中秋', svg: roundSticker('bridge', '#0A2434',
    '<circle cx="80" cy="28" r="15" fill="#F0C46E"/><circle cx="80" cy="28" r="22" fill="none" stroke="#F4D69A" stroke-opacity=".3" stroke-width="1.3"/>' +
    '<path d="M10 82 L34 66 L54 76 L74 62 L94 78 L110 70 L110 114 L10 114Z" fill="#0B2836" opacity=".85"/>' +
    '<g fill="none" stroke="#F5E9D0" stroke-linecap="round" opacity=".35"><path d="M32 42 q 16 -5 32 -1" stroke-width="1.3"/><path d="M24 52 q 10 -3 20 0" stroke-width="1"/></g>' +
    '<path d="M10 84 H110 V114 H10Z" fill="#0E3645"/>' +
    '<path d="M14 90 Q 60 78 106 90 L106 98 Q 60 88 14 98Z" fill="#071E2B" stroke="#E2AE4D" stroke-width="1.3"/>' +
    (function () { var s = ''; for (var i = 0; i < 7; i++) { var x = 22 + i * 12.5; s += '<path d="M' + x + ' 97 a 4.6 5 0 0 1 9.2 0 Z" fill="#E6A01E"/><circle cx="' + (x + 4.6) + '" cy="' + (106 + (i % 2) * 2) + '" r="1.8" fill="#F4C25E"/><path d="M' + (x + 1) + ' 111 h 7" stroke="#F4C25E" stroke-width="1" opacity=".6"/>'; } return s; })() +
    '<g fill="none" stroke="#F4D69A" stroke-width="1.3" opacity=".65" stroke-linecap="round"><path d="M66 46 H92 M72 54 H96"/></g>'
  )});

  // 9 金桂飘香
  S.push({ id: 'osmanthus', name: '金桂飘香', scene: 'mountain', x: 20, y: 21, desc: '一枝金桂，满城秋意', svg: roundSticker('osmanthus', '#123A34',
    '<circle cx="88" cy="30" r="17" fill="none" stroke="#F4D69A" stroke-opacity=".22" stroke-width="1.3"/><circle cx="88" cy="30" r="11" fill="#E6A01E" opacity=".85"/>' +
    '<path d="M10 58 C 34 50 56 42 84 26" fill="none" stroke="#071E24" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M38 48 C 48 58 56 66 68 72" fill="none" stroke="#071E24" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M58 40 C 66 30 78 24 94 22" fill="none" stroke="#071E24" stroke-width="1.6" stroke-linecap="round"/>' +
    leaves([[26, 48, -24, '#1E4B3D', 0.58], [42, 44, 30, '#2B5F4C', 0.56], [54, 66, -40, '#1E4B3D', 0.5], [62, 34, 12, '#2B5F4C', 0.52], [78, 28, 24, '#1E4B3D', 0.48], [44, 64, 25, '#12372F', 0.42]]) +
    blossoms([[36, 52], [48, 58], [58, 48], [68, 60], [72, 40], [84, 34], [56, 74], [28, 62], [98, 40], [80, 50]], '#F4C25E', '#E6A01E') +
    '<g fill="#F4C25E" opacity=".75"><circle cx="22" cy="84" r="1.6"/><circle cx="36" cy="94" r="1.3"/><circle cx="72" cy="94" r="1.5"/><circle cx="96" cy="76" r="1.3"/></g>' +
    '<g fill="none" stroke="#F4D69A" stroke-width="1.2" opacity=".4" stroke-linecap="round"><path d="M20 104 q 8 -3 16 0 t 16 0"/></g>'
  )});

  // 10 融城之门
  S.push({ id: 'gate', name: '融城之门', scene: 'city', x: 74, y: 56, desc: '古城塔影与今日天际', svg: roundSticker('gate', '#0D2A40',
    '<circle cx="64" cy="34" r="24" fill="none" stroke="#DDB25C" stroke-opacity=".25" stroke-width="1.3"/><circle cx="64" cy="34" r="15" fill="#EDE4D2"/>' +
    '<g fill="#F5F3F2" opacity=".85"><circle cx="24" cy="28" r="1.2"/><circle cx="96" cy="24" r="1.1"/><circle cx="42" cy="44" r="1"/><circle cx="92" cy="52" r="1.1"/><circle cx="34" cy="64" r="1"/></g>' +
    pagoda({ cx: 34, base: 96, top: 52, tiers: 5, wBase: 19, wTop: 9, fill: '#071D2B', gold: '#DDB25C', snow: true }) +
    '<rect x="68" y="56" width="14" height="40" fill="#081E30"/><rect x="80" y="46" width="7" height="50" fill="#0A2338"/>' +
    '<g fill="#F4C25E" opacity=".8"><rect x="71" y="62" width="2" height="3"/><rect x="76" y="70" width="2" height="3"/><rect x="71" y="80" width="2" height="3"/><rect x="84" y="56" width="2" height="3"/><rect x="84" y="72" width="2" height="3"/></g>' +
    '<path d="M62 100 L62 76 Q 62 58 82 52 Q 102 58 102 76 L102 100 L94 100 L94 78 Q 94 66 82 62 Q 70 66 70 78 L70 100Z" fill="#0D2940" stroke="#8AB7D6" stroke-width="1.1" stroke-linejoin="round"/>' +
    '<path d="M62 76 Q 62 58 82 52 Q 102 58 102 76" fill="none" stroke="#F5F3F2" stroke-width="1.6" opacity=".85"/><path d="M70 78 Q 70 66 82 62 Q 94 66 94 78" fill="none" stroke="#E6A01E" stroke-width="1"/>' +
    '<g fill="none" stroke="#E6A01E" stroke-width="1.2" stroke-linecap="round" opacity=".85"><path d="M12 86 C 36 76 56 90 76 78 C 88 72 100 72 110 76"/><path d="M12 94 C 36 84 56 98 78 86"/></g>' +
    '<path d="M10 100 H110 V114 H10Z" fill="#0C2C43"/><g fill="none" stroke="#8AB7D6" stroke-width="1" opacity=".5"><path d="M24 106 h 18 M50 108 h 22 M80 104 h 16"/></g>'
  )});

  // 11 古城雪塔
  S.push({ id: 'pagodaSnow', name: '古城雪塔', scene: 'city', x: 22, y: 52, desc: '粉墙黛瓦，落雪成诗', svg: roundSticker('pagodaSnow', '#0C2438',
    '<circle cx="86" cy="30" r="16" fill="#EDE4D2"/><circle cx="86" cy="30" r="23" fill="none" stroke="#F5F3F2" stroke-opacity=".2" stroke-width="1.2"/>' +
    '<g fill="#F5F3F2" opacity=".85"><circle cx="24" cy="24" r="1.3"/><circle cx="106" cy="56" r="1.2"/><circle cx="42" cy="34" r="1"/><circle cx="70" cy="20" r="1"/><circle cx="90" cy="70" r="1.1"/></g>' +
    '<rect x="14" y="82" width="30" height="24" fill="#D7E0E2"/><path d="M10 84 Q 29 72 48 84 L45 88 L13 88Z" fill="#0A1C2A"/><path d="M10 84 Q 29 72 48 84" fill="none" stroke="#F5F3F2" stroke-width="1.8" stroke-linecap="round"/>' +
    '<rect x="74" y="86" width="32" height="22" fill="#C6D3D7"/><path d="M70 88 Q 90 76 110 88 L107 92 L73 92Z" fill="#0A1C2A"/><path d="M70 88 Q 90 76 110 88" fill="none" stroke="#F5F3F2" stroke-width="1.8" stroke-linecap="round"/>' +
    pagoda({ cx: 56, base: 102, top: 30, tiers: 7, wBase: 26, wTop: 11, fill: '#081C2C', gold: '#DDB25C', snow: true }) +
    '<g fill="#F4C25E" opacity=".8"><rect x="43" y="86" width="6" height="4"/><rect x="90" y="94" width="5" height="4"/></g>' +
    '<g fill="none" stroke="#F5F3F2" stroke-width="1.1" opacity=".35" stroke-linecap="round"><path d="M18 108 q 8 -3 16 0 t 16 0"/><path d="M68 110 q 8 -3 16 0 t 16 0"/></g>'
  )});

  // 12 红梅映雪
  S.push({ id: 'plum', name: '红梅映雪', scene: 'city', x: 22, y: 19, desc: '雪落城院，红梅报春', svg: roundSticker('plum', '#0D2436',
    '<g fill="#F5F3F2" opacity=".8"><circle cx="90" cy="24" r="1.3"/><circle cx="104" cy="44" r="1.2"/><circle cx="78" cy="58" r="1"/><circle cx="38" cy="86" r="1.2"/><circle cx="70" cy="94" r="1.1"/><circle cx="98" cy="80" r="1.2"/></g>' +
    '<path d="M10 76 C 34 62 56 46 82 24" fill="none" stroke="#150F0C" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M40 58 C 46 40 58 30 72 24" fill="none" stroke="#150F0C" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M64 42 C 78 46 90 54 102 64" fill="none" stroke="#150F0C" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M16 70 C 38 58 58 44 80 26" fill="none" stroke="#F5F3F2" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>' +
    blossoms([[38, 48], [52, 36], [64, 26], [78, 34], [88, 48], [100, 58], [76, 60], [56, 66], [26, 70], [92, 76]], '#C24A33', '#A83E36') +
    '<g fill="none" stroke="#F5F3F2" stroke-width="1.2" opacity=".4" stroke-linecap="round"><path d="M26 100 q 8 -3 16 0 t 16 0"/></g>'
  )});

  // 隐藏款：翠微有信
  var letterSvg = '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="sticker-svg" aria-hidden="true">' +
    '<rect x="12" y="30" width="96" height="66" rx="7" fill="#8E2A24" stroke="#D9B36C" stroke-width="2.5"/>' +
    '<path d="M14 36 L60 68 L106 36" fill="none" stroke="#F3D9A2" stroke-width="2" opacity=".8"/>' +
    '<path d="M14 92 L42 66 M106 92 L78 66" fill="none" stroke="#F3D9A2" stroke-width="1.2" opacity=".4"/>' +
    '<circle cx="60" cy="68" r="17" fill="#FBF7EE" stroke="#E6A01E" stroke-width="2"/><circle cx="60" cy="68" r="12" fill="#8E2A24"/>' +
    '<text x="60" y="74" text-anchor="middle" font-family="Noto Serif SC, Songti SC, STSong, serif" font-size="15" font-weight="700" fill="#F8E7CB">信</text>' +
    '<rect x="20" y="16" width="80" height="24" rx="6" fill="#FBF7EE" stroke="#D9B36C" stroke-width="2"/>' +
    '<text x="60" y="32" text-anchor="middle" font-family="Noto Serif SC, Songti SC, STSong, serif" font-size="11.5" font-weight="700" letter-spacing="2.2" fill="#8E2A24">翠微有信</text>' +
    '</svg>';
  var BONUS = { id: 'letter', name: '翠微有信 · 隐藏款', scene: 'all', x: 50, y: 50, desc: '集齐 12 枚风物贴纸解锁', svg: letterSvg };

  window.STICKERS = S;
  window.BONUS_STICKER = BONUS;
  window.ALL_STICKERS = S.concat([BONUS]);
})();
