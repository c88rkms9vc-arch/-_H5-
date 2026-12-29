/* =====================================================================
 翠微有信 v33 · 轻量交互音效（Web Audio 合成；交互总增益3.75＝原2.50×1.5，新增嗯~/哈哈/投币）
   window.CUIHUI_SFX.play(name) / 所有按钮的通用点击反馈 / 可静音记忆
   ===================================================================== */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null;
  var muted = false;
  try { muted = sessionStorage.getItem('cyyx-sfx-muted') === '1'; } catch (e) {}
  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC(); master = ctx.createGain();
  // v33：交互音效总增益3.75＝v28–v32的2.50 × 1.5；门限-10dB/ratio3.2保留力度并控制叠加削波
  master.gain.value = 3.75;
        var glue = ctx.createDynamicsCompressor ? ctx.createDynamicsCompressor() : null;
        if (glue) { glue.threshold.value = -10; glue.knee.value = 18; glue.ratio.value = 3.2; glue.attack.value = .003; glue.release.value = .18; master.connect(glue); glue.connect(ctx.destination); }
        else master.connect(ctx.destination);
      } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function tone(t, freq, dur, type, vol, endFreq) {
    var c = ctx; if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (endFreq) { try { o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur); } catch (e) {} }
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .04);
  }
  function noise(t, dur, vol, ftype, f0, f1) {
    var c = ctx; if (!c) return;
    var len = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, len, c.sampleRate), data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource(); src.buffer = buf;
    var flt = c.createBiquadFilter(); flt.type = ftype || 'bandpass'; flt.frequency.setValueAtTime(f0 || 800, t);
    if (f1) { try { flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur); } catch (e) {} }
    flt.Q.value = .75;
    var g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + Math.min(.02, dur * .22)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(master); src.start(t); src.stop(t + dur + .03);
  }
  var voices = {
    click: function (t) { tone(t, 540, .055, 'sine', .036); tone(t + .02, 810, .045, 'triangle', .018); },
    tab: function (t) { tone(t, 430, .06, 'sine', .034); tone(t + .038, 650, .075, 'sine', .028); },
    tick: function (t) { tone(t, 720, .045, 'triangle', .034, 620); },
    pick: function (t) { tone(t, 440, .065, 'triangle', .042, 610); noise(t, .045, .018, 'highpass', 1700, 900); },
    paper: function (t) { noise(t, .09, .035, 'highpass', 1250, 520); tone(t + .01, 330, .06, 'triangle', .025, 420); },
    pop: function (t) { tone(t, 520, .085, 'sine', .055, 840); noise(t, .05, .015, 'highpass', 2000, 1000); },
    light: function (t) { [392, 523, 659, 784].forEach(function (f, i) { tone(t + i * .075, f, .24, 'sine', .046); }); noise(t, .26, .014, 'highpass', 2500, 1300); },
    wrong: function (t) { tone(t, 195, .16, 'triangle', .055, 145); tone(t + .11, 155, .18, 'sine', .045, 120); },
    env: function (t) { noise(t, .3, .021, 'bandpass', 720, 1800); tone(t, 440, .19, 'sine', .028, 660); tone(t + .07, 660, .21, 'sine', .026, 880); },
    rotate: function (t) { tone(t, 670, .052, 'triangle', .026, 760); },
    resize: function (t) { tone(t, 560, .052, 'triangle', .027, 650); },
    delete: function (t) { tone(t, 360, .15, 'triangle', .042, 170); noise(t, .14, .022, 'bandpass', 820, 330); },
    window: function (t) { noise(t, .24, .027, 'bandpass', 450, 1800); tone(t, 392, .16, 'sine', .034, 523); },
    stamp: function (t) { noise(t, .085, .06, 'lowpass', 220, 90); tone(t, 125, .23, 'sine', .11, 62); tone(t + .025, 1320, .19, 'triangle', .028, 980); tone(t + .11, 880, .2, 'sine', .024); },
    reward: function (t) { [523, 659, 784].forEach(function (f, i) { tone(t + i * .085, f, .28, 'sine', .052); }); tone(t + .27, 1047, .34, 'triangle', .038); noise(t + .08, .33, .017, 'highpass', 3000, 1800); },
    complete: function (t) { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(t + i * .085, f, .36, 'sine', .046); }); noise(t + .1, .4, .021, 'highpass', 2800, 1500); },
    envelope: function (t) { noise(t, .42, .036, 'bandpass', 500, 1800); tone(t + .12, 440, .2, 'sine', .044, 660); tone(t + .29, 660, .24, 'triangle', .034, 880); tone(t + .49, 880, .33, 'sine', .038); },
    page: function (t) { noise(t, .36, .026, 'bandpass', 380, 1800); tone(t + .1, 392, .18, 'sine', .025, 523); tone(t + .2, 523, .2, 'sine', .023, 660); },
    poi: function (t) { tone(t, 620, .065, 'sine', .034); tone(t + .04, 830, .06, 'triangle', .021); },
    camera: function (t) { noise(t, .085, .036, 'highpass', 2000, 900); tone(t + .09, 660, .085, 'sine', .032, 990); tone(t + .2, 990, .2, 'triangle', .028); },
    bag: function (t) { noise(t, .12, .024, 'highpass', 1700, 800); tone(t, 640, .07, 'triangle', .03, 880); },
    map: function (t) { noise(t, .32, .022, 'bandpass', 400, 1600); tone(t + .08, 392, .17, 'sine', .027, 523); },
    gachaOpen: function (t) { noise(t, .22, .03, 'bandpass', 700, 2100); tone(t + .04, 523, .14, 'sine', .035, 784); tone(t + .12, 784, .2, 'triangle', .025, 1047); },
    gachaToss: function (t) { noise(t, .46, .036, 'bandpass', 480, 1900); tone(t, 330, .25, 'triangle', .03, 560); tone(t + .34, 660, .15, 'sine', .03, 880); },
    gachaStart: function (t) { noise(t, .09, .034, 'bandpass', 1100, 2500); tone(t, 660, .055, 'triangle', .026, 820); },
    packshake: function (t) { noise(t, .065, .052, 'bandpass', 1650, 900); noise(t + .052, .07, .045, 'bandpass', 1250, 2100); noise(t + .105, .052, .037, 'highpass', 2400, 1200); tone(t + .028, 520, .075, 'triangle', .026, 390); tone(t + .09, 690, .068, 'sine', .022, 560); },
    gachaZip: function (t) { noise(t, .042, .026, 'bandpass', 1550, 2700); tone(t, 740, .034, 'triangle', .015, 890); },
    rarityBlue: function (t) { [988, 1319].forEach(function (f, i) { tone(t + i * .062, f, .2, 'sine', .038, f * 1.025); }); tone(t + .035, 660, .09, 'triangle', .018, 880); noise(t, .16, .012, 'highpass', 2800, 2000); },
    rarityPurple: function (t) { [392, 494, 587, 784].forEach(function (f, i) { tone(t + i * .085, f, .38, i % 2 ? 'sine' : 'triangle', .043, f * 1.012); }); tone(t + .08, 196, .4, 'sine', .03, 247); noise(t + .06, .33, .012, 'bandpass', 1600, 2300); },
    rarityGold: function (t) { tone(t, 196, .62, 'triangle', .05, 262); [659, 988, 1319, 1976].forEach(function (f, i) { tone(t + i * .072, f, .46, i % 2 ? 'triangle' : 'sine', .038, f * 1.015); }); tone(t + .22, 2637, .38, 'sine', .018); noise(t + .01, .5, .019, 'highpass', 3600, 2100); },
    rarityRainbow: function (t) { [523, 659, 784, 1047, 1319, 1568, 2093].forEach(function (f, i) { tone(t + i * .066, f, .54, i % 2 ? 'triangle' : 'sine', .039, f * 1.025); }); [2637, 3136, 3951].forEach(function (f, i) { tone(t + .25 + i * .085, f, .45, 'sine', .02); }); noise(t + .02, .62, .024, 'highpass', 3400, 2600); },
    rainbowReveal: function (t) { [392, 523, 659, 784, 988, 1319, 1568, 2093].forEach(function (f, i) { tone(t + i * .064, f, .58, i % 3 === 0 ? 'triangle' : 'sine', .038, f * 1.018); }); tone(t + .06, 130, .9, 'sine', .046, 196); noise(t + .04, .76, .026, 'highpass', 3000, 5200); },
    gachaBurst: function (t) { noise(t, .55, .036, 'bandpass', 550, 3400); [523, 784, 1047, 1568].forEach(function (f, i) { tone(t + i * .055, f, .46, 'sine', .035); }); },
    gachaCollect: function (t) { for (var i = 0; i < 4; i++) { noise(t + i * .085, .065, .037, 'bandpass', 1850 + i * 110, 1000); tone(t + i * .085 + .02, 600 + i * 70, .095, 'sine', .028, 900); } tone(t + .37, 784, .23, 'triangle', .032); }
  };
  // v33：翠微君语气（软糯“嗯~”、轻快“哈哈！”）与翠微币抛物落袋
  voices.ipMm = function (t) { tone(t, 246, .26, 'sine', .07, 295); tone(t + .16, 285, .34, 'triangle', .05, 330); tone(t + .3, 220, .23, 'sine', .035, 205); };
  voices.ipHaha = function (t) { [0, .15, .33].forEach(function (d, i) { tone(t + d, 350 + i * 13, .095, 'triangle', .075, 230); tone(t + d + .035, 620, .1, 'sine', .042, 440); }); };
  voices.coinToss = function (t) { [1319, 1568, 1760, 2093].forEach(function (f, i) { tone(t + i * .055, f, .18, 'sine', .04, f * 1.03); }); noise(t, .16, .013, 'highpass', 2600, 4800); };
  voices.coinDrop = function (t) { tone(t, 780, .085, 'square', .022, 390); tone(t + .055, 1040, .11, 'triangle', .035, 620); noise(t + .03, .105, .02, 'bandpass', 1900, 800); };
  function play(name) {
    if (muted) return false; var c = ensure(); if (!c) return false;
    var fn = voices[name] || voices.click; try { fn(c.currentTime + .012); return true; } catch (e) { return false; }
  }
  function genericName(el) {
    if (el.matches('.ticket,.mode-btn,.win-tab,.bag-tab,.diy-tabs button')) return 'tab';
    if (el.matches('.sc-token,.cul-token,.ctrl-btn,[data-poi],.around-node,.poi,.b-poi')) return 'tick';
    return 'click';
  }
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('button,[role="tab"],[role="button"],[data-poi],.around-node,.poi,.b-poi') : null;
    if (!el || el.disabled) return;
    play(el.dataset && el.dataset.sfx ? el.dataset.sfx : genericName(el));
  }, true);
  // 第一次轻触/按键会解锁 WebAudio（iOS / Android 浏览器要求）
  window.addEventListener('pointerdown', function unlock() { ensure(); window.removeEventListener('pointerdown', unlock); }, { passive: true });
  window.addEventListener('keydown', function unlockKey() { ensure(); window.removeEventListener('keydown', unlockKey); });
  window.CUIHUI_SFX = { play: play, isMuted: function () { return muted; }, setMuted: function (m) { muted = !!m; try { sessionStorage.setItem('cyyx-sfx-muted', muted ? '1' : '0'); } catch (e) {} }, voices: voices, masterGain: function () { ensure(); return master ? master.gain.value : 0; } };
})();
