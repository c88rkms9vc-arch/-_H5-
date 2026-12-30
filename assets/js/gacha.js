/* =====================================================================
   翠微有信 v44 · 翠微卡包 · 随机翠微君卡面 / 纯物品展示与NEW标签 / 卡池与概率
   - 玩法获得的收藏 → 1件=2枚翠微币；点中央卡包→一袋/五袋叠卡选择
   - v35起0/4显示蓝光但开局每袋10%直接紫；仍有1/4=10%直接紫；2/4=20%升紫；3/4=10%金/1%彩；只升不降
   - 逐袋保底5紫/10金/50彩，托底只抬不降；彩光稀有物品重复一次→下一次彩光必出未获取款
   - 7道光束向左散开，等级越高越长越强、脉动和摆荡越剧烈；每档各有独立音色
   - 彩光专属弹窗只展示本批新拥有的彩光；已拥有的重复彩光只进普通结果
   ===================================================================== */
(function () {
  'use strict';
  var api = null, phase = 'closed', run = null, drag = null, cutDrag = null;
  var chooserOpen = false, historyOpen = false, rainbowOpen = false, returnNotice = '', suppressPickUntil = 0;
  var idleTimer = null, timers = [];
  var howOpen = false;
  var chooserShownAt = 0;
  var els = {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var state = {
    coins: 0,
    owned: { seal: {}, sticker: {} },
    rare: {},
    chosen: { seal: {}, sticker: {} },
    history: [],
    stats: { blue: 0, purple: 0, gold: 0, rainbow: 0, total: 0 },
    pity: { purple: 0, gold: 0, rainbow: 0 },
    rainbowStreak: { lastId: null, count: 0, pending: false, ruleVersion: 44 }
  };
  var ORDER = ['blue', 'purple', 'gold'];
  var QUALITY = {
    blue: { label: '普通物品', short: '普通款', tone: '蓝光', glow: '蓝光', tier: '普通物品' },
    purple: { label: '特别款式', short: '光泽款', tone: '紫光', glow: '紫色光', tier: '特别款式' },
    gold: { label: '奇珍款式', short: '金辉款', tone: '金光', glow: '金色光', tier: '奇珍款式' },
    rainbow: { label: '稀有款式', short: '稀有款', tone: '彩光', glow: '彩色光', tier: '稀有款式' }
  };
  var WEIGHTS = { blue: 69, purple: 20, gold: 10, rainbow: 1 };
  var RESULT_COPY = {
    blue: ['蓝光轻闪', '寻常好物里，也藏着一点小确幸。'],
    purple: ['紫光流转 · 特别款式来了', '釉面泛着清亮光泽，贴纸保留原本的颜色，收藏里多了一点特别。'],
    gold: ['金光乍现 · 奇珍款式现身', '华丽的金色流光铺满表面，这一袋格外耀眼。'],
    rainbow: ['彩光漫天 · 稀有宝物现世', '赤橙黄绿在袋口流转，四款彩光秘宝之一被你遇见了。']
  };
  function reduc() { return api && api.reduced ? api.reduced() : false; }
  function nowRandom() { return Math.random(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(nowRandom() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clearTimers() { while (timers.length) clearTimeout(timers.pop()); clearTimeout(idleTimer); idleTimer = null; }
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function sortedStyles(a) { return ORDER.filter(function (q) { return a.indexOf(q) >= 0; }); }
  function highStyle(styles) { var s = sortedStyles(styles); return s.length ? s[s.length - 1] : 'blue'; }
  function updateCoins() { Array.prototype.forEach.call(document.querySelectorAll('[data-gacha-coins]'), function (e) { e.textContent = String(state.coins); }); renderEntry(); if (historyOpen) renderHistory(); }
  function renderEntry() {
    var b = $('#gachaEntry'); if (!b) return;
    b.classList.toggle('has-coins', state.coins > 0);
    b.setAttribute('aria-label', '打开翠微卡包，当前有' + state.coins + '枚翠微币');
  }
  function changed() { updateCoins(); if (api && api.onChange) { try { api.onChange(); } catch (e) {} } }

  // ---------- 分享给背包/明信片的收藏款式接口 ----------
  function ownedStyles(kind, id) {
    var arr = [];
    if (api && api.baseOwned && api.baseOwned(kind, id)) arr.push('blue');
    (state.owned[kind] && state.owned[kind][id] || []).forEach(function (q) { if (arr.indexOf(q) < 0) arr.push(q); });
    return sortedStyles(arr);
  }
  function ownedIds(kind) {
    var out = api && api.baseIds ? api.baseIds(kind).slice() : [];
    Object.keys(state.owned[kind] || {}).forEach(function (id) { if (ownedStyles(kind, id).length && out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  function chosenStyle(kind, id) {
    var styles = ownedStyles(kind, id), cur = state.chosen[kind] && state.chosen[kind][id];
    return (cur && styles.indexOf(cur) >= 0) ? cur : highStyle(styles);
  }
  function setChosen(kind, id, q) {
    if (!api || !api.baseOwned) return false;
    if (ownedStyles(kind, id).indexOf(q) < 0) return false;
    state.chosen[kind][id] = q; changed(); return true;
  }
  function addOwned(kind, id, q) {
    if (q === 'blue' && api.baseOwned(kind, id)) return false;
    var bucket = state.owned[kind], arr = bucket[id] || (bucket[id] = []);
    if (arr.indexOf(q) >= 0) return false;
    arr.push(q); arr = sortedStyles(arr);
    if (ORDER.indexOf(q) >= ORDER.indexOf(chosenStyle(kind, id)) || !state.chosen[kind][id]) state.chosen[kind][id] = q;
    return true;
  }
  function rareOwned(id) { return !!state.rare[id]; }
  function addRare(id) { if (state.rare[id]) return false; state.rare[id] = true; return true; }
  function addCoins(n) { n = Math.max(0, Math.round(Number(n) || 0)); if (!n) return state.coins; state.coins += n; changed(); return state.coins; }
  function spend(n) { if (state.coins < n) return false; state.coins -= n; changed(); return true; }
  function rareInfo(id) {
    var cat = api && api.catalog ? api.catalog() : { rares: [] };
    return cat.rares.filter(function (r) { return r.id === id; })[0] || null;
  }

  // ---------- 概率 ----------
  function rollRarity(r) {
    r = (typeof r === 'number' ? r : nowRandom());
    if (r < .01) return 'rainbow';
    if (r < .11) return 'gold';
    if (r < .31) return 'purple';
    return 'blue';
  }
  // v35：0/4起点显示蓝光，但开袋每袋独立10%直接紫；随后1/4=10%直接紫；2/4=20%升紫；3/4=10%金、1%彩。高档优先、只升不降。
  var OPENING_PURPLE = .10;
  function rollOpeningOutcome(current, r) {
    r = (typeof r === 'number' ? r : nowRandom());
    return r < OPENING_PURPLE ? maxRarity(current, 'purple') : current;
  }
  var GATE_STEPS = [
    { at: .25, label: '1/4', rainbow: 0, gold: 0, purple: .10 },
    { at: .5, label: '2/4', rainbow: 0, gold: 0, purple: .20 },
    { at: .75, label: '3/4', rainbow: .01, gold: .10, purple: 0 }
  ];
  var RARITY_RANK = { blue: 0, purple: 1, gold: 2, rainbow: 3 };
  function maxRarity(a, b) { return RARITY_RANK[a] >= RARITY_RANK[b] ? a : b; }
  function rollGateOutcome(current, gate, r) {
    r = (typeof r === 'number' ? r : nowRandom());
    var step = GATE_STEPS[gate]; if (!step || current === 'rainbow') return current;
    if (r < step.rainbow) return 'rainbow';
    if (r < step.rainbow + step.gold) return maxRarity(current, 'gold');
    if (r < step.rainbow + step.gold + step.purple) return maxRarity(current, 'purple');
    return current;
  }
  // v32 逐袋滚动保底：紫(含以上)最多间隔5袋、金(含以上)最多10袋、最高彩光50袋
  var PITY = { purple: 5, gold: 10, rainbow: 50 };
  function rollRarityWithPity(outcome) {
    var p = state.pity; p.purple++; p.gold++; p.rainbow++;
    var r = outcome || rollRarity();
    // v29：渐进变色的随机结果先保留；只有保底最低档会把结果往上抬，绝不把自然更高档降回来
    if (p.rainbow >= PITY.rainbow) r = 'rainbow';
    else if (p.gold >= PITY.gold) r = maxRarity(r, 'gold');
    else if (p.purple >= PITY.purple) r = maxRarity(r, 'purple');
    if (r === 'rainbow') { p.rainbow = 0; p.gold = 0; p.purple = 0; }
    else if (r === 'gold') { p.gold = 0; p.purple = 0; }
    else if (r === 'purple') { p.purple = 0; }
    return r;
  }
  function pityText() {
    var p = state.pity;
    return '紫光 ' + Math.max(1, PITY.purple - p.purple) + ' 袋内 · 金辉 ' + Math.max(1, PITY.gold - p.gold) + ' 袋内 · 彩光 ' + Math.max(1, PITY.rainbow - p.rainbow) + ' 袋内';
  }
  function pick(list) { return list[Math.floor(nowRandom() * list.length)]; }
  // v31 稀有色：稀有背景板1已改为金色品质；彩光内剩4款，按原权重剔除rare1后相对归一（15:15:10:15，总55）。
  // v36：彩光内概率改为 梨园惊鸿10% / 春庭芳信44.6% / 朱衣惊鸿18.2% / 粉墨游园27.2%，合计100%。
  var RARE_WEIGHTS = [['rare2', 10], ['rare3', 44.6], ['rareSeal1', 18.2], ['rareSeal2', 27.2]];
  var RARE_TOTAL = RARE_WEIGHTS.reduce(function (a, x) { return a + x[1]; }, 0);
  function rareIdForRandom(r) {
    var x = (typeof r === 'number' ? r : nowRandom()) * RARE_TOTAL;
    for (var i = 0; i < RARE_WEIGHTS.length; i++) { var w = RARE_WEIGHTS[i][1]; if (x < w) return RARE_WEIGHTS[i][0]; x -= w; }
    return RARE_WEIGHTS[RARE_WEIGHTS.length - 1][0];
  }
  // v44 稀有保新保底：任意一次彩光抽到已拥有的重复款（重复一次即可）→下一次彩光只从未拥有的彩光物品里按原权重相对比例选。
  // state.rare=开局前已拥有，ctx.seen=本批此前已产出的彩光；两者都算重复。非彩光不消耗也不清除pending；同批多枚彩光同样适用。
  function rareIdsWeighted(ids, r) {
    var total = 0; ids.forEach(function (id) { var w = RARE_WEIGHTS.filter(function (x) { return x[0] === id; })[0]; total += w ? w[1] : 0; });
    if (!ids.length || total <= 0) return ids[0] || null;
    var x = Math.max(0, Math.min(.999999999, typeof r === 'number' ? r : nowRandom())) * total;
    for (var i = 0; i < ids.length; i++) { var ww = RARE_WEIGHTS.filter(function (x) { return x[0] === ids[i]; })[0]; var w = ww ? ww[1] : 0; if (x < w) return ids[i]; x -= w; }
    return ids[ids.length - 1];
  }
  function drawRainbowId(cat, ctx) {
    var s = state.rainbowStreak;
    // 旧版v32/v43的“同款连续3次”存档不沿用：新规则从v44状态开始统计，之后F5按ruleVersion保留待兑现保底。
    if (!s || s.ruleVersion !== 44) s = state.rainbowStreak = { lastId: null, count: 0, pending: false, ruleVersion: 44 };
    ctx = ctx || (ctx = { seen: {} });
    var r = nowRandom(), id;
    function alreadyOwned(id) { return !!state.rare[id] || !!ctx.seen[id]; }
    var unowned = RARE_WEIGHTS.map(function (x) { return x[0]; }).filter(function (id) { return !alreadyOwned(id); });
    if (s.pending && unowned.length) {
      id = rareIdsWeighted(unowned, r); // 兑现保底：只从尚未拥有的彩光品种里按原权重相对比例抽取
    } else {
      // 常规按原权重抽取；若图鉴已全齐没有未拥有款，保底待命不清除，仍正常出彩光。
      id = rareIdForRandom(r);
    }
    if (alreadyOwned(id)) { s.pending = true; s.count = (s.count || 0) + 1; }
    else { s.pending = false; s.count = 0; }
    s.lastId = id;
    ctx.seen[id] = true;
    return id;
  }
  function itemFromDesc(desc, quality, cat) {
    var q = quality;
    if (desc.kind === 'rare' || desc.kind === 'rareSeal') {
      var rareQuality = desc.quality || 'rainbow';
      return { kind: desc.kind, id: desc.id, quality: rareQuality, name: desc.name, sub: desc.sub || (rareQuality === 'gold' ? '金辉稀有背景板' : '彩光限定'), img: desc.img, tone: QUALITY[rareQuality].tone };
    }
    if (desc.kind === 'board') return { kind: 'board', id: desc.id, quality: 'blue', name: desc.name, sub: desc.sub || '校园风景 · 背景板', img: desc.img, tone: QUALITY.blue.tone };
    var imgs = desc.images || {}, img = imgs[q] || imgs.blue || '';
    return { kind: desc.kind, id: desc.id, quality: q, name: desc.name, sub: desc.sub || (desc.kind === 'seal' ? '圆形窗景火漆印' : '文化贴纸'), img: img, tone: QUALITY[q].tone };
  }
  function makeItem(rarity, cat, rainbowCtx) {
    if (rarity === 'rainbow') {
      var rid = rainbowCtx ? drawRainbowId(cat, rainbowCtx) : rareIdForRandom();
      var rd = cat.rares.filter(function (x) { return x.id === rid; })[0];
      return itemFromDesc(rd || cat.rares.filter(function (x) { return (x.quality || 'rainbow') === 'rainbow'; })[0], 'rainbow', cat);
    }
    var pool = [];
    if (rarity === 'blue') pool = cat.seals.concat(cat.stickers, cat.boards || []);
    else if (rarity === 'purple') pool = cat.seals.concat(cat.stickers);
    else if (rarity === 'gold') pool = cat.seals.concat(cat.goldStickers || [], cat.rares.filter(function (x) { return x.quality === 'gold' && x.gachaGold; }));
    return itemFromDesc(pick(pool), rarity, cat);
  }
  function makeRun(count, forced) {
    var cat = api.catalog();
    var items = [], finalRarity = 'blue', rorder = ['blue', 'purple', 'gold', 'rainbow'];
    for (var i = 0; i < count; i++) {
      var rar = forced || rollRarityWithPity();
      if (rorder.indexOf(rar) > rorder.indexOf(finalRarity)) finalRarity = rar;
      items.push(makeItem(rar, cat));
    }
    shuffle(items);
    return { count: count, cost: count, rarity: finalRarity, items: items, progress: 0, light: '', opened: false, settled: true, ts: Date.now() };
  }
  // v29 真实抽卡先建立待揭晓的袋：在关口才升级，到3/4时结算逐袋保底，再按最终品质生成对应物品。
  function makePendingRun(count) {
    var bags = []; for (var i = 0; i < count; i++) bags.push({ rarity: 'blue' });
    return { count: count, cost: count, rarity: 'blue', items: [], bags: bags, gates: [false, false, false], initialRolled: false, locked: false, progressive: true, progress: 0, light: '', opened: false, settled: true, ts: Date.now() };
  }
  function highestBagRarity(r) {
    var best = 'blue'; (r.bags || []).forEach(function (b) { best = maxRarity(best, b.rarity); }); return best;
  }
  function lockBagRarities(r) {
    if (!r || !r.bags || r.locked) return r;
    r.bags.forEach(function (b) { b.rolled = b.rarity; b.rarity = rollRarityWithPity(b.rarity); });
    r.locked = true; r.rarity = highestBagRarity(r); return r;
  }
  function materializePendingRun(r) {
    if (!r || !r.bags) return r;
    if (!r.locked) lockBagRarities(r);
    if (!r.items || !r.items.length) {
      var cat = api.catalog(), items = [], rainbowCtx = { seen: {} };
      r.bags.forEach(function (b) { items.push(makeItem(b.rarity, cat, rainbowCtx)); });
      shuffle(items); r.items = items;
    }
    r.rarity = highestBagRarity(r); return r;
  }
  function processGate(r, gate) {
    if (!r || !r.bags || !r.gates || r.gates[gate]) return r;
    r.gates[gate] = true;
    r.bags.forEach(function (b) { if (b.rarity !== 'rainbow') b.rarity = rollGateOutcome(b.rarity, gate); });
    if (gate === 2) lockBagRarities(r);
    return r;
  }
  function simulate(items, cat) {
    var sim = { seal: {}, sticker: {}, rare: {} };
    Object.keys(state.owned.seal).forEach(function (k) { sim.seal[k] = state.owned.seal[k].slice(); });
    Object.keys(state.owned.sticker).forEach(function (k) { sim.sticker[k] = state.owned.sticker[k].slice(); });
    Object.keys(state.rare).forEach(function (k) { sim.rare[k] = state.rare[k]; });
    items.forEach(function (it) {
      if (it.kind === 'rare' || it.kind === 'rareSeal') { it.wasNew = !sim.rare[it.id]; if (it.wasNew) sim.rare[it.id] = true; return; }
      if (it.kind === 'board') { it.wasNew = false; return; }
      var arr = sim[it.kind][it.id] || (sim[it.kind][it.id] = []);
      if (it.quality === 'blue' && api.baseOwned(it.kind, it.id) && arr.indexOf('blue') < 0) arr.push('blue');
      it.wasNew = arr.indexOf(it.quality) < 0;
      if (it.wasNew) arr.push(it.quality);
    });
    return items.filter(function (it) { return !it.wasNew; }).length;
  }

  // ---------- 卡包 (纯CSS/SVG绘制，不依赖外部素材) ----------
  // v37：移除黄色翠字圆章后，参考示例3在卡包正中加入随机表情的翠微君IP头部（6张原头部素材）。
  var PACK_MASCOT_FACES = ['ip-boy-happy.webp', 'ip-boy-wink.webp', 'ip-boy-wow.webp', 'ip-girl-happy.webp', 'ip-girl-wink.webp', 'ip-girl-wow.webp'];
  function packMascotSrc() { return 'assets/img/map-ip/' + PACK_MASCOT_FACES[Math.floor(Math.random() * PACK_MASCOT_FACES.length)]; }
  function packMarkup(extra) {
    return '<div class="pack ' + (extra || '') + '">' +
      '<div class="pack-crimp"></div>' +
      '<div class="pack-body">' +
        '<span class="pack-sheen"></span>' +
        '<span class="pack-mini">CUIHUI · LUCKY LETTER PACK</span>' +
        '<span class="pack-name">翠微卡包</span>' +
        '<span class="pack-cn">城院手账 · 好运限定</span>' +
        '<img class="pack-ip" src="' + packMascotSrc() + '" alt="" aria-hidden="true" draggable="false">' +
        '<span class="pack-star ps1"></span><span class="pack-star ps2"></span><span class="pack-star ps3"></span><span class="pack-star ps4"></span>' +
        '<span class="pack-foot">拆开有喜 · 一袋一景</span>' +
      '</div>' +
      '<div class="pack-crimp"></div>' +
    '</div>';
  }
  function coinIco(extra) { return '<img class="gh-coin ' + (extra || '') + '" src="assets/img/coin/cuiwei-coin.webp" alt="" aria-hidden="true" draggable="false">'; }
  function headerHTML() {
    return '<header class="gacha-head">' +
      '<div class="gacha-brand"><span class="gacha-brand-mark">' + coinIco() + '</span><div><p class="gacha-kicker">CUIHUI LUCKY PACK · 手账好运铺</p><h2 id="gachaTitle">翠微卡包</h2></div></div>' +
      '<button class="gacha-history-btn" data-gacha-history type="button" aria-haspopup="dialog" aria-label="打开抽卡获取记录窗口"><span class="history-btn-ico" aria-hidden="true"><i></i><i></i><i></i></span><span>获取记录</span><i>' + state.stats.total + '</i></button>' +
      '<div class="gacha-wallet" aria-label="我的翠微币">' + coinIco() + '<span><small>我的翠微币</small><b data-gacha-coins>' + state.coins + '</b></span></div>' +
      '<button class="gacha-close" data-gacha-close type="button" aria-label="关闭翠微卡包">×</button>' +
    '</header>';
  }
  function poolHTML() {
    var cat = api.catalog(), gotRare = 0, rareTiles = '', goldItems = [];
    // 蓝/紫只保留文字说明；金/彩为图片+名称图鉴。未获得时只显示「？」与名称「？」，已获得才揭示真实图片与名称。
    (cat.seals || []).forEach(function (s) { goldItems.push({ id: s.id, name: s.label || s.name, img: (s.images || {}).gold || s.img || '', owned: ownedStyles('seal', s.id).indexOf('gold') >= 0, kind: 'seal' }); });
    (cat.goldStickers || []).forEach(function (s) { goldItems.push({ id: s.id, name: s.label || s.name, img: (s.images || {}).gold || s.img || '', owned: ownedStyles('sticker', s.id).indexOf('gold') >= 0, kind: 'sticker' }); });
    (cat.rares || []).forEach(function (r) { if (r.quality === 'gold' && r.gachaGold) goldItems.push({ id: r.id, name: r.label || r.name, img: r.img || '', owned: rareOwned(r.id), kind: r.kind }); });
    var gotGold = 0, goldTiles = '';
    goldItems.forEach(function (it, idx) {
      if (it.owned) gotGold++;
      goldTiles += '<div class="pool-gold-item ' + (it.owned ? 'is-owned' : 'is-unknown') + ' pool-kind-' + it.kind + '" data-pool-gold="' + it.id + '" title="' + escHtml(it.owned ? it.name : '尚未获得的金辉珍品') + '">' +
        (it.owned ? '<span class="pool-gold-thumb"><img src="' + it.img + '" alt="' + escHtml(it.name) + '" draggable="false"></span><b>' + escHtml(it.name) + '</b>' : '<span class="pool-gold-thumb is-locked" aria-hidden="true">？</span><b>？</b>') +
      '</div>';
    });
    RARE_WEIGHTS.forEach(function (rw) {
      var id = rw[0], weight = rw[1], info = cat.rares.filter(function (x) { return x.id === id; })[0] || { name: '？', label: '？' }, got = rareOwned(id), pct = (weight / RARE_TOTAL * 100).toFixed(1) + '%';
      if (got) gotRare++;
      rareTiles += '<div class="pool-rb-item ' + (got ? 'is-owned' : 'is-unknown') + ' ' + (info.kind === 'rareSeal' ? 'is-seal' : 'is-board') + '" data-pool-rare="' + id + '" title="' + escHtml(got ? info.name : '尚未获得的彩光秘宝') + '">' +
        (got ? '<span class="pool-rb-thumb"><img src="' + info.img + '" alt="' + escHtml(info.name) + '" draggable="false"></span>' : '<span class="pool-rb-thumb is-locked" aria-hidden="true">？</span>') +
        '<b>' + escHtml(got ? (info.label || info.name) : '？') + '</b><em>彩光内 ' + pct + '</em></div>';
    });
    return '<aside class="gacha-pool" aria-label="卡池内容信息">' +
      '<div class="pool-title"><b>卡池内容信息</b><small>POOL CONTENTS</small></div>' +
      '<div class="pool-text-only">' +
        '<div class="pool-note q-blue"><b>蓝光 · 普通物品</b><span>校园风景 / 四时窗景 / 文化建设里获得的收藏</span></div>' +
        '<div class="pool-note q-purple"><b>紫光 · 特别款式</b><span>光滑光泽的火漆印 / 原色贴纸（贴纸不换色）</span></div>' +
      '</div>' +
      '<div class="pool-section-head gold"><b>金光 · 奇珍图鉴</b><span>已遇 ' + gotGold + ' / ' + goldItems.length + '</span></div><div class="pool-gold-grid">' + goldTiles + '</div>' +
      '<div class="pool-section-head rb"><b>彩光 · 稀有图鉴</b><span>已遇 ' + gotRare + ' / ' + RARE_WEIGHTS.length + '</span></div><div class="pool-rb-grid">' + rareTiles + '</div>' +
      '<p class="pool-odds">彩光内4款按10 : 44.6 : 18.2 : 27.2归一；概率仅作内部记录，不在界面展开规则。</p>' +
    '</aside>';
  }
  function renderHome() {
    els.content.innerHTML = headerHTML() +
      '<div class="gacha-home">' +
        '<aside class="gacha-wallet-big">' +
          '<p class="gh-eyebrow">LUCKY COINS</p><h3>翠微币</h3>' +
          '<div class="coin-orb">' + coinIco('is-big') + '<b data-gacha-coins>' + state.coins + '</b></div>' +
 		  '<p class="coin-intro">在校园风景、四时窗景、文化建设里每获得一件新收藏，就得到 <b>2</b> 枚翠微币。</p>' +
          '<button type="button" class="coin-how-btn" data-coin-how><span>获取方式</span><small>怎样得到翠微币？</small></button>' +
          '<div class="coin-price"><span><b>1</b><small>枚 · 打开一袋</small></span><span><b>5</b><small>枚 · 连开五袋</small></span></div>' +
          '<p class="coin-back">开出已有款式，返还 1 枚翠微币</p>' +
          '<p class="pity-mini"><span><i></i>紫光保底：5袋内</span><span><i></i>金光保底：10袋内</span><span><i></i>彩光保底：50袋内</span></p>' +
        '</aside>' +
        '<div class="gacha-main">' +
          '<div class="home-title"><span>一袋藏一景 · 拆开见好运</span><h3>点一下卡包，选一份好运</h3><p>拖一拖能听见纸袋轻响；点一下卡包，弹出「一袋」和「五袋叠卡」。</p></div>' +
          '<div class="gacha-pack-stage">' +
            '<span class="stage-star ss1"></span><span class="stage-star ss2"></span><span class="stage-star ss3"></span><span class="stage-star ss4"></span><span class="stage-star ss5"></span>' +
            '<div class="gacha-hero-pack" data-gacha-pack tabindex="0" role="button" aria-label="点击打开一袋或五袋的选择，按住可拖拽卡包">' + packMarkup('heroPack') + '</div>' +
            '<span class="hero-click-hint"><i></i>点击卡包 · 选一袋或五袋</span>' +
          '</div>' +
          '<p class="home-tip home-tip-v27"><i></i>每抽5袋必出紫色品质 · 每10袋必出金色品质 · 最高彩光50袋保底 · 彩光稀有物品重复一次后，下次彩光必出新款</p>' +
        '</div>' +
        poolHTML() +
      '</div>' +
      (returnNotice ? '<div class="gacha-return-note" role="status"><span>收</span>' + escHtml(returnNotice) + '</div>' : '') +
      pickerHTML() + howHTML();
    updateCoins(); scheduleShake(900 + Math.random() * 1700);
  }
  function escHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function howHTML() {
    var rows = [
      ['scenery', '01', '校园风景', '点选风物图签，再点或拖动剪影逐一点亮；每获得一件新的校园风景收藏，就会得到 2 枚翠微币。'],
      ['windows', '02', '四时窗景', '握住小剪刀沿窗景外圈虚线顺时针剪一周，剪下新的四季窗景火漆印，每枚可得 2 枚翠微币。'],
      ['culture', '03', '文化建设', '刮开文化海报、收下其中的文化贴纸；每获得一枚新贴纸，就会得到 2 枚翠微币。']
    ];
    return '<div class="gacha-how-layer" data-coin-how-layer hidden><div class="gacha-how-veil" data-coin-how-close></div><section class="gacha-how-card" role="dialog" aria-modal="true" aria-labelledby="coinHowTitle"><button class="gacha-how-close" type="button" data-coin-how-close aria-label="关闭翠微币获取方式">×</button><p class="gh-eyebrow">HOW TO GET COINS · 好运从手账来</p><h3 id="coinHowTitle">获得翠微币的三种方式</h3><div class="coin-how-list">' + rows.map(function (r) { return '<div class="coin-how-row"><span class="coin-how-no">' + r[1] + '</span><div><b>' + r[2] + '</b><p>' + r[3] + '</p></div><button type="button" class="coin-go-btn" data-coin-go="' + r[0] + '">前往 <i>→</i></button></div>'; }).join('') + '</div><p class="coin-how-tip">每件新收藏都会化成翠微币，收齐后不妨回来试试手气。</p></section></div>';
  }
  function showHow() { var l = $('[data-coin-how-layer]'); if (!l) return; howOpen = true; l.hidden = false; requestAnimationFrame(function () { l.classList.add('is-show'); }); if (api.sound) api.sound('light'); }
  function hideHow() { var l = $('[data-coin-how-layer]'); if (!l) return; howOpen = false; l.classList.remove('is-show'); setTimeout(function () { if (!howOpen) l.hidden = true; }, 180); }
  function pickerHTML() {
    var fan = '';
    for (var i = 1; i <= 5; i++) fan += packMarkup('pickStackPack');
    return '<div class="gacha-pick-layer" data-gacha-picker hidden>' +
      '<div class="gacha-pick-veil" data-gacha-pick-cancel></div>' +
      '<div class="gacha-pick-panel" role="group" aria-label="选择打开一袋或连开五袋">' +
        '<p class="gh-eyebrow">CHOOSE YOUR LUCK · 想拆哪一份？</p><h3>一袋浅尝，或五袋叠着开</h3><p class="pick-lead">点击卡包直接开启；翠微币不足会提醒你。</p>' +
        '<div class="gacha-pick-options">' +
          '<button class="gacha-pick-pack is-one" type="button" data-gacha-draw="1" aria-label="打开一袋卡包，消耗1枚翠微币"><span class="pick-art pick-art-one"><span class="pick-halo"></span>' + packMarkup('pickSinglePack') + '</span><span class="pick-label"><b>开一袋</b><small>1 件好物 · 1 枚翠微币</small></span></button>' +
          '<button class="gacha-pick-pack is-five" type="button" data-gacha-draw="5" aria-label="连开五袋卡包，消耗5枚翠微币"><span class="pick-art pick-art-five"><span class="pick-halo"></span><span class="pick-fan">' + fan + '</span></span><span class="pick-label"><b>连开五袋</b><small>5 件好物 · 5 枚翠微币 · 每5袋必出紫光</small></span></button>' +
        '</div>' +
        '<div class="pick-foot"><span class="pick-balance">' + coinIco() + ' 现有 <b data-gacha-coins>' + state.coins + '</b> 枚翠微币</span><span class="pick-pity">' + pityText() + '</span><button class="pick-cancel" data-gacha-pick-cancel type="button">收起 · 再想想</button></div>' +
      '</div>' +
    '</div>';
  }
  function showChooser() {
    if (phase !== 'home' || chooserOpen) return;
    chooserOpen = true; clearTimeout(idleTimer);
    // v33修复：pointerup展开选择层后同一次手势尾随的click不得穿透到刚出现的抽卡按钮
    chooserShownAt = Date.now();
    var p = $('[data-gacha-picker]'); if (p) { p.hidden = false; requestAnimationFrame(function () { if (p) p.classList.add('is-show'); }); }
    els.layer.classList.add('is-picking');
    if (api.sound) api.sound('gachaStart'); if (api.haptic) api.haptic(7);
    var first = $('[data-gacha-draw]', els.layer); if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }
  function hideChooser() {
    if (!chooserOpen) return;
    chooserOpen = false; els.layer.classList.remove('is-picking');
    var p = $('[data-gacha-picker]'); if (p) { p.classList.remove('is-show'); p.hidden = true; }
    var hero = $('.gacha-hero-pack'); if (hero) { try { hero.focus({ preventScroll: true }); } catch (e) {} }
    if (phase === 'home') scheduleShake(1500 + Math.random() * 1800);
  }
  // ---------- v35 · 抽卡获取记录窗口（只展示品质之光与文字，不复用物品立绘） ----------
  function timeText(ts) {
    var d = new Date(ts || Date.now()), hh = d.getHours(), mm = d.getMinutes(), ss = d.getSeconds();
    return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
  }
  function renderHistory() {
    if (!els.history) return;
    if (!historyOpen) { els.history.hidden = true; els.history.innerHTML = ''; return; }
    els.history.hidden = false;
    var st = state.stats, rows = '';
    if (!state.history.length) rows = '<div class="history-empty"><span></span><b>还没有获取记录</b><p>收下第一袋好运后，每一道光都会留在这里。</p></div>';
    else rows = state.history.map(function (h) {
      return '<li class="history-row q-' + h.quality + '"><span class="history-sigil" aria-hidden="true"><i></i><b></b></span><span class="history-copy"><b>' + escHtml(h.name) + '</b><small>' + QUALITY[h.quality].tier + ' · ' + escHtml(h.sub || '') + '</small></span><span class="history-tag ' + (h.isNew ? 'is-new' : 'is-dup') + '">' + (h.isNew ? '新收录' : '已有 · 返还1枚') + '</span><time>' + timeText(h.ts) + '</time></li>';
    }).join('');
    els.history.innerHTML = '<div class="history-veil" data-gacha-history-close></div><section class="gacha-history-window" role="dialog" aria-modal="true" aria-labelledby="gachaHistoryTitle">' +
      '<header class="history-head"><div><p class="gh-eyebrow">DRAW ACQUISITION LOG · 只记光与名字</p><h3 id="gachaHistoryTitle">抽卡获取记录</h3><p>每一袋的色光、名字与归处，按获得时间倒序。</p></div><button class="history-close" type="button" data-gacha-history-close aria-label="关闭获取记录">×</button></header>' +
      '<div class="history-stats"><div class="q-blue"><i></i><b>' + st.blue + '</b><small>蓝光</small></div><div class="q-purple"><i></i><b>' + st.purple + '</b><small>紫光</small></div><div class="q-gold"><i></i><b>' + st.gold + '</b><small>金光</small></div><div class="q-rainbow"><i></i><b>' + st.rainbow + '</b><small>彩光</small></div><span class="history-total"><b>' + st.total + '</b><small>累计获取</small></span></div>' +
      '<div class="history-list"><ul>' + rows + '</ul></div>' +
      '<footer class="history-foot"><span><i></i>同款重复会注明“已有 · 返还1枚”</span><span>保底进度：' + pityText() + '</span></footer>' +
    '</section>';
  }
  function toggleHistory() {
    if (phase === 'closed' || phase === 'boot') return;
    historyOpen = !historyOpen; renderHistory();
    if (api.sound) api.sound('tab');
    if (historyOpen) { var c = $('.history-close', els.history); if (c) { try { c.focus({ preventScroll: true }); } catch (e) {} } }
  }
  function scheduleShake(wait) {
    clearTimeout(idleTimer);
    if (phase !== 'home') return;
    idleTimer = setTimeout(function () {
      if (phase !== 'home' || chooserOpen || historyOpen) return;
      var pk = $('.gacha-hero-pack'); if (!pk || drag || chooserOpen || historyOpen) return;
      pk.classList.remove('is-tossing'); void pk.offsetWidth; pk.classList.add('is-tossing');
      later(function () { if (pk) pk.classList.remove('is-tossing'); }, 730);
      scheduleShake(2300 + Math.random() * 2600);
    }, wait);
  }
  function wiggle(el) { if (!el) return; el.classList.remove('is-wiggle'); void el.offsetWidth; el.classList.add('is-wiggle'); setTimeout(function () { el.classList.remove('is-wiggle'); }, 450); }

  // ---------- 开袋界面 ----------
  function openingHTML() {
    var r = run;
    return '<div class="gacha-opening" data-opening>' +
      '<div class="opening-head"><span class="gh-eyebrow">GLOW ALONG THE SEAM · 渐进变色</span><h3>沿竖向中缝滑下，看光色逐级绽放</h3><p>按住 <b>剪刀拉头</b>，沿竖向虚线缓慢下滑；蓝光起步，<b>0/4 有 10% 概率直接翻成紫光</b>。</p></div>' +
      '<div class="tear-scene">' +
        '<div class="tear-back-glow"></div>' +
        '<div class="tear-pack-stage"><div class="tear-pack" data-tear-pack data-light="" style="--tear:0">' +
          '<div class="tear-aura"></div>' +
          '<div class="tear-inner" aria-hidden="true"><span class="tear-card tc1"></span><span class="tear-card tc2"></span><span class="tear-card tc3"></span><span class="tear-inner-sun"></span></div>' +
          '<div class="tear-cover tear-top" aria-hidden="true">' + packMarkup('tearPack') + '</div>' +
          '<div class="tear-cover tear-bottom" aria-hidden="true">' + packMarkup('tearPack') + '</div>' +
          '<div class="tear-slit"><i></i></div>' +
          '<div class="tear-beams" aria-hidden="true"><i class="tb1"></i><i class="tb2"></i><i class="tb3"></i><i class="tb4"></i><i class="tb5"></i><i class="tb6"></i><i class="tb7"></i></div>' +
          '<div class="tear-track" data-gacha-track role="slider" tabindex="0" aria-label="拖动裁剪线，逐步打开卡包" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="--tear:0">' +
            '<span class="tear-handle" data-tear-handle><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="11" cy="27" r="5" fill="#FFF3D0" stroke="#102B36" stroke-width="2.4"/><circle cx="11" cy="13" r="5" fill="#FFF3D0" stroke="#102B36" stroke-width="2.4"/><path d="M15 24 L34 9 M15 16 L34 31" fill="none" stroke="#102B36" stroke-width="3.6" stroke-linecap="round"/></svg><b>滑</b></span>' +
            '<i class="tear-track-fill"></i>' +
          '</div>' +
        '</div></div>' +
        '<div class="tear-glow-label" data-glow-label><i></i><span>拉链未动，中缝里藏着什么光？</span></div>' +
      '</div>' +
      '<div class="tear-guidance"><span class="guide-dot is-on" data-gate="start"><i></i><b>0/4 · 起步</b><small>蓝光起步 · 10%直接紫光</small></span><span class="guide-line"></span><span class="guide-dot" data-gate="1"><i></i><b>1/4 · 25%</b><small>10%直接紫 · 其余蓝光</small></span><span class="guide-line"></span><span class="guide-dot" data-gate="2"><i></i><b>2/4 · 50%</b><small>20%升紫光</small></span><span class="guide-line"></span><span class="guide-dot" data-gate="3"><i></i><b>3/4 · 75%</b><small>金10% · 彩1%</small></span><span class="guide-line"></span><span class="guide-dot" data-gate="4"><i></i><b>4/4 · 100%</b><small>开袋见好物</small></span></div>' +
    '</div>';
  }
  function updateLightLabel(light, p) {
    var l = $('[data-glow-label]'); if (!l) return;
    l.dataset.light = light || '';
    var txt = l.querySelector('span');
    if (!light) txt.textContent = p > .04 ? '继续沿着竖向虚线向下拆，光就要透出来了…' : '剪刀未动，袋中藏着什么光？';
    else if (light === 'blue') txt.textContent = p < .75 ? '蓝光初现 · 继续下滑，光色还有机会升级' : '蓝光定格 · 这次会是普通物品';
    else if (light === 'purple') txt.textContent = p < .75 ? '紫光流转 · 继续下滑，还有机会升金光或彩光' : '紫光定格 · 特别款式已浮现！';
    else if (light === 'gold') txt.textContent = p < .75 ? '金光乍现 · 还有机会升彩光！' : '金光定格 · 奇珍款式现身！';
    else txt.textContent = '彩光漫天 · 稀有火漆印或背景板现世！';
  }
  function paintTear(p) {
    var pack = $('[data-tear-pack]'); if (!pack) return;
    p = Math.max(0, Math.min(1, p));
    pack.style.setProperty('--tear', p.toFixed(4));
    pack.style.setProperty('--tear-remain', ((1 - p) * 100).toFixed(2) + '%');
    var tr = $('[data-gacha-track]'); if (tr) { tr.style.setProperty('--tear', p.toFixed(4)); tr.setAttribute('aria-valuenow', String(Math.round(p * 100))); }
    Array.prototype.forEach.call(document.querySelectorAll('[data-opening] [data-gate]'), function (g, i) { g.classList.toggle('is-reached', p >= [0, .25, .5, .75, 1][i] - .001); });
  }
  function setRunLight(l, p) {
    if (!run || !l || l === run.light) return;
    run.light = l; var pack = $('[data-tear-pack]'); if (pack) { pack.dataset.light = l; if (pack.parentNode) pack.parentNode.dataset.light = l; }
    updateLightLabel(l, p);
    if (api.sound) api.sound(l === 'blue' ? 'rarityBlue' : l === 'purple' ? 'rarityPurple' : l === 'gold' ? 'rarityGold' : 'rarityRainbow');
    if (api.haptic) api.haptic(l === 'rainbow' ? [16, 26, 30, 24, 22, 30, 26] : [10, 24, 18]);
  }
  function applyProgress(p) {
    if (!run || phase !== 'opening' || run.opened) return;
    p = Math.max(0, Math.min(1, p)); run.progress = p; paintTear(p);
    if (p > 0 && run.bags) {
      // v35：0/4显示蓝光；第一次开始下移时每袋先独立判定10%直接紫，再进入原分级关口。
      if (!run.initialRolled) { run.initialRolled = true; run.bags.forEach(function (b) { if (b.rarity !== 'rainbow') b.rarity = rollOpeningOutcome(b.rarity); }); }
      for (var g = 0; g < GATE_STEPS.length; g++) if (p >= GATE_STEPS[g].at - .001 && !run.gates[g]) processGate(run, g);
      if (run.gates[2]) materializePendingRun(run);
      setRunLight(highestBagRarity(run), p);
      updateLightLabel(run.light, p);
    }
    if (p >= 1) completeOpening();
  }
  function completeOpening() {
    if (!run || phase !== 'opening' || run.opened) return;
    if (run.bags) { if (!run.locked) lockBagRarities(run); materializePendingRun(run); }
    run.opened = true; cutDrag = null; run.settled = false;
    var finalLight = run.rarity;
    var pack = $('[data-tear-pack]'); if (pack) { pack.classList.add('is-opened'); pack.dataset.light = finalLight; if (pack.parentNode) pack.parentNode.dataset.light = finalLight; }
    if (run.light !== finalLight) {
      run.light = finalLight; updateLightLabel(finalLight, 1);
      if (api.sound) api.sound(finalLight === 'blue' ? 'rarityBlue' : finalLight === 'purple' ? 'rarityPurple' : finalLight === 'gold' ? 'rarityGold' : 'rarityRainbow');
    } else updateLightLabel(finalLight, 1);
    if (api.sound) api.sound('gachaBurst'); if (api.haptic) api.haptic([14, 24, 30]);
    later(function () { if (phase === 'opening') renderResult(); }, reduc() ? 50 : 760);
  }

  // ---------- 开袋结果 ----------
  function resultHTML() {
    var items = run.items, q = run.rarity, total = items.length;
    var html = '<div class="gacha-result' + (total === 1 ? ' is-single' : ' is-multi') + '" data-result data-rarity="' + q + '">' +
      '<div class="result-aura" aria-hidden="true"><i></i><i></i><i></i></div>' +
      '<div class="result-loot">';
    items.forEach(function (it, i) {
      var fx = total === 1 ? 0 : (i - (total - 1) / 2) * 175;
      html += '<article class="gacha-loot q-' + it.quality + (it.kind === 'rare' || it.kind === 'board' ? ' is-landscape' : '') + '" style="--i:' + i + ';--fly-x:' + fx.toFixed(1) + 'px;--fly-y:' + (20 + i * 8) + 'px">' +
        '<div class="loot-frame"><span class="loot-spark ls1"></span><span class="loot-spark ls2"></span><span class="loot-corner lc1"></span><span class="loot-corner lc2"></span>' +
          '<div class="loot-art"><img src="' + it.img + '" alt="' + it.name + '" draggable="false"></div>' +
          '<span class="loot-tier">' + QUALITY[it.quality].tier + '</span>' +
          (it.wasNew ? '<span class="loot-new-tag" aria-label="新获得">NEW</span>' : '') +
        '</div>' +
        '<div class="loot-info"><b>' + it.name + '</b></div>' +
      '</article>';
    });
    html += '</div></div>';
    return html;
  }
  function renderResult() {
    if (!run) return; phase = 'result'; clearTimers();
    els.layer.classList.remove('is-tearing'); els.layer.classList.add('is-result');
    var dup = simulate(run.items, api.catalog());
    run.settled = true;
    els.layer.dataset.rarity = run.rarity;
    els.content.innerHTML = resultHTML();
    updateCoins();
    later(function () { var root = $('[data-result]'); if (root) root.classList.add('is-revealed'); }, 60);
    rainbowOpen = false; if (els.rainbow) { els.rainbow.hidden = true; els.rainbow.innerHTML = ''; els.rainbow.classList.remove('is-show'); }
    // v29：只有本批存在「此前未拥有」的彩光物品才弹专属窗；重复彩光直接进入普通结果
    var freshRainbow = run.items.filter(function (it) { return it.quality === 'rainbow' && it.wasNew; });
    if (freshRainbow.length) {
      rainbowOpen = true;
      later(showRainbowReveal, reduc() ? 40 : 720);
    }
  }
  // v28 · 抽到彩色品质时的独立展示弹窗：只展示本袋/本批的彩光物品
  function showRainbowReveal() {
    if (!run || phase !== 'result' || !els.rainbow) return;
    var items = run.items.filter(function (it) { return it.quality === 'rainbow' && it.wasNew; }); if (!items.length) return;
    var cards = items.map(function (it, i) {
      var arc = it.kind === 'rareSeal' ? 'is-seal' : 'is-board';
      return '<article class="rainbow-treasure ' + arc + '" style="--ri:' + i + '"><div class="rainbow-art"><img src="' + it.img + '" alt="' + it.name + '" draggable="false"><span class="rainbow-shine"></span></div>' + (it.wasNew ? '<span class="loot-new-tag rainbow-new-tag" aria-label="新获得">NEW</span>' : '') + '<div class="rainbow-copy"><b>' + it.name + '</b></div></article>';
    }).join('');
    els.rainbow.innerHTML = '<div class="rainbow-veil" data-rainbow-close></div><section class="rainbow-window" role="dialog" aria-modal="true" aria-labelledby="rainbowTitle">' +
      '<div class="rainbow-orbit" aria-hidden="true"><i></i><i></i><i></i></div><button class="rainbow-close" type="button" data-rainbow-close aria-label="关闭彩光弹窗">×</button>' +
      '<header class="rainbow-head"><p class="gh-eyebrow">PRISMATIC REVELATION · 专属彩光</p><h3 id="rainbowTitle">彩光降临 · 稀有宝物单独揭晓</h3><p>四款彩光秘宝中的 <b>' + items.length + '</b> 件被你遇见。</p></header>' +
      '<div class="rainbow-treasures' + (items.length > 1 ? ' is-multi count-' + items.length : '') + '">' + cards + '</div>' +
      '<button class="rainbow-confirm" type="button" data-rainbow-close>收下彩光 · 查看本轮全部结果 →</button>' +
    '</section>';
    els.rainbow.hidden = false; requestAnimationFrame(function () { if (els.rainbow) els.rainbow.classList.add('is-show'); });
    if (api.sound) api.sound('rainbowReveal'); if (api.haptic) api.haptic([12, 24, 34, 22, 18, 28]);
    var rbBtn = $('.rainbow-confirm', els.rainbow); if (rbBtn) { try { rbBtn.focus({ preventScroll: true }); } catch (e) {} }
  }
  function hideRainbowReveal() {
    if (!rainbowOpen) return;
    rainbowOpen = false;
    if (els.rainbow) { els.rainbow.classList.remove('is-show'); els.rainbow.hidden = true; els.rainbow.innerHTML = ''; }
    if (api.sound) api.sound('stamp');
  }
  function collectResult() {
    if (phase !== 'result' || !run || !run.settled || rainbowOpen) return;
    run.settled = false;
    var root = $('[data-result]'); if (!root) return;
    var items = run.items, gained = 0, refund = 0, entries = [], stamp = Date.now();
    items.forEach(function (it, idx) {
      var added = false;
      if (it.kind === 'rare' || it.kind === 'rareSeal') added = addRare(it.id);
      else if (it.kind === 'board') added = false;
      else added = addOwned(it.kind, it.id, it.quality);
      if (added) gained++; else refund++;
      it.actualNew = added;
      state.stats[it.quality] = (state.stats[it.quality] || 0) + 1; state.stats.total++;
      if (!added) state.stats.duplicates = (state.stats.duplicates || 0) + 1;
      entries.push({ quality: it.quality, name: it.name, sub: it.sub, kind: it.kind, assetId: it.id, isNew: added, ts: stamp + idx });
    });
    state.history = entries.concat(state.history).slice(0, 160);
    if (refund) state.coins += refund;
    changed();
    // 物品真的飞向屏幕底部的背包
    var cards = Array.prototype.slice.call(document.querySelectorAll('.gacha-loot'));
    var layerRect = els.layer.getBoundingClientRect();
    var targetX = layerRect.left + layerRect.width / 2, targetY = layerRect.bottom - 20;
    cards.forEach(function (c, i) {
      var r = c.getBoundingClientRect(), dx = targetX - (r.left + r.width / 2), dy = targetY - (r.top + r.height / 2);
      c.style.setProperty('--to-x', dx.toFixed(1) + 'px'); c.style.setProperty('--to-y', dy.toFixed(1) + 'px'); c.style.setProperty('--bag-delay', (i * 85) + 'ms');
    });
    root.classList.add('is-collecting');
    if (api.sound) api.sound('gachaCollect');
    if (api.haptic) api.haptic([12, 22, 16]);
    var msg = '已收进翠微背包：新收藏 ' + gained + ' 件' + (refund ? ' · 已有款式 ' + refund + ' 件返还 ' + refund + ' 枚翠微币' : '') + '。';
    later(function () { returnToHome(msg); }, reduc() ? 60 : 620 + cards.length * 85);
  }
  function returnToHome(msg) {
    clearTimers();
    if (!els.layer || els.layer.hidden || phase === 'closed') return;
    phase = 'home'; chooserOpen = false; historyOpen = false; rainbowOpen = false; drag = null; cutDrag = null; returnNotice = msg || '';
    els.layer.className = 'gacha-layer is-ready'; els.layer.dataset.rarity = '';
    if (els.history) { els.history.hidden = true; els.history.innerHTML = ''; }
    if (els.rainbow) { els.rainbow.hidden = true; els.rainbow.innerHTML = ''; els.rainbow.classList.remove('is-show'); }
    renderHome();
    if (api.toast) api.toast(msg);
  }

  // ---------- 生命周期 ----------
  function renderBoot() {
    els.content.innerHTML = headerHTML() + '<div class="gacha-boot-copy"><span class="gh-eyebrow">A LITTLE LUCK IS ON ITS WAY</span><h3>好运，正朝你抛来…</h3><p>翠微卡包从手账左下角出发，带着一袋小惊喜。</p></div>';
  }
  function open() {
    if (phase !== 'closed' && phase !== 'home') return;
    clearTimers(); phase = 'boot'; run = null; chooserOpen = false; historyOpen = false; rainbowOpen = false; returnNotice = ''; els.layer.hidden = false; els.layer.dataset.rarity = ''; els.layer.className = 'gacha-layer is-entering';
    if (els.history) { els.history.hidden = true; els.history.innerHTML = ''; }
    els.toss.innerHTML = packMarkup('tossPack');
    renderBoot(); updateCoins();
    if (api.sound) api.sound('gachaToss');
    later(function () {
      phase = 'home'; els.layer.className = 'gacha-layer is-ready'; renderHome();
      var c = $('.gacha-close', els.layer); if (c) { try { c.focus(); } catch (e) {} }
    }, reduc() ? 20 : 1320);
  }
  function close(force) {
    if (phase === 'closed') return false;
    if (!force && phase !== 'home') { if (api.toast) api.toast(phase === 'result' ? '轻点空白处，把物品收进背包吧' : '先把这一袋剪开吧'); return false; }
    clearTimers(); phase = 'closed'; run = null; drag = null; cutDrag = null; chooserOpen = false; historyOpen = false; rainbowOpen = false; returnNotice = ''; els.layer.hidden = true; els.layer.className = 'gacha-layer'; els.content.innerHTML = ''; els.toss.innerHTML = ''; if (els.history) { els.history.hidden = true; els.history.innerHTML = ''; } if (els.rainbow) { els.rainbow.hidden = true; els.rainbow.innerHTML = ''; els.rainbow.classList.remove('is-show'); }
    var e = $('#gachaEntry'); if (e) { try { e.focus(); } catch (err) {} }
    return true;
  }

  // ---------- 拖拽卡包 ----------
  function onDragDown(e) {
    if (phase !== 'home' || chooserOpen || historyOpen || e.button > 0) return;
    var pk = e.target.closest ? e.target.closest('[data-gacha-pack]') : null; if (!pk) return;
    e.preventDefault(); drag = { el: pk, pid: e.pointerId, sx: e.clientX, sy: e.clientY, moved: 0, lastSound: 0, lastHaptic: 0 };
    pk.classList.add('is-dragging'); clearTimeout(idleTimer);
    try { pk.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    var rx = e.clientX - drag.sx, ry = e.clientY - drag.sy, dx = rx, dy = ry;
    if (document.body.classList.contains('is-portrait-board')) { dx = ry; dy = -rx; }
    drag.moved = Math.max(drag.moved, Math.abs(rx) + Math.abs(ry));
    dx = Math.max(-150, Math.min(150, dx)); dy = Math.max(-110, Math.min(110, dy));
    drag.el.style.setProperty('--drag-x', dx.toFixed(1) + 'px'); drag.el.style.setProperty('--drag-y', dy.toFixed(1) + 'px'); drag.el.style.setProperty('--drag-rot', (dx * .042).toFixed(2) + 'deg');
    var t = Date.now();
    if (drag.moved > 7 && t - drag.lastSound > 105) { drag.lastSound = t; if (api.sound) api.sound('packshake'); if (api.haptic && t - drag.lastHaptic > 180) { drag.lastHaptic = t; api.haptic(7); } }
  }
  function onDragUp(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    var d = drag; drag = null; d.el.classList.remove('is-dragging'); d.el.classList.add('is-returning');
    d.el.style.setProperty('--drag-x', '0px'); d.el.style.setProperty('--drag-y', '0px'); d.el.style.setProperty('--drag-rot', '0deg');
    setTimeout(function () { if (d.el) d.el.classList.remove('is-returning'); }, reduc() ? 0 : 430);
    if (d.moved > 20) { if (api.sound) api.sound('packshake'); if (api.haptic) api.haptic(8); }
    if (d.moved > 7) suppressPickUntil = Date.now() + 360;
    else if (phase === 'home' && !chooserOpen && !historyOpen) showChooser();
    if (phase === 'home' && !chooserOpen && !historyOpen) scheduleShake(2100 + Math.random() * 2200);
  }

  // ---------- 沿裁剪线滑动 ----------
  function trackRatio(e) {
    var tr = $('[data-gacha-track]'); if (!tr) return 0; var r = tr.getBoundingClientRect();
    // v28 拆封线竖向：桌面按clientY向下推进；手机竖屏整体旋转90°，逻辑向下对应屏幕从右向左
    if (document.body.classList.contains('is-portrait-board')) return (r.right - e.clientX) / r.width;
    return (e.clientY - r.top) / r.height;
  }
  function onCutDown(e) {
    if (phase !== 'opening' || !run || run.opened || e.button > 0) return;
    var tr = e.target.closest ? e.target.closest('[data-gacha-track]') : null; if (!tr) return;
    e.preventDefault(); var ratio = Math.max(0, Math.min(1, trackRatio(e))), dist = Math.abs(ratio - run.progress);
    if (dist > .14) { wiggle(tr); if (api.toast) api.toast('按住剪刀拉头，沿着卡包竖向拆封线慢慢向下滑'); return; }
    cutDrag = { pid: e.pointerId, el: tr }; tr.classList.add('is-cutting');
    try { tr.setPointerCapture(e.pointerId); } catch (err) {}
    if (api.sound) api.sound('gachaStart'); if (api.haptic) api.haptic(8);
  }
  function onCutMove(e) {
    if (!cutDrag || e.pointerId !== cutDrag.pid || phase !== 'opening' || !run || run.opened) return;
    var np = Math.max(run.progress, Math.min(1, trackRatio(e)));
    if (np <= run.progress + .00001) return;
    var delta = np - run.progress; run.progress = np; applyProgress(np);
    if (delta > .004 && api.sound) api.sound('gachaZip');
  }
  function onCutUp(e) {
    if (!cutDrag || e.pointerId !== cutDrag.pid) return;
    var tr = cutDrag.el; cutDrag = null; tr.classList.remove('is-cutting');
    try { tr.releasePointerCapture(e.pointerId); } catch (err) {}
  }
  function onKey(e) {
    if (phase === 'closed') return;
    if (rainbowOpen) { if (e.key === 'Escape') { e.preventDefault(); hideRainbowReveal(); } return; }
    if (e.key === 'Escape') { e.preventDefault(); if (historyOpen) { historyOpen = false; renderHistory(); } else if (chooserOpen) hideChooser(); else close(false); return; }
    if (phase === 'home' && e.target && e.target.closest && e.target.closest('[data-gacha-pack]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); showChooser(); return; }
    if (phase === 'opening' && e.target && e.target.closest && e.target.closest('[data-gacha-track]') && (e.key === 'ArrowDown' || e.key === 'ArrowRight')) { e.preventDefault(); applyProgress(Math.min(1, (run ? run.progress : 0) + .05)); }
    if (phase === 'result' && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { e.preventDefault(); collectResult(); }
  }

  // ---------- 统一事件 ----------
  function onClick(e) {
    if (phase === 'closed') return;
    if (e.target.closest('[data-coin-how-close]')) { hideHow(); return; }
    if (e.target.closest('[data-coin-how]')) { showHow(); return; }
    if (e.target.closest('[data-coin-go]')) { var task = e.target.closest('[data-coin-go]').dataset.coinGo; hideHow(); if (api.taskGo) api.taskGo(task); else if (window.CUIHUI_APP && CUIHUI_APP.gotoTask) CUIHUI_APP.gotoTask(task); return; }
    if (howOpen) return;
    if (rainbowOpen) { if (e.target.closest('[data-rainbow-close]')) hideRainbowReveal(); return; }
    if (e.target.closest('[data-gacha-history]')) { toggleHistory(); return; }
    if (e.target.closest('[data-gacha-history-close]')) { historyOpen = false; renderHistory(); if (api.sound) api.sound('tab'); return; }
    if (historyOpen) return;
    if (e.target.closest('[data-gacha-close]')) { close(false); return; }
    if (phase === 'home') {
      if (e.target.closest('[data-gacha-pick-cancel]')) { hideChooser(); return; }
      var c = e.target.closest('[data-gacha-draw]'); if (c) {
        if (Date.now() - chooserShownAt < 380) return;
        var n = Number(c.dataset.gachaDraw);
        if (state.coins < n) { wiggle($('.gacha-pick-panel') || $('.gacha-wallet-big')); if (api.sound) api.sound('wrong'); if (api.toast) api.toast('翠微币不足，还差 ' + (n - state.coins) + ' 枚。去校园风景、四时窗景、文化建设里收新藏品吧'); return; }
        returnNotice = ''; chooserOpen = false; rainbowOpen = false; els.layer.classList.remove('is-picking');
        spend(n); phase = 'opening'; clearTimers();
        run = makePendingRun(n); run.progress = 0; run.light = ''; run.opened = false; run.settled = true;
        els.layer.dataset.rarity = ''; els.layer.classList.add('is-tearing');
        els.content.innerHTML = headerHTML() + openingHTML(); updateCoins(); paintTear(0);
        if (api.sound) api.sound('gachaStart'); if (api.haptic) api.haptic(9);
      } else if (!chooserOpen && e.target.closest('[data-gacha-pack]') && Date.now() >= suppressPickUntil) {
        showChooser();
      }
      return;
    }
    if (phase === 'result') collectResult();
  }
  function init(a) {
    api = a; els.layer = $('#gachaLayer'); els.content = $('#gachaContent'); els.toss = $('#gachaToss'); els.history = $('#gachaHistoryOverlay'); els.rainbow = $('#rainbowReveal');
    if (!els.layer || !els.content) return;
    els.layer.addEventListener('click', onClick);
    els.layer.addEventListener('pointerdown', onDragDown);
    els.layer.addEventListener('pointerdown', onCutDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointermove', onDragMove, { passive: true });
    window.addEventListener('pointermove', onCutMove, { passive: true });
    window.addEventListener('pointerup', onDragUp); window.addEventListener('pointercancel', onDragUp);
    window.addEventListener('pointerup', onCutUp); window.addEventListener('pointercancel', onCutUp);
    var entry = $('#gachaEntry'); if (entry) entry.addEventListener('click', open);
    document.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('.gacha-backdrop')) { if (phase === 'home') close(false); } });
    renderEntry(); updateCoins();
  }
  window.CUIHUI_GACHA = {
    init: init, open: open, close: close,
    addCoins: addCoins, spend: spend, coins: function () { return state.coins; }, phase: function () { return phase; }, run: function () { return run; },
    ownedStyles: ownedStyles, ownedIds: ownedIds, chosenStyle: chosenStyle, setChosen: setChosen,
    rareOwned: rareOwned, addRare: addRare, addOwned: addOwned, rareInfo: rareInfo, quality: function (q) { return QUALITY[q] || QUALITY.blue; },
    rollRarity: rollRarity, _state: state, history: function () { return state.history.slice(); }, stats: function () { return Object.assign({}, state.stats); },
    pity: function () { return { purple: state.pity.purple, gold: state.pity.gold, rainbow: state.pity.rainbow, limits: PITY }; },
    rainbowStreak: function () { return Object.assign({}, state.rainbowStreak); },
    _debug: { makeRun: function (n, forced) { return makeRun(n, forced); }, makePendingRun: makePendingRun, gateOutcome: rollGateOutcome, openingOutcome: rollOpeningOutcome, processGate: processGate, highestBagRarity: highestBagRarity, materialize: materializePendingRun, simulate: function (items) { return simulate(items, api.catalog()); }, collect: collectResult, rareFor: rareIdForRandom, weightedRare: rareIdsWeighted, rollWithPity: rollRarityWithPity, gates: GATE_STEPS }
  };
})();
