'use strict';
/* Level 1 — The Workshop. variant 0 = original, 1 = changed.
   The changed panel applies exactly the seven listed differences. */
var MC = window.MC || (window.MC = {});
MC.scenes = MC.scenes || {};

MC.scenes.workshop = function (ctx, variant) {
  var W = MC.PANEL_W, H = MC.PANEL_H, changed = variant === 1;
  var rand = MC.rng(1103);

  MC.plankWall(ctx, W, 512, '#2c5550', '#1a3533', 62, 41);
  /* warm light wash from the desk lamp side */
  MC.glow(ctx, 300, 360, 430, '255,176,84', 0.20);
  MC.woodFloor(ctx, 512, W, H - 512, 42);
  ctx.fillStyle = '#122624'; ctx.fillRect(0, 502, W, 12);
  ctx.fillStyle = 'rgba(255,220,165,0.16)'; ctx.fillRect(0, 502, W, 2);

  drawWindow(ctx, changed);
  drawPicture(ctx, 222, 74);
  /* small wall clocks */
  MC.clockFace(ctx, 232, 222, 31, { hour: 4, minute: 22, glass: true });
  MC.clockFace(ctx, 448, 258, 27, { hour: 7, minute: 48, glass: true });
  /* decorative gear on the wall */
  MC.gear(ctx, 452, 108, 30, 12, MC.BRASS, 0.4);
  MC.gear(ctx, 486, 150, 19, 10, MC.COPPER, 1.1);

  /* THE great clock — difference: hands 10:10 vs 10:35 */
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  MC.circle(ctx, 340, 150, 97, '#3c2a10');
  ctx.restore();
  MC.clockFace(ctx, 340, 150, 88, {
    hour: 10, minute: changed ? 35 : 10, glass: true,
    faceLight: '#fff6da', face: '#ecd9a8'
  });
  /* hanging chains + weights under the great clock */
  [300, 380].forEach(function (x) {
    ctx.strokeStyle = 'rgba(30,20,10,0.8)'; ctx.lineWidth = 3; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(x, 238); ctx.lineTo(x, 292); ctx.stroke(); ctx.setLineDash([]);
    var wg = ctx.createLinearGradient(x - 9, 0, x + 9, 0);
    wg.addColorStop(0, '#8a6a30'); wg.addColorStop(0.5, '#e0b45e'); wg.addColorStop(1, '#7a5a26');
    ctx.fillStyle = wg; MC.rr(ctx, x - 9, 292, 18, 40, 8); ctx.fill();
  });

  drawBookshelf(ctx, changed, rand);
  drawGrandfather(ctx, changed);
  drawDesk(ctx, changed);
  drawRug(ctx);
  /* difference: the sleeping cat */
  if (!changed) MC.sleepingCat(ctx, 255, 564, 1.0);
  else drawEmptyCushion(ctx, 255, 564);
  /* stool + plant at right */
  drawStool(ctx, 536, 512);
  drawPlant(ctx, 582, 512);
  /* scattered gears + toolbox on floor */
  MC.gear(ctx, 452, 592, 26, 11, MC.COPPER, 0.8);
  MC.gear(ctx, 492, 606, 17, 9, MC.BRASS, 2.0);
  drawToolbox(ctx, 120, 612);

  MC.vignette(ctx, W, H, 0.4);
};

function drawWindow(ctx, changed) {
  var x = 38, y = 46, w = 158, h = 206;
  /* frame shadow + frame */
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; MC.rr(ctx, x - 4, y + 6, w + 12, h + 12, 10); ctx.fill();
  ctx.fillStyle = '#4a3319'; MC.rr(ctx, x - 7, y - 7, w + 14, h + 14, 10); ctx.fill();
  ctx.fillStyle = '#65471f'; MC.rr(ctx, x - 3, y - 3, w + 6, h + 6, 8); ctx.fill();
  /* night sky */
  var sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#101d3d'); sky.addColorStop(0.7, '#1d3358'); sky.addColorStop(1, '#2a4468');
  ctx.save();
  MC.rr(ctx, x, y, w, h, 6); ctx.clip();
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  MC.stars(ctx, x + 6, y + 6, w - 12, h - 60, 46, 77, true);
  MC.moon(ctx, x + 104, y + 56, 25);
  /* rooftops silhouette */
  ctx.fillStyle = '#0b1526';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 34); ctx.lineTo(x + 34, y + h - 58); ctx.lineTo(x + 62, y + h - 34);
  ctx.lineTo(x + 96, y + h - 34); ctx.lineTo(x + 96, y + h - 66); ctx.lineTo(x + 108, y + h - 66);
  ctx.lineTo(x + 108, y + h - 34); ctx.lineTo(x + w, y + h - 46); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  [[x + 22, y + h - 26], [x + 76, y + h - 22], [x + 128, y + h - 30]].forEach(function (p) {
    ctx.fillRect(p[0], p[1], 7, 9);
  });
  /* muntins */
  ctx.fillStyle = '#4a3319';
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillRect(x, y + h / 2 - 3, w, 6);
  /* curtains — difference: green vs purple */
  var curtain = changed ? '#7a3d8f' : '#2e7d5b';
  var curtainDark = changed ? '#532a63' : '#1f5c41';
  curtainPanel(ctx, x - 2, y - 2, 58, h - 26, curtain, curtainDark, false);
  curtainPanel(ctx, x + w - 56, y - 2, 58, h - 26, curtain, curtainDark, true);
  /* valance */
  ctx.fillStyle = curtain;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + w + 4, y - 4); ctx.lineTo(x + w + 4, y + 16);
  for (var i = 6; i >= 0; i--) {
    ctx.quadraticCurveTo(x + (i + 0.5) * (w / 7), y + 34, x + i * (w / 7), y + 16);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,140,0.65)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x - 4, y + 16);
  for (var j = 0; j < 7; j++) {
    ctx.quadraticCurveTo(x + (j + 0.5) * (w / 7), y + 34, x + (j + 1) * (w / 7), y + 16);
  }
  ctx.stroke();
  ctx.restore();
  /* sill + tiny plant */
  ctx.fillStyle = '#65471f'; MC.rr(ctx, x - 11, y + h + 5, w + 22, 11, 4); ctx.fill();
  ctx.fillStyle = '#a8542f';
  ctx.beginPath(); ctx.moveTo(x + 66, y + h + 5); ctx.lineTo(x + 70, y + h - 13);
  ctx.lineTo(x + 92, y + h - 13); ctx.lineTo(x + 96, y + h + 5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f8f5a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  [[81, -34], [70, -28], [92, -28]].forEach(function (p) {
    ctx.beginPath(); ctx.moveTo(x + 81, y + h - 13);
    ctx.quadraticCurveTo(x + p[0], y + h + p[1] * 0.6, x + p[0], y + h + p[1]); ctx.stroke();
  });
}
function curtainPanel(ctx, x, y, w, h, color, dark, flip) {
  ctx.save();
  if (flip) { ctx.translate(x + w, 0); ctx.scale(-1, 1); x = 0; }
  var g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, dark); g.addColorStop(0.55, color); g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.quadraticCurveTo(x + w * 0.52, y + h * 0.45, x + w * 0.78, y + h * 0.72);
  ctx.quadraticCurveTo(x + w * 0.9, y + h * 0.9, x + w * 0.72, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  /* folds */
  ctx.strokeStyle = 'rgba(0,0,0,0.32)'; ctx.lineWidth = 3;
  for (var i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * w * 0.2, y + 8);
    ctx.quadraticCurveTo(x + i * w * 0.16, y + h * 0.5, x + i * w * 0.19, y + h - 6);
    ctx.stroke();
  }
  /* tieback */
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 2, y + h * 0.68);
  ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.76, x + w * 0.74, y + h * 0.7); ctx.stroke();
  ctx.restore();
}

function drawPicture(ctx, x, y) {
  ctx.fillStyle = '#4a3319'; MC.rr(ctx, x, y, 58, 74, 4); ctx.fill();
  var g = ctx.createLinearGradient(0, y, 0, y + 74);
  g.addColorStop(0, '#2a4468'); g.addColorStop(1, '#c96f3a');
  ctx.fillStyle = g; ctx.fillRect(x + 6, y + 6, 46, 62);
  MC.circle(ctx, x + 29, y + 34, 11, '#f7e3ac');
  ctx.fillStyle = '#1c2c46';
  ctx.beginPath(); ctx.moveTo(x + 6, y + 68); ctx.lineTo(x + 24, y + 44);
  ctx.lineTo(x + 38, y + 58); ctx.lineTo(x + 46, y + 48); ctx.lineTo(x + 52, y + 68);
  ctx.closePath(); ctx.fill();
}

function drawBookshelf(ctx, changed, rand) {
  var x = 468, y = 64, w = 136, h = 276;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; MC.rr(ctx, x + 5, y + 8, w, h, 6); ctx.fill();
  var frame = ctx.createLinearGradient(x, 0, x + w, 0);
  frame.addColorStop(0, '#5a3d1e'); frame.addColorStop(0.5, '#77552a'); frame.addColorStop(1, '#4a3013');
  ctx.fillStyle = frame; MC.rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = '#2c1e0e'; ctx.fillRect(x + 9, y + 9, w - 18, h - 18);
  var palette = ['#8a4a3a', '#3f6b5a', '#7a5a2e', '#4a5a8a', '#6b3a5a', '#93703a', '#546b3a', '#94503a'];
  var shelves = [150, 240, 330];
  shelves.forEach(function (base, si) {
    var bx = x + 14;
    while (bx < x + w - 30) {
      var bw = 13 + rand() * 9, bh = 46 + rand() * 22;
      /* difference slot: the book centred at x=538 on the top shelf */
      if (si === 0 && bx < 538 && bx + bw >= 526) {
        bx = 526;
        MC.book(ctx, bx, base, 24, 56, changed ? '#2b5fc7' : '#c0392b', 0);
        bx += 27;
        continue;
      }
      if (rand() > 0.88) { bx += 12; continue; }
      MC.book(ctx, bx, base, bw, bh, palette[Math.floor(rand() * palette.length)], rand() > 0.9 ? 0.1 : 0);
      bx += bw + 2.5;
    }
    /* shelf board */
    ctx.fillStyle = '#77552a'; ctx.fillRect(x + 7, base, w - 14, 8);
    ctx.fillStyle = 'rgba(255,220,165,0.2)'; ctx.fillRect(x + 7, base, w - 14, 2);
  });
  /* jars + hourglass on middle shelf gap, globe on top */
  MC.circle(ctx, x + w - 26, y - 12, 19, '#3f6b8a');
  ctx.strokeStyle = 'rgba(240,220,180,0.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(x + w - 26, y - 12, 19, 7.5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + w - 26, y - 12, 8, 19, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a6a30'; ctx.fillRect(x + w - 32, y + 4, 12, 7);
  /* hourglass bottom shelf */
  var hx = x + w - 30, hy = 330;
  ctx.fillStyle = '#8a6a30'; ctx.fillRect(hx - 13, hy - 46, 26, 5); ctx.fillRect(hx - 13, hy - 5, 26, 5);
  ctx.fillStyle = 'rgba(220,238,255,0.35)';
  ctx.beginPath(); ctx.moveTo(hx - 10, hy - 41); ctx.lineTo(hx + 10, hy - 41);
  ctx.lineTo(hx + 2, hy - 23); ctx.lineTo(hx + 10, hy - 5); ctx.lineTo(hx - 10, hy - 5);
  ctx.lineTo(hx - 2, hy - 23); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.moveTo(hx - 7, hy - 8); ctx.lineTo(hx + 7, hy - 8); ctx.lineTo(hx, hy - 18); ctx.closePath(); ctx.fill();
}

function drawGrandfather(ctx, changed) {
  var x = 52, y = 292, w = 96, h = 274;
  ctx.fillStyle = 'rgba(0,0,0,0.42)'; MC.rr(ctx, x + 6, y + 8, w, h, 8); ctx.fill();
  var wood = ctx.createLinearGradient(x, 0, x + w, 0);
  wood.addColorStop(0, '#4e3418'); wood.addColorStop(0.5, '#6e4a22'); wood.addColorStop(1, '#3e2a10');
  ctx.fillStyle = wood; MC.rr(ctx, x, y, w, h, 9); ctx.fill();
  /* pediment */
  ctx.fillStyle = '#5d3f1c';
  ctx.beginPath(); ctx.moveTo(x - 6, y + 14); ctx.lineTo(x + w / 2, y - 22); ctx.lineTo(x + w + 6, y + 14);
  ctx.closePath(); ctx.fill();
  MC.circle(ctx, x + w / 2, y - 26, 8, '#c29440');
  MC.circle(ctx, x + 2, y + 8, 6, '#c29440');
  MC.circle(ctx, x + w - 2, y + 8, 6, '#c29440');
  /* face */
  MC.clockFace(ctx, x + w / 2, y + 58, 37, { hour: 11, minute: 58, glass: true });
  /* glass door */
  ctx.fillStyle = '#241708'; MC.rr(ctx, x + 13, y + 108, w - 26, 138, 6); ctx.fill();
  var glass = ctx.createLinearGradient(x, y + 108, x + w, y + 246);
  glass.addColorStop(0, 'rgba(190,220,255,0.16)');
  glass.addColorStop(0.5, 'rgba(190,220,255,0.03)');
  glass.addColorStop(1, 'rgba(190,220,255,0.10)');
  /* weights */
  [x + 26, x + w - 26].forEach(function (wx) {
    ctx.strokeStyle = 'rgba(200,170,110,0.6)'; ctx.lineWidth = 2; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(wx, y + 112); ctx.lineTo(wx, y + 168); ctx.stroke(); ctx.setLineDash([]);
    var wg = ctx.createLinearGradient(wx - 7, 0, wx + 7, 0);
    wg.addColorStop(0, '#8a6a30'); wg.addColorStop(0.5, '#e0b45e'); wg.addColorStop(1, '#7a5a26');
    ctx.fillStyle = wg; MC.rr(ctx, wx - 7, y + 168, 14, 44, 7); ctx.fill();
  });
  /* pendulum — difference: round bob vs star bob, centre (100,472) */
  var px = x + w / 2, bobY = 472;
  MC.line(ctx, px, y + 112, px, bobY, '#c9a24e', 4.5);
  if (!changed) {
    var bg = ctx.createRadialGradient(px - 8, bobY - 8, 3, px, bobY, 26);
    bg.addColorStop(0, '#f6dd96'); bg.addColorStop(0.6, '#d9a94e'); bg.addColorStop(1, '#8a6424');
    MC.circle(ctx, px, bobY, 25, bg);
    ctx.strokeStyle = 'rgba(90,60,18,0.7)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(px, bobY, 17, 0, Math.PI * 2); ctx.stroke();
    MC.circle(ctx, px, bobY, 4.5, '#6e4e16');
  } else {
    ctx.save(); ctx.translate(px, bobY);
    var sg = ctx.createRadialGradient(-6, -8, 3, 0, 0, 30);
    sg.addColorStop(0, '#f6dd96'); sg.addColorStop(0.6, '#d9a94e'); sg.addColorStop(1, '#8a6424');
    ctx.fillStyle = sg;
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var r = i % 2 === 0 ? 29 : 13;
      var sx = Math.cos(a) * r, sy = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,18,0.8)'; ctx.lineWidth = 2.2; ctx.stroke();
    MC.circle(ctx, 0, 0, 5, '#6e4e16');
    ctx.restore();
  }
  ctx.fillStyle = glass; MC.rr(ctx, x + 13, y + 108, w - 26, 138, 6); ctx.fill();
  ctx.strokeStyle = '#8a6424'; ctx.lineWidth = 3;
  MC.rr(ctx, x + 13, y + 108, w - 26, 138, 6); ctx.stroke();
  /* base panel */
  ctx.strokeStyle = 'rgba(232,182,76,0.4)'; ctx.lineWidth = 2;
  MC.rr(ctx, x + 14, y + 252, w - 28, 14, 4); ctx.stroke();
}

function drawDesk(ctx, changed) {
  var topY = 432;
  /* shadow */
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(360, 566, 175, 16, 0, 0, Math.PI * 2); ctx.fill();
  /* body */
  var wood = ctx.createLinearGradient(0, topY, 0, 560);
  wood.addColorStop(0, '#6e4a22'); wood.addColorStop(1, '#402a10');
  ctx.fillStyle = wood;
  ctx.fillRect(222, topY + 14, 22, 116);
  ctx.fillRect(478, topY + 14, 22, 116);
  /* drawers */
  [448, 492].forEach(function (dy) {
    ctx.fillStyle = '#5d3f1c'; MC.rr(ctx, 404, dy, 92, 38, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(232,182,76,0.45)'; ctx.lineWidth = 2;
    MC.rr(ctx, 410, dy + 5, 80, 28, 4); ctx.stroke();
    MC.circle(ctx, 450, dy + 19, 5.5, '#e0b45e');
  });
  ctx.fillStyle = '#54381a'; ctx.fillRect(244, topY + 14, 156, 12);
  /* desktop */
  var top = ctx.createLinearGradient(0, topY - 8, 0, topY + 16);
  top.addColorStop(0, '#8a5f2e'); top.addColorStop(1, '#5d3f1c');
  ctx.fillStyle = top; MC.rr(ctx, 205, topY - 8, 312, 24, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,226,170,0.28)'; ctx.fillRect(211, topY - 8, 300, 3);

  /* oil lamp on a stand (left of desk) */
  MC.line(ctx, 248, topY - 8, 248, 404, '#3a2c18', 6);
  ctx.fillStyle = '#3a2c18';
  ctx.beginPath(); ctx.ellipse(248, topY - 6, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  MC.hangingLamp(ctx, 248, 376, 0.92, '255,182,84', 0.55);

  /* open ledger + pencil */
  ctx.save(); ctx.translate(352, topY - 12); ctx.rotate(-0.04);
  ctx.fillStyle = '#f2e6c8'; MC.rr(ctx, -44, -13, 88, 17, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(120,95,55,0.7)'; ctx.lineWidth = 1.6;
  for (var i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-38, -7 + i * 5.5); ctx.lineTo(-5, -7 + i * 5.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -7 + i * 5.5); ctx.lineTo(37, -7 + i * 5.5); ctx.stroke();
  }
  MC.line(ctx, 0, -13, 0, 4, 'rgba(120,95,55,0.8)', 2);
  ctx.restore();
  /* magnifying glass + small gears + screwdriver on desk */
  MC.gear(ctx, 414, topY - 16, 15, 9, MC.BRASS, 0.7);
  MC.gear(ctx, 438, topY - 12, 10, 8, MC.COPPER, 1.9);
  ctx.strokeStyle = '#c9a24e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(392, topY - 22, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(200,230,255,0.25)';
  ctx.beginPath(); ctx.arc(392, topY - 22, 12, 0, Math.PI * 2); ctx.fill();
  MC.line(ctx, 401, topY - 12, 416, topY - 2, '#6e4a22', 6);

  /* difference: candle lit vs unlit (centre 458,398) */
  MC.candle(ctx, 458, topY - 6, 36, !changed);

  /* teapot */
  drawTeapot(ctx, 282, topY - 8);
  /* the always-there cup */
  drawCup(ctx, 368, topY - 8, '#b5443c');
  /* difference: a second cup appears at (305,412) */
  if (changed) drawCup(ctx, 305, topY - 8, '#3f7a8a');
  /* stack of books right end */
  MC.book(ctx, 486, topY - 8, 15, 40, '#4a5a8a', 0);
  MC.book(ctx, 502, topY - 8, 13, 34, '#8a4a3a', 0);
}

function drawTeapot(ctx, x, yBase) {
  var g = ctx.createRadialGradient(x - 8, yBase - 26, 4, x, yBase - 16, 30);
  g.addColorStop(0, '#7fa6b8'); g.addColorStop(1, '#3f6478');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, yBase - 15, 25, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 20, yBase - 22);
  ctx.quadraticCurveTo(x + 38, yBase - 30, x + 40, yBase - 18);
  ctx.quadraticCurveTo(x + 30, yBase - 14, x + 21, yBase - 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f6478'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x - 26, yBase - 17, 10, Math.PI * 0.6, Math.PI * 1.55); ctx.stroke();
  MC.circle(ctx, x, yBase - 33, 5, '#2e4a5a');
  ctx.fillStyle = '#547e94'; ctx.fillRect(x - 12, yBase - 34, 24, 6);
  /* steam */
  ctx.strokeStyle = 'rgba(240,246,255,0.55)'; ctx.lineWidth = 2.6;
  [x + 38, x].forEach(function (sx, i) {
    ctx.beginPath();
    ctx.moveTo(sx, yBase - 38 - i * 4);
    ctx.bezierCurveTo(sx - 6, yBase - 52, sx + 6, yBase - 60, sx - 2, yBase - 74);
    ctx.stroke();
  });
}

function drawCup(ctx, x, yBase, color) {
  /* saucer */
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.ellipse(x, yBase - 1, 21, 5, 0, 0, Math.PI * 2); ctx.fill();
  var g = ctx.createLinearGradient(x - 15, 0, x + 15, 0);
  g.addColorStop(0, MC.shade(color, -30)); g.addColorStop(0.45, color); g.addColorStop(1, MC.shade(color, -42));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 15, yBase - 24); ctx.lineTo(x + 15, yBase - 24);
  ctx.quadraticCurveTo(x + 13, yBase - 4, x, yBase - 3);
  ctx.quadraticCurveTo(x - 13, yBase - 4, x - 15, yBase - 24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 17, yBase - 15, 7.5, -Math.PI * 0.45, Math.PI * 0.5); ctx.stroke();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath(); ctx.ellipse(x, yBase - 24, 15, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,210,0.5)';
  ctx.beginPath(); ctx.ellipse(x - 4, yBase - 25, 6, 1.8, 0, 0, Math.PI * 2); ctx.fill();
  /* steam curl */
  ctx.strokeStyle = 'rgba(240,246,255,0.6)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, yBase - 30);
  ctx.bezierCurveTo(x - 5, yBase - 40, x + 5, yBase - 46, x, yBase - 56); ctx.stroke();
}

function drawRug(ctx) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(330, 592, 238, 44, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#6e2a30'; ctx.fillRect(80, 540, 500, 110);
  ctx.strokeStyle = '#c9a24e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(330, 592, 222, 38, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,182,76,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(330, 592, 196, 31, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(232,182,76,0.5)';
  for (var i = 0; i < 14; i++) {
    var a = (i / 14) * Math.PI * 2;
    var dx = 330 + Math.cos(a) * 209, dy = 592 + Math.sin(a) * 34.5;
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4, -4, 8, 8); ctx.restore();
  }
  ctx.restore();
}

function drawEmptyCushion(ctx, x, y) {
  ctx.fillStyle = '#7a2e35';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 56, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#93393f';
  ctx.beginPath(); ctx.ellipse(x, y + 12, 54, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,140,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.ellipse(x, y + 12, 46, 12.5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  /* a single paw-print dent where the cat was */
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x - 4, y + 10, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
}

function drawStool(ctx, x, y) {
  ctx.fillStyle = '#5d3f1c';
  ctx.beginPath(); ctx.ellipse(x, y, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#77552a';
  ctx.beginPath(); ctx.ellipse(x, y - 4, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3013'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  [[-24, 52], [24, 52], [-10, 56], [12, 56]].forEach(function (p) {
    ctx.beginPath(); ctx.moveTo(x + p[0] * 0.7, y + 4); ctx.lineTo(x + p[0], y + p[1]); ctx.stroke();
  });
  /* folded cloth + small clock on stool */
  MC.clockFace(ctx, x - 6, y - 24, 17, { hour: 9, minute: 5, glass: true });
}

function drawPlant(ctx, x, yBase) {
  ctx.fillStyle = '#8a4a2f';
  ctx.beginPath(); ctx.moveTo(x - 17, yBase + 58); ctx.lineTo(x - 12, yBase + 22);
  ctx.lineTo(x + 12, yBase + 22); ctx.lineTo(x + 17, yBase + 58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a85a38'; ctx.fillRect(x - 15, yBase + 16, 30, 9);
  ctx.strokeStyle = '#3f8f5a'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  var leaves = [[-26, -34], [-12, -48], [2, -54], [16, -44], [28, -28]];
  leaves.forEach(function (p) {
    ctx.beginPath(); ctx.moveTo(x, yBase + 18);
    ctx.quadraticCurveTo(x + p[0] * 0.5, yBase + p[1] * 0.5, x + p[0], yBase + p[1]);
    ctx.stroke();
    ctx.fillStyle = '#4da868';
    ctx.save(); ctx.translate(x + p[0], yBase + p[1]); ctx.rotate(p[0] * 0.03);
    ctx.beginPath(); ctx.ellipse(0, -6, 6.5, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
}

function drawToolbox(ctx, x, y) {
  ctx.fillStyle = '#7a3327'; MC.rr(ctx, x - 42, y - 26, 84, 30, 5); ctx.fill();
  ctx.fillStyle = '#93393a'; MC.rr(ctx, x - 42, y - 34, 84, 12, 5); ctx.fill();
  ctx.strokeStyle = '#4a2018'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 16, y - 34);
  ctx.quadraticCurveTo(x, y - 52, x + 16, y - 34); ctx.stroke();
  ctx.fillStyle = '#e0b45e'; ctx.fillRect(x - 7, y - 30, 14, 11);
}
