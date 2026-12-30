/* =====================================================================
   翠微有信 · 可收集的城院文化手账（v44 · 手机直立文字编辑层 · 明信片DIY · 会话进度）
   五章：封面 / 校园风景拼贴 / 四时窗景 / 文化建设 / 贴纸明信片 DIY
   核心闭环：互动 → 获得收集物弹窗 → 三类背包 → 明信片自由拼贴 → 保存 PNG
   ===================================================================== */
(function () {
  'use strict';
  var F = window.FLAT || {};
  if (!F.ICONS || !F.SCENERY || !F.WINDOWS || !F.CULTURE) return;
  var SCENERY_ART = window.SCENERY_ART || null;
  var CULTURE_POSTERS = window.CULTURE_POSTERS || {};
  var SFX = window.CUIHUI_SFX || { play: function () {} };
  var GACHA = window.CUIHUI_GACHA || null;
  var GACHA_STYLE_DATA = window.GACHA_STYLE_DATA || { purple: {}, gold: {} };
  function sound(name) { try { SFX.play(name); } catch (e) {} }
  // v23 · 仅手机/触屏设备调用 Vibration API；桌面即使暴露 navigator.vibrate 也不会震动
  function haptic(pattern) {
    try {
      var touch = (navigator.maxTouchPoints || 0) > 0 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      if (!touch || typeof navigator.vibrate !== 'function') return false;
      return navigator.vibrate(pattern);
    } catch (e) { return false; }
  }
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var BOX_W = 1440, BOX_H = 810, PC_W = 800, PC_H = 500;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var EMBED = (window.self !== window.top) || /[?&]from=map\b/.test(location.search);
  var artboard = $('#artboard'), stage = $('#stage'), wipeEl = $('#wipe'), toastEl = $('#toast');
  if (artboard && !artboard.querySelector('.v34-bg-conveyor')) { var bgConveyor = document.createElement('div'); bgConveyor.className = 'v34-bg-conveyor'; bgConveyor.setAttribute('aria-hidden', 'true'); artboard.insertBefore(bgConveyor, artboard.firstChild); }
  var rewardLayer = $('#rewardLayer'), bagLayer = $('#bagLayer'), imageModal = $('#imageModal');
  var introEl = $('#intro'), destLayer = $('#destLayer'), tourLayer = $('#tourLayer');
  var pcSvg = $('#pcSvg');
  var toastTimer = null, bagCloseTimer = null, currentReward = null, currentScale = 1;

  var TITLES = { cover: '00 / 封面', scenery: '01 / 校园风景', windows: '02 / 四时窗景', culture: '03 / 文化建设', postcard: '04 / 贴纸明信片' };
  var HINTS = {
    cover: '点按信封上的火漆印，拆开这封城院来信',
    scenery: '点选下方图签 → 点/拖动剪影点亮 → 任意拖动风物，白色手柄缩放、圆柄旋转 → 调四季天气后保存',
    windows: '四幅动态窗画：按住剪刀沿圆窗外圈的若隐若现虚线，顺时针滑动一周剪下窗景，收下火漆印',
    culture: '点选文化徽章 → 点对应虚线圆；完成五项收齐十枚文化贴纸',
    postcard: '打开背包选素材，拖一拖、转一转，DIY 一张你的翠微明信片'
  };
  var PAGE_ORDER = ['scenery', 'windows', 'culture', 'postcard'];

  // ---------- 收集物数据 ----------
  var STICKER_INFO = {
    drum: { name: '堂鼓', w: 268, h: 438 },
    stage: { name: '昆曲戏台', w: 440, h: 353 },
    'opera-pink': { name: '粉墨旦角', w: 197, h: 450 },
    'opera-blue': { name: '青衫老生', w: 222, h: 450 },
    'opera-mint': { name: '水袖小生', w: 192, h: 450 },
    'opera-red': { name: '朱衣将相', w: 197, h: 450 },
    pipa: { name: '琵琶', w: 203, h: 440 },
    musician: { name: '琴师', w: 334, h: 440 },
    guzheng: { name: '古筝', w: 355, h: 440 },
    melody: { name: '曲韵流云', w: 440, h: 170 }
  };
  var STICKERS = Object.keys(STICKER_INFO).map(function (id) {
    var o = STICKER_INFO[id];
    return { id: id, name: o.name, w: o.w, h: o.h, img: 'assets/img/culture-stickers/' + id + '.png' };
  });
  // v28：用户新提供的四款金品质贴纸（只从金色品质抽出，不再使用旧贴纸换色金款）
  var GOLD_DIMS = { 'gilt-fan': [371, 888], 'gilt-hat': [444, 934], 'gilt-scholar': [378, 920], 'gilt-general': [403, 967] };
  // v48：金辉贴纸改用已存在的同名外置WebP（与旧内嵌字节一致），避免首屏重复加载base64。
  var GOLD_FILE = { 'gilt-fan': 'gold-sticker-1.webp', 'gilt-hat': 'gold-sticker-2.webp', 'gilt-scholar': 'gold-sticker-3.webp', 'gilt-general': 'gold-sticker-4.webp' };
  (window.GACHA_GOLD_STICKERS || []).forEach(function (o) {
    var d = GOLD_DIMS[o.id] || [400, 930], goldArt = window.GACHA_STYLE_DATA && window.GACHA_STYLE_DATA.gold && window.GACHA_STYLE_DATA.gold[o.id];
    STICKERS.push({ id: o.id, name: o.name, w: d[0], h: d[1], img: goldArt || ('assets/img/gacha/' + (GOLD_FILE[o.id] || 'gold-sticker-1.webp')), goldOnly: true });
  });
  var STICKER_BY_ID = {};
  STICKERS.forEach(function (s) { STICKER_BY_ID[s.id] = s; });
  var CULTURE_REWARDS = {
    heritage: ['drum', 'stage'],
    kunqu: ['opera-pink', 'opera-blue', 'opera-mint', 'opera-red'],
    pingtan: ['pipa', 'musician'],
    academy: ['guzheng'],
    cityclass: ['melody']
  };
  var CULTURE_BY_ID = {}, WINDOW_BY_ID = {};
  F.CULTURE.forEach(function (c) { CULTURE_BY_ID[c.id] = c; });
  F.WINDOWS.forEach(function (w) { WINDOW_BY_ID[w.id] = w; });

  // v15：透明底几何插画（scenery-art.js）；window8 → 左下角“一面小墙 + 镂空花窗”
  var SC_ART = SCENERY_ART ? SCENERY_ART.POS : {};
  var ENV_OPTIONS = {
    season: [['spring', '春'], ['summer', '夏'], ['autumn', '秋'], ['winter', '冬']],
    time: [['day', '白天'], ['night', '夜晚']],
    weather: [['sunny', '晴天'], ['rain', '雨天']]
  };
  var ENV_LABEL = {
    season: { spring: '春', summer: '夏', autumn: '秋', winter: '冬' },
    time: { day: '白天', night: '夜晚' },
    weather: { sunny: '晴天', rain: '雨天' }
  };
  var SEAL_PAL = {
    spring: ['#C95545', '#8C2F28', '#F8D9A2', '#5F1D19'],
    summer: ['#D98A42', '#934B23', '#FFE6B0', '#63301A'],
    autumn: ['#BE5935', '#7E311E', '#F8D58B', '#572014'],
    winter: ['#4B7D9F', '#214963', '#DDF2F7', '#153548']
  };

  var state = {
    page: 'cover', busy: false, gateDismissed: false, coverStamped: false, coverOpening: false,
    scenery: { placed: {}, selected: null, season: 'spring', time: 'day', weather: 'sunny', saved: [], boardSeq: 0, layout: {} },
    windows: { done: {}, active: 'spring', cut: {} },
    culture: { done: {}, selected: null, current: 0 },
    postcard: { backgroundId: null, items: [], selected: null, seq: 0, savedOnce: false, sealId: null, bagTab: 'stickers' },
    bagTab: 'boards', bagPreferred: null, destOpen: false, tourOpen: null, bagClosing: false
  };
  // v39：内容进度仅存 sessionStorage。自动刷新/F5保留当前标签页进度；关闭标签重开时浏览器自动清空全部使用痕迹。
  var APP_PROGRESS_KEY = 'cyyx-progress-app-v39', appProgressSaved = '';
  function appProgressPayload() { return { v: 39, scenery: state.scenery, windows: state.windows, culture: state.culture, postcard: state.postcard, coverStamped: state.coverStamped, gateDismissed: state.gateDismissed, bagTab: state.bagTab, gacha: GACHA && GACHA._state ? GACHA._state : null }; }
  function saveAppProgress() { try { var raw = JSON.stringify(appProgressPayload()); if (raw === appProgressSaved) return; sessionStorage.setItem(APP_PROGRESS_KEY, raw); appProgressSaved = raw; } catch (e) {} }
  function restoreAppProgress() {
    try {
      var d = JSON.parse(sessionStorage.getItem(APP_PROGRESS_KEY) || 'null'); if (!d || d.v !== 39) return;
      function merge(key, obj) { if (obj && typeof obj === 'object' && !Array.isArray(obj)) Object.keys(obj).forEach(function (k) { if (k in state[key]) state[key][k] = obj[k]; }); }
      merge('scenery', d.scenery); merge('windows', d.windows); merge('culture', d.culture); merge('postcard', d.postcard);
      state.scenery.selected = null; state.culture.selected = null;
      if (typeof d.coverStamped === 'boolean') state.coverStamped = d.coverStamped;
      if (typeof d.gateDismissed === 'boolean') state.gateDismissed = d.gateDismissed;
      if (typeof d.bagTab === 'string') state.bagTab = d.bagTab;
      if (d.gacha && GACHA && GACHA._state) Object.keys(d.gacha).forEach(function (k) { if (k in GACHA._state && d.gacha[k] !== null && typeof d.gacha[k] !== 'undefined') GACHA._state[k] = d.gacha[k]; });
      appProgressSaved = JSON.stringify(appProgressPayload());
    } catch (e) {}
  }
  restoreAppProgress();
  // v26 · 抽卡款式/翠微币的桥接辅助
  function chosenStyle(kind, id) { return GACHA ? GACHA.chosenStyle(kind, id) : 'blue'; }
  function qualityShort(q) { return q === 'purple' ? '光泽款' : (q === 'gold' ? '金辉款' : (q === 'rainbow' ? '稀有款' : '普通款')); }
  function flyCoinsToGacha(count) {
    if (reduceMotion || !count) return;
    var pack = document.getElementById('gachaEntry'); if (!pack) return;
    var tr = pack.getBoundingClientRect(), modal = currentReward ? rewardLayer.getBoundingClientRect() : null;
    var sx = modal ? modal.left + modal.width * .5 : innerWidth * .54, sy = modal ? modal.top + modal.height * .42 : innerHeight * .43;
    var n = Math.max(1, Math.min(8, count)); try { sound('coinToss'); } catch (e) {}
    for (var i = 0; i < n; i++) {
      (function (i) {
        setTimeout(function () {
          var img = document.createElement('img'); img.className = 'v33-coin-toss'; img.src = 'assets/img/coin/cuiwei-coin.webp'; img.alt = ''; document.body.appendChild(img);
          var dx = tr.left + tr.width * .17 - sx, dy = tr.top + tr.height * .52 - sy;
          var a; try { a = img.animate([
            { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(.52) rotate(0deg)', opacity: 0 },
            { transform: 'translate(' + (sx + dx * .3) + 'px,' + (sy + dy * .28 - 150) + 'px) scale(1.05) rotate(110deg)', opacity: 1, offset: .3 },
            { transform: 'translate(' + (sx + dx * .72) + 'px,' + (sy + dy * .64 - 190) + 'px) scale(.96) rotate(260deg)', opacity: 1, offset: .64 },
            { transform: 'translate(' + (sx + dx) + 'px,' + (sy + dy) + 'px) scale(.34) rotate(420deg)', opacity: .85 }
          ], { duration: 820, delay: i * 85, easing: 'cubic-bezier(.28,.12,.42,.95)', fill: 'forwards' }); } catch (e) {}
          function done() { img.remove(); try { sound('coinDrop'); } catch (e) {} pack.classList.remove('v33-coin-hit'); void pack.offsetWidth; pack.classList.add('v33-coin-hit'); setTimeout(function () { pack.classList.remove('v33-coin-hit'); }, 520); }
          if (a) a.onfinish = done; else setTimeout(done, 100);
        }, i * 130);
      })(i);
    }
  }
  function awardCoins(n, source) {
    if (!GACHA || !GACHA.addCoins) return 0;
    var before = GACHA.coins(), after = GACHA.addCoins(n);
    if (after > before) { haptic(8); flyCoinsToGacha(after - before); }
    return after - before;
  }
  function styleSwitches(kind, id) {
    if (!GACHA) return '';
    var got = GACHA.ownedStyles(kind, id), cur = chosenStyle(kind, id);
    if (got.length < 2) return '<div class="bag-styles"><span class="style-chip is-active style-' + cur + '">' + qualityShort(cur) + '</span></div>';
    return '<div class="bag-styles" role="group" aria-label="更换收藏的款式品质">' + got.map(function (q) {
      return '<button class="style-chip style-' + q + (q === cur ? ' is-active' : '') + '" type="button" data-bag-style="' + q + '" data-style-kind="' + kind + '" data-style-id="' + id + '" aria-pressed="' + (q === cur ? 'true' : 'false') + '">' + qualityShort(q) + '</button>';
    }).join('') + '</div>';
  }
  var RARE_BGS = [
    { id: 'rare1', name: '稀有背景板 · 烟水芳华', label: '烟水芳华', sub: '青绿山水 · 昆曲群芳', quality: 'gold', gachaGold: true, img: (window.GACHA_RARE_DATA && window.GACHA_RARE_DATA.rare1) || 'assets/img/gacha/rare-background-1.webp' },
    { id: 'rare2', name: '稀有背景板 · 梨园惊鸿', label: '梨园惊鸿', sub: '墨金戏台 · 梨园群像', img: (window.GACHA_RARE_DATA && window.GACHA_RARE_DATA.rare2) || 'assets/img/gacha/rare-background-2.webp' },
    { id: 'rare3', name: '稀有背景板 · 春庭芳信', label: '春庭芳信', sub: '烟雨楼阁 · 牡丹游园', img: (window.GACHA_RARE_DATA && window.GACHA_RARE_DATA.rare3) || 'assets/img/gacha/rare-background-3.webp' }
  ];
  var RARE_SEALS = [
    { id: 'rareSeal1', name: '稀有火漆印 · 朱衣惊鸿', label: '朱衣惊鸿', sub: '黑金朱砂 · 戏曲侧影', img: 'assets/img/seal-frames/rare/rareSeal1.webp' },
    { id: 'rareSeal2', name: '稀有火漆印 · 粉墨游园', label: '粉墨游园', sub: '青山轻扇 · 花旦回眸', img: 'assets/img/seal-frames/rare/rareSeal2.webp' }
  ];
  // v33 用户新给的八枚圆形火漆印。3/4/6/8由校园地图翠微君掉出；5/7/9/10作为金色品质进入卡包金光池。
  var MAP_SEAL_DEFS = [
    { id: 'seal3', label: '花信同欢', sub: '翠微君 · 欢欣雀跃', source: 'map' },
    { id: 'seal4', label: '花间甜语', sub: '翠微君 · 春花浅笑', source: 'map' },
    { id: 'seal5', label: '惊鸿一瞥', sub: '红妆回眸 · 水袖初转', source: 'gold' },
    { id: 'seal6', label: '清风扇语', sub: '金榜少年 · 轻摇折扇', source: 'map' },
    { id: 'seal7', label: '朱袍指路', sub: '朱衣明堂 · 指点前程', source: 'gold' },
    { id: 'seal8', label: '托腮听春', sub: '青衫少年 · 静候花期', source: 'map' },
    { id: 'seal9', label: '凝思藏锋', sub: '玄衣谋士 · 抚须凝神', source: 'gold' },
    { id: 'seal10', label: '春风得意', sub: '昆曲新声 · 含笑展扇', source: 'gold' }
  ];
  var TREASURE_SEALS = MAP_SEAL_DEFS.map(function (r) {
    return { id: r.id, name: '金辉火漆印 · ' + r.label, label: r.label, sub: r.sub, quality: 'gold', source: r.source, gachaGold: r.source === 'gold', img: 'assets/img/seal-frames/gold/gold-seal-' + r.id.slice(4) + '.webp' };
  });
  var MAP_BOARD4 = { id: 'board4', name: '背景板4 · 荷风同舟', label: '荷风同舟', sub: '三杰泛舟 · 夏荷满湖', quality: 'gold', mapOnly: true, img: 'assets/img/map-rewards/board-4.webp' };
  // v36：将翠微君掉落的5件素材内嵌为WebP data URI。收藏、背包、明信片与导出PNG共用同一份内嵌素材，避免SVG序列化后外部相对href丢失。
  (function () { var md = window.CUIHUI_MAP_REWARD_ASSETS || {}; TREASURE_SEALS.forEach(function (r) { if (md[r.id]) r.img = md[r.id]; }); if (md.board4) MAP_BOARD4.img = md.board4; })();
  // v41：八枚金色品质火漆印统一用鎏金八瓣花口边框；朱衣惊鸿/粉墨游园各用专属边框，内嵌data URI确保live SVG与PNG导出一致。
  (function () { var fd = window.CUIHUI_SEAL_FRAME_DATA || {}; RARE_SEALS.concat(TREASURE_SEALS).forEach(function (r) { if (fd[r.id]) r.img = fd[r.id]; }); })();
  var MAP_REWARD_IDS = ['seal3', 'seal4', 'seal6', 'seal8', 'board4'];
  function rareBg(id) { return RARE_BGS.filter(function (r) { return r.id === id; })[0] || null; }
  function rareSealById(id) { return RARE_SEALS.concat(TREASURE_SEALS).filter(function (r) { return r.id === id; })[0] || null; }
  // v29：保存明信片左下角固定网站二维码 + 右侧半透明网站名称/标语（brand-assets.js内嵌用户原QR）
  var BRAND = window.CUIHUI_BRAND_DATA || { siteName: '翠微有信', slogan: '把校园的风景与文脉，贴成一封可以寄走的信。', sloganLines: ['把校园的风景与文脉，', '贴成一封可以寄走的信。'], qr: 'assets/img/postcard-qr.png' };

  // ---------- 小工具 ----------
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2700);
  }
  function wiggle(el) {
    if (!el) return;
    sound('wrong');
    el.classList.remove('is-wrong'); void el.offsetWidth; el.classList.add('is-wrong');
    setTimeout(function () { el.classList.remove('is-wrong'); }, 420);
  }
  function fitStage() {
    // v44：手机专用文字编辑器打开期间锁定画板变换，系统键盘引起的可视高度变化只作用于编辑层，不挤压/缩放/旋转后面的网页。
    if (document.body.classList.contains('pc-mobile-editing')) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    // v24 手机竖屏：用 CSS 将整块 16:9 画板顺时针旋转90°，在竖屏视口里模拟横屏（无需开系统旋转）
    var portraitBoard = vw <= 620 && vh > vw * 1.05;
    var mobileLandscape = vw <= 960 && vw > vh && vh < 620;
    document.body.classList.toggle('is-mobile-landscape', mobileLandscape);
    document.body.classList.toggle('is-portrait-board', portraitBoard);
    document.body.classList.remove('show-gate');
    var s, ox, oy, rotated = false;
    if (mobileLandscape) {
      s = vw / BOX_W; ox = 0; oy = 0;
      stage.style.width = '100%'; stage.style.height = Math.ceil(BOX_H * s) + 'px'; stage.style.bottom = 'auto';
    } else {
      stage.style.width = ''; stage.style.height = ''; stage.style.bottom = '';
      if (portraitBoard) {
        // 旋转90°后画板的视觉宽高变成 BOX_H×s、BOX_W×s；取“旋转后仍完整放入竖屏”的等比缩放
        s = Math.min(vw / BOX_H, vh / BOX_W); rotated = true;
        // 先scale→绕左上角rotate90(顺时针)→translate到竖屏视口中心
        ox = vw / 2 + BOX_H * s / 2; oy = vh / 2 - BOX_W * s / 2;
      } else {
        s = Math.min(vw / BOX_W, vh / BOX_H);
        ox = (vw - BOX_W * s) / 2; oy = (vh - BOX_H * s) / 2;
      }
    }
    currentScale = s;
    // v43：手机横屏的画板可视高度是 100vh（不是整块 810px 逻辑画板）；给引导卡片提供在可见区域居中的位移。
    if (mobileLandscape) artboard.style.setProperty('--tour-shift', ((vh / s - BOX_H) / 2).toFixed(2) + 'px'); else artboard.style.removeProperty('--tour-shift');
    // v46：手机横屏时可见高度是100vh，而画板逻辑高810px；首页右下角声明图标距底需加上被视口裁去的下部高度，保证初始可见。
    if (mobileLandscape) artboard.style.setProperty('--cover-notice-bottom', (Math.max(0, BOX_H - Math.min(BOX_H, vh / s)) + 18 / s).toFixed(2) + 'px'); else artboard.style.removeProperty('--cover-notice-bottom');
    artboard.style.transform = 'translate(' + ox.toFixed(2) + 'px,' + oy.toFixed(2) + 'px) ' + (rotated ? 'rotate(90deg) ' : '') + 'scale(' + s.toFixed(4) + ')';
  }
  // 屏幕(clientX/Y) → 画板内部逻辑坐标(1440×810)。竖屏画板顺时针旋转90°，因此两轴互换并取反一轴。
  function clientToArt(clientX, clientY) {
    var r = artboard.getBoundingClientRect(), s = currentScale || 1;
    if (document.body.classList.contains('is-portrait-board')) return { x: (clientY - r.top) / s, y: (r.right - clientX) / s };
    return { x: (clientX - r.left) / s, y: (clientY - r.top) / s };
  }
  function popBurst(target) {
    if (reduceMotion || !target) return;
    var r = target.getBoundingClientRect(), pt = clientToArt(r.left + r.width / 2, r.top + r.height / 2);
    var x = pt.x, y = pt.y;
    var host = document.createElement('div');
    host.style.cssText = 'position:absolute;left:' + x + 'px;top:' + y + 'px;width:0;height:0;z-index:88;pointer-events:none;';
    artboard.appendChild(host);
    var colors = ['#E8A33D', '#2064A9', '#4D957C', '#A63C31', '#FFFDF6', '#F0B24A', '#CDEBEA'];
    for (var i = 0; i < 16; i++) {
      var bit = document.createElement('i'); bit.className = 'confetti-bit';
      bit.style.cssText = 'position:absolute;left:-5px;top:-5px;width:' + (5 + (i % 4)) + 'px;height:' + (7 + (i % 3)) + 'px;background:' + colors[i % colors.length] + ';border-radius:' + (i % 3 === 0 ? '50%' : '2px') + ';';
      host.appendChild(bit);
      var ang = (Math.PI * 2 * i) / 16 + Math.random() * .35, dist = 52 + Math.random() * 70;
      if (bit.animate) bit.animate([
        { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: 'translate(' + (Math.cos(ang) * dist).toFixed(1) + 'px,' + (Math.sin(ang) * dist).toFixed(1) + 'px) rotate(' + Math.round(100 + Math.random() * 200) + 'deg) scale(.3)', opacity: 0 }
      ], { duration: 640 + Math.random() * 160, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    }
    setTimeout(function () { if (host.parentNode) host.remove(); }, 900);
  }
  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var im = new Image(); im.onload = function () { resolve(im); }; im.onerror = function () { reject(new Error('image load failed')); }; im.src = src;
    });
  }

  // ---------- 收集物派生 / 进度 ----------
  function baseStickerIds() {
    var out = [];
    F.CULTURE.forEach(function (c) { if (state.culture.done[c.id]) out = out.concat(CULTURE_REWARDS[c.id]); });
    return out;
  }
  function baseSealIds() { return F.WINDOWS.filter(function (w) { return !!state.windows.done[w.id]; }).map(function (w) { return w.id; }); }
  // v26：抽卡获得的普通/紫辉/金辉款式也属于已收藏；任务进度仍只看state.*.done
  function ownedStickerIds() {
    var out = baseStickerIds();
    if (GACHA) GACHA.ownedIds('sticker').forEach(function (id) { if (STICKER_BY_ID[id] && out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  function ownedSealIds() {
    var out = baseSealIds();
    if (GACHA) GACHA.ownedIds('seal').forEach(function (id) { if (WINDOW_BY_ID[id] && out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  function ownedTotal() { return state.scenery.saved.length + ownedSealIds().length + ownedStickerIds().length + TREASURE_SEALS.filter(function (r) { return GACHA && GACHA.rareOwned(r.id); }).length + (GACHA && GACHA.rareOwned('board4') ? 1 : 0); }
  function chapterDone(p) {
    if (p === 'scenery') return Object.keys(state.scenery.placed).length === F.SCENERY.length;
    if (p === 'windows') return F.WINDOWS.every(function (w) { return !!state.windows.done[w.id]; });
    if (p === 'culture') return Object.keys(state.culture.done).length === F.CULTURE.length;
    if (p === 'postcard') return state.postcard.savedOnce;
    return false;
  }
  function updateChrome() {
    var total = ownedTotal(), max = 4 + F.WINDOWS.length + STICKERS.length + TREASURE_SEALS.length + 1;
    var bc = $('#bagCount'); if (bc) bc.textContent = total;
    var dp = $('#dockProgress'); if (dp) dp.textContent = '收集物 ' + total + ' / ' + max;
    var bo = $('#bagOwned'); if (bo) bo.textContent = total;
    var tb = $('#tabCountBoards'); if (tb) tb.textContent = state.scenery.saved.length + ' / 4';
    var ts = $('#tabCountSeals'); if (ts) ts.textContent = ownedSealIds().length + ' / 4';
    var tk = $('#tabCountStickers'); if (tk) tk.textContent = ownedStickerIds().length + ' / ' + STICKERS.length;
    var next = null;
    for (var i = 0; i < PAGE_ORDER.length; i++) if (PAGE_ORDER[i] !== state.page && !chapterDone(PAGE_ORDER[i])) { next = PAGE_ORDER[i]; break; }
    $$('#dockNav .ticket').forEach(function (b) {
      var p = b.dataset.goto;
      b.classList.toggle('is-active', p === state.page);
      b.classList.toggle('is-done', chapterDone(p));
      b.classList.toggle('is-next', p === next);
      if (p === state.page) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      var arrow = b.nextElementSibling;
      if (arrow && arrow.classList.contains('step-arrow')) arrow.classList.toggle('is-done', chapterDone(p));
    });
    artboard.dataset.page = state.page;
  }

  // ---------- 页面切换 ----------
  function swapPage(target) {
    $$('.page').forEach(function (p) { p.classList.toggle('is-active', p.dataset.page === target); });
    state.page = target;
    artboard.dataset.page = target;
    if (target === 'scenery') renderScenery();
    if (target === 'windows') renderWindowsProgress();
    if (target === 'culture') renderCulture();
    if (target === 'postcard') renderPostcard();
    if (target === 'cover') renderCoverState();
    updateChrome();
    if (target === 'cover') { closeTour(false); } else { maybeShowTour(target); }
    try { history.replaceState(null, '', '#' + target); } catch (e) {}
    if (document.body.classList.contains('is-mobile-landscape')) { var mv = $('#viewport'); if (mv) mv.scrollTop = 0; }
  }
  function goPage(target) {
    if (!TITLES[target] || target === state.page || state.busy || state.destOpen || state.tourOpen) return;
    var wipeFace = document.querySelector('.wipe-ip img'); if (wipeFace) { var faces = ['ip-boy-happy.webp','ip-boy-wink.webp','ip-boy-wow.webp','ip-girl-happy.webp','ip-girl-wink.webp','ip-girl-wow.webp']; wipeFace.src = 'assets/img/map-ip/' + faces[Math.floor(Math.random() * faces.length)]; }
    sound('page');
    state.scenery.selected = null; state.culture.selected = null;
    if (reduceMotion) { swapPage(target); return; }
    state.busy = true;
    wipeEl.classList.add('is-snap'); wipeEl.classList.remove('is-in', 'is-out');
    void wipeEl.offsetWidth;
    wipeEl.classList.remove('is-snap'); wipeEl.classList.add('is-in');
    setTimeout(function () {
      swapPage(target);
      wipeEl.classList.remove('is-in'); wipeEl.classList.add('is-out');
      setTimeout(function () {
        wipeEl.classList.add('is-snap'); wipeEl.classList.remove('is-out'); wipeEl.classList.remove('is-snap'); state.busy = false;
      }, 420);
    }, 340);
  }
  function pageFromHash() {
    var h = (location.hash || '').replace(/^#/, '');
    return ['cover', 'scenery', 'windows', 'culture', 'postcard'].indexOf(h) >= 0 ? h : null;
  }

  // ---------- 封面 ----------
  function renderCoverState() {
    var env = $('#coverEnv'), btn = $('#startBookBtn');
    if (env) env.classList.toggle('is-open', !!state.coverStamped);
    if (btn) {
      btn.classList.toggle('is-open', !!state.coverStamped);
      btn.setAttribute('aria-expanded', state.coverStamped ? 'true' : 'false');
    }
  }
  function showDestChoice() {
    if (!destLayer || state.destOpen) return;
    state.coverOpening = false; state.destOpen = true;
    destLayer.hidden = false;
    sound('paper');
    var first = destLayer.querySelector('.dest-option');
    if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 80);
  }
  function hideDestChoice(resetCover) {
    if (!destLayer || destLayer.hidden) return;
    destLayer.hidden = true; state.destOpen = false; state.coverOpening = false;
    if (resetCover) { state.coverStamped = false; renderCoverState(); }
  }
  function openCover() {
    if (state.coverOpening || state.destOpen || state.busy) return;
    // v48：用户已明确交互才提前缓冲封面背景音乐，利用拆信动画时间；未交互前不下载。
    if (window.CUIHUI_BGM && window.CUIHUI_BGM.prepare) window.CUIHUI_BGM.prepare();
    var env = $('#coverEnv'), btn = $('#startBookBtn'); if (!env || !btn) return;
    state.coverOpening = true; state.coverStamped = true;
    sound('envelope');
    env.classList.add('is-open'); btn.classList.add('is-pressed');
    btn.setAttribute('aria-expanded', 'true');
    popBurst(btn);
    setTimeout(function () {
      btn.classList.remove('is-pressed');
      showDestChoice();
    }, reduceMotion ? 80 : 920);
  }
  function enterDestination(dest) {
    if ((dest !== 'map' && dest !== 'book') || state.busy) return;
    var route = window.CUIHUI_ROUTE;
    // v23 · 背景音乐只在用户完成“进入文化手账 / 校园地图”的选择后才从0秒开始
    if (window.CUIHUI_BGM && window.CUIHUI_BGM.begin) window.CUIHUI_BGM.begin();
    if (dest === 'book') {
      state.gateDismissed = true; hideDestChoice(false); state.busy = true;
      if (!route) { state.busy = false; goPage('scenery'); return; }
      // v21 · 首页 ↔ 文化手账专属「纸页翻卷」：书页盖住后在同一文档换到风景页，再翻露出新手账
      route.out('book').then(function () {
        swapPage('scenery');
        route.reveal('book').then(function () { state.busy = false; });
      });
      return;
    }
    // v21 · 首页 ↔ 校园地图专属「地图罗盘圆窗」；进入独立页面后继续展开新页面
    state.busy = true; state.gateDismissed = true; hideDestChoice(false);
    if (route) route.navigate('map', 'map.html'); else location.href = 'map.html';
  }

  // v20 · 开场：同一只未开启的信封从上方落到画面中央，再滑到封面右侧；文案逐行出现。
  // 动画直接作用在真实首页的 #coverEnv / .cover-copy 上，最后一帧即正常首页，没有二次切换。
  var introTimers = [], introAnims = [];
  function initIntro() {
    var env = $('#coverEnv'); if (!env) return;
    if (EMBED || reduceMotion || state.page !== 'cover' || pageFromHash() || (window.CUIHUI_ROUTE && window.CUIHUI_ROUTE.incoming)) { document.body.classList.remove('intro-running'); return; }
    document.body.classList.add('intro-running');
    // 读取正常首页布局：禁用浮动后量取真实信封中心（画板逻辑坐标）
    var er = env.getBoundingClientRect(), ep = clientToArt(er.left + er.width / 2, er.top + er.height / 2);
    var finalCx = ep.x, finalCy = ep.y;
    var centerCx = 720, centerCy = 362, dx = centerCx - finalCx, dy = centerCy - finalCy;
    try {
      introAnims.push(env.animate([
        { offset: 0, opacity: 0, transform: 'translate(' + dx + 'px,' + (-finalCy - 330) + 'px) rotate(-8deg) scale(.88)' },
        { offset: .07, opacity: 1, transform: 'translate(' + dx + 'px,' + (-finalCy - 238) + 'px) rotate(-6.5deg) scale(.93)', easing: 'cubic-bezier(.16,.76,.24,1)' },
        { offset: .43, opacity: 1, transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(-2deg) scale(1.018)', easing: 'cubic-bezier(.3,.68,.22,1)' },
        { offset: .52, opacity: 1, transform: 'translate(' + dx + 'px,' + (dy - 10) + 'px) rotate(-1deg) scale(1.012)', easing: 'cubic-bezier(.22,.8,.24,1)' },
        { offset: 1, opacity: 1, transform: 'translate(0px,0px) rotate(0deg) scale(1)' }
      ], { duration: 2780, delay: 70, easing: 'linear', fill: 'both' }));
      $$('.page-cover .cover-copy > *').forEach(function (el, i) {
        introAnims.push(el.animate([
          { opacity: 0, transform: 'translateY(30px)' },
          { opacity: 1, transform: 'translateY(0px)' }
        ], { duration: 700, delay: 2000 + i * 88, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }));
      });
      var tb = $('.topbar');
      if (tb) introAnims.push(tb.animate([{ opacity: 0, transform: 'translateY(-18px)' }, { opacity: 1, transform: 'translateY(0px)' }], { duration: 700, delay: 2300, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }));
    } catch (e) { document.body.classList.remove('intro-running'); return; }
    introTimers.push(setTimeout(function () {
      while (introTimers.length) clearTimeout(introTimers.pop());
      introAnims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); introAnims = [];
      document.body.classList.remove('intro-running');
    }, 70 + 2780 + 360));
  }

  // v19 · 首次进入各章的轻量操作引导（sessionStorage 记忆）
  var TOUR_KEY = 'cyyx-tours-v19';
  var TOURS = {
    scenery: {
      title: '点亮你的第一处风景',
      steps: ['点下方风物图签，再点或拖动画面里的剪影。', '点亮后按住拖动；白柄缩放，圆头旋转。', '拨动左侧渐变开关，调四季、时分与天气；集齐六处后保存背景板。'],
      imgs: ['assets/img/guide/v36/scenery-1.webp', 'assets/img/guide/v36/scenery-2.webp', 'assets/img/guide/v36/scenery-3.webp'],
      alts: ['校园风景操作示意：风物图签与画面剪影位置', '校园风景操作示意：选中剪影的白色缩放柄和圆头旋转柄', '校园风景操作示意：左侧四季、时分、天气开关与保存背景板按钮']
    },
    windows: {
      title: '把四季装进一扇窗',
      steps: ['点左侧的四季窗签，切换中央动态窗画。', '握住窗景外圈起点的小剪刀，沿着若隐若现的虚线顺时针滑一周，把窗景剪下来。', '剪下的窗景会变成圆形火漆印，还可得2枚翠微币；集齐四枚。'],
      imgs: ['assets/img/guide/v36/windows-1.webp', 'assets/img/guide/v36/windows-2.webp', 'assets/img/guide/v36/windows-3.webp'],
      alts: ['四时窗景操作示意：左侧四季窗签与中央窗画', '四时窗景操作示意：窗景外圈虚线、起点小剪刀和顺时针方向', '四时窗景操作示意：剪下的圆形火漆印收藏与翠微币奖励']
    },
    culture: {
      title: '刮开一张文化海报',
      steps: ['左右滑动海报卡片，或点两侧箭头，把想看的转到中间。', '点中间卡片，按住并拖动涂层，刮开 80% 就会露出完整海报。', '静静看一段海报微动效，收下海报和对应的文化贴纸。'],
      imgs: ['assets/img/guide/v36/culture-1.webp', 'assets/img/guide/v36/culture-2.webp', 'assets/img/guide/v36/culture-3.webp'],
      alts: ['文化建设操作示意：左右滑动海报卡片或点两侧箭头', '文化建设操作示意：按住中央海报涂层来回刮开80%', '文化建设操作示意：海报完整呈现后收下对应文化贴纸']
    },
    postcard: {
      title: '拼一张只属于你的明信片',
      steps: ['从左侧「我的背包」点选或拖入贴纸；从右侧上方选择默认文字纸条加入明信片。', '点选元素后拖动；白柄缩放、圆头旋转，编辑条可置顶或删除。', '在右侧上方编辑文字、下方换底图或保存 PNG；还能在右下把当前搭配存为拼贴方案（最多3个）。'],
      imgs: ['assets/img/guide/v36/postcard-1.webp', 'assets/img/guide/v36/postcard-2.webp', 'assets/img/guide/v36/postcard-3.webp'],
      alts: ['贴纸明信片操作示意：左侧我的背包素材与右侧上方默认文字纸条', '贴纸明信片操作示意：画布上选中元素的缩放旋转手柄与编辑工具条', '贴纸明信片操作示意：右上文本编辑框、拼贴台下保存PNG和右下拼贴方案预设']
    }
  };
  function tourSeen() {
    try { return JSON.parse(sessionStorage.getItem(TOUR_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveTourSeen(seen) {
    try { sessionStorage.setItem(TOUR_KEY, JSON.stringify(seen)); } catch (e) {}
  }
  function maybeShowTour(page) {
    if (/[?&]tour=off\b/.test(location.search)) return;
    var t = TOURS[page]; if (!t || state.tourOpen || state.destOpen) return;
    var seen = tourSeen(); if (seen[page]) return;
    state.tourOpen = page;
    tourLayer.dataset.page = page;
    $('#tourTitle').textContent = t.title;
    $('#tourNo').textContent = pad2(PAGE_ORDER.indexOf(page) + 1) + ' / 04';
    $('#tourSteps').innerHTML = t.steps.map(function (s, i) {
      var src = t.imgs && t.imgs[i] ? t.imgs[i] : '', alt = t.alts && t.alts[i] ? t.alts[i] : '操作示意图';
      return '<li>' + (src ? '<figure class="tour-step-pic"><img src="' + src + '" alt="' + alt + '" draggable="false"><figcaption>操作示意图 · 0' + (i + 1) + '</figcaption></figure>' : '') + '<div class="tour-step-copy"><em>STEP 0' + (i + 1) + ' · 跟着图片做</em><p>' + s + '</p></div></li>';
    }).join('');
    tourLayer.hidden = false;
    setTimeout(function () { var b = $('#tourGo'); if (b) { try { b.focus(); } catch (e) {} } }, 70);
  }
  function closeTour(markSeen) {
    if (!state.tourOpen || !tourLayer || tourLayer.hidden) return;
    var page = state.tourOpen; state.tourOpen = null; tourLayer.hidden = true;
    if (markSeen !== false) { var seen = tourSeen(); seen[page] = true; saveTourSeen(seen); }
  }

  // v37：未解锁的翠微君地图珍藏（火漆印3/4/6/8与背景板4）点击弹窗线索。
  var lockedClueEl = null;
  function closeLockedClue() { if (lockedClueEl) lockedClueEl.hidden = true; }
  function showLockedClue(id) {
    if (!lockedClueEl) {
      lockedClueEl = document.createElement('div'); lockedClueEl.id = 'lockedClueModal'; lockedClueEl.className = 'locked-clue-layer'; lockedClueEl.hidden = true;
      lockedClueEl.setAttribute('role', 'dialog'); lockedClueEl.setAttribute('aria-modal', 'true'); lockedClueEl.setAttribute('aria-labelledby', 'lockedClueTitle');
      lockedClueEl.innerHTML = '<div class="locked-clue-card"><button class="locked-clue-close" type="button" aria-label="关闭寻物线索">×</button><span class="locked-clue-mark" aria-hidden="true">？</span><p class="locked-clue-kicker">MISSING TREASURE · 寻物线索</p><h3 id="lockedClueTitle">尚未解锁的珍藏</h3><p class="locked-clue-msg">物品散落在校园和手账某处.......</p><small>去校园地图走走吧，也许在翠微君或图书馆的位置标旁能发现线索。</small><button class="locked-clue-ok" type="button" data-locked-clue-ok>知道啦，去找找看</button></div>';
      document.body.appendChild(lockedClueEl);
      lockedClueEl.addEventListener('click', function (e) { if (e.target === lockedClueEl || e.target.closest('[data-locked-clue-ok],.locked-clue-close')) closeLockedClue(); });
    }
    lockedClueEl.dataset.item = id || ''; lockedClueEl.hidden = false; sound('paper');
    var go = lockedClueEl.querySelector('[data-locked-clue-ok]'); if (go) { try { go.focus({ preventScroll: true }); } catch (e) {} }
  }
  // ---------- 01 校园风景：可调色拼贴板 ----------
  var SC_PAL = {
    spring: { sky: ['#BCE5EA', '#F8F0DA'], sun: '#F4C657', cloud: 'rgba(255,253,246,.92)', far: '#A8D5C4', mid: '#75B5A2', ground: '#8CCB7E', ground2: '#5DA57A', water: ['#7CC9DB', '#4FAAC5'], tree: ['#3E9278', '#6FB77F', '#2C7C66'], accent: '#F2B1C0', ridge: '#D1EBDD' },
    summer: { sky: ['#9FD9F1', '#EFF8E8'], sun: '#FFDD75', cloud: 'rgba(255,255,248,.94)', far: '#8FCDC1', mid: '#55AE95', ground: '#71C887', ground2: '#3D9D70', water: ['#5EC4DD', '#2E9ABC'], tree: ['#2C8A6B', '#60B876', '#1D705A'], accent: '#F58FA8', ridge: '#D0EFE3' },
    autumn: { sky: ['#F6D5A0', '#FFF0D6'], sun: '#F2A84C', cloud: 'rgba(255,247,229,.9)', far: '#D0B181', mid: '#AA8B64', ground: '#DDB36A', ground2: '#B18346', water: ['#78BBCB', '#4DA1B5'], tree: ['#C76A42', '#E6A24B', '#98512E'], accent: '#E78140', ridge: '#F0D9B0' },
    winter: { sky: ['#D8EAF4', '#F8FAF5'], sun: '#F7F1D5', cloud: 'rgba(255,255,255,.92)', far: '#BFD6E0', mid: '#9ABBBD', ground: '#E8F2ED', ground2: '#C7DDDA', water: ['#A4D1E0', '#70B8CB'], tree: ['#789DA7', '#A7C7CA', '#5D8693'], accent: '#FFFFFF', ridge: '#EDF5F2' }
  };
  var scArtCache = {};
  function loadScArt(id, cfg) {
    var pos = SC_ART[id], key = id + '|' + cfg.season + '|' + cfg.time + '|' + cfg.weather;
    if (scArtCache[key]) return scArtCache[key];
    var art = SCENERY_ART ? SCENERY_ART.svg(id, cfg) : '';
    if (!pos || !art) return Promise.resolve(null);
    // 载入离屏截图用的 SVG：显式给宽高，颜色/灯火已随当前环境生成
    var svg = art.replace('<svg ', '<svg width="' + Math.round(pos.w * 2) + '" height="' + Math.round(pos.h * 2) + '" ');
    scArtCache[key] = loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    return scArtCache[key];
  }
  function drawCloud(ctx, x, y, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, 16, 63, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-24, 0, 22, 0, Math.PI * 2); ctx.arc(4, -10, 28, 0, Math.PI * 2); ctx.arc(30, 3, 20, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawSceneryBase(ctx, cfg) {
    var p = SC_PAL[cfg.season], W = 940, H = 580;
    ctx.save(); ctx.clearRect(0, 0, W, H);
    var sky = ctx.createLinearGradient(0, 0, 0, 370); sky.addColorStop(0, p.sky[0]); sky.addColorStop(1, p.sky[1]); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    if (cfg.time === 'day') {
      var halo = ctx.createRadialGradient(818, 92, 18, 818, 92, 132); halo.addColorStop(0, 'rgba(255,239,177,.66)'); halo.addColorStop(1, 'rgba(255,239,177,0)'); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(818, 92, 132, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.sun; ctx.beginPath(); ctx.arc(818, 92, 53, 0, Math.PI * 2); ctx.fill();
    }
    drawCloud(ctx, 138, 116, 1.0, p.cloud); drawCloud(ctx, 379, 74, .68, p.cloud); drawCloud(ctx, 642, 128, .52, p.cloud);
    // 远山
    ctx.fillStyle = p.far; ctx.beginPath(); ctx.moveTo(0, 312); ctx.bezierCurveTo(95, 252, 180, 248, 272, 292); ctx.bezierCurveTo(370, 228, 466, 222, 558, 284); ctx.bezierCurveTo(655, 230, 748, 244, 824, 280); ctx.bezierCurveTo(882, 260, 924, 272, 940, 290); ctx.lineTo(940, 390); ctx.lineTo(0, 390); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.mid; ctx.beginPath(); ctx.moveTo(0, 345); ctx.bezierCurveTo(106, 300, 204, 306, 314, 342); ctx.bezierCurveTo(424, 302, 520, 316, 628, 340); ctx.bezierCurveTo(742, 300, 848, 320, 940, 342); ctx.lineTo(940, 418); ctx.lineTo(0, 418); ctx.closePath(); ctx.fill();
    // 湖水
    var water = ctx.createLinearGradient(0, 318, 0, 580); water.addColorStop(0, p.water[0]); water.addColorStop(1, p.water[1]); ctx.fillStyle = water; ctx.fillRect(0, 350, W, 230);
    // v15 重绘的纯山水底：先留一江春水与日光/月光的波光倒影，建筑全部由上方剪影点亮后出现
    if (cfg.time === 'day') {
      ctx.save(); ctx.fillStyle = cfg.season === 'autumn' ? 'rgba(255,225,159,.42)' : 'rgba(255,246,205,.36)';
      for (var gr = 0; gr < 7; gr++) { ctx.beginPath(); ctx.ellipse(816 - gr * 2.1, 376 + gr * 18, 53 - gr * 4.4, 4.2 - gr * .25, -.05, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    // 远岸绿带 / 浅滩
    ctx.fillStyle = p.ridge; ctx.beginPath(); ctx.moveTo(0, 350); ctx.bezierCurveTo(140, 324, 270, 348, 402, 356); ctx.bezierCurveTo(530, 336, 710, 338, 940, 354); ctx.lineTo(940, 388); ctx.lineTo(0, 396); ctx.closePath(); ctx.fill();
    // 前景左岸与右岸
    ctx.fillStyle = p.ground; ctx.beginPath(); ctx.moveTo(0, 468); ctx.bezierCurveTo(112, 424, 240, 430, 372, 580); ctx.lineTo(0, 580); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.ground2; ctx.beginPath(); ctx.moveTo(0, 512); ctx.bezierCurveTo(100, 480, 200, 492, 270, 580); ctx.lineTo(0, 580); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.ground; ctx.beginPath(); ctx.moveTo(612, 580); ctx.bezierCurveTo(704, 492, 820, 480, 940, 500); ctx.lineTo(940, 580); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.ground2; ctx.beginPath(); ctx.moveTo(772, 580); ctx.bezierCurveTo(830, 526, 890, 520, 940, 532); ctx.lineTo(940, 580); ctx.closePath(); ctx.fill();
    // 波纹
    ctx.strokeStyle = 'rgba(230,250,253,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    var waves = [[70, 414, 92], [176, 446, 78], [68, 492, 110], [338, 428, 72], [486, 402, 58], [674, 462, 80], [782, 520, 72], [408, 520, 108], [612, 492, 50]];
    waves.forEach(function (w) { ctx.beginPath(); ctx.moveTo(w[0], w[1]); for (var i = 0; i < w[2]; i += 24) ctx.quadraticCurveTo(w[0] + i + 6, w[1] - 7, w[0] + i + 12, w[1]); ctx.stroke(); });
    // 岸边树影
    function tree(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    tree(48, 462, 37, p.tree[0]); tree(96, 480, 28, p.tree[1]); tree(32, 514, 25, p.tree[2]);
    tree(838, 508, 31, p.tree[0]); tree(884, 492, 25, p.tree[1]); tree(920, 522, 28, p.tree[2]);
    // 季节点缀：花瓣 / 荷叶 / 枫叶 / 雪点
    ctx.save();
    if (cfg.season === 'spring') { ctx.fillStyle = p.accent; [[130, 188], [246, 142], [448, 195], [532, 247], [766, 199], [638, 330]].forEach(function (a, i) { ctx.beginPath(); ctx.ellipse(a[0], a[1], 5 + i % 2, 3, (i + 1) * .6, 0, Math.PI * 2); ctx.fill(); }); }
    if (cfg.season === 'summer') { ctx.fillStyle = 'rgba(42,146,111,.68)'; [[294, 496], [346, 522], [690, 528], [820, 464]].forEach(function (a, i) { ctx.beginPath(); ctx.ellipse(a[0], a[1], 24 + (i % 2) * 6, 8, -.14, 0, Math.PI * 2); ctx.fill(); }); ctx.fillStyle = p.accent; [[318, 490], [818, 455], [716, 528]].forEach(function (a) { ctx.beginPath(); ctx.arc(a[0], a[1], 5, 0, Math.PI * 2); ctx.fill(); }); }
    if (cfg.season === 'autumn') { ctx.fillStyle = p.accent; [[120, 208], [216, 168], [472, 160], [574, 222], [734, 194], [858, 268], [362, 510]].forEach(function (a, i) { ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate((i % 3) * .6); ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(9, -1, 0, 7); ctx.quadraticCurveTo(-9, -1, 0, -7); ctx.fill(); ctx.restore(); }); }
    if (cfg.season === 'winter') { ctx.fillStyle = 'rgba(255,255,255,.86)'; [[164, 193], [304, 134], [518, 204], [688, 172], [806, 242], [108, 302], [898, 124], [408, 272]].forEach(function (a) { ctx.beginPath(); ctx.arc(a[0], a[1], 3, 0, Math.PI * 2); ctx.fill(); }); }
    ctx.restore(); ctx.restore();
  }
  function drawNightOverlay(ctx, cfg) {
    ctx.save(); var g = ctx.createLinearGradient(0, 0, 0, 580); g.addColorStop(0, 'rgba(7,22,48,.70)'); g.addColorStop(.56, 'rgba(8,28,52,.52)'); g.addColorStop(1, 'rgba(5,17,35,.66)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 940, 580);
    var halo = ctx.createRadialGradient(808, 96, 24, 808, 96, 122); halo.addColorStop(0, 'rgba(255,244,180,.46)'); halo.addColorStop(1, 'rgba(255,244,180,0)'); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(808, 96, 122, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF3C4'; ctx.beginPath(); ctx.arc(808, 96, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,235,.15)'; ctx.beginPath(); ctx.arc(795, 82, 8, 0, Math.PI * 2); ctx.arc(821, 110, 5, 0, Math.PI * 2); ctx.fill();
    // 月光落在湖面上的碎银倒影
    ctx.save(); ctx.fillStyle = 'rgba(255,244,185,.18)';
    for (var mr = 0; mr < 7; mr++) { ctx.beginPath(); ctx.ellipse(809 + (mr % 2 ? 3 : -2), 368 + mr * 20, 38 - mr * 3.7, 3.8 - mr * .22, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    var stars = [[78, 58, 2], [144, 131, 1.5], [236, 72, 1.6], [338, 112, 2], [428, 52, 1.4], [516, 146, 1.8], [590, 74, 1.3], [672, 125, 2], [726, 50, 1.3], [890, 186, 1.8], [122, 226, 1.4], [372, 198, 1.3], [898, 48, 1.5], [48, 156, 1.3]];
    ctx.fillStyle = 'rgba(255,247,207,.9)'; stars.forEach(function (a) { ctx.beginPath(); ctx.arc(a[0], a[1], a[2], 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }
  function drawRainOverlay(ctx, cfg) {
    ctx.save();
    ctx.fillStyle = cfg.time === 'night' ? 'rgba(15,39,59,.22)' : 'rgba(63,104,126,.13)'; ctx.fillRect(0, 0, 940, 580);
    var seed = 73; function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    ctx.strokeStyle = cfg.time === 'night' ? 'rgba(206,234,246,.34)' : 'rgba(255,255,255,.61)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    for (var i = 0; i < 96; i++) { var x = rnd() * 1040 - 40, y = rnd() * 590 - 30, len = 11 + rnd() * 20; ctx.globalAlpha = .45 + rnd() * .5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * .29, y + len); ctx.stroke(); }
    ctx.strokeStyle = cfg.time === 'night' ? 'rgba(207,235,245,.32)' : 'rgba(245,254,255,.72)'; ctx.lineWidth = 1.6;
    [[430, 481, 22], [468, 513, 34], [358, 446, 16], [712, 492, 20], [618, 531, 15]].forEach(function (a) { ctx.beginPath(); ctx.ellipse(a[0], a[1], a[2], a[2] * .24, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(a[0], a[1], a[2] * .48, a[2] * .11, 0, 0, Math.PI * 2); ctx.stroke(); });
    ctx.restore();
  }
  // v17：校园风景也采用贴纸明信片同款自由拖拽 + 8柄缩放 + 顶部圆柄旋转
  function scGetLayout(id) {
    var p = SC_ART[id], l = state.scenery.layout[id];
    return l || { x: p.x, y: p.y, rot: p.r, scale: 1 };
  }
  function scEnsureLayout(id) {
    if (!state.scenery.layout[id]) { var p = SC_ART[id]; state.scenery.layout[id] = { x: p.x, y: p.y, rot: p.r, scale: 1 }; }
    return state.scenery.layout[id];
  }
  function scFrameMarkup(id) {
    var base = SC_ART[id], l = scGetLayout(id), w = base.w * l.scale, h = base.h * l.scale, hw = w / 2, hh = h / 2, pad = 9;
    var out = '<g class="sc-transform-frame" data-sc-transform="' + id + '" transform="translate(' + l.x.toFixed(1) + ' ' + l.y.toFixed(1) + ') rotate(' + l.rot + ')">';
    out += '<rect class="sc-frame" x="' + (-hw - pad).toFixed(1) + '" y="' + (-hh - pad).toFixed(1) + '" width="' + (2 * hw + pad * 2).toFixed(1) + '" height="' + (2 * hh + pad * 2).toFixed(1) + '" rx="10" fill="none" stroke="#FFFDF6" stroke-width="2.4" stroke-dasharray="7 4"/>';
    out += '<line class="sc-rotate-line" x1="0" y1="' + (-hh - pad).toFixed(1) + '" x2="0" y2="' + (-hh - pad - 31).toFixed(1) + '" stroke="#FFFDF6" stroke-width="2" stroke-dasharray="3 3"/>';
    [['nw', -hw - pad, -hh - pad], ['n', 0, -hh - pad], ['ne', hw + pad, -hh - pad], ['e', hw + pad, 0], ['se', hw + pad, hh + pad], ['s', 0, hh + pad], ['sw', -hw - pad, hh + pad], ['w', -hw - pad, 0]].forEach(function (a) {
      out += '<g class="sc-handle sc-handle-' + a[0] + '" data-sc-handle="' + a[0] + '" transform="translate(' + a[1].toFixed(1) + ' ' + a[2].toFixed(1) + ')"><rect x="-7" y="-7" width="14" height="14" rx="3.5" fill="#FFFDF6" stroke="#102B36" stroke-width="2.3"/><path d="M-3.2 0 H3.2 M0 -3.2 V3.2" stroke="#102B36" stroke-width="1.5" stroke-linecap="round"/></g>';
    });
    out += '<g class="sc-handle sc-rotate-handle" data-sc-handle="rotate" transform="translate(0 ' + (-hh - pad - 32).toFixed(1) + ')"><circle r="15" fill="#F0B24A" stroke="#102B36" stroke-width="2.4"/><path d="M-5.4 1.4 A5.8 5.8 0 1 1 1.6 5.5" fill="none" stroke="#102B36" stroke-width="1.9" stroke-linecap="round"/><path d="M0.1 -2.8 L2.1 5.4 L-5.6 4.2 Z" fill="#102B36"/></g>';
    return out + '</g>';
  }
  function scApplyDom(id) {
    var l = scGetLayout(id), tr = 'translate(' + l.x.toFixed(1) + ' ' + l.y.toFixed(1) + ') rotate(' + l.rot + ') scale(' + l.scale.toFixed(4) + ')';
    $$('#sceneryScene [data-building="' + id + '"]').forEach(function (el) { el.setAttribute('transform', tr); });
    var fr = $('#sceneryScene [data-sc-transform="' + id + '"]'); if (fr) fr.setAttribute('transform', 'translate(' + l.x.toFixed(1) + ' ' + l.y.toFixed(1) + ') rotate(' + l.rot + ')');
    var hit = $('.sc-slot[data-sc-slot="' + id + '"]'), base = SC_ART[id];
    if (hit) {
      hit.style.left = (l.x / 940 * 100).toFixed(3) + '%'; hit.style.top = (l.y / 580 * 100).toFixed(3) + '%';
      hit.style.width = (base.w * l.scale / 940 * 100).toFixed(3) + '%'; hit.style.height = (base.h * l.scale / 580 * 100).toFixed(3) + '%';
      hit.style.setProperty('--rot', l.rot + 'deg');
    }
  }
  function scPoint(clientX, clientY) {
    var svg = $('#sceneryScene .sc-unified-svg'), p = svg.createSVGPoint(); p.x = clientX; p.y = clientY;
    var q = p.matrixTransform(svg.getScreenCTM().inverse()); return { x: q.x, y: q.y };
  }
  function scHitTest(p) {
    var order = ['window8', 'lake', 'bridge', 'gate', 'pagoda', 'lib'];
    for (var i = 0; i < order.length; i++) {
      var id = order[i], base = SC_ART[id], l = scGetLayout(id), dx = p.x - l.x, dy = p.y - l.y, a = l.rot * Math.PI / 180;
      var lx = dx * Math.cos(a) + dy * Math.sin(a), ly = -dx * Math.sin(a) + dy * Math.cos(a);
      if (Math.abs(lx) <= base.w * l.scale / 2 && Math.abs(ly) <= base.h * l.scale / 2) return id;
    }
    return null;
  }
  function renderSceneryBackdrop() {
    var host = $('#sceneryScene'); if (!host || !SCENERY_ART || !SCENERY_ART.scene) return;
    // v17：同一张几何山水 SVG；每处风物可根据 layout 自由移动/缩放/旋转，选中时在同一 SVG 上叠加白色变换框。
    var svg = SCENERY_ART.scene(state.scenery, state.scenery.placed, state.scenery.selected, state.scenery.layout);
    if (state.scenery.selected) svg = svg.replace(/<\/svg>\s*$/, scFrameMarkup(state.scenery.selected) + '</svg>');
    host.innerHTML = svg;
  }
  async function snapshotBoard(cfg) {
    var cv = document.createElement('canvas'); cv.width = 1200; cv.height = 740;
    var ctx = cv.getContext('2d'); if (!ctx) throw new Error('canvas unavailable');
    // 保存的是同一幅“全部点亮”的统一场景快照，不依赖任何 DOM 叠层
    var allPlaced = {}; F.SCENERY.forEach(function (it) { allPlaced[it.id] = true; });
    var svg = SCENERY_ART.scene(cfg, allPlaced, null, state.scenery.layout);
    var img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/png');
  }
  function boardConfigKey(cfg) { return cfg.season + '|' + cfg.time + '|' + cfg.weather; }
  function sceneryLabel(cfg) { return ENV_LABEL.season[cfg.season] + ' · ' + ENV_LABEL.time[cfg.time] + ' · ' + ENV_LABEL.weather[cfg.weather]; }
  function initSceneryControls() {
    Object.keys(ENV_OPTIONS).forEach(function (kind) {
      var host = { season: $('#seasonOpts'), time: $('#timeOpts'), weather: $('#weatherOpts') }[kind]; if (!host) return;
      host.classList.add('switch-rail', 'switch-' + kind);
      host.setAttribute('role', 'radiogroup');
      host.style.setProperty('--n', ENV_OPTIONS[kind].length);
      host.innerHTML = '<span class="switch-knob" aria-hidden="true"></span>' + ENV_OPTIONS[kind].map(function (o) {
        return '<button class="ctrl-btn switch-option" type="button" role="radio" data-env="' + kind + '" data-val="' + o[0] + '" aria-checked="false">' + o[1] + '</button>';
      }).join('');
    });
  }
  function renderScenerySlots() {
    var host = $('#scArtLayer'); if (!host) return;
    host.innerHTML = F.SCENERY.map(function (it) {
      var base = SC_ART[it.id], lay = scGetLayout(it.id), filled = !!state.scenery.placed[it.id];
      var target = !filled && state.scenery.selected === it.id;
      // 这里只保留透明的点击/无障碍热区与点亮后的名字纸签；建筑本体全部在主 SVG 里
      var style = 'left:' + (lay.x / 940 * 100).toFixed(3) + '%;top:' + (lay.y / 580 * 100).toFixed(3) + '%;width:' + (base.w * lay.scale / 940 * 100).toFixed(3) + '%;height:' + (base.h * lay.scale / 580 * 100).toFixed(3) + '%;--rot:' + lay.rot + 'deg';
      if (!filled) {
        return '<button class="sc-slot is-silhouette' + (target ? ' is-target' : '') + '" type="button" data-sc-slot="' + it.id + '" style="' + style + '" aria-label="空白剪影：' + it.name + '，点击点亮" title="空白剪影 · 用下方风物图签点亮它">' +
          '</button>';
      }
      return '<button class="sc-slot is-filled" type="button" data-sc-slot="' + it.id + '" style="' + style + '" aria-label="' + it.name + '，已点亮，点击查看">' +
        '<span class="sc-art-tag">' + it.name + '</span></button>';
    }).join('');
  }
  function renderSceneryTray() {
    var host = $('#sceneryTray'); if (!host) return;
    host.innerHTML = F.SCENERY.map(function (it) {
      var used = !!state.scenery.placed[it.id], sel = state.scenery.selected === it.id;
      return '<button class="sc-token' + (used ? ' is-used' : '') + (sel ? ' is-selected' : '') + '" type="button" data-sc-token="' + it.id + '" aria-pressed="' + (sel ? 'true' : 'false') + '" aria-label="' + it.name + '风物图签' + (used ? '，已点亮' : '') + '"><span class="sc-token-art">' + it.svg + '</span><span class="sc-token-name">' + it.name + '</span></button>';
    }).join('');
  }
  function renderSavedBoards() {
    var host = $('#scSaved'); if (!host) return;
    var html = '';
    state.scenery.saved.forEach(function (b) {
      html += '<div class="saved-board"><button class="saved-open" type="button" data-apply-board="' + b.id + '" title="按这张背景板的搭配重新调整画面"><img src="' + b.img + '" alt="' + b.label + ' 背景板小样"><span>' + b.label + '</span></button><button class="saved-del" type="button" data-del-board="' + b.id + '" aria-label="删除背景板：' + b.label + '" title="删除这张背景板">×</button></div>';
    });
    for (var i = state.scenery.saved.length; i < 4; i++) html += '<div class="saved-empty" aria-hidden="true">空位 ' + (i + 1) + '</div>';
    host.innerHTML = html;
  }
  function updateSceneryControls() {
    $$('.ctrl-btn').forEach(function (b) {
      var kind = b.dataset.env, on = state.scenery[kind] === b.dataset.val;
      b.classList.toggle('is-active', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
      if (on) { var rail = b.parentNode; if (rail) { var i = ENV_OPTIONS[kind].findIndex(function (o) { return o[0] === b.dataset.val; }); rail.style.setProperty('--idx', Math.max(0, i)); rail.dataset.value = b.dataset.val; } }
    });
    var panel = $('#sceneryPanel'); if (panel) { panel.dataset.season = state.scenery.season; panel.dataset.time = state.scenery.time; panel.dataset.weather = state.scenery.weather; }
    var ro = $('#scReadout'); if (ro) ro.textContent = sceneryLabel(state.scenery);
    var n = Object.keys(state.scenery.placed).length, c = $('#scCount'); if (c) c.textContent = n;
    var dots = $('#scDots'); if (dots) dots.innerHTML = F.SCENERY.map(function (it) { return '<span class="chip-dot' + (state.scenery.placed[it.id] ? ' is-on' : '') + '"></span>'; }).join('');
    var sc = $('#scSaveCount'); if (sc) sc.textContent = '已存 ' + state.scenery.saved.length + ' / 4';
    var btn = $('#scSaveBtn'); if (btn && !btn.dataset.busy) btn.disabled = n !== F.SCENERY.length;
  }
  function renderScenery() {
    updateSceneryControls(); renderSceneryBackdrop(); renderScenerySlots(); renderSceneryTray(); renderSavedBoards();
    var n = Object.keys(state.scenery.placed).length;
    if (!state.scenery.info) {
      state.scenery.info = n === F.SCENERY.length ? '六处城院风景都被点亮了！按住任意风物可自由拖动，白色手柄缩放、顶部圆柄旋转；再调四季、天气，把背景板收进背包。' : '点选下方风物图签，再点或按住拖动对应剪影来点亮。点亮后可像拼贴明信片一样自由拖动、缩放和旋转它们。';
    }
    var info = $('#scInfo'); if (info) info.textContent = state.scenery.info;
    updateChrome();
  }
  function selectScToken(id) {
    if (state.scenery.placed[id]) {
      if (state.scenery.selected === id) { state.scenery.selected = null; state.scenery.info = '已取消选中「' + CULTURELESS_NAME(id) + '」。'; renderScenery(); toast('已取消选中'); }
      else { sound('tick'); state.scenery.selected = id; state.scenery.info = '已选中「' + CULTURELESS_NAME(id) + '」：可按住它在画面中自由拖动，拖白色手柄缩放、圆柄旋转。'; renderScenery(); toast('已选中「' + CULTURELESS_NAME(id) + '」 · 自由拖动 / 缩放 / 旋转'); }
      return;
    }
    var it = F.SCENERY.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    if (state.scenery.selected === id) { placeScenery(id); return; }
    state.scenery.selected = id; state.scenery.info = '已选中「' + it.name + '」风物图签：点/拖动同一枚呼吸的剪影即可点亮；点亮后可自由拖动或用白色手柄缩放、圆柄旋转。' + it.desc;
    renderScenery(); var info = $('#scInfo'); if (info) info.textContent = state.scenery.info;
  }
  function CULTURELESS_NAME(id) { var it = F.SCENERY.filter(function (x) { return x.id === id; })[0]; return it ? it.name : '风景'; }
  function placeScenery(id, keepSelected) {
    var it = F.SCENERY.filter(function (x) { return x.id === id; })[0]; if (!it || state.scenery.placed[id]) return;
    state.scenery.placed[id] = true; state.scenery.selected = keepSelected ? id : null; state.scenery.info = '点亮了「' + it.name + '」 · 可按住拖动位置，白色手柄缩放、圆柄旋转。' + it.desc;
    renderScenery();
    var slot = $('.sc-slot[data-sc-slot="' + id + '"]'); if (slot) popBurst(slot);
    var sceneSlot = $('#sceneryScene [data-building="' + id + '"]:not(.is-reflection)'); if (sceneSlot) sceneSlot.classList.add('is-just-lit');
    var n = Object.keys(state.scenery.placed).length;
    sound(n === F.SCENERY.length ? 'complete' : 'light');
    if (n === F.SCENERY.length) toast('六处城院风景全部点亮！调好四季、时分、天气后，点击「保存」收下背景板');
    else toast('点亮了「' + it.name + '」 · 风景拼贴 ' + n + ' / ' + F.SCENERY.length);
  }
  function setSceneryEnv(kind, val) {
    if (!(kind in state.scenery)) return;
    if (!ENV_OPTIONS[kind].some(function (o) { return o[0] === val; })) return;
    state.scenery[kind] = val; state.scenery.info = '已切换为「' + sceneryLabel(state.scenery) + '」：天色、树色与窗灯都跟着变了。' + (Object.keys(state.scenery.placed).length === F.SCENERY.length ? '搭配满意的话，就把它存成一张背景板吧。' : '继续点亮其余剪影，看看它们在不同环境下会变成什么样。');
    sound('env'); renderScenery(); toast('环境切换 · ' + sceneryLabel(state.scenery));
  }
  var scDrag = null;
  function initSceneryFreeDrag() {
    var host = $('#sceneryScene'); if (!host) return;
    host.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      var p = scPoint(e.clientX, e.clientY);
      var handle = e.target.closest ? e.target.closest('[data-sc-handle]') : null;
      if (handle && state.scenery.selected) {
        var hid = state.scenery.selected, hl = scEnsureLayout(hid);
        if (handle.dataset.scHandle === 'rotate') scDrag = { mode: 'rotate', id: hid, pid: e.pointerId, startAngle: Math.atan2(p.y - hl.y, p.x - hl.x) * 180 / Math.PI, startRot: hl.rot, moved: false };
        else scDrag = { mode: 'resize', id: hid, pid: e.pointerId, startDist: Math.max(12, Math.hypot(p.x - hl.x, p.y - hl.y)), startScale: hl.scale, moved: false };
        sound(handle.dataset.scHandle === 'rotate' ? 'rotate' : 'resize');
        e.preventDefault(); try { host.setPointerCapture(e.pointerId); } catch (err) {}
        return;
      }
      var raw = e.target.closest ? e.target.closest('[data-building]') : null;
      if (raw && raw.classList.contains('is-reflection')) raw = null;
      var bid = raw ? raw.dataset.building : scHitTest(p);
      if (!bid) {
        if (state.scenery.selected) { state.scenery.selected = null; state.scenery.info = '已取消选中，按住任意风物可再次自由拖动。'; renderScenery(); }
        return;
      }
      e.preventDefault();
      sound('pick');
      var it = F.SCENERY.filter(function (x) { return x.id === bid; })[0]; if (!it) return;
      var wasSelected = state.scenery.selected === bid;
      if (!state.scenery.placed[bid] && wasSelected) placeScenery(bid, true);
      else if (!wasSelected) {
        state.scenery.selected = bid;
        state.scenery.info = '已选中「' + it.name + '」：按住拖动换位置，拖白色手柄缩放、圆柄旋转。' + it.desc;
        renderScenery();
      } else {
        state.scenery.info = state.scenery.placed[bid] ? '正在调整「' + it.name + '」：拖动换位置，拖白色手柄缩放、圆柄旋转。' : '已选中「' + it.name + '」剪影：按住拖动可以自由移动它。';
        var inf = $('#scInfo'); if (inf) inf.textContent = state.scenery.info;
      }
      var l = scEnsureLayout(bid), p2 = scPoint(e.clientX, e.clientY);
      scDrag = { mode: 'move', id: bid, pid: e.pointerId, dx: p2.x - l.x, dy: p2.y - l.y, moved: false };
      try { host.setPointerCapture(e.pointerId); } catch (err) {}
    });
    host.addEventListener('pointermove', function (e) {
      if (!scDrag || e.pointerId !== scDrag.pid) return;
      var l = scEnsureLayout(scDrag.id), p = scPoint(e.clientX, e.clientY);
      if (scDrag.mode === 'move') {
        var nx = p.x - scDrag.dx, ny = p.y - scDrag.dy;
        if (Math.abs(nx - l.x) > .01 || Math.abs(ny - l.y) > .01) scDrag.moved = true;
        l.x = Math.round(clamp(nx, 20, 920) * 10) / 10; l.y = Math.round(clamp(ny, 20, 560) * 10) / 10;
        scApplyDom(scDrag.id);
      } else if (scDrag.mode === 'rotate') {
        var ang = Math.atan2(p.y - l.y, p.x - l.x) * 180 / Math.PI, da = ang - scDrag.startAngle;
        while (da > 180) da -= 360; while (da < -180) da += 360;
        if (Math.abs(da) > .05) scDrag.moved = true;
        l.rot = Math.round((scDrag.startRot + da) * 10) / 10; scApplyDom(scDrag.id);
      } else if (scDrag.mode === 'resize') {
        var factor = clamp(Math.max(4, Math.hypot(p.x - l.x, p.y - l.y)) / scDrag.startDist, .28, 3.8);
        if (Math.abs(factor - 1) > .003) scDrag.moved = true;
        l.scale = Math.round(clamp(scDrag.startScale * factor, .45, 1.9) * 1000) / 1000;
        renderSceneryBackdrop(); scApplyDom(scDrag.id);
      }
    });
    function scEndDrag(e) {
      if (!scDrag || e.pointerId !== scDrag.pid) return;
      var d = scDrag; scDrag = null; try { host.releasePointerCapture(e.pointerId); } catch (err) {}
      if (d.moved) {
        var it = F.SCENERY.filter(function (x) { return x.id === d.id; })[0];
        sound(d.mode === 'move' ? 'paper' : (d.mode === 'rotate' ? 'rotate' : 'resize'));
        state.scenery.info = '已自由调整「' + (it ? it.name : '校园风物') + '」：' + (d.mode === 'move' ? '位置已移动' : d.mode === 'rotate' ? '角度已旋转' : '大小已缩放') + '；背景板会按现在的位置保存。';
        renderScenery();
      }
    }
    host.addEventListener('pointerup', scEndDrag); host.addEventListener('pointercancel', scEndDrag);
  }
  async function saveSceneryBoard() {
    var btn = $('#scSaveBtn');
    if (Object.keys(state.scenery.placed).length !== F.SCENERY.length) { toast('先把六幅风景都拼好，再来保存这张背景板吧'); return; }
    if (state.scenery.saved.length >= 4) { toast('背景板最多保存 4 张，先点一张右上角的 × 删除，再存新的搭配吧'); wiggle($('#scSaved')); return; }
    var cfg = { season: state.scenery.season, time: state.scenery.time, weather: state.scenery.weather };
    if (state.scenery.saved.some(function (b) { return boardConfigKey(b) === boardConfigKey(cfg); })) { toast('这套「' + sceneryLabel(cfg) + '」已经收进背景板啦，换一换季节、时分或天气再试试'); return; }
    btn.disabled = true; btn.dataset.busy = '1'; btn.textContent = '正在装订背景板…';
    sound('camera');
    try {
      var img = await snapshotBoard(cfg);
      var item = { id: 'board-' + (++state.scenery.boardSeq), season: cfg.season, time: cfg.time, weather: cfg.weather, label: sceneryLabel(cfg), img: img };
      state.scenery.saved.push(item); delete btn.dataset.busy; btn.textContent = '把这张搭配存为背景板 ＋';
      var boardCoins = awardCoins(2, '背景板');
      state.scenery.info = '「' + item.label + '」已装订成背景板，收进背包的「背景板」标签，可以拿去第 04 页做明信片底图。';
      renderSavedBoards(); updateSceneryControls(); updateChrome(); if (!bagLayer.hidden) renderBag();
      popBurst($('#scSaved')); toast('获得收集物 · 背景板「' + item.label + '」 · 翠微币 +' + boardCoins);
      showReward({ type: 'board', title: '背景板 · ' + item.label, kind: '01 / 校园风景 · 背景板', items: [item], note: '已收进背包的「背景板」标签。在最后一页打开背包，把它设为明信片的背景底图吧。这件新收藏还为你赚到 ' + boardCoins + ' 枚翠微币，可到文化手账左下角的「翠微卡包」拆一袋好运。', bagTab: 'boards' });
    } catch (e) {
      delete btn.dataset.busy; btn.textContent = '把这张搭配存为背景板 ＋'; updateSceneryControls(); toast('背景板生成失败，请稍后再试'); console.error(e);
    }
  }
  function applySavedBoard(id) {
    var b = state.scenery.saved.filter(function (x) { return x.id === id; })[0]; if (!b) return;
    state.scenery.season = b.season; state.scenery.time = b.time; state.scenery.weather = b.weather;
    state.scenery.info = '已按背景板「' + b.label + '」重新调好四季、时分与天气。'; renderScenery(); toast('已调回背景板的搭配 · ' + b.label);
  }
  function deleteSavedBoard(id) {
    var idx = state.scenery.saved.findIndex(function (b) { return b.id === id; }); if (idx < 0) return;
    var b = state.scenery.saved[idx]; state.scenery.saved.splice(idx, 1);
    if (state.postcard.backgroundId === id) state.postcard.backgroundId = null;
    state.scenery.info = '已删除背景板「' + b.label + '」，这个空位可以保存新的搭配了。';
    sound('delete'); renderSavedBoards(); updateSceneryControls(); renderPostcard(); if (!bagLayer.hidden) renderBag(); updateChrome(); toast('已删除背景板 · ' + b.label);
  }

  // ---------- 02 四时窗景 ----------
  var sealSvgCache = {}, sealDataCache = {};
  var SEAL_STYLE_PAL = {
    purple: ['#BFA1FF', '#6F4BD3', '#F0E3FF', '#3D286B'],
    gold: ['#FFE18A', '#BE8326', '#FFF1BB', '#68410F']
  };
  function sealSvg(id, style) {
    style = style || 'blue'; var key = id + '|' + style;
    if (sealSvgCache[key]) return sealSvgCache[key];
    var w = WINDOW_BY_ID[id], p = style === 'blue' ? SEAL_PAL[id] : SEAL_STYLE_PAL[style]; if (!w || !p) return '';
    var sfx = style === 'blue' ? '' : '-' + style;
    var pts = [];
    for (var i = 0; i < 28; i++) { var a = i / 28 * Math.PI * 2, r = i % 2 === 0 ? 55 : 51.5; pts.push((60 + Math.cos(a) * r).toFixed(1) + ',' + (60 + Math.sin(a) * r).toFixed(1)); }
    // v16：每一枚火漆印是四时窗景的圆形静态画——蜡封外圈 + 圆形裁切的窗景静帧
    var sceneInner = w.scene.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    var extra = '';
    if (style !== 'blue') {
      extra = '<defs><linearGradient id="waxrim' + sfx + '-' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p[2] + '"/><stop offset=".28" stop-color="' + p[0] + '"/><stop offset=".58" stop-color="#FFFFFF"/><stop offset=".82" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient></defs>' +
        '<circle cx="60" cy="60" r="57.1" fill="none" stroke="url(#waxrim' + sfx + '-' + id + ')" stroke-width="3.1" opacity=".96"/><circle cx="60" cy="60" r="59" fill="none" stroke="' + p[0] + '" stroke-width="1" opacity=".5" stroke-dasharray="1.4 3.2"/>' +
        '<path d="M24 44 A38 38 0 0 1 49 21" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".56"/><path d="M91 83 A36 36 0 0 1 73 96" fill="none" stroke="' + p[2] + '" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>';
    }
    var svg = '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="wax-' + id + sfx + '" cx="35%" cy="30%" r="78%"><stop offset="0" stop-color="' + p[0] + '"/><stop offset=".58" stop-color="' + p[1] + '"/><stop offset="1" stop-color="' + p[3] + '"/></radialGradient><clipPath id="waxclip-' + id + sfx + '"><circle cx="60" cy="60" r="43.5"/></clipPath></defs>' +
      '<polygon points="' + pts.join(' ') + '" fill="' + p[3] + '" opacity=".4" transform="translate(1.2 2)"/>' +
      '<polygon points="' + pts.join(' ') + '" fill="url(#wax-' + id + sfx + ')" stroke="' + p[3] + '" stroke-width="1.5"/>' +
      '<circle cx="60" cy="60" r="47.5" fill="' + p[2] + '" opacity=".9"/>' +
      '<g clip-path="url(#waxclip-' + id + sfx + ')"><svg x="16.5" y="16.5" width="87" height="87" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">' + sceneInner + '</svg></g>' +
      '<circle cx="60" cy="60" r="43.8" fill="none" stroke="' + p[2] + '" stroke-width="2.2" opacity=".95"/>' +
      '<circle cx="60" cy="60" r="47.2" fill="none" stroke="' + p[3] + '" stroke-width="1.2" opacity=".55"/>' +
      '<path d="M27 48 A36 36 0 0 1 54 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".36"/>' +
      '<circle cx="90" cy="92" r="10" fill="' + p[1] + '" stroke="' + p[2] + '" stroke-width="1.4"/><text x="92" y="96.5" text-anchor="middle" font-family="Noto Serif SC,Songti SC,serif" font-size="12" font-weight="700" fill="' + p[2] + '">' + w.season + '</text>' +
      extra + '</svg>';
    sealSvgCache[key] = svg; return svg;
  }
  function sealData(id, style) {
    style = style || 'blue'; var key = id + '|' + style;
    if (!sealDataCache[key]) sealDataCache[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sealSvg(id, style));
    return sealDataCache[key];
  }
  function windowFx(id) {
    var html = '', i, x, dur, delay, drift;
    if (id === 'spring') { for (i = 0; i < 10; i++) { x = 8 + (i * 37 + 11) % 84; dur = 4.6 + (i % 4) * .8; delay = -(i * .73 + .2); drift = (i % 2 ? 1 : -1) * (18 + i * 2); html += '<span class="fx-petal" style="--x:' + x + '%;--dur:' + dur + 's;--delay:' + delay + 's;--drift:' + drift + 'px"></span>'; } }
    else if (id === 'summer') { for (i = 0; i < 9; i++) { x = 12 + (i * 41 + 17) % 76; var y = 20 + (i * 29 + 9) % 64; dur = 2.6 + (i % 4) * .5; delay = -(i * .47 + .1); drift = (i % 2 ? 1 : -1) * (7 + i); html += '<span class="fx-glow" style="left:' + x + '%;top:' + y + '%;--x:' + x + '%;--y:' + y + '%;--dur:' + dur + 's;--delay:' + delay + 's;--drift:' + drift + 'px"></span>'; } }
    else if (id === 'autumn') { for (i = 0; i < 9; i++) { x = 9 + (i * 43 + 12) % 82; dur = 5 + (i % 4) * .9; delay = -(i * .67 + .3); drift = (i % 2 ? 1 : -1) * (16 + i * 3); html += '<span class="fx-leaf" style="--x:' + x + '%;--dur:' + dur + 's;--delay:' + delay + 's;--drift:' + drift + 'px"></span>'; } }
    else { for (i = 0; i < 15; i++) { x = 7 + (i * 37 + 9) % 86; dur = 4.8 + (i % 5) * .8; delay = -(i * .54 + .15); drift = (i % 2 ? 1 : -1) * (10 + i * 2); html += '<span class="fx-snow" style="--x:' + x + '%;--dur:' + dur + 's;--delay:' + delay + 's;--drift:' + drift + 'px;width:' + (4 + i % 3) + 'px;height:' + (4 + i % 3) + 'px"></span>'; } }
    return '<div class="win-fx" aria-hidden="true">' + html + '</div>';
  }
  function winTab(w) {
    var done = !!state.windows.done[w.id], active = state.windows.active === w.id;
    return '<button class="win-tab' + (done ? ' is-done' : '') + (active ? ' is-active' : '') + '" type="button" data-win-tab="' + w.id + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
      '<span class="win-tab-art"><img src="' + sealData(w.id) + '" alt=""></span>' +
      '<span class="win-tab-copy"><em>' + w.season + '</em><b>' + w.name + '</b><small>' + w.sub + '</small></span>' +
      '<span class="win-tab-state">' + (done ? '已收印' : '待点亮') + '</span></button>';
  }
  function renderWindowsNav() {
    var left = $('#winNavLeft'), right = $('#winNavRight'); if (!left || !right) return;
    // v18：四季窗签全部放在左侧，自上而下排成一列；右侧只留圆形火漆印进度与说明
    left.innerHTML = F.WINDOWS.map(winTab).join('');
    right.innerHTML = '';
  }
  function renderWindows() {
    var host = $('#winGallery'); if (!host) return;
    if (!WINDOW_BY_ID[state.windows.active]) state.windows.active = 'spring';
    renderWindowsNav();
    var w = WINDOW_BY_ID[state.windows.active], done = !!state.windows.done[w.id], idx = F.WINDOWS.indexOf(w) + 1;
    var cup = done ? 1 : (state.windows.cut[w.id] || 0);
    host.innerHTML = '<article class="win-focus-card' + (done ? ' is-done' : '') + '" data-win="' + w.id + '">' +
      '<div class="win-focus-meta"><span>' + pad2(idx) + ' / 04</span><b>' + w.season + ' · 动态窗画</b></div>' +
      '<div class="win-cut-zone' + (done ? ' is-done' : '') + '" id="winCutZone" data-win="' + w.id + '" data-progress="' + cup.toFixed(4) + '" tabindex="0" role="slider" aria-label="沿着圆窗外圈的虚线，从剪刀处顺时针滑动一周，把四季窗景剪下来" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(cup * 100) + '" aria-disabled="' + (done ? 'true' : 'false') + '" style="--cut-progress:' + cup.toFixed(4) + '">' +
        '<div class="win-art win-art-big"><div class="win-scene">' + w.scene + '</div>' + windowFx(w.id) + '<span class="win-season">' + w.season + '</span></div>' +
        '<svg class="win-cut-svg" viewBox="0 0 422 422" aria-hidden="true"><circle class="win-cut-guide" cx="211" cy="211" r="202"/><circle class="win-cut-progress" cx="211" cy="211" r="202" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + (100 - cup * 100).toFixed(2) + '"/></svg>' +
        '<span class="win-cut-scissors" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="11" cy="27" r="5" fill="#FFF6D7" stroke="#102B36" stroke-width="2.1"/><circle cx="11" cy="13" r="5" fill="#FFF6D7" stroke="#102B36" stroke-width="2.1"/><path d="M15 24 L35 8 M15 16 L35 32" fill="none" stroke="#102B36" stroke-width="3" stroke-linecap="round"/></svg></span>' +
      '</div>' +
      '<div class="win-textcard"><div class="win-titleline"><h3>' + w.name + '</h3><span class="win-sub">' + w.sub + '</span></div><p class="win-desc">' + w.desc + '</p>' +
      '<div class="win-tags">' + (w.tags || []).map(function (t) { return '<span>#' + t + '</span>'; }).join('') + '</div>' +
      '<p class="win-cut-hint"><i></i>' + (done ? '窗景已剪下，圆形火漆印已收入背包' : (cup > 0 ? '顺着若隐若现的虚线继续剪 · 已剪 ' + Math.round(cup * 100) + '%' : '按住小剪刀，沿窗景外圈虚线顺时针滑一周，剪下这扇窗')) + '</p></div></article>';
    paintWindowCut(cup);
    renderWindowsProgress();
  }
  function renderWindowsProgress() {
    var host = $('#winProgress'); if (!host) return;
    host.innerHTML = F.WINDOWS.map(function (w) { var done = !!state.windows.done[w.id]; return '<div class="wp-seal' + (done ? ' is-on' : '') + '"><img src="' + sealData(w.id) + '" alt="' + (done ? '已获得' : '未获得') + ' · ' + w.season + ' ' + w.name + '圆形窗景火漆印"><span>' + w.season + ' · ' + w.name + '</span></div>'; }).join('');
    renderWindowsNav();
    updateChrome();
  }
  // v26 · 四时窗景：不再点击按钮，而是用指针沿圆周虚线逐步“剪纸”
  function winCutPoint(zone, e) {
    var r = zone.getBoundingClientRect(), rz = r.width / 422;
    if (document.body.classList.contains('is-portrait-board')) return { x: (e.clientY - r.top) / rz, y: (r.right - e.clientX) / rz };
    return { x: (e.clientX - r.left) / rz, y: (e.clientY - r.top) / rz };
  }
  function winCutAngle(p) { var a = Math.atan2(p.y - 211, p.x - 211) + Math.PI / 2; while (a < 0) a += Math.PI * 2; while (a >= Math.PI * 2) a -= Math.PI * 2; return a; }
  function paintWindowCut(p) {
    var zone = $('#winCutZone'); if (!zone) return; p = Math.max(0, Math.min(1, Number(p) || 0));
    zone.style.setProperty('--cut-progress', p.toFixed(4)); zone.dataset.progress = p.toFixed(4); zone.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    var ring = zone.querySelector('.win-cut-progress'); if (ring) ring.setAttribute('stroke-dashoffset', (100 - p * 100).toFixed(2));
    var sc = zone.querySelector('.win-cut-scissors'); if (!sc) return;
    var ang = p * Math.PI * 2, x = 211 + 202 * Math.sin(ang), y = 211 - 202 * Math.cos(ang);
    sc.style.left = (x / 422 * 100).toFixed(2) + '%'; sc.style.top = (y / 422 * 100).toFixed(2) + '%'; sc.style.setProperty('--cut-angle', (p * 360) + 'deg');
    var hint = $('.win-cut-hint'); if (hint && !state.windows.done[zone.dataset.win]) hint.lastChild.textContent = p > 0 ? '顺着若隐若现的虚线继续剪 · 已剪 ' + Math.round(p * 100) + '%' : '按住小剪刀，沿窗景外圈虚线顺时针滑一周，剪下这扇窗';
  }
  var winCutDrag = null;
  function winCutDown(e) {
    if (state.busy || state.tourOpen || state.destOpen) return;
    var zone = e.target.closest ? e.target.closest('#winCutZone') : null; if (!zone || e.button > 0) return;
    var id = zone.dataset.win; if (state.windows.done[id]) return;
    var p = winCutPoint(zone, e), dx = p.x - 211, dy = p.y - 211, next = (state.windows.cut[id] || 0) * Math.PI * 2;
    var mx = 211 + 202 * Math.sin(next), my = 211 - 202 * Math.cos(next);
    if (Math.hypot(p.x - mx, p.y - my) > 49) {
      sound('wrong'); wiggle(zone); toast('先按住起点的小剪刀，再沿着虚线顺时针慢慢滑'); return;
    }
    e.preventDefault(); winCutDrag = { id: id, pid: e.pointerId, zone: zone, last: winCutAngle(p), lastQuarter: Math.floor((state.windows.cut[id] || 0) * 4) };
    zone.classList.add('is-cutting'); try { zone.setPointerCapture(e.pointerId); } catch (err) {}
    haptic(8);
  }
  function winCutMove(e) {
    if (!winCutDrag || e.pointerId !== winCutDrag.pid) return;
    var zone = winCutDrag.zone, id = winCutDrag.id; if (!zone.isConnected) { winCutDrag = null; return; }
    var p = winCutPoint(zone, e), rad = Math.hypot(p.x - 211, p.y - 211), a = winCutAngle(p), d = a - winCutDrag.last;
    while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    winCutDrag.last = a;
    if (rad < 158 || rad > 247 || d <= 0 || d > .52) return; // 必须贴近圆周、顺时针逐步滑，不能跨圈跳进度
    var cur = state.windows.cut[id] || 0, np = Math.min(1, cur + d / (Math.PI * 2)); state.windows.cut[id] = np;
    paintWindowCut(np); if (np >= 1 || np - cur > .018) sound('tick');
    var quarter = Math.min(4, Math.floor(np * 4 + .001)); if (quarter > winCutDrag.lastQuarter) { winCutDrag.lastQuarter = quarter; haptic(quarter >= 4 ? [12, 24, 18] : 7); if (quarter < 4) sound('light'); }
    if (np >= 1) completeWindowCut(id, zone);
  }
  function winCutUp(e) {
    if (!winCutDrag || e.pointerId !== winCutDrag.pid) return;
    var d = winCutDrag; winCutDrag = null; d.zone.classList.remove('is-cutting'); try { d.zone.releasePointerCapture(e.pointerId); } catch (err) {}
  }
  function winCutKey(e) {
    var zone = e.target.closest ? e.target.closest('#winCutZone') : null; if (!zone || state.windows.done[zone.dataset.win]) return;
    if (e.key !== 'ArrowRight' && e.key !== ' ') return; e.preventDefault(); var id = zone.dataset.win, np = Math.min(1, (state.windows.cut[id] || 0) + (e.key === ' ' ? .05 : .08)); state.windows.cut[id] = np; paintWindowCut(np); if (np >= 1) completeWindowCut(id, zone);
  }
  function initWindowCutControls() {
    var host = $('#winGallery'); if (!host) return;
    host.addEventListener('pointerdown', winCutDown); host.addEventListener('keydown', winCutKey);
    window.addEventListener('pointermove', winCutMove, { passive: true }); window.addEventListener('pointerup', winCutUp); window.addEventListener('pointercancel', winCutUp);
  }
  function completeWindowCut(id, zone) {
    var w = WINDOW_BY_ID[id]; if (!w || state.windows.done[id]) return;
    if (winCutDrag) { winCutDrag = null; }
    winCutDrag = null; state.windows.done[id] = true; state.windows.cut[id] = 1; haptic([12, 24, 18]); sound('complete');
    if (zone) { zone.classList.add('is-done'); zone.classList.remove('is-cutting'); zone.setAttribute('aria-disabled', 'true'); zone.setAttribute('aria-valuenow', '100'); }
    paintWindowCut(1);
    var doneHint = $('.win-cut-hint'); if (doneHint) doneHint.lastChild.textContent = '窗景已剪下，圆形火漆印已收入背包';
    var card = $('.win-focus-card[data-win="' + id + '"]'); if (card) { card.classList.add('is-opening'); popBurst(card.querySelector('.win-art')); setTimeout(function () { card.classList.remove('is-opening'); }, 850); card.classList.add('is-done'); }
    renderWindowsProgress();
    var earned = awardCoins(2, '火漆印');
    var got = ownedSealIds().length;
    toast('剪下「' + w.season + ' · ' + w.name + '」 · 获得圆形窗景火漆印，翠微币 +' + earned + '，已收 ' + got + ' / 4');
    setTimeout(function () {
      showReward({ type: 'seal', title: w.season + ' · ' + w.name + ' 火漆印', kind: '02 / 四时窗景 · 圆形窗景火漆印', items: [w], note: (got === F.WINDOWS.length ? '春湖、夏园、秋山、冬城四枚圆形窗景火漆印已全部集齐！' : '已收入背包的「火漆印」标签。') + ' 这枚火漆印为你赚到 ' + earned + ' 枚翠微币，可以到文化手账左下角的「翠微卡包」抽一袋好运。', bagTab: 'seals' });
    }, reduceMotion ? 60 : 480);
  }
  function selectWinTab(id) {
    if (!WINDOW_BY_ID[id] || state.windows.active === id) return;
    state.windows.active = id; renderWindows();
  }
  // ---------- 03 文化建设 · v20 文化海报刮刮乐 ----------
  function renderCulture() {
    var track = $('#cultureTrack'); if (!track) return;
    var cur = ((state.culture.current % F.CULTURE.length) + F.CULTURE.length) % F.CULTURE.length; state.culture.current = cur;
    track.innerHTML = F.CULTURE.map(function (it, i) {
      var p = CULTURE_POSTERS[it.id] || { foil: ['#D9D5C2', '#EBD79C', '#B4C9C1', '#F1E5C1'], no: pad2(i + 1) };
      var done = !!state.culture.done[it.id];
      var foil = p.foil || ['#D9D5C2', '#EBD79C', '#B4C9C1', '#F1E5C1'];
      var overlay = done ? '<span class="culture-card-unlocked">已解锁</span>' :
        '<span class="culture-card-foil" aria-hidden="true" style="--foil1:' + foil[0] + ';--foil2:' + foil[1] + ';--foil3:' + foil[2] + ';--foil4:' + foil[3] + '">' +
          '<span class="foil-issue">' + (p.no || pad2(i + 1)) + ' / 05</span><span class="foil-star"></span><span class="foil-name">' + it.name + '</span><span class="foil-en">' + (p.en || 'CUIHUI CULTURE POSTER') + '</span><span class="foil-scratch">刮开海报</span>' +
        '</span>';
      return '<button class="culture-card is-locked" type="button" data-culture-card="' + it.id + '" aria-label="' + (done ? '已解锁：' : '未解锁：') + it.name + '文化海报">' +
        '<span class="culture-card-art">' + (p.svg || '') + '</span>' + overlay + '</button>';
    }).join('');
    applyCultureCurrent(cur);
  }
  // 仅更新已有卡片的相对位置/缩放/倾斜，让同一批DOM在过渡时真正连续滑动
  function applyCultureCurrent(next) {
    var track = $('#cultureTrack'); if (!track) return;
    var n = F.CULTURE.length, cur = ((next % n) + n) % n; state.culture.current = cur;
    $$('.culture-card', track).forEach(function (b, i) {
      var delta = ((i - cur + n + Math.floor(n / 2)) % n) - Math.floor(n / 2), abs = Math.abs(delta), it = F.CULTURE[i];
      var tx = delta === 0 ? 0 : (abs === 1 ? delta * 244 : delta * 460);
      var sc = abs === 0 ? 1 : (abs === 1 ? .81 : .62);
      var tilt = delta < 0 ? -(abs === 1 ? 1.2 : 2.2) : (delta > 0 ? (abs === 1 ? 1.2 : 2.2) : 0);
      var done = !!state.culture.done[b.dataset.cultureCard];
      b.className = 'culture-card ' + (delta === 0 ? 'is-center' : (delta < 0 ? 'is-left' : 'is-right')) + (abs === 2 ? ' is-far' : '') + (done ? ' is-done' : ' is-locked');
      b.style.setProperty('--tx', tx + 'px'); b.style.setProperty('--sc', sc); b.style.setProperty('--tilt', tilt + 'deg');
      b.setAttribute('aria-current', delta === 0 ? 'true' : 'false');
      b.setAttribute('aria-label', (done ? '已解锁：' : '未解锁：') + it.name + '文化海报' + (delta === 0 ? '，点击' + (done ? '欣赏' : '开始刮开') : '，点击移到中间'));
    });
    var it = F.CULTURE[cur], p = CULTURE_POSTERS[it.id] || {}, ids = CULTURE_REWARDS[it.id] || [];
    var nn = $('#cultureNowNo'); if (nn) nn.textContent = pad2(cur + 1) + ' / 05';
    var nm = $('#cultureNowName'); if (nm) nm.textContent = it.name;
    var ns = $('#cultureNowShort'); if (ns) ns.textContent = it.short;
    var nr = $('#cultureNowReward'); if (nr) nr.textContent = '解锁奖励 · ' + ids.length + '枚文化贴纸';
    var nk = $('#cultureNowStickers'); if (nk) nk.innerHTML = ids.map(function (sid) { var s = STICKER_BY_ID[sid]; return s ? '<span class="culture-now-sticker" title="' + s.name + '"><img src="' + s.img + '" alt="' + s.name + '" loading="lazy" decoding="async"></span>' : ''; }).join('');
    var doneN = Object.keys(state.culture.done).length;
    var c = $('#cultureCount'); if (c) c.textContent = doneN;
    var dots = $('#cultureDots'); if (dots) dots.innerHTML = F.CULTURE.map(function (x) { return '<span class="chip-dot' + (state.culture.done[x.id] ? ' is-on' : '') + '"></span>'; }).join('');
    var pager = $('#culturePager'); if (pager) pager.innerHTML = F.CULTURE.map(function (x, i) { return '<button class="culture-pager-dot' + (i === cur ? ' is-active' : '') + (state.culture.done[x.id] ? ' is-done' : '') + '" type="button" data-culture-dot="' + i + '" aria-label="第' + (i + 1) + '张：' + x.name + (state.culture.done[x.id] ? '，已解锁' : '') + '" aria-current="' + (i === cur ? 'true' : 'false') + '">' + pad2(i + 1) + '</button>'; }).join('');
    updateChrome();
  }
  function rotateCulture(step) {
    if (!scratchLayer || !scratchLayer.hidden) return;
    var n = F.CULTURE.length; applyCultureCurrent(state.culture.current + step); sound('tick');
  }
  function initCultureCarousel() {
    var car = $('#cultureCarousel'); if (!car || car.dataset.ready) return; car.dataset.ready = '1';
    $('#culturePrev').addEventListener('click', function () { rotateCulture(-1); });
    $('#cultureNext').addEventListener('click', function () { rotateCulture(1); });
    var pager = $('#culturePager');
    if (pager) pager.addEventListener('click', function (e) {
      var b = e.target.closest('[data-culture-dot]'); if (!b) return;
      var i = +b.dataset.cultureDot; if (i === state.culture.current) return;
      applyCultureCurrent(i); sound('tick');
    });
    var suppressClick = 0, drag = null, STEP = 244;
    car.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return; if (e.target.closest('.culture-arrow')) return;
      var ap = clientToArt(e.clientX, e.clientY);
      drag = { pid: e.pointerId, x: ap.x, y: ap.y, lastX: ap.x, lastT: performance.now(), v: 0, moved: false };
    });
    car.addEventListener('pointermove', function (e) {
      if (!drag || drag.pid !== e.pointerId) return;
      var ap = clientToArt(e.clientX, e.clientY), dx = ap.x - drag.x, dy = ap.y - drag.y;
      if (!drag.moved) {
        if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
          drag.moved = true; car.classList.add('is-dragging');
          try { car.setPointerCapture(e.pointerId); } catch (err) {}
        } else return;
      }
      var now = performance.now(), dt = Math.max(1, now - drag.lastT);
      drag.v = drag.v * .55 + ((ap.x - drag.lastX) / dt) * .45; drag.lastX = ap.x; drag.lastT = now;
      // 1:1 跟手：不重建卡片，只把指针位移实时加到每张海报的 transform 上
      car.style.setProperty('--dragx', dx.toFixed(1) + 'px');
      drag.dx = dx;
    });
    function endCultureDrag(e, cancelled) {
      if (!drag || drag.pid !== e.pointerId) return;
      var d = drag; drag = null; car.classList.remove('is-dragging');
      if (!d.moved) return;
      try { car.releasePointerCapture(e.pointerId); } catch (err) {}
      var endArt = cancelled ? null : clientToArt(e.clientX, e.clientY);
      var dx = (cancelled ? d.dx : endArt.x - d.x) || 0; suppressClick = Date.now() + 320;
      // 先恢复原有 CSS transitions 并把指针临时位移归零，再更新 current：
      // 同一批卡片从“手指拖到的位置”弹性滑到最近的卡位，而不是重建DOM直接切换。
      car.style.setProperty('--dragx', '0px');
      if (cancelled) return;
      var step = Math.round(-dx / STEP);
      if (!step && Math.abs(dx) >= 58) step = dx < 0 ? 1 : -1;
      if (!step && Math.abs(d.v) > .55 && Math.abs(dx) > 12) step = d.v < 0 ? 1 : -1;
      if (step) { applyCultureCurrent(state.culture.current + step); sound('tick'); }
    }
    car.addEventListener('pointerup', function (e) { endCultureDrag(e, false); });
    car.addEventListener('pointercancel', function (e) { endCultureDrag(e, true); });
    car.addEventListener('click', function (e) {
      if (Date.now() < suppressClick) return;
      var b = e.target.closest('[data-culture-card]'); if (!b) return;
      var id = b.dataset.cultureCard, idx = F.CULTURE.map(function (x) { return x.id; }).indexOf(id); if (idx < 0) return;
      var delta = ((idx - state.culture.current + F.CULTURE.length + Math.floor(F.CULTURE.length / 2)) % F.CULTURE.length) - Math.floor(F.CULTURE.length / 2);
      if (delta === 0) openScratch(id);
      else { applyCultureCurrent(idx); sound('tick'); }
    });
  }

  // v32：Canvas destination-out 刮涂，扫描覆盖率达到 80% 就立即解锁并呈现完整海报。
  var SCR_W = 880, SCR_H = 1204, SCR_BRUSH = 74, SCR_COMPLETE = .8;
  var scratchState = { id: null, ctx: null, drawing: false, pid: null, last: null, progress: 0, completed: false, already: false, claimed: false, lastEval: 0, prevScroll: 0 };
  function scratchCanvasInit(id) {
    var canvas = $('#scratchCanvas'), p = CULTURE_POSTERS[id]; if (!canvas || !p) return null;
    canvas.width = SCR_W; canvas.height = SCR_H;
    var ctx = canvas.getContext('2d'); if (!ctx) return null;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, SCR_W, SCR_H);
    var f = p.foil || ['#D8D7C8', '#F1DFAE', '#B3CAC7', '#F8E9C3'];
    var g = ctx.createLinearGradient(0, 0, SCR_W, SCR_H);
    g.addColorStop(0, f[0]); g.addColorStop(.34, f[1]); g.addColorStop(.68, f[2]); g.addColorStop(1, f[3]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, SCR_W, SCR_H);
    // 金属箔的斜向高光与细纹
    for (var i = -4; i < 11; i++) {
      ctx.save(); ctx.globalAlpha = .11; ctx.fillStyle = i % 2 ? '#FFFFFF' : '#755927'; ctx.translate(i * 124 - 250, 0); ctx.rotate(-.42); ctx.fillRect(0, -700, i % 2 ? 25 : 8, 2600); ctx.restore();
    }
    ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
    for (var r = 95; r < 650; r += 95) { ctx.globalAlpha = .10; ctx.beginPath(); ctx.arc(440, 560, r, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
    // 确定性的微小星尘，像一张待刮的纪念烫金卡
    var seed = 2231; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    ctx.save();
    for (var k = 0; k < 150; k++) { var xx = rnd() * SCR_W, yy = rnd() * SCR_H, rr = 1.2 + rnd() * 3; ctx.globalAlpha = .10 + rnd() * .14; ctx.fillStyle = k % 3 ? '#FFFFFF' : '#6C5A3A'; ctx.beginPath(); ctx.arc(xx, yy, rr, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    return ctx;
  }
  function scratchPoint(e) {
    var r = $('#scratchCanvas').getBoundingClientRect();
    if (document.body.classList.contains('is-portrait-board')) return { x: (e.clientY - r.top) / r.height * SCR_W, y: (r.right - e.clientX) / r.width * SCR_H };
    return { x: (e.clientX - r.left) / r.width * SCR_W, y: (e.clientY - r.top) / r.height * SCR_H };
  }
  function scratchPaintDot(ctx, p) { ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(p.x, p.y, SCR_BRUSH, 0, Math.PI * 2); ctx.fill(); }
  function scratchPaintLine(ctx, a, b) { ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = SCR_BRUSH * 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  function scratchMeasure(force) {
    var s = scratchState, ctx = s.ctx; if (!ctx || s.completed) return;
    var now = performance.now(); if (!force && now - s.lastEval < 70) return; s.lastEval = now;
    var data = ctx.getImageData(0, 0, SCR_W, SCR_H).data, total = 0, clear = 0;
    for (var y = 3; y < SCR_H; y += 8) for (var x = 3; x < SCR_W; x += 8) { total++; if (data[(y * SCR_W + x) * 4 + 3] < 48) clear++; }
    var progress = total ? clear / total : 0; if (progress > s.progress) s.progress = progress;
    var pct = Math.min(99, Math.floor(progress * 100));
    $('#scratchBar').style.width = pct + '%'; $('#scratchPercent').textContent = pct + '%';
    if (pct > 0) $('#scratchLayer').classList.add('is-starting');
    if (progress < SCR_COMPLETE) $('#scratchStatus').textContent = pct > 0 ? '刮开 ' + pct + '% · 涂到 80% 解锁完整海报' : '按住并拖动涂层，刮开 80% 就解锁完整海报';
    if (progress >= SCR_COMPLETE) completeScratch();
  }
  function completeScratch() {
    var s = scratchState, id = s.id; if (!id || s.completed) return;
    s.completed = true; s.progress = 1; s.drawing = false;
    var layer = $('#scratchLayer'); layer.classList.add('is-revealed'); layer.classList.remove('is-starting');
    $('#scratchBar').style.width = '100%'; $('#scratchPercent').textContent = '100%';
    $('#scratchStatus').textContent = '完整海报已解锁 · 微动效正在悄悄发生';
    $('#scratchReward').classList.add('is-show');
    var claim = $('#scratchClaim'); claim.hidden = false; claim.textContent = '收下海报与贴纸 →';
    state.culture.done[id] = true;
    sound('complete'); setTimeout(function () { popBurst($('#scratchArt')); }, 260);
    renderCulture();
  }
  function openScratch(id) {
    if (!CULTURE_POSTERS[id] || !scratchLayer || !scratchLayer.hidden) return;
    if (state.tourOpen || state.destOpen || state.busy) return;
    var it = CULTURE_BY_ID[id], p = CULTURE_POSTERS[id]; if (!it || !p) return;
    var already = !!state.culture.done[id];
    state.culture.scratchId = id;
    scratchState = { id: id, ctx: null, drawing: false, pid: null, last: null, progress: already ? 1 : 0, completed: already, already: already, claimed: already, lastEval: 0, prevScroll: 0 };
    scratchLayer.hidden = false; scratchLayer.classList.remove('is-revealed', 'is-starting'); scratchLayer.classList.toggle('is-already', already);
    if (document.body.classList.contains('is-mobile-landscape')) {
      var mvp = $('#viewport'), modal = $('.scratch-modal');
      if (mvp && modal) {
        scratchState.prevScroll = mvp.scrollTop; var mr = modal.getBoundingClientRect(), over = mr.bottom - (window.innerHeight - 2);
        if (over > 0) mvp.scrollTop = Math.min(mvp.scrollHeight - mvp.clientHeight, mvp.scrollTop + over);
      }
    }
    $('#scratchArt').innerHTML = p.svg; $('#scratchNo').textContent = (p.no || pad2(F.CULTURE.indexOf(it) + 1)) + ' / 05';
    $('#scratchTitle').textContent = it.name; $('#scratchShort').textContent = it.short; $('#scratchDesc').textContent = it.desc;
    $('#scratchTrans').textContent = '设计转译 · ' + (it.trans || '').replace(/^转译：/, '');
    var ids = CULTURE_REWARDS[id] || [];
    $('#scratchStickerRow').innerHTML = ids.map(function (sid) { var st = STICKER_BY_ID[sid]; return st ? '<span title="' + st.name + '"><img src="' + st.img + '" alt="' + st.name + '"></span><small>' + st.name + '</small>' : ''; }).join('');
    $('#scratchBar').style.width = already ? '100%' : '0%'; $('#scratchPercent').textContent = already ? '100%' : '0%';
    $('#scratchReward').classList.toggle('is-show', already);
    $('#scratchPrompt').style.display = already ? 'none' : '';
    var claim = $('#scratchClaim'); claim.hidden = !already; claim.textContent = already ? '收起海报' : '收下海报与贴纸 →';
    if (already) { $('#scratchStatus').textContent = '已收下的海报 · 点一点让它轻轻动一下'; $('#scratchCanvas').style.pointerEvents = 'none'; return; }
    $('#scratchStatus').textContent = '按住并拖动涂层，刮开 80% 就解锁完整海报';
    scratchState.ctx = scratchCanvasInit(id); $('#scratchCanvas').style.pointerEvents = 'auto';
  }
  function closeScratchModal() {
    if (!scratchLayer || scratchLayer.hidden) return;
    var prevScroll = scratchState.prevScroll || 0;
    scratchLayer.hidden = true; scratchLayer.classList.remove('is-revealed', 'is-starting', 'is-already');
    state.culture.scratchId = null; scratchState.id = null; scratchState.ctx = null; scratchState.drawing = false; scratchState.last = null;
    var c = $('#scratchCanvas'); if (c) { try { var x = c.getContext('2d'); x.clearRect(0, 0, SCR_W, SCR_H); } catch (e) {} }
    if (document.body.classList.contains('is-mobile-landscape')) { var mvp = $('#viewport'); if (mvp) mvp.scrollTop = prevScroll; }
  }
  function claimScratchReward() {
    var s = scratchState, id = s.id; if (!id || !s.completed || s.already || s.claimed) return;
    s.claimed = true; closeScratchModal();
    var it = CULTURE_BY_ID[id], items = (CULTURE_REWARDS[id] || []).map(function (sid) { return STICKER_BY_ID[sid]; });
    var all = Object.keys(state.culture.done).length === F.CULTURE.length;
    var title = items.length === 1 ? items[0].name : it.name + ' · ' + items.length + ' 枚贴纸';
    var cultureCoins = awardCoins(items.length * 2, '文化贴纸');
    var note = (all ? '五张文化海报与十枚文化贴纸已全部集齐，去背包里看看这份属于城院的收藏。' : '「' + it.name + '」文化海报已收下，' + items.length + ' 枚文化贴纸正在飞进背包。') + ' 每枚新贴纸得2枚翠微币，共 +' + cultureCoins + '，去左下角「翠微卡包」试试手气吧。';
    setTimeout(function () { showReward({ type: 'stickers', title: title, kind: '03 / 文化建设 · 文化贴纸', items: items, note: note, bagTab: 'stickers' }); }, reduceMotion ? 60 : 300);
  }
  function requestCloseScratch() {
    if (!scratchLayer || scratchLayer.hidden) return;
    if (scratchState.completed && !scratchState.already && !scratchState.claimed) { sound('pop'); claimScratchReward(); return; }
    sound('paper'); closeScratchModal();
  }
  function initScratchControls() {
    if (!scratchLayer) return;
    var canvas = $('#scratchCanvas');
    scratchLayer.addEventListener('click', function (e) { if (e.target === scratchLayer) requestCloseScratch(); });
    $('#scratchClose').addEventListener('click', requestCloseScratch);
    $('#scratchClaim').addEventListener('click', function () { if (scratchState.already) { closeScratchModal(); } else if (scratchState.completed) claimScratchReward(); });
    canvas.addEventListener('pointerdown', function (e) {
      var s = scratchState; if (!s.ctx || s.completed || s.already || (e.button && e.button !== 0)) return;
      e.preventDefault(); s.drawing = true; s.pid = e.pointerId; s.last = scratchPoint(e);
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      scratchPaintDot(s.ctx, s.last); scratchLayer.classList.add('is-starting'); sound('paper'); scratchMeasure(true);
    });
    canvas.addEventListener('pointermove', function (e) {
      var s = scratchState; if (!s.drawing || s.pid !== e.pointerId || !s.ctx) return;
      e.preventDefault(); var p = scratchPoint(e); scratchPaintLine(s.ctx, s.last, p); scratchPaintDot(s.ctx, p); s.last = p; scratchMeasure(false);
    });
    function scratchEnd(e) {
      var s = scratchState; if (!s.drawing || s.pid !== e.pointerId) return;
      s.drawing = false; try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      scratchMeasure(true);
    }
    canvas.addEventListener('pointerup', scratchEnd); canvas.addEventListener('pointercancel', scratchEnd);
    // 已解锁后的海报可点一下再触发一次轻微闪烁
    var posterStage = $('#scratchPoster');
    if (posterStage) posterStage.addEventListener('pointerdown', function () { if (scratchState.already) { var a = $('#scratchArt'); if (a) popBurst(a); } });
  }

  // ---------- 收集物奖励弹层 ----------
  function rewardThumbHtml(type, item) {
    if (type === 'board') return '<div class="reward-thumb is-board"><img src="' + item.img + '" alt="' + item.label + ' 背景板"></div>';
    if (type === 'seal') return '<div class="reward-thumb is-seal"><img src="' + sealData(item.id) + '" alt="' + item.season + ' · ' + item.name + ' 火漆印"></div>';
    return '<div class="reward-thumb is-sticker"><img src="' + item.img + '" alt="' + item.name + ' 贴纸"></div>';
  }
  function showReward(opts) {
    currentReward = opts;
    if (opts && opts.bagTab) state.bagPreferred = opts.bagTab;
    sound(opts.type === 'seal' ? 'stamp' : 'reward');
    $('#rewardKind').textContent = opts.kind || '收集物';
    $('#rewardTitle').textContent = opts.title || '新的收集物';
    $('#rewardNote').textContent = opts.note || '';
    $('#rewardItems').innerHTML = (opts.items || []).map(function (item) { return rewardThumbHtml(opts.type, item); }).join('');
    rewardLayer.hidden = false;
    var btn = $('#rewardClose'); if (btn) { try { btn.focus(); } catch (e) {} }
  }
  function tossRewardToBag(src, fromRect) {
    var target = $('#openBag'); if (!target || !src || !fromRect) return;
    var tr = target.getBoundingClientRect();
    if (!tr.width) return;
    // v24 · 手机竖屏时画板整体旋转了90°：飞行物是body直属fixed元素，需要自己补上90°朝向并使用交换后的宽高
    var rotatedToss = document.body.classList.contains('is-portrait-board');
    var el = document.createElement('img');
    el.className = 'bag-toss-item'; el.alt = ''; el.src = src;
    var tw = rotatedToss ? fromRect.height : fromRect.width, th = rotatedToss ? fromRect.width : fromRect.height;
    el.style.width = tw + 'px'; el.style.height = th + 'px';
    el.style.objectFit = 'contain';
    document.body.appendChild(el);
    var targetCx = rotatedToss ? tr.left + tr.width / 2 : tr.left + tr.width * .38;
    var targetCy = rotatedToss ? tr.top + tr.height * .38 : tr.top + tr.height / 2;
    var startX = rotatedToss ? fromRect.left + (th - tw) / 2 : fromRect.left;
    var startY = rotatedToss ? fromRect.top + (tw - th) / 2 : fromRect.top;
    var endX = targetCx - tw / 2, endY = targetCy - th / 2;
    var dx = endX - startX, dy = endY - startY;
    var lift = Math.max(120, Math.min(230, Math.abs(dx) * .18 + 110));
    var lx = rotatedToss ? lift : 0, ly = rotatedToss ? 0 : lift, baseRot = rotatedToss ? 90 : 0;
    var anim = null;
    try {
      anim = el.animate([
        { transform: 'translate(' + startX + 'px,' + startY + 'px) rotate(' + baseRot + 'deg) scale(1)', opacity: 1, offset: 0 },
        { transform: 'translate(' + (startX + dx * .48 + lx) + 'px,' + (startY + dy * .42 - ly) + 'px) rotate(' + (baseRot + 120) + 'deg) scale(.92)', opacity: 1, offset: .42 },
        { transform: 'translate(' + (startX + dx * .86 + lx * .58) + 'px,' + (startY + dy * .82 - ly * .58) + 'px) rotate(' + (baseRot + 275) + 'deg) scale(.48)', opacity: 1, offset: .78 },
        { transform: 'translate(' + endX + 'px,' + endY + 'px) rotate(' + (baseRot + 345) + 'deg) scale(.16)', opacity: .86, offset: 1 }
      ], { duration: 920, easing: 'cubic-bezier(.3,.05,.45,.95)', fill: 'forwards' });
    } catch (e) {}
    var finishToss = function () {
      if (el.parentNode) el.remove();
      target.classList.remove('is-catching'); void target.offsetWidth; target.classList.add('is-catching');
      sound('bag');
      // 物品真正落入背包的这一拍：手机端短促双脉冲触感，多件依次落袋就依次轻震
      haptic([14, 28, 22]);
      setTimeout(function () { target.classList.remove('is-catching'); }, 720);
    };
    if (anim) anim.onfinish = finishToss; else setTimeout(finishToss, 50);
  }
  function closeReward() {
    if (rewardLayer.hidden || !currentReward) return;
    var opts = currentReward;
    var goods = $$('.reward-thumb img', rewardLayer).map(function (img) { return { src: img.getAttribute('src'), rect: img.getBoundingClientRect() }; }).filter(function (g) { return g.src && g.rect.width; });
    rewardLayer.hidden = true; currentReward = null;
    if (!reduceMotion && goods.length) {
      // 等奖励层退场的下一帧开始，多个物品每只间隔 185ms 依次抛向底部背包
      requestAnimationFrame(function () {
        goods.forEach(function (g, i) { setTimeout(function () { tossRewardToBag(g.src, g.rect); }, 80 + i * 185); });
      });
    } else if (goods.length) haptic([14, 28, 22]);
  }

  // ---------- 背包 ----------
  function openBag(tab) {
    if (tab) state.bagTab = tab;
    else if (state.bagPreferred) { state.bagTab = state.bagPreferred; state.bagPreferred = null; }
    clearTimeout(bagCloseTimer);
    state.bagClosing = false; bagLayer.classList.remove('is-closing'); sound('bag'); renderBag(); bagLayer.hidden = false;
    if (document.body.classList.contains('is-mobile-landscape')) {
      var mvp = $('#viewport'); if (mvp) { state.bagPrevScroll = mvp.scrollTop; mvp.scrollTo({ top: mvp.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' }); }
    }
    var c = $('#bagClose'); if (c) { try { c.focus(); } catch (e) {} }
  }
  function closeBag() {
    if (bagLayer.hidden || state.bagClosing) return;
    state.bagClosing = true; bagLayer.classList.add('is-closing'); sound('paper');
    bagCloseTimer = setTimeout(function () {
      bagLayer.hidden = true; bagLayer.classList.remove('is-closing'); state.bagClosing = false;
      if (document.body.classList.contains('is-mobile-landscape')) { var mvp = $('#viewport'); if (mvp) mvp.scrollTop = state.bagPrevScroll || 0; }
    }, reduceMotion ? 0 : 280);
  }
  function renderBag() {
    var host = $('#bagBody'); if (!host) return;
    $$('.bag-tab').forEach(function (b) { var on = b.dataset.bagTab === state.bagTab; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    var html = '', foot = '';
    if (state.bagTab === 'boards') {
      foot = '完成第 01 章的六景拼贴并保存，即可获得背景板（最多 4 张，可删除）。在明信片页把它们设为底图。';
      for (var i = 0; i < 4; i++) {
        var b = state.scenery.saved[i];
        if (b) {
          var using = state.postcard.backgroundId === b.id;
          html += '<article class="bag-card is-board is-owned is-usable"><div class="bag-art"><img src="' + b.img + '" alt="' + b.label + ' 背景板"></div><b class="bag-name">' + b.label + '</b><span class="bag-sub">校园风景背景板 · 由六景拼贴保存</span><div class="bag-actions"><button type="button" data-bag-board="' + b.id + '"' + (using ? ' disabled' : '') + '>' + (using ? '当前明信片背景' : '设为明信片背景') + '</button><button class="bag-act-del" type="button" data-delete-board="' + b.id + '">删除</button></div></article>';
        } else {
          html += '<article class="bag-card is-board is-locked"><div class="bag-art">＋</div><b class="bag-name">空背景板位 ' + (i + 1) + '</b><span class="bag-sub">到第 01 章完成风景拼贴并保存后获得</span></article>';
        }
      }
      html += '<div class="bag-subhead"><b>稀有背景板 · 金辉与四色彩光</b><span>' + RARE_BGS.concat([MAP_BOARD4]).filter(function (r) { return GACHA && GACHA.rareOwned(r.id); }).length + ' / 4 · 3款抽卡 + 1款地图</span></div>' + RARE_BGS.concat([MAP_BOARD4]).map(function (rb) {
        var got = !!(GACHA && GACHA.rareOwned(rb.id)), using = state.postcard.backgroundId === rb.id;
        var rq = rb.quality || 'rainbow', goldRare = rq === 'gold';
        return '<article class="bag-card is-board is-rare style-' + rq + (got ? ' is-owned is-usable' : ' is-locked') + '"' + (!got && rb.mapOnly ? ' data-locked-clue="' + rb.id + '" role="button" tabindex="0"' : '') + '><div class="bag-art' + (got ? '' : ' rare-mystery') + '">' + (got ? '<img src="' + rb.img + '" alt="' + rb.name + '">' : '<span>？</span>') + '</div><b class="bag-name">' + (got ? rb.label : '？？？') + '</b><span class="bag-sub">' + (got ? '稀有背景板 · ' + rb.sub + ' · ' + (goldRare ? '金辉限定' : '四色彩光') : (rb.mapOnly ? '尚未解锁 · 点击查看寻物线索' : (goldRare ? '金光限定 · 抽到前保持未知' : '彩光限定 · 抽到前保持未知'))) + '</span>' + (got ? '<div class="bag-actions"><button type="button" data-bag-board="' + rb.id + '"' + (using ? ' disabled' : '') + '>' + (using ? '当前明信片背景' : '设为明信片背景') + '</button></div>' : '') + '</article>';
      }).join('');
      html = '<div class="bag-grid">' + html + '</div>';
    } else if (state.bagTab === 'seals') {
      foot = '剪下窗景获得圆形火漆印；抽卡还可能得到带光滑光泽的紫色品质、金辉款，以及两枚彩光限定稀有火漆印。在这里查看/换款，再到明信片固定印位使用。';
      html = '<div class="bag-grid">' + F.WINDOWS.map(function (w) {
        var got = ownedSealIds().indexOf(w.id) >= 0, sty = chosenStyle('seal', w.id);
        return '<article class="bag-card is-seal style-' + sty + (got ? ' is-owned is-usable' : ' is-locked') + '"><div class="bag-art"><img src="' + sealData(w.id, sty) + '" alt="' + w.season + ' · ' + w.name + ' ' + qualityShort(sty) + '圆形窗景火漆印"></div><b class="bag-name">' + w.season + ' · ' + w.name + '</b><span class="bag-sub">' + (got ? '圆形窗景火漆印 · ' + qualityShort(sty) : '在第 02 章沿窗景外圈虚线滑动，剪下「' + w.season + '」的窗景获得') + '</span>' + (got ? styleSwitches('seal', w.id) + '<div class="bag-actions"><button type="button" data-bag-seal="' + w.id + '">设为固定火漆印</button></div>' : '') + '</article>';
      }).join('') + '<div class="bag-subhead"><b>稀有火漆印 · 静候彩光</b><span>' + RARE_SEALS.filter(function (r) { return GACHA && GACHA.rareOwned(r.id); }).length + ' / 2 · 彩光限定</span></div>' + RARE_SEALS.map(function (rs) {
        var got = !!(GACHA && GACHA.rareOwned(rs.id)), fixed = state.postcard.sealId === rs.id;
        return '<article class="bag-card is-seal is-rare is-rare-seal style-rainbow' + (got ? ' is-owned is-usable' : ' is-locked') + '"><div class="bag-art' + (got ? '' : ' rare-mystery') + '">' + (got ? '<img src="' + rs.img + '" alt="' + rs.name + '">' : '<span>？</span>') + '</div><b class="bag-name">' + (got ? rs.label : '？？？') + '</b><span class="bag-sub">' + (got ? '稀有火漆印 · ' + rs.sub + ' · 稀有款式' : '彩光限定 · 抽到前保持未知') + '</span>' + (got ? '<div class="bag-actions"><button type="button" data-bag-seal="' + rs.id + '">' + (fixed ? '当前固定印位' : '设为固定火漆印') + '</button></div>' : '') + '</article>';
      }).join('') + '<div class="bag-subhead"><b>金辉火漆印 · 翠微君珍藏</b><span>' + TREASURE_SEALS.filter(function (r) { return GACHA && GACHA.rareOwned(r.id); }).length + ' / 8 · 金色品质</span></div>' + TREASURE_SEALS.map(function (rs) {
        var got = !!(GACHA && GACHA.rareOwned(rs.id)), fixed = pcOwnedSealId() === rs.id;
        return '<article class="bag-card is-seal is-rare is-rare-seal style-gold' + (got ? ' is-owned is-usable' : ' is-locked') + '"' + (!got && rs.source === 'map' ? ' data-locked-clue="' + rs.id + '" role="button" tabindex="0"' : '') + ' data-treasure="' + rs.id + '"><div class="bag-art' + (got ? '' : ' rare-mystery') + '">' + (got ? '<img src="' + rs.img + '" alt="' + rs.name + '">' : '<span>？</span>') + '</div><b class="bag-name">' + (got ? rs.label : '？？？') + '</b><span class="bag-sub">' + (got ? '金辉火漆印 · ' + rs.sub + ' · ' + (rs.source === 'map' ? '翠微君馈赠' : '金光卡池限定') : (rs.source === 'map' ? '尚未解锁 · 点击查看寻物线索' : '金色品质限定 · 抽到金光时揭晓')) + '</span>' + (got ? '<div class="bag-actions"><button type="button" data-bag-seal="' + rs.id + '">' + (fixed ? '当前固定印位' : '设为固定火漆印') + '</button></div>' : '') + '</article>';
      }).join('') + '</div>';
    } else {
      foot = '十枚文化贴纸来自原五个文化互动；四款金辉团扇/乌纱/书生/将相为金光品质限定贴纸。普通文化贴纸的紫色品质只增加光滑光泽，不改变原色；所有已拥有贴纸均可在明信片页自由拼贴。';
      var owned = ownedStickerIds();
      html = '<div class="bag-grid is-stickers">' + STICKERS.filter(function (s) { return !s.goldOnly; }).map(function (s) {
        var got = owned.indexOf(s.id) >= 0, group = '';
        F.CULTURE.forEach(function (c) { if ((CULTURE_REWARDS[c.id] || []).indexOf(s.id) >= 0) group = c.name; });
        var sty = chosenStyle('sticker', s.id);
        return '<article class="bag-card is-sticker style-' + sty + (got ? ' is-owned is-usable' : ' is-locked') + '"><div class="bag-art"><img src="' + stickerHref(s.id, sty) + '" alt="' + s.name + ' ' + qualityShort(sty) + '贴纸"></div><b class="bag-name">' + (got ? s.name : '？？？') + '</b><span class="bag-sub">' + (got ? '文化贴纸 · ' + qualityShort(sty) + ' · ' + group : '完成「' + group + '」互动后解锁，也可能在翠微卡包遇见') + '</span>' + (got ? styleSwitches('sticker', s.id) + '<div class="bag-actions"><button type="button" data-bag-sticker="' + s.id + '">贴到明信片</button></div>' : '') + '</article>';
      }).join('') + '<div class="bag-subhead"><b>金辉限定贴纸 · 四款新绘</b><span>' + STICKERS.filter(function (s) { return s.goldOnly && owned.indexOf(s.id) >= 0; }).length + ' / 4 · 金色品质</span></div>' + STICKERS.filter(function (s) { return s.goldOnly; }).map(function (s) {
        var got = owned.indexOf(s.id) >= 0;
        return '<article class="bag-card is-sticker is-gold-only style-gold' + (got ? ' is-owned is-usable' : ' is-locked') + '"><div class="bag-art' + (got ? '' : ' rare-mystery') + '">' + (got ? '<img src="' + stickerHref(s.id, 'gold') + '" alt="' + s.name + ' 金品质贴纸">' : '<span>？</span>') + '</div><b class="bag-name">' + (got ? s.name : '？？？') + '</b><span class="bag-sub">' + (got ? '金品质限定贴纸 · ' + qualityShort('gold') : '金色品质限定 · 抽到金光时揭晓') + '</span>' + (got ? styleSwitches('sticker', s.id) + '<div class="bag-actions"><button type="button" data-bag-sticker="' + s.id + '">贴到明信片</button></div>' : '') + '</article>';
      }).join('') + '</div>';
    }
    host.innerHTML = html; $('#bagFoot').textContent = foot; updateChrome();
  }

  // ---------- 04 贴纸明信片 DIY ----------
  // v48：不再首屏载入约7MB的贴纸/火漆/地图奖励内嵌副本。界面直接使用同名WebP；
  // 只有点击“保存明信片PNG”时才按当前明信片实际用到的款式抓取并转成dataURL（保证SVG栅格化不丢图）。
  var stickerDataCache = {}, exportAssetCache = {};
  function fileToDataURL(blob) { return new Promise(function (resolve, reject) { var fr = new FileReader(); fr.onload = function () { resolve(fr.result); }; fr.onerror = reject; fr.readAsDataURL(blob); }); }
  function fetchAsDataURL(src) { return fetch(src).then(function (r) { if (!r.ok) throw new Error('fetch ' + src); return r.blob(); }).then(fileToDataURL); }
  function inlineExportAsset(src) {
    if (!src || src.indexOf('data:') === 0) return Promise.resolve(src);
    if (exportAssetCache[src]) return Promise.resolve(exportAssetCache[src]);
    return fetchAsDataURL(src).then(function (d) { exportAssetCache[src] = d; return d; }).catch(function () { return src; });
  }
  function preloadStickerAssets() {
    var jobs = [];
    state.postcard.items.forEach(function (it) {
      if (it.kind !== 'sticker') return;
      var style = it.style || chosenStyle(it.kind, it.assetId);
      if (style === 'purple' && GACHA_STYLE_DATA.purple && GACHA_STYLE_DATA.purple[it.assetId]) return;
      var s = STICKER_BY_ID[it.assetId]; if (!s || !s.img || s.img.indexOf('data:') === 0) return;
      var key = style + '|' + it.assetId; if (stickerDataCache[key]) return;
      jobs.push(fetchAsDataURL(s.img).then(function (d) { stickerDataCache[key] = d; }).catch(function () { stickerDataCache[key] = s.img; }));
    });
    return Promise.all(jobs);
  }
  function stickerHref(id, style) {
    style = style || 'blue';
    if (style === 'purple' || style === 'gold') { var styled = GACHA_STYLE_DATA[style] && GACHA_STYLE_DATA[style][id]; if (styled) return styled; }
    var s = STICKER_BY_ID[id]; if (!s) return '';
    return stickerDataCache[style + '|' + id] || s.img;
  }
  // v16：三种默认文本纸条。加入明信片后可拖动 / 自由缩放 / 旋转，并在文本编辑框实时修改。
  var TEXT_PRESETS = [
    // v33：第一个文本贴=墨色主标题+白色描边；第二个=白色字；第三个=墨绿色字，纸上/照片上更醒目。
    { id: 'title', label: '主标题', text: '翠微有信', font: 'serif', fontSize: 54, weight: 700, color: '#102B36', letterSpacing: 4, fill: '#FFF8E6', stroke: '#102B36', textStroke: '#FFFFFF', textStrokeWidth: 6 },
    { id: 'poem', label: '江南短句', text: '一湖春水，半部江南。', font: 'serif', fontSize: 27, weight: 700, color: '#FFFFFF', letterSpacing: 1.2, fill: '#FFF0CE', stroke: '#A63C31' },
    { id: 'sign', label: '学校落款', text: '苏州城市学院 · 2026', font: 'sans', fontSize: 16, weight: 700, color: '#123F36', letterSpacing: .8, fill: '#F5EFE0', stroke: '#102B36' }
  ];
  var TEXT_BY_ID = {};
  TEXT_PRESETS.forEach(function (p) { TEXT_BY_ID[p.id] = p; });
  // v37：文字纸条自定义色卡（一条从白/暖黄经彩度色到墨色的滑动条；颜色随滑块连续插值）
  var PC_TEXT_COLOR_STOPS = ['#FFFFFF', '#FFF1A8', '#FFD166', '#FF9F68', '#F05D6B', '#E85A9D', '#B97BE5', '#7D8BF0', '#50B7F2', '#37C8C2', '#35B78E', '#76C85A', '#2F8A62', '#102B36'];
  function pcHexRgb(hex) { var h = String(hex || '').replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function pcPaletteColor(t) {
    t = Math.max(0, Math.min(1000, Number(t) || 0)); var f = t / 1000 * (PC_TEXT_COLOR_STOPS.length - 1), i = Math.min(PC_TEXT_COLOR_STOPS.length - 2, Math.floor(f)), k = f - i;
    var a = pcHexRgb(PC_TEXT_COLOR_STOPS[i]), b = pcHexRgb(PC_TEXT_COLOR_STOPS[i + 1]);
    return '#' + [0, 1, 2].map(function (j) { return ('0' + Math.round(a[j] + (b[j] - a[j]) * k).toString(16)).slice(-2); }).join('').toUpperCase();
  }
  function pcPalettePosition(hex) {
    var c = pcHexRgb(hex), best = 0, dist = Infinity;
    PC_TEXT_COLOR_STOPS.forEach(function (h, i) { var q = pcHexRgb(h), d = Math.pow(c[0] - q[0], 2) + Math.pow(c[1] - q[1], 2) + Math.pow(c[2] - q[2], 2); if (d < dist) { dist = d; best = i; } });
    return best / (PC_TEXT_COLOR_STOPS.length - 1) * 1000;
  }
  var PC_FIXED_SEAL = { x: 710, y: 420, size: 90, rot: -5 };
  function escXml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pcOwnedSealId() {
    var got = ownedSealIds();
    if (state.postcard.sealId && got.indexOf(state.postcard.sealId) >= 0) return state.postcard.sealId;
    var rs = rareSealById(state.postcard.sealId);
    if (rs && GACHA && GACHA.rareOwned(rs.id)) return rs.id;
    if (got.length) return got[0];
    var rg = RARE_SEALS.concat(TREASURE_SEALS).filter(function (r) { return GACHA && GACHA.rareOwned(r.id); });
    return rg.length ? rg[0].id : null;
  }
  function pcTextLayout(it) {
    var fs = Number(it.fontSize) || 24, lines = String(it.text == null ? '' : it.text).split('\n');
    var maxw = 0, spacing = Number(it.letterSpacing) || 0;
    lines.forEach(function (line) { var w = 0; for (var i = 0; i < line.length; i++) { var code = line.charCodeAt(i); w += code > 255 ? fs : (line[i] === ' ' ? fs * .3 : fs * .56); if (i < line.length - 1) w += spacing; } maxw = Math.max(maxw, w); });
    return { w: Math.max(116, Math.ceil(maxw + 54)), h: Math.max(46, Math.ceil(lines.length * fs * 1.24 + 28)), lines: lines, fs: fs };
  }
  function postcardBoard() {
    var b = state.scenery.saved.filter(function (b) { return b.id === state.postcard.backgroundId; })[0]; if (b) return b;
    if (state.postcard.backgroundId === 'board4' && GACHA && GACHA.rareOwned('board4')) return MAP_BOARD4;
    var rb = rareBg(state.postcard.backgroundId); if (rb && GACHA && GACHA.rareOwned(rb.id)) return rb;
    return null;
  }
  function findPcItem(uid) { return state.postcard.items.filter(function (i) { return i.uid === uid; })[0] || null; }
  function pcName(item) {
    if (!item) return '';
    if (item.kind === 'text') { var t = String(item.text || '').replace(/\s+/g, ' ').trim(); return '文字纸条「' + (t.length > 12 ? t.slice(0, 12) + '…' : t) + '」'; }
    if (item.kind === 'seal') { var w = WINDOW_BY_ID[item.assetId]; return w ? w.season + ' · ' + w.name + ' 火漆印' : '火漆印'; }
    var s = STICKER_BY_ID[item.assetId]; return s ? s.name + (item.style && item.style !== 'blue' ? ' · ' + qualityShort(item.style) : '') + ' 贴纸' : '贴纸';
  }
  function pcItemDimensions(it) {
    if (it.kind === 'text') { var tl = pcTextLayout(it); return { w: tl.w, h: tl.h, lines: tl.lines, fs: tl.fs }; }
    if (it.kind === 'seal') return { w: it.size, h: it.size };
    var s = STICKER_BY_ID[it.assetId]; if (!s) return { w: it.size, h: it.size };
    if (s.w >= s.h) return { w: it.size, h: it.size * s.h / s.w };
    return { w: it.size * s.w / s.h, h: it.size };
  }
  function pcTextMarkup(it, d, selected) {
    var fs = d.fs, lines = d.lines, lh = fs * 1.24, firstY = -(lines.length - 1) * lh / 2 + fs * .36;
    var fam = it.font === 'sans' ? 'Noto Sans SC,PingFang SC,sans-serif' : 'Noto Serif SC,Songti SC,STSong,serif';
    var h = '<g class="pc-item pc-text-item' + (selected ? ' is-selected' : '') + '" data-uid="' + it.uid + '" transform="translate(' + it.x.toFixed(1) + ' ' + it.y.toFixed(1) + ') rotate(' + it.rot + ')" aria-label="' + escXml(pcName(it)) + '">';
    // v39：江南短句去掉文本框，只保留文字和文字下划线；学校落款文本框底色/描边透明度改为60%；其他纸条保持原30%。
    var isPoem = it.presetId === 'poem', isSign = it.presetId === 'sign';
    if (!isPoem) h += '<rect class="pc-text-paper" x="' + (-d.w / 2).toFixed(1) + '" y="' + (-d.h / 2).toFixed(1) + '" width="' + d.w + '" height="' + d.h + '" rx="14" fill="' + (it.fill || '#FFF8E6') + '" fill-opacity="' + (isSign ? '.6' : '.3') + '" stroke="' + (it.stroke || '#102B36') + '" stroke-opacity="' + (isSign ? '.6' : '.3') + '" stroke-width="1.6"/>';
    // v40：江南短句视觉上仍无文本框，但加一块全透明、更大的可点击/拖动热区；解决v39只剩细下划线可点导致很难选中的问题。pointer-events=all覆盖整个矩形，透明不参与视觉/导出。
    if (isPoem) { var hitW = d.w + 44, hitH = d.h + 24; h += '<rect class="pc-text-hit" x="' + (-hitW / 2).toFixed(1) + '" y="' + (-hitH / 2).toFixed(1) + '" width="' + hitW + '" height="' + hitH + '" rx="20" fill="#FFFDF6" fill-opacity="0" stroke="none" pointer-events="all" aria-hidden="true"/>'; }
    h += '<path d="M' + (-d.w / 2 + 22).toFixed(1) + ' ' + (d.h / 2 - 10).toFixed(1) + ' H' + (d.w / 2 - 22).toFixed(1) + '" stroke="' + (it.stroke || '#102B36') + '" stroke-opacity=".25" stroke-width="1.2" stroke-linecap="round"/>';
    lines.forEach(function (line, i) {
      var outline = it.textStroke ? ' stroke="' + it.textStroke + '" stroke-width="' + (it.textStrokeWidth || 4) + '" stroke-linejoin="round" paint-order="stroke fill"' : '';
      h += '<text class="pc-text-glyph' + (it.textStroke ? ' has-white-outline' : '') + '" x="0" y="' + (firstY + i * lh).toFixed(1) + '" text-anchor="middle" font-family="' + fam + '" font-size="' + fs + '" font-weight="' + (it.weight || 700) + '" letter-spacing="' + (it.letterSpacing || 0) + '" fill="' + (it.color || '#102B36') + '"' + outline + '>' + escXml(line === '' ? ' ' : line) + '</text>';
    });
    return h + '</g>';
  }
  function pcFrameMarkup(it) {
    var d = pcItemDimensions(it), hw = d.w / 2, hh = d.h / 2, pad = 9;
    var h = '<g class="pc-transform pc-selection-frame" data-transform-uid="' + it.uid + '" transform="translate(' + it.x.toFixed(1) + ' ' + it.y.toFixed(1) + ') rotate(' + it.rot + ')">';
    h += '<rect class="pc-frame" x="' + (-hw - pad).toFixed(1) + '" y="' + (-hh - pad).toFixed(1) + '" width="' + (2 * hw + pad * 2).toFixed(1) + '" height="' + (2 * hh + pad * 2).toFixed(1) + '" rx="10" fill="none" stroke="#FFFDF6" stroke-width="2.4" stroke-dasharray="7 4"/>';
    h += '<line class="pc-rotate-line" x1="0" y1="' + (-hh - pad).toFixed(1) + '" x2="0" y2="' + (-hh - pad - 31).toFixed(1) + '" stroke="#FFFDF6" stroke-width="2" stroke-dasharray="3 3"/>';
    var handles = [['nw', -hw - pad, -hh - pad], ['n', 0, -hh - pad], ['ne', hw + pad, -hh - pad], ['e', hw + pad, 0], ['se', hw + pad, hh + pad], ['s', 0, hh + pad], ['sw', -hw - pad, hh + pad], ['w', -hw - pad, 0]];
    handles.forEach(function (a) { h += '<g class="pc-handle pc-handle-' + a[0] + '" data-pc-handle="' + a[0] + '" transform="translate(' + a[1].toFixed(1) + ' ' + a[2].toFixed(1) + ')"><rect x="-7" y="-7" width="14" height="14" rx="3.5" fill="#FFFDF6" stroke="#102B36" stroke-width="2.3"/><path d="M-3.2 0 H3.2 M0 -3.2 V3.2" stroke="#102B36" stroke-width="1.5" stroke-linecap="round"/></g>'; });
    h += '<g class="pc-handle pc-rotate-handle" data-pc-handle="rotate" transform="translate(0 ' + (-hh - pad - 32).toFixed(1) + ')"><circle r="15" fill="#F0B24A" stroke="#102B36" stroke-width="2.4"/><path d="M-5.4 1.4 A5.8 5.8 0 1 1 1.6 5.5" fill="none" stroke="#102B36" stroke-width="1.9" stroke-linecap="round"/><path d="M0.1 -2.8 L2.1 5.4 L-5.6 4.2 Z" fill="#102B36"/></g>';
    return h + '</g>';
  }
  function buildPostcardMarkup() {
    var W = PC_W, H = PC_H, board = postcardBoard(), html = '', art = '', printed = '';
    html += '<defs><pattern id="pcDots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#102B36" opacity=".11"/></pattern>' +
      '<linearGradient id="pcShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B2433" stop-opacity="0"/><stop offset="1" stop-color="#0B2433" stop-opacity=".72"/></linearGradient>' +
      '<linearGradient id="pcSky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#CDEBEA"/><stop offset="1" stop-color="#FFF1D2"/></linearGradient>' +
      '<linearGradient id="pcBrandFade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF9EC" stop-opacity="1"/><stop offset=".62" stop-color="#FFF9EC" stop-opacity=".72"/><stop offset="1" stop-color="#FFF9EC" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="pcClip"><rect width="800" height="500" rx="16"/></clipPath></defs>';
    html += '<g clip-path="url(#pcClip)">';
    // v22 · 分层：底图纸 → 所有贴纸/火漆印 → 明信片印刷文字（永远浮在最上） → 可编辑文字纸条 → 选框
    if (board && board.id && (board.id.indexOf('rare') === 0 || board.id === 'board4')) {
      art += '<image href="' + board.img + '" x="0" y="0" width="800" height="500" preserveAspectRatio="xMidYMid slice"/>';
      art += '<rect x="13" y="13" width="774" height="474" rx="13" fill="none" stroke="#FFF8E6" stroke-width="2.5" opacity=".88"/><rect x="21" y="21" width="758" height="458" rx="8" fill="none" stroke="#102B36" stroke-width="1" opacity=".28" stroke-dasharray="4 5"/>';
      // v29：稀有背景板作为明信片底图时，名称牌固定在左上角
      printed += '<g class="pc-printed-text-layer pc-rare-board-name" pointer-events="none"><rect x="27" y="27" width="214" height="30" rx="15" fill="#102B36" opacity=".72"/><circle cx="46" cy="42" r="5" fill="#FFE39A"/><text x="57" y="46" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.1" fill="#FFF5D8">稀有背景板 · ' + escXml(board.label) + '</text></g>';
    } else if (board) {
      art += '<image href="' + board.img + '" x="0" y="0" width="800" height="500" preserveAspectRatio="xMidYMid slice"/>';
      art += '<rect x="15" y="15" width="770" height="470" rx="13" fill="none" stroke="#FFFDF6" stroke-width="2.4" opacity=".78"/>';
      art += '<rect x="0" y="0" width="800" height="56" fill="#0B2433" opacity=".35"/>';
      art += '<rect x="0" y="420" width="800" height="80" fill="url(#pcShade)"/>';
      printed += '<g class="pc-printed-text-layer" pointer-events="none">';
      printed += '<text x="32" y="36" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="11" font-weight="700" letter-spacing="2.2" fill="#FFFDF6">CUIHUI YOUXIN · LETTERS FROM CUIHUI LAKE</text>';
      printed += '<text x="768" y="36" text-anchor="end" font-family="Noto Serif SC,Songti SC,serif" font-size="14" font-weight="700" fill="#FFFDF6">2026</text>';
      // v30：面板恢复原印刷落款；保存PNG时由保存流程移除这一组，避免与导出专属网站标识叠字
      printed += '<g class="pc-footer-under-watermark"><text x="34" y="457" font-family="Noto Serif SC,Songti SC,serif" font-size="25" font-weight="700" letter-spacing="3" fill="#FFFDF6">翠微有信 · 把校园寄给未来</text><text x="34" y="479" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="10.5" font-weight="600" letter-spacing="1.6" fill="#FFFDF6" opacity=".86">苏州城市学院 · 我的 DIY 贴纸明信片 · FROM ' + board.label + '</text></g></g>';
    } else {
      art += '<rect width="800" height="500" fill="#FFFBF1"/><rect width="800" height="500" fill="url(#pcDots)"/>';
      art += '<circle cx="725" cy="90" r="115" fill="#CDEBEA" opacity=".62"/><circle cx="725" cy="90" r="76" fill="#F4D99C" opacity=".68"/>';
      art += '<path d="M0 412 Q150 360 300 416 Q460 382 610 430 Q710 400 800 422 L800 500 L0 500Z" fill="#D8ECCB" opacity=".72"/>';
      art += '<rect x="12" y="12" width="776" height="476" rx="12" fill="none" stroke="#102B36" stroke-width="2" stroke-dasharray="5 5" opacity=".42"/>';
      printed += '<g class="pc-printed-text-layer" pointer-events="none">';
      printed += '<text x="34" y="43" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="10.5" font-weight="700" letter-spacing="2.1" fill="#7C6B55">CUIHUI YOUXIN · LETTERS FROM CUIHUI LAKE</text>';
      printed += '<text x="766" y="43" text-anchor="end" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="10.5" font-weight="700" fill="#7C6B55">2026</text>';
      printed += '<text x="32" y="132" font-family="Noto Serif SC,Songti SC,STSong,serif" font-size="68" font-weight="700" letter-spacing="4" fill="#102B36">翠微有信</text>';
      printed += '<text x="35" y="178" font-family="Noto Serif SC,Songti SC,STSong,serif" font-size="20" font-weight="600" fill="#3E5159">把校园的风景与文脉，</text><text x="35" y="207" font-family="Noto Serif SC,Songti SC,STSong,serif" font-size="20" font-weight="600" fill="#3E5159">贴成一封可以寄走的信。</text>';
      printed += '<g transform="translate(684 118) rotate(-10)" opacity=".74"><circle r="58" fill="none" stroke="#102B36" stroke-width="2.2" stroke-dasharray="4 4"/><circle r="47" fill="none" stroke="#102B36" stroke-width="1.2" stroke-dasharray="3 4"/><text text-anchor="middle" y="-15" font-family="Noto Serif SC,Songti SC,serif" font-size="11" font-weight="700" fill="#102B36">城院来信</text><text text-anchor="middle" y="11" font-family="Noto Serif SC,Songti SC,serif" font-size="24" font-weight="700" fill="#102B36">2026</text><text text-anchor="middle" y="29" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="9" font-weight="600" fill="#102B36">苏州 · 吴中</text></g>';
      // v30：面板保持原版落款；保存PNG时移除，仅导出图片附加网站标识
      printed += '<g class="pc-footer-under-watermark"><line x1="34" y1="451" x2="636" y2="451" stroke="#102B36" stroke-opacity=".25" stroke-width="1.3"/><text x="34" y="473" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="11" font-weight="600" fill="#7C6B55">苏州城市学院 · 校园风景与文化建设</text><text x="636" y="473" text-anchor="end" font-family="Noto Serif SC,Songti SC,serif" font-size="12" font-weight="700" fill="#7C6B55">从这里，把翠微寄给你</text></g></g>';
    }
    html += art;
    var textItems = [];
    state.postcard.items.forEach(function (it) {
      var selected = state.postcard.selected === it.uid, d = pcItemDimensions(it);
      if (it.kind === 'text') { textItems.push(it); return; }
      var itStyle = it.style || chosenStyle(it.kind, it.assetId);
      var href = it.kind === 'seal' ? sealData(it.assetId, itStyle) : stickerHref(it.assetId, itStyle);
      html += '<image class="pc-item' + (selected ? ' is-selected' : '') + '" data-uid="' + it.uid + '" href="' + href + '" x="' + (-d.w / 2).toFixed(1) + '" y="' + (-d.h / 2).toFixed(1) + '" width="' + d.w.toFixed(1) + '" height="' + d.h.toFixed(1) + '" transform="translate(' + it.x.toFixed(1) + ' ' + it.y.toFixed(1) + ') rotate(' + it.rot + ')" preserveAspectRatio="xMidYMid meet"/>';
    });
    // v16：火漆印不再自由拖动，固定显示于右下角专用印位；可从左侧背包换已收集的一枚。
    var fixedSeal = pcOwnedSealId();
    if (fixedSeal) {
      var rareFixed = rareSealById(fixedSeal);
      if (rareFixed) {
        // v41：稀有金辉/彩光火漆印的专属边框已经画进内嵌素材，固定印位直接展示带框成品（不再叠加旧的通用金环）。
        html += '<g class="pc-fixed-slot is-filled style-' + (rareFixed.quality || 'rainbow') + ' is-rare-seal" data-fixed-seal="' + fixedSeal + '" transform="translate(' + PC_FIXED_SEAL.x + ' ' + PC_FIXED_SEAL.y + ') rotate(' + PC_FIXED_SEAL.rot + ')" aria-label="右下角固定火漆印：' + rareFixed.name + ' · ' + qualityShort(rareFixed.quality || 'rainbow') + '">' +
          '<image class="pc-rare-seal-art" href="' + rareFixed.img + '" x="-56" y="-56" width="112" height="112" preserveAspectRatio="xMidYMid meet"/></g>';
      } else {
        var fw = WINDOW_BY_ID[fixedSeal];
        var fsStyle = chosenStyle('seal', fixedSeal), fsCol = fsStyle === 'purple' ? '#9A76E8' : (fsStyle === 'gold' ? '#D7A13D' : '#E8B65A');
        html += '<g class="pc-fixed-slot is-filled style-' + fsStyle + '" data-fixed-seal="' + fixedSeal + '" transform="translate(' + PC_FIXED_SEAL.x + ' ' + PC_FIXED_SEAL.y + ') rotate(' + PC_FIXED_SEAL.rot + ')" aria-label="右下角固定火漆印：' + (fw ? fw.season + ' · ' + fw.name : '') + ' · ' + qualityShort(fsStyle) + '">' +
          '<circle r="52" cx="2" cy="3" fill="#0B2433" opacity=".24"/><circle r="50" fill="' + (fsStyle === 'purple' ? '#F3E8FF' : (fsStyle === 'gold' ? '#FFF1C1' : '#FFF9EC')) + '" opacity=".95" stroke="' + fsCol + '" stroke-width="' + (fsStyle === 'blue' ? '2' : '3') + '"/><circle r="45.8" fill="none" stroke="' + fsCol + '" stroke-opacity=".58" stroke-width="1.2" stroke-dasharray="3 4"/>' +
          '<image href="' + sealData(fixedSeal, fsStyle) + '" x="-44" y="-44" width="88" height="88" preserveAspectRatio="xMidYMid meet"/></g>';
      }
    } else {
      html += '<g class="pc-fixed-slot pc-seal-slot-empty" transform="translate(' + PC_FIXED_SEAL.x + ' ' + PC_FIXED_SEAL.y + ') rotate(' + PC_FIXED_SEAL.rot + ')"><circle r="50" fill="#FFF9EC" fill-opacity=".32" stroke="#102B36" stroke-width="1.5" stroke-dasharray="4 4"/><text y="4" text-anchor="middle" font-family="Noto Serif SC,Songti SC,serif" font-size="12" font-weight="700" fill="#102B36" opacity=".62">固定火漆印位</text></g>';
    }
    html += printed;
    // 所有可编辑文字纸条始终在图片贴纸/固定火漆印/印刷底字之上（只保留文字纸条彼此之间的顺序）
    textItems.forEach(function (it) {
      var selected = state.postcard.selected === it.uid, d = pcItemDimensions(it);
      html += pcTextMarkup(it, d, selected);
    });
    // v30：二维码、网站名称/标语及底框不在贴纸明信片面板显示；只在savePostcardImage导出克隆里附加（见postcardExportMark）
    var selNow = state.postcard.selected ? findPcItem(state.postcard.selected) : null;
    if (selNow) html += pcFrameMarkup(selNow);
    html += '</g>';
    return html;
  }
    // v30：仅保存PNG时追加。整体缩小3倍(以左下边距为基准点)，标题/标语/底框整组opacity=.55，二维码不透明以保证可扫。
  function postcardExportMark() {
    var qrSrc = BRAND.qr || (window.CUIHUI_BRAND_DATA && window.CUIHUI_BRAND_DATA.qr) || 'assets/img/postcard-qr.png';
    var sloganLines = BRAND.sloganLines || ['把校园的风景与文脉，', '贴成一封可以寄走的信。'];
    return '<g class="pc-site-mark pc-export-only" data-pc-site-mark pointer-events="none" aria-label="网站标识：' + escXml(BRAND.siteName) + '，' + escXml(BRAND.slogan) + '">' +
      '<g class="pc-site-copy-frame" opacity=".55" transform="translate(90.3333333 486) scale(0.3333333333) translate(-24 -486)">' +
        '<rect x="211" y="326" width="493" height="132" rx="18" fill="url(#pcBrandFade)"/>' +
        '<text class="pc-site-name" x="229" y="374" font-family="Noto Serif SC,Songti SC,STSong,serif" font-size="42" font-weight="900" letter-spacing="3.5" fill="#102B36">' + escXml(BRAND.siteName) + '</text>' +
        '<text class="pc-site-slogan" x="230" y="409" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="17.5" font-weight="600" letter-spacing=".4" fill="#173D4A">' + escXml(sloganLines[0]) + '</text>' +
        '<text class="pc-site-slogan" x="230" y="435" font-family="Noto Sans SC,PingFang SC,sans-serif" font-size="17.5" font-weight="600" letter-spacing=".4" fill="#173D4A">' + escXml(sloganLines[1]) + '</text>' +
        '<g class="pc-site-rule" opacity=".77"><path d="M230 385 H302" stroke="#8C733F" stroke-width="1.5" stroke-linecap="round"/><circle cx="313" cy="385" r="2.2" fill="#A98948"/><circle cx="324" cy="385" r="1.4" fill="#A98948"/></g>' +
      '</g>' +
      '<image class="pc-site-qr" href="' + qrSrc + '" x="24" y="309" width="175" height="177" preserveAspectRatio="xMidYMid meet" transform="translate(24 486) scale(0.6666666667) translate(-24 -486)"/>' +
    '</g>';
  }
  function renderDiySidebar() {
    var owned = ownedStickerIds();
    var cs = $('#diyCountStickers'), cb = $('#diyCountBoards'), ce = $('#diyCountSeals');
    if (cs) cs.textContent = owned.length + ' / ' + STICKERS.length; if (cb) cb.textContent = state.scenery.saved.length + ' / 4'; if (ce) ce.textContent = ownedSealIds().length + ' / 4';
    $$('.diy-tab').forEach(function (b) { var on = b.dataset.diyTab === state.postcard.bagTab; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    var bag = $('#diyBagBody'), html = '';
    if (state.postcard.bagTab === 'stickers') {
      html = owned.length ? '<div class="diy-mini-grid">' + STICKERS.filter(function (s) { return owned.indexOf(s.id) >= 0; }).map(function (s) { var sty = chosenStyle('sticker', s.id); return '<button class="diy-mini is-sticker style-' + sty + '" type="button" data-pc-drag="sticker" data-asset="' + s.id + '" title="拖到明信片，或点一下添加"><img src="' + stickerHref(s.id, sty) + '" alt="' + s.name + ' ' + qualityShort(sty) + '" draggable="false"><span>' + s.name + '</span></button>'; }).join('') + '</div>' : '<div class="diy-empty"><b>贴纸还未收集</b><span>去第 03 章完成文化建设互动，贴纸会装进这里。</span></div>';
      var hint = $('#diyBagHint'); if (hint) hint.textContent = '已收集 ' + owned.length + ' / ' + STICKERS.length + ' 枚贴纸（含金辉限定），可拖到明信片，也可点右侧物品栏。';
    } else if (state.postcard.bagTab === 'boards') {
      var rareOwnedList = RARE_BGS.concat([MAP_BOARD4]).filter(function (r) { return GACHA && GACHA.rareOwned(r.id); });
      var boardList = state.scenery.saved.concat(rareOwnedList);
      if (boardList.length) html = '<div class="diy-board-list">' + boardList.map(function (b) { var on = state.postcard.backgroundId === b.id, rare = !!b.sub && !b.season; return '<button class="diy-board-pick' + (on ? ' is-active' : '') + (rare ? ' is-rare style-' + (b.quality || 'rainbow') : '') + '" type="button" data-diy-board="' + b.id + '"><img src="' + b.img + '" alt="' + (rare ? b.label : b.label + ' 背景板小样') + '"><span><b>' + (rare ? '稀有 · ' + b.label : b.label) + '</b><em>' + (on ? '当前明信片底图' : '点一下设为底图') + '</em></span></button>'; }).join('') + '</div>'; else html = '<div class="diy-empty"><b>还没有背景板</b><span>去第 01 章点亮六处城院风物并保存，就能得到背景板。</span></div>';
      var hint2 = $('#diyBagHint'); if (hint2) hint2.textContent = '已保存 ' + state.scenery.saved.length + ' / 4 张普通背景板，稀有背景板 ' + rareOwnedList.length + ' / ' + RARE_BGS.length + '；点选即可换底图（可随时换回素纸）。';
    } else {
      var got = ownedSealIds(), fixed = pcOwnedSealId();
      html = got.length ? '<div class="diy-seal-list">' + F.WINDOWS.filter(function (w) { return got.indexOf(w.id) >= 0; }).map(function (w) { var on = fixed === w.id, sty = chosenStyle('seal', w.id); return '<button class="diy-seal-pick style-' + sty + (on ? ' is-active' : '') + '" type="button" data-diy-seal="' + w.id + '" aria-pressed="' + (on ? 'true' : 'false') + '"><img src="' + sealData(w.id, sty) + '" alt="' + w.season + ' ' + w.name + ' ' + qualityShort(sty) + '圆形窗景火漆印"><span><b>' + w.season + ' · ' + w.name + ' · ' + qualityShort(sty) + '</b><em>' + (on ? '右下固定位 · 使用中' : '点此固定到右下角') + '</em></span></button>'; }).join('') + '</div>' : '<div class="diy-empty"><b>还没有圆形窗景火漆印</b><span>去第 02 章沿窗景外圈虚线滑动，剪下四时窗景的圆形静帧。</span></div>';
      var rareSealGot = RARE_SEALS.concat(TREASURE_SEALS).filter(function (r) { return GACHA && GACHA.rareOwned(r.id); });
      if (rareSealGot.length) {
        var rareSealButtons = rareSealGot.map(function (r) { var on = fixed === r.id; return '<button class="diy-seal-pick style-' + (r.quality || 'rainbow') + ' is-rare-seal' + (on ? ' is-active' : '') + '" type="button" data-diy-seal="' + r.id + '" aria-pressed="' + (on ? 'true' : 'false') + '"><img src="' + r.img + '" alt="' + r.name + ' ' + (r.quality === 'gold' ? '金辉款' : '稀有款') + '"><span><b>' + (r.quality === 'gold' ? '金辉' : '稀有') + ' · ' + r.label + '</b><em>' + (on ? '右下固定位 · 使用中' : '点此固定到右下角') + '</em></span></button>'; }).join('');
        html = got.length ? html.replace(/<\/div>$/, rareSealButtons + '</div>') : '<div class="diy-seal-list">' + rareSealButtons + '</div>';
      }
      var hint3 = $('#diyBagHint'); if (hint3) hint3.textContent = '火漆印固定显示在明信片右下角；这里只更换使用哪一枚已收集的印。';
    }
    if (bag) bag.innerHTML = html;
    var shelf = $('#pcItemShelf'); if (!shelf) return;
    // v36：右侧上方移除文化贴纸列表，仅保留三种默认文字纸条；贴纸仍在左侧“我的背包→贴纸”可拖/可点添加。
    var sh = '<div class="shelf-label text-shelf-label"><b>默认文字纸条</b><span>3 种 · 点按或拖入明信片 · 可编辑</span></div><div class="pc-text-presets">' + TEXT_PRESETS.map(function (p) { return '<button class="pc-text-preset" type="button" data-pc-drag="text" data-asset="' + p.id + '" title="按住拖到明信片 · ' + p.label + '"><i>' + p.label + '</i><span>' + p.text + '</span><em>＋</em></button>'; }).join('') + '</div>';
    shelf.innerHTML = sh;
  }
  // v36：拼贴方案预设（最多3个，sessionStorage持久化；保存背景/固定火漆印/全部可编辑元素文字及样式）
  var PC_SCHEME_KEY = 'cyyx-postcard-schemes-v36', pcSchemes = [];
  try { pcSchemes = JSON.parse(sessionStorage.getItem(PC_SCHEME_KEY) || '[]'); if (!Array.isArray(pcSchemes)) pcSchemes = []; pcSchemes = pcSchemes.filter(function (s) { return s && s.id && Array.isArray(s.items); }).slice(0, 3); } catch (e) { pcSchemes = []; }
  function persistPcSchemes() { try { sessionStorage.setItem(PC_SCHEME_KEY, JSON.stringify(pcSchemes)); } catch (e) {} }
  function pcSchemeBoardLabel(id) {
    if (!id) return '素纸信笺';
    var b = state.scenery.saved.filter(function (x) { return x.id === id; })[0]; if (b) return b.label || b.name || id;
    if (id === 'board4') return MAP_BOARD4.label; var rb = rareBg(id); return rb ? rb.label : id;
  }
  function pcSchemeSealLabel(id) {
    if (!id) return '未设固定印'; var rs = rareSealById(id); if (rs) return rs.label || rs.name;
    var w = WINDOW_BY_ID[id]; return w ? w.season + ' · ' + w.name : id;
  }
  function pcSchemeTime(ts) { var d = new Date(ts || Date.now()), h = d.getHours(), m = d.getMinutes(); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function renderPcSchemes() {
    var host = $('#pcSchemeList'), cnt = $('#pcSchemeCount'), save = $('#savePcScheme'); if (!host) return;
    if (cnt) cnt.textContent = pcSchemes.length + ' / 3';
    if (save) { save.disabled = pcSchemes.length >= 3; save.innerHTML = pcSchemes.length >= 3 ? '<span>已存满 3 个方案 · 删除后可再存</span>' : '<span>＋ 保存当前拼贴方案</span>'; }
    if (!pcSchemes.length) { host.innerHTML = '<div class="pc-scheme-empty"><b>还没有拼贴方案</b><span>拼好一张明信片后，点上方按钮存为方案。</span></div>'; return; }
    host.innerHTML = pcSchemes.map(function (s, i) {
      var bg = pcSchemeBoardLabel(s.backgroundId), seal = pcSchemeSealLabel(s.sealId), board = null;
      if (s.backgroundId === 'board4') board = MAP_BOARD4; else board = state.scenery.saved.filter(function (x) { return x.id === s.backgroundId; })[0] || rareBg(s.backgroundId);
      var thumb = board && board.img ? '<img src="' + board.img + '" alt="">' : '<span class="pc-scheme-paper">素纸</span>';
      return '<div class="pc-scheme-item" data-scheme-id="' + s.id + '"><div class="pc-scheme-thumb">' + thumb + '<i>0' + (i + 1) + '</i></div><div class="pc-scheme-copy"><b>方案 0' + (i + 1) + '</b><span>底图 · <em>' + escXml(bg) + '</em></span><span>固定印 · <em>' + escXml(seal) + '</em></span><small>' + s.items.length + ' 件元素 · ' + pcSchemeTime(s.savedAt) + ' 保存</small></div><div class="pc-scheme-actions"><button type="button" data-pc-scheme-apply="' + s.id + '">应用</button><button type="button" data-pc-scheme-delete="' + s.id + '">删除</button></div></div>';
    }).join('');
  }
  function saveCurrentPcScheme() {
    if (pcSchemes.length >= 3) { sound('wrong'); toast('最多保存三个拼贴方案，请先删除一个旧方案'); return false; }
    var s = { id: 'pcs-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100), savedAt: Date.now(), backgroundId: state.postcard.backgroundId || null, sealId: state.postcard.sealId || null, seq: state.postcard.seq || 0, items: JSON.parse(JSON.stringify(state.postcard.items || [])) };
    pcSchemes.push(s); persistPcSchemes(); renderPcSchemes(); sound('complete'); toast('已保存为方案 0' + pcSchemes.length + '（最多三个）'); return true;
  }
  function applyPcScheme(id) {
    var s = pcSchemes.filter(function (x) { return x.id === id; })[0]; if (!s) return false;
    state.postcard.backgroundId = s.backgroundId || null; state.postcard.sealId = s.sealId || null;
    state.postcard.items = JSON.parse(JSON.stringify(s.items || [])); state.postcard.seq = Math.max(state.postcard.seq || 0, s.seq || 0); state.postcard.selected = null;
    renderPostcard(); sound('light'); toast('已还原拼贴方案：' + s.items.length + ' 件元素与文字排版已恢复'); return true;
  }
  function deletePcScheme(id) {
    var before = pcSchemes.length; pcSchemes = pcSchemes.filter(function (x) { return x.id !== id; }); if (pcSchemes.length === before) return false;
    persistPcSchemes(); renderPcSchemes(); toast('已删除该拼贴方案，空位可保存新搭配'); return true;
  }
  function pcEditingText() { var sel = state.postcard.selected ? findPcItem(state.postcard.selected) : null; return sel && sel.kind === 'text' ? sel : null; }
  // v44：手机专用文字编辑层。系统键盘方向由手机系统决定，网页不能可靠强制横屏；
  // 手机点文本框时改用固定在可视视口内的竖屏友好编辑层，及时跟随 visualViewport，键盘不再作用于旋转画板/缩放整页。
  var pcMobileText = { el: null, open: false, uid: null, original: '', baseH: 0, savedX: 0, savedY: 0, savedVp: 0 };
  function pcMobileTextWanted() {
    return document.body.classList.contains('is-portrait-board') || document.body.classList.contains('is-mobile-landscape') || !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches && window.innerWidth <= 960);
  }
  function syncPcMobileTextViewport() {
    if (!pcMobileText.open || !pcMobileText.el) return;
    var vv = window.visualViewport, w = vv ? vv.width : window.innerWidth, h = vv ? vv.height : window.innerHeight;
    var l = vv ? vv.offsetLeft : 0, t = vv ? vv.offsetTop : 0, el = pcMobileText.el;
    el.style.left = Math.max(0, l) + 'px'; el.style.top = Math.max(0, t) + 'px'; el.style.width = Math.max(1, w) + 'px'; el.style.height = Math.max(1, h) + 'px';
    el.classList.toggle('is-keyboard', h < pcMobileText.baseH - 90);
    el.classList.toggle('is-compact', h < 340);
  }
  function makePcMobileTextEditor() {
    if (pcMobileText.el) return pcMobileText.el;
    var el = document.createElement('div'); el.id = 'pcMobileTextLayer'; el.className = 'pc-mobile-edit-layer'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'pcMobileTextTitle');
    el.innerHTML = '<div class="pc-mobile-edit-card"><header class="pc-mobile-edit-head"><div><small>PHONE TEXT EDIT · 手机文字编辑</small><h3 id="pcMobileTextTitle">编辑文字纸条</h3></div><button class="pc-mobile-edit-x" id="pcMobileTextClose" type="button" aria-label="取消编辑">×</button></header><textarea id="pcMobileTextInput" rows="3" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="在这里输入文字…" aria-label="编辑选中的文字纸条"></textarea><footer class="pc-mobile-edit-foot"><span id="pcMobileTextCount" aria-live="polite">0 字</span><div class="pc-mobile-edit-actions"><button type="button" id="pcMobileTextCancel">取消</button><button type="button" id="pcMobileTextDone">完成</button></div></footer></div>';
    document.body.appendChild(el);
    var input = el.querySelector('#pcMobileTextInput'), count = el.querySelector('#pcMobileTextCount');
    input.addEventListener('input', function () {
      var it = pcMobileText.uid ? findPcItem(pcMobileText.uid) : null; if (!it) return;
      it.text = input.value; if (pcSvg) pcSvg.innerHTML = buildPostcardMarkup();
      var orig = $('#pcTextInput'); if (orig) orig.value = input.value;
      count.textContent = String(input.value.length) + ' 字';
      var nm = $('#pcSelName'); if (nm) nm.textContent = '已选：' + pcName(it) + ' · 正在手机文字编辑层修改';
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closePcMobileTextEditor(false); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); closePcMobileTextEditor(true); }
    });
    el.querySelector('#pcMobileTextDone').addEventListener('click', function () { closePcMobileTextEditor(true); });
    el.querySelector('#pcMobileTextCancel').addEventListener('click', function () { closePcMobileTextEditor(false); });
    el.querySelector('#pcMobileTextClose').addEventListener('click', function () { closePcMobileTextEditor(false); });
    el.addEventListener('pointerdown', function (e) { if (e.target === el) closePcMobileTextEditor(false); });
    pcMobileText.el = el; return el;
  }
  function openPcMobileTextEditor() {
    var it = pcEditingText(), orig = $('#pcTextInput'); if (!it || !orig) return;
    if (!pcMobileText.el) makePcMobileTextEditor();
    if (pcMobileText.open) return;
    var layer = pcMobileText.el, input = layer.querySelector('#pcMobileTextInput'), vp = $('#viewport');
    pcMobileText.open = true; pcMobileText.uid = it.uid; pcMobileText.original = it.text == null ? '' : String(it.text);
    pcMobileText.savedX = window.scrollX || 0; pcMobileText.savedY = window.scrollY || 0; pcMobileText.savedVp = vp ? vp.scrollTop : 0;
    pcMobileText.baseH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.body.classList.add('pc-mobile-editing');
    input.value = pcMobileText.original; layer.querySelector('#pcMobileTextCount').textContent = String(input.value.length) + ' 字';
    layer.classList.remove('is-keyboard'); layer.hidden = false;
    syncPcMobileTextViewport();
    try { input.focus({ preventScroll: true }); input.setSelectionRange(input.value.length, input.value.length); } catch (e) { try { input.focus(); } catch (e2) {} }
    syncPcMobileTextViewport();
  }
  function closePcMobileTextEditor(commit) {
    if (!pcMobileText.open) return;
    var layer = pcMobileText.el, input = layer ? layer.querySelector('#pcMobileTextInput') : null;
    var it = pcMobileText.uid ? findPcItem(pcMobileText.uid) : null, sx = pcMobileText.savedX, sy = pcMobileText.savedY, svp = pcMobileText.savedVp;
    if (!commit && it) it.text = pcMobileText.original;
    if (input) { try { input.blur(); } catch (e) {} }
    if (layer) { layer.hidden = true; layer.classList.remove('is-keyboard'); }
    document.body.classList.remove('pc-mobile-editing'); pcMobileText.open = false; pcMobileText.uid = null;
    try { renderPostcard(); } catch (e) {}
    // 键盘收起有系统动画；多次恢复滚动位置/重新 fitStage，最终视觉视口恢复时也仍会由 resize 监听刷新。
    var settle = function () { try { window.scrollTo(sx, sy); var vp = $('#viewport'); if (vp) vp.scrollTop = svp; } catch (e) {} fitStage(); };
    setTimeout(settle, 0); setTimeout(settle, 140); setTimeout(settle, 380); setTimeout(settle, 700);
  }
  function syncPcTextEditor() {
    var input = $('#pcTextInput'); if (!input) return;
    var it = pcEditingText();
    var range = $('#pcTextColor'), chip = $('#pcTextColorChip'), hexOut = $('#pcTextColorHex');
    if (it) {
      input.disabled = false; if (document.activeElement !== input) input.value = it.text;
      if (range) { range.disabled = false; range.style.setProperty('--pc-picked', it.color || '#102B36'); if (document.activeElement !== range) range.value = String(Math.round(typeof it.colorT === 'number' ? it.colorT : pcPalettePosition(it.color))); }
      if (chip) chip.style.background = it.color || '#102B36';
      if (hexOut) hexOut.textContent = String(it.color || '#102B36').toUpperCase();
    }
    else { input.disabled = true; input.value = ''; if (range) range.disabled = true; if (chip) chip.style.background = '#E9DFC7'; if (hexOut) hexOut.textContent = '原色'; }
  }
  function renderPostcard() {
    if (!pcSvg) return;
    pcSvg.innerHTML = buildPostcardMarkup();
    var b = postcardBoard(), bgName = b ? b.label : '素纸信笺';
    var bn = $('#pcBgName'); if (bn) bn.textContent = bgName;
    var ic = $('#pcItemCount'); if (ic) ic.textContent = (state.postcard.items.length + (pcOwnedSealId() ? 1 : 0)) + ' 件';
    var clr = $('#pcBgClear'); if (clr) clr.disabled = !b;
    renderDiySidebar(); renderPcSchemes(); syncPcTextEditor(); updatePostcardControls();
    updateChrome();
  }
  function updatePostcardControls() {
    var sel = state.postcard.selected ? findPcItem(state.postcard.selected) : null, no = !sel;
    var nameEl = $('#pcSelName'); if (nameEl) nameEl.textContent = sel ? '已选：' + pcName(sel) + (sel.kind === 'text' ? ' · 文字纸条' : ' · 贴纸') : '';
    ['pcSmaller', 'pcLarger', 'pcRotL', 'pcRotR', 'pcFront', 'pcDelete'].forEach(function (id) { var b = document.getElementById(id); if (b) b.disabled = no; });
    syncPcTextEditor();
  }
  function addPostcardItem(kind, assetId, dropX, dropY) {
    var n = state.postcard.items.length;
    if (kind === 'text') return addPcTextItem(assetId, dropX, dropY);
    var size = assetId === 'melody' || assetId === 'stage' ? 180 : 178;
    var uid = 'pc-' + (++state.postcard.seq);
    var x = typeof dropX === 'number' ? clamp(dropX, 45, PC_W - 45) : 400 + ((n * 53) % 150) - 75;
    var y = typeof dropY === 'number' ? clamp(dropY, 45, PC_H - 45) : 250 + ((n * 37) % 110) - 55;
    var it = { uid: uid, kind: 'sticker', assetId: assetId, style: chosenStyle('sticker', assetId), x: x, y: y, size: size, rot: [-6, 5, -3, 8, -8, 4, -2, 7][n % 8] };
    state.postcard.items.push(it); state.postcard.selected = uid;
    return it;
  }
  function addPcTextItem(presetId, dropX, dropY) {
    var p = TEXT_BY_ID[presetId]; if (!p) return null;
    var n = state.postcard.items.length, uid = 'pc-' + (++state.postcard.seq);
    var x = typeof dropX === 'number' ? clamp(dropX, 80, PC_W - 80) : 400 + ((n * 47) % 120) - 60;
    var y = typeof dropY === 'number' ? clamp(dropY, 45, PC_H - 45) : 215 + ((n * 37) % 100) - 50;
    var it = { uid: uid, kind: 'text', presetId: p.id, text: p.text, font: p.font, fontSize: p.fontSize, weight: p.weight, color: p.color, letterSpacing: p.letterSpacing, fill: p.fill, stroke: p.stroke, textStroke: p.textStroke || '', textStrokeWidth: p.textStrokeWidth || 0, x: x, y: y, rot: p.id === 'title' ? -3 : (p.id === 'poem' ? 2 : -2) };
    state.postcard.items.push(it); state.postcard.selected = uid;
    return it;
  }
  function useBagBoard(id) {
    var b = state.scenery.saved.filter(function (x) { return x.id === id; })[0];
    if (!b && id === 'board4' && GACHA && GACHA.rareOwned('board4')) b = MAP_BOARD4;
    if (!b) { var rb = rareBg(id); if (rb && GACHA && GACHA.rareOwned(rb.id)) b = rb; }
    if (!b) return;
    state.postcard.backgroundId = id; closeBag(); renderPostcard();
    if (state.page !== 'postcard') goPage('postcard');
    toast('已把「' + b.label + '」设为明信片背景，再挑些火漆印或贴纸吧');
  }
  function useBagCollectible(kind, assetId) {
    var rareSealChoice = kind === 'seal' ? rareSealById(assetId) : null;
    var allowed = kind === 'seal' ? (ownedSealIds().indexOf(assetId) >= 0 || !!(rareSealChoice && GACHA && GACHA.rareOwned(assetId))) : ownedStickerIds().indexOf(assetId) >= 0;
    if (!allowed) return;
    if (kind === 'seal') {
      if (rareSealChoice) {
        state.postcard.sealId = assetId; closeBag();
        if (state.page !== 'postcard') goPage('postcard'); else renderPostcard();
        toast('已把「' + rareSealChoice.name + '」设为右下角固定火漆印');
        return;
      }
      // v16：火漆印不再自由拖动，而是换用右下角固定印位里的圆形窗景印
      state.postcard.sealId = assetId; closeBag();
      if (state.page !== 'postcard') goPage('postcard'); else renderPostcard();
      toast('已把「' + WINDOW_BY_ID[assetId].season + ' · ' + WINDOW_BY_ID[assetId].name + '」设为右下角固定火漆印');
      return;
    }
    var it = addPostcardItem(kind, assetId);
    closeBag(); renderPostcard();
    if (state.page !== 'postcard') goPage('postcard');
    toast('已把「' + pcName(it) + '」放进明信片，拖一拖、用白手柄缩放或圆柄旋转它吧');
  }
  function pcPoint(clientX, clientY) {
    var r = pcSvg.getBoundingClientRect();
    if (document.body.classList.contains('is-portrait-board')) return { x: (clientY - r.top) / r.height * PC_W, y: (r.right - clientX) / r.width * PC_H };
    return { x: (clientX - r.left) * PC_W / r.width, y: (clientY - r.top) * PC_H / r.height };
  }
  var pcDrag = null;
  function pcSetTransforms(it) {
    var tr = 'translate(' + it.x.toFixed(1) + ' ' + it.y.toFixed(1) + ') rotate(' + it.rot + ')';
    var el = pcSvg.querySelector('.pc-item[data-uid="' + it.uid + '"]'); if (el) el.setAttribute('transform', tr);
    var fr = pcSvg.querySelector('.pc-transform[data-transform-uid="' + it.uid + '"]'); if (fr) fr.setAttribute('transform', tr);
  }
  function pcScaleSelected(it, factor) {
    if (it.kind === 'text') it.fontSize = Math.round(clamp(it.fontSize * factor, 12, 96) * 10) / 10;
    else it.size = clamp(it.size * factor, 54, 360);
  }
  function initPostcard() {
    pcSvg.addEventListener('pointerdown', function (e) {
      var handle = e.target.closest ? e.target.closest('[data-pc-handle]') : null;
      if (handle && state.postcard.selected) {
        var hi = findPcItem(state.postcard.selected); if (!hi) return;
        e.preventDefault(); var hp = pcPoint(e.clientX, e.clientY), hmode = handle.dataset.pcHandle;
        sound(hmode === 'rotate' ? 'rotate' : 'resize');
        if (hmode === 'rotate') pcDrag = { mode: 'rotate', uid: hi.uid, pid: e.pointerId, startAngle: Math.atan2(hp.y - hi.y, hp.x - hi.x) * 180 / Math.PI, startRot: hi.rot };
        else pcDrag = { mode: 'resize', uid: hi.uid, pid: e.pointerId, startDist: Math.max(12, Math.hypot(hp.x - hi.x, hp.y - hi.y)), startSize: hi.kind === 'text' ? hi.fontSize : hi.size };
        try { pcSvg.setPointerCapture(e.pointerId); } catch (err) {}
        return;
      }
      var el = e.target.closest ? e.target.closest('.pc-item') : null;
      if (!el) { if (state.postcard.selected) { state.postcard.selected = null; pcSvg.innerHTML = buildPostcardMarkup(); updatePostcardControls(); } return; }
      e.preventDefault();
      sound('pick');
      var uid = el.dataset.uid, it = findPcItem(uid); if (!it) return;
      state.postcard.selected = uid; pcSvg.innerHTML = buildPostcardMarkup();
      var p = pcPoint(e.clientX, e.clientY); pcDrag = { mode: 'move', uid: uid, pid: e.pointerId, dx: p.x - it.x, dy: p.y - it.y };
      try { pcSvg.setPointerCapture(e.pointerId); } catch (err) {}
      updatePostcardControls();
    });
    pcSvg.addEventListener('pointermove', function (e) {
      if (!pcDrag || e.pointerId !== pcDrag.pid) return;
      var it = findPcItem(pcDrag.uid); if (!it) return;
      var p = pcPoint(e.clientX, e.clientY);
      if (pcDrag.mode === 'move') { it.x = Math.round(clamp(p.x - pcDrag.dx, 20, PC_W - 20)); it.y = Math.round(clamp(p.y - pcDrag.dy, 20, PC_H - 20)); pcSetTransforms(it); }
      else if (pcDrag.mode === 'rotate') {
        var ang = Math.atan2(p.y - it.y, p.x - it.x) * 180 / Math.PI, da = ang - pcDrag.startAngle;
        while (da > 180) da -= 360; while (da < -180) da += 360;
        it.rot = Math.round(pcDrag.startRot + da); pcSetTransforms(it);
      } else if (pcDrag.mode === 'resize') {
        var factor = clamp(Math.max(4, Math.hypot(p.x - it.x, p.y - it.y)) / pcDrag.startDist, .25, 3.8);
        if (it.kind === 'text') it.fontSize = Math.round(clamp(pcDrag.startSize * factor, 12, 96) * 10) / 10;
        else it.size = clamp(pcDrag.startSize * factor, 54, 360);
        pcSvg.innerHTML = buildPostcardMarkup(); updatePostcardControls();
      }
    });
    function endDrag(e) {
      if (!pcDrag || e.pointerId !== pcDrag.pid) return;
      var uid = pcDrag.uid, pmode = pcDrag.mode; pcDrag = null;
      sound(pmode === 'move' ? 'paper' : (pmode === 'rotate' ? 'rotate' : 'resize'));
      // 拖完仍保持选中，方便紧接着用编辑条或手柄缩放 / 旋转 / 置顶 / 删除
      if (findPcItem(uid)) { state.postcard.selected = uid; pcSvg.innerHTML = buildPostcardMarkup(); }
      try { pcSvg.releasePointerCapture(e.pointerId); } catch (err) {}
      updatePostcardControls();
    }
    pcSvg.addEventListener('pointerup', endDrag); pcSvg.addEventListener('pointercancel', endDrag);
    var tools = {
      pcSmaller: function (it) { pcScaleSelected(it, .88); },
      pcLarger: function (it) { pcScaleSelected(it, 1.12); },
      pcRotL: function (it) { it.rot -= 15; }, pcRotR: function (it) { it.rot += 15; },
      pcFront: function (it) { var i = state.postcard.items.indexOf(it); if (i >= 0) { state.postcard.items.splice(i, 1); state.postcard.items.push(it); } },
      pcDelete: function (it) { var i = state.postcard.items.indexOf(it); if (i >= 0) state.postcard.items.splice(i, 1); state.postcard.selected = null; }
    };
    Object.keys(tools).forEach(function (id) {
      var btn = document.getElementById(id); if (!btn) return;
      btn.addEventListener('click', function () {
        var it = state.postcard.selected ? findPcItem(state.postcard.selected) : null; if (!it) return;
        tools[id](it); renderPostcard();
        sound(id === 'pcDelete' ? 'delete' : id === 'pcFront' ? 'paper' : (id === 'pcRotL' || id === 'pcRotR') ? 'rotate' : 'resize');
      });
    });
    var clearBtn = $('#pcBgClear'); if (clearBtn) clearBtn.addEventListener('click', function () { if (!state.postcard.backgroundId) return; state.postcard.backgroundId = null; sound('paper'); renderPostcard(); toast('已换回素纸信笺，收集物还会保留在画面里'); });
    var postPage = $('.page-postcard');
    if (postPage) {
      postPage.addEventListener('click', function (e) {
        var dt = e.target.closest('[data-diy-tab]'); if (dt) { state.postcard.bagTab = dt.dataset.diyTab; renderDiySidebar(); return; }
        var bd = e.target.closest('[data-diy-board]'); if (bd) { state.postcard.backgroundId = bd.dataset.diyBoard; sound('paper'); renderPostcard(); toast('已从左侧背包换上背景板'); return; }
        var ds = e.target.closest('[data-diy-seal]'); if (ds) { state.postcard.sealId = ds.dataset.diySeal; sound('stamp'); renderPostcard(); var ww = WINDOW_BY_ID[ds.dataset.diySeal], rs = rareSealById(ds.dataset.diySeal); toast('右下角固定火漆印已换为「' + (rs ? rs.name : (ww ? ww.season + ' · ' + ww.name : '')) + '」'); return; }
      });
    }
    var txt = $('#pcTextInput');
    if (txt) {
      // 手机不直接在旋转/缩放的横版画板内编辑：拦截触屏 pointerdown 后打开直立的手机文字编辑层。
      txt.addEventListener('pointerdown', function (e) {
        if (!pcMobileTextWanted()) return;
        e.preventDefault(); openPcMobileTextEditor();
      }, { passive: false });
      txt.addEventListener('focus', function () {
        if (!pcMobileTextWanted() || pcMobileText.open) return;
        txt.blur(); openPcMobileTextEditor();
      });
    }
    if (txt) txt.addEventListener('input', function () {
      var it = pcEditingText(); if (!it) return;
      it.text = txt.value; pcSvg.innerHTML = buildPostcardMarkup();
      var nm = $('#pcSelName'); if (nm) nm.textContent = '已选：' + pcName(it) + '（拖动文字纸条 · 角柄缩放 · 圆柄旋转）';
    });
    window.addEventListener('resize', syncPcMobileTextViewport);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncPcMobileTextViewport);
      window.visualViewport.addEventListener('scroll', syncPcMobileTextViewport);
    }
    var colorRange = $('#pcTextColor');
    if (colorRange) colorRange.addEventListener('input', function () {
      var it = pcEditingText(); if (!it) return;
      var t = Number(colorRange.value), color = pcPaletteColor(t);
      it.color = color; it.colorT = t; colorRange.style.setProperty('--pc-picked', color);
      if (pcSvg) Array.prototype.forEach.call(pcSvg.querySelectorAll('.pc-text-item.is-selected .pc-text-glyph'), function (g) { g.setAttribute('fill', color); });
      var chip = $('#pcTextColorChip'), hexOut = $('#pcTextColorHex'); if (chip) chip.style.background = color; if (hexOut) hexOut.textContent = color;
    });
    // v16：从右侧物品栏/左侧背包直接把贴纸、文字纸条拖进画布（轻点也可添加）
    var paletteDrag = null;
    if (postPage) postPage.addEventListener('pointerdown', function (e) {
      var tile = e.target.closest('[data-pc-drag]'); if (!tile || e.button !== 0) return;
      e.preventDefault();
      sound('pick');
      paletteDrag = { kind: tile.dataset.pcDrag, asset: tile.dataset.asset, pid: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, ghost: null };
      try { tile.setPointerCapture(e.pointerId); } catch (err) {}
    });
    document.addEventListener('pointermove', function (e) {
      if (!paletteDrag || e.pointerId !== paletteDrag.pid) return;
      var d = paletteDrag, dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (!d.moved && Math.hypot(dx, dy) > 5) {
        d.moved = true; var g = document.createElement('div'); g.className = 'pc-drag-ghost';
        if (d.kind === 'text') g.innerHTML = '<div class="pc-drag-ghost-text">' + escXml(TEXT_BY_ID[d.asset].text) + '</div>';
        else g.innerHTML = '<img src="' + stickerHref(d.asset) + '" alt="">';
        document.body.appendChild(g); d.ghost = g;
      }
      if (d.ghost) {
        d.ghost.style.left = e.clientX + 'px'; d.ghost.style.top = e.clientY + 'px';
        var rr = pcSvg.getBoundingClientRect(), over = e.clientX >= rr.left && e.clientX <= rr.right && e.clientY >= rr.top && e.clientY <= rr.bottom;
        d.ghost.classList.toggle('is-over', over);
      }
    });
    function finishPaletteDrag(e) {
      if (!paletteDrag || e.pointerId !== paletteDrag.pid) return;
      var d = paletteDrag; paletteDrag = null; if (d.ghost) d.ghost.remove();
      if (state.page !== 'postcard') return;
      var rr = pcSvg.getBoundingClientRect(), inside = e.clientX >= rr.left && e.clientX <= rr.right && e.clientY >= rr.top && e.clientY <= rr.bottom;
      if (d.moved && !inside) { toast('把素材拖到明信片的画面里再松手'); return; }
      var it;
      if (inside) { var p = pcPoint(e.clientX, e.clientY); it = d.kind === 'text' ? addPcTextItem(d.asset, p.x, p.y) : addPostcardItem('sticker', d.asset, p.x, p.y); }
      else it = d.kind === 'text' ? addPcTextItem(d.asset) : addPostcardItem('sticker', d.asset);
      if (!it) return;
      renderPostcard();
      sound('pop');
      toast(d.moved ? '已把「' + pcName(it) + '」放进松开的位置' : '已添加「' + pcName(it) + '」，可拖动或用白手柄自由缩放、圆柄旋转');
    }
    document.addEventListener('pointerup', finishPaletteDrag); document.addEventListener('pointercancel', finishPaletteDrag);
  }
  var postImage = $('#postImage');
  function showImageModal(dataUrl) {
    if (!imageModal || !postImage) return;
    sound('complete');
    postImage.src = dataUrl; imageModal.hidden = false; toast('已生成你的 DIY 贴纸明信片：长按图片或右键可保存到相册'); 
  }
  function closeImageModal() { if (!imageModal) return; imageModal.hidden = true; if (postImage) postImage.removeAttribute('src'); }
  async function savePostcardImage() {
    var btn = $('#savePostBtn'); if (!btn || btn.disabled) return;
    sound('camera');
    btn.disabled = true; var old = btn.innerHTML; btn.innerHTML = '<span>正在生成你的明信片…</span><i aria-hidden="true">…</i>';
    try {
      await preloadStickerAssets();
      // v48：只把这张明信片实际使用的底图与稀有火漆印转为dataURL；普通UI仍用体积更小、可缓存的WebP。
      var boardForExport = postcardBoard();
      if (boardForExport && boardForExport.img && boardForExport.img.indexOf('data:') !== 0) { var inlineBoard = await inlineExportAsset(boardForExport.img); if (inlineBoard && inlineBoard.indexOf('data:') === 0) boardForExport.img = inlineBoard; }
      var fixedForExport = pcOwnedSealId(), rareForExport = fixedForExport ? rareSealById(fixedForExport) : null;
      if (rareForExport && rareForExport.img && rareForExport.img.indexOf('data:') !== 0) { var inlineRare = await inlineExportAsset(rareForExport.img); if (inlineRare && inlineRare.indexOf('data:') === 0) rareForExport.img = inlineRare; }
      if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }
      renderPostcard(); pcDrag = null;
    var clone = pcSvg.cloneNode(true); clone.removeAttribute('id');
    clone.querySelectorAll('.pc-transform,.pc-selection-frame,.pc-handle,.pc-seal-slot-empty').forEach(function (el) { el.remove(); });
    clone.querySelectorAll('.is-selected').forEach(function (el) { el.classList.remove('is-selected'); });
    // v30：只有导出克隆才附加网站二维码/站名/标语；移除会被它压住的旧底字，面板本身两者都不显示
    clone.querySelectorAll('.pc-footer-under-watermark').forEach(function (el) { el.remove(); });
    var wmHolder = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    wmHolder.innerHTML = postcardExportMark();
    if (wmHolder.firstElementChild) (clone.querySelector('g[clip-path]') || clone).appendChild(wmHolder.firstElementChild);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); clone.setAttribute('width', '1600'); clone.setAttribute('height', '1000');
      var xml = new XMLSerializer().serializeToString(clone);
      var img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml));
      var cv = document.createElement('canvas'); cv.width = 1600; cv.height = 1000; var ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0, 1600, 1000);
      var dataUrl = cv.toDataURL('image/png');
      state.postcard.savedOnce = true; updateChrome();
      var ua = navigator.userAgent || '', iOS = /iP(hone|ad|od)/.test(ua) || (ua.indexOf('Macintosh') !== -1 && 'ontouchend' in document), inWeChat = /MicroMessenger/i.test(ua);
      if (!iOS && !inWeChat) {
        try { var blob = cv.toBlob ? await new Promise(function (resolve) { cv.toBlob(resolve, 'image/png'); }) : null; var href = blob ? URL.createObjectURL(blob) : dataUrl; var a = document.createElement('a'); a.href = href; a.download = '翠微有信-我的DIY贴纸明信片.png'; document.body.appendChild(a); a.click(); document.body.removeChild(a); if (blob) setTimeout(function () { URL.revokeObjectURL(href); }, 6000); } catch (e) {}
      }
      showImageModal(dataUrl);
    } catch (e) { console.error(e); toast('明信片生成失败，请稍后再试'); }
    finally { btn.disabled = false; btn.innerHTML = old; }
  }

  // ---------- 初始化与事件 ----------
  function init() {
    if (EMBED) document.body.classList.add('in-frame');
    if (!EMBED && !reduceMotion && !pageFromHash() && !(window.CUIHUI_ROUTE && window.CUIHUI_ROUTE.incoming)) document.body.classList.add('intro-running');
    var fb = $('#frameBack');
    if (EMBED && fb) {
      var fbl = $('#frameBackLabel'), fba = $('#frameBackArrow');
      if (fbl) fbl.textContent = '返回校园地图'; if (fba) fba.textContent = '←';
      fb.setAttribute('aria-label', '返回校园导览地图');
    }
    fitStage();
    // v26 · 初始化翠微卡包：共享窗景/贴纸/背景板收藏与款式；币与抽卡状态由gacha.js管理
    if (GACHA) GACHA.init({
      reduced: function () { return reduceMotion; },
      baseIds: function (kind) { return kind === 'seal' ? baseSealIds() : baseStickerIds(); },
      baseOwned: function (kind, id) { return kind === 'seal' ? !!state.windows.done[id] : baseStickerIds().indexOf(id) >= 0; },
      catalog: function () {
        return {
          seals: F.WINDOWS.map(function (w) { return { kind: 'seal', id: w.id, name: w.season + ' · ' + w.name + ' 火漆印', sub: '圆形窗景火漆印 · 由该窗静帧制成', images: { blue: sealData(w.id, 'blue'), purple: sealData(w.id, 'purple'), gold: sealData(w.id, 'gold') } }; }),
          stickers: STICKERS.filter(function (s) { return !s.goldOnly; }).map(function (s) { return { kind: 'sticker', id: s.id, name: s.name + ' 贴纸', sub: '城院文化贴纸', images: { blue: stickerHref(s.id, 'blue'), purple: stickerHref(s.id, 'purple') } }; }),
          goldStickers: STICKERS.filter(function (s) { return s.goldOnly; }).map(function (s) { return { kind: 'sticker', id: s.id, name: s.name + ' 贴纸', sub: '金品质限定贴纸 · 金辉光泽', images: { gold: stickerHref(s.id, 'gold') } }; }),
          boards: state.scenery.saved.map(function (b) { return { kind: 'board', id: b.id, name: '背景板 · ' + b.label, sub: '校园风景背景板 · 已收藏', img: b.img }; }),
          rares: RARE_BGS.map(function (r) { return { kind: 'rare', id: r.id, label: r.label, quality: r.quality || 'rainbow', gachaGold: !!r.gachaGold, name: r.name, sub: r.sub + ' · 稀有背景板', img: r.img }; }).concat(RARE_SEALS.map(function (r) { return { kind: 'rareSeal', id: r.id, label: r.label, quality: 'rainbow', name: r.name, sub: r.sub + ' · 稀有火漆印', img: r.img }; })).concat(TREASURE_SEALS.map(function (r) { return { kind: 'rareSeal', id: r.id, label: r.label, quality: 'gold', gachaGold: !!r.gachaGold, name: r.name, sub: r.sub + ' · 金辉火漆印', img: r.img }; }))
        };
      },
      onChange: function () {
        // 背包里换款后，已经贴到明信片上的同款贴纸也一起换肤，所见即所得
        state.postcard.items.forEach(function (it) { if (it.kind === 'sticker' && ownedStickerIds().indexOf(it.assetId) >= 0) it.style = chosenStyle('sticker', it.assetId); });
        updateChrome(); if (!bagLayer.hidden) renderBag(); if (state.page === 'postcard') renderPostcard();
      },
      toast: toast, sound: sound, haptic: haptic,
      taskGo: function (target) { if (GACHA) GACHA.close(); if (state.page !== target) goPage(target); }
    });
    // v33 将校园地图翠微君掉落的珍藏同步到本页抽卡/收藏状态（共享sessionStorage，跨reload保留）
    // v38：只读取新收藏键，旧的v33预置/测试存档全部失效，荷风同舟+四枚地图火漆印默认恢复未解锁。
    try { ['cyyx-map-rewards-v33','cyyx-map-rewards-v38'].forEach(function (k) { sessionStorage.removeItem(k); }); var mr = JSON.parse(sessionStorage.getItem('cyyx-map-rewards-v39') || '[]'); if (Array.isArray(mr)) mr.forEach(function (id) { if (id === 'board4' || TREASURE_SEALS.some(function (r) { return r.id === id; })) GACHA.addRare(id); }); } catch (e) {}
    window.addEventListener('message', function (e) {
      var d = e.data || {}; if (d.type !== 'cyyx-map-rewards' || !Array.isArray(d.ids)) return;
      var added = 0; d.ids.forEach(function (id) { if (id === 'board4' || TREASURE_SEALS.some(function (r) { return r.id === id; })) { if (GACHA.rareOwned(id)) return; GACHA.addRare(id); added++; } });
      if (added) { updateChrome(); if (!bagLayer.hidden) renderBag(); if (state.page === 'postcard') renderPostcard(); toast('翠微君的心意已收进「我的背包」：新珍藏 ' + added + ' 件'); }
    });
    updateChrome();
    window.CUIHUI_APP = { state: state, awardCoins: awardCoins, ownedSealIds: ownedSealIds, ownedStickerIds: ownedStickerIds, chosenStyle: chosenStyle, catalogRARE: RARE_BGS, catalogRARE_SEALS: RARE_SEALS, catalogTREASURE_SEALS: TREASURE_SEALS, MAP_BOARD4: MAP_BOARD4, completeWindowCut: completeWindowCut, postcardExportMark: postcardExportMark, goPage: goPage, gotoTask: function (target) { if (GACHA) GACHA.close(); if (state.page !== target) goPage(target); } };
    window.addEventListener('resize', fitStage);
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', fitStage); window.visualViewport.addEventListener('scroll', fitStage); }
    window.addEventListener('orientationchange', function () { setTimeout(fitStage, 120); });
    var gateBtn = $('#gateContinue');
    if (gateBtn) gateBtn.addEventListener('click', function () {
      state.gateDismissed = true; document.body.classList.remove('show-gate'); fitStage();
      // v18 手机：在用户这次手势里尽量进入全屏并锁定横屏，失败也静默退回普通旋转提示
      try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().then(function () { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); } catch (e) {} }).catch(function () {}); } catch (e) {}
    });

    $('#coverEnvArt').innerHTML = F.COVER_ENVELOPE;
    $('#coverSealArt').innerHTML = F.ICONS.seal;
    initIntro();
    $('#startBookBtn').addEventListener('click', openCover);
    $('#homeBtn').addEventListener('click', function (e) {
      if (window.parent && window.parent !== window) { e.preventDefault(); window.parent.postMessage({ type: 'cyyx-go-home' }, '*'); return; }
      if (state.page !== 'cover') {
        e.preventDefault(); if (state.busy) return;
        state.busy = true;
        // v22 · 去首页统一归信信封过场；返回后直接显示首页，不重播首次打开的信封入场
        if (window.CUIHUI_ROUTE) window.CUIHUI_ROUTE.navigate('home', 'index.html'); else location.href = 'index.html';
      }
    });
    $('#frameBack').addEventListener('click', function (e) {
      if (window.parent && window.parent !== window) { window.parent.postMessage({ type: 'cyyx-back-to-map' }, '*'); return; }
      e.preventDefault(); if (state.busy) return;
      state.busy = true;
      // v22 · 目的地是校园地图：统一用地图罗盘圆窗；地图 iframe 内由父页面执行
      if (window.CUIHUI_ROUTE) window.CUIHUI_ROUTE.navigate('map', 'map.html'); else location.href = 'map.html';
    });
    if (destLayer) {
      destLayer.addEventListener('click', function (e) {
        if (e.target === destLayer) { hideDestChoice(true); sound('paper'); return; }
        var opt = e.target.closest('[data-dest]'); if (opt) enterDestination(opt.dataset.dest);
      });
      $('#destClose').addEventListener('click', function () { hideDestChoice(true); sound('paper'); });
    }
    if (tourLayer) {
      tourLayer.addEventListener('click', function (e) { if (e.target === tourLayer) closeTour(); });
      $('#tourClose').addEventListener('click', function () { closeTour(); });
      $('#tourGo').addEventListener('click', function () { closeTour(); });
    }
    $$('#dockNav .ticket').forEach(function (b) { b.addEventListener('click', function () { goPage(b.dataset.goto); }); });
    $('#restartBtn').addEventListener('click', function () { if (window.confirm('重新开始会清空已收集的背景板、火漆印、贴纸和明信片。确定重新开始吗？')) { state.busy = true; location.hash = 'cover'; location.reload(); } });

    initSceneryControls(); renderScenery(); initSceneryFreeDrag(); initWindowCutControls(); renderWindows(); renderCulture(); initPostcard();
    if (EMBED) renderPostcard(); else renderPostcard();
    // v48：不在这里预抓全部贴纸；保存明信片时再按当前使用的款式异步内联，首屏/普通浏览只加载自然可见的外置图。

    $('#seasonOpts').addEventListener('click', function (e) { var b = e.target.closest('[data-env]'); if (b) setSceneryEnv(b.dataset.env, b.dataset.val); });
    $('#timeOpts').addEventListener('click', function (e) { var b = e.target.closest('[data-env]'); if (b) setSceneryEnv(b.dataset.env, b.dataset.val); });
    $('#weatherOpts').addEventListener('click', function (e) { var b = e.target.closest('[data-env]'); if (b) setSceneryEnv(b.dataset.env, b.dataset.val); });
    $('#sceneryTray').addEventListener('click', function (e) { var b = e.target.closest('[data-sc-token]'); if (b) selectScToken(b.dataset.scToken); });
    $('#scArtLayer').addEventListener('click', function (e) {
      var b = e.target.closest('[data-sc-slot]'); if (!b) return; var id = b.dataset.scSlot;
      if (state.scenery.placed[id]) { var it = F.SCENERY.filter(function (x) { return x.id === id; })[0]; state.scenery.info = '已拼好的风景「' + it.name + '」 · ' + it.desc; var info = $('#scInfo'); if (info) info.textContent = state.scenery.info; popBurst(b); return; }
      if (!state.scenery.selected) { toast('先在下方点选一枚风物图签，再点亮它对应的空白剪影'); wiggle(b); return; }
      if (state.scenery.selected === id) { placeScenery(id); return; }
      var chosen = F.SCENERY.filter(function (x) { return x.id === state.scenery.selected; })[0]; toast('这枚「' + (chosen ? chosen.name : '') + '」图签要放到它自己形状的剪影上哦'); wiggle(b);
    });
    $('#scSaveBtn').addEventListener('click', saveSceneryBoard);
    $('#scSaved').addEventListener('click', function (e) {
      var del = e.target.closest('[data-del-board]'); if (del) { deleteSavedBoard(del.dataset.delBoard); return; }
      var use = e.target.closest('[data-apply-board]'); if (use) applySavedBoard(use.dataset.applyBoard);
    });
    var winPage = $('.page-windows'); if (winPage) winPage.addEventListener('click', function (e) { var tab = e.target.closest('[data-win-tab]'); if (tab) selectWinTab(tab.dataset.winTab); });
    initCultureCarousel(); initScratchControls();
    $('#openBag').addEventListener('click', function () { openBag(); });
    var pcOpen = $('#pcOpenBag'); if (pcOpen) pcOpen.addEventListener('click', function () { openBag(state.scenery.saved.length ? 'boards' : 'seals'); });
    $('#bagClose').addEventListener('click', closeBag);
    bagLayer.addEventListener('click', function (e) {
      if (e.target === bagLayer) { closeBag(); return; }
      var lockedCard = e.target.closest('[data-locked-clue]'); if (lockedCard) { showLockedClue(lockedCard.dataset.lockedClue); return; }
      var tab = e.target.closest('[data-bag-tab]'); if (tab) { state.bagTab = tab.dataset.bagTab; renderBag(); return; }
      var del = e.target.closest('[data-delete-board]'); if (del) { var did = del.dataset.deleteBoard; deleteSavedBoard(did); if (!bagLayer.hidden) renderBag(); return; }
      var bd = e.target.closest('[data-bag-board]'); if (bd) { useBagBoard(bd.dataset.bagBoard); return; }
      var sl = e.target.closest('[data-bag-seal]'); if (sl) { useBagCollectible('seal', sl.dataset.bagSeal); return; }
      var sk = e.target.closest('[data-bag-sticker]'); if (sk) { useBagCollectible('sticker', sk.dataset.bagSticker); return; }
      var sty = e.target.closest('[data-bag-style]'); if (sty) { if (GACHA && GACHA.setChosen(sty.dataset.styleKind, sty.dataset.styleId, sty.dataset.bagStyle)) { sound('tick'); toast('已换上「' + qualityShort(sty.dataset.bagStyle) + '」· 明信片里再创作时会沿用这个款式'); } return; }
    });
    $('#rewardClose').addEventListener('click', closeReward);
    $('#rewardBagBtn').addEventListener('click', function () {
      var tab = currentReward && currentReward.bagTab, many = currentReward && currentReward.items ? currentReward.items.length : 1;
      closeReward(); setTimeout(function () { openBag(tab); }, 980 + Math.max(0, many - 1) * 185);
    });
    bagLayer.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-locked-clue]')) { e.preventDefault(); showLockedClue(e.target.closest('[data-locked-clue]').dataset.lockedClue); } });
    $('#savePostBtn').addEventListener('click', savePostcardImage);
    if ($('#savePcScheme')) $('#savePcScheme').addEventListener('click', saveCurrentPcScheme);
    if ($('#pcSchemeList')) $('#pcSchemeList').addEventListener('click', function (e) {
      var a = e.target.closest('[data-pc-scheme-apply]'), d = e.target.closest('[data-pc-scheme-delete]');
      if (a) { applyPcScheme(a.dataset.pcSchemeApply); return; }
      if (d) { deletePcScheme(d.dataset.pcSchemeDelete); return; }
    });
    imageModal.addEventListener('click', function (e) { if (e.target === imageModal) closeImageModal(); });
    $('#imageModalClose').addEventListener('click', closeImageModal);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lockedClueEl && !lockedClueEl.hidden) { closeLockedClue(); return; }
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && state.page === 'culture' && scratchLayer.hidden && !state.tourOpen && !state.destOpen) {
        e.preventDefault(); rotateCulture(e.key === 'ArrowLeft' ? -1 : 1); return;
      }
      if (e.key !== 'Escape') return;
      if (!imageModal.hidden) { closeImageModal(); return; }
      if (!rewardLayer.hidden) { closeReward(); return; }
      if (state.tourOpen) { closeTour(); return; }
      if (state.destOpen) { hideDestChoice(true); return; }
      if (!scratchLayer.hidden) { requestCloseScratch(); return; }
      if (!bagLayer.hidden) { closeBag(); return; }
      if (state.postcard.selected) { state.postcard.selected = null; renderPostcard(); }
    });

    var initialPage = pageFromHash();
    if (initialPage && initialPage !== 'cover') {
      state.coverStamped = true; state.gateDismissed = true; document.body.classList.remove('show-gate'); fitStage();
      if (initialPage !== state.page) swapPage(initialPage);
    }
    renderCoverState(); updateChrome();
    window.addEventListener('hashchange', function () {
      var p = pageFromHash(); if (!p || p === state.page) return;
      if (state.tourOpen) closeTour(false); hideDestChoice(false);
      state.busy = false; wipeEl.classList.remove('is-in', 'is-out'); state.coverStamped = true; state.gateDismissed = true; document.body.classList.remove('show-gate'); fitStage(); swapPage(p);
    });
    // v33：任何弹层点空白处关闭/返回
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t === rewardLayer && !rewardLayer.hidden) closeReward();
      else if (t === bagLayer && !bagLayer.hidden) closeBag();
      else if (t === imageModal && !imageModal.hidden) closeImageModal();
    });
    // v39：自动/定时把内容进度写入当前标签页的sessionStorage；pagehide时再同步落盘确保F5前保存。
    window.addEventListener('pagehide', saveAppProgress);
    document.addEventListener('visibilitychange', function () { if (document.hidden) saveAppProgress(); });
    setInterval(function () { if (!document.hidden) saveAppProgress(); }, 450);
    saveAppProgress();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitStage(); }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
