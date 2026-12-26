/* =====================================================================
   翠微有信 v15 · 校园风景“山水背景板”几何插画库
   六幅透明底矢量画（不是圆形图标）：本身是建筑/景物的几何结构，
   可被当作半透明白色剪影，也可按 season / time / weather 点亮。
   window.SCENERY_ART.svg(id, cfg) → SVG 字符串；.POS → 在 940×580 背景板上的位置
   ===================================================================== */
(function () {
  'use strict';
  var INK = '#102B36';
  // v16：统一场景 940×580 内的建筑中心(px) / 宽高(px) / 旋转(deg)
  // 同一份位置同时用于整幅场景 SVG、点击热区与离屏保存。
  var POS = {
    window8: { x: 112, y: 462, w: 250, h: 193.2, r: -2 },   // 左下近景延伸出的粉墙 + 镂空花窗
    lake: { x: 171, y: 338, w: 180, h: 155.5, r: -2 },      // 墙后的垂柳
    lib: { x: 437, y: 286, w: 250, h: 150, r: -1 },          // 湖对岸的王澍图书馆（水面生成倒影）
    pagoda: { x: 724, y: 212, w: 150, h: 207, r: 0.8 },      // 右上远山、月亮左下角
    bridge: { x: 641, y: 416, w: 232, h: 116, r: 13 },       // 右侧湖面：对岸斜向近岸的石湖行春桥
    gate: { x: 860, y: 396, w: 174, h: 147.9, r: 0.5 }       // 最右岸城市建筑群 + 融城之门
  };
  var SEA = {
    spring: { leaves: ['#57A97B', '#8BCB7D', '#BFE3A0'], dark: '#3E8E73', blossom: '#F4B6C2', stone: '#E8DFC8', glass: '#96D7DF', hill: '#67AE9B', snow: '#FFFFFF' },
    summer: { leaves: ['#2E8B6D', '#4CB277', '#8BD596'], dark: '#24795F', blossom: '#F7A2B3', stone: '#E0D8BC', glass: '#63C4DE', hill: '#389477', snow: '#FFFFFF' },
    autumn: { leaves: ['#C56A3F', '#E7A446', '#F2C86A'], dark: '#9E5735', blossom: '#E77B42', stone: '#D9BD8E', glass: '#ECC28D', hill: '#A77C57', snow: '#FFFFFF' },
    winter: { leaves: ['#86A8B0', '#B8D2D5', '#E2EFEC'], dark: '#638A93', blossom: '#FFFFFF', stone: '#E5EDEA', glass: '#C5E2EA', hill: '#AECAD2', snow: '#FFFFFF' }
  };
  function palette(cfg) { return SEA[cfg.season] || SEA.spring; }
  function wrap(w, h, inner) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + inner + '</svg>'; }
  function isNight(cfg) { return cfg.time === 'night'; }
  function isRain(cfg) { return cfg.weather === 'rain'; }

  // ---------- 王澍图书馆：浮在水上的通透书房 ----------
  function artLibrary(cfg) {
    var s = palette(cfg), night = isNight(cfg), rain = isRain(cfg);
    var roof = night ? '#263E51' : (cfg.season === 'autumn' ? '#F4DCC0' : cfg.season === 'winter' ? '#F4F8F5' : '#F8F1DF');
    var roofShade = night ? '#1B3042' : (cfg.season === 'winter' ? '#D6E5E7' : '#D7D2BF');
    var glass = night ? (rain ? '#1D3B52' : '#24475E') : (rain ? '#6FB7CB' : s.glass);
    var inner = '';
    inner += '<ellipse cx="126" cy="136" rx="103" ry="9" fill="' + (night ? '#FFD36E' : '#18546C') + '" opacity="' + (night ? '.24' : '.17') + '"/>';
    inner += '<ellipse cx="126" cy="134" rx="66" ry="4" fill="' + (night ? '#FFE59B' : '#9FE0E9') + '" opacity="' + (night ? '.26' : '.34') + '"/>';
    // 一级级抬高的现代屋顶
    inner += '<path d="M18 62 L61 32 L186 32 L221 52 L232 52 L232 63 L224 63 L224 107 L18 107 Z" fill="' + roof + '" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>';
    inner += '<path d="M22 61 L62 37 L184 37 L216 54 L225 54 L225 59 L216 59 L185 43 L64 43 L30 65 Z" fill="' + roofShade + '"/>';
    if (night) inner += '<path d="M22 60 L62 35 L186 35" fill="none" stroke="#F6D584" stroke-width="2.2" opacity=".55"/>';
    if (!night && cfg.season === 'winter') inner += '<path d="M22 59 L61 32 L186 32 L221 52" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round"/>';
    // 通透玻璃幕墙
    inner += '<rect x="31" y="65" width="187" height="33" rx="2" fill="' + glass + '" stroke="' + INK + '" stroke-width="3"/>';
    var lights = ['#FFD36F', '#FFE4A0', '#F8C05A', '#9EDCEE', '#FFE4A0', '#F9BF57', '#FFD875', '#C7EDEC', '#FFD36F'];
    for (var i = 0; i < 10; i++) {
      var wx = 37 + i * 17.5;
      var fill = glass, op = 1;
      if (night) { fill = lights[i % lights.length]; op = (i === 3 || i === 7) ? .64 : .94; }
      else if (rain) { fill = '#B5E4EC'; op = i % 3 === 0 ? .55 : .28; }
      else { fill = i % 2 === 0 ? '#D9F3F4' : '#72C6D9'; op = i % 3 === 0 ? .55 : .28; }
      inner += '<rect x="' + (wx + 1.2).toFixed(1) + '" y="69" width="13" height="25" rx="1" fill="' + fill + '" opacity="' + op + '"/>';
      if (night) inner += '<rect x="' + (wx + 4).toFixed(1) + '" y="72" width="5" height="2" fill="#FFF7CF" opacity=".8"/>';
    }
    inner += '<path d="M31 81.5 H218" stroke="' + (night ? '#102536' : '#28566A') + '" stroke-width="1.8" opacity=".75"/>';
    inner += '<rect x="19" y="98" width="205" height="10" rx="2" fill="' + roof + '" stroke="' + INK + '" stroke-width="3"/>';
    inner += '<rect x="101" y="63" width="11" height="38" fill="' + (night ? '#D8C999' : '#F6F1E3') + '" stroke="' + INK + '" stroke-width="2"/>';
    // 架空柱子
    var posts = [36, 58, 82, 118, 152, 180, 210];
    for (var p = 0; p < posts.length; p++) inner += '<rect x="' + posts[p] + '" y="108" width="6" height="25" rx="1.5" fill="' + (night ? '#39566B' : '#31596D') + '" stroke="' + INK + '" stroke-width="2"/>';
    inner += '<path d="M27 133 H218" stroke="' + (night ? '#F2C568' : '#2A6078') + '" stroke-width="2.2" opacity="' + (night ? '.52' : '.42') + '" stroke-dasharray="8 5"/>';
    // 四季小树和夜雨细节
    var leaf = s.leaves;
    if (cfg.season !== 'winter') {
      inner += '<circle cx="17" cy="96" r="15" fill="' + leaf[0] + '" stroke="' + INK + '" stroke-width="2.2"/><circle cx="8" cy="105" r="10" fill="' + leaf[1] + '"/>';
      if (cfg.season === 'spring') inner += '<circle cx="12" cy="90" r="2.2" fill="' + s.blossom + '"/><circle cx="22" cy="94" r="1.8" fill="' + s.blossom + '"/>';
      if (cfg.season === 'autumn') inner += '<circle cx="20" cy="104" r="4" fill="' + leaf[2] + '" opacity=".8"/>';
    } else {
      inner += '<path d="M17 112 V97 M17 103 L8 95 M17 100 L25 92" fill="none" stroke="#789BA5" stroke-width="2.2" stroke-linecap="round"/><circle cx="17" cy="94" r="3.2" fill="#FFFFFF"/>';
    }
    if (rain) inner += '<g stroke="#DFF6FC" stroke-width="1.7" stroke-linecap="round" opacity=".7"><path d="M55 46 l-4 10"/><path d="M135 40 l-4 9"/><path d="M201 46 l-4 10"/><path d="M55 115 l-3 8"/></g>';
    if (night && !rain) { inner += '<circle cx="232" cy="54" r="5" fill="#FFE194" opacity=".85"/><circle cx="15" cy="124" r="2.8" fill="#FFD976" opacity=".8"/>'; }
    return wrap(250, 150, inner);
  }

  // ---------- 垂柳翠微湖：一株临水垂柳 + 湖面 ----------
  function artWillow(cfg) {
    var s = palette(cfg), night = isNight(cfg), rain = isRain(cfg);
    var leaf = night ? (cfg.season === 'autumn' ? ['#8C5A3A', '#B27D3D', '#C99D4F'] : cfg.season === 'winter' ? ['#5F8791', '#789DA6', '#A8C6CB'] : ['#2B6F64', '#428973', '#5B9C82']) : s.leaves;
    var trunk = night ? '#243E4C' : (cfg.season === 'winter' ? '#6C7F83' : '#624A3C');
    var inner = '';
    inner += '<ellipse cx="112" cy="181" rx="96" ry="7" fill="' + (night ? '#FFD36E' : '#1C5D76') + '" opacity="' + (night ? '.22' : '.16') + '"/>';
    inner += '<path d="M0 177 Q42 154 90 161 Q151 153 220 177 L220 190 L0 190 Z" fill="' + (night ? '#1D4353' : s.dark) + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
    // 树干与主枝：向上舒展再垂落
    inner += '<g fill="none" stroke="' + trunk + '" stroke-linecap="round" stroke-linejoin="round">';
    inner += '<path d="M65 169 Q68 132 89 104 Q94 96 104 92" stroke-width="10"/><path d="M88 109 Q112 80 150 85 Q166 87 177 100" stroke-width="6"/><path d="M87 110 Q63 78 38 87 Q31 90 27 98" stroke-width="6"/><path d="M104 94 Q127 71 159 79" stroke-width="4.5"/></g>';
    // 垂下的柳丝：按季节换色
    var strands = [
      [38, 91, -8, 45, 0], [48, 86, 4, 59, 1], [58, 86, -3, 52, 0], [68, 93, 5, 48, 2], [82, 90, -7, 53, 1], [95, 95, 2, 46, 0],
      [106, 93, 7, 56, 2], [119, 86, -4, 50, 0], [132, 84, 4, 60, 1], [147, 86, -3, 55, 2], [161, 86, 5, 48, 0], [176, 98, 7, 42, 1], [27, 99, -5, 37, 2]
    ];
    for (var i = 0; i < strands.length; i++) {
      var a = strands[i];
      inner += '<path d="M' + a[0] + ' ' + a[1] + ' Q' + (a[0] + a[2]) + ' ' + (a[1] + a[3] * .55) + ' ' + (a[0] + a[2] * 1.9) + ' ' + (a[1] + a[3]) + '" fill="none" stroke="' + leaf[a[4]] + '" stroke-width="' + (3.6 + i % 3) + '" stroke-linecap="round"/>';
      inner += '<ellipse cx="' + (a[0] + a[2] * 1.25) + '" cy="' + (a[1] + a[3] * .72) + '" rx="3.2" ry="6.8" fill="' + leaf[(a[4] + 1) % 3] + '" transform="rotate(' + (a[2] * 3) + ' ' + (a[0] + a[2] * 1.25) + ' ' + (a[1] + a[3] * .72) + ')"/>';
    }
    // 垂柳树冠色块
    for (var c = 0; c < 7; c++) { var cx = 43 + c * 21, cy = 83 - (c % 3) * 6; inner += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="22" ry="11" fill="' + leaf[c % 3] + '" opacity=".87"/>'; }
    if (cfg.season === 'spring') { for (var b = 0; b < 9; b++) inner += '<circle cx="' + (30 + b * 18) + '" cy="' + (78 + (b % 3) * 8) + '" r="' + (1.8 + b % 2) + '" fill="#F6C3CB"/>'; }
    if (cfg.season === 'winter') { for (var sn = 0; sn < 10; sn++) inner += '<circle cx="' + (28 + sn * 17) + '" cy="' + (74 + (sn % 4) * 9) + '" r="2.5" fill="#FFFFFF" opacity=".9"/>'; inner += '<path d="M28 177 Q75 158 112 164 Q160 156 210 177" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".65"/>'; }
    // 湖水波光和倒影
    inner += '<g fill="none" stroke="' + (night ? '#79B6CE' : '#D5F4F8') + '" stroke-width="3" stroke-linecap="round" opacity="' + (night ? '.55' : '.88') + '"><path d="M64 180 h42"/><path d="M123 181 h44"/><path d="M172 179 h30"/></g>';
    if (rain) inner += '<g fill="none" stroke="#C9EEF5" stroke-width="2" opacity=".8"><ellipse cx="111" cy="181" rx="14" ry="3"/><ellipse cx="152" cy="180" rx="9" ry="2"/></g>';
    // 燕子和夜灯
    if (cfg.season === 'spring' || cfg.season === 'summer') { inner += '<g fill="' + INK + '" stroke="none"><path d="M144 120 q9 -7 15 0 q-7 -1 -9 4 q-3 -4 -6 -4Z"/><path d="M158 109 q8 -6 13 0 q-6 0 -8 4 q-3 -3 -5 -4Z"/></g>'; }
    if (night) {
      var bulbs = [[46, 106], [76, 117], [108, 110], [138, 117], [165, 107], [182, 110]];
      for (var k = 0; k < bulbs.length; k++) { inner += '<circle cx="' + bulbs[k][0] + '" cy="' + bulbs[k][1] + '" r="4.2" fill="#FFDE78"/><circle cx="' + bulbs[k][0] + '" cy="' + bulbs[k][1] + '" r="9" fill="#FFD05A" opacity=".18"/>'; }
      inner += '<g fill="#FFD36E" opacity=".6"><circle cx="47" cy="181" r="2.2"/><circle cx="80" cy="185" r="2.8"/><circle cx="111" cy="182" r="2.5"/><circle cx="142" cy="185" r="2.2"/><circle cx="176" cy="181" r="2.6"/></g>';
    }
    return wrap(220, 190, inner);
  }

  // ---------- 上方山楞伽塔：七层塔影 + 夜灯 ----------
  function artPagoda(cfg) {
    var s = palette(cfg), night = isNight(cfg), rain = isRain(cfg);
    var inner = '', cx = 85, base = 207, step = 22.8;
    var hill = night ? '#1E4052' : (cfg.season === 'winter' ? '#AECAD3' : cfg.season === 'autumn' ? '#AD805F' : s.hill);
    inner += '<path d="M0 225 L32 184 L51 194 L84 162 L109 185 L137 176 L170 225 Z" fill="' + hill + '" stroke="' + INK + '" stroke-width="3.6" stroke-linejoin="round"/>';
    inner += '<path d="M16 209 Q43 188 62 200 M110 199 Q134 185 157 211" fill="none" stroke="' + (night ? '#446D7B' : 'rgba(255,253,246,.4)') + '" stroke-width="2.2" stroke-linecap="round"/>';
    if (!night && cfg.season === 'winter') inner += '<path d="M32 184 L51 194 L84 162 L109 185 L137 176" fill="none" stroke="#F6FBFA" stroke-width="3.2" stroke-linejoin="round"/>';
    // 季节山花
    if (cfg.season === 'spring') inner += '<g fill="#F2B5C1"><circle cx="30" cy="191" r="2.3"/><circle cx="49" cy="206" r="2"/><circle cx="139" cy="189" r="2.2"/><circle cx="119" cy="207" r="1.8"/></g>';
    if (cfg.season === 'autumn') inner += '<g fill="#E6A044"><circle cx="26" cy="200" r="3.2"/><circle cx="40" cy="190" r="2.5"/><circle cx="145" cy="197" r="3"/><circle cx="132" cy="185" r="2.2"/></g>';
    // 基座
    inner += '<rect x="' + (cx - 44) + '" y="' + (base - 3) + '" width="88" height="9" rx="3" fill="' + (night ? '#395367' : s.stone) + '" stroke="' + INK + '" stroke-width="3"/>';
    inner += '<rect x="' + (cx - 52) + '" y="' + (base + 6) + '" width="104" height="6" rx="2" fill="' + (night ? '#2B4659' : s.stone) + '" stroke="' + INK + '" stroke-width="2.5"/>';
    // 从下往上七层
    for (var i = 0; i < 7; i++) {
      var yb = base - i * step, yt = yb - step, hw = 25.5 - i * 2.95;
      var body = night ? '#304B5C' : (cfg.season === 'winter' ? '#E1D9CB' : '#D4B8A0');
      var roof = night ? '#132B3A' : (cfg.season === 'winter' ? '#355667' : '#274756');
      var bodyW = hw * 1.16, bodyX = cx - bodyW / 2, bodyY = yt + 12, bodyH = step - 8;
      inner += '<rect x="' + bodyX.toFixed(1) + '" y="' + bodyY.toFixed(1) + '" width="' + bodyW.toFixed(1) + '" height="' + bodyH.toFixed(1) + '" rx="1.5" fill="' + body + '" stroke="' + INK + '" stroke-width="2.6"/>';
      // 每层的灯火
      var winY = bodyY + 4.6, wn = (i < 4 ? 3 : 1), ww = 4.4, wgap = 8.4;
      for (var j = 0; j < wn; j++) {
        var xw = cx - ((wn - 1) * wgap) / 2 + j * wgap - ww / 2;
        inner += '<rect x="' + xw.toFixed(1) + '" y="' + winY.toFixed(1) + '" width="' + ww + '" height="' + (7.2 - i * .2) + '" rx="1.3" fill="' + (night ? (j === 1 ? '#FFF1B0' : '#FFD166') : '#334F5A') + '" opacity="' + (night ? '.98' : '.58') + '"/>';
        if (night) inner += '<circle cx="' + (xw + ww / 2).toFixed(1) + '" cy="' + (winY + 3.6).toFixed(1) + '" r="9" fill="#FFD266" opacity=".12"/>';
      }
      // 翘角屋檐
      inner += '<path d="M' + (cx - hw - 9).toFixed(1) + ' ' + (yt + 16).toFixed(1) + ' Q' + (cx - hw - 3).toFixed(1) + ' ' + (yt + 8).toFixed(1) + ' ' + cx + ' ' + (yt - 3).toFixed(1) + ' Q' + (cx + hw + 3).toFixed(1) + ' ' + (yt + 8).toFixed(1) + ' ' + (cx + hw + 9).toFixed(1) + ' ' + (yt + 16).toFixed(1) + ' L' + (cx + hw + 1).toFixed(1) + ' ' + (yt + 18).toFixed(1) + ' L' + (cx - hw - 1).toFixed(1) + ' ' + (yt + 18).toFixed(1) + ' Z" fill="' + roof + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
      if (cfg.season === 'winter') inner += '<path d="M' + (cx - hw - 5).toFixed(1) + ' ' + (yt + 11).toFixed(1) + ' Q' + cx + ' ' + (yt - 1).toFixed(1) + ' ' + (cx + hw + 5).toFixed(1) + ' ' + (yt + 11).toFixed(1) + '" fill="none" stroke="#F7FBFB" stroke-width="2.8" stroke-linecap="round"/>';
      if (night) {
        inner += '<circle cx="' + (cx - hw - 6).toFixed(1) + '" cy="' + (yt + 12).toFixed(1) + '" r="2.2" fill="#FFD66F"/><circle cx="' + (cx + hw + 6).toFixed(1) + '" cy="' + (yt + 12).toFixed(1) + '" r="2.2" fill="#FFD66F"/>';
      }
    }
    var topY = base - 7 * step;
    inner += '<path d="M' + cx + ' ' + (topY + 14) + ' V' + (topY - 24) + '" stroke="' + (night ? '#F3CE6E' : '#B88D3D') + '" stroke-width="3" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + (topY - 25) + '" r="3.5" fill="' + (night ? '#FFE38B' : '#E8B143') + '"/><circle cx="' + cx + '" cy="' + (topY - 11) + '" r="2.6" fill="' + (night ? '#FFE38B' : '#E8B143') + '"/>';
    // 山脚树丛
    var tr = [[16, 210, 13], [32, 213, 10], [147, 212, 13], [158, 218, 8]];
    for (var t = 0; t < tr.length; t++) inner += '<circle cx="' + tr[t][0] + '" cy="' + tr[t][1] + '" r="' + tr[t][2] + '" fill="' + (night ? '#1C4D58' : s.leaves[t % 3]) + '" stroke="' + INK + '" stroke-width="2.4"/>';
    if (night) inner += '<g fill="#FFD36E" opacity=".65"><circle cx="27" cy="216" r="2"/><circle cx="151" cy="215" r="2.4"/></g>';
    if (rain) inner += '<g stroke="#D8F1F7" stroke-width="1.6" stroke-linecap="round" opacity=".7"><path d="M34 55 l-4 11"/><path d="M135 73 l-4 10"/><path d="M139 155 l-4 9"/></g>';
    return wrap(170, 235, inner);
  }

  // ---------- 石湖行春桥：九孔石拱桥 + 石湖串月 ----------
  var BRIDGE_CX = [], BRIDGE_R = 10.7;
  for (var bc = 0; bc < 9; bc++) BRIDGE_CX.push(38.5 + bc * 25.05);
  function bridgeY(x, top) { // 由三点控制的缓弧
    var t = (x - 6) / 268; var base = top ? 36 : 85; var y = (1 - t) * (1 - t) * base + 2 * (1 - t) * t * (top ? 28 : 32) + t * t * base; return y;
  }
  function artBridge(cfg) {
    var s = palette(cfg), night = isNight(cfg), rain = isRain(cfg);
    var stone = night ? '#365367' : (cfg.season === 'autumn' ? '#D9AE76' : cfg.season === 'winter' ? '#E4EFEC' : s.stone);
    var stoneHi = night ? '#537185' : '#F5EEDC';
    var inner = '';
    inner += '<defs><mask id="sa-bridge-mask"><rect x="0" y="24" width="280" height="96" fill="#fff"/>';
    for (var m = 0; m < BRIDGE_CX.length; m++) inner += '<ellipse cx="' + BRIDGE_CX[m] + '" cy="111" rx="' + BRIDGE_R + '" ry="21" fill="#000"/>';
    inner += '</mask></defs>';
    // 水中倒影：每个桥洞下的一轮亮影
    for (var r = 0; r < BRIDGE_CX.length; r++) inner += '<ellipse cx="' + BRIDGE_CX[r] + '" cy="' + (118 + (r % 2) * 2) + '" rx="11.5" ry="5.2" fill="' + (night ? '#FFD16A' : '#74C6D7') + '" opacity="' + (night ? '.45' : (cfg.season === 'spring' ? '.32' : '.45')) + '"/>';
    // 桥身（九孔镂空 mask）
    inner += '<g mask="url(#sa-bridge-mask)"><path d="M6 85 Q140 30 274 85 L274 109 L6 109 Z" fill="' + stone + '" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>';
    inner += '<path d="M8 88 Q140 35 272 88 L272 94 Q140 43 8 94 Z" fill="' + stoneHi + '" opacity="' + (night ? '.3' : '.7') + '"/>';
    for (var st = 0; st < 20; st++) { var sx = 14 + st * 13.5; var sy = bridgeY(sx, false) + 4; if (sy > 51 && sy < 100) inner += '<path d="M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' v' + (8 + (st % 3) * 2) + '" stroke="' + (night ? '#274253' : '#89775B') + '" stroke-width="1.3" opacity=".48"/>'; }
    inner += '</g>';
    // 桥栏与望柱：跟着桥面弧线排列
    inner += '<path d="M6 78 Q140 23 274 78" fill="none" stroke="' + (night ? '#1A2D3C' : '#6F5F48') + '" stroke-width="4.5" stroke-linecap="round"/>';
    inner += '<path d="M6 85 Q140 30 274 85" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>';
    for (var p = 0; p <= 14; p++) {
      var px = 8 + p * 19.2, py = bridgeY(px, true) + 4;
      inner += '<rect x="' + (px - 2.2).toFixed(1) + '" y="' + (py - 9).toFixed(1) + '" width="4.4" height="16" rx="1.4" fill="' + (night ? '#456175' : '#EDE0C8') + '" stroke="' + (night ? '#152939' : '#68573F') + '" stroke-width="1.5"/>';
    }
    // 夜晚：桥灯与倒影成串
    if (night) {
      for (var l = 0; l < 13; l++) { var lx = 21 + l * 20.3, ly = bridgeY(lx, true) - 6; inner += '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="3.2" fill="#FFE38A"/><circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="8" fill="#FFD05A" opacity=".18"/>'; }
      for (var q = 0; q < BRIDGE_CX.length; q++) inner += '<ellipse cx="' + BRIDGE_CX[q] + '" cy="127" rx="5.5" ry="1.8" fill="#FFE199" opacity=".68"/>';
    }
    // 石桥两端的季节小树
    if (cfg.season !== 'winter') {
      inner += '<g stroke="' + INK + '" stroke-width="2.2"><circle cx="14" cy="100" r="11" fill="' + s.leaves[0] + '"/><circle cx="26" cy="104" r="7" fill="' + s.leaves[1] + '"/><circle cx="266" cy="100" r="11" fill="' + s.leaves[0] + '"/><circle cx="255" cy="104" r="7" fill="' + s.leaves[1] + '"/></g>';
    } else {
      inner += '<g fill="none" stroke="#779BA5" stroke-width="2.2" stroke-linecap="round"><path d="M15 112 v-12 M15 104 l-6 -5 M15 105 l6 -6"/><path d="M265 112 v-12 M265 104 l-6 -5 M265 105 l6 -6"/></g><path d="M4 87 Q140 32 276 87" fill="none" stroke="#FFFFFF" stroke-width="4" opacity=".9" stroke-linecap="round"/>';
    }
    // 单幅桥景带一轮小月亮；嵌入整幅校园山水时不重复画月亮（全局月亮在右上）
    if (!cfg.embedded) {
      var moonX = 140, moonY = 48, moonR = night ? 15 : 11;
      inner += '<circle cx="' + moonX + '" cy="' + moonY + '" r="' + moonR + '" fill="' + (night ? '#FFF1B7' : '#F6DF9A') + '" stroke="' + INK + '" stroke-width="2.3"/>';
      if (night) inner += '<circle cx="' + moonX + '" cy="' + moonY + '" r="28" fill="#FFEDB0" opacity=".13"/>';
    }
    if (rain) inner += '<g stroke="#DDF2F8" stroke-width="1.6" stroke-linecap="round" opacity=".75"><path d="M25 40 l-4 11"/><path d="M102 29 l-4 10"/><path d="M181 36 l-4 10"/><path d="M230 44 l-4 11"/></g>';
    return wrap(280, 140, inner);
  }

  // ---------- 融城之门：古城檐角 × 现代拱门 ----------
  function artGate(cfg) {
    var s = palette(cfg), night = isNight(cfg), rain = isRain(cfg);
    var arch = night ? '#18384F' : (cfg.season === 'summer' ? '#267A9D' : cfg.season === 'autumn' ? '#B77C4A' : cfg.season === 'winter' ? '#6E9FB4' : '#469C9B');
    var archHi = night ? '#F5CB6A' : (cfg.season === 'autumn' ? '#F1C77A' : cfg.season === 'winter' ? '#CDEBF0' : '#F0C965');
    var modern = night ? '#1A3A51' : (cfg.season === 'autumn' ? '#8C6446' : '#265B78');
    var inner = '';
    inner += '<ellipse cx="100" cy="157" rx="86" ry="7" fill="' + (night ? '#FFD36E' : '#1B6079') + '" opacity="' + (night ? '.23' : '.15') + '"/>';
    // 现代玻璃楼群（在后层）
    inner += '<rect x="112" y="76" width="24" height="74" rx="2" fill="' + modern + '" stroke="' + INK + '" stroke-width="3"/><rect x="139" y="48" width="34" height="102" rx="3" fill="' + (night ? '#23465E' : '#2D7591') + '" stroke="' + INK + '" stroke-width="3"/><rect x="164" y="89" width="20" height="61" rx="2" fill="' + modern + '" stroke="' + INK + '" stroke-width="3"/>';
    if (cfg.season === 'winter') inner += '<path d="M142 48 h28 l4 5 h-36 Z" fill="#F7FBFA"/>';
    // 现代化的“城门拱环” —— 中空圆角拱
    inner += '<path d="M54 154 V98 Q54 47 100 47 Q146 47 146 98 V154" fill="none" stroke="' + INK + '" stroke-width="19" stroke-linecap="round"/>';
    inner += '<path d="M54 154 V98 Q54 47 100 47 Q146 47 146 98 V154" fill="none" stroke="' + arch + '" stroke-width="12" stroke-linecap="round"/>';
    inner += '<path d="M54 154 V98 Q54 47 100 47 Q146 47 146 98 V154" fill="none" stroke="' + archHi + '" stroke-width="2.2" stroke-linecap="round" opacity=".85" stroke-dasharray="14 9"/>';
    // 玻璃窗格（亮灯 / 季节色泽）
    var litColors = ['#FFD36F', '#FFE69D', '#9BDDE9', '#FFD36F'];
    for (var i = 0; i < 3; i++) {
      for (var j = 0; j < 5 - (i === 0 ? 1 : 0); j++) {
        var wy = 64 + j * 14 + (i === 0 ? 8 : 0);
        var lit = night && ((i + j) % 3 !== 0);
        inner += '<rect x="' + (144 + i * 10.5) + '" y="' + wy + '" width="6.5" height="8" rx="1" fill="' + (lit ? litColors[(i + j) % 4] : (night ? '#102838' : '#8ED1E0')) + '" opacity="' + (lit ? '.96' : '.72') + '"/>';
        if (i > 0) inner += '<rect x="' + (116 + i * 9) + '" y="' + (88 + j * 11) + '" width="5.3" height="6.2" rx="1" fill="' + (night ? '#FFD36F' : '#69B9D2') + '" opacity="' + (night ? '.72' : '.65') + '"/>';
      }
    }
    // 左侧传统檐角小楼：飞檐、朱柱、一扇灯窗
    inner += '<rect x="26" y="103" width="32" height="46" rx="2" fill="' + (night ? '#573C3A' : '#B65D4D') + '" stroke="' + INK + '" stroke-width="3"/><rect x="34" y="113" width="16" height="21" rx="2" fill="' + (night ? '#FFD16A' : '#F5DEAD') + '" stroke="' + INK + '" stroke-width="2"/>';
    inner += '<path d="M9 103 Q42 91 75 103 L67 90 Q42 76 17 90 Z" fill="' + (night ? '#162C3D' : '#294957') + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M15 85 Q42 70 69 85 L61 74 Q42 61 23 74 Z" fill="' + (night ? '#162C3D' : '#294957') + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/><path d="M42 67 V56" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/><circle cx="42" cy="55" r="3" fill="' + (night ? '#FFD36F' : '#E8B143') + '"/>';
    if (cfg.season === 'winter') inner += '<path d="M11 98 Q42 87 73 98" fill="none" stroke="#FFFFFF" stroke-width="3"/><path d="M17 81 Q42 68 67 81" fill="none" stroke="#FFFFFF" stroke-width="3"/>';
    if (night) inner += '<circle cx="42" cy="122" r="20" fill="#FFD05A" opacity=".12"/><circle cx="86" cy="103" r="4" fill="#FFE38A"/><circle cx="112" cy="99" r="4" fill="#FFE38A"/>';
    // 金线：古城与新城之间的丝弦
    inner += '<g fill="none" stroke="' + (night ? '#FFE38A' : archHi) + '" stroke-width="' + (night ? '4' : '3.4') + '" stroke-linecap="round" opacity="' + (night ? '.95' : '.9') + '"><path d="M8 139 C35 118 57 133 87 116 C118 98 142 119 192 97"/><path d="M9 149 C39 131 63 146 100 126 C133 108 161 127 194 111"/></g>';
    if (night) inner += '<g fill="#FFE699"><circle cx="87" cy="116" r="2.3"/><circle cx="142" cy="108" r="2.3"/><circle cx="39" cy="133" r="2"/><circle cx="165" cy="115" r="2"/></g>';
    if (rain) inner += '<g stroke="#DBF4FA" stroke-width="1.7" stroke-linecap="round" opacity=".78"><path d="M22 45 l-4 12"/><path d="M91 29 l-4 11"/><path d="M172 26 l-4 11"/><path d="M187 141 l-3 8"/></g>';
    // 季节小圆树在门脚
    if (cfg.season !== 'winter') inner += '<circle cx="8" cy="147" r="9" fill="' + s.leaves[0] + '" stroke="' + INK + '" stroke-width="2.2"/><circle cx="187" cy="148" r="8" fill="' + s.leaves[1] + '" stroke="' + INK + '" stroke-width="2.2"/>';
    return wrap(200, 170, inner);
  }

  // ---------- 苏式花窗：一面有镂空花窗的小墙（面板左下角） ----------
  function artWall(cfg) {
    var s = palette(cfg), night = isNight(cfg), rain = isRain(cfg);
    var wall = night ? '#3D5261' : (cfg.season === 'winter' ? '#EEF4F0' : cfg.season === 'autumn' ? '#F4E5C8' : '#FFF5DF');
    var roof = night ? '#172A3A' : (cfg.season === 'winter' ? '#36566A' : '#294756');
    var wood = night ? '#FFE08A' : '#805031';
    var inner = '';
    inner += '<ellipse cx="110" cy="160" rx="101" ry="7" fill="' + (night ? '#FFD36E' : '#1A5A72') + '" opacity="' + (night ? '.23' : '.13') + '"/>';
    inner += '<defs><mask id="sa-wall-mask"><rect x="19" y="52" width="182" height="104" fill="#fff"/><circle cx="110" cy="107" r="37.5" fill="#000"/></mask><clipPath id="sa-wall-clip"><circle cx="110" cy="107" r="37.5"/></clipPath></defs>';
    // 墙面（花窗处镂空）
    inner += '<g mask="url(#sa-wall-mask)"><rect x="19" y="54" width="182" height="102" rx="3" fill="' + wall + '" stroke="' + INK + '" stroke-width="3.4"/><rect x="15" y="146" width="190" height="12" rx="2" fill="' + (night ? '#283F52' : cfg.season === 'autumn' ? '#B98A5E' : '#CFC4AA') + '" stroke="' + INK + '" stroke-width="3"/>';
    for (var bl = 0; bl < 4; bl++) inner += '<path d="M' + (25 + bl * 48) + ' 150 v6 M' + (45 + bl * 48) + ' 146 v12" stroke="' + (night ? '#4D6C7F' : '#8B8067') + '" stroke-width="1.6" opacity=".55"/>';
    inner += '</g>';
    // 夜晚窗里透出的暖灯色（半透明，保留后面山水可见）
    if (night) inner += '<circle cx="110" cy="107" r="37.5" fill="#FFD56F" opacity=".38"/>';
    // 苏式花窗：圆环 + 八边形 + 菱形冰裂纹样
    inner += '<circle cx="110" cy="107" r="39.5" fill="none" stroke="' + INK + '" stroke-width="7"/><circle cx="110" cy="107" r="39.5" fill="none" stroke="' + (night ? '#D0A85A' : '#BFC5B0') + '" stroke-width="3.2"/>';
    inner += '<g clip-path="url(#sa-wall-clip)" fill="none" stroke="' + wood + '" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round">';
    inner += '<path d="M110 68 V146 M70 107 H150 M86 83 L134 131 M134 83 L86 131"/><path d="M91 77 L130 77 L141 91 L141 123 L130 137 L91 137 L79 123 L79 91 Z"/><path d="M110 84 L134 107 L110 130 L86 107 Z"/><circle cx="110" cy="107" r="8.5" stroke-width="3.4"/></g>';
    if (night) inner += '<circle cx="110" cy="107" r="32" fill="none" stroke="#FFE599" stroke-width="1.4" opacity=".55" stroke-dasharray="3 5"/>';
    // 瓦檐：一小段江南墙头
    inner += '<path d="M8 59 Q32 36 55 32 H165 Q189 37 212 59 L204 68 H18 Z" fill="' + roof + '" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>';
    inner += '<path d="M18 59 H204" stroke="' + (night ? '#527185' : '#F1E5C9') + '" stroke-width="2.1" opacity=".6"/>';
    for (var rr = 0; rr < 15; rr++) inner += '<path d="M' + (32 + rr * 10.4) + ' 38 q2.2 12 -1.2 20" fill="none" stroke="' + (night ? '#527185' : '#78909A') + '" stroke-width="1.5" opacity=".55"/>';
    if (cfg.season === 'winter' || night) inner += '<path d="M10 57 Q34 36 55 32 H165 Q188 37 210 57" fill="none" stroke="#FFFFFF" stroke-width="4" opacity="' + (night ? '.72' : '.95') + '" stroke-linejoin="round"/>';
    // 墙头垂下的季节藤蔓
    var leaf = s.leaves;
    if (cfg.season !== 'winter') {
      inner += '<g fill="none" stroke="' + leaf[0] + '" stroke-width="3" stroke-linecap="round"><path d="M31 63 Q24 82 32 101 Q40 117 30 135"/><path d="M190 64 Q197 77 188 92"/></g>';
      var lvs = [[25, 70, 6], [31, 82, 5], [27, 93, 6], [37, 105, 5.5], [30, 118, 5], [180, 75, 5], [193, 88, 6], [166, 62, 5]];
      for (var v = 0; v < lvs.length; v++) inner += '<ellipse cx="' + lvs[v][0] + '" cy="' + lvs[v][1] + '" rx="' + lvs[v][2] + '" ry="' + (lvs[v][2] * 1.55) + '" fill="' + leaf[v % 3] + '" transform="rotate(' + (v % 2 ? 40 : -35) + ' ' + lvs[v][0] + ' ' + lvs[v][1] + ')"/>';
      if (cfg.season === 'spring') inner += '<g fill="#F2AABA"><circle cx="38" cy="73" r="2.3"/><circle cx="24" cy="101" r="2"/><circle cx="193" cy="77" r="2.3"/></g>';
      if (cfg.season === 'autumn') inner += '<g fill="#E9A24A"><circle cx="35" cy="110" r="2.6"/><circle cx="190" cy="91" r="2.2"/></g>';
    } else {
      inner += '<g fill="none" stroke="#89AAB0" stroke-width="2" stroke-linecap="round"><path d="M31 63 Q24 82 32 101"/><path d="M190 64 Q196 76 189 86"/></g><g fill="#FFFFFF"><circle cx="29" cy="79" r="2.6"/><circle cx="33" cy="98" r="2.2"/><circle cx="192" cy="78" r="2.4"/></g>';
    }
    // 两盏小灯笼（挂在檐下两侧）
    function lantern(x) { return '<g><path d="M' + x + ' 65 V74" stroke="' + INK + '" stroke-width="2"/><ellipse cx="' + x + '" cy="85" rx="8.5" ry="11" fill="' + (night ? '#FFBE4C' : '#D8533F') + '" stroke="' + INK + '" stroke-width="2.6"/><path d="M' + (x - 8) + ' 82 H' + (x + 8) + ' M' + (x - 8) + ' 88 H' + (x + 8) + '" stroke="' + (night ? '#FFE69A' : '#F1B04B') + '" stroke-width="1.7"/><path d="M' + x + ' 96 V108" stroke="' + (night ? '#FFD36F' : '#D8533F') + '" stroke-width="2.4"/></g>'; }
    inner += lantern(48) + lantern(172);
    if (night) inner += '<circle cx="48" cy="85" r="18" fill="#FFC456" opacity=".22"/><circle cx="172" cy="85" r="18" fill="#FFC456" opacity=".22"/>';
    if (rain) inner += '<g stroke="#ECFBFD" stroke-width="1.7" stroke-linecap="round" opacity=".78"><path d="M12 42 l-4 10"/><path d="M104 33 l-4 10"/><path d="M201 42 l-4 10"/></g><path d="M26 63 Q36 70 33 80 M181 63 Q174 70 178 80" fill="none" stroke="#D3EFF5" stroke-width="1.8" opacity=".7"/>';
    return wrap(220, 170, inner);
  }

  var builders = { lib: artLibrary, lake: artWillow, pagoda: artPagoda, bridge: artBridge, gate: artGate, window8: artWall };

  // ===================================================================
  // v16 · 一整幅几何山水：山群、湖、倒影、石桥、岸上城与六处建筑
  // 全部画在同一个 <svg viewBox="0 0 940 580"> 中。背景与建筑是同一绘图
  // 上下文里的前后景，不再是 Canvas 上叠一堆独立贴图。
  // ===================================================================
  var SCENE_SEA = {
    spring: { sky0: '#BCE6EC', sky1: '#FCF1D7', sun: '#F5C656', cloud: '#FFFDF5', far: '#A3D7C8', mid: '#74B9A7', shore: '#B8E0AD', water0: '#7BCBDD', water1: '#469FBE', ground: '#8FC97D', ground2: '#62AA7D', tree: ['#3E9278', '#6DB780', '#2D7D67'] },
    summer: { sky0: '#91D5F1', sky1: '#F0FAE8', sun: '#FFDA6F', cloud: '#FFFFF8', far: '#8BCDC2', mid: '#53AD97', shore: '#A8DEB9', water0: '#5CC4DF', water1: '#2894B9', ground: '#70C585', ground2: '#3D9D6E', tree: ['#2B8A6B', '#5DB375', '#1E725A'] },
    autumn: { sky0: '#F4CD95', sky1: '#FFF0D0', sun: '#F3A64B', cloud: '#FFF8E8', far: '#D5B07D', mid: '#AF8A61', shore: '#E6C586', water0: '#7DC0CD', water1: '#3F98B0', ground: '#D9AD67', ground2: '#AF8247', tree: ['#C66B42', '#E4A04B', '#99522E'] },
    winter: { sky0: '#D2E9F3', sky1: '#F8FBF5', sun: '#F7EFD3', cloud: '#FFFFFF', far: '#C0D9E2', mid: '#98BABE', shore: '#E0EEEB', water0: '#A2D2E0', water1: '#69B0C5', ground: '#E3EFEA', ground2: '#C4DBD9', tree: ['#7498A4', '#A5C6CB', '#5D8792'] }
  };
  var SCENE_NIGHT = {
    spring: { sky0: '#152D46', sky1: '#4C6D7C', far: '#224A5B', mid: '#1B3E4E', shore: '#1D4954', water0: '#2C5F7B', water1: '#173B54', ground: '#1C4654', ground2: '#173947', cloud: '#C8DDE4', tree: ['#1B4E59', '#28656A', '#143E4B'] },
    summer: { sky0: '#0E2843', sky1: '#315A77', far: '#1C4259', mid: '#16364D', shore: '#194450', water0: '#235A7A', water1: '#123553', ground: '#17424F', ground2: '#123542', cloud: '#C7E2ED', tree: ['#174957', '#27676C', '#103A49'] },
    autumn: { sky0: '#202B42', sky1: '#5D606B', far: '#364356', mid: '#2C394A', shore: '#29454D', water0: '#315B71', water1: '#18374C', ground: '#29414B', ground2: '#1D3540', cloud: '#DCD8D5', tree: ['#3F5157', '#52645E', '#2C414B'] },
    winter: { sky0: '#1C314A', sky1: '#536E82', far: '#365464', mid: '#2A495B', shore: '#305666', water0: '#396882', water1: '#1F425B', ground: '#325463', ground2: '#244654', cloud: '#E0ECF1', tree: ['#234B5C', '#325E6C', '#183B4D'] }
  };
  function scenePalette(cfg) {
    if (cfg.time !== 'night') return SCENE_SEA[cfg.season] || SCENE_SEA.spring;
    var n = SCENE_NIGHT[cfg.season] || SCENE_NIGHT.spring, r = {};
    for (var k in n) r[k] = n[k];
    return r;
  }
  function cloud(cx, cy, sc, fill, opacity) {
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + sc + ')" fill="' + fill + '" opacity="' + opacity + '"><ellipse cx="0" cy="16" rx="64" ry="21"/><circle cx="-26" cy="1" r="22"/><circle cx="3" cy="-11" r="28"/><circle cx="31" cy="2" r="21"/></g>';
  }
  function artPiece(id, cfg, pos, extraClass) {
    var sub = {}; for (var k in cfg) sub[k] = cfg[k]; sub.embedded = true;
    var raw = builders[id](sub);
    var open = '<svg x="' + (-pos.w / 2).toFixed(2) + '" y="' + (-pos.h / 2).toFixed(2) + '" width="' + pos.w + '" height="' + pos.h + '" ';
    return '<g class="sc-building ' + extraClass + '" data-building="' + id + '" transform="translate(' + pos.x + ' ' + pos.y + ') rotate(' + (pos.r || 0) + ')">' + raw.replace('<svg ', open) + '</g>';
  }

  // 全图：cfg {season,time,weather}; placed {id:true}; selected id 用于剪影呼吸
  function scene(cfg, placed, selected, layout) {
    cfg = cfg || { season: 'spring', time: 'day', weather: 'sunny' };
    placed = placed || {};
    var p = scenePalette(cfg), night = cfg.time === 'night', rain = cfg.weather === 'rain';
    // v17：每处风物可在场景内自由移动 / 缩放 / 旋转；未改动时沿用 POS 的初始站位。
    function scPos(id) {
      var base = POS[id], l = layout && layout[id];
      if (!l) return base;
      return { x: l.x, y: l.y, w: base.w * l.scale, h: base.h * l.scale, r: l.rot };
    }
    var skyBottom = night ? p.sky1 : (cfg.season === 'spring' ? '#D6EFF0' : p.sky1);
    var cloudFill = night ? p.cloud : p.cloud, cloudOp = night ? .13 : .9;
    var orbX = 846, orbY = 86, orbR = night ? 37 : 46;
    var inner = '<defs>' +
      '<linearGradient id="scv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky0 + '"/><stop offset=".68" stop-color="' + skyBottom + '"/><stop offset="1" stop-color="' + (night ? p.sky1 : p.sky1) + '"/></linearGradient>' +
      '<linearGradient id="scv-water" x1="0" y1="338" x2="0" y2="580" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + p.water0 + '"/><stop offset="1" stop-color="' + p.water1 + '"/></linearGradient>' +
      '<radialGradient id="scv-orb-halo" cx="' + orbX + '" cy="' + orbY + '" r="132" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + (night ? '#FFF1B3' : '#FFF1B3') + '" stop-opacity="' + (night ? '.42' : '.7') + '"/><stop offset="1" stop-color="#FFF1B3" stop-opacity="0"/></radialGradient>' +
      '<filter id="scv-reflection-blur" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="1.15"/></filter>' +
      '<clipPath id="scv-reflection-clip"><rect x="0" y="358" width="940" height="222"/></clipPath>' +
      '</defs>';
    // 天空、星月日光、云 — 所有景物都在同一张 940×580 画布
    inner += '<rect width="940" height="580" fill="url(#scv-sky)"/>';
    inner += '<circle cx="' + orbX + '" cy="' + orbY + '" r="132" fill="url(#scv-orb-halo)"/>';
    if (night) {
      inner += '<circle cx="' + orbX + '" cy="' + orbY + '" r="' + orbR + '" fill="#FFF0BE"/><circle cx="' + orbX + '" cy="' + orbY + '" r="' + orbR + '" fill="none" stroke="#FFF9DD" stroke-width="1.5" opacity=".7"/>';
      inner += '<circle cx="' + (orbX - 13) + '" cy="' + (orbY - 9) + '" r="8" fill="#E8D89E" opacity=".28"/><circle cx="' + (orbX + 12) + '" cy="' + (orbY + 14) + '" r="5" fill="#E8D89E" opacity=".22"/>';
      var stars = [[70, 56, 2], [132, 134, 1.5], [228, 76, 1.6], [328, 108, 2], [418, 50, 1.4], [506, 142, 1.8], [580, 73, 1.3], [667, 123, 2], [713, 48, 1.3], [898, 186, 1.8], [125, 222, 1.4], [372, 192, 1.3], [899, 46, 1.5], [48, 154, 1.3]];
      inner += '<g fill="#FFF7D3" opacity="' + (rain ? '.4' : '.9') + '">'; for (var si = 0; si < stars.length; si++) inner += '<circle cx="' + stars[si][0] + '" cy="' + stars[si][1] + '" r="' + stars[si][2] + '"/>'; inner += '</g>';
    } else {
      inner += '<circle cx="' + orbX + '" cy="' + orbY + '" r="' + orbR + '" fill="' + p.sun + '"/><circle cx="' + orbX + '" cy="' + orbY + '" r="' + (orbR + 8) + '" fill="none" stroke="#FFF8D8" stroke-width="1.5" opacity=".45"/>';
    }
    inner += cloud(132, 122, 1.02, cloudFill, cloudOp) + cloud(376, 82, .68, cloudFill, cloudOp) + cloud(640, 139, .55, cloudFill, cloudOp);
    // 远景山群（含右上角托起楞伽塔的高峰）
    inner += '<path d="M0 309 C72 279 128 266 196 290 C262 255 331 231 405 270 C468 252 534 255 596 279 C640 249 671 226 709 212 C745 188 781 197 811 226 C849 236 894 250 940 273 L940 366 L0 366 Z" fill="' + p.far + '"/>';
    if (night) inner += '<path d="M0 308 C116 274 198 288 277 286 M596 278 C660 233 709 211 760 205 C803 211 860 241 923 263" fill="none" stroke="#79A4B4" stroke-width="2" opacity=".23"/>';
    if (!night && cfg.season === 'winter') inner += '<path d="M617 266 C656 234 692 207 738 195 C772 199 798 211 821 231" fill="none" stroke="#F8FBFC" stroke-width="6" opacity=".76" stroke-linecap="round"/>';
    // 近一层山脊，颜色与塔身自带的小山基座一致，让塔像从山里长出来
    inner += '<path d="M0 339 C85 319 169 316 250 334 C321 315 407 304 482 326 C564 308 634 314 701 330 C757 297 811 290 857 319 C891 310 919 317 940 322 L940 392 L0 392 Z" fill="' + p.mid + '"/>';
    // 湖面
    inner += '<rect x="0" y="339" width="940" height="241" fill="url(#scv-water)"/>';
    // 日光 / 月光的湖面亮影
    var glint = night ? '#FFE9A7' : (cfg.season === 'autumn' ? '#FFE1A0' : '#FFF8D8');
    inner += '<g fill="' + glint + '" opacity="' + (night ? '.22' : '.43') + '">';
    for (var g = 0; g < 7; g++) inner += '<ellipse cx="' + (orbX - g * 1.4) + '" cy="' + (377 + g * 18) + '" rx="' + (53 - g * 4.4) + '" ry="' + (4.2 - g * .25) + '"/>';
    inner += '</g>';
    // 对岸浅绿岸线
    inner += '<path d="M0 357 C108 341 218 343 320 354 C390 341 464 338 551 348 C642 341 724 350 803 356 C852 349 903 347 940 351 L940 390 C823 377 741 376 658 383 C560 367 471 372 380 384 C260 368 141 380 0 393 Z" fill="' + p.shore + '"/>';
    if (night) inner += '<path d="M81 366 C168 357 240 359 308 367 M642 360 C726 358 790 369 853 368" fill="none" stroke="#6D9CA7" stroke-width="2" opacity=".26" stroke-linecap="round"/>';
    // 湖波
    inner += '<g fill="none" stroke="' + (night ? 'rgba(154,211,225,.3)' : 'rgba(238,252,254,.58)') + '" stroke-width="3.2" stroke-linecap="round" opacity="' + (night ? '.75' : '.99') + '">' +
      '<path d="M52 416 q16 -6 32 0 t32 0"/><path d="M286 432 q14 -5 28 0 t28 0"/><path d="M532 376 q12 -5 24 0 t24 0"/><path d="M594 479 q17 -6 34 0 t34 0"/><path d="M360 494 q15 -5 30 0 t30 0"/><path d="M812 500 q13 -5 26 0 t26 0"/><path d="M432 536 q17 -6 34 0 t34 0"/></g>';
    // 近处左岸：小墙、垂柳扎根的坡地
    inner += '<path d="M0 442 C54 418 118 407 182 417 C246 428 303 470 365 580 L0 580 Z" fill="' + p.ground + '"/>';
    inner += '<path d="M0 500 C75 471 164 491 238 580 L0 580 Z" fill="' + p.ground2 + '"/>';
    // 右下近岸：把斜桥的近端接到城楼所在的对岸地景
    inner += '<path d="M684 580 C689 520 713 475 761 448 C805 432 879 432 940 443 L940 580 Z" fill="' + p.ground + '"/>';
    inner += '<path d="M759 580 C782 523 846 497 940 506 L940 580 Z" fill="' + p.ground2 + '"/>';
    // 近岸灌木与点景树（属于山水底，不属于六处可点亮建筑）
    var trees = [[44, 460, 27, 0], [83, 442, 20, 1], [28, 489, 24, 2], [68, 492, 15, 0]];
    for (var t = 0; t < trees.length; t++) inner += '<circle cx="' + trees[t][0] + '" cy="' + trees[t][1] + '" r="' + trees[t][2] + '" fill="' + p.tree[trees[t][3]] + '"/>';
    inner += '<ellipse cx="876" cy="510" rx="30" ry="19" fill="' + p.tree[0] + '"/><ellipse cx="913" cy="493" rx="22" ry="15" fill="' + p.tree[1] + '"/><ellipse cx="922" cy="533" rx="23" ry="17" fill="' + p.tree[2] + '"/>';
    if (cfg.season === 'summer') inner += '<g fill="#18876D" opacity=".75"><ellipse cx="304" cy="483" rx="24" ry="8" transform="rotate(-7 304 483)"/><ellipse cx="268" cy="506" rx="17" ry="6" transform="rotate(8 268 506)"/></g><g fill="#F59BB0"><circle cx="310" cy="477" r="4"/><circle cx="268" cy="501" r="3"/></g>';
    if (cfg.season === 'spring' || cfg.season === 'autumn') {
      var accent = cfg.season === 'spring' ? '#F3B4C2' : '#EA9846', dots = cfg.season === 'spring' ? [[112, 266], [223, 237], [350, 172], [461, 225], [608, 255], [728, 168], [54, 220]] : [[104, 209], [238, 180], [411, 217], [579, 152], [652, 238], [752, 157], [42, 272], [480, 441]];
      inner += '<g fill="' + accent + '" opacity=".86">'; for (var d = 0; d < dots.length; d++) inner += '<ellipse cx="' + dots[d][0] + '" cy="' + dots[d][1] + '" rx="' + (4 + d % 2) + '" ry="2.6" transform="rotate(' + (d * 27) + ' ' + dots[d][0] + ' ' + dots[d][1] + ')"/>'; inner += '</g>';
    }
    if (cfg.season === 'winter') {
      var snow = [[130, 215], [197, 292], [282, 152], [365, 244], [468, 180], [566, 202], [630, 71], [704, 153], [887, 228], [48, 283], [320, 276], [480, 520], [592, 447]];
      inner += '<g fill="#FFFFFF" opacity=".87">'; for (var s = 0; s < snow.length; s++) inner += '<circle cx="' + snow[s][0] + '" cy="' + snow[s][1] + '" r="' + (2 + s % 2) + '"/>'; inner += '</g>';
      inner += '<path d="M0 442 C54 418 118 407 182 417" fill="none" stroke="#FFFEFF" stroke-width="3.5" opacity=".55" stroke-linecap="round"/><path d="M684 580 C689 520 713 475 761 448" fill="none" stroke="#FFFEFF" stroke-width="3.2" opacity=".55" stroke-linecap="round"/>';
    }
    // 图书馆在水面的倒影：用同一个几何图书馆镜像，裁剪到水面，再轻轻虚化。
    // 未点亮图书馆时只有它的空白剪影，不显示彩色倒影；点亮后才一起出现。
    if (placed.lib) {
      inner += '<g clip-path="url(#scv-reflection-clip)" opacity="' + (night ? '.33' : (rain ? '.19' : '.24')) + '" filter="url(#scv-reflection-blur)">' +
        '<g transform="translate(0 720) scale(1 -1)">' + artPiece('lib', cfg, scPos('lib'), 'is-reflection') + '</g></g>';
    }
    // 六处建筑：同一张 SVG 内的分组。未点亮 → is-silhouette；点亮 → is-lit。
    // 叠放次序就是景深：对岸书房 → 右上塔 → 右岸城/门 → 湖面斜桥 → 墙后垂柳 → 最前的小墙。
    var order = ['lib', 'pagoda', 'gate', 'bridge', 'lake', 'window8'];
    for (var b = 0; b < order.length; b++) {
      var id = order[b], lit = !!placed[id];
      var cls = lit ? 'is-lit' : 'is-silhouette';
      if (!lit && selected === id) cls += ' is-target';
      inner += artPiece(id, cfg, scPos(id), cls);
    }
    // 雨天：雨丝是整幅场景最上层，既落在山湖上，也落在建筑前后。
    if (rain) {
      var seed = 73; function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
      inner += '<g fill="none" stroke="' + (night ? 'rgba(205,232,244,.37)' : 'rgba(255,255,255,.67)') + '" stroke-width="1.5" stroke-linecap="round">';
      for (var ri = 0; ri < 78; ri++) { var rx = rnd() * 1040 - 40, ry = rnd() * 590 - 30, rl = 11 + rnd() * 20; inner += '<path d="M' + rx.toFixed(1) + ' ' + ry.toFixed(1) + ' l' + (-rl * .29).toFixed(1) + ' ' + rl.toFixed(1) + '" opacity="' + (.38 + rnd() * .5).toFixed(2) + '"/>'; }
      inner += '</g><g fill="none" stroke="' + (night ? 'rgba(207,235,245,.34)' : 'rgba(245,254,255,.72)') + '" stroke-width="1.6"><ellipse cx="523" cy="457" rx="25" ry="6"/><ellipse cx="610" cy="484" rx="18" ry="4"/><ellipse cx="343" cy="463" rx="17" ry="4"/></g>';
    }
    return '<svg class="sc-unified-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 580" preserveAspectRatio="xMidYMid slice" role="img" aria-label="城院几何山水：山群、湖面、左下小墙花窗、墙后垂柳、对岸图书馆与水中倒影、远山月下宝塔、斜跨右侧湖面的行春桥、最右岸城市与融城之门">' + inner + '</svg>';
  }
  function svg(id, cfg) {
    cfg = cfg || { season: 'spring', time: 'day', weather: 'sunny' };
    return builders[id] ? builders[id](cfg) : '';
  }
  window.SCENERY_ART = { POS: POS, svg: svg, scene: scene };
})();
