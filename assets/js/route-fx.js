/* =====================================================================
   翠微有信 v22 · 按“去往哪个界面”区分的三种过场
   → 校园地图 map：地图罗盘圆窗；→ 文化手账 book：纸页翻卷；
   → 首页 home：归信·信封四翼合拢/展开。
   每次约1.3–1.5秒，加速—减速的非线性曲线；手账四章/周边等旧擦除不动。
   ===================================================================== */
(function () {
  'use strict';
  var KEY = 'cyyx-route-v22';
  var DUR = { map: { out: 640, in: 700 }, book: { out: 680, in: 720 }, home: { out: 720, in: 780 } };
  var isTop = false; try { isTop = window.top === window; } catch (e) {}
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function sfx(name) { try { if (window.CUIHUI_SFX) window.CUIHUI_SFX.play(name); } catch (e) {} }
  if (!isTop) {
    // iframe 内手账的过场由父页面地图的 #routeFx 负责
    window.CUIHUI_ROUTE = { incoming: null, out: function () { return Promise.resolve(); }, reveal: function () { return Promise.resolve(); }, navigate: function () { return Promise.resolve(); } };
    return;
  }
  var incoming = null;
  try {
    var raw = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY);
    if (raw && raw.type && DUR[raw.type] && Date.now() - raw.ts < 12000) incoming = raw.type;
  } catch (e) {}
  var root = null;
  function ensure() {
    if (root) return root;
    root = document.createElement('div'); root.id = 'routeFx'; root.className = 'route-fx'; root.setAttribute('aria-hidden', 'true');
    root.innerHTML = [
      '<div class="rt-scene rt-scene-map">',
        '<svg class="rt-map-route" viewBox="0 0 1440 810" preserveAspectRatio="none" aria-hidden="true">',
          '<path d="M-40 650 C180 500 280 595 430 430 S700 280 820 418 S1060 640 1230 390 S1400 245 1510 205" fill="none" stroke="#102B36" stroke-width="5" stroke-dasharray="3 19" stroke-linecap="round" opacity=".34"/>',
          '<path d="M-20 130 C190 248 416 116 616 242 S960 294 1140 156 S1370 176 1490 102" fill="none" stroke="#FFFDF4" stroke-width="18" stroke-linecap="round" opacity=".6"/>',
          '<circle cx="432" cy="430" r="13" fill="#E8A33D" stroke="#102B36" stroke-width="3"/><circle cx="820" cy="418" r="10" fill="#4D957C" stroke="#102B36" stroke-width="3"/><circle cx="1230" cy="390" r="12" fill="#C5533F" stroke="#102B36" stroke-width="3"/>',
        '</svg>',
        '<div class="rt-map-pin"><svg viewBox="0 0 96 122" aria-hidden="true"><path d="M48 4 C23 4 6 23 6 47 C6 77 48 116 48 116 C48 116 90 77 90 47 C90 23 73 4 48 4Z" fill="#C5533F" stroke="#102B36" stroke-width="5"/><circle cx="48" cy="46" r="22" fill="#FFF7DE" stroke="#102B36" stroke-width="4"/><path d="M35 47 L45 56 L62 36" fill="none" stroke="#2064A9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>校园地图 · 循图出发</span></div>',
        '<div class="rt-map-caption"><small>CAMPUS MAP · 校园导览</small><b>循着标记，去看城院的风景</b></div>',
      '</div>',
      '<div class="rt-scene rt-scene-book">',
        '<div class="rt-book-stage"><div class="rt-book-rings" aria-hidden="true"></div><div class="rt-book-title"><small>LETTERS FROM CUIHUI LAKE</small><b>文化手账</b><em>四时入窗 · 拼贴成信</em></div></div>',
        '<div class="rt-page-sweep" aria-hidden="true"><div class="rt-page-lines"></div><div class="rt-page-corner"></div></div>',
      '</div>',
      '<div class="rt-scene rt-scene-home">',
        '<i class="rt-home-flap rt-flap-left"></i><i class="rt-home-flap rt-flap-right"></i><i class="rt-home-flap rt-flap-bottom"></i><i class="rt-home-flap rt-flap-top"></i>',
        '<div class="rt-home-seal"><b>翠</b><small>CUIHUI YOUXIN</small></div>',
      '</div>'
    ].join('');
    (document.querySelector('#artboard') || document.body).appendChild(root);
    return root;
  }
  function out(type) {
    if (reduce || !DUR[type]) return Promise.resolve();
    var r = ensure(); r.className = 'route-fx route-' + type + ' is-out'; r.setAttribute('aria-hidden', 'false');
    void r.offsetWidth; sfx('page');
    return new Promise(function (resolve) { setTimeout(resolve, DUR[type].out + 25); });
  }
  function reveal(type) {
    if (reduce || !DUR[type]) { if (root) root.className = 'route-fx'; return Promise.resolve(); }
    var r = ensure(); r.className = 'route-fx route-' + type + ' is-in'; r.setAttribute('aria-hidden', 'false');
    return new Promise(function (resolve) { setTimeout(function () { r.className = 'route-fx'; r.setAttribute('aria-hidden', 'true'); resolve(); }, DUR[type].in + 25); });
  }
  function navigate(type, url) {
    return out(type).then(function () {
      try { sessionStorage.setItem(KEY, JSON.stringify({ type: type, ts: Date.now() })); } catch (e) {}
      location.href = url;
    });
  }
  window.CUIHUI_ROUTE = { incoming: incoming, out: out, reveal: reveal, navigate: navigate, duration: DUR };
  if (incoming && !reduce) reveal(incoming);
})();
