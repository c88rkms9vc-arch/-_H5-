/* v37 校园地图：连击翠微君10下只掉火漆印3/4/6/8；背景板4改由图书馆左上实拍卡点击5下获得。新物立即弹窗并入背包。 */
(function () {
  'use strict';
  // v38：新的收藏存储键。旧版本仅用于测试/历史存档的v33键不再读取，五件地图珍藏恢复未解锁；
  // 只有玩家在v38完成真实交互后，才会新增到此键并进入文化手账背包。
  var KEY = 'cyyx-map-rewards-v39';
  var ITEMS = {
    seal3: { name: '花信同欢', img: 'assets/img/seal-frames/gold/gold-seal-3.webp', label: '金辉火漆印 · 花信同欢' },
    seal4: { name: '花间甜语', img: 'assets/img/seal-frames/gold/gold-seal-4.webp', label: '金辉火漆印 · 花间甜语' },
    seal6: { name: '清风扇语', img: 'assets/img/seal-frames/gold/gold-seal-6.webp', label: '金辉火漆印 · 清风扇语' },
    seal8: { name: '托腮听春', img: 'assets/img/seal-frames/gold/gold-seal-8.webp', label: '金辉火漆印 · 托腮听春' },
    board4: { name: '荷风同舟', img: 'assets/img/map-rewards/board-4.webp', label: '背景板4 · 荷风同舟' }
  };
  var IDS = ['seal3', 'seal4', 'seal6', 'seal8'];
  function owned() { try { var a = JSON.parse(sessionStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { sessionStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function makeModal() {
    if (document.getElementById('mapRewardModal')) return;
    var m = document.createElement('div'); m.id = 'mapRewardModal'; m.className = 'map-reward-modal'; m.hidden = true; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="map-reward-card"><button class="map-reward-close" type="button" aria-label="关闭">×</button><p class="map-reward-kicker">CUIHUI TREASURE · 翠微君的馈赠</p><h2>好像可以在哪里使用......</h2><div class="map-reward-items"></div><p class="map-reward-note">已收进翠微背包，可以在贴纸明信片的固定火漆印位或背景底图里使用。</p><button class="map-reward-ok" type="button">收下</button></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.map-reward-close')) m.hidden = true; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') m.hidden = true; });
    m.querySelector('.map-reward-ok').addEventListener('click', function () { flyRewardsToStory(m); });
  }
  // v39：“收下”按钮不再直接跳手账；把刚获得的物品从弹窗抛入右上角“打开文化手账”按钮的位置，提示物品去处。
  function flyRewardsToStory(m) {
    if (m.hidden) return;
    var btn = document.getElementById('openStory'); if (!btn) { m.hidden = true; return; }
    var imgs = Array.prototype.slice.call(m.querySelectorAll('.map-reward-item img'));
    var flights = imgs.map(function (img) { return { src: img.src, r: img.getBoundingClientRect() }; }).filter(function (x) { return x.src && x.r.width; });
    var tr = btn.getBoundingClientRect(); m.hidden = true;
    if (!flights.length || !tr.width) return;
    var turned = document.body.classList.contains('is-portrait-board'), baseRot = turned ? 90 : 0;
    flights.forEach(function (f, i) {
      var r = f.r, fly = document.createElement('img'); fly.className = 'map-reward-fly'; fly.src = f.src; fly.alt = '';
      // v43：竖屏横版画板中弹窗随页面转90°，取图时用旋转后的中心/宽高还原其未旋转尺寸，飞行起点图像也与页面方向一致。
      var fw = turned ? r.height : r.width, fh = turned ? r.width : r.height, fl = r.left + r.width * .5 - fw * .5, ft = r.top + r.height * .5 - fh * .5;
      fly.style.cssText = 'position:fixed;left:' + fl + 'px;top:' + ft + 'px;width:' + fw + 'px;height:' + fh + 'px;object-fit:contain;border-radius:50%;z-index:380;pointer-events:none;filter:drop-shadow(0 7px 7px rgba(16,43,54,.28));will-change:transform,opacity';
      document.body.appendChild(fly);
      var dx = tr.left + tr.width * .5 - (r.left + r.width * .5), dy = tr.top + tr.height * .55 - (r.top + r.height * .5);
      var duration = 760 + i * 100, anim;
      try {
        anim = fly.animate([
          { transform: 'translate3d(0,0,0) scale(1) rotate(' + baseRot + 'deg)', opacity: 1 },
          { transform: 'translate3d(' + (dx * .32) + 'px,' + (dy * .28 - 92) + 'px,0) scale(.82) rotate(' + (baseRot + (i ? -42 : 38)) + 'deg)', opacity: 1, offset: .38 },
          { transform: 'translate3d(' + (dx * .72) + 'px,' + (dy * .67 - 55) + 'px,0) scale(.48) rotate(' + (baseRot + (i ? 188 : 246)) + 'deg)', opacity: 1, offset: .72 },
          { transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(.12) rotate(' + (baseRot + (i ? 352 : 396)) + 'deg)', opacity: .32 }
        ], { duration: duration, delay: i * 90, easing: 'cubic-bezier(.2,.66,.2,1)', fill: 'forwards' });
      } catch (e) { setTimeout(function () { fly.remove(); }, i * 90 + duration); return; }
      var done = function () {
        fly.remove(); try { CUIHUI_SFX.play('coinDrop'); } catch (e) {}
        try { btn.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-3px) scale(1.08)' }, { transform: 'translateY(0) scale(.985)' }, { transform: 'translateY(0) scale(1)' }], { duration: 430, easing: 'cubic-bezier(.2,.8,.25,1)' }); } catch (e) {}
      };
      if (anim && anim.finished) anim.finished.then(done).catch(function () { fly.remove(); }); else setTimeout(done, i * 90 + duration + 20);
    });
  }
  function popup(newItems) {
    if (!newItems.length) return; makeModal(); var m = document.getElementById('mapRewardModal');
    m.querySelector('.map-reward-items').innerHTML = newItems.map(function (id) { var d = ITEMS[id]; return '<div class="map-reward-item"><img src="' + d.img + '" alt="' + d.name + '"><b>' + d.label + '</b><small>新获得 · 金色品质珍藏</small></div>'; }).join('');
    m.hidden = false; try { CUIHUI_SFX.play('reward'); } catch (e) {}
  }
  function toss(id, delay, originEl, onLand) {
    var host = document.getElementById('mapView'), root = originEl || document.getElementById('ipScholar'); if (!host || !root) return;
    setTimeout(function () {
      var r = root.getBoundingClientRect(), a = host.getBoundingClientRect();
      var el = document.createElement('div'); el.className = 'map-drop-object map-drop-' + id; el.dataset.drop = id;
      el.innerHTML = '<img src="' + ITEMS[id].img + '" alt="' + ITEMS[id].name + '">'; host.appendChild(el);
      var size = id === 'board4' ? 92 : 74; el.style.width = el.style.height = size + 'px';
      var x = r.left + r.width * (originEl ? .5 : .52) - a.left - size / 2, y = r.top + r.height * (originEl ? .5 : .52) - a.top;
      var vx = 85 + Math.random() * 105, vy = -(360 + Math.random() * 90), rot = Math.random() * 30, spin = 80 + Math.random() * 130;
      var ground = Math.max(20, a.height - 34 - size), rest = 0, last = performance.now(), landedNotified = false;
      function frame(now) {
        var dt = Math.min(.032, (now - last) / 1000); last = now;
        vy += 1280 * dt; x += vx * dt; y += vy * dt; rot += spin * dt;
        if (y >= ground) {
          if (!landedNotified) { landedNotified = true; if (onLand) { try { onLand(); } catch (e) {} } }
          y = ground; if (Math.abs(vy) > 70) { vy = -vy * (id === 'board4' ? .32 : .44); vx *= .64; spin *= .58; rest = 0; try { CUIHUI_SFX.play('coinDrop'); } catch (e) {} }
          else { vy = 0; vx *= .84; spin = 0; rest += dt; }
        }
        el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(1) + 'deg)';
        if (rest > .42) { el.classList.add('is-picked'); setTimeout(function () { el.remove(); }, 500); return; }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }, delay);
  }
  // 统一交付入口：只把真正首次拥有的物品加入收藏，并同步给已打开的手账iframe。
  function deliver(ids) {
    var have = owned(), fresh = [];
    (ids || []).forEach(function (id) { if (!ITEMS[id]) return; if (have.indexOf(id) < 0) { have.push(id); fresh.push(id); } });
    save(have); window.CUIHUI_MAP_REWARDS = have.slice();
    try { var sf = document.getElementById('storyFrame'); if (sf && sf.contentWindow) sf.contentWindow.postMessage({ type: 'cyyx-map-rewards', ids: have.slice() }, '*'); } catch (e) {}
    return fresh;
  }
  // 翠微君十连击奖励：v37起只掉四枚火漆印，背景板4不在此掉落池。
  function drop() {
    var n = Math.random() < .5 ? 1 : 2, pool = IDS.slice(), picked = [];
    for (var i = 0; i < n; i++) picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    var fresh = deliver(picked);
    // v35：十连击确实掉出物品后，书生才说一次条件台词；3秒显示期间继续点不会刷新。
    try { if (window.CUIHUI_IPS && CUIHUI_IPS.specialLine) CUIHUI_IPS.specialLine('scholar'); } catch (e) {}
    var announced = false, announce = function () { if (announced || !fresh.length) return; announced = true; popup(fresh); };
    // v38：让物理抛落先真实演示，第一件落地时再弹新物提醒；1800ms兜底确保即使动画被暂停也会提醒。
    if (fresh.length) setTimeout(announce, 1800);
    picked.forEach(function (id, i) { toss(id, i * 160, null, function () { if (i === 0) setTimeout(announce, 90); }); });
    try { CUIHUI_SFX.play('coinToss'); } catch (e) {}
    return { picked: picked, fresh: fresh };
  }
  // v38：点击翠微图书馆位置标后，连续点击左上角那张翠微图书馆贴纸#photoStickerWrap 5下，抛落背景板4。
  var libClicks = 0;
  function onLibraryPhotoClick(e) {
    var deck = document.getElementById('photoDeck'), nm = document.getElementById('photoName'), real = document.getElementById('photoReal');
    var inSticker = e.target && e.target.closest && e.target.closest('#photoStickerWrap');
    var isLibrary = nm && nm.textContent === '翠微图书馆' && real && (real.getAttribute('src') || '').indexOf('cuiwei-library') >= 0;
    if (!inSticker || !isLibrary || owned().indexOf('board4') >= 0) { libClicks = 0; if (deck) deck.dataset.libRewardCount = '0'; return; }
    libClicks++; deck.dataset.libRewardCount = String(libClicks);
    if (libClicks >= 5) {
      libClicks = 0; deck.dataset.libRewardCount = '0';
      var fresh = deliver(['board4']);
      // 背景板4获得时也从图书馆贴纸位置真实抛到地上：初速度/重力/旋转/反弹沿用统一物理动画。
      if (fresh.length) {
        var told = false, tell = function () { if (told) return; told = true; popup(fresh); };
        setTimeout(tell, 1800);
        toss('board4', 0, document.getElementById('photoStickerWrap'), function () { setTimeout(tell, 90); });
        try { CUIHUI_SFX.play('coinToss'); } catch (err) {}
      }
    }
  }
  function init() {
    try { sessionStorage.removeItem('cyyx-map-rewards-v33'); } catch (e) {}
    window.CUIHUI_MAP_REWARDS = owned().slice();
    if (document.getElementById('photoDeck')) document.addEventListener('click', onLibraryPhotoClick, true);
    var btn = document.getElementById('ipScholar'); if (!btn) return;
    var count = 0, last = 0, locked = false;
    btn.addEventListener('click', function () {
      if (locked) return; var now = Date.now(); if (now - last > 1700) count = 0; last = now; count++;
      btn.dataset.patCount = String(count);
      if (count >= 10) {
        count = 0; btn.dataset.patCount = '0'; locked = true;
        drop(); setTimeout(function () { locked = false; }, 1100);
      }
    });
  }
  window.CUIHUI_MAP_DROP = { drop: drop, items: ITEMS, owned: owned, pool: IDS.slice(), libraryHits: function () { return libClicks; }, reveal: function (id) { var f = deliver([id]); if (f.length) popup(f); return f; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
