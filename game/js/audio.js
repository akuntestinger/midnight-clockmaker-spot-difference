/* audio.js — tiny WebAudio chimes (find / miss / hint / complete).
   Created lazily on the first user gesture; silent when unavailable. */
(function (global) {
  'use strict';
  var MCA = global.MCA = global.MCA || {};
  var ctx = null;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    /* Avoid autoplay console warnings: only start after a real gesture. */
    if (global.navigator && global.navigator.userActivation &&
        !global.navigator.userActivation.hasBeenActive) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, at, dur, type, gain) {
    var ac = ensure(); if (!ac) return;
    var osc = ac.createOscillator(), g = ac.createGain();
    var t = ac.currentTime + at;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.16, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  MCA.audio = {
    unlock: function () { ensure(); },
    find: function (streak) {
      var base = 660 + Math.min(streak, 8) * 45;
      tone(base, 0, 0.16, 'sine', 0.18);
      tone(base * 1.5, 0.07, 0.22, 'sine', 0.14);
    },
    miss: function () { tone(168, 0, 0.2, 'triangle', 0.16); tone(126, 0.05, 0.24, 'triangle', 0.12); },
    hint: function () { tone(880, 0, 0.14, 'sine', 0.1); tone(1174, 0.09, 0.2, 'sine', 0.1); },
    complete: function () {
      [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.11, 0.34, 'sine', 0.15); });
    },
    fail: function () { [392, 330, 262].forEach(function (f, i) { tone(f, i * 0.14, 0.3, 'triangle', 0.13); }); },
    click: function () { tone(440, 0, 0.06, 'sine', 0.05); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
