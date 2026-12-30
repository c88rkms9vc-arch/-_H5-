/* =====================================================================
   翠微有信 v32 · 翠微君校园IP形象
   由用户提供的关节部件素材组装：头/表情、躯干、左右袖、左右手、挥手手掌。
   校园导览左下：翠微君·书生；周边环境右下：翠微君·花信。
   每个角色独立随机初始表情（开心/俏皮/惊喜），点击切换并给反馈；
   v35：取消点击时的随机台词；只在连击翠微君爆出物品后说“哇，被你发现啦！”，保持3秒且期间点击不重播/不刷新。
   每隔不定时的时间自动抬起右臂、挥动手掌。
   v32 以用户两张示例逐像素拟合关节点位：袖上端扣在躯干上方两侧后方，手藏袖口后。
   每次自主挥手（自动定时/切换招呼）自动切到下一种表情；点击挥手已随点击换表情，不重复跳。
   ===================================================================== */
(function () {
  'use strict';
  var BASE = 'assets/img/map-ip/';
  var ORDER = ['happy', 'wink', 'wow'];
  var INFO = {
    happy: { label: '开心', line: '你好呀，今天也要开心！' },
    wink: { label: '俏皮', line: '开个小玩笑，好运正在靠近～' },
    wow: { label: '惊喜', line: '哇，被你发现啦！' }
  };
  var WAVE_MS = 2250;
  var TALK_MS = 3000;
  var SPECIAL_LINE = '哇，被你发现啦！';
  var CONFIG = {
    scholar: {
      name: '翠微君·书生', headPrefix: 'ip-boy-', body: 'ip-body-boy.webp',
      bodyBox: [147, 215, 129, 178], headBox: [50, 11, 320, 240],
      leftSleeve: [115, 227, 77, 108], rightSleeve: [229, 227, 77, 107]
    },
    blossom: {
      name: '翠微君·花信', headPrefix: 'ip-girl-', body: 'ip-body-girl.webp',
      bodyBox: [153, 215, 114, 180], headBox: [70.5, 10.3, 279, 250],
      leftSleeve: [115, 227, 77, 108], rightSleeve: [229, 227, 77, 107]
    }
  };
  var instances = {};
  function box(a) { return 'x="' + a[0] + '" y="' + a[1] + '" width="' + a[2] + '" height="' + a[3] + '"'; }
  function markup(key) {
    var c = CONFIG[key];
    // v32 参照用户示例：抬袖绕肩旋转-82°、独立手掌绕腕+18°；x/y为CSS旋转前的基础落点(局部坐标)。
    var waveArm = '<image class="ip-part ip-wave-arm" href="' + BASE + 'ip-sleeve-right.webp" x="222.0365" y="241.0798" width="77" height="107"/>';
    var waveHand = '<image class="ip-part ip-wave-hand" href="' + BASE + 'ip-hand-wave.webp" x="305.6358" y="173.2405" width="69" height="71"/>';
    var body = '<image class="ip-part ip-body" href="' + BASE + c.body + '" ' + box(c.bodyBox) + '/>';
    // v32 示例拟合：左手绕自身中心逆时针-27°、右手顺时针+43°，分别从袖口下方探出；先画手、袖、躯干、头。
    var rightIdleHand = '<image class="ip-part ip-idle-right ip-idle-hand" href="' + BASE + 'ip-hand-right.webp" width="69" height="54" transform="translate(293.5 320) rotate(43) translate(-34.5 -27)"/>';
    var leftIdleHand = '<image class="ip-part ip-idle-left ip-idle-hand" href="' + BASE + 'ip-hand-left.webp" width="68" height="54" transform="translate(127 322) rotate(-27) translate(-34 -27)"/>';
    var rightIdleSleeve = '<image class="ip-part ip-idle-right ip-idle-sleeve" href="' + BASE + 'ip-sleeve-right.webp" ' + box(c.rightSleeve) + '/>';
    var leftIdleSleeve = '<image class="ip-part ip-idle-left ip-idle-sleeve" href="' + BASE + 'ip-sleeve-left.webp" ' + box(c.leftSleeve) + '/>';
    var head = '<image class="ip-part ip-head" href="' + BASE + c.headPrefix + 'happy.webp" ' + box(c.headBox) + '/>';
    return '<svg class="ip-svg" xmlns="http://www.w3.org/2000/svg" viewBox="78 6 312 411" aria-hidden="true" focusable="false">' +
      '<ellipse class="ip-shadow" cx="210" cy="404" rx="104" ry="11"/>' +
      '<g class="ip-figure">' + waveHand + waveArm + rightIdleHand + leftIdleHand + rightIdleSleeve + leftIdleSleeve + body + head + '</g>' +
    '</svg>' +
    '<span class="ip-fx" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' +
    '<span class="ip-bubble" role="status" aria-live="polite"></span>';
  }
  function applyExpression(inst) {
    var expr = ORDER[inst.index];
    inst.el.dataset.expression = expr;
    inst.el.dataset.expressionIndex = String(inst.index);
    var src = BASE + CONFIG[inst.key].headPrefix + expr + '.webp';
    var head = inst.el.querySelector('.ip-head');
    if (head) head.setAttribute('href', src);
    inst.el.setAttribute('aria-label', CONFIG[inst.key].name + '，当前表情：' + INFO[expr].label + '。点击切换表情');
  }
  function feedback(inst) {
    var el = inst.el;
    el.classList.remove('is-poked');
    // 点击只做表情切换与轻反馈；绝不刷新/截断正在显示的3秒条件台词
    void el.getBoundingClientRect();
    el.classList.add('is-poked');
    clearTimeout(inst.pokeTimer);
    inst.pokeTimer = setTimeout(function () { el.classList.remove('is-poked'); }, 780);
  }
  function vibrate(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  function sound(name) { try { if (window.CUIHUI_SFX) window.CUIHUI_SFX.play(name); } catch (e) {} }
  // v33：校园地图点击位置标，书生的聊天气泡介绍该点位，并发出“嗯~”“哈哈！”语气音。
  function infoBubble(text, who) {
    var key = who === 'blossom' ? 'blossom' : 'scholar', inst = instances[key]; if (!inst) return false;
    clearTimeout(inst.talkTimer); inst.el.classList.remove('is-talking', 'is-explaining'); void inst.el.offsetWidth;
    inst.bubble.textContent = text; inst.el.classList.add('is-talking', 'is-explaining'); inst.lineKind = 'info';
    inst.talkTimer = setTimeout(function () { inst.el.classList.remove('is-talking', 'is-explaining'); inst.lineKind = ''; }, 6800);
    inst.lastSpeech = text;
    return true;
  }
  // v36：恢复普通随机台词（开心/俏皮两句）；“哇，被你发现啦！”仍只属于连击掉宝的条件台词。
  function randomLine(inst) {
    if (!inst || Date.now() < inst.lineUntil || inst.el.classList.contains('is-talking')) return false;
    var pool = [INFO.happy.line, INFO.wink.line], line = pool[Math.floor(Math.random() * pool.length)];
    inst.lineUntil = Date.now() + TALK_MS; inst.lineKind = 'normal'; inst.el.classList.add('is-talking');
    inst.bubble.textContent = line; inst.lastSpeech = line;
    clearTimeout(inst.talkTimer);
    inst.talkTimer = setTimeout(function () { inst.el.classList.remove('is-talking'); inst.lineUntil = 0; inst.lineKind = ''; }, TALK_MS);
    return true;
  }
  function poke(key) {
    var inst = instances[key]; if (!inst) return;
    inst.index = (inst.index + 1) % ORDER.length;
    applyExpression(inst); feedback(inst);
    randomLine(inst);
    sound('pick'); vibrate(14);
    if (!inst.el.classList.contains('is-waving')) wave(key, true);
  }
  function endWave(inst) {
    clearTimeout(inst.waveEnd);
    inst.el.classList.remove('is-waving');
    inst.el.dataset.waving = 'false';
  }
  function wave(key, keepExpression) {
    var inst = instances[key]; if (!inst || !inst.el || inst.el.offsetParent === null) return false;
    // v32：每次自主挥手（定时或切换招呼）自动切到下一种表情。点击本身已换表情，传入keepExpression避免连跳两次。
    if (!keepExpression) {
      inst.index = (inst.index + 1) % ORDER.length; applyExpression(inst);
      // v35：自动挥手只换表情与动作，不重写气泡/条件台词
    }
    // 重新加class使每次招手从抬手姿势开始
    inst.el.classList.remove('is-waving'); void inst.el.getBoundingClientRect();
    inst.el.classList.add('is-waving'); inst.el.dataset.waving = 'true';
    clearTimeout(inst.waveEnd);
    inst.waveEnd = setTimeout(function () { endWave(inst); }, WAVE_MS);
    return true;
  }
  function scheduleNext(inst, delay) {
    clearTimeout(inst.nextWave);
    inst.nextWave = setTimeout(function () {
      if (!document.hidden && inst.el.offsetParent !== null) wave(inst.key);
      scheduleNext(inst, 4800 + Math.random() * 4400);
    }, delay);
  }
  function init() {
    Object.keys(CONFIG).forEach(function (key) {
      var el = document.querySelector('[data-ip="' + key + '"]'); if (!el) return;
      el.innerHTML = markup(key);
      var inst = { key: key, el: el, index: Math.floor(Math.random() * ORDER.length), bubble: el.querySelector('.ip-bubble'), pokeTimer: null, talkTimer: null, waveEnd: null, nextWave: null, lineUntil: 0, lineKind: '' };
      instances[key] = inst; applyExpression(inst); el.dataset.waving = 'false';
      el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); poke(key); });
      scheduleNext(inst, 1500 + Math.random() * 1900);
    });
    // 切到校园/周边后，新露面的角色很快打个招呼；日常仍按各自不定时计划招手
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-mode]') : null;
      if (!b) return;
      var key = b.dataset.mode === 'around' ? 'blossom' : 'scholar';
      setTimeout(function () { wave(key); }, 640);
    });
    window.addEventListener('pagehide', function () {
      Object.keys(instances).forEach(function (k) { var i = instances[k]; clearTimeout(i.pokeTimer); clearTimeout(i.talkTimer); clearTimeout(i.waveEnd); clearTimeout(i.nextWave); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.CUIHUI_IPS = {
    version: '45.0', expressions: ORDER.slice(),
    instances: instances,
    wave: wave,
    poke: poke,
    specialLine: function (key, text) {
      var inst = instances[key]; if (!inst) return false;
      var now = Date.now();
      // 特殊台词显示期间满3秒锁定：再次点击/连击不刷新文本、不重置计时。
      // v36：普通随机台词/地点介绍可被“掉出物品”的条件台词接管（连击时同一次点击刚弹出的普通台词也必须让位）。
      if (now < inst.lineUntil && inst.lineKind === 'special') return false;
      clearTimeout(inst.talkTimer); inst.lineUntil = now + TALK_MS; inst.lineKind = 'special';
      inst.el.classList.remove('is-explaining'); inst.el.classList.add('is-talking');
      inst.bubble.textContent = text || SPECIAL_LINE;
      inst.talkTimer = setTimeout(function () { inst.el.classList.remove('is-talking'); inst.lineUntil = 0; inst.lineKind = ''; }, TALK_MS);
      return true;
    },
    infoBubble: infoBubble,
    stopWave: function (key) { var i = instances[key]; if (i) endWave(i); }
  };
})();
