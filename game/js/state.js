/* state.js — the 6 modes, scoring rules and saved atlas progress.
   Progress (stars, best scores, unlock frontier) lives in localStorage;
   everything degrades gracefully when storage is unavailable. */
(function (global) {
  'use strict';
  var MCA = global.MCA = global.MCA || {};

  /* time: seconds per scene (0 = no timer). miss: seconds deducted.
     hints: per scene. mul: score multiplier. */
  var MODES = [
    { id: 'classic',  name: 'Classic',     time: 300, miss: 5,  hints: 3, mul: 1,
      desc: '5:00 on the clock, −5s per miss, 3 hints. The atlas as intended.' },
    { id: 'pressure', name: 'Pressure',    time: 150, miss: 15, hints: 1, mul: 2,
      desc: '2:30, −15s per miss, 1 hint — but every point counts double.' },
    { id: 'zen',      name: 'Zen',         time: 0,   miss: 0,  hints: 5, mul: 1,
      desc: 'No timer, no penalties. Just you and twelve quiet changes.' },
    { id: 'mirror',   name: 'Mirror',      time: 300, miss: 5,  hints: 3, mul: 1, mirror: true,
      desc: 'The twin panel is flipped left-to-right. Trust nothing.' },
    { id: 'daily',    name: 'Daily Seed',  time: 300, miss: 5,  hints: 3, mul: 1, daily: true,
      desc: 'One seeded scene per day — the same for every clockmaker.' },
    { id: 'endless',  name: 'Endless',     time: 240, miss: 5,  hints: 3, mul: 1, endless: true,
      desc: 'Scene after scene, score keeps climbing. How deep can you go?' }
  ];
  function modeById(id) {
    for (var i = 0; i < MODES.length; i++) if (MODES[i].id === id) return MODES[i];
    return MODES[0];
  }

  var SAVE_KEY = 'midnight-clockmaker-atlas-v1';
  function blankProgress() {
    return { stars: {}, best: {}, unlocked: 1, endlessBest: 0, daily: {} };
  }
  function loadProgress() {
    try {
      var raw = global.localStorage && global.localStorage.getItem(SAVE_KEY);
      if (!raw) return blankProgress();
      var p = JSON.parse(raw);
      var out = blankProgress();
      ['stars', 'best', 'daily'].forEach(function (k) { if (p[k]) out[k] = p[k]; });
      if (typeof p.unlocked === 'number') out.unlocked = Math.max(1, Math.min(36, p.unlocked));
      if (typeof p.endlessBest === 'number') out.endlessBest = p.endlessBest;
      return out;
    } catch (e) { return blankProgress(); }
  }
  function saveProgress(p) {
    try { if (global.localStorage) global.localStorage.setItem(SAVE_KEY, JSON.stringify(p)); }
    catch (e) { /* private mode etc. — play on without saving */ }
  }

  /* 1-3 stars from misses + pace. Zen judges misses only. */
  function starsFor(mode, elapsed, misses) {
    if (mode.time === 0) return misses <= 1 ? 3 : misses <= 4 ? 2 : 1;
    var frac = elapsed / mode.time;
    if (misses <= 2 && frac <= 0.55) return 3;
    if (misses <= 5 && frac <= 0.85) return 2;
    return 1;
  }

  function totalStars(progress) {
    var n = 0;
    for (var k in progress.stars) n += progress.stars[k];
    return n;
  }
  function completedScenes(progress) {
    var n = 0;
    for (var k in progress.stars) if (progress.stars[k] > 0) n++;
    return n;
  }

  /* Today's Daily Seed scene: same location/hour/layout for everyone. */
  function dailyScene(date) {
    var d = date || new Date();
    var key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    var h = MCA.hashString('daily:' + key);
    return { key: key, index: h % MCA.sceneCount(), seed: h };
  }

  MCA.MODES = MODES;
  MCA.modeById = modeById;
  MCA.loadProgress = loadProgress;
  MCA.saveProgress = saveProgress;
  MCA.blankProgress = blankProgress;
  MCA.starsFor = starsFor;
  MCA.totalStars = totalStars;
  MCA.completedScenes = completedScenes;
  MCA.dailyScene = dailyScene;
})(typeof window !== 'undefined' ? window : globalThis);
