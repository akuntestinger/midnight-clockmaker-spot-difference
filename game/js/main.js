/* main.js — game orchestration for Midnight Clockmaker Atlas.
   36 scenes, 432 differences (12 per scene), 6 modes.
   URL params: ?shot=cover|atlas|mirror|complete stages a deterministic
   screenshot state (timer frozen, progress faked in memory only);
   ?test=1 runs the built-in self-test and writes JSON into the DOM. */
(function () {
  'use strict';
  var MCA = window.MCA;
  var W = MCA.PANEL_W, H = MCA.PANEL_H;
  var params = new URLSearchParams(location.search);
  var SHOT = params.get('shot');
  var TEST = params.get('test') === '1';

  var els = {};
  ['modebar', 'hud-scene-name', 'hud-scene-count', 'hud-found', 'hud-left', 'hud-timer',
   'hud-mode', 'hud-streak', 'hud-hints', 'hud-score', 'hud-best', 'btn-hint', 'btn-loupe',
   'btn-atlas', 'btn-restart', 'panel-left', 'panel-right', 'fx-left', 'fx-right', 'loupe',
   'toast', 'hint-flash', 'stage', 'foot-progress', 'atlas-overlay', 'complete-overlay',
   'fail-overlay', 'btn-atlas-close', 'note-left', 'note-right', 'tag-right',
   'complete-kicker', 'complete-title', 'complete-stars', 'complete-stats',
   'complete-bar-fill', 'complete-atlas-text', 'btn-next', 'btn-replay',
   'btn-complete-atlas', 'fail-title', 'fail-text', 'btn-fail-retry', 'btn-fail-zen',
   'btn-fail-atlas'].forEach(function (id) { els[id] = document.getElementById(id); });

  var G = {
    mode: MCA.modeById('classic'),
    sceneIndex: 15, scene: null, twinProps: [], diffs: [],
    found: {}, foundCount: 0, misses: 0, streak: 0, bestStreak: 0,
    score: 0, hintsLeft: 3, remaining: 300, elapsed: 0,
    running: false, over: false, loupe: false,
    endlessRound: 0, seedOverride: null,
    progress: MCA.loadProgress(),
    pulses: [], missFx: []
  };
  if (SHOT) G.progress = fakeProgress();

  function fakeProgress() {
    var p = MCA.blankProgress();
    var stars = [3, 3, 2, 3, 2, 3, 3, 2, 3, 1, 2, 3, 2, 3, 2];
    stars.forEach(function (s, i) { p.stars[i] = s; p.best[i] = 900 + i * 137; });
    p.unlocked = 16;
    return p;
  }

  /* ---------------- mode bar ---------------- */
  MCA.MODES.forEach(function (mode, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mode-btn';
    b.dataset.mode = mode.id;
    b.title = mode.desc;
    b.innerHTML = '<span class="mode-key">' + (i + 1) + '</span>' + mode.name;
    b.addEventListener('click', function () { switchMode(mode.id); });
    els.modebar.appendChild(b);
  });
  function paintModeBar() {
    Array.prototype.forEach.call(els.modebar.children, function (b) {
      b.classList.toggle('active', b.dataset.mode === G.mode.id);
    });
  }

  /* ---------------- scene lifecycle ---------------- */
  function startScene(sceneIndex, seedOverride, keepScore) {
    G.sceneIndex = sceneIndex;
    G.seedOverride = seedOverride != null ? seedOverride : null;
    G.scene = MCA.buildScene(sceneIndex, G.seedOverride);
    var built = MCA.buildDifferences(G.scene);
    G.twinProps = built.twinProps;
    G.diffs = built.diffs;
    G.found = {}; G.foundCount = 0; G.misses = 0;
    G.streak = 0; G.bestStreak = 0;
    if (!keepScore) G.score = 0;
    G.hintsLeft = G.mode.hints;
    G.remaining = G.mode.time;
    G.elapsed = 0;
    G.over = false;
    G.pulses = []; G.missFx = [];
    hideOverlays();
    renderPanels();
    updateHud();
    paintModeBar();
  }

  function switchMode(modeId) {
    G.mode = MCA.modeById(modeId);
    MCA.audio.unlock(); MCA.audio.click();
    if (G.mode.daily) {
      var d = MCA.dailyScene();
      startScene(d.index, d.seed);
      toast('Daily Seed · ' + d.key + ' — ' + G.scene.meta.name);
    } else if (G.mode.endless) {
      G.endlessRound = 0;
      startEndlessRound(false);
    } else {
      startScene(G.sceneIndex);
    }
  }

  function startEndlessRound(keepScore) {
    var seed = MCA.hashString('endless:' + G.endlessRound + ':' + (G.endlessSeedBase || 0));
    var index = seed % MCA.sceneCount();
    startScene(index, seed, keepScore);
  }

  function restart() {
    if (G.mode.endless) { G.endlessRound = 0; startEndlessRound(false); }
    else if (G.mode.daily) { var d = MCA.dailyScene(); startScene(d.index, d.seed); }
    else startScene(G.sceneIndex);
    toast('Scene reset — 12 differences hidden again');
  }

  function renderPanels() {
    MCA.renderPanel(els['panel-left'].getContext('2d'), G.scene, G.scene.props, {});
    MCA.renderPanel(els['panel-right'].getContext('2d'), G.scene, G.twinProps,
      { mirror: !!G.mode.mirror });
    els['tag-right'].textContent = G.mode.mirror ? 'Twin · mirrored' : 'Twin';
    els['note-right'].textContent = G.mode.mirror ? 'flipped left-to-right' : '12 things changed';
  }

  /* ---------------- HUD ---------------- */
  function fmtTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function updateHud() {
    var meta = G.scene.meta;
    els['hud-scene-name'].textContent = meta.name;
    els['hud-scene-count'].textContent = G.mode.daily ? 'Daily Seed' :
      G.mode.endless ? 'Endless · round ' + (G.endlessRound + 1) :
      'scene ' + (G.sceneIndex + 1) + ' / 36';
    els['hud-found'].textContent = G.foundCount + ' / 12';
    els['hud-left'].textContent = (12 - G.foundCount) + ' left';
    els['hud-mode'].textContent = G.mode.name + (G.mode.mul > 1 ? ' · score ×' + G.mode.mul : '');
    els['hud-streak'].textContent = '×' + G.streak;
    els['hud-hints'].textContent = G.hintsLeft;
    els['hud-score'].textContent = G.score.toLocaleString('en-US');
    els['hud-best'].textContent = G.mode.endless
      ? 'endless best ' + G.progress.endlessBest.toLocaleString('en-US')
      : 'best ' + (G.progress.best[G.sceneIndex] || 0).toLocaleString('en-US');
    els['btn-hint'].disabled = G.hintsLeft <= 0 || G.over;
    els['foot-progress'].textContent = 'Atlas ' + MCA.completedScenes(G.progress) +
      ' / 36 scenes · ' + MCA.totalStars(G.progress) + ' ★ of 108';
    paintTimer();
  }
  function paintTimer() {
    var t = els['hud-timer'];
    if (G.mode.time === 0) { t.textContent = fmtTime(G.elapsed); t.classList.remove('low'); }
    else {
      t.textContent = fmtTime(G.remaining);
      t.classList.toggle('low', G.remaining <= 30 && !G.over);
    }
  }

  var toastTimer = null;
  function toast(msg, bad, sticky) {
    var el = els.toast;
    el.textContent = msg;
    el.classList.toggle('bad', !!bad);
    el.classList.add('show');
    clearTimeout(toastTimer);
    if (!sticky) toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1900);
  }

  /* ---------------- picking ---------------- */
  function pick(side, x, y) {
    if (G.over || !els['atlas-overlay'].hidden) return;
    MCA.audio.unlock();
    var diff = MCA.hitTest(G.diffs, x, y);
    if (diff && !G.found[diff.id]) {
      G.found[diff.id] = true;
      G.foundCount++;
      G.streak++;
      G.bestStreak = Math.max(G.bestStreak, G.streak);
      var gain = (100 + (G.streak - 1) * 25) * G.mode.mul;
      G.score += gain;
      G.pulses.push({ diff: diff, t: performance.now() });
      MCA.audio.find(G.streak);
      toast('✓ ' + diff.label + ' · +' + gain + (G.streak >= 3 ? ' · streak ×' + G.streak : ''));
      updateHud();
      if (G.foundCount >= MCA.DIFFS_PER_SCENE) complete();
    } else if (diff) {
      toast('Already found — ' + (12 - G.foundCount) + ' to go');
    } else {
      G.misses++;
      G.streak = 0;
      G.missFx.push({ side: side, x: side === 'right' && G.mode.mirror ? W - x : x, y: y, t: performance.now() });
      MCA.audio.miss();
      if (G.mode.time > 0 && G.mode.miss > 0) {
        G.remaining = Math.max(0, G.remaining - G.mode.miss);
        toast('✕ Not a difference · −' + G.mode.miss + 's', true);
        if (G.remaining <= 0) { updateHud(); fail(); return; }
      } else {
        toast('✕ Not a difference', true);
      }
      updateHud();
    }
  }

  function useHint() {
    if (G.over || G.hintsLeft <= 0) return;
    var left = G.diffs.filter(function (d) { return !G.found[d.id]; });
    if (!left.length) return;
    G.hintsLeft--;
    G.score = Math.max(0, G.score - 150);
    var d = left[Math.floor(Math.random() * left.length)];
    MCA.audio.hint();
    /* flash the quadrant of the left panel that holds the difference */
    var stageRect = els.stage.getBoundingClientRect();
    var rect = els['panel-left'].getBoundingClientRect();
    var qw = rect.width / 2, qh = rect.height / 2;
    var flash = els['hint-flash'];
    flash.hidden = false;
    flash.style.left = (rect.left - stageRect.left + (d.x >= W / 2 ? qw : 0) + 4) + 'px';
    flash.style.top = (rect.top - stageRect.top + (d.y >= H / 2 ? qh : 0) + 4) + 'px';
    flash.style.width = (qw - 8) + 'px';
    flash.style.height = (qh - 8) + 'px';
    setTimeout(function () { flash.hidden = true; }, 1900);
    toast('Hint: look in the glowing quadrant · −150');
    updateHud();
  }

  /* ---------------- complete / fail ---------------- */
  function complete() {
    G.over = true;
    var timeBonus = G.mode.time > 0 ? Math.round(G.remaining) * 2 * G.mode.mul : 0;
    G.score += timeBonus;
    var stars = MCA.starsFor(G.mode, G.elapsed, G.misses);
    if (!SHOT) {
      var p = G.progress;
      if (stars > (p.stars[G.sceneIndex] || 0)) p.stars[G.sceneIndex] = stars;
      if (G.score > (p.best[G.sceneIndex] || 0)) p.best[G.sceneIndex] = G.score;
      if (G.sceneIndex + 1 >= p.unlocked && G.sceneIndex + 1 < 36) p.unlocked = G.sceneIndex + 2;
      if (G.mode.daily) p.daily[MCA.dailyScene().key] = stars;
      if (G.mode.endless && G.score > p.endlessBest) p.endlessBest = G.score;
      MCA.saveProgress(p);
    }
    MCA.audio.complete();
    els['complete-kicker'].textContent = G.mode.endless
      ? 'Endless round ' + (G.endlessRound + 1) + ' complete'
      : G.mode.daily ? 'Daily Seed complete' : 'Scene ' + (G.sceneIndex + 1) + ' of 36 complete';
    els['complete-title'].textContent = G.scene.meta.name;
    els['complete-stars'].innerHTML = MCA.starRow(stars);
    els['complete-stats'].innerHTML =
      '<div><dt>Score</dt><dd>' + G.score.toLocaleString('en-US') + '</dd></div>' +
      '<div><dt>Time</dt><dd>' + fmtTime(G.elapsed) + '</dd></div>' +
      '<div><dt>Misses</dt><dd>' + G.misses + '</dd></div>' +
      '<div><dt>Best streak</dt><dd>×' + G.bestStreak + '</dd></div>';
    var done = MCA.completedScenes(G.progress);
    els['complete-bar-fill'].style.width = (done / 36 * 100) + '%';
    els['complete-atlas-text'].textContent = 'Atlas progress: ' + done + ' / 36 scenes · ' +
      MCA.totalStars(G.progress) + ' ★ of 108' +
      (timeBonus ? ' · time bonus +' + timeBonus : '');
    els['btn-next'].textContent = G.mode.endless ? 'Next round →' :
      G.sceneIndex >= 35 ? 'Back to atlas' : 'Next scene →';
    els['complete-overlay'].hidden = false;
    updateHud();
  }

  function fail() {
    G.over = true;
    MCA.audio.fail();
    els['fail-title'].textContent = G.scene.meta.name;
    els['fail-text'].textContent = 'You found ' + G.foundCount + ' of 12 differences. ' +
      (12 - G.foundCount) + ' stayed hidden — the clockmaker keeps his secrets.';
    els['fail-overlay'].hidden = false;
    updateHud();
  }

  function hideOverlays() {
    els['atlas-overlay'].hidden = true;
    els['complete-overlay'].hidden = true;
    els['fail-overlay'].hidden = true;
  }
  function openAtlas() {
    MCA.renderAtlas({
      progress: G.progress, current: G.sceneIndex,
      onPick: function (index) {
        if (G.mode.daily || G.mode.endless) G.mode = MCA.modeById('classic');
        startScene(index);
      }
    });
    els['atlas-overlay'].hidden = false;
  }

  /* ---------------- fx overlay loop (rings, pulses, miss X) ---------------- */
  function drawFx(now) {
    [['left', els['fx-left']], ['right', els['fx-right']]].forEach(function (pair) {
      var side = pair[0], ctx = pair[1].getContext('2d');
      ctx.clearRect(0, 0, W, H);
      G.diffs.forEach(function (d) {
        if (!G.found[d.id]) return;
        var x = side === 'right' && G.mode.mirror ? W - d.x : d.x;
        var pulse = 0;
        for (var i = 0; i < G.pulses.length; i++) {
          if (G.pulses[i].diff === d) {
            var age = (now - G.pulses[i].t) / 700;
            if (age < 1) pulse = 1 - age;
          }
        }
        MCA.drawMarker(ctx, x, d.y, Math.max(22, Math.min(42, d.r - 12)), pulse);
      });
      G.missFx.forEach(function (m) {
        if (m.side !== side) return;
        var age = (now - m.t) / 950;
        if (age < 1) MCA.drawMiss(ctx, m.x, m.y, 1 - age);
      });
    });
    G.pulses = G.pulses.filter(function (p) { return now - p.t < 750; });
    G.missFx = G.missFx.filter(function (m) { return now - m.t < 1000; });
    requestAnimationFrame(drawFx);
  }

  /* ---------------- timer ---------------- */
  var lastTick = performance.now();
  setInterval(function () {
    var now = performance.now();
    var dt = (now - lastTick) / 1000;
    lastTick = now;
    if (SHOT || G.over || !els['atlas-overlay'].hidden) return;
    G.elapsed += dt;
    if (G.mode.time > 0) {
      G.remaining -= dt;
      if (G.remaining <= 0) { G.remaining = 0; paintTimer(); fail(); return; }
    }
    paintTimer();
  }, 200);

  /* ---------------- wiring ---------------- */
  MCA.input.attachPanels(els['panel-left'], els['panel-right'], {
    onPick: pick,
    isMirror: function () { return !!G.mode.mirror; }
  });
  MCA.input.attachLoupe(els.stage, [els['panel-left'], els['panel-right']], els.loupe, {
    loupeOn: function () { return G.loupe; }
  });
  function toggleLoupe() {
    G.loupe = !G.loupe;
    els['btn-loupe'].setAttribute('aria-pressed', String(G.loupe));
    if (!G.loupe) els.loupe.hidden = true;
    toast(G.loupe ? 'Loupe on — hover a panel to magnify' : 'Loupe off');
  }
  MCA.input.attachKeys({
    hint: useHint, loupe: toggleLoupe,
    atlas: function () { els['atlas-overlay'].hidden ? openAtlas() : hideOverlays(); },
    restart: restart,
    mode: function (i) { switchMode(MCA.MODES[i].id); },
    close: hideOverlays
  });
  els['btn-hint'].addEventListener('click', useHint);
  els['btn-loupe'].addEventListener('click', toggleLoupe);
  els['btn-atlas'].addEventListener('click', openAtlas);
  els['btn-restart'].addEventListener('click', restart);
  els['btn-atlas-close'].addEventListener('click', hideOverlays);
  els['btn-replay'].addEventListener('click', restart);
  els['btn-complete-atlas'].addEventListener('click', openAtlas);
  els['btn-fail-retry'].addEventListener('click', restart);
  els['btn-fail-atlas'].addEventListener('click', openAtlas);
  els['btn-fail-zen'].addEventListener('click', function () { switchMode('zen'); });
  els['btn-next'].addEventListener('click', function () {
    if (G.mode.endless) { G.endlessRound++; startEndlessRound(true); }
    else if (G.mode.daily || G.sceneIndex >= 35) openAtlas();
    else startScene(G.sceneIndex + 1);
  });

  /* ---------------- screenshot staging (?shot=…) ----------------
     Deterministic states for the store screenshots. Progress is faked in
     memory, the timer is frozen, and nothing is saved. Normal play never
     passes this parameter. */
  function stageShot(name) {
    if (name === 'cover') {
      G.mode = MCA.modeById('classic');
      startScene(15); /* Gear Hall · Midnight */
      [0, 2, 4, 6, 8, 10].forEach(function (i) { G.found[G.diffs[i].id] = true; });
      G.foundCount = 6; G.misses = 1; G.streak = 4; G.bestStreak = 4;
      G.score = 1450; G.hintsLeft = 2; G.remaining = 252; G.elapsed = 48;
      G.progress.best[15] = 2310;
      updateHud();
      toast('✓ ' + G.diffs[10].label + ' · +200 · streak ×4', false, true);
    } else if (name === 'atlas') {
      G.mode = MCA.modeById('classic');
      startScene(15);
      G.foundCount = 6; G.score = 1450; G.remaining = 252; G.elapsed = 48;
      [0, 2, 4, 6, 8, 10].forEach(function (i) { G.found[G.diffs[i].id] = true; });
      updateHud();
      openAtlas();
    } else if (name === 'mirror') {
      G.mode = MCA.modeById('mirror');
      startScene(27); /* Harbor Lighthouse Clock · Midnight */
      [1, 4, 7].forEach(function (i) { G.found[G.diffs[i].id] = true; });
      G.foundCount = 3; G.misses = 0; G.streak = 3; G.bestStreak = 3;
      G.score = 375; G.hintsLeft = 3; G.remaining = 227; G.elapsed = 73;
      updateHud();
      toast('Mirror mode — the twin is flipped left-to-right', false, true);
    } else if (name === 'complete') {
      G.mode = MCA.modeById('classic');
      startScene(15);
      G.diffs.forEach(function (d) { G.found[d.id] = true; });
      G.foundCount = 12; G.misses = 1; G.streak = 9; G.bestStreak = 9;
      G.score = 2480; G.elapsed = 96; G.remaining = 204;
      G.progress.stars[15] = 3; G.progress.best[15] = 2480; G.progress.unlocked = 17;
      updateHud();
      complete();
    }
  }

  /* ---------------- self-test (?test=1) ---------------- */
  function runSelfTest() {
    var results = { errors: [] };
    window.addEventListener('error', function (e) { results.errors.push(String(e.message)); });
    function clickAt(canvas, x, y) {
      var rect = canvas.getBoundingClientRect();
      canvas.dispatchEvent(new PointerEvent('pointerdown', {
        bubbles: true,
        clientX: rect.left + x / W * rect.width,
        clientY: rect.top + y / H * rect.height
      }));
    }
    function emptyPoint() {
      var best = null, bestD = -1;
      for (var x = 24; x < W; x += 18) for (var y = 24; y < H; y += 18) {
        var d = Math.min.apply(null, G.diffs.map(function (df) {
          return Math.hypot(df.x - x, df.y - y) - df.r;
        }));
        if (d > bestD) { bestD = d; best = { x: x, y: y, clear: d }; }
      }
      return best;
    }
    var steps = [
      function () { /* counts from the game's own data */
        var total = 0, perScene = [];
        for (var i = 0; i < MCA.sceneCount(); i++) {
          var n = MCA.buildDifferences(MCA.buildScene(i)).diffs.length;
          perScene.push(n); total += n;
        }
        results.scenes = MCA.sceneCount();
        results.diffsPerScene = perScene;
        results.totalDiffs = total;
        results.modes = MCA.MODES.length;
        results.locations = MCA.LOCATIONS.length;
        results.hours = MCA.HOURS.length;
      },
      function () { /* find via real pointer event on the left panel */
        switchMode('classic'); startScene(15);
        var d = G.diffs[0];
        clickAt(els['panel-left'], d.x, d.y);
        results.findLeft = G.foundCount === 1;
      },
      function () { /* miss costs 5s in Classic */
        var before = G.remaining, pt = emptyPoint();
        results.emptyClearance = Math.round(pt.clear);
        clickAt(els['panel-left'], pt.x, pt.y);
        results.missCounted = G.misses === 1;
        results.missPenalty = Math.round((before - G.remaining) * 10) / 10;
      },
      function () { /* hint consumes and flashes a quadrant */
        var before = G.hintsLeft;
        useHint();
        results.hintUsed = G.hintsLeft === before - 1;
        results.hintFlashShown = !els['hint-flash'].hidden;
      },
      function () { /* mirror: clicking the flipped twin still finds it */
        switchMode('mirror'); startScene(27);
        var d = G.diffs[1];
        clickAt(els['panel-right'], W - d.x, d.y);
        results.mirrorFind = G.foundCount === 1 && !!G.found[d.id];
      },
      function () { /* atlas renders 36 cells + headers, then closes */
        openAtlas();
        results.atlasCells = document.querySelectorAll('.atlas-cell').length;
        results.atlasModeCards = document.querySelectorAll('.mode-card').length;
        results.atlasVisible = !els['atlas-overlay'].hidden;
        hideOverlays();
      },
      function () { /* loupe shows on hover, hides when toggled off */
        toggleLoupe();
        var rect = els['panel-left'].getBoundingClientRect();
        els['panel-left'].dispatchEvent(new PointerEvent('pointermove', {
          bubbles: true, clientX: rect.left + 200, clientY: rect.top + 160
        }));
        results.loupeShown = !els.loupe.hidden;
        toggleLoupe();
        results.loupeHidden = els.loupe.hidden;
      },
      function () { /* finish a scene: complete overlay + saved progress */
        switchMode('classic'); startScene(15);
        G.diffs.forEach(function (d) { clickAt(els['panel-left'], d.x, d.y); });
        results.completeShown = !els['complete-overlay'].hidden;
        results.completeFound = G.foundCount;
        var saved = MCA.loadProgress();
        results.savedStars = saved.stars[15] || 0;
        results.savedUnlocked = saved.unlocked;
      },
      function () { /* daily + endless + zen + pressure all start cleanly */
        switchMode('daily');
        results.dailyScene = G.scene.meta.name;
        switchMode('endless');
        results.endlessScene = G.scene.meta.name;
        G.diffs.forEach(function (d) { clickAt(els['panel-left'], d.x, d.y); });
        results.endlessComplete = !els['complete-overlay'].hidden;
        els['btn-next'].click();
        results.endlessRound2 = G.endlessRound === 1 && G.foundCount === 0 && G.score > 0;
        switchMode('zen');
        results.zenNoTimer = G.mode.time === 0;
        switchMode('pressure');
        results.pressureRules = G.remaining === 150 && G.mode.miss === 15 && G.mode.mul === 2;
      },
      function () {
        results.externalResources = performance.getEntriesByType('resource')
          .map(function (r) { return r.name; })
          .filter(function (n) { return /^https?:/.test(n); });
        var div = document.createElement('div');
        div.id = 'test-results';
        div.textContent = JSON.stringify(results);
        document.body.appendChild(div);
        document.title = 'TESTDONE';
      }
    ];
    var i = 0;
    (function next() {
      if (i >= steps.length) return;
      try { steps[i](); } catch (e) { results.errors.push('step ' + i + ': ' + e.message); }
      i++;
      setTimeout(next, 60);
    })();
  }

  /* ---------------- boot ---------------- */
  G.endlessSeedBase = MCA.hashString('atlas:' + new Date().toDateString());
  /* Optional deep link: ?scene=0..35&mode=classic|pressure|zen|mirror */
  var startIndex = 15;
  if (params.has('scene')) {
    var n = parseInt(params.get('scene'), 10);
    if (n >= 0 && n < 36) startIndex = n;
  }
  if (params.has('mode')) G.mode = MCA.modeById(params.get('mode'));
  startScene(startIndex);
  requestAnimationFrame(drawFx);
  if (SHOT) stageShot(SHOT);
  if (TEST) runSelfTest();
  window.__MCA__ = { MCA: MCA, G: G, pick: pick, startScene: startScene, switchMode: switchMode };
})();
