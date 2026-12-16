'use strict';
/* HUD strip, toast and the level-complete overlay. */
var MC = window.MC || (window.MC = {});

MC.el = {};
MC.cacheDom = function () {
  ['counter-num', 'counter-label', 'level-name', 'timer', 'timer-bar', 'streak',
   'score', 'hint-count', 'btn-hint', 'toast', 'overlay', 'overlay-stars',
   'overlay-title', 'overlay-sub', 'overlay-cards', 'btn-next', 'btn-replay'
  ].forEach(function (id) { MC.el[id] = document.getElementById(id); });
  MC.canvasLeft = document.getElementById('panel-left');
  MC.canvasRight = document.getElementById('panel-right');
  MC.levelButtons = Array.prototype.slice.call(document.querySelectorAll('.lvl-btn'));
};

MC.fmtTime = function (sec) {
  sec = Math.max(0, Math.ceil(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
};

MC.updateHud = function () {
  var s = MC.state;
  if (!s) return;
  var left = MC.remaining();
  MC.el['counter-num'].textContent = left;
  MC.el['counter-label'].textContent = left === 1 ? 'TO GO!' : 'TO GO';
  MC.el['level-name'].textContent =
    'Level ' + (s.levelIndex + 1) + ' · ' + s.level.name +
    '  (' + s.foundCount + '/' + s.level.differences.length + ' found)';
  MC.el.timer.textContent = MC.fmtTime(s.timeLeft);
  MC.el.timer.className = s.timeLeft < 30 ? 'danger' : '';
  var bar = MC.el['timer-bar'];
  bar.style.width = Math.max(0, (s.timeLeft / s.totalTime) * 100) + '%';
  bar.className = s.timeLeft < 30 ? 'danger' : (s.timeLeft / s.totalTime < 0.42 ? 'warn' : '');
  MC.el.streak.textContent = s.streak >= 2 ? '🔥 streak ×' + s.streak : '';
  MC.el.score.textContent = 'Score ' + s.score;
  MC.el['hint-count'].textContent = s.hintsLeft;
  MC.el['btn-hint'].disabled = s.hintsLeft <= 0 || s.complete || s.failed;
  MC.levelButtons.forEach(function (btn, i) {
    btn.classList.toggle('active', i === s.levelIndex);
  });
};

var toastTimer = null;
MC.showToast = function (text, sticky) {
  var toast = MC.el.toast;
  toast.textContent = text;
  toast.classList.add('show');
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
  if (!sticky) {
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }
};
MC.hideToast = function () { MC.el.toast.classList.remove('show'); };

MC.hideOverlay = function () { MC.el.overlay.classList.add('hidden'); };

MC.showOverlay = function (won, timeBonus) {
  var s = MC.state;
  MC.el.overlay.classList.remove('hidden');
  var starsEl = MC.el['overlay-stars'];
  if (won) {
    starsEl.innerHTML = '';
    for (var i = 0; i < 3; i++) {
      var span = document.createElement('span');
      span.textContent = '★';
      if (i >= s.stars) span.style.color = '#5d4c30';
      if (i >= s.stars) span.style.textShadow = 'none';
      starsEl.appendChild(span);
    }
    MC.el['overlay-title'].textContent =
      s.levelIndex === 2 ? 'The Clockmaker Approves!' : 'Level Complete!';
    MC.el['overlay-sub'].textContent =
      'All ' + s.level.differences.length + ' differences found · ' +
      MC.fmtTime(s.timeLeft) + ' to spare (+' + timeBonus + ') · ' +
      s.misses + (s.misses === 1 ? ' miss' : ' misses') +
      ' · best streak ×' + s.bestStreak + ' · Score ' + s.score;
  } else {
    starsEl.textContent = '🕛';
    MC.el['overlay-title'].textContent = "Time's Up!";
    MC.el['overlay-sub'].textContent =
      MC.remaining() + ' differences escaped into the night — ' +
      'the dashed rings show where they hid. Score ' + s.score;
  }
  /* level cards with earned stars */
  var saved = MC.loadStars();
  var cards = MC.el['overlay-cards'];
  cards.innerHTML = '';
  MC.LEVELS.forEach(function (level, i) {
    var card = document.createElement('div');
    card.className = 'level-card' + (i === s.levelIndex ? ' current' : '');
    var earned = i === s.levelIndex && won ? Math.max(s.stars, saved[i] || 0) : (saved[i] || 0);
    var starHtml = '';
    for (var k = 0; k < 3; k++) {
      starHtml += k < earned ? '★' : '<span class="dim">★</span>';
    }
    card.innerHTML =
      '<div class="lc-name">' + (i + 1) + ' · ' + level.name + '</div>' +
      '<div class="lc-meta">' + level.differences.length + ' differences · ' +
      MC.fmtTime(level.time) + '</div>' +
      '<div class="lc-stars">' + starHtml + '</div>';
    cards.appendChild(card);
  });
  MC.el['btn-next'].style.display = s.levelIndex < 2 ? '' : 'none';
  MC.el['btn-next'].textContent = won ? 'Next Level →' : 'Try Next Level →';
};
