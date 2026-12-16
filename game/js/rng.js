/* rng.js — deterministic seeded randomness.
   Every scene in the atlas is generated from a fixed seed, so the 36 scenes
   (and their 432 differences) are identical on every load and every machine.
   Daily Seed and Endless simply feed different seeds into the same builder. */
(function (global) {
  'use strict';
  var MCA = global.MCA = global.MCA || {};

  /* mulberry32: tiny, fast, good-enough distribution for layout jitter. */
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function Rng(seed) { this.next = mulberry32(seed); }
  Rng.prototype.float = function (min, max) { return min + this.next() * (max - min); };
  Rng.prototype.int = function (min, max) { return min + Math.floor(this.next() * (max - min + 1)); };
  Rng.prototype.pick = function (arr) { return arr[Math.floor(this.next() * arr.length)]; };
  Rng.prototype.chance = function (p) { return this.next() < p; };
  /* Fisher-Yates on a copy, driven by this stream. */
  Rng.prototype.shuffled = function (arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(this.next() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  };

  /* Stable string hash (FNV-1a) — turns a date like "2026-12-16" into a seed. */
  function hashString(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  MCA.Rng = Rng;
  MCA.hashString = hashString;
})(typeof window !== 'undefined' ? window : globalThis);
