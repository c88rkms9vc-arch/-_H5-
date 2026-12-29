/* =====================================================================
   翠微有信 · 横版贴纸 H5 —— 平面插画素材库
   window.FLAT：四时窗景 / 校园风景贴纸 / 四时徽章 / 文化建设贴纸 / 姑苏纹样
   全部为原创扁平矢量插画（无渐变、无位图）。
   ===================================================================== */
(function () {
  'use strict';
  var C = {
    ink: '#102B36', deep: '#0C2C40', navy: '#0E2A40', teal: '#1C5D6B',
    blue: '#2064A9', lake: '#74BBD3', aqua: '#A7DCE3', sky: '#CDEBEA',
    cream: '#F7F1E3', paper: '#FFFBF1', white: '#FFFDF6',
    sun: '#F0B24A', amber: '#E8A33D', pale: '#F7DDA3',
    brick: '#A63C31', red: '#C5533F', peach: '#F2B39B', pink: '#EFA7A6', rose: '#E88C92',
    green: '#4D957C', leaf: '#7FBB7F', mint: '#A7D8BD', pine: '#1D4A43', dusk: '#123C4E'
  };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function leaf(x, y, rx, ry, rot, fill) {
    return '<ellipse cx="0" cy="0" rx="' + rx + '" ry="' + ry + '" fill="' + (fill || C.leaf) + '" transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"/>';
  }
  function cloud(x, y, s, fill) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')" fill="' + (fill || C.white) + '"><rect x="0" y="10" width="112" height="26" rx="13"/><circle cx="38" cy="14" r="21"/><circle cx="74" cy="6" r="25"/></g>';
  }
  function bird(x, y, s, rot, fill) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + (s || 1) + ')"><path d="M0 0 C12 -15 26 -17 38 -6 C27 -6 18 -1 12 10 C10 3 6 0 0 0Z" fill="' + (fill || C.ink) + '"/></g>';
  }
  function dot(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'; }

  // ---------- 标志性元素（可复用 / 可缩放） ----------
  function libArt() {
    return '<g>' +
      '<rect x="0" y="86" width="224" height="12" rx="3" fill="#E9EFEA"/>' +
      '<rect x="8" y="34" width="172" height="54" fill="#FFFDF6"/>' +
      '<rect x="20" y="44" width="94" height="32" fill="#2E7FA9"/>' +
      '<g fill="#FFFDF6"><rect x="38" y="44" width="5" height="32"/><rect x="56" y="44" width="5" height="32"/><rect x="74" y="44" width="5" height="32"/><rect x="92" y="44" width="5" height="32"/><rect x="21" y="59" width="92" height="4"/></g>' +
      '<rect x="122" y="44" width="20" height="32" fill="#2E7FA9"/>' +
      '<rect x="148" y="16" width="62" height="72" fill="#FFFDF6"/>' +
      '<rect x="160" y="28" width="30" height="22" fill="#2E7FA9"/>' +
      '<rect x="160" y="58" width="38" height="6" fill="#DCE8E3"/>' +
      '<rect x="134" y="24" width="32" height="16" fill="#F3F6F2"/>' +
      '<g fill="#D2E1DC"><rect x="22" y="100" width="8" height="40"/><rect x="58" y="100" width="8" height="40"/><rect x="94" y="100" width="8" height="40"/><rect x="130" y="100" width="8" height="40"/><rect x="166" y="100" width="8" height="40"/><rect x="196" y="100" width="8" height="40"/></g>' +
      '<rect x="0" y="100" width="224" height="5" fill="#C9DBD8"/>' +
      '</g>';
  }
  function pagodaArt(o) {
    o = o || {};
    var body = o.body || '#092333', win = o.win || '#E8B14A', tiers = o.tiers || 7, snow = !!o.snow;
    var s = '';
    for (var i = 0; i < tiers; i++) {
      var w = 112 - i * 10, y = -i * 27;
      s += '<path d="M' + (-w / 2 - 9) + ' ' + (y - 20) + ' L' + (w / 2 + 9) + ' ' + (y - 20) + ' L' + (w / 2 - 2) + ' ' + (y - 31) + ' L' + (-w / 2 + 2) + ' ' + (y - 31) + ' Z" fill="' + body + '"/>';
      s += '<rect x="' + (-w / 2 + 4) + '" y="' + (y - 22) + '" width="' + (w - 8) + '" height="22" fill="' + body + '"/>';
      if (i > 0) s += '<rect x="-4" y="' + (y - 16) + '" width="8" height="10" fill="' + win + '"/>';
      if (snow) s += '<path d="M' + (-w / 2 - 7) + ' ' + (y - 21) + ' L' + (w / 2 + 7) + ' ' + (y - 21) + '" stroke="#FFFDF6" stroke-width="4" stroke-linecap="round"/>';
    }
    var top = -(tiers - 1) * 27 - 31;
    s += '<path d="M0 ' + top + ' V' + (top - 26) + '" stroke="' + win + '" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="' + (top - 10) + '" r="3.5" fill="' + win + '"/><circle cx="0" cy="' + (top - 19) + '" r="2.5" fill="' + win + '"/>';
    return s;
  }
  function bridgeArt() {
    var s = '<path d="M-210 34 Q 0 -28 210 34 L210 62 Q 0 2 -210 62 Z" fill="#1E4D60"/>';
    s += '<path d="M-210 34 Q 0 -28 210 34" stroke="#F2D28C" stroke-width="5" fill="none"/>';
    s += '<g fill="#E8B14A">';
    for (var x = -168; x <= 168; x += 42) {
      var t = (x + 210) / 420, yy = (1 - t) * (1 - t) * 62 + 2 * (1 - t) * t * 2 + t * t * 62;
      s += '<path d="M' + (x - 12) + ' ' + yy + ' A 12 12 0 0 0 ' + (x + 12) + ' ' + yy + ' Z"/>';
      s += '<rect x="' + (x - 6) + '" y="' + (yy + 8) + '" width="12" height="4" rx="2"/>';
    }
    s += '</g>';
    return s;
  }
  function gateArt(opt) {
    opt = opt || {};
    var snow = opt.snow;
    return '<g>' +
      '<path fill-rule="evenodd" d="M-110 0 V-150 Q -110 -246 0 -246 Q 110 -246 110 -150 V0 H66 V-152 Q 66 -202 0 -202 Q -66 -202 -66 -152 V0 Z" fill="#184661"/>' +
      '<g fill="#E8B14A"><rect x="-96" y="-78" width="12" height="16" rx="2"/><rect x="-96" y="-120" width="12" height="16" rx="2"/><rect x="84" y="-78" width="12" height="16" rx="2"/><rect x="84" y="-120" width="12" height="16" rx="2"/><rect x="-6" y="-178" width="12" height="16" rx="2"/><rect x="-6" y="-226" width="12" height="12" rx="2"/></g>' +
      (snow ? '<path d="M-98 -222 Q -78 -250 0 -250 Q78 -250 98 -222" stroke="#FFFDF6" stroke-width="6" fill="none" stroke-linecap="round"/>' : '') +
      '</g>';
  }
  function octPoints(cx, cy, R) {
    var pts = [];
    for (var k = 0; k < 8; k++) { var a = Math.PI / 8 + k * Math.PI / 4; pts.push((cx + Math.cos(a) * R).toFixed(1) + ',' + (cy + Math.sin(a) * R).toFixed(1)); }
    return pts.join(' ');
  }
  function plumArt(scale, snow) {
    return '<g>' +
      '<path d="M6 168 C44 140 78 118 130 70 C144 56 156 44 172 34" stroke="#4A2A22" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M62 124 C80 96 96 78 118 64" stroke="#4A2A22" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M108 90 C126 98 148 108 168 126" stroke="#4A2A22" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      blossoms([[50, 122], [80, 92], [104, 68], [130, 56], [152, 52], [120, 108], [150, 104], [76, 144]], C.red, C.brick) +
      (snow ? '<g fill="#FFFDF6"><circle cx="40" cy="40" r="3"/><circle cx="152" cy="24" r="3"/><circle cx="168" cy="76" r="2.6"/><circle cx="120" cy="142" r="2.6"/><circle cx="62" cy="64" r="2.2"/></g>' : '') +
      '</g>';
  }
  var blossoms = function (points, c1, c2) {
    var s = '';
    for (var i = 0; i < points.length; i++) {
      var p = points[i], col = i % 2 ? c1 : (c2 || c1);
      s += '<g transform="translate(' + p[0] + ' ' + p[1] + ')" fill="' + col + '"><circle cy="-5" r="4"/><circle cx="5" r="4"/><circle cx="3" cy="4.6" r="4"/><circle cx="-3" cy="4.6" r="4"/><circle cx="-5" r="4"/><circle r="2.2" fill="#F4D27B"/></g>';
    }
    return s;
  };
  function willowArt() {
    var s = '<path d="M14 190 C44 130 54 92 96 36" stroke="#4D957C" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M52 118 C72 88 90 70 122 54" stroke="#4D957C" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M36 150 C30 122 34 100 46 78" stroke="#4D957C" stroke-width="4" fill="none" stroke-linecap="round"/>';
    var arr = [[30, 128, 16, 6, 110], [44, 100, 16, 6, 100], [58, 76, 15, 6, 85], [78, 112, 15, 6, 45], [98, 86, 15, 6, 35], [120, 66, 15, 6, 25], [124, 90, 14, 6, 30], [64, 146, 15, 6, 110], [26, 164, 15, 6, 120], [140, 112, 14, 6, 10]];
    for (var i = 0; i < arr.length; i++) s += leaf(arr[i][0], arr[i][1], arr[i][2], arr[i][3], arr[i][4], i % 2 ? '#4D957C' : '#7FBB7F');
    s += '<g fill="#102B36"><path d="M118 96 C130 84 144 82 158 90 C146 92 138 98 132 108 C129 101 125 98 118 96Z"/><path d="M140 130 C150 120 162 120 174 126 C163 128 156 134 152 142 C149 136 145 133 140 130Z"/></g>';
    return s;
  }
  function lotusArt() {
    var s = '<ellipse cx="66" cy="126" rx="54" ry="22" fill="#4D957C" transform="rotate(-8 66 126)"/><ellipse cx="140" cy="142" rx="36" ry="14" fill="#2F7B66" transform="rotate(8 140 142)"/>' +
      '<g transform="translate(102 104)">' +
      '<path d="M0 0 C-10 -16 -8 -34 0 -44 C8 -34 10 -16 0 0Z" fill="#F6C3C1"/>' +
      '<path d="M0 0 C-10 -16 -8 -34 0 -44 C8 -34 10 -16 0 0Z" fill="#E88C92" transform="rotate(46)"/>' +
      '<path d="M0 0 C-10 -16 -8 -34 0 -44 C8 -34 10 -16 0 0Z" fill="#F6C3C1" transform="rotate(-46)"/>' +
      '<path d="M0 0 C-10 -16 -8 -34 0 -44 C8 -34 10 -16 0 0Z" fill="#E88C92" transform="rotate(92)"/>' +
      '<path d="M0 0 C-10 -16 -8 -34 0 -44 C8 -34 10 -16 0 0Z" fill="#E88C92" transform="rotate(-92)"/>' +
      '<path d="M0 0 C-9 -14 -7 -28 0 -36 C7 -28 9 -14 0 0Z" fill="#FBE1DA" transform="rotate(23)"/>' +
      '<path d="M0 0 C-9 -14 -7 -28 0 -36 C7 -28 9 -14 0 0Z" fill="#FBE1DA" transform="rotate(-23)"/>' +
      '<circle r="8" fill="#E8B14A"/></g>' +
      '<path d="M100 108 Q98 126 88 136" stroke="#2F6B58" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M160 112 V136" stroke="#2F6B58" stroke-width="3"/><path d="M160 116 C150 106 152 92 160 84 C168 92 170 106 160 116Z" fill="#E88C92"/>' +
      '<g fill="none" stroke="#A7DCE3" stroke-width="2.5" stroke-linecap="round"><path d="M30 160 q12 -5 24 0 t24 0"/><path d="M110 170 q10 -4 20 0 t20 0"/></g>';
    return s;
  }
  function lanternArt() {
    return '<path d="M18 34 Q60 16 102 34 L102 48 Q60 32 18 48Z" fill="#1D3F45"/>' +
      '<path d="M20 46 Q60 32 100 46" stroke="#E8A33D" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<g fill="#2C5960"><circle cx="30" cy="42" r="5"/><circle cx="48" cy="39" r="5"/><circle cx="66" cy="38" r="5"/><circle cx="84" cy="40" r="5"/></g>' +
      '<path d="M64 34 V76" stroke="#E8A33D" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="48" y="74" width="32" height="12" rx="4" fill="#E8B14A"/>' +
      '<ellipse cx="64" cy="118" rx="30" ry="34" fill="#C5533F"/><ellipse cx="56" cy="110" rx="12" ry="22" fill="#D97356"/>' +
      '<g fill="none" stroke="#F2CE7E" stroke-width="2.5"><path d="M64 88 V152"/><path d="M40 104 Q64 114 88 104"/><path d="M38 130 Q64 142 90 130"/></g>' +
      '<rect x="48" y="148" width="32" height="9" rx="4" fill="#E8B14A"/>' +
      '<path d="M64 157 V180 M55 158 V174 M73 158 V174" stroke="#E8B14A" stroke-width="3.5" stroke-linecap="round"/>';
  }
  function osmanthusArt() {
    var s = '<path d="M12 158 C46 138 82 112 128 76 C146 62 164 48 186 38" stroke="#4A3A28" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M58 128 C74 150 92 160 116 164" stroke="#4A3A28" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M110 88 C128 74 148 68 170 68" stroke="#4A3A28" stroke-width="4" fill="none" stroke-linecap="round"/>';
    var arr = [[34, 140, 24, 9, -35], [72, 112, 24, 9, 25], [110, 80, 24, 9, -30], [146, 56, 24, 9, 15], [94, 148, 22, 8, 20], [126, 70, 20, 8, 35], [152, 74, 20, 8, 15], [54, 148, 20, 8, -10]];
    for (var i = 0; i < arr.length; i++) s += leaf(arr[i][0], arr[i][1], arr[i][2], arr[i][3], arr[i][4], i % 2 ? '#2F7B66' : '#4D957C');
    var pts = [[48, 122], [70, 132], [88, 104], [110, 108], [102, 76], [130, 80], [140, 94], [160, 88], [162, 112], [124, 118], [78, 150], [168, 56], [50, 84]];
    for (var j = 0; j < pts.length; j++) {
      var x = pts[j][0], y = pts[j][1];
      s += '<g fill="' + (j % 2 ? '#F0B24A' : '#F7D27B') + '"><circle cx="' + (x - 5) + '" cy="' + (y - 3) + '" r="4"/><circle cx="' + (x + 4) + '" cy="' + (y - 4) + '" r="4"/><circle cx="' + x + '" cy="' + (y + 5) + '" r="4"/><circle cx="' + (x - 3) + '" cy="' + (y + 2) + '" r="3"/></g>';
    }
    return s;
  }

  // ---------- 文化建设图标（200 box 内） ----------
  function heritageArt() {
    var s = '<circle cx="100" cy="100" r="64" fill="none" stroke="#F7D27B" stroke-width="3" stroke-dasharray="3 9"/>';
    for (var k = 0; k < 8; k++) s += '<path d="M100 100 C86 74 88 46 100 26 C112 46 114 74 100 100Z" fill="#FFF3DD" transform="rotate(' + (k * 45) + ' 100 100)"/>';
    for (var j = 0; j < 8; j++) s += '<path d="M100 100 C91 82 92 64 100 50 C108 64 109 82 100 100Z" fill="#E8B14A" transform="rotate(' + (j * 45 + 22.5) + ' 100 100)"/>';
    s += '<circle cx="100" cy="100" r="18" fill="#8E2A24"/><circle cx="100" cy="100" r="9" fill="#F7D27B"/>';
    return s;
  }
  function fanArt() {
    var cx = 100, cy = 158, r = 112, a0 = 198, a1 = 342, n = 8, step = (a1 - a0) / n;
    function pt(deg, rr) { var a = deg * Math.PI / 180; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; }
    var p0 = pt(a0, r), p1 = pt(a1, r);
    var s = '<path d="M' + cx + ' ' + cy + ' L' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' Z" fill="#FFF7E6"/>';
    var cols = ['#F2B39B', '#FFF7E6', '#E8B14A', '#FFF7E6', '#EFA7A6', '#FFF7E6', '#7FBB7F', '#FFF7E6'];
    for (var i = 0; i < n; i++) {
      var qa = pt(a0 + i * step, r), qb = pt(a0 + (i + 1) * step, r);
      s += '<path d="M' + cx + ' ' + cy + ' L' + qa[0].toFixed(1) + ' ' + qa[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' + qb[0].toFixed(1) + ' ' + qb[1].toFixed(1) + ' Z" fill="' + cols[i] + '"/>';
    }
    for (var k = 0; k <= n; k++) {
      var e = pt(a0 + k * step, r);
      s += '<path d="M' + cx + ' ' + cy + ' L' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + '" stroke="#102B36" stroke-width="2.2" opacity=".55"/>';
    }
    s += '<path d="M' + cx + ' ' + cy + ' L' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' Z" fill="none" stroke="#102B36" stroke-width="4"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="#F7D27B" stroke="#102B36" stroke-width="3"/>';
    s += '<rect x="' + (cx - 5) + '" y="' + (cy - 4) + '" width="10" height="38" rx="4" fill="#C5533F" stroke="#102B36" stroke-width="3"/>';
    return s;
  }
  function pipaArt() {
    return '<rect x="93" y="34" width="14" height="92" rx="4" fill="#6E3B28"/>' +
      '<rect x="84" y="26" width="32" height="22" rx="6" fill="#8A4A30" stroke="#102B36" stroke-width="3"/>' +
      '<g fill="#F7D27B" stroke="#102B36" stroke-width="2"><circle cx="84" cy="30" r="4"/><circle cx="84" cy="46" r="4"/><circle cx="116" cy="30" r="4"/><circle cx="116" cy="46" r="4"/></g>' +
      '<ellipse cx="100" cy="134" rx="36" ry="42" fill="#FFF1D8" stroke="#102B36" stroke-width="4"/>' +
      '<ellipse cx="100" cy="134" rx="22" ry="27" fill="#E8B14A" opacity=".55"/>' +
      '<g stroke="#102B36" stroke-width="2.4"><path d="M94 46 V150"/><path d="M100 46 V154"/><path d="M106 46 V150"/></g>' +
      '<rect x="86" y="140" width="28" height="6" rx="2" fill="#6E3B28"/><circle cx="100" cy="122" r="7" fill="#102B36"/><circle cx="100" cy="122" r="3" fill="#FFF1D8"/>' +
      '<path d="M100 176 V188" stroke="#102B36" stroke-width="3" stroke-linecap="round"/>';
  }
  function sanxianArt() {
    return '<rect x="95" y="34" width="10" height="94" rx="3" fill="#5C3222"/>' +
      '<rect x="88" y="26" width="24" height="18" rx="4" fill="#7A4229" stroke="#102B36" stroke-width="3"/>' +
      '<circle cx="88" cy="31" r="4" fill="#F7D27B"/><circle cx="112" cy="31" r="4" fill="#F7D27B"/><circle cx="88" cy="44" r="4" fill="#F7D27B"/><circle cx="112" cy="44" r="4" fill="#F7D27B"/>' +
      '<rect x="74" y="116" width="52" height="58" rx="9" fill="#F7D27B" stroke="#102B36" stroke-width="4"/>' +
      '<rect x="74" y="116" width="52" height="14" rx="7" fill="#8A4A30"/><rect x="74" y="160" width="52" height="14" rx="7" fill="#8A4A30"/>' +
      '<g stroke="#102B36" stroke-width="2.2"><path d="M92 44 V150"/><path d="M100 44 V154"/><path d="M108 44 V150"/></g>' +
      '<rect x="86" y="126" width="28" height="6" rx="2" fill="#5C3222"/><g fill="#FFFDF6"><circle cx="100" cy="140" r="4"/></g>';
  }
  function bookArt() {
    return '<path d="M22 78 Q 60 46 100 72 Q 140 46 178 78 L178 90 Q 140 62 100 88 Q 60 62 22 90 Z" fill="#1D3F45"/>' +
      '<circle cx="46" cy="54" r="10" fill="#E8A33D"/><circle cx="152" cy="46" r="6" fill="#E8A33D"/>' +
      '<path d="M28 112 Q 62 96 96 110 L96 166 Q 62 152 28 168 Z" fill="#FFFDF6" stroke="#102B36" stroke-width="4"/>' +
      '<path d="M172 112 Q 138 96 104 110 L104 166 Q 138 152 172 168 Z" fill="#FFFDF6" stroke="#102B36" stroke-width="4"/>' +
      '<g stroke="#B8C8C2" stroke-width="3" stroke-linecap="round"><path d="M40 122 Q62 114 82 120"/><path d="M40 136 Q62 128 82 134"/><path d="M40 150 Q62 142 82 148"/><path d="M160 122 Q138 114 118 120"/><path d="M160 136 Q138 128 118 134"/><path d="M160 150 Q138 142 118 148"/></g>' +
      '<rect x="91" y="104" width="18" height="24" rx="4" fill="#C5533F"/>';
  }
  function mapArt() {
    return '<path d="M42 62 L76 48 L120 64 L158 50 L158 142 L120 154 L76 140 L42 154 Z" fill="#FFF7E6" stroke="#102B36" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M76 48 V140 M120 64 V154" stroke="#D8CDB8" stroke-width="3"/>' +
      '<path d="M54 118 C74 96 88 120 106 96 C118 82 130 92 146 76" fill="none" stroke="#2064A9" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>' +
      '<path d="M104 64 C88 64 78 76 78 90 C78 110 104 130 104 130 C104 130 130 110 130 90 C130 76 120 64 104 64Z" fill="#C5533F" stroke="#102B36" stroke-width="3.5"/>' +
      '<circle cx="104" cy="88" r="8" fill="#FFF7E6"/>' +
      '<path d="M132 126 q10 -10 20 0" fill="none" stroke="#4D957C" stroke-width="5" stroke-linecap="round"/>';
  }
  function muyanArt() {
    return '<rect x="40" y="50" width="100" height="112" rx="8" fill="#8A5A3C" stroke="#102B36" stroke-width="4"/>' +
      '<rect x="66" y="28" width="48" height="28" rx="6" fill="#6E432B" stroke="#102B36" stroke-width="4"/>' +
      '<rect x="54" y="64" width="72" height="84" rx="4" fill="#F7E5C2"/>' +
      '<path d="M90 132 C68 124 58 102 66 82 C84 90 92 106 90 122 C100 100 116 92 136 92 C128 112 114 126 100 132Z" fill="#C5533F"/>' +
      '<circle cx="90" cy="120" r="14" fill="#C5533F"/><circle cx="84" cy="116" r="14" fill="#C5533F"/><circle cx="96" cy="116" r="14" fill="#C5533F"/>' +
      '<circle cx="90" cy="112" r="8" fill="#FFF7E6"/><circle cx="90" cy="112" r="4" fill="#E8B14A"/>' +
      '<path d="M110 142 C116 126 132 118 150 120" fill="none" stroke="#2064A9" stroke-width="4" stroke-linecap="round"/>' +
      leaf(148, 136, 12, 5, 25, '#4D957C') + leaf(154, 146, 12, 5, 70, '#7FBB7F');
  }
  function silkArt() {
    return '<path d="M18 74 C58 44 92 94 132 62 C152 46 170 46 188 58" fill="none" stroke="#FFF3DD" stroke-width="18" stroke-linecap="round"/>' +
      '<path d="M16 116 C58 86 96 136 136 104 C154 90 174 88 190 98" fill="none" stroke="#F2B39B" stroke-width="14" stroke-linecap="round"/>' +
      '<path d="M20 154 C60 128 96 172 136 142 C156 128 174 128 190 138" fill="none" stroke="#7FBB7F" stroke-width="12" stroke-linecap="round"/>' +
      '<g fill="#F2D28C"><circle cx="62" cy="78" r="5"/><circle cx="118" cy="88" r="4"/><circle cx="150" cy="122" r="5"/><circle cx="78" cy="132" r="4"/></g>';
  }
  function window8Inner() {
    return '<path d="M0 0 H200 V40 Q100 28 0 40Z" fill="#1D3F45"/>' +
      '<path d="M4 38 Q100 26 196 38" stroke="#E8B14A" stroke-width="4" fill="none"/>' +
      '<g fill="#3A6260"><circle cx="26" cy="30" r="6"/><circle cx="58" cy="26" r="6"/><circle cx="90" cy="23" r="6"/><circle cx="122" cy="24" r="6"/><circle cx="154" cy="27" r="6"/><circle cx="184" cy="31" r="6"/></g>' +
      '<polygon points="' + octPoints(100, 108, 62) + '" fill="#1D3F45"/>' +
      '<polygon points="' + octPoints(100, 108, 51) + '" fill="#2F6B5E"/>' +
      '<circle cx="122" cy="88" r="12" fill="#E8A33D"/>' +
      '<g stroke="#7FBB7F" stroke-width="5" stroke-linecap="round" fill="none"><path d="M86 148 C82 122 88 100 86 74"/><path d="M104 152 C108 124 102 102 106 76"/></g>' +
      '<g fill="#A7D8BD"><path d="M86 98 C74 94 66 100 62 108 C74 108 82 106 86 98Z"/><path d="M106 106 C118 102 128 108 132 116 C120 116 112 114 106 106Z"/><path d="M88 128 C98 124 108 130 112 138 C100 138 92 136 88 128Z"/></g>' +
      '<g fill="#1D3F45"><rect x="30" y="158" width="140" height="12"/><rect x="20" y="168" width="160" height="32"/></g>' +
      '<g fill="#F7F1E3"><rect x="38" y="176" width="26" height="8"/><rect x="74" y="176" width="26" height="8"/><rect x="110" y="176" width="26" height="8"/><rect x="146" y="176" width="26" height="8"/></g>';
  }
  function sealInner() {
    return '<circle cx="100" cy="100" r="64" fill="#8E2A24"/>' +
      '<circle cx="100" cy="100" r="52" fill="none" stroke="#F7D27B" stroke-width="3" stroke-dasharray="4 8"/>' +
      '<rect x="66" y="78" width="68" height="48" rx="6" fill="#FFF3DD"/>' +
      '<path d="M68 84 L100 108 L132 84" fill="none" stroke="#A63C31" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle cx="100" cy="112" r="13" fill="#C5533F"/><path d="M100 104 L103 111 L110 111 L104 116 L107 123 L100 118 L93 123 L96 116 L90 111 L97 111Z" fill="#FFF3DD"/>';
  }

  function frame(id, bg, inner, label) {
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="sticker-svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' +
      '<defs><clipPath id="fclip-' + id + '"><circle cx="100" cy="100" r="78"/></clipPath></defs>' +
      '<circle cx="106" cy="108" r="92" fill="#102B36" opacity=".16"/>' +
      '<circle cx="100" cy="100" r="92" fill="#FFFDF6" stroke="#102B36" stroke-width="4"/>' +
      '<circle cx="100" cy="100" r="78" fill="' + bg + '"/>' +
      '<g clip-path="url(#fclip-' + id + ')">' + inner + '</g>' +
      '<circle cx="100" cy="100" r="78" fill="none" stroke="#102B36" stroke-width="3.5"/>' +
      '</svg>';
  }

  // ---------- 贴纸图标库 ----------
  var ICONS = {};
  ICONS.lib = frame('lib', '#1D5B76',
    '<circle cx="150" cy="50" r="18" fill="#F0B24A"/>' +
    '<g transform="translate(24 58) scale(0.68)">' + libArt() + '</g>' +
    '<g fill="none" stroke="#A7DCE3" stroke-width="4" stroke-linecap="round"><path d="M38 162 q12 -5 24 0 t24 0 t24 0 t24 0"/><path d="M58 174 q10 -4 20 0 t20 0"/></g>');
  ICONS.lake = frame('lake', '#CDEBEA',
    '<circle cx="152" cy="48" r="17" fill="#F0B24A"/>' +
    '<path d="M0 138 H200 V200 H0Z" fill="#74BBD3"/>' +
    '<g fill="none" stroke="#C6EBEE" stroke-width="3.5" stroke-linecap="round"><path d="M28 156 q10 -4 20 0 t20 0"/><path d="M86 168 q10 -4 20 0 t20 0"/><path d="M126 150 q8 -3 16 0 t16 0"/></g>' +
    '<g transform="translate(0 2) scale(0.95)">' + willowArt() + '</g>');
  ICONS.pagoda = frame('pagoda', '#123C4E',
    '<circle cx="146" cy="50" r="18" fill="#F0B24A"/>' +
    '<path d="M0 142 Q42 114 84 136 Q124 120 152 136 Q178 126 200 142 V200 H0Z" fill="#0B2836"/>' +
    '<path d="M0 160 Q60 140 120 156 Q166 146 200 154 V200 H0Z" fill="#123C4C"/>' +
    '<g transform="translate(74 164) scale(0.54)">' + pagodaArt({ tiers: 7 }) + '</g>' +
    '<g fill="#E8B14A"><circle cx="132" cy="164" r="4"/><circle cx="154" cy="172" r="3"/><circle cx="38" cy="176" r="3"/></g>');
  ICONS.bridge = frame('bridge', '#0D2A3E',
    '<circle cx="138" cy="46" r="26" fill="#F0B24A" opacity=".22"/><circle cx="138" cy="46" r="17" fill="#F0B24A"/>' +
    '<path d="M0 120 Q46 96 92 114 Q134 100 164 112 Q184 106 200 118 V200 H0Z" fill="#0B2836"/>' +
    '<g transform="translate(0 22) scale(0.78)">' + osmanthusArt() + '</g>' +
    '<rect x="0" y="128" width="200" height="72" fill="#0A2536"/>' +
    '<g transform="translate(100 106) scale(0.37)">' + bridgeArt() + '</g>' +
    '<g fill="none" stroke="#E8B14A" stroke-linecap="round" opacity=".8"><path d="M32 166 h24" stroke-width="4"/><path d="M72 178 h34" stroke-width="3.5"/><path d="M124 168 h30" stroke-width="4"/></g>');
  ICONS.gate = frame('gate', '#102C42',
    '<circle cx="62" cy="50" r="15" fill="#F5EFE2"/>' +
    '<g fill="#F5EFE2"><circle cx="128" cy="36" r="2.6"/><circle cx="154" cy="64" r="2.2"/><circle cx="40" cy="86" r="2.4"/><circle cx="172" cy="108" r="2.4"/><circle cx="88" cy="28" r="2"/></g>' +
    '<g transform="translate(48 166) scale(0.29)">' + pagodaArt({ tiers: 6 }) + '</g>' +
    '<g transform="translate(122 165) scale(0.5)">' + gateArt() + '</g>' +
    '<g fill="none" stroke="#E8B14A" stroke-width="3.5" stroke-linecap="round"><path d="M58 104 C82 130 100 134 126 114"/><path d="M54 122 C82 148 102 150 128 134"/></g>' +
    '<path d="M0 178 Q56 164 100 176 Q150 186 200 172 V200 H0Z" fill="#0A2236"/>');
  ICONS.window8 = frame('window8', '#F3EAD7', window8Inner());
  ICONS.spring = frame('spring', '#CDEBEA',
    '<circle cx="144" cy="54" r="17" fill="#F0B24A"/>' +
    '<path d="M0 128 H200 V200 H0Z" fill="#74BBD3"/>' +
    '<g fill="none" stroke="#CDEBEA" stroke-width="4" stroke-linecap="round"><path d="M28 146 q10 -4 20 0 t20 0"/><path d="M104 166 q10 -4 20 0 t20 0"/></g>' +
    '<g transform="translate(40 84) scale(0.44)">' + libArt() + '</g>' +
    '<g fill="#4D957C"><ellipse cx="48" cy="62" rx="16" ry="6" transform="rotate(-28 48 62)"/><ellipse cx="62" cy="80" rx="14" ry="5" transform="rotate(24 62 80)"/></g>' +
    '<path d="M132 110 C140 104 150 104 158 110 C150 112 144 116 140 122 C138 116 136 112 132 110Z" fill="#102B36"/>');
  ICONS.summer = frame('summer', '#F7F0E0',
    '<path d="M18 34 Q100 12 182 34 L182 48 Q100 28 18 48Z" fill="#1D3F45"/>' +
    '<g fill="#3A6260"><circle cx="38" cy="40" r="5"/><circle cx="68" cy="36" r="5"/><circle cx="100" cy="34" r="5"/><circle cx="132" cy="35" r="5"/><circle cx="162" cy="39" r="5"/></g>' +
    '<polygon points="' + octPoints(100, 100, 54) + '" fill="#1D3F45"/>' +
    '<polygon points="' + octPoints(100, 100, 44) + '" fill="#2F6B5E"/>' +
    '<circle cx="118" cy="82" r="11" fill="#E8A33D"/>' +
    '<g stroke="#7FBB7F" stroke-width="4.5" stroke-linecap="round" fill="none"><path d="M86 136 C82 116 88 98 86 78"/><path d="M104 140 C108 118 102 100 106 80"/></g>' +
    '<g fill="#A7D8BD"><path d="M86 98 C74 94 66 100 62 108 C74 108 82 106 86 98Z"/><path d="M106 106 C118 102 128 108 132 116 C120 116 112 114 106 106Z"/></g>' +
    '<ellipse cx="70" cy="154" rx="30" ry="11" fill="#4D957C"/><ellipse cx="134" cy="164" rx="22" ry="8" fill="#2F7B66"/>' +
    '<g transform="translate(98 132)"><path d="M0 0 C-7 -10 -6 -22 0 -30 C6 -22 7 -10 0 0Z" fill="#F6C3C1" transform="rotate(0)"/><path d="M0 0 C-7 -10 -6 -22 0 -30 C6 -22 7 -10 0 0Z" fill="#E88C92" transform="rotate(48)"/><path d="M0 0 C-7 -10 -6 -22 0 -30 C6 -22 7 -10 0 0Z" fill="#F6C3C1" transform="rotate(-48)"/><path d="M0 0 C-6 -9 -5 -19 0 -25 C5 -19 6 -9 0 0Z" fill="#FBE1DA" transform="rotate(24)"/><path d="M0 0 C-6 -9 -5 -19 0 -25 C5 -19 6 -9 0 0Z" fill="#FBE1DA" transform="rotate(-24)"/><circle r="5" fill="#E8B14A"/></g>');
  ICONS.autumn = frame('autumn', '#123C4E',
    '<circle cx="144" cy="50" r="19" fill="#F0B24A"/>' +
    '<path d="M0 128 Q40 102 84 122 Q126 106 158 120 Q182 110 200 126 V200 H0Z" fill="#0B2836"/>' +
    '<path d="M0 148 Q60 126 120 142 Q166 132 200 140 V200 H0Z" fill="#123C4C"/>' +
    '<g transform="translate(64 162) scale(0.4)">' + pagodaArt({ tiers: 7 }) + '</g>' +
    '<g transform="translate(136 148) scale(0.26)">' + bridgeArt() + '</g>' +
    '<g fill="none" stroke="#E8B14A" stroke-width="3.2" stroke-linecap="round" opacity=".85"><path d="M108 176 h26"/><path d="M142 184 h22"/></g>' +
    '<g transform="translate(14 16) scale(0.46)">' + osmanthusArt() + '</g>');
  ICONS.winter = frame('winter', '#0F2B42',
    '<circle cx="102" cy="52" r="18" fill="#F5EFE2"/>' +
    '<g fill="#F5EFE2"><circle cx="142" cy="34" r="2.6"/><circle cx="164" cy="70" r="2.2"/><circle cx="46" cy="72" r="2.4"/><circle cx="86" cy="24" r="2"/><circle cx="158" cy="104" r="2"/></g>' +
    '<g transform="translate(54 166) scale(0.27)">' + pagodaArt({ tiers: 6, snow: true }) + '</g>' +
    '<g transform="translate(124 164) scale(0.4)">' + gateArt({ snow: true }) + '</g>' +
    '<g fill="none" stroke="#E8B14A" stroke-width="2.8" stroke-linecap="round"><path d="M62 110 C82 128 98 130 118 114"/><path d="M58 126 C82 144 100 146 120 132"/></g>' +
    '<path d="M0 172 Q52 158 100 170 Q150 180 200 166 V200 H0Z" fill="#E9EFEA"/>' +
    '<g transform="translate(16 20) scale(0.36)">' + plumArt() + '</g>');
  ICONS.heritage = frame('heritage', C.brick, heritageArt());
  ICONS.kunqu = frame('kunqu', '#E8A33D', fanArt());
  ICONS.pingtan = frame('pingtan', '#2C6C72', pipaArt());
  ICONS.academy = frame('academy', '#E6D5B8', bookArt());
  ICONS.cityclass = frame('cityclass', '#4D957C', mapArt());
  ICONS.muyan = frame('muyan', '#F1DFC0', muyanArt());
  ICONS.silk = frame('silk', '#8E3B38', silkArt());
  ICONS.quyi = frame('quyi', '#37566B', sanxianArt());
  ICONS.seal = frame('seal', '#A63C31', sealInner());

  // ---------- 四时窗景（600 × 600 平面插画） ----------
  function scene(inner) {
    return '<svg class="scene-svg" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + inner + '</svg>';
  }
  var SCENES = {};
  SCENES.lake = scene(
    '<rect width="600" height="600" fill="#CDEBEA"/>' +
    '<circle cx="448" cy="150" r="92" fill="#F8E3AD"/><circle cx="448" cy="150" r="64" fill="#F0B24A"/>' +
    cloud(58, 106, 1) + cloud(246, 56, 0.68) +
    '<path d="M0 330 Q120 230 250 282 Q380 238 600 300 L600 600 L0 600Z" fill="#9FCFC5"/>' +
    '<path d="M0 356 Q130 292 270 328 Q420 286 600 344 L600 600 L0 600Z" fill="#6BA89C"/>' +
    '<rect x="0" y="344" width="600" height="256" fill="#74BBD3"/>' +
    '<g fill="#F3CE86"><ellipse cx="448" cy="372" rx="86" ry="10"/><ellipse cx="448" cy="402" rx="58" ry="7"/><ellipse cx="448" cy="428" rx="34" ry="5"/></g>' +
    '<path d="M0 396 q40 -14 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 v44 h-600Z" fill="#A7DCE3"/>' +
    '<path d="M0 478 q50 -14 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 v122 h-600Z" fill="#5BA7C4"/>' +
    '<g transform="translate(136 232) scale(1.14)">' + libArt() + '</g>' +
    '<g fill="#CDE8EA"><rect x="176" y="398" width="222" height="10" rx="5"/><rect x="206" y="418" width="160" height="8" rx="4"/><rect x="248" y="438" width="94" height="6" rx="3"/></g>' +
    '<path d="M-16 604 C46 470 62 330 132 188" stroke="#4D957C" stroke-width="16" fill="none" stroke-linecap="round"/>' +
    '<path d="M74 386 C120 320 164 266 228 206" stroke="#4D957C" stroke-width="9" fill="none" stroke-linecap="round"/>' +
    leaf(60, 330, 34, 12, 108, '#7FBB7F') + leaf(82, 286, 34, 12, 100, '#4D957C') + leaf(104, 242, 34, 12, 92, '#7FBB7F') +
    leaf(128, 210, 32, 11, 80, '#4D957C') + leaf(170, 282, 32, 11, 46, '#7FBB7F') + leaf(200, 246, 32, 11, 36, '#4D957C') +
    leaf(232, 218, 30, 11, 26, '#7FBB7F') + leaf(52, 414, 34, 12, 112, '#4D957C') + leaf(214, 288, 26, 9, 30, '#4D957C') +
    bird(330, 196, 1.05, -12) + bird(388, 162, 0.8, 6) + bird(496, 226, 0.62, -8) +
    '<g fill="#2F7E91"><circle cx="18" cy="588" r="46"/><circle cx="78" cy="600" r="34"/></g>' +
    '<g fill="#F2D28C"><circle cx="80" cy="520" r="5"/><circle cx="104" cy="544" r="4"/><circle cx="62" cy="556" r="4"/></g>'
  );
  SCENES.garden = scene(
    '<rect width="600" height="600" fill="#D9EFE7"/>' +
    '<rect x="18" y="110" width="564" height="440" fill="#FBF6E8"/>' +
    '<path d="M0 112 L600 112 L572 76 L28 76Z" fill="#1D3F45"/>' +
    '<path d="M10 110 Q300 98 590 110" stroke="#E8B14A" stroke-width="5" fill="none"/>' +
    '<g fill="#3A6260"><circle cx="52" cy="98" r="8"/><circle cx="104" cy="94" r="8"/><circle cx="156" cy="92" r="8"/><circle cx="208" cy="91" r="8"/><circle cx="260" cy="90" r="8"/><circle cx="312" cy="91" r="8"/><circle cx="364" cy="92" r="8"/><circle cx="416" cy="94" r="8"/><circle cx="468" cy="96" r="8"/><circle cx="520" cy="99" r="8"/></g>' +
    '<g fill="#D6E9DC"><path d="M90 190 C130 174 160 200 180 236 C144 218 116 214 90 190Z"/><path d="M56 280 C100 264 128 292 146 326 C110 308 82 306 56 280Z"/><path d="M330 150 C376 136 404 162 420 196 C386 180 358 176 330 150Z"/></g>' +
    '<defs><clipPath id="gardenWin"><polygon points="' + octPoints(290, 286, 138) + '"/></clipPath></defs>' +
    '<polygon points="' + octPoints(290, 286, 160) + '" fill="#1D3F45"/>' +
    '<polygon points="' + octPoints(290, 286, 140) + '" fill="#2F6B5E"/>' +
    '<g clip-path="url(#gardenWin)">' +
    '<rect x="140" y="136" width="300" height="300" fill="#BFE6E8"/>' +
    '<circle cx="360" cy="216" r="28" fill="#E8A33D"/>' +
    '<g fill="none" stroke="#7FBB7F" stroke-width="8" stroke-linecap="round"><path d="M234 430 C226 360 238 300 232 220"/><path d="M272 430 C280 356 266 296 274 214"/><path d="M314 430 C308 358 322 302 314 228"/><path d="M350 430 C356 368 342 312 350 252"/></g>' +
    '<g fill="#4D957C"><path d="M232 292 C206 284 188 300 178 322 C204 320 222 314 232 292Z"/><path d="M274 252 C300 246 320 262 330 284 C304 280 286 274 274 252Z"/><path d="M314 330 C340 322 362 338 372 360 C346 356 326 352 314 330Z"/><path d="M350 280 C374 272 394 286 404 308 C380 304 362 300 350 280Z"/><path d="M236 356 C214 348 196 360 188 380 C210 378 226 374 236 356Z"/></g>' +
    '<g fill="#A7D8BD"><path d="M276 322 C298 314 314 326 322 344 C300 342 286 338 276 322Z"/><path d="M316 252 C338 246 354 258 362 276 C342 272 326 268 316 252Z"/></g>' +
    '</g>' +
    '<polygon points="' + octPoints(290, 286, 140) + '" fill="none" stroke="#FFF7E6" stroke-width="9"/>' +
    '<polygon points="' + octPoints(290, 286, 160) + '" fill="none" stroke="#0B2A33" stroke-width="5"/>' +
    '<rect x="140" y="452" width="300" height="16" fill="#E2D2B4"/>' +
    '<rect x="508" y="112" width="44" height="438" fill="#A63C31"/><rect x="486" y="112" width="88" height="18" fill="#7C2A23"/><rect x="498" y="510" width="64" height="16" fill="#7C2A23"/>' +
    '<path d="M452 112 V160" stroke="#7C2A23" stroke-width="5"/>' +
    '<rect x="440" y="160" width="24" height="10" rx="4" fill="#E8B14A"/>' +
    '<ellipse cx="452" cy="206" rx="36" ry="42" fill="#C5533F"/><ellipse cx="442" cy="196" rx="13" ry="26" fill="#D97356"/>' +
    '<g fill="none" stroke="#F2CE7E" stroke-width="3"><path d="M452 170 V244"/><path d="M422 190 Q452 202 482 190"/><path d="M420 222 Q452 236 484 222"/></g>' +
    '<rect x="436" y="244" width="32" height="10" rx="4" fill="#E8B14A"/><path d="M452 254 V282 M441 256 V276 M463 256 V276" stroke="#E8B14A" stroke-width="4" stroke-linecap="round"/>' +
    '<rect x="0" y="500" width="600" height="100" fill="#3D8B80"/>' +
    '<path d="M0 516 q40 -12 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 v26 h-600Z" fill="#4E9C8E"/>' +
    '<path d="M0 556 q50 -12 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 v44 h-600Z" fill="#2F7B70"/>' +
    '<g fill="#4D957C"><ellipse cx="112" cy="548" rx="64" ry="20" transform="rotate(-8 112 548)"/><ellipse cx="226" cy="576" rx="50" ry="16" transform="rotate(6 226 576)"/><ellipse cx="470" cy="580" rx="56" ry="15" transform="rotate(-4 470 580)"/></g>' +
    '<g transform="translate(164 480)"><path d="M0 0 C-11 -18 -9 -38 0 -50 C9 -38 11 -18 0 0Z" fill="#F6C3C1"/><path d="M0 0 C-11 -18 -9 -38 0 -50 C9 -38 11 -18 0 0Z" fill="#E88C92" transform="rotate(46)"/><path d="M0 0 C-11 -18 -9 -38 0 -50 C9 -38 11 -18 0 0Z" fill="#F6C3C1" transform="rotate(-46)"/><path d="M0 0 C-10 -15 -8 -32 0 -42 C8 -32 10 -15 0 0Z" fill="#FBE1DA" transform="rotate(23)"/><path d="M0 0 C-10 -15 -8 -32 0 -42 C8 -32 10 -15 0 0Z" fill="#FBE1DA" transform="rotate(-23)"/><circle r="9" fill="#E8B14A"/></g>' +
    '<g transform="translate(330 536)"><path d="M0 0 C-8 -12 -6 -26 0 -34 C6 -26 8 -12 0 0Z" fill="#EFA7A6"/><path d="M0 0 C-8 -12 -6 -26 0 -34 C6 -26 8 -12 0 0Z" fill="#E88C92" transform="rotate(40)"/><path d="M0 0 C-8 -12 -6 -26 0 -34 C6 -26 8 -12 0 0Z" fill="#F6C3C1" transform="rotate(-40)"/><circle r="6" fill="#E8B14A"/></g>'
  );
  SCENES.mountain = scene(
    '<rect width="600" height="600" fill="#0F3347"/>' +
    '<rect x="0" y="0" width="600" height="300" fill="#123C4E"/>' +
    '<rect x="0" y="270" width="600" height="160" fill="#1A4A5A"/>' +
    '<rect x="0" y="356" width="600" height="90" fill="#D98F45"/>' +
    '<circle cx="420" cy="150" r="96" fill="#F4D593"/><circle cx="420" cy="150" r="68" fill="#F0B24A"/>' +
    '<g fill="#E9B976"><rect x="60" y="214" width="196" height="11" rx="5"/><rect x="286" y="246" width="150" height="9" rx="4"/><rect x="94" y="262" width="112" height="8" rx="4"/></g>' +
    '<g fill="#D9898B"><rect x="470" y="210" width="98" height="9" rx="4"/><rect x="492" y="234" width="64" height="7" rx="3"/></g>' +
    '<path d="M0 432 L0 250 Q84 196 176 262 Q236 296 300 354 L300 432Z" fill="#0B2A39"/>' +
    '<path d="M300 432 Q366 318 456 344 Q536 356 600 302 L600 432Z" fill="#123C4C"/>' +
    '<g transform="translate(138 320) scale(0.78)">' + pagodaArt({ tiers: 7 }) + '</g>' +
    '<g transform="translate(-8 18) scale(0.94)">' + osmanthusArt() + '</g>' +
    '<rect x="0" y="430" width="600" height="170" fill="#0B2838"/>' +
    '<g transform="translate(336 438) scale(0.72)">' + bridgeArt() + '</g>' +
    '<g fill="none" stroke="#E8B14A" stroke-width="4" stroke-linecap="round" opacity=".72"><path d="M64 500 h42"/><path d="M128 530 h58"/><path d="M70 556 h34"/><path d="M470 512 h40"/></g>' +
    '<g transform="translate(480 548)"><path d="M0 0 Q32 20 72 0 L60 16 Q32 26 10 16Z" fill="#071E2C"/><rect x="30" y="-26" width="5" height="28" fill="#F0B24A"/><path d="M30 -22 L50 -12 L30 -4Z" fill="#FFF3DD"/><circle cx="33" cy="-2" r="5" fill="#F0B24A"/></g>' +
    '<g fill="#F7D27B"><circle cx="82" cy="458" r="3.5"/><circle cx="228" cy="610" r="0"/></g>'
  );
  SCENES.city = scene(
    '<rect width="600" height="600" fill="#0D2940"/>' +
    '<circle cx="300" cy="124" r="74" fill="#E4C77E" opacity=".22"/><circle cx="300" cy="124" r="60" fill="#F5EFE2"/>' +
    '<g fill="#F5EFE2"><circle cx="88" cy="94" r="4"/><circle cx="154" cy="58" r="3"/><circle cx="454" cy="72" r="4"/><circle cx="520" cy="118" r="3"/><circle cx="388" cy="40" r="3"/><circle cx="242" cy="66" r="3"/><circle cx="486" cy="164" r="3"/><circle cx="118" cy="158" r="3"/></g>' +
    '<path d="M0 452 Q90 398 190 430 Q280 452 360 420 L360 620 L0 620Z" fill="#E9EFEA"/>' +
    '<path d="M0 480 Q100 440 200 462 Q260 474 300 462 L300 620 L0 620Z" fill="#D4E0E2"/>' +
    '<g transform="translate(146 446) scale(0.82)">' + pagodaArt({ tiers: 7, snow: true, body: '#071D2E' }) + '</g>' +
    '<g><rect x="34" y="394" width="58" height="62" fill="#E7EEEC"/><path d="M26 398 Q63 372 100 398 L94 406 L32 406Z" fill="#092231"/><path d="M26 398 Q63 372 100 398" stroke="#FFFDF6" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="220" y="414" width="52" height="52" fill="#E7EEEC"/><path d="M212 418 Q246 394 280 418 L276 426 L216 426Z" fill="#092231"/><path d="M212 418 Q246 394 280 418" stroke="#FFFDF6" stroke-width="6" fill="none" stroke-linecap="round"/></g>' +
    '<g fill="#153C54"><rect x="360" y="368" width="40" height="100"/><rect x="404" y="322" width="34" height="146"/><rect x="530" y="352" width="36" height="116"/><rect x="508" y="386" width="26" height="82"/></g>' +
    '<g fill="#FFFDF6"><rect x="360" y="364" width="40" height="8" rx="3"/><rect x="404" y="318" width="34" height="8" rx="3"/><rect x="530" y="348" width="36" height="8" rx="3"/><rect x="508" y="382" width="26" height="7" rx="3"/></g>' +
    '<g fill="#E8B14A"><rect x="370" y="386" width="7" height="9"/><rect x="394" y="406" width="7" height="9"/><rect x="412" y="342" width="7" height="9"/><rect x="436" y="378" width="7" height="9"/><rect x="540" y="372" width="7" height="9"/><rect x="556" y="404" width="7" height="9"/></g>' +
    '<g transform="translate(474 448) scale(0.84)">' + gateArt({ snow: true }) + '</g>' +
    '<g fill="none" stroke="#E8B14A" stroke-width="4" stroke-linecap="round"><path d="M154 296 Q262 424 472 278"/><path d="M160 326 Q272 456 472 306"/><path d="M166 356 Q282 488 472 336"/></g>' +
    '<rect x="0" y="448" width="600" height="152" fill="#0B2438"/>' +
    '<g fill="none" stroke="#E9EFEA" stroke-width="4" stroke-linecap="round" opacity=".5"><path d="M180 506 h50"/><path d="M350 524 h64"/><path d="M244 552 h42"/><path d="M456 548 h48"/></g>' +
    '<g transform="translate(374 22) scale(0.92)">' + plumArt(1, true) + '</g>' +
    '<path d="M0 564 Q60 548 120 560 Q190 574 250 560 L250 620 L0 620Z" fill="#E9EFEA"/>' +
    '<path d="M430 592 Q500 572 600 584 L600 620 L430 620Z" fill="#E9EFEA"/>'
  );

  // ---------- 校园风景（第一页背景与 6 枚风景贴纸） ----------
  var CAMPUS_BG = '<svg viewBox="0 0 940 580" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<rect width="940" height="580" fill="#D8F0EC"/>' +
    '<circle cx="846" cy="84" r="66" fill="#F8E3AD"/><circle cx="846" cy="84" r="46" fill="#F0B24A"/>' +
    cloud(70, 92, 1) + cloud(268, 54, 0.8) + cloud(486, 104, 0.64) +
    '<path d="M0 300 Q120 232 260 276 Q400 230 540 280 Q690 232 940 292 L940 356 L0 356Z" fill="#A5D0C4"/>' +
    '<path d="M0 350 Q160 302 320 336 Q480 302 640 342 Q790 312 940 346 L940 400 L0 400Z" fill="#6FA99B"/>' +
    '<rect x="0" y="366" width="940" height="214" fill="#7BC1D8"/>' +
    '<g fill="#A7DCE3"><path d="M0 398 q40 -12 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 v36 h-940Z"/><path d="M0 486 q50 -14 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 v40 h-940Z"/></g>' +
    '<path d="M0 470 Q100 436 210 468 Q300 492 360 580 L0 580Z" fill="#F1E4C9"/>' +
    '<path d="M0 512 Q90 488 170 512 Q220 526 240 580 L0 580Z" fill="#E7D3AF"/>' +
    '<path d="M660 580 Q720 520 820 516 Q894 512 940 540 L940 580Z" fill="#4D957C"/>' +
    '<path d="M760 580 Q810 536 880 540 L940 560 L940 580Z" fill="#3A7F6A"/>' +
    '<g fill="#2F7B66"><circle cx="868" cy="474" r="34"/><circle cx="916" cy="466" r="28"/><circle cx="902" cy="506" r="24"/></g>' +
    '<g><rect x="62" y="372" width="9" height="62" fill="#8A5A3C"/><circle cx="66" cy="356" r="32" fill="#4D957C"/><circle cx="46" cy="376" r="22" fill="#7FBB7F"/><circle cx="88" cy="378" r="22" fill="#3A7F6A"/></g>' +
    '<g fill="#F0B24A"><circle cx="310" cy="452" r="5"/><circle cx="330" cy="468" r="4"/><circle cx="636" cy="128" r="4"/><circle cx="678" cy="150" r="3"/></g>' +
    '</svg>';

  var SCENERY = [
    { id: 'lib', name: '王澍图书馆', short: '浮在水面上的书房', x: 37, y: 52,
      desc: '普利兹克奖得主王澍设计，近一半体量隐入地下、南面架空于水面上，获中国建筑艺术奖。',
      tags: ['翠微湖', '浮水书房'], svg: ICONS.lib },
    { id: 'lake', name: '垂柳翠微湖', short: '一湖春水，半部江南', x: 13, y: 60,
      desc: '翠微湖是校园最柔软的一角：垂柳、归燕与春水，把“山水之间的书房”托在湖面上。',
      tags: ['翠微湖', '垂柳归燕'], svg: ICONS.lake },
    { id: 'pagoda', name: '上方山楞伽塔', short: '推窗可见的七层塔影', x: 75, y: 45,
      desc: '学校毗邻上方山与石湖，七层楞伽塔立于山脊，是校园推窗即见的天然底图。',
      tags: ['上方山', '楞伽塔'], svg: ICONS.pagoda },
    { id: 'bridge', name: '石湖行春桥', short: '九孔串起一轮中秋月', x: 57, y: 81,
      desc: '石湖行春桥九孔连缀，中秋“石湖串月”时九个桥洞各映一轮月光，是姑苏经典民俗景致。',
      tags: ['石湖', '行春桥', '串月'], svg: ICONS.bridge },
    { id: 'gate', name: '融城之门', short: '古城与新城在一扇窗里', x: 87, y: 57,
      desc: '一面是古城塔影与粉墙黛瓦，一面是拱门形现代高楼与金线丝弦：城院在古城与新城之间生长。',
      tags: ['融城', '古城新城'], svg: ICONS.gate },
    { id: 'window8', name: '苏式花窗', short: '一窗一景，移步换景', x: 15, y: 17,
      desc: '苏式花窗讲究“一窗一景”：一面粉墙黛瓦的小墙，把四时校园镂在花窗里，也让每一件校园礼物有了共同的取景框。',
      tags: ['粉墙黛瓦', '镂空花窗'], svg: ICONS.window8 }
  ];

  var WINDOWS = [
    { id: 'spring', season: '春', seal: '湖', name: '翠微春水', sub: '翠微湖 · 王澍图书馆', badge: ICONS.spring,
      desc: '王澍设计的图书馆一半隐入地下、南面架空于水面上；柳丝与归燕，把山水之间的书房收进一扇窗。',
      tags: ['王澍图书馆', '翠微湖', '垂柳归燕'], scene: SCENES.lake, panel: '#CDEBEA', ink: '#102B36' },
    { id: 'summer', season: '夏', seal: '园', name: '花窗听竹', sub: '苏式园林 · 白墙黛瓦', badge: ICONS.summer,
      desc: '白墙黛瓦间开一扇八角景窗：竹影、荷风与一盏红灯，是江南园林“移步换景”的清凉。',
      tags: ['八角花窗', '竹影荷风', '朱檐红灯'], scene: SCENES.garden, panel: '#D9EFE7', ink: '#102B36' },
    { id: 'autumn', season: '秋', seal: '山', name: '石湖串月', sub: '上方山 · 石湖行春桥', badge: ICONS.autumn,
      desc: '上方山楞伽塔影、石湖行春桥九孔；中秋“石湖串月”，九个桥洞各映一轮月光。',
      tags: ['楞伽塔影', '行春桥', '石湖串月'], scene: SCENES.mountain, panel: '#123C4E', ink: '#FFFDF6' },
    { id: 'winter', season: '冬', seal: '城', name: '融城双面', sub: '古城文脉 · 现代城院', badge: ICONS.winter,
      desc: '一面是粉墙黛瓦与雪中古塔，一面是拱门形现代高楼与金线丝弦：古城与新城，在一扇窗里相拥。',
      tags: ['古城雪塔', '现代天际线', '金线丝弦'], scene: SCENES.city, panel: '#0F2B42', ink: '#FFFDF6' }
  ];

  // v42：文化建设刮刮乐按用户新绘5张海报的编号01→05排序，并更新为对应用户新设计的转译说明。
  var CULTURE = [
    { id: 'heritage', name: '非遗联合体', short: '苏州非遗传承创新联合体（曲艺戏剧类）', motif: 'muyan',
      desc: '牵头成立苏州非遗传承创新联合体（曲艺戏剧类），把非遗传承纳入育人体系。',
      trans: '转译：木版年画的网点套色 → 朱红日轮、墨绿底与剪纸感非遗人物', svg: ICONS.heritage, color: '#A63C31' },
    { id: 'kunqu', name: '昆曲基地', short: '教育部昆曲教育实践体验基地', motif: 'kunqu',
      desc: '建有教育部昆曲教育实践体验基地，昆曲、评弹与曲艺走进日常课堂。',
      trans: '转译：水袖与折扇的圆转 → 几何戏装、放射金线和青绿舞台', svg: ICONS.kunqu, color: '#23736D' },
    { id: 'cityclass', name: '读懂苏州', short: '“融城思政”与江南文化研究', motif: 'moonbridge',
      desc: '“融城思政”把整座城市变成课堂；苏州江南文化研究中心、文正智库持续研究江南文化。',
      trans: '转译：城市课堂与苏州塔影 → 橙绿书页、月洞花窗与层叠楼阁', svg: ICONS.cityclass, color: '#C45A32' },
    { id: 'academy', name: '文正书院', short: '“文正”文脉与“融城”办学', motif: 'lattice',
      desc: '以“文正”文脉涵养学风，以“融城”办学回应城市发展。',
      trans: '转译：文正书院的竹影、月窗与书卷 → 墨绿底上的“先忧后乐”', svg: ICONS.academy, color: '#286A66' },
    { id: 'pingtan', name: '评弹学校', short: '附属苏州评弹学校 · 苏州市艺术学校', motif: 'quyi',
      desc: '携手附属苏州评弹学校、苏州市艺术学校，校校协同培养艺术人才。',
      trans: '转译：三弦琵琶的弦线与吴语声腔 → 紫绿舞台、圆窗与评弹双伶', svg: ICONS.pingtan, color: '#5A3866' }
  ];

  var MOTIFS = [
    { id: 'muyan', name: '桃花坞木版年画', svg: ICONS.muyan },
    { id: 'kunqu', name: '昆曲 · 水磨腔', svg: ICONS.kunqu },
    { id: 'quyi', name: '评弹 · 三弦', svg: ICONS.quyi },
    { id: 'lattice', name: '苏式花窗', svg: ICONS.window8 },
    { id: 'moonbridge', name: '石湖串月', svg: ICONS.bridge }
  ];

  function coverEnvelopeSvg() {
    return '<svg viewBox="0 0 720 480" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="360" cy="438" rx="276" ry="26" fill="#102B36" opacity=".14"/>' +
      '<rect x="150" y="68" width="420" height="320" rx="18" fill="#E4D2B2" stroke="#102B36" stroke-width="6"/>' +
      '<g class="env-letter">' +
      '<rect x="176" y="40" width="368" height="286" rx="10" fill="#FFFBF1" stroke="#102B36" stroke-width="5"/>' +
      '<rect x="202" y="76" width="146" height="22" rx="11" fill="#2064A9"/>' +
      '<rect x="202" y="114" width="224" height="10" rx="5" fill="#D9CDB8"/><rect x="202" y="136" width="180" height="10" rx="5" fill="#D9CDB8"/>' +
      '<circle cx="446" cy="156" r="50" fill="#CDEBEA" stroke="#102B36" stroke-width="5"/>' +
      '<circle cx="466" cy="136" r="12" fill="#F0B24A"/><rect x="414" y="168" width="58" height="18" fill="#FFFDF6"/><rect x="420" y="154" width="40" height="18" fill="#FFFDF6"/><rect x="428" y="161" width="24" height="9" fill="#2E7FA9"/><path d="M404 190 Q446 170 488 190 L488 192 L404 192Z" fill="#74BBD3"/>' +
      '<rect x="460" y="70" width="48" height="58" rx="6" fill="#C5533F" stroke="#102B36" stroke-width="3"/><circle cx="484" cy="96" r="13" fill="#FFF3DD"/>' +
      '</g>' +
      '<rect x="150" y="190" width="420" height="196" rx="18" fill="#F3E3C4" stroke="#102B36" stroke-width="6"/>' +
      '<path d="M152 206 L360 340 L568 206" fill="none" stroke="#102B36" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M156 382 L306 286 M564 382 L414 286" fill="none" stroke="#C9B48E" stroke-width="6" stroke-linecap="round"/>' +
      '<path class="env-flap" d="M150 190 L360 48 L570 190 Q570 206 552 206 L168 206 Q150 206 150 190Z" fill="#E4D2B2" stroke="#102B36" stroke-width="6" stroke-linejoin="round"/>' +
      '</svg>';
  }

  window.FLAT = {
    C: C,
    ICONS: ICONS,
    SCENES: SCENES,
    SCENERY: SCENERY,
    WINDOWS: WINDOWS,
    CULTURE: CULTURE,
    MOTIFS: MOTIFS,
    CAMPUS_BG: CAMPUS_BG,
    COVER_ENVELOPE: coverEnvelopeSvg()
  };
})();
