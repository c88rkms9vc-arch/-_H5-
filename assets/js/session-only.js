/* v39 · 仅清理旧版网站持久localStorage痕迹。v39所有进度/偏好均用sessionStorage：
   同一标签页自动刷新保留进度；关闭标签或重开新标签时浏览器清空sessionStorage，从干净初始状态开始。 */
(function () {
  'use strict';
  try {
    var old = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('cyyx-') === 0) old.push(k); }
    old.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
  } catch (e) {}
})();
