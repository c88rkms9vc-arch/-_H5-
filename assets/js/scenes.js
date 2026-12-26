/* 翠微有信 · 原创四时窗景 SVG 插画
   所有插画均为本项目原创矢量绘制，未使用网络图片素材。
   母题：苏州城市学院翠微湖畔王澍图书馆 / 上方山石湖 / 苏式花窗 / 融城双面 */
(function () {
  'use strict';

  // ---------- 小工具 ----------
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function leaves(list) {
    // list: [x, y, rot, fill, scale?]
    return list.map(function (l) {
      return '<path d="M0 0 C 7 -8 20 -8 30 0 C 20 7 7 7 0 0Z" fill="' + l[3] + '" transform="translate(' + l[0] + ' ' + l[1] + ') rotate(' + l[2] + ') scale(' + (l[4] || 1) + ')" opacity="' + (l[5] || 0.92) + '"/>';
    }).join('');
  }
  function pagoda(o) {
    var cx = o.cx, base = o.base, top = o.top, tiers = o.tiers;
    var step = (base - top) / tiers;
    var fill = o.fill || '#071E2B', gold = o.gold || '#D9A441';
    var out = '';
    for (var i = 0; i < tiers; i++) {
      var yb = base - i * step;
      var yt = yb - step;
      var t = tiers === 1 ? 0 : i / (tiers - 1);
      var bw = o.wBase + (o.wTop - o.wBase) * t;
      var bw2 = bw * 0.86;
      var eaveY = yt + step * 0.30;
      out += '<polygon points="' + (cx - bw2 / 2) + ',' + eaveY + ' ' + (cx + bw2 / 2) + ',' + eaveY + ' ' + (cx + bw / 2) + ',' + yb + ' ' + (cx - bw / 2) + ',' + yb + '" fill="' + fill + '"/>';
      out += '<path d="M' + (cx - bw / 2 - 5) + ' ' + (yt + step * 0.38) +
        ' Q' + (cx - bw / 2 - 1) + ' ' + (eaveY - 1) + ' ' + (cx - bw2 / 2 - 1) + ' ' + yt +
        ' L' + (cx + bw2 / 2 + 1) + ' ' + yt +
        ' Q' + (cx + bw / 2 + 1) + ' ' + (eaveY - 1) + ' ' + (cx + bw / 2 + 5) + ' ' + (yt + step * 0.38) +
        ' L' + (cx + bw / 2 + 1) + ' ' + (yt + step * 0.46) +
        ' Q' + (cx + bw2 / 2) + ' ' + (eaveY + 2) + ' ' + (cx - bw2 / 2) + ' ' + (eaveY + 2) +
        ' Q' + (cx - bw / 2 - 1) + ' ' + (yt + step * 0.46) + ' ' + (cx - bw / 2 - 5) + ' ' + (yt + step * 0.38) + 'Z" fill="' + fill + '" stroke="' + gold + '" stroke-width="1.15" stroke-linejoin="round"/>';
      if (o.snow) {
        out += '<path d="M' + (cx - bw2 / 2 - 1) + ' ' + yt + ' L' + (cx + bw2 / 2 + 1) + ' ' + yt + '" stroke="#F5F3F2" stroke-width="2.3" stroke-linecap="round"/>';
      }
      if (o.windows !== false && i > 0) {
        var wh = Math.max(3, step * 0.24);
        out += '<rect x="' + (cx - bw * 0.11) + '" y="' + (eaveY + (yb - eaveY) * 0.34) + '" width="' + (bw * 0.22) + '" height="' + wh + '" fill="' + (o.winColor || gold) + '" opacity="' + (o.winOpacity || 0.82) + '"/>';
      }
    }
    out += '<path d="M' + cx + ' ' + top + ' L' + cx + ' ' + (top - 22) + '" stroke="' + gold + '" stroke-width="1.6" stroke-linecap="round"/>';
    out += '<circle cx="' + cx + '" cy="' + (top - 8) + '" r="3.2" fill="none" stroke="' + gold + '" stroke-width="1.1"/>';
    out += '<circle cx="' + cx + '" cy="' + (top - 16) + '" r="2" fill="' + gold + '"/>';
    return out;
  }
  function archBridge(o) {
    var x0 = o.x0, x1 = o.x1, yEnd = o.yEnd, yCrest = o.yCrest, yBottom = o.yBottom, n = o.arches;
    var mid = (x0 + x1) / 2, half = (x1 - x0) / 2;
    var ctrl = 2 * yCrest - yEnd;
    var body = 'M' + x0 + ' ' + yEnd + ' Q' + mid + ' ' + ctrl + ' ' + x1 + ' ' + yEnd + ' L' + x1 + ' ' + yBottom + ' L' + x0 + ' ' + yBottom + ' Z';
    var step = (x1 - x0) / n;
    var out = '<clipPath id="' + o.clipId + '"><path d="' + body + '"/></clipPath>';
    out += '<path d="' + body + '" fill="' + o.fill + '"/>';
    out += '<g clip-path="url(#' + o.clipId + ')">';
    for (var i = 0; i < n; i++) {
      var cx = x0 + step * (i + 0.5);
      out += '<ellipse cx="' + cx + '" cy="' + yBottom + '" rx="' + (step * 0.31) + '" ry="' + o.archH + '" fill="' + (o.glowFill || '#E6A01E') + '"/>';
      out += '<ellipse cx="' + cx + '" cy="' + (yBottom - 2) + '" rx="' + (step * 0.19) + '" ry="' + (o.archH * 0.55) + '" fill="' + (o.innerFill || '#F4C25E') + '" opacity=".7"/>';
    }
    out += '</g>';
    out += '<path d="M' + x0 + ' ' + yEnd + ' Q' + mid + ' ' + ctrl + ' ' + x1 + ' ' + yEnd + '" fill="none" stroke="' + o.stroke + '" stroke-width="' + (o.sw || 2) + '" stroke-linecap="round"/>';
    // 栏杆
    var rail = '';
    for (var k = 1; k < 18; k++) {
      var tt = k / 18;
      var bx = x0 + (x1 - x0) * tt;
      var by = (1 - tt) * (1 - tt) * yEnd + 2 * (1 - tt) * tt * ctrl + tt * tt * yEnd;
      rail += '<path d="M' + bx + ' ' + by + ' v-4.5"/>';
    }
    out += '<g stroke="' + o.stroke + '" stroke-width=".9" opacity=".8">' + rail + '</g>';
    return out;
  }

  // ---------- 春 · 湖：翠微春水 ----------
  var lakeSvg = (function () {
    var mullions = '';
    for (var x = 114; x <= 278; x += 16) mullions += '<path d="M' + x + ' 162 V210"/>';
    var bamboo = '';
    var r = rng(7);
    for (var i = 0; i < 28; i++) {
      var bx = 12 + r() * 376, by = 176 + r() * 52, bh = 14 + r() * 22;
      bamboo += '<path d="M' + bx + ' ' + by + ' q ' + (r() * 4 - 2) + ' -' + (bh * 0.5) + ' ' + (r() * 4 - 2) + ' -' + bh + '"/>';
    }
    var willows = leaves([
      [22, 62, 126, '#2E6B58', 0.9], [34, 84, 132, '#3B7C63', 0.8], [48, 68, 140, '#C9A15B', 0.75],
      [58, 96, 128, '#2E6B58', 0.85], [66, 112, 138, '#3B7C63', 0.8], [78, 86, 146, '#2E6B58', 0.8],
      [88, 116, 130, '#C9A15B', 0.7], [98, 104, 140, '#2E6B58', 0.75], [106, 128, 136, '#3B7C63', 0.7],
      [44, 118, 142, '#1E5246', 0.75], [72, 132, 128, '#1E5246', 0.65], [14, 96, 120, '#3B7C63', 0.65]
    ]);
    return '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" class="scene-svg scene-lake">' +
      '<defs>' +
      '<linearGradient id="lk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D3049"/><stop offset=".52" stop-color="#2C6884"/><stop offset="1" stop-color="#98BFBF"/></linearGradient>' +
      '<linearGradient id="lk-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D5E7E"/><stop offset="1" stop-color="#082A42"/></linearGradient>' +
      '<radialGradient id="lk-sun" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFF4D6"/><stop offset=".58" stop-color="#F0C46E"/><stop offset="1" stop-color="#D99A2E"/></radialGradient>' +
      '<linearGradient id="lk-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3F84A0"/><stop offset="1" stop-color="#124665"/></linearGradient>' +
      '<linearGradient id="lk-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#235A6B"/><stop offset="1" stop-color="#0E3546"/></linearGradient>' +
      '</defs>' +
      '<rect width="400" height="400" fill="url(#lk-water)"/>' +
      '<rect width="400" height="274" fill="url(#lk-sky)"/>' +
      // 日与云
      '<g class="drift-slow"><circle cx="278" cy="96" r="52" fill="none" stroke="#F4D69A" stroke-opacity=".2"/><circle cx="278" cy="96" r="34" fill="url(#lk-sun)"/></g>' +
      '<g fill="none" stroke="#F1E4C8" stroke-linecap="round" opacity=".5" class="drift">' +
      '<path d="M28 88 H92 M44 98 H122 M18 108 H68" stroke-width="1.4"/>' +
      '<path d="M302 130 H354 M314 139 H348" stroke-width="1.2" opacity=".7"/></g>' +
      // 远山
      '<path d="M0 176 L34 150 L62 158 L98 132 L138 156 L174 142 L212 162 L250 148 L290 166 L330 152 L400 172 L400 274 L0 274Z" fill="#2C6076" opacity=".75"/>' +
      '<path d="M0 200 C50 186 92 170 132 164 C172 158 206 178 248 178 C292 178 342 164 400 178 L400 274 L0 274Z" fill="url(#lk-hill)"/>' +
      '<g stroke="#69A38E" stroke-width="1.15" opacity=".5" stroke-linecap="round">' + bamboo + '</g>' +
      // 水面
      '<rect y="264" width="400" height="136" fill="url(#lk-water)"/>' +
      '<path d="M0 264 H400" stroke="#F4D69A" stroke-opacity=".35" stroke-width="1"/>' +
      // 倒影
      '<g opacity=".26">' +
      '<rect x="86" y="274" width="236" height="44" fill="#E4EBE6"/>' +
      '<rect x="112" y="279" width="192" height="34" fill="#74AEC0"/>' +
      '<rect x="244" y="270" width="34" height="54" fill="#F5F3F2"/>' +
      '<g fill="#E9E4D8"><rect x="106" y="318" width="8" height="24"/><rect x="148" y="318" width="8" height="24"/><rect x="190" y="318" width="8" height="24"/><rect x="232" y="318" width="8" height="24"/><rect x="274" y="318" width="8" height="24"/></g>' +
      '</g>' +
      '<g fill="none" stroke="#F4D69A" stroke-linecap="round" opacity=".4">' +
      '<path d="M240 300 H320 M256 308 H334 M232 316 H312" stroke-width="1.6"/>' +
      '<path d="M262 352 H318 M282 360 H330" stroke-width="1.1" opacity=".6"/></g>' +
      // 图书馆
      '<g>' +
      '<rect x="88" y="259" width="256" height="9" fill="#062337" opacity=".6"/>' +
      '<g fill="#E9E4D8"><rect x="106" y="218" width="8" height="44"/><rect x="148" y="218" width="8" height="44"/><rect x="190" y="218" width="8" height="44"/><rect x="232" y="218" width="8" height="44"/><rect x="274" y="218" width="8" height="44"/><rect x="312" y="218" width="8" height="38"/></g>' +
      '<g fill="#A9B9B8" opacity=".85"><rect x="112" y="218" width="2" height="44"/><rect x="154" y="218" width="2" height="44"/><rect x="196" y="218" width="2" height="44"/><rect x="238" y="218" width="2" height="44"/><rect x="280" y="218" width="2" height="44"/></g>' +
      '<rect x="72" y="216" width="28" height="42" fill="#2F474D"/>' +
      '<g stroke="#7D9BA1" stroke-width="1" opacity=".5"><path d="M72 228 H100 M72 240 H100 M86 216 V258"/></g>' +
      '<rect x="68" y="150" width="264" height="68" fill="#F3EFE4"/>' +
      '<rect x="68" y="150" width="264" height="6" fill="#D8D1C1"/>' +
      '<rect x="96" y="162" width="198" height="48" fill="url(#lk-glass)"/>' +
      '<path d="M112 162 L138 162 L110 210 L96 210 L96 180Z" fill="#C4E3E8" opacity=".22"/>' +
      '<path d="M166 162 L184 162 L156 210 L138 210Z" fill="#C4E3E8" opacity=".15"/>' +
      '<g stroke="#F3EFE4" stroke-width="1.5" opacity=".92">' + mullions + '<path d="M96 178 H294 M96 194 H294"/></g>' +
      '<rect x="298" y="157" width="34" height="61" fill="#E6E0D2"/>' +
      '<rect x="307" y="170" width="12" height="15" fill="#2A6886" opacity=".8"/>' +
      '<rect x="60" y="143" width="280" height="8" fill="#FBF8F0"/>' +
      '<rect x="60" y="151" width="280" height="2" fill="#B4AEA0"/>' +
      '<g stroke="#F3EFE4" stroke-width="1.2" opacity=".8"><path d="M78 143 V137 M108 143 V137 M138 143 V137 M168 143 V137 M198 143 V137 M288 143 V137 M318 143 V137 M331 143 V137"/><path d="M78 138 H198 M288 138 H331"/></g>' +
      '<rect x="236" y="131" width="40" height="87" fill="#F7F4EA"/>' +
      '<rect x="236" y="131" width="5" height="87" fill="#D8D2C3"/>' +
      '<rect x="249" y="144" width="15" height="10" fill="#2A6886" opacity=".85"/>' +
      '<rect x="249" y="168" width="15" height="19" fill="#2A6886" opacity=".72"/>' +
      '<rect x="236" y="131" width="40" height="4" fill="#FBF8F0"/>' +
      '</g>' +
      // 水纹
      '<g fill="none" stroke="#E8D5A6" stroke-width="1" opacity=".42" stroke-linecap="round">' +
      '<path d="M142 304 q 20 -6 40 0 t 40 0"/><path d="M206 328 q 26 -7 52 0 t 52 0"/><path d="M96 352 q 22 -5 44 0 t 44 0"/><path d="M244 366 q 18 -4 36 0 t 36 0"/><path d="M144 380 q 15 -4 30 0 t 30 0"/></g>' +
      // 归燕
      '<g fill="none" stroke="#082233" stroke-width="2" stroke-linecap="round" class="drift">' +
      '<path d="M156 88 q 6 -6 12 -1 q 6 -5 12 1"/><path d="M188 108 q 5 -5 10 -1 q 5 -4 10 1"/><path d="M212 76 q 4 -4 8 -1 q 4 -3 8 1"/></g>' +
      // 垂柳
      '<g fill="none" stroke="#0A2635" stroke-linecap="round">' +
      '<path d="M-14 44 C 34 40 78 60 116 94" stroke-width="4"/>' +
      '<path d="M20 44 C 38 70 52 98 64 128" stroke-width="2"/>' +
      '<path d="M54 52 C 72 76 86 100 94 124" stroke-width="1.8"/>' +
      '<path d="M84 62 C 98 82 108 104 112 124" stroke-width="1.5"/></g>' +
      '<g>' + willows + '</g>' +
      // 前景岸线
      '<path d="M0 376 Q 52 362 104 390 L104 410 L0 410Z" fill="#061D2C"/>' +
      '<path d="M0 376 Q 52 362 104 390" fill="none" stroke="#D9B36C" stroke-width="1.4" opacity=".7"/>' +
      '<g fill="none" stroke="#D9B36C" stroke-width="1.2" stroke-linecap="round" opacity=".65">' +
      '<path d="M24 378 q -5 -24 4 -42 M34 382 q 4 -28 16 -40 M46 384 q -2 -20 7 -34"/></g>' +
      '</svg>';
  })();

  // ---------- 夏 · 园：花窗听竹 ----------
  var gardenSvg = (function () {
    var tileDots = '';
    for (var x = 14; x <= 386; x += 24) tileDots += '<circle cx="' + x + '" cy="76" r="5.2"/><circle cx="' + x + '" cy="76" r="2"/>';
    var bambooInside = '';
    [[140, '#8FB79B'], [154, '#D9B36C'], [170, '#6FA189'], [250, '#6FA189'], [264, '#D9B36C']].forEach(function (b) {
      var x = b[0];
      bambooInside += '<path d="M' + x + ' 266 C ' + (x - 5) + ' 214 ' + (x + 5) + ' 158 ' + (x - 1) + ' 94" fill="none" stroke="' + b[1] + '" stroke-width="3.2" stroke-linecap="round"/>';
      for (var y = 116; y < 258; y += 26) bambooInside += '<path d="M' + (x - 4) + ' ' + y + ' h 8" stroke="#153B37" stroke-width="1.6"/>';
    });
    var inLeaves = leaves([
      [138, 150, 200, '#4F8A72', 0.72], [142, 150, -22, '#7FAE93', 0.66], [154, 180, 195, '#3F7763', 0.7], [156, 180, -18, '#8FB79B', 0.62],
      [170, 136, -25, '#6FA189', 0.68], [168, 136, 200, '#C9A15B', 0.6], [250, 164, 196, '#4F8A72', 0.7], [252, 164, -24, '#8FB79B', 0.6],
      [264, 146, 200, '#C9A15B', 0.62], [262, 146, -20, '#7FAE93', 0.64], [250, 206, 195, '#3F7763', 0.62], [154, 224, 200, '#5C947A', 0.6],
      [264, 228, 200, '#4F8A72', 0.58], [140, 126, -16, '#8FB79B', 0.58]
    ]);
    var lotusLeaves = [
      [74, 352, -10, 48, 21, '#24594C'], [132, 374, 6, 38, 16, '#2E6B59'], [304, 356, 9, 46, 20, '#24594C'],
      [344, 374, -8, 36, 15, '#2E6B59'], [242, 386, 0, 40, 17, '#1E4E44']
    ] .map(function (l) {
      return '<g transform="rotate(' + l[2] + ' ' + l[0] + ' ' + l[1] + ')"><ellipse cx="' + l[0] + '" cy="' + l[1] + '" rx="' + l[3] + '" ry="' + l[4] + '" fill="' + l[5] + '"/>' +
        '<path d="M' + l[0] + ' ' + l[1] + ' L' + (l[0] - l[3] * 0.62) + ' ' + (l[1] - l[4] * 0.55) + ' M' + l[0] + ' ' + l[1] + ' L' + (l[0] + l[3] * 0.64) + ' ' + (l[1] - l[4] * 0.35) + ' M' + l[0] + ' ' + l[1] + ' L' + (l[0] - l[3] * 0.1) + ' ' + (l[1] + l[4] * 0.9) + '" stroke="#0F3432" stroke-width="1.2" opacity=".65" fill="none"/></g>';
    }).join('');
    var petals = '';
    // 一朵盛开的荷花（中心约 162,326）
    [-64, -38, -12, 14, 40, 66].forEach(function (a, i) {
      petals += '<path d="M0 0 C -9 -14 -7 -30 0 -38 C 7 -30 9 -14 0 0Z" fill="' + (i % 2 ? '#F1D2CD' : '#E2A3A4') + '" transform="translate(162 328) rotate(' + a + ') translate(0 5)" opacity=".96"/>';
    });
    petals += '<circle cx="162" cy="322" r="5" fill="#E6A01E"/>';
    var sproutLeaves = leaves([
      [22, 44, 24, '#2F5D4C', 0.72], [56, 24, -18, '#3D725C', 0.66], [84, 30, 30, '#2F5D4C', 0.58], [334, 26, 196, '#2F5D4C', 0.68],
      [366, 48, 160, '#3D725C', 0.62], [310, 40, 212, '#2F5D4C', 0.55], [8, 18, 40, '#3D725C', 0.6]
    ]);
    var overhang = leaves([
      [18, 18, 36, '#1F4B40', 0.85], [44, 28, 12, '#2F6352', 0.8], [64, 18, 52, '#1F4B40', 0.72], [86, 30, 28, '#3A735D', 0.66],
      [106, 22, 62, '#1F4B40', 0.6], [32, 40, 78, '#2F6352', 0.62], [134, 14, 46, '#2F6352', 0.56]
    ]);
    return '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" class="scene-svg scene-garden">' +
      '<defs>' +
      '<linearGradient id="gd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCE8DE"/><stop offset="1" stop-color="#F2E9D9"/></linearGradient>' +
      '<linearGradient id="gd-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6F1E5"/><stop offset="1" stop-color="#E7DECC"/></linearGradient>' +
      '<linearGradient id="gd-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#164240"/><stop offset="1" stop-color="#2F675C"/></linearGradient>' +
      '<linearGradient id="gd-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B4F49"/><stop offset="1" stop-color="#0B2D2E"/></linearGradient>' +
      '<radialGradient id="gd-moon" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFF4D8"/><stop offset="1" stop-color="#E6A01E"/></radialGradient>' +
      '<clipPath id="gd-window"><polygon points="278.5,145.5 232.8,97.8 167.2,97.8 121.5,145.5 121.5,210.5 167.2,258.2 232.8,258.2 278.5,210.5"/></clipPath>' +
      '</defs>' +
      '<rect width="400" height="400" fill="url(#gd-sky)"/>' +
      // 墙外竹梢
      '<g fill="none" stroke="#2F5D4C" stroke-width="2.2" stroke-linecap="round" opacity=".9">' +
      '<path d="M62 82 C64 56 58 36 64 12"/><path d="M76 84 C80 58 76 34 84 18"/><path d="M326 84 C322 56 330 36 324 10"/><path d="M342 84 C338 62 348 44 344 26"/></g>' +
      '<g>' + sproutLeaves + '</g>' +
      // 白墙
      '<rect x="0" y="80" width="400" height="220" fill="url(#gd-wall)"/>' +
      '<g stroke="#DCD2BE" stroke-width="1" opacity=".6"><path d="M22 122 H98 M30 138 H84 M304 176 H382 M314 250 H376 M16 268 H96"/></g>' +
      // 墙顶黛瓦
      '<path d="M-10 62 Q 100 52 200 58 T 410 60 L410 90 Q 200 84 -10 90 Z" fill="#223C3C"/>' +
      '<path d="M-10 86 Q 100 79 200 84 T 410 86" fill="none" stroke="#E6A01E" stroke-width="1.8" opacity=".8"/>' +
      '<g fill="#3B5A58" stroke="#152B2C" stroke-width=".8">' + tileDots + '</g>' +
      // 右侧朱漆廊柱与檐角
      '<rect x="352" y="86" width="24" height="214" fill="#7A2C24"/>' +
      '<rect x="352" y="86" width="6" height="214" fill="#5C1D18"/>' +
      '<rect x="350" y="226" width="28" height="5" fill="#D9B36C"/><rect x="350" y="270" width="28" height="5" fill="#D9B36C"/>' +
      '<path d="M336 84 Q 370 66 410 78 L410 96 Q 372 86 344 96 Z" fill="#1B3334"/>' +
      '<path d="M336 84 Q 370 66 410 78" fill="none" stroke="#E6A01E" stroke-width="1.6"/>' +
      // 灯笼
      '<g class="sway"><path d="M318 88 V112" stroke="#7A2C24" stroke-width="1.4"/><rect x="309" y="110" width="18" height="5" rx="2" fill="#E6A01E"/><ellipse cx="318" cy="128" rx="13" ry="15" fill="#9A2E26"/><path d="M318 113 V143 M308 122 Q318 128 328 122 M308 134 Q318 140 328 134" fill="none" stroke="#E6A01E" stroke-width=".9" opacity=".7"/><rect x="310" y="142" width="16" height="4" rx="2" fill="#E6A01E"/><path d="M318 146 V160" stroke="#E6A01E" stroke-width="1.3"/></g>' +
      // 八角景窗
      '<polygon points="288.7,141.3 236.7,89.3 163.3,89.3 111.3,141.3 111.3,214.7 163.3,266.7 236.7,266.7 288.7,214.7" fill="#1C3B36"/>' +
      '<polygon points="282,143.6 234.6,98.4 165.4,98.4 118,143.6 118,212.4 165.4,257.6 234.6,257.6 282,212.4" fill="#0F2E2D"/>' +
      '<g clip-path="url(#gd-window)">' +
      '<rect x="110" y="88" width="180" height="190" fill="url(#gd-deep)"/>' +
      '<circle cx="232" cy="136" r="26" fill="none" stroke="#F4D69A" stroke-opacity=".25"/><circle cx="232" cy="136" r="19" fill="url(#gd-moon)"/>' +
      '<path d="M118 232 Q 156 210 194 226 T 286 220 L286 266 L118 266Z" fill="#123A38"/>' +
      bambooInside + inLeaves +
      // 亭角
      '<path d="M116 140 Q 146 120 188 132 Q 164 138 140 150 L130 176 L124 176 L129 148 Q 121 146 116 140Z" fill="#0B2626" stroke="#E6A01E" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<rect x="136" y="148" width="6" height="112" fill="#8E332A"/><rect x="166" y="140" width="5" height="100" fill="#8E332A"/>' +
      '<path d="M136 192 H171 M136 236 H171" stroke="#D9B36C" stroke-width="1.2" opacity=".65"/>' +
      // 太湖石
      '<path d="M236 258 C 226 246 234 232 244 230 C 238 216 252 204 262 212 C 270 206 279 216 275 230 C 284 238 278 252 272 258 Z" fill="#7B8E8D"/>' +
      '<path d="M244 230 C 242 220 252 213 258 218 M262 234 C 266 226 272 228 272 236" fill="none" stroke="#AFC2BE" stroke-width="1.4" opacity=".7"/>' +
      '<ellipse cx="252" cy="236" rx="4" ry="6" fill="#153B38"/><ellipse cx="266" cy="246" rx="5" ry="3.2" fill="#153B38"/><ellipse cx="246" cy="249" rx="3" ry="2.4" fill="#153B38"/>' +
      // 冰裂纹窗棂
      '<g fill="none" stroke="#E0BE80" stroke-width="1.1" opacity=".6">' +
      '<path d="M121.5 145.5 H164 M121.5 164 H148 M167.2 97.8 V130 M236 258.2 V224 M278.5 210.5 H242 M278.5 194 H260"/>' +
      '<path d="M132 116 L160 132 L196 104 M248 104 L262 128 L276 118 M136 246 L154 232 L176 252 M252 232 L270 244 L278 232" opacity=".55"/>' +
      '</g>' +
      '</g>' +
      '<polygon points="278.5,145.5 232.8,97.8 167.2,97.8 121.5,145.5 121.5,210.5 167.2,258.2 232.8,258.2 278.5,210.5" fill="none" stroke="#E6A01E" stroke-width="1.7"/>' +
      // 池岸与水面
      '<rect x="0" y="292" width="400" height="11" fill="#D6CAB4"/>' +
      '<rect x="0" y="300" width="400" height="4" fill="#082728" opacity=".45"/>' +
      '<rect x="0" y="303" width="400" height="100" fill="url(#gd-water)"/>' +
      '<g fill="none" stroke="#E6D3A4" stroke-linecap="round" opacity=".42">' +
      '<path d="M30 322 q 18 -5 36 0 t 36 0" stroke-width="1.2"/><path d="M244 318 q 20 -6 40 0 t 40 0" stroke-width="1.2"/>' +
      '<path d="M196 346 q 16 -4 32 0 t 32 0" stroke-width="1"/><path d="M330 338 q 12 -4 24 0 t 24 0" stroke-width="1"/>' +
      '<path d="M168 390 q 22 -5 44 0 t 44 0" stroke-width="1.1"/></g>' +
      // 荷叶与荷花
      '<g class="garden-pond">' + lotusLeaves +
      '<path d="M162 330 V368 M162 346 q 14 -8 24 -2" fill="none" stroke="#123B37" stroke-width="2"/>' + petals +
      '<path d="M276 344 V372" stroke="#123B37" stroke-width="2"/><path d="M276 346 C 266 336 268 322 276 314 C 284 322 286 336 276 346Z" fill="#D9898B"/><path d="M276 346 C 270 338 271 328 276 322" fill="none" stroke="#F1D2CD" stroke-width="1.2"/>' +
      '</g>' +
      // 蜻蜓
      '<g transform="translate(304 312) rotate(-18)"><path d="M0 0 H26" stroke="#D9B36C" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="12" cy="-5" rx="10" ry="3" fill="#FFF8E8" opacity=".7" transform="rotate(-24 12 -5)"/><ellipse cx="12" cy="5" rx="10" ry="3" fill="#FFF8E8" opacity=".7" transform="rotate(24 12 5)"/><circle cx="27" cy="0" r="2.4" fill="#7A2C24"/></g>' +
      // 左上出枝
      '<g fill="none" stroke="#142F2B" stroke-linecap="round"><path d="M-8 -4 C 30 18 62 26 104 16" stroke-width="5"/><path d="M26 14 C 40 36 54 50 74 60" stroke-width="2.2"/></g>' +
      '<g>' + overhang + '</g>' +
      '</svg>';
  })();

  // ---------- 秋 · 山：石湖串月 ----------
  var mountainSvg = (function () {
    var tower = pagoda({ cx: 122, base: 238, top: 118, tiers: 7, wBase: 32, wTop: 17, fill: '#071D29', gold: '#E2AE4D' });
    var bridge = archBridge({ x0: 24, x1: 376, yEnd: 322, yCrest: 300, yBottom: 342, arches: 9, archH: 16, fill: '#081F2C', stroke: '#E2AE4D', sw: 2.2, glowFill: '#E6A01E', innerFill: '#FFE6A8', clipId: 'mt-bridge-clip' });
    var archCenters = [];
    for (var i = 0; i < 9; i++) archCenters.push(24 + (376 - 24) / 9 * (i + 0.5));
    var stringMoon = archCenters.map(function (x, idx) {
      var w = 8 + (idx % 3) * 3;
      return '<circle cx="' + x + '" cy="352" r="4.6" fill="#F4C25E" opacity=".9"/>' +
        '<path d="M' + (x - w / 2) + ' 360 q ' + (w / 4) + ' -3 ' + (w / 2) + ' 0 t ' + (w / 2) + ' 0" fill="none" stroke="#F4C25E" stroke-width="1.3" opacity=".65" stroke-linecap="round"/>' +
        '<path d="M' + (x - 2) + ' 370 v 16" stroke="#F4C25E" stroke-width="1.4" opacity=".3" stroke-linecap="round"/>';
    }).join('');
    var osmanthus = leaves([
      [14, 48, 24, '#12372F', 0.86], [38, 56, -18, '#1E4B3D', 0.8], [64, 44, 32, '#12372F', 0.8], [86, 54, 8, '#275A47', 0.76],
      [108, 44, 36, '#12372F', 0.7], [130, 54, 16, '#1E4B3D', 0.64], [52, 34, 58, '#275A47', 0.66], [20, 66, 64, '#1E4B3D', 0.68]
    ]);
    var blossoms = [[40, 52], [58, 66], [74, 46], [94, 68], [112, 52], [128, 74], [26, 74], [70, 80], [104, 86]].map(function (p) {
      return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><circle r="2.3" fill="#F4C25E"/><circle cx="-3.4" cy="-1.2" r="2" fill="#F4C25E" opacity=".85"/><circle cx="3.4" cy="-1.2" r="2" fill="#F4C25E" opacity=".85"/><circle cx="-1.6" cy="3.2" r="2" fill="#F4C25E" opacity=".85"/><circle cx="2.4" cy="3" r="2" fill="#F4C25E" opacity=".85"/></g>';
    }).join('');
    return '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" class="scene-svg scene-mountain">' +
      '<defs>' +
      '<linearGradient id="mt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061826"/><stop offset=".46" stop-color="#0F364A"/><stop offset=".78" stop-color="#8E642E"/><stop offset=".94" stop-color="#E6A01E"/></linearGradient>' +
      '<radialGradient id="mt-moon" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#FFF6DD"/><stop offset=".55" stop-color="#F6CE80"/><stop offset="1" stop-color="#E09A2D"/></radialGradient>' +
      '<linearGradient id="mt-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E3645"/><stop offset="1" stop-color="#051621"/></linearGradient>' +
      '</defs>' +
      '<rect width="400" height="400" fill="url(#mt-water)"/>' +
      '<rect width="400" height="280" fill="url(#mt-sky)"/>' +
      // 月
      '<g class="moon-glow"><circle cx="274" cy="104" r="78" fill="none" stroke="#F4D69A" stroke-opacity=".14"/><circle cx="274" cy="104" r="60" fill="none" stroke="#F4D69A" stroke-opacity=".24"/><circle cx="274" cy="104" r="44" fill="url(#mt-moon)"/></g>' +
      '<g fill="none" stroke="#F8ECD2" stroke-linecap="round" opacity=".4"><path d="M224 112 q 34 -9 70 -2 t 54 -5" stroke-width="2"/><path d="M242 127 q 26 -6 50 0" stroke-width="1.4"/></g>' +
      // 飞鸟
      '<g fill="none" stroke="#061826" stroke-width="1.8" stroke-linecap="round"><path d="M228 78 q 5 -5 10 -1 q 5 -4 10 1"/><path d="M250 66 q 4 -4 8 -1 q 4 -3 8 1"/><path d="M208 64 q 3 -3 6 -1 q 3 -2 6 1"/></g>' +
      // 上方山
      '<path d="M0 264 L34 240 L70 208 L102 222 L136 188 L168 212 L204 228 L240 246 L286 234 L326 246 L366 232 L400 248 L400 300 L0 300Z" fill="#0B2836"/>' +
      '<path d="M0 284 C44 262 82 242 118 250 C158 258 188 270 226 264 C270 257 300 252 334 266 C360 276 382 272 400 268 L400 300 L0 300Z" fill="#123C48"/>' +
      // 山脊高光
      '<path d="M98 222 L136 188 L168 212 M286 234 L326 246 L366 232" fill="none" stroke="#E2AE4D" stroke-width="1" opacity=".35"/>' +
      tower +
      // 水面
      '<rect y="270" width="400" height="130" fill="url(#mt-water)"/>' +
      '<path d="M0 270 H400" stroke="#F4C25E" stroke-opacity=".35" stroke-width="1"/>' +
      // 月影
      '<g fill="none" stroke="#F4C25E" stroke-linecap="round" class="moon-path">' +
      '<path d="M246 344 H310 M234 354 H322 M250 364 H306 M262 374 H318 M242 384 H298" stroke-width="2.2" opacity=".42"/>' +
      '<path d="M258 394 H300" stroke-width="1.4" opacity=".3"/></g>' +
      stringMoon +
      // 桥
      bridge +
      // 水纹
      '<g fill="none" stroke="#DCE7E2" stroke-width="1" opacity=".26" stroke-linecap="round">' +
      '<path d="M46 374 q 18 -4 36 0 t 36 0"/><path d="M118 388 q 16 -4 32 0 t 32 0"/><path d="M214 382 q 14 -3 28 0 t 28 0"/><path d="M60 392 q 12 -3 24 0 t 24 0"/></g>' +
      // 小船与灯
      '<g class="drift-slow">' +
      '<path d="M262 372 Q 294 382 330 370 Q 320 386 282 386 Q 266 384 262 372Z" fill="#04131D" stroke="#D9A441" stroke-width=".9"/>' +
      '<path d="M284 374 Q 296 360 304 350" fill="none" stroke="#04131D" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="304" cy="346" r="3.4" fill="#04131D"/><path d="M294 368 L294 350" stroke="#D9A441" stroke-width="1.2"/>' +
      '<circle cx="294" cy="348" r="4.6" fill="#F6CE80"/><circle cx="294" cy="348" r="10" fill="#F6CE80" opacity=".16"/>' +
      '<path d="M312 376 Q 322 366 328 358" fill="none" stroke="#04131D" stroke-width="1.8" stroke-linecap="round"/>' +
      '</g>' +
      // 前景芦苇
      '<g fill="none" stroke="#03111A" stroke-width="2" stroke-linecap="round">' +
      '<path d="M12 404 Q 22 370 16 342 M24 404 Q 38 376 48 356 M34 404 Q 30 384 24 372 M378 404 Q 372 376 380 350 M390 404 Q 380 390 372 380"/></g>' +
      '<g fill="none" stroke="#D9A441" stroke-width="1.2" stroke-linecap="round" opacity=".65"><path d="M16 342 q -4 -10 -10 -13 M48 356 q 6 -8 12 -9 M380 350 q 4 -10 10 -13"/></g>' +
      // 金桂出枝
      '<g fill="none" stroke="#06161E" stroke-linecap="round"><path d="M-10 20 C 34 40 78 42 122 36 C 138 34 150 40 162 50" stroke-width="5"/><path d="M38 38 C 52 58 64 72 82 82" stroke-width="2"/><path d="M94 40 C 104 58 118 70 132 78" stroke-width="1.8"/></g>' +
      '<g>' + osmanthus + '</g><g>' + blossoms + '</g>' +
      '</svg>';
  })();

  // ---------- 冬 · 城：融城双面 ----------
  var citySvg = (function () {
    var r = rng(2026);
    var snow = '';
    for (var i = 0; i < 46; i++) {
      var sx = r() * 400, sy = r() * 300, sr = 0.7 + r() * 1.8;
      snow += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="' + sr.toFixed(1) + '" fill="#F5F3F2" opacity="' + (0.3 + r() * 0.5).toFixed(2) + '"/>';
    }
    var flakes = [[76, 120], [330, 86], [188, 62], [262, 56], [140, 220], [354, 178]].map(function (p) {
      return '<g transform="translate(' + p[0] + ' ' + p[1] + ')" stroke="#F5F3F2" stroke-width="1.1" stroke-linecap="round" opacity=".7"><path d="M-4 0 H4 M0 -4 V4 M-2.8 -2.8 L2.8 2.8 M-2.8 2.8 L2.8 -2.8"/></g>';
    }).join('');
    var tower = pagoda({ cx: 88, base: 302, top: 136, tiers: 8, wBase: 34, wTop: 16, fill: '#081C2C', gold: '#DDB25C', snow: true, winColor: '#F4C25E', winOpacity: 0.78 });
    // 古城屋顶与白墙
    var houses = '';
    [[8, 36, 56], [40, 44, 44], [84, 52, 50], [136, 40, 40]].forEach(function (h, i) {
      var x = h[0], w = h[1], top = 302 - h[2];
      houses += '<rect x="' + x + '" y="' + (top + 8) + '" width="' + w + '" height="' + (h[2] - 8) + '" fill="' + (i % 2 ? '#D7E0E2' : '#C6D3D7') + '"/>' +
        '<path d="M' + (x - 6) + ' ' + (top + 12) + ' Q ' + (x + w / 2) + ' ' + (top - 2) + ' ' + (x + w + 6) + ' ' + (top + 12) + ' L ' + (x + w + 1) + ' ' + (top + 16) + ' L ' + (x - 1) + ' ' + (top + 16) + 'Z" fill="#0A1C2A"/>' +
        '<path d="M' + (x - 5) + ' ' + (top + 11) + ' Q ' + (x + w / 2) + ' ' + (top - 2) + ' ' + (x + w + 5) + ' ' + (top + 11) + '" fill="none" stroke="#F5F3F2" stroke-width="2.2" stroke-linecap="round"/>' +
        '<rect x="' + (x + w * 0.36) + '" y="' + (top + 24) + '" width="8" height="10" fill="#F4C25E" opacity=".8"/><rect x="' + (x + w * 0.64) + '" y="' + (top + 24) + '" width="8" height="10" fill="#F4C25E" opacity=".62"/>';
    });
    // 现代楼群
    var windows = '';
    for (var wy = 226; wy < 296; wy += 12) for (var wx = 232; wx < 256; wx += 8) windows += '<rect x="' + wx + '" y="' + wy + '" width="3.6" height="5" fill="#F4C25E" opacity="' + (0.35 + r() * 0.5).toFixed(2) + '"/>';
    for (var wy2 = 200; wy2 < 296; wy2 += 12) for (var wx2 = 342; wx2 < 370; wx2 += 8) windows += '<rect x="' + wx2 + '" y="' + wy2 + '" width="3.6" height="5" fill="#B9D7E6" opacity="' + (0.25 + r() * 0.45).toFixed(2) + '"/>';
    var gateDots = '';
    for (var gy = 200; gy < 296; gy += 14) {
      gateDots += '<rect x="264" y="' + gy + '" width="4" height="6" fill="#F4C25E" opacity=".7"/><rect x="332" y="' + gy + '" width="4" height="6" fill="#F4C25E" opacity=".6"/>';
    }
    var plum = [[24, 30, 12], [44, 44, -10], [62, 32, 20], [82, 52, -4], [102, 40, 16], [120, 62, 26], [14, 52, 36]].map(function (p, i) {
      var colors = ['#B94A3F', '#D07A63', '#A83E36', '#D6937C'];
      var c = colors[i % colors.length];
      return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' +
        '<circle cx="0" cy="-4.4" r="3.4" fill="' + c + '"/><circle cx="4.2" cy="-1.4" r="3.4" fill="' + c + '"/><circle cx="2.6" cy="3.6" r="3.4" fill="' + c + '"/><circle cx="-2.6" cy="3.6" r="3.4" fill="' + c + '"/><circle cx="-4.2" cy="-1.4" r="3.4" fill="' + c + '"/><circle r="1.7" fill="#F4C25E"/></g>';
    }).join('');
    var roofSnow = '';
    return '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" class="scene-svg scene-city">' +
      '<defs>' +
      '<linearGradient id="ct-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05131F"/><stop offset=".55" stop-color="#0F2F47"/><stop offset="1" stop-color="#3C6B88"/></linearGradient>' +
      '<linearGradient id="ct-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0C2C43"/><stop offset="1" stop-color="#04121D"/></linearGradient>' +
      '<radialGradient id="ct-moon" cx=".4" cy=".36" r=".8"><stop offset="0" stop-color="#FFFAEE"/><stop offset=".7" stop-color="#EDE4D2"/><stop offset="1" stop-color="#C9D5DD"/></radialGradient>' +
      '</defs>' +
      '<rect width="400" height="400" fill="url(#ct-water)"/>' +
      '<rect width="400" height="304" fill="url(#ct-sky)"/>' +
      // 月与雪
      '<g class="moon-glow"><circle cx="200" cy="128" r="88" fill="none" stroke="#DDB25C" stroke-opacity=".2"/><circle cx="200" cy="128" r="68" fill="none" stroke="#F5F3F2" stroke-opacity=".22"/><circle cx="200" cy="128" r="52" fill="url(#ct-moon)" opacity=".95"/></g>' +
      '<g>' + snow + '</g><g>' + flakes + '</g>' +
      // 远山与城廓
      '<path d="M0 296 L40 282 L96 288 L150 276 L210 286 L268 278 L330 286 L400 274 L400 320 L0 320Z" fill="#0A2235" opacity=".8"/>' +
      // 古城片区
      roofSnow + houses + tower +
      // 现代天际线
      '<rect x="228" y="214" width="30" height="90" fill="#0B2336"/><rect x="228" y="210" width="30" height="5" fill="#E8EEF0"/>' +
      '<g>' + windows + '</g>' +
      // 东方之门式拱门
      '<path d="M260 304 L260 184 Q 260 144 300 144 Q 340 144 340 184 L340 304 L322 304 L322 206 Q 322 184 300 184 Q 278 184 278 206 L278 304 Z" fill="#0D2940" stroke="#8AB7D6" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="M260 184 Q 260 144 300 144 Q 340 144 340 184" fill="none" stroke="#F5F3F2" stroke-width="2.4" opacity=".9"/>' +
      '<path d="M278 206 Q 278 184 300 184 Q 322 184 322 206" fill="none" stroke="#E6A01E" stroke-width="1.3" opacity=".8"/>' +
      '<g stroke="#3F6F8C" stroke-width=".9" opacity=".65"><path d="M260 196 H278 M260 228 H278 M260 260 H278 M260 288 H278 M322 196 H340 M322 228 H340 M322 260 H340 M322 288 H340"/><path d="M300 156 V176 M272 166 H328"/></g>' +
      gateDots +
      // 高楼
      '<rect x="338" y="184" width="32" height="120" fill="#0C263C"/><rect x="338" y="180" width="32" height="6" fill="#E8EEF0"/>' +
      '<rect x="338" y="238" width="32" height="2" fill="#E6A01E" opacity=".6"/>' +
      '<rect x="370" y="230" width="22" height="74" fill="#0A2033"/><rect x="370" y="226" width="22" height="5" fill="#DDE8EC"/>' +
      '<g stroke="#7FB4D6" stroke-width=".8" opacity=".5"><path d="M346 260 V288 M354 260 V288 M362 260 V288 M378 252 V290 M386 252 V290"/></g>' +
      // 金线：丝线 / 琴弦
      '<g fill="none" stroke="#E6A01E" stroke-linecap="round" class="threads">' +
      '<path d="M-10 262 C 70 228 138 256 202 228 C 264 202 324 222 410 244" stroke-width="1.5" opacity=".8"/>' +
      '<path d="M-10 276 C 76 244 146 272 212 246 C 276 222 330 238 410 262" stroke-width="1.1" opacity=".55"/>' +
      '</g>' +
      // 水岸
      '<rect x="0" y="300" width="400" height="10" fill="#061522"/>' +
      '<path d="M0 301 H400" stroke="#DDB25C" stroke-width="1.2" opacity=".55"/>' +
      '<rect x="0" y="308" width="400" height="92" fill="url(#ct-water)"/>' +
      // 倒影
      '<g opacity=".45">' +
      '<rect x="342" y="318" width="24" height="60" fill="#7FB4D6" opacity=".3"/>' +
      '<path d="M268 318 V394 M332 318 V394" stroke="#F4C25E" stroke-width="2.2" stroke-dasharray="5 6" opacity=".55"/>' +
      '<path d="M280 326 L280 384 M320 326 L320 384 M280 336 Q 280 362 300 370 Q 320 362 320 336" fill="none" stroke="#8AB7D6" stroke-width="2" opacity=".55"/>' +
      '<path d="M84 318 V392" stroke="#F4C25E" stroke-width="2.4" stroke-dasharray="4 6" opacity=".5"/>' +
      '<path d="M52 326 H120 M64 342 H116 M74 358 H108" stroke="#F5F3F2" stroke-width="1.4" opacity=".22"/>' +
      '</g>' +
      '<g fill="none" stroke="#F5F3F2" stroke-width="1.1" opacity=".32" stroke-linecap="round">' +
      '<path d="M26 366 q 20 -5 40 0 t 40 0"/><path d="M140 380 q 18 -4 36 0 t 36 0"/><path d="M238 386 q 20 -5 40 0 t 40 0"/><path d="M328 356 q 14 -4 28 0 t 28 0"/></g>' +
      '<g fill="none" stroke="#E6A01E" stroke-linecap="round" opacity=".4"><path d="M238 334 q 26 -7 52 0 t 62 -2" stroke-width="1.6"/></g>' +
      // 红梅出枝
      '<g fill="none" stroke="#1B1410" stroke-linecap="round"><path d="M-12 18 C 26 44 56 44 86 62 C 104 74 116 88 130 94" stroke-width="5"/><path d="M48 46 C 58 26 74 22 90 16" stroke-width="2.2"/><path d="M94 68 C 112 66 128 56 140 48" stroke-width="1.8"/></g>' +
      '<path d="M6 28 C 34 46 58 46 86 62 C 98 70 108 80 118 88" fill="none" stroke="#F5F3F2" stroke-width="1.6" stroke-linecap="round" opacity=".65"/>' +
      plum +
      '</svg>';
  })();

  // 窗框环饰（由 JS 生成刻度）
  function makeRing() {
    var ticks = '';
    for (var i = 0; i < 48; i++) {
      var a = (i / 48) * Math.PI * 2;
      var r1 = 194, r2 = i % 4 === 0 ? 183 : 188;
      ticks += '<line x1="' + (200 + Math.cos(a) * r1).toFixed(2) + '" y1="' + (200 + Math.sin(a) * r1).toFixed(2) + '" x2="' + (200 + Math.cos(a) * r2).toFixed(2) + '" y2="' + (200 + Math.sin(a) * r2).toFixed(2) + '"/>';
    }
    var diamonds = [[200, 16], [384, 200], [200, 384], [16, 200]].map(function (p) {
      return '<rect x="-4.5" y="-4.5" width="9" height="9" transform="translate(' + p[0] + ' ' + p[1] + ') rotate(45)" fill="#DDB25C"/>';
    }).join('');
    return '<svg class="window-ring" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="200" cy="200" r="194" fill="none" stroke="#DDB25C" stroke-width="1.6"/>' +
      '<circle cx="200" cy="200" r="178" fill="none" stroke="#DDB25C" stroke-width=".7" stroke-dasharray="2 7" opacity=".8"/>' +
      '<g class="ring-ticks" stroke="#DDB25C" stroke-width="1.2" opacity=".85">' + ticks + '</g>' + diamonds +
      '</svg>';
  }

  window.SCENES = [
    {
      id: 'lake', season: '春', seal: '湖', name: '春湖', title: '翠微春水', en: 'SPRING · LAKE',
      sub: '翠微湖 · 王澍图书馆',
      desc: '图书馆被细柱轻轻托起，浮在翠微湖上；柳丝、归燕与一抹春水，把“山水之间的书房”收进窗里。',
      tags: ['王澍图书馆', '翠微湖', '垂柳归燕'], svg: lakeSvg, color: '#2064A9'
    },
    {
      id: 'garden', season: '夏', seal: '园', name: '夏园', title: '花窗听竹', en: 'SUMMER · GARDEN',
      sub: '苏式花窗 · 竹影荷风',
      desc: '以八角景窗为框，白墙、竹影、荷风与太湖石层层退远；一窗一景，是姑苏园林“移步换景”的夏日版本。',
      tags: ['苏式花窗', '竹影荷风', '太湖石'], svg: gardenSvg, color: '#3D7A5C'
    },
    {
      id: 'mountain', season: '秋', seal: '山', name: '秋山', title: '石湖串月', en: 'AUTUMN · MOUNTAIN',
      sub: '上方山 · 石湖行春桥',
      desc: '上方山楞伽塔影落进石湖，行春桥的桥洞串起一轮轮月光；这是姑苏中秋“石湖串月”的风雅。',
      tags: ['上方山楞伽塔', '石湖', '行春桥串月'], svg: mountainSvg, color: '#C98A2B'
    },
    {
      id: 'city', season: '冬', seal: '城', name: '冬城', title: '融城双面', en: 'WINTER · CITY',
      sub: '古城塔影 · 现代天际线',
      desc: '古城塔影与现代天际线在一扇窗里相遇，金线如丝、如弦；一城双面，城校共生，是苏州也是城院。',
      tags: ['古城塔影', '现代天际线', '双面绣金线'], svg: citySvg, color: '#7A8FA6'
    }
  ];

  window.makeRing = makeRing;
})();
