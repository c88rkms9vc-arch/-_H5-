/* =====================================================================
   翠微有信 v23 · 唯一背景音乐实例 + 左上角开关
   音乐：用户提供的 LEASE.mp3 → assets/audio/abao-lease.mp3
   只有顶层窗口创建 Audio；iframe 内的手账只用 postMessage 控制父页面，
   绝不创建第二个 Audio（兼容 https、localhost 与 file://）。
   ===================================================================== */
(function () {
  'use strict';
  // v23使用新的偏好/进度键：旧v22中可能因“首页点音符反而关掉”的错误留下关闭状态，升级后默认重新启用
  var KEY = 'cyyx-bgm-v23-on', TIMEKEY = 'cyyx-bgm-v23-time';
  var btn = document.getElementById('bgmToggle');
  function paint(el, on, waiting, active) {
    if (!el) return;
    var live = active !== false, effective = !!on && live;
    el.classList.toggle('is-playing', effective);
    el.classList.toggle('is-waiting', !!(effective && waiting));
    el.classList.toggle('is-dormant', !live);
    el.disabled = !live;
    if (!live) {
      el.setAttribute('aria-pressed', 'false');
      el.title = '进入文化手账或校园地图后自动播放背景音乐';
      el.setAttribute('aria-label', '背景音乐将在进入文化手账或校园地图后播放');
      return;
    }
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
    el.title = on ? (waiting ? '轻触页面或点击按钮播放背景音乐' : '点击暂停背景音乐') : '点击播放背景音乐';
    el.setAttribute('aria-label', on ? (waiting ? '背景音乐已开启，轻触页面播放' : '关闭背景音乐') : '打开背景音乐');
  }
  // ---------- iframe（文化手账）：没有Audio、没有直接父对象访问，只转发消息 ----------
  if (window.parent !== window) {
    if (btn) btn.addEventListener('click', function (e) {
      e.stopPropagation();
      try { window.parent.postMessage({ type: 'cyyx-bgm-command', cmd: 'toggle' }, '*'); } catch (err) {}
    });
    window.addEventListener('message', function (e) {
      if (e.source !== window.parent) return;
      var d = e.data || {};
      if (d.type !== 'cyyx-bgm-state') return;
      paint(btn, !!d.on, !!d.waiting, d.active !== false);
    });
    try { window.parent.postMessage({ type: 'cyyx-bgm-query' }, '*'); } catch (err) {}
    return;
  }
  // ---------- 顶层窗口：唯一 Audio ----------
  // v49：先不创建带URL的媒体资源；只有用户明确打开/播放时才赋src，保证封面完全不请求4MB音频。
  var audio = new Audio();
  audio.loop = true; audio.preload = 'none'; audio.volume = 0;
  try { audio.playsInline = true; audio.setAttribute('playsinline', ''); } catch (e) {}
  // v23：首页（cover）不播放音乐，选择进入手账/地图后由 begin() 从 0 开始；
  // 直接进入手账内页或地图则视为已进入，按会话进度续播。
  var onHome = /\/story\.html$/i.test(location.pathname) && (!location.hash || location.hash === '#cover');
  var ACTIVE = !onHome;
  // v37：BGM调至原始基准音量0.20 × 1.2 = 0.24（v33曾为0.13）
  var ON = true, TARGET = .24, listeners = [], fadeTimer = null, starting = null, prepared = false;
  try { ON = sessionStorage.getItem(KEY) !== '0'; } catch (e) {}
  function ownFrames() {
    var all = document.querySelectorAll('iframe'), out = [];
    for (var i = 0; i < all.length; i++) { try { if (all[i].contentWindow) out.push(all[i].contentWindow); } catch (e) {} }
    return out;
  }
  function postState() {
    var frames = ownFrames(), waiting = ON && audio.paused;
    for (var i = 0; i < frames.length; i++) { try { frames[i].postMessage({ type: 'cyyx-bgm-state', on: ON, waiting: waiting, active: ACTIVE }, '*'); } catch (e) {} }
  }
  function sync() { paint(btn, ON, audio.paused, ACTIVE); postState(); for (var i = 0; i < listeners.length; i++) { try { listeners[i](); } catch (e) {} } }
  function fadeTo(to, duration) {
    if (fadeTimer) clearInterval(fadeTimer);
    var from = audio.volume, t0 = performance.now();
    fadeTimer = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / duration), val = from + (to - from) * k;
      try { audio.volume = Math.max(0, Math.min(1, val)); } catch (e) {}
      if (k >= 1) { clearInterval(fadeTimer); fadeTimer = null; }
    }, 45);
  }
  function prepare() {
    if (prepared) return;
    prepared = true;
    try { audio.preload = 'auto'; audio.src = 'assets/audio/abao-lease.mp3'; audio.load(); } catch (e) {}
  }
  function start() {
    if (!ON || !ACTIVE || !audio.paused) return;
    if (starting) return;
    try {
      var p = audio.play();
      if (p && p.then) {
        starting = p.then(function () { starting = null; fadeTo(TARGET, 1300); sync(); }).catch(function () { starting = null; sync(); });
      } else { fadeTo(TARGET, 1300); sync(); }
    } catch (e) { sync(); }
  }
  function toggle() {
    if (!ACTIVE) return;
    // 等待浏览器解锁时，点音乐图标就是开始播放，不把它先启动又立刻关掉
    if (ON && audio.paused) { start(); sync(); return; }
    ON = !ON;
    try { sessionStorage.setItem(KEY, ON ? '1' : '0'); } catch (e) {}
    if (ON) start(); else { try { audio.pause(); } catch (e) {} audio.volume = 0; }
    sync();
  }
  audio.addEventListener('loadedmetadata', function () {
    try {
      if (!ACTIVE) { audio.currentTime = 0; try { sessionStorage.removeItem(TIMEKEY); } catch (err) {} }
      else {
        var saved = parseFloat(sessionStorage.getItem(TIMEKEY) || '0');
        if (isFinite(saved) && saved > 0 && (!isFinite(audio.duration) || saved < audio.duration - 2)) audio.currentTime = saved;
      }
    } catch (e) {}
    sync();
  });
  audio.addEventListener('play', function () { fadeTo(TARGET, 1300); sync(); });
  audio.addEventListener('pause', function () { if (fadeTimer) clearInterval(fadeTimer); fadeTimer = null; audio.volume = 0; sync(); });
  function saveTime() { try { sessionStorage.setItem(TIMEKEY, String(audio.currentTime || 0)); } catch (e) {} }
  window.addEventListener('pagehide', saveTime);
  document.addEventListener('visibilitychange', function () { if (document.hidden) saveTime(); });
  setInterval(saveTime, 1500);
  // 自动播放被拦截时：第一次轻触/按键开始。点在音乐图标本身时交给 click 处理，
  // 避免 pointerdown 起播后 click 又当作“暂停”立刻关掉。
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (evt) {
    window.addEventListener(evt, function (e) {
      var onToggle = e.target && (e.target === btn || (btn && btn.contains && btn.contains(e.target)));
      if (onToggle) return;
      if (ACTIVE && ON && audio.paused) start();
    }, { capture: true, passive: true });
  });
  if (btn) btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
  // 同源/跨源/iframe 均走标准消息：子页面查询状态、点按钮请求父页面切换
  window.addEventListener('message', function (e) {
    var d = e.data || {}, frames = ownFrames(), fromMine = false;
    for (var i = 0; i < frames.length; i++) if (e.source === frames[i]) { fromMine = true; break; }
    if (!fromMine) return;
    if (d.type === 'cyyx-bgm-query') postState();
    else if (d.type === 'cyyx-bgm-command' && d.cmd === 'toggle') toggle();
  });
  // 首页完成「地图 / 手账」选择时调用：从曲目 0 秒起播（默认开启，手动关闭则尊重用户选择）
  function begin() {
    ACTIVE = true;
    prepare();
    if (btn) btn.disabled = false;
    if (!ON) { sync(); return; }
    try { if (fadeTimer) clearInterval(fadeTimer); fadeTimer = null; if (!audio.paused) audio.pause(); audio.currentTime = 0; audio.volume = 0; } catch (e) {}
    sync(); start();
  }
  window.CUIHUI_BGM = {
    toggle: toggle, isOn: function () { return ON; }, waiting: function () { return ON && audio.paused; },
    begin: begin, active: function () { return ACTIVE; }, targetVolume: function () { return TARGET; },
    prepare: prepare, subscribe: function (fn) { if (typeof fn === 'function') listeners.push(fn); }, audio: audio
  };
  sync();
  if (ON && ACTIVE) { prepare(); start(); }
})();
