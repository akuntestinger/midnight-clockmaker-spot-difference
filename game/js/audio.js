'use strict';
/* Synthesized WebAudio sounds — no audio files. Starts on first interaction. */
var MC = window.MC || (window.MC = {});
MC.audio = (function () {
  var ctx = null, master = null;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return true;
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    if (!ctx) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  return {
    unlock: function () { ensure(); },
    tick: function () { tone(1560, 0.045, 'square', 0.028); },
    urgentTick: function () { tone(1960, 0.06, 'square', 0.06); },
    found: function (streak) {
      if (!ensure()) return;
      var base = 660 * Math.pow(1.059, Math.min(streak, 10));
      tone(base, 0.34, 'sine', 0.24);
      tone(base * 1.5, 0.4, 'sine', 0.18, 0.07);
      tone(base * 2, 0.5, 'triangle', 0.12, 0.14);
    },
    miss: function () {
      if (!ensure()) return;
      tone(196, 0.28, 'sawtooth', 0.1, 0, 130);
      tone(98, 0.32, 'triangle', 0.14, 0.02, 73);
    },
    hint: function () {
      if (!ensure()) return;
      tone(880, 0.22, 'sine', 0.14);
      tone(1174, 0.3, 'sine', 0.12, 0.1);
    },
    fanfare: function () {
      if (!ensure()) return;
      var notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach(function (f, i) {
        tone(f, 0.55, 'triangle', 0.22, i * 0.13);
        tone(f / 2, 0.55, 'sine', 0.1, i * 0.13);
      });
      tone(1318.5, 0.9, 'triangle', 0.2, notes.length * 0.13);
    },
    fail: function () {
      if (!ensure()) return;
      [392, 329.63, 261.63].forEach(function (f, i) {
        tone(f, 0.5, 'triangle', 0.18, i * 0.22);
      });
    }
  };
})();
