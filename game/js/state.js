'use strict';
/* Game state, pre-rendered panels, marking logic, particles and overlays. */
var MC = window.MC || (window.MC = {});

MC.state = null;
MC.sceneCache = {};

MC.newState = function (levelIndex) {
  var level = MC.LEVELS[levelIndex];
  return {
    levelIndex: levelIndex,
    level: level,
    found: {},            /* id -> timestamp found */
    foundCount: 0,
    timeLeft: level.time,
    totalTime: level.time,
    score: 0,
    streak: 0,
    bestStreak: 0,
    misses: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    hintTarget: null,     /* difference object being hinted */
    hintUntil: 0,
    hintReadyAt: 0,
    missMark: null,       /* {panel,x,y,until} */
    particles: [],
    reticle: { panel: 0, x: 310, y: 320, visible: false },
    complete: false,
    failed: false,
    frozen: false,        /* screenshot staging: timer/animations held */
    shakeUntil: 0,
    lastWholeSecond: Math.ceil(level.time),
    stars: 0
  };
};

/* Pre-render both variants of a level once; frames then just blit + overlay. */
MC.panelImages = function (levelIndex) {
  if (MC.sceneCache[levelIndex]) return MC.sceneCache[levelIndex];
  var level = MC.LEVELS[levelIndex];
  var draw = MC.scenes[level.id];
  var imgs = [0, 1].map(function (variant) {
    var c = document.createElement('canvas');
    c.width = MC.PANEL_W; c.height = MC.PANEL_H;
    draw(c.getContext('2d'), variant);
    return c;
  });
  MC.sceneCache[levelIndex] = imgs;
  return imgs;
};

MC.startLevel = function (levelIndex) {
  MC.state = MC.newState(levelIndex);
  MC.panelImages(levelIndex);
  MC.hideOverlay();
  MC.updateHud();
  MC.showToast('Find ' + MC.state.level.differences.length + ' differences — click either panel');
};

MC.remaining = function () {
  return MC.state.level.differences.length - MC.state.foundCount;
};

/* Attempt to mark a point (panel space) on either panel. */
MC.markAt = function (panel, x, y) {
  var s = MC.state, now = performance.now();
  if (!s || s.complete || s.failed || s.frozen) return;
  var best = null, bestDist = Infinity;
  s.level.differences.forEach(function (d) {
    if (s.found[d.id]) return;
    var dist = Math.hypot(x - d.x, y - d.y);
    /* hitR widens the target for large changed objects; nearest centre wins
       when hit areas overlap. */
    if (dist <= (d.hitR || d.r + 14) && dist < bestDist) { best = d; bestDist = dist; }
  });
  if (best) {
    s.found[best.id] = now;
    s.foundCount++;
    s.streak++;
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    var gained = 100 + (s.streak - 1) * 25;
    s.score += gained;
    if (s.hintTarget && s.hintTarget.id === best.id) s.hintTarget = null;
    MC.spawnParticles(best.x, best.y);
    MC.audio.found(s.streak);
    if (MC.remaining() === 0) { MC.completeLevel(); return; }
    MC.showToast(best.label + '  +' + gained);
  } else {
    s.misses++;
    s.streak = 0;
    s.timeLeft = Math.max(0, s.timeLeft - 5);
    s.missMark = { panel: panel, x: x, y: y, until: now + 1100 };
    s.shakeUntil = now + 320;
    MC.audio.miss();
    MC.showToast('Not there — minus 5 seconds');
    if (s.timeLeft <= 0) MC.failLevel();
  }
  MC.updateHud();
};

MC.useHint = function () {
  var s = MC.state, now = performance.now();
  if (!s || s.complete || s.failed || s.frozen) return;
  if (s.hintsLeft <= 0) { MC.showToast('No hints left this level'); return; }
  if (now < s.hintReadyAt) { MC.showToast('The clockmaker is still thinking…'); return; }
  var open = s.level.differences.filter(function (d) { return !s.found[d.id]; });
  if (!open.length) return;
  s.hintTarget = open[Math.floor(Math.random() * open.length)];
  s.hintUntil = now + 3600;
  s.hintReadyAt = now + 6000;
  s.hintsLeft--;
  s.hintsUsed++;
  s.streak = 0;
  MC.audio.hint();
  MC.showToast('Something differs in the glowing quarter…');
  MC.updateHud();
};

MC.completeLevel = function () {
  var s = MC.state;
  s.complete = true;
  var timeBonus = Math.round(s.timeLeft) * 5;
  s.score += timeBonus;
  var frac = s.timeLeft / s.totalTime;
  s.stars = (frac > 0.32 && s.misses <= 3) ? 3 : (frac > 0.14 ? 2 : 1);
  MC.saveStars(s.levelIndex, s.stars);
  MC.audio.fanfare();
  s.level.differences.forEach(function (d, i) {
    setTimeout(function () { MC.spawnParticles(d.x, d.y); }, i * 90);
  });
  MC.updateHud();
  MC.showOverlay(true, timeBonus);
};

MC.failLevel = function () {
  var s = MC.state;
  if (s.complete || s.failed) return;
  s.failed = true;
  s.timeLeft = 0;
  MC.audio.fail();
  MC.updateHud();
  MC.showOverlay(false, 0);
};

MC.spawnParticles = function (x, y) {
  var s = MC.state;
  for (var i = 0; i < 26; i++) {
    var a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 150;
    s.particles.push({
      x: x, y: y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 46,
      born: performance.now(), life: 620 + Math.random() * 480,
      r: 2 + Math.random() * 3.4,
      hue: Math.random() > 0.3 ? '255,205,90' : '255,246,214'
    });
  }
};

/* ---- per-frame update ---- */
MC.update = function (dt, now) {
  var s = MC.state;
  if (!s || s.frozen) return;
  if (!s.complete && !s.failed) {
    s.timeLeft -= dt;
    var whole = Math.ceil(s.timeLeft);
    if (whole !== s.lastWholeSecond) {
      s.lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) MC.audio.urgentTick();
      else if (whole % 5 === 0) MC.audio.tick();
      MC.updateHud();
    }
    if (s.timeLeft <= 0) MC.failLevel();
  }
  s.particles = s.particles.filter(function (p) { return now - p.born < p.life; });
  s.particles.forEach(function (p) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 190 * dt; p.vx *= (1 - 1.6 * dt);
  });
  if (s.hintTarget && now > s.hintUntil) s.hintTarget = null;
};

/* ---- rendering ---- */
MC.render = function (now) {
  var s = MC.state;
  if (!s) return;
  var imgs = MC.panelImages(s.levelIndex);
  [MC.canvasLeft, MC.canvasRight].forEach(function (canvas, panel) {
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, MC.PANEL_W, MC.PANEL_H);
    ctx.save();
    if (now < s.shakeUntil) {
      var k = (s.shakeUntil - now) / 320;
      ctx.translate(Math.sin(now * 0.09) * 4.5 * k, Math.cos(now * 0.11) * 2.6 * k);
    }
    ctx.drawImage(imgs[panel], 0, 0);
    MC.drawHintQuadrant(ctx, now);
    MC.drawFoundRings(ctx, now);
    if (s.failed) MC.drawRevealedRings(ctx, now);
    MC.drawParticles(ctx, now);
    if (s.missMark && s.missMark.panel === panel && now < s.missMark.until) {
      MC.drawMissMark(ctx, s.missMark, now);
    }
    if (s.reticle.visible && s.reticle.panel === panel && !s.complete) {
      MC.drawReticle(ctx, s.reticle.x, s.reticle.y, now);
    }
    ctx.restore();
  });
};

MC.drawHintQuadrant = function (ctx, now) {
  var s = MC.state;
  if (!s.hintTarget) return;
  var d = s.hintTarget;
  var qx = d.x < MC.PANEL_W / 2 ? 8 : MC.PANEL_W / 2 + 4;
  var qy = d.y < MC.PANEL_H / 2 ? 8 : MC.PANEL_H / 2 + 4;
  var qw = MC.PANEL_W / 2 - 12, qh = MC.PANEL_H / 2 - 12;
  var pulse = 0.5 + 0.5 * Math.sin(now * 0.006);
  ctx.save();
  ctx.fillStyle = 'rgba(255,205,90,' + (0.10 + pulse * 0.10) + ')';
  MC.rr(ctx, qx, qy, qw, qh, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,110,' + (0.75 + pulse * 0.25) + ')';
  ctx.lineWidth = 4; ctx.setLineDash([16, 10]);
  ctx.lineDashOffset = -now * 0.03;
  MC.rr(ctx, qx, qy, qw, qh, 16); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(24,17,10,0.85)';
  MC.rr(ctx, qx + qw / 2 - 44, qy + 10, 88, 26, 13); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('✦ HINT ✦', qx + qw / 2, qy + 24);
  ctx.restore();
};

MC.drawFoundRings = function (ctx, now) {
  var s = MC.state;
  s.level.differences.forEach(function (d) {
    var t = s.found[d.id];
    if (!t) return;
    var age = Math.max(0, now - t);
    var pop = age < 380 ? (0.55 + 0.45 * easeOutBack(age / 380)) : 1;
    var r = (d.r + 7) * pop;
    ctx.save();
    ctx.shadowColor = 'rgba(255,190,60,0.9)';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,248,224,0.95)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(d.x, d.y, r - 5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,78,10,0.85)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(d.x, d.y, r + 4.5, 0, Math.PI * 2); ctx.stroke();
    /* centre dot */
    MC.circle(ctx, d.x, d.y, 5.5, '#ffc93c');
    MC.circle(ctx, d.x, d.y, 2.4, '#fff8e0');
    ctx.restore();
  });
};
function easeOutBack(t) {
  var c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

MC.drawRevealedRings = function (ctx, now) {
  var s = MC.state;
  var pulse = 0.55 + 0.45 * Math.sin(now * 0.008);
  s.level.differences.forEach(function (d) {
    if (s.found[d.id]) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,92,78,' + pulse + ')';
    ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 7, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  });
};

MC.drawParticles = function (ctx, now) {
  MC.state.particles.forEach(function (p) {
    var t = (now - p.born) / p.life;
    if (t < 0 || t > 1) return;
    ctx.fillStyle = 'rgba(' + p.hue + ',' + (1 - t) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - t * 0.5), 0, Math.PI * 2); ctx.fill();
  });
};

MC.drawMissMark = function (ctx, mark, now) {
  var age = Math.max(0, Math.min(1100, 1100 - (mark.until - now)));
  var alpha = Math.min(1, (mark.until - now) / 350);
  var rise = Math.min(1, age / 500) * 26;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ff4a3c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(255,60,40,0.8)'; ctx.shadowBlur = 12;
  var r = 19;
  ctx.beginPath();
  ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
  ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center';
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(40,8,4,0.9)';
  ctx.strokeText('−5s', mark.x, mark.y - 34 - rise);
  ctx.fillStyle = '#ff7a6a';
  ctx.fillText('−5s', mark.x, mark.y - 34 - rise);
  ctx.restore();
};

MC.drawReticle = function (ctx, x, y, now) {
  var pulse = 0.75 + 0.25 * Math.sin(now * 0.008);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,233,168,' + pulse + ')';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  [[0, -36, 0, -28], [0, 28, 0, 36], [-36, 0, -28, 0], [28, 0, 36, 0]].forEach(function (l) {
    ctx.beginPath(); ctx.moveTo(x + l[0], y + l[1]); ctx.lineTo(x + l[2], y + l[3]); ctx.stroke();
  });
  MC.circle(ctx, x, y, 3, '#ffe9a8');
  ctx.restore();
};

/* ---- best-stars persistence (best effort) ---- */
MC.loadStars = function () {
  try {
    var raw = window.localStorage.getItem('midnight-clockmaker-stars');
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
};
MC.saveStars = function (levelIndex, stars) {
  try {
    var all = MC.loadStars();
    if (!all[levelIndex] || stars > all[levelIndex]) {
      all[levelIndex] = stars;
      window.localStorage.setItem('midnight-clockmaker-stars', JSON.stringify(all));
    }
  } catch (e) { /* storage unavailable: game still plays */ }
};
