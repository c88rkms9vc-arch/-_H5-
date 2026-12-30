/* v46 · 首页右下角网站内容声明：打开/关闭、返回焦点、Esc、焦点限制在声明对话框内 */
(function () {
  'use strict';
  function initContentNotice() {
    var btn = document.getElementById('contentNoticeBtn');
    var layer = document.getElementById('contentNoticeLayer');
    if (!btn || !layer) return;
    var card = document.getElementById('contentNoticeCard');
    var closeBtn = document.getElementById('contentNoticeClose');
    var okBtn = document.getElementById('contentNoticeOk');
    var lastFocus = null;
    btn.setAttribute('aria-expanded', 'false');
    function isOpen() { return !layer.hidden; }
    function open() {
      if (isOpen()) return;
      lastFocus = document.activeElement;
      layer.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      try { card.focus({ preventScroll: true }); } catch (e) { try { card.focus(); } catch (e2) {} }
    }
    function close() {
      if (!isOpen()) return;
      layer.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      var target = lastFocus && lastFocus.focus ? lastFocus : btn;
      try { target.focus({ preventScroll: true }); } catch (e) { try { target.focus(); } catch (e2) {} }
    }
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
    closeBtn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); close(); });
    okBtn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); close(); });
    layer.addEventListener('click', function (e) { if (e.target === layer) { e.preventDefault(); close(); } });
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopImmediatePropagation(); close(); return;
      }
      if (e.key !== 'Tab') return;
      var focusables = [closeBtn, okBtn];
      var active = document.activeElement;
      if (e.shiftKey) {
        if (active !== closeBtn && active !== okBtn) { e.preventDefault(); focusables[1].focus(); }
        else if (active === closeBtn) { e.preventDefault(); focusables[1].focus(); }
      } else if (active === okBtn || (active !== closeBtn && active !== okBtn)) {
        e.preventDefault(); focusables[0].focus();
      }
    }, true);
    window.addEventListener('hashchange', function () { if (isOpen()) close(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initContentNotice);
  else initContentNotice();
})();
