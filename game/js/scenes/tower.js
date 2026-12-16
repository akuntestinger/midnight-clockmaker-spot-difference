'use strict';
/* Level 2 — The Gear Tower (the cover scene). variant 0 = original,
   1 = changed: exactly the ten listed differences, nothing else moves. */
var MC = window.MC || (window.MC = {});
MC.scenes = MC.scenes || {};

MC.scenes.tower = function (ctx, variant) {
  var W = MC.PANEL_W, H = MC.PANEL_H, changed = variant === 1;

  MC.brickWall(ctx, W, H, '#40281a', '#211309', 55);
  /* great arched window of amber glass behind the tower face */
  drawArchWindow(ctx);
  MC.glow(ctx, 310, 235, 330, '255,170,80', 0.30);

  /* background gear layer */
  MC.gear(ctx, 108, 108, 84, 14, MC.COPPER, 0.25);
  MC.gear(ctx, 196, 196, 40, 11, MC.IRON, 1.2);
  MC.gear(ctx, 452, 196, 36, 10, MC.IRON, 0.6);
  MC.gear(ctx, 58, 302, 47, 12, MC.BRASS, 0.9);
  /* difference: copper gear turns silver (520,100) */
  MC.gear(ctx, 520, 100, 68, 13, changed ? MC.SILVER : MC.COPPER, 0.55);
  MC.gear(ctx, 586, 210, 34, 10, MC.BRASS, 1.7);

  /* pipes down both walls */
  drawPipe(ctx, 18);
  drawPipe(ctx, 602);

  /* THE tower clock — differences: hands move, numeral VII vanishes */
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  MC.circle(ctx, 310, 230, 162, '#2c1a0c');
  ctx.restore();
  MC.clockFace(ctx, 310, 230, 148, {
    hour: 11, minute: changed ? 20 : 55,
    faceLight: 'rgba(255,238,196,0.96)', face: 'rgba(232,198,138,0.94)',
    rimLight: '#c98d45', rim: '#6e451c', rimDark: '#3a2410',
    numeral: '#4a2c10', hand: '#2c1a08', glass: true,
    hideNumeral: changed ? 'VII' : null
  });
  /* difference: rosette window, eight petals vs six (310,68) */
  drawRosette(ctx, 310, 68, 35, changed ? 6 : 8);

  /* beams */
  drawBeam(ctx, -6, 282, 202, 19);
  drawBeam(ctx, 492, 338, 134, 19);
  /* difference: an owl arrives on the right beam (548,298) */
  if (changed) MC.owl(ctx, 548, 298, 1.0);
  else drawEmptyPerch(ctx, 548, 338);

  /* counterweight chains — difference: the right chain is gone (445,430) */
  drawChainWeight(ctx, 208, 301, 512);
  if (!changed) drawChainWeight(ctx, 445, 357, 512);
  else drawChainStub(ctx, 445, 357);

  /* difference: hanging lamp burns amber vs green (150,358) */
  MC.line(ctx, 150, 301, 150, 308, '#241708', 4);
  MC.hangingLamp(ctx, 150, 358, 1.02, changed ? '110,255,150' : '255,182,84', 0.6);

  /* foreground gears */
  MC.gear(ctx, 452, 308, 33, 10, MC.COPPER, 2.1);
  MC.gear(ctx, 330, 505, 62, 13, MC.BRASS, 0.35);
  MC.gear(ctx, 232, 548, 30, 10, MC.COPPER, 1.4);
  /* difference: a small gear is missing (515,455) */
  if (!changed) MC.gear(ctx, 515, 455, 43, 11, MC.COPPER, 0.8);
  else drawGearAxle(ctx, 515, 455);
  /* great gear bottom-left + difference: winding key turns 45 degrees */
  MC.gear(ctx, 110, 470, 78, 14, MC.BRASS, 0.15);
  drawWindingKey(ctx, 110, 470, changed ? Math.PI / 4 : 0);

  drawBench(ctx, changed);
  drawCobweb(ctx, 612, 8, -1);
  MC.vignette(ctx, W, H, 0.46);
};

function drawArchWindow(ctx) {
  var cx = 310, top = 26, w = 392, bottom = 452;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, bottom);
  ctx.lineTo(cx - w / 2, top + w / 2);
  ctx.arc(cx, top + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(cx + w / 2, bottom);
  ctx.closePath(); ctx.clip();
  var g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, '#5a3a1c'); g.addColorStop(0.55, '#7a4e22'); g.addColorStop(1, '#3c2612');
  ctx.fillStyle = g; ctx.fillRect(cx - w / 2, top, w, bottom - top);
  /* stained-glass panes */
  var rand = MC.rng(99);
  var paneColors = ['rgba(255,190,100,0.20)', 'rgba(255,150,70,0.16)', 'rgba(255,220,150,0.14)', 'rgba(200,110,60,0.18)'];
  for (var x = cx - w / 2; x < cx + w / 2; x += 49) {
    for (var y = top; y < bottom; y += 53) {
      ctx.fillStyle = paneColors[Math.floor(rand() * paneColors.length)];
      ctx.fillRect(x + 2, y + 2, 45, 49);
    }
  }
  ctx.strokeStyle = 'rgba(30,18,8,0.75)'; ctx.lineWidth = 3;
  for (var vx = cx - w / 2; vx <= cx + w / 2; vx += 49) {
    ctx.beginPath(); ctx.moveTo(vx, top); ctx.lineTo(vx, bottom); ctx.stroke();
  }
  for (var hy = top; hy <= bottom; hy += 53) {
    ctx.beginPath(); ctx.moveTo(cx - w / 2, hy); ctx.lineTo(cx + w / 2, hy); ctx.stroke();
  }
  /* moonlit blue hints at the arch crown */
  MC.glow(ctx, cx, top + 60, 150, '150,180,255', 0.16);
  ctx.restore();
  /* arch frame */
  ctx.strokeStyle = '#2c1a0c'; ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, bottom);
  ctx.lineTo(cx - w / 2, top + w / 2);
  ctx.arc(cx, top + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(cx + w / 2, bottom);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,182,76,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 + 8, bottom);
  ctx.lineTo(cx - w / 2 + 8, top + w / 2);
  ctx.arc(cx, top + w / 2, w / 2 - 8, Math.PI, 0);
  ctx.lineTo(cx + w / 2 - 8, bottom);
  ctx.stroke();
}

function drawRosette(ctx, cx, cy, r, petals) {
  MC.glow(ctx, cx, cy, r * 2.1, '255,205,120', 0.4);
  MC.circle(ctx, cx, cy, r + 5, '#2c1a0c');
  var colors = ['#e8a03c', '#c95f3a', '#e8c96a', '#a84a6e'];
  for (var i = 0; i < petals; i++) {
    var a = (i / petals) * Math.PI * 2 - Math.PI / 2;
    var px = cx + Math.cos(a) * r * 0.55, py = cy + Math.sin(a) * r * 0.55;
    ctx.save(); ctx.translate(px, py); ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.27, r * 0.46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(40,22,8,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,246,220,0.55)';
    ctx.beginPath(); ctx.ellipse(-r * 0.07, -r * 0.16, r * 0.09, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  MC.circle(ctx, cx, cy, r * 0.3, '#f0cd7e');
  ctx.strokeStyle = 'rgba(40,22,8,0.9)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2); ctx.stroke();
  MC.circle(ctx, cx, cy, r * 0.13, '#a84a2e');
  ctx.strokeStyle = '#8a6424'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2); ctx.stroke();
}

function drawBeam(ctx, x, y, w, h) {
  var g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#6e4a22'); g.addColorStop(0.5, '#54381a'); g.addColorStop(1, '#38240e');
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 4, y + h, w, 7);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,220,165,0.18)'; ctx.fillRect(x, y, w, 2.5);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.8;
  for (var i = 0; i < 4; i++) {
    var gy = y + 4 + i * (h / 4);
    ctx.beginPath(); ctx.moveTo(x + 6, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy + 2, x + w * 0.7, gy - 2, x + w - 6, gy + 1);
    ctx.stroke();
  }
  /* iron brackets + bolts */
  [x + 26, x + w - 26].forEach(function (bx) {
    if (bx < 8 || bx > 612) return;
    ctx.fillStyle = '#2e353d'; ctx.fillRect(bx - 6, y - 3, 12, h + 6);
    MC.circle(ctx, bx, y + h / 2, 3.4, '#aeb9c4');
  });
}

function drawPipe(ctx, x) {
  var g = ctx.createLinearGradient(x - 11, 0, x + 11, 0);
  g.addColorStop(0, '#4a3320'); g.addColorStop(0.42, '#a06a38'); g.addColorStop(1, '#3c2814');
  ctx.fillStyle = g; ctx.fillRect(x - 11, 0, 22, 640);
  for (var y = 70; y < 640; y += 128) {
    ctx.fillStyle = '#5d3f1c'; ctx.fillRect(x - 15, y, 30, 15);
    ctx.fillStyle = 'rgba(255,220,165,0.25)'; ctx.fillRect(x - 15, y, 30, 3);
    MC.circle(ctx, x - 8, y + 7.5, 2.8, '#d9c9a3');
    MC.circle(ctx, x + 8, y + 7.5, 2.8, '#d9c9a3');
  }
  /* valve wheel */
  var vy = x < 100 ? 392 : 262;
  ctx.strokeStyle = '#a83a2e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, vy, 19, 0, Math.PI * 2); ctx.stroke();
  for (var i = 0; i < 3; i++) {
    var a = i * Math.PI * 2 / 3 + 0.4;
    MC.line(ctx, x, vy, x + Math.cos(a) * 19, vy + Math.sin(a) * 19, '#a83a2e', 4.5);
  }
  MC.circle(ctx, x, vy, 5.5, '#7a2a20');
}

function drawChainWeight(ctx, x, yTop, yWeight) {
  ctx.strokeStyle = 'rgba(24,16,8,0.95)'; ctx.lineWidth = 5; ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yWeight - 34); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(255,220,165,0.28)'; ctx.lineWidth = 1.8; ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.moveTo(x - 1.6, yTop); ctx.lineTo(x - 1.6, yWeight - 34); ctx.stroke();
  ctx.setLineDash([]);
  var g = ctx.createLinearGradient(x - 17, 0, x + 17, 0);
  g.addColorStop(0, '#6e4e16'); g.addColorStop(0.42, '#e8c96a'); g.addColorStop(1, '#5d4212');
  ctx.fillStyle = g; MC.rr(ctx, x - 17, yWeight - 34, 34, 78, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,10,0.8)'; ctx.lineWidth = 2.4;
  MC.rr(ctx, x - 17, yWeight - 34, 34, 78, 15); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,60,18,0.65)'; ctx.lineWidth = 2.6;
  [yWeight - 12, yWeight + 8, yWeight + 28].forEach(function (yy) {
    ctx.beginPath(); ctx.moveTo(x - 15, yy); ctx.lineTo(x + 15, yy); ctx.stroke();
  });
  MC.circle(ctx, x, yWeight - 40, 7, '#8a6424');
}

function drawChainStub(ctx, x, yTop) {
  /* a few links and an empty hook where the chain used to hang */
  ctx.strokeStyle = 'rgba(24,16,8,0.95)'; ctx.lineWidth = 5; ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, yTop + 34); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#8a6424'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + 2, yTop + 44, 9, Math.PI * 1.25, Math.PI * 0.35, false); ctx.stroke();
}

function drawEmptyPerch(ctx, x, yBeam) {
  /* faint claw marks + a single feather on the empty beam */
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2.2;
  [-14, 14].forEach(function (dx) {
    ctx.beginPath(); ctx.moveTo(x + dx - 7, yBeam + 3); ctx.lineTo(x + dx + 7, yBeam + 3); ctx.stroke();
  });
  ctx.save(); ctx.translate(x + 32, yBeam - 3); ctx.rotate(0.55);
  ctx.fillStyle = '#c9b18a';
  ctx.beginPath(); ctx.ellipse(0, 0, 15, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  MC.line(ctx, -15, 0, 15, 0, 'rgba(120,90,50,0.8)', 1.6);
  ctx.restore();
}

function drawGearAxle(ctx, x, y) {
  /* bare axle + mounting plate where the gear used to sit */
  ctx.fillStyle = '#3a2a16';
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.4)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
  for (var i = 0; i < 6; i++) {
    var a = i * Math.PI / 3;
    MC.circle(ctx, x + Math.cos(a) * 19, y + Math.sin(a) * 19, 3.2, '#191007');
  }
  var g = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, 13);
  g.addColorStop(0, '#c9d4de'); g.addColorStop(1, '#59636e');
  MC.circle(ctx, x, y, 12, g);
  MC.circle(ctx, x, y, 4.6, '#241a10');
}

function drawWindingKey(ctx, x, y, rotation) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rotation);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  /* shaft */
  var g = ctx.createLinearGradient(0, -8, 0, 8);
  g.addColorStop(0, '#e8c96a'); g.addColorStop(0.5, '#b98a34'); g.addColorStop(1, '#7a5a1c');
  ctx.fillStyle = g;
  MC.rr(ctx, -34, -7, 68, 14, 6); ctx.fill();
  /* bow wings */
  [-1, 1].forEach(function (s) {
    ctx.beginPath();
    ctx.ellipse(s * 44, 0, 17, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(70,48,12,0.9)'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#4a3410';
    ctx.beginPath(); ctx.ellipse(s * 44, 0, 8.5, 14.5, 0, 0, Math.PI * 2); ctx.fill();
  });
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  MC.circle(ctx, 0, 0, 11, '#8a6424');
  MC.circle(ctx, 0, 0, 5, '#3a2a10');
  ctx.restore();
}

function drawBench(ctx, changed) {
  var topY = 575;
  /* stone floor strip behind bench */
  ctx.fillStyle = '#2a1a0e'; ctx.fillRect(0, topY - 6, 620, 10);
  /* bench body */
  var g = ctx.createLinearGradient(0, topY, 0, 640);
  g.addColorStop(0, '#5d3f1c'); g.addColorStop(1, '#33200c');
  ctx.fillStyle = g; ctx.fillRect(0, topY + 16, 620, 640 - topY - 16);
  ctx.fillStyle = '#77552a'; MC.rr(ctx, -6, topY, 632, 20, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,226,170,0.3)'; ctx.fillRect(0, topY, 620, 3);
  /* drawer fronts */
  [70, 250, 430].forEach(function (dx) {
    ctx.strokeStyle = 'rgba(232,182,76,0.35)'; ctx.lineWidth = 2.2;
    MC.rr(ctx, dx, topY + 28, 150, 32, 5); ctx.stroke();
    MC.circle(ctx, dx + 75, topY + 44, 5.5, '#e0b45e');
  });
  /* blueprint */
  ctx.save(); ctx.translate(330, topY - 4); ctx.rotate(-0.03);
  ctx.fillStyle = '#2e4a6e'; MC.rr(ctx, -62, -13, 124, 17, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(220,238,255,0.85)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(-34, -4, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(-12, -4, 5.5, 0, Math.PI * 2); ctx.stroke();
  for (var i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(4, -9 + i * 6); ctx.lineTo(52, -9 + i * 6); ctx.stroke();
  }
  ctx.restore();
  /* difference: screwdriver slides along the bench (centre 162,590) */
  drawScrewdriver(ctx, changed ? 186 : 138, 590);
  /* hammer */
  ctx.save(); ctx.translate(452, topY - 11); ctx.rotate(-0.12);
  MC.line(ctx, -34, 0, 22, 0, '#8a5f2e', 9);
  ctx.fillStyle = '#59636e'; MC.rr(ctx, 16, -11, 30, 22, 4); ctx.fill();
  ctx.fillStyle = '#8d97a3'; ctx.fillRect(16, -11, 8, 22);
  ctx.restore();
  /* oil can */
  ctx.fillStyle = '#a83a2e';
  ctx.beginPath(); ctx.moveTo(540, topY); ctx.lineTo(546, topY - 26);
  ctx.lineTo(562, topY - 26); ctx.lineTo(568, topY); ctx.closePath(); ctx.fill();
  MC.line(ctx, 554, topY - 26, 574, topY - 44, '#c9a24e', 4.5);
  MC.circle(ctx, 554, topY - 28, 5, '#7a2a20');
  /* loose bolts + small gear on bench */
  MC.gear(ctx, 256, topY - 8, 14, 9, MC.SILVER, 0.4);
  [[292, topY - 3], [306, topY - 2], [492, topY - 3]].forEach(function (p) {
    MC.circle(ctx, p[0], p[1], 4, '#aeb9c4');
    MC.circle(ctx, p[0] - 1.2, p[1] - 1.2, 1.4, '#eef2f6');
  });
  /* vice at left end */
  ctx.fillStyle = '#37414c';
  MC.rr(ctx, 18, topY - 30, 14, 30, 3); ctx.fill();
  MC.rr(ctx, 52, topY - 30, 14, 30, 3); ctx.fill();
  ctx.fillRect(18, topY - 10, 48, 10);
  MC.line(ctx, 66, topY - 18, 92, topY - 18, '#8d97a3', 6);
  MC.circle(ctx, 94, topY - 18, 6, '#59636e');
}

function drawScrewdriver(ctx, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  /* handle */
  var g = ctx.createLinearGradient(0, -11, 0, 11);
  g.addColorStop(0, '#e06a4e'); g.addColorStop(0.5, '#b5443c'); g.addColorStop(1, '#7a2a24');
  ctx.fillStyle = g;
  MC.rr(ctx, -46, -11, 52, 22, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,24,0.8)'; ctx.lineWidth = 2.4;
  [-34, -22, -10].forEach(function (hx) {
    ctx.beginPath(); ctx.moveTo(hx, -9); ctx.lineTo(hx, 9); ctx.stroke();
  });
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  /* shaft + tip */
  var sg = ctx.createLinearGradient(0, -4, 0, 4);
  sg.addColorStop(0, '#eef2f6'); sg.addColorStop(0.5, '#aeb9c4'); sg.addColorStop(1, '#6b7684');
  ctx.fillStyle = sg;
  ctx.fillRect(6, -4, 40, 8);
  ctx.beginPath(); ctx.moveTo(46, -4); ctx.lineTo(58, -1.6); ctx.lineTo(58, 1.6); ctx.lineTo(46, 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6424'; ctx.fillRect(2, -8, 7, 16);
  ctx.restore();
}

function drawCobweb(ctx, x, y, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  ctx.strokeStyle = 'rgba(230,238,255,0.4)'; ctx.lineWidth = 1.4;
  for (var i = 0; i <= 4; i++) {
    var a = (i / 4) * Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 74, Math.sin(a) * 74); ctx.stroke();
  }
  [22, 40, 58, 72].forEach(function (r) {
    ctx.beginPath();
    for (var i = 0; i <= 4; i++) {
      var a = (i / 4) * Math.PI / 2;
      var px = Math.cos(a) * r, py = Math.sin(a) * r + Math.sin(a * 2) * 3;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  });
  ctx.restore();
}
