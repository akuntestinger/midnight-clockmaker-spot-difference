'use strict';
/* Bootstrap, main loop, fit-to-window scaling and screenshot staging.
   Staging: open index.html?shot=cover|hint|pressure|complete to pose the
   game deterministically for the four store screenshots. */
var MC = window.MC || (window.MC = {});

function boot() {
  MC.cacheDom();
  MC.bindInput();
  fitToWindow();
  window.addEventListener('resize', fitToWindow);

  var shot = null;
  try {
    shot = new URLSearchParams(window.location.search).get('shot');
  } catch (e) { shot = null; }

  if (shot && MC.stageScreenshotShot(shot)) {
    /* staged pose: render a few frames so fonts/gradients settle */
    var frames = 0;
    (function settle(now) {
      MC.render(now || performance.now());
      if (++frames < 6) requestAnimationFrame(settle);
    })(performance.now());
    /* keep pulsing overlays alive without touching the frozen timer */
    (function pulse(now) {
      MC.render(now);
      requestAnimationFrame(pulse);
    })(performance.now());
    return;
  }

  MC.startLevel(0);
  var last = performance.now();
  (function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    MC.update(dt, now);
    MC.render(now);
    requestAnimationFrame(loop);
  })(last);
}


function fitToWindow() {
  var app = document.getElementById('app');
  var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  if (scale < 1) {
    app.style.transform = 'scale(' + scale + ')';
    app.style.transformOrigin = 'top center';
  } else {
    app.style.transform = '';
  }
}

/* Pose the game for a screenshot. Returns false for unknown shots. */
MC.stageScreenshotShot = function (shot) {
  var past = performance.now() - 4000;
  function pose(levelIndex, foundIds, opts) {
    MC.state = MC.newState(levelIndex);
    var s = MC.state;
    s.frozen = true;
    foundIds.forEach(function (id) { s.found[id] = past; });
    s.foundCount = foundIds.length;
    s.timeLeft = opts.timeLeft;
    s.streak = opts.streak || 0;
    s.bestStreak = s.streak;
    s.score = opts.score || 0;
    s.hintsLeft = opts.hintsLeft == null ? 3 : opts.hintsLeft;
    s.hintsUsed = 3 - s.hintsLeft;
    s.misses = opts.misses || 0;
    MC.panelImages(levelIndex);
    MC.hideOverlay();
    MC.hideToast();
    if (opts.toast) MC.showToast(opts.toast, true);
    MC.updateHud();
    return s;
  }

  if (shot === 'cover') {
    /* Gear Tower mid-hunt: 6 of 10 ringed in gold, 4 to go. */
    pose(1, ['gearcolor', 'hands', 'vii', 'lamp', 'key', 'owl'], {
      timeLeft: 83, streak: 5, score: 1450, hintsLeft: 2, misses: 1
    });
    return true;
  }
  if (shot === 'hint') {
    /* Workshop with the hint quarter glowing over the bookshelf. */
    var s = pose(0, ['cat', 'hands'], {
      timeLeft: 142, streak: 2, score: 225, hintsLeft: 2,
      toast: 'Click a difference on either panel'
    });
    s.hintTarget = s.level.differences.filter(function (d) { return d.id === 'book'; })[0];
    s.hintUntil = Infinity;
    return true;
  }
  if (shot === 'pressure') {
    /* Midnight Station, 18 seconds left, fresh −5s miss still flashing. */
    var p = pose(2, ['hands', 'suitcase', 'umbrella', 'silhouette', 'pigeon',
                     'platform', 'signal', 'scarf', 'star'], {
      timeLeft: 18, streak: 0, score: 1875, hintsLeft: 1, misses: 4
    });
    p.missMark = { panel: 1, x: 205, y: 292, until: performance.now() + 60000 };
    return true;
  }
  if (shot === 'complete') {
    /* Station cleared: every ring on, three stars, level cards up. */
    var all = MC.LEVELS[2].differences.map(function (d) { return d.id; });
    var c = pose(2, all, {
      timeLeft: 74, streak: 8, score: 2845, hintsLeft: 2, misses: 1
    });
    c.complete = true;
    c.stars = 3;
    MC.updateHud();
    MC.showOverlay(true, 370);
    return true;
  }
  return false;
};

boot();
