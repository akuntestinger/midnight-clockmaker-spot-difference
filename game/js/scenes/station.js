'use strict';
/* Level 3 — Midnight Station. variant 0 = original, 1 = changed:
   exactly the twelve listed differences. */
var MC = window.MC || (window.MC = {});
MC.scenes = MC.scenes || {};

MC.scenes.station = function (ctx, variant) {
  var W = MC.PANEL_W, H = MC.PANEL_H, changed = variant === 1;

  /* night sky */
  var sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#0a1430'); sky.addColorStop(0.6, '#16264c'); sky.addColorStop(1, '#24365e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  MC.stars(ctx, 4, 4, W - 8, 190, 90, 123, true);
  /* difference: one bright star goes out (80,62) */
  if (!changed) MC.sparkleStar(ctx, 80, 62, 17);
  MC.moon(ctx, 298, 56, 23);
  /* distant rooftops */
  ctx.fillStyle = '#0d1830';
  ctx.beginPath();
  ctx.moveTo(0, 210); ctx.lineTo(0, 168); ctx.lineTo(48, 140); ctx.lineTo(96, 168);
  ctx.lineTo(150, 168); ctx.lineTo(150, 128); ctx.lineTo(166, 128); ctx.lineTo(166, 168);
  ctx.lineTo(250, 150); ctx.lineTo(330, 178); ctx.lineTo(420, 158); ctx.lineTo(520, 182);
  ctx.lineTo(620, 164); ctx.lineTo(620, 210); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,213,130,0.85)';
  [[30, 182], [118, 186], [286, 176], [468, 186], [566, 182]].forEach(function (p) {
    ctx.fillRect(p[0], p[1], 6, 8);
  });

  drawStationBuilding(ctx);
  drawTrain(ctx, changed);
  drawCanopy(ctx);
  drawSigns(ctx, changed);

  /* difference: station clock minute hand (175,165) */
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 7;
  MC.circle(ctx, 175, 165, 95, '#1c2739');
  ctx.restore();
  MC.clockFace(ctx, 175, 165, 86, {
    hour: 11, minute: changed ? 42 : 57, glass: true,
    faceLight: '#fdf6dc', face: '#e6d3a2',
    rimLight: '#5a6c86', rim: '#2c3a50', rimDark: '#182233',
    numeral: '#2c3a50', hand: '#1c2739'
  });
  MC.glow(ctx, 175, 165, 150, '255,226,160', 0.22);

  /* platform */
  drawPlatform(ctx, changed);
  /* difference: timetable board straight vs crooked (85,392) */
  drawTimetable(ctx, 85, 392, changed ? -0.15 : 0);
  /* difference: signal lamp slides down its pole (165,362) */
  drawSignal(ctx, 165, changed ? 392 : 332);
  drawLampPost(ctx, 322);
  /* differences: umbrella + scarf colours (270,358 / 270,440) */
  drawPassenger(ctx, changed);
  /* difference: suitcase vanishes from the trolley (95,558) */
  drawTrolley(ctx, changed);
  /* bench + crates + platform pigeons */
  drawBenchStation(ctx, 352, 552);
  MC.pigeon(ctx, 458, 596, 0.82, false);
  MC.pigeon(ctx, 486, 612, 0.7, true);
  /* difference: kiosk roof, pitched vs flat (555,522) */
  drawKiosk(ctx, changed);
  /* difference: lamp reflection in the puddle (330,588) */
  drawPuddle(ctx, changed);
  drawRain(ctx);
  MC.vignette(ctx, W, H, 0.42);
};

function drawStationBuilding(ctx) {
  /* brick wall left, arched glowing windows */
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 196, 318, 292); ctx.clip();
  MC.brickWall(ctx, 318, 488, '#33415e', '#1e2a44', 71);
  ctx.restore();
  ctx.fillStyle = '#141f33'; ctx.fillRect(0, 190, 318, 10);
  [[52, 268], [238, 268]].forEach(function (p) {
    var x = p[0], y = p[1];
    MC.glow(ctx, x + 27, y + 44, 76, '255,190,100', 0.4);
    ctx.fillStyle = '#141f33';
    ctx.beginPath();
    ctx.moveTo(x, y + 92); ctx.lineTo(x, y + 27);
    ctx.arc(x + 27, y + 27, 27, Math.PI, 0);
    ctx.lineTo(x + 54, y + 92); ctx.closePath(); ctx.fill();
    var g = ctx.createLinearGradient(0, y, 0, y + 92);
    g.addColorStop(0, '#ffd98a'); g.addColorStop(1, '#e09a44');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 92); ctx.lineTo(x + 5, y + 27);
    ctx.arc(x + 27, y + 27, 22, Math.PI, 0);
    ctx.lineTo(x + 49, y + 92); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#141f33';
    ctx.fillRect(x + 25, y + 4, 4, 88);
    ctx.fillRect(x + 5, y + 50, 44, 4);
  });
  /* door */
  ctx.fillStyle = '#101a2c'; MC.rr(ctx, 132, 372, 56, 116, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(200,220,255,0.3)'; ctx.lineWidth = 2.4;
  MC.rr(ctx, 139, 380, 42, 44, 4); ctx.stroke();
  MC.circle(ctx, 178, 434, 4.5, '#e0b45e');
}

function drawTrain(ctx, changed) {
  var x = 345, y = 248, w = 282, h = 196;
  /* steam */
  ctx.fillStyle = 'rgba(226,236,248,0.34)';
  [[392, 216, 26], [424, 196, 34], [466, 182, 42], [516, 176, 36]].forEach(function (p) {
    ctx.beginPath(); ctx.ellipse(p[0], p[1], p[2], p[2] * 0.55, 0, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = 'rgba(226,236,248,0.22)';
  [[448, 204, 30], [540, 190, 30]].forEach(function (p) {
    ctx.beginPath(); ctx.ellipse(p[0], p[1], p[2], p[2] * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  });
  /* carriage body */
  var body = ctx.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, '#3d5a6e'); body.addColorStop(0.5, '#2c4456'); body.addColorStop(1, '#1b2c3a');
  ctx.fillStyle = body; MC.rr(ctx, x, y + 26, w, h - 26, 14); ctx.fill();
  /* roof */
  var roof = ctx.createLinearGradient(0, y, 0, y + 34);
  roof.addColorStop(0, '#5a6c7e'); roof.addColorStop(1, '#33424f');
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 34);
  ctx.quadraticCurveTo(x + w / 2, y - 14, x + w + 4, y + 34);
  ctx.lineTo(x + w + 4, y + 40); ctx.lineTo(x - 4, y + 40);
  ctx.closePath(); ctx.fill();
  /* gold stripe + skirt */
  ctx.fillStyle = '#c9a24e'; ctx.fillRect(x, y + 158, w, 7);
  ctx.fillStyle = '#14222e'; ctx.fillRect(x, y + h - 22, w, 22);
  /* windows with passengers */
  var wins = [372, 436, 500, 562];
  wins.forEach(function (wx, i) {
    var wy = 302, ww = 52, wh = 76;
    MC.glow(ctx, wx + ww / 2, wy + wh / 2, 62, '255,196,104', 0.4);
    ctx.fillStyle = '#101a26'; MC.rr(ctx, wx - 4, wy - 4, ww + 8, wh + 8, 12); ctx.fill();
    var wg = ctx.createLinearGradient(0, wy, 0, wy + wh);
    wg.addColorStop(0, '#ffe2a0'); wg.addColorStop(1, '#e8a44e');
    ctx.fillStyle = wg; MC.rr(ctx, wx, wy, ww, wh, 10); ctx.fill();
    /* curtains */
    ctx.fillStyle = 'rgba(122,46,53,0.9)';
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 15, wy);
    ctx.quadraticCurveTo(wx + 6, wy + 34, wx, wy + 52); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx + ww, wy); ctx.lineTo(wx + ww - 15, wy);
    ctx.quadraticCurveTo(wx + ww - 6, wy + 34, wx + ww, wy + 52); ctx.closePath(); ctx.fill();
    /* difference: the passenger silhouette in window 2 (480,340) */
    var hasPassenger = !(changed && i === 1);
    if (hasPassenger && i !== 3) drawSilhouette(ctx, wx + ww / 2, wy + wh, i);
    if (i === 3) {
      /* reading lamp + book, no person */
      MC.glow(ctx, wx + 34, wy + 30, 30, '255,240,200', 0.6);
      MC.circle(ctx, wx + 34, wy + 30, 7, '#fff3cf');
      ctx.fillStyle = '#7a2e35'; MC.rr(ctx, wx + 10, wy + 52, 30, 20, 3); ctx.fill();
      ctx.fillStyle = '#f2e6c8'; ctx.fillRect(wx + 13, wy + 55, 24, 14);
    }
    /* glass sheen */
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.moveTo(wx + 8, wy + wh); ctx.lineTo(wx + 26, wy);
    ctx.lineTo(wx + 38, wy); ctx.lineTo(wx + 20, wy + wh); ctx.closePath(); ctx.fill();
  });
  /* door at left end + headlamp */
  ctx.strokeStyle = 'rgba(200,220,255,0.35)'; ctx.lineWidth = 2.6;
  MC.rr(ctx, x + 6, y + 62, 34, 118, 7); ctx.stroke();
  MC.circle(ctx, x + 33, y + 124, 4, '#e0b45e');
  MC.glow(ctx, x + 2, y + 96, 56, '255,230,170', 0.65);
  MC.circle(ctx, x + 2, y + 96, 11, '#fff3cf');
  ctx.strokeStyle = '#8a6424'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x + 2, y + 96, 11, 0, Math.PI * 2); ctx.stroke();
  /* wheels + rods */
  [392, 470, 552].forEach(function (wx) {
    MC.circle(ctx, wx, y + h + 16, 27, '#10161f');
    ctx.strokeStyle = '#54626e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(wx, y + h + 16, 21, 0, Math.PI * 2); ctx.stroke();
    for (var i = 0; i < 4; i++) {
      var a = i * Math.PI / 4 + 0.3;
      MC.line(ctx, wx - Math.cos(a) * 20, y + h + 16 - Math.sin(a) * 20,
        wx + Math.cos(a) * 20, y + h + 16 + Math.sin(a) * 20, '#54626e', 3.6);
    }
    MC.circle(ctx, wx, y + h + 16, 6, '#c9a24e');
  });
  MC.line(ctx, 392, y + h + 8, 552, y + h + 8, '#8d97a3', 5);
  /* track */
  ctx.fillStyle = '#0d1420'; ctx.fillRect(330, y + h + 40, 290, 14);
  ctx.fillStyle = '#6b7684'; ctx.fillRect(330, y + h + 40, 290, 3.4);
  for (var tx = 338; tx < 620; tx += 26) {
    ctx.fillStyle = '#2c2114'; ctx.fillRect(tx, y + h + 44, 16, 8);
  }
}

function drawSilhouette(ctx, cx, baseY, variant) {
  ctx.fillStyle = 'rgba(38,26,34,0.92)';
  var headR = variant === 0 ? 13 : 12;
  MC.circle(ctx, cx, baseY - 44, headR, 'rgba(38,26,34,0.92)');
  /* shoulders */
  ctx.beginPath();
  ctx.moveTo(cx - 21, baseY);
  ctx.quadraticCurveTo(cx - 20, baseY - 30, cx, baseY - 31);
  ctx.quadraticCurveTo(cx + 20, baseY - 30, cx + 21, baseY);
  ctx.closePath(); ctx.fill();
  if (variant === 0) {
    /* bowler hat */
    ctx.fillRect(cx - 18, baseY - 56, 36, 5);
    ctx.beginPath(); ctx.ellipse(cx, baseY - 56, 12, 10, 0, Math.PI, 0); ctx.fill();
  } else if (variant === 2) {
    /* bun + collar */
    MC.circle(ctx, cx + 11, baseY - 54, 6.5, 'rgba(38,26,34,0.92)');
  }
}

function drawCanopy(ctx) {
  /* sloped canopy roof + scalloped valance + string lights */
  var g = ctx.createLinearGradient(0, 96, 0, 150);
  g.addColorStop(0, '#24365e'); g.addColorStop(1, '#16264c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 148); ctx.lineTo(620, 116); ctx.lineTo(620, 140); ctx.lineTo(0, 172);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(200,220,255,0.35)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, 148); ctx.lineTo(620, 116); ctx.stroke();
  /* scallops */
  ctx.fillStyle = '#1b2c4e';
  for (var x = 0; x < 620; x += 38) {
    var y = 172 - (x / 620) * 32;
    ctx.beginPath(); ctx.arc(x + 19, y, 19, 0, Math.PI); ctx.fill();
  }
  /* string lights */
  for (var i = 0; i <= 16; i++) {
    var lx = 14 + i * 37, ly = 178 - (lx / 620) * 32 + Math.sin(i * 1.7) * 3;
    MC.glow(ctx, lx, ly + 7, 17, '255,206,120', 0.55);
    MC.circle(ctx, lx, ly + 7, 3.6, '#ffe9a8');
    MC.line(ctx, lx, ly, lx, ly + 4, 'rgba(10,16,30,0.9)', 2);
  }
  /* support columns */
  [330].forEach(function (cx) {
    var cg = ctx.createLinearGradient(cx - 7, 0, cx + 7, 0);
    cg.addColorStop(0, '#1c2739'); cg.addColorStop(0.5, '#41536e'); cg.addColorStop(1, '#141f33');
    ctx.fillStyle = cg; ctx.fillRect(cx - 7, 138, 14, 372);
    ctx.fillStyle = '#2c3a50'; ctx.fillRect(cx - 13, 138, 26, 12);
    ctx.fillRect(cx - 13, 496, 26, 14);
  });
}

function drawSigns(ctx, changed) {
  /* gantry beam */
  ctx.fillStyle = '#141f33'; ctx.fillRect(330, 40, 290, 9);
  ctx.fillStyle = 'rgba(200,220,255,0.25)'; ctx.fillRect(330, 40, 290, 2.4);
  /* difference: platform number 3 vs 8 (400,92) */
  MC.line(ctx, 382, 49, 382, 64, '#0d1420', 4);
  MC.line(ctx, 418, 49, 418, 64, '#0d1420', 4);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#f2e6c8'; MC.rr(ctx, 366, 62, 68, 62, 9); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#2c3a50'; ctx.lineWidth = 4;
  MC.rr(ctx, 366, 62, 68, 62, 9); ctx.stroke();
  ctx.fillStyle = '#1c2c46';
  ctx.font = 'bold 50px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(changed ? '8' : '3', 400, 95);
  /* destination board */
  MC.line(ctx, 472, 49, 472, 96, '#0d1420', 4);
  MC.line(ctx, 560, 49, 560, 96, '#0d1420', 4);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#1c2c46'; MC.rr(ctx, 448, 96, 136, 40, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c9a24e'; ctx.lineWidth = 3;
  MC.rr(ctx, 448, 96, 136, 40, 7); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('MIDNIGHT', 516, 117);
  /* difference: a pigeon lands on the board (505,74) */
  if (changed) MC.pigeon(ctx, 505, 74, 0.95, false);
}

function drawPlatform(ctx, changed) {
  var g = ctx.createLinearGradient(0, 488, 0, 640);
  g.addColorStop(0, '#3a4660'); g.addColorStop(1, '#232f47');
  ctx.fillStyle = g; ctx.fillRect(0, 488, 620, 152);
  /* paving slabs */
  var rand = MC.rng(88);
  ctx.strokeStyle = 'rgba(10,16,30,0.55)'; ctx.lineWidth = 2.4;
  [524, 566, 612].forEach(function (y) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(620, y); ctx.stroke();
  });
  for (var x = 30; x < 620; x += 74) {
    ctx.beginPath(); ctx.moveTo(x, 488); ctx.lineTo(x - 16, 640); ctx.stroke();
  }
  for (var i = 0; i < 40; i++) {
    ctx.fillStyle = 'rgba(200,220,255,' + (0.03 + rand() * 0.05) + ')';
    ctx.beginPath();
    ctx.ellipse(rand() * 620, 496 + rand() * 136, 14 + rand() * 30, 3 + rand() * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  /* platform edge + safety line */
  ctx.fillStyle = '#141f33'; ctx.fillRect(0, 482, 620, 9);
  ctx.fillStyle = '#e8c96a'; ctx.fillRect(0, 491, 620, 5);
  ctx.fillStyle = 'rgba(20,28,44,0.9)';
  for (var dx = 6; dx < 620; dx += 30) ctx.fillRect(dx, 491, 13, 5);
}

function drawTimetable(ctx, cx, cy, tilt) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#2c3a50'; MC.rr(ctx, -40, -54, 80, 108, 6); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#f2e6c8'; MC.rr(ctx, -33, -47, 66, 94, 4); ctx.fill();
  ctx.fillStyle = '#1c2c46';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TRAINS', 0, -32);
  ctx.fillStyle = '#c9a24e'; ctx.fillRect(-33, -24, 66, 3);
  ctx.font = '11px Georgia, serif'; ctx.fillStyle = '#33415e';
  var rows = ['23:40', '23:55', '00:10', '00:25', '00:40'];
  rows.forEach(function (t, i) {
    ctx.textAlign = 'left'; ctx.fillText(t, -28, -8 + i * 13.5);
    ctx.fillStyle = 'rgba(51,65,94,0.5)';
    ctx.fillRect(6, -11 + i * 13.5, 22, 3);
    ctx.fillStyle = '#33415e';
  });
  ctx.restore();
  /* mounting post */
  ctx.fillStyle = '#141f33'; ctx.fillRect(cx - 4, cy + 50, 8, 46);
}

function drawSignal(ctx, x, headY) {
  /* pole */
  var g = ctx.createLinearGradient(x - 6, 0, x + 6, 0);
  g.addColorStop(0, '#1c2739'); g.addColorStop(0.5, '#41536e'); g.addColorStop(1, '#141f33');
  ctx.fillStyle = g; ctx.fillRect(x - 6, 296, 12, 226);
  ctx.fillStyle = '#2c3a50'; ctx.fillRect(x - 15, 512, 30, 12);
  MC.circle(ctx, x, 296, 8, '#c9a24e');
  /* ladder rungs */
  ctx.strokeStyle = 'rgba(200,220,255,0.4)'; ctx.lineWidth = 2.6;
  for (var y = 420; y < 512; y += 18) {
    ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.stroke();
  }
  /* signal head */
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#10161f'; MC.rr(ctx, x - 19, headY - 32, 38, 64, 9); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(200,220,255,0.35)'; ctx.lineWidth = 2.4;
  MC.rr(ctx, x - 19, headY - 32, 38, 64, 9); ctx.stroke();
  MC.glow(ctx, x, headY - 15, 34, '255,90,70', 0.65);
  MC.circle(ctx, x, headY - 15, 10.5, '#ff6a55');
  MC.circle(ctx, x - 3, headY - 18, 3.4, '#ffd9d2');
  MC.circle(ctx, x, headY + 16, 10.5, '#2e4a3a');
  ctx.strokeStyle = 'rgba(200,220,255,0.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, headY + 16, 10.5, 0, Math.PI * 2); ctx.stroke();
}

function drawLampPost(ctx, x) {
  var g = ctx.createLinearGradient(x - 6, 0, x + 6, 0);
  g.addColorStop(0, '#1c2739'); g.addColorStop(0.5, '#41536e'); g.addColorStop(1, '#141f33');
  ctx.fillStyle = g; ctx.fillRect(x - 5, 262, 10, 278);
  ctx.fillStyle = '#2c3a50';
  ctx.beginPath(); ctx.moveTo(x - 16, 540); ctx.lineTo(x - 9, 506);
  ctx.lineTo(x + 9, 506); ctx.lineTo(x + 16, 540); ctx.closePath(); ctx.fill();
  /* curved arm + lantern */
  ctx.strokeStyle = '#2c3a50'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, 268);
  ctx.quadraticCurveTo(x, 238, x + 4, 232); ctx.stroke();
  MC.hangingLamp(ctx, x + 4, 262, 0.94, '255,196,104', 0.62);
}

function drawPassenger(ctx, changed) {
  var x = 270;
  /* shadow */
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(x, 552, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
  /* legs + shoes */
  ctx.fillStyle = '#232f47';
  ctx.fillRect(x - 15, 500, 12, 44);
  ctx.fillRect(x + 4, 500, 12, 44);
  ctx.fillStyle = '#14100c';
  MC.rr(ctx, x - 19, 540, 22, 9, 4); ctx.fill();
  MC.rr(ctx, x + 2, 540, 22, 9, 4); ctx.fill();
  /* long coat */
  var coat = ctx.createLinearGradient(x - 30, 0, x + 30, 0);
  coat.addColorStop(0, '#2e4a5e'); coat.addColorStop(0.5, '#3f6478'); coat.addColorStop(1, '#243c4c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 24, 430);
  ctx.quadraticCurveTo(x - 30, 486, x - 27, 512);
  ctx.lineTo(x + 27, 512);
  ctx.quadraticCurveTo(x + 30, 486, x + 24, 430);
  ctx.quadraticCurveTo(x, 418, x - 24, 430);
  ctx.closePath(); ctx.fill();
  /* coat buttons + belt */
  ctx.fillStyle = '#e0b45e';
  [452, 472, 492].forEach(function (by) { MC.circle(ctx, x, by, 3.2, '#e0b45e'); });
  ctx.fillStyle = 'rgba(16,24,38,0.85)'; ctx.fillRect(x - 28, 478, 56, 8);
  ctx.strokeStyle = '#e0b45e'; ctx.lineWidth = 2.4;
  ctx.strokeRect(x - 7, 478, 14, 8);
  /* arm holding umbrella shaft */
  ctx.strokeStyle = '#33566b'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 22, 442);
  ctx.quadraticCurveTo(x + 38, 466, x + 30, 488); ctx.stroke();
  ctx.strokeStyle = '#243c4c'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x - 22, 442);
  ctx.quadraticCurveTo(x - 36, 470, x - 32, 496); ctx.stroke();
  MC.circle(ctx, x - 32, 500, 7, '#e8b48c');
  /* briefcase in left hand */
  ctx.fillStyle = '#6e4a22'; MC.rr(ctx, x - 58, 502, 48, 36, 5); ctx.fill();
  ctx.strokeStyle = '#4a3013'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 44, 502);
  ctx.quadraticCurveTo(x - 34, 490, x - 24, 502); ctx.stroke();
  ctx.fillStyle = '#e0b45e'; ctx.fillRect(x - 40, 516, 12, 8);
  /* head */
  var skin = ctx.createRadialGradient(x - 6, 402, 3, x, 408, 22);
  skin.addColorStop(0, '#f4c49a'); skin.addColorStop(1, '#d99a6c');
  MC.circle(ctx, x, 408, 19, skin);
  /* hair bun */
  ctx.fillStyle = '#4a2c18';
  ctx.beginPath(); ctx.arc(x, 402, 19, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  MC.circle(ctx, x + 15, 392, 8, '#4a2c18');
  /* face: eyes looking up at the clock, small smile */
  ctx.fillStyle = '#2c1a10';
  MC.circle(ctx, x - 7, 409, 2.3, '#2c1a10');
  MC.circle(ctx, x + 6, 409, 2.3, '#2c1a10');
  ctx.strokeStyle = '#8a4a30'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, 414, 6, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  ctx.fillStyle = 'rgba(240,140,120,0.5)';
  MC.circle(ctx, x - 12, 415, 4.4, 'rgba(240,140,120,0.5)');
  MC.circle(ctx, x + 12, 415, 4.4, 'rgba(240,140,120,0.5)');
  /* difference: scarf colour (270,440) */
  var scarf = changed ? '#2e8a7a' : '#c0392b';
  var scarfDark = changed ? '#1f6457' : '#8e2a20';
  ctx.fillStyle = scarf;
  MC.rr(ctx, x - 19, 424, 38, 15, 7); ctx.fill();
  ctx.fillStyle = scarfDark;
  MC.rr(ctx, x + 4, 436, 15, 34, 5); ctx.fill();
  ctx.fillStyle = scarf;
  MC.rr(ctx, x + 4, 436, 13, 30, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.75)'; ctx.lineWidth = 2.2;
  [446, 456].forEach(function (sy) {
    ctx.beginPath(); ctx.moveTo(x + 5, sy); ctx.lineTo(x + 16, sy); ctx.stroke();
  });
  /* fringe */
  ctx.strokeStyle = scarf; ctx.lineWidth = 2.6;
  for (var fx = 0; fx < 4; fx++) {
    ctx.beginPath(); ctx.moveTo(x + 6 + fx * 3.6, 466);
    ctx.lineTo(x + 6 + fx * 3.6, 473); ctx.stroke();
  }
  /* difference: umbrella colour (270,358) */
  var umb = changed ? '#e8b62e' : '#c0392b';
  var umbDark = changed ? '#b8891c' : '#8e2a20';
  MC.line(ctx, x + 30, 492, x + 8, 344, '#3a2c18', 4.5);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  var ug = ctx.createRadialGradient(x - 18, 322, 8, x, 352, 76);
  ug.addColorStop(0, MC.shade(umb, 42)); ug.addColorStop(0.65, umb); ug.addColorStop(1, umbDark);
  ctx.fillStyle = ug;
  ctx.beginPath();
  ctx.moveTo(x - 66, 366);
  ctx.quadraticCurveTo(x - 58, 312, x, 306);
  ctx.quadraticCurveTo(x + 58, 312, x + 66, 366);
  /* scalloped edge */
  for (var i = 5; i >= 0; i--) {
    var ex = x - 66 + i * 22;
    ctx.quadraticCurveTo(ex + 11, 352, ex, 366);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  /* umbrella ribs */
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2.4;
  [-44, -22, 0, 22, 44].forEach(function (dx) {
    ctx.beginPath(); ctx.moveTo(x, 308);
    ctx.quadraticCurveTo(x + dx * 0.8, 330, x + dx * 1.45, 363); ctx.stroke();
  });
  MC.line(ctx, x, 306, x, 292, '#3a2c18', 4.5);
  MC.circle(ctx, x, 290, 4.5, '#e0b45e');
  /* rain drips off the edge */
  ctx.strokeStyle = 'rgba(200,224,255,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  [[x - 66, 378], [x + 66, 378], [x - 33, 380]].forEach(function (p) {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] + 9); ctx.stroke();
  });
}

function drawTrolley(ctx, changed) {
  /* frame + wheels + handle */
  ctx.strokeStyle = '#8d97a3'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(38, 612); ctx.lineTo(38, 540); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(38, 540); ctx.quadraticCurveTo(30, 522, 48, 520); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(38, 612); ctx.lineTo(168, 612); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(168, 612); ctx.lineTo(168, 584); ctx.stroke();
  MC.circle(ctx, 52, 622, 11, '#10161f');
  MC.circle(ctx, 152, 622, 11, '#10161f');
  MC.circle(ctx, 52, 622, 4.5, '#aeb9c4');
  MC.circle(ctx, 152, 622, 4.5, '#aeb9c4');
  /* stacked luggage */
  MC.suitcase(ctx, 48, 612, 112, 44, '#5a6e46');
  MC.suitcase(ctx, 56, 568, 96, 40, '#7a4a6e');
  /* difference: the top suitcase vanishes (95,558) */
  if (!changed) MC.suitcase(ctx, 62, 528, 68, 34, '#b5762e');
  /* hat box beside */
  MC.circle(ctx, 182, 596, 20, '#8a4a3a');
  ctx.strokeStyle = '#5d2e24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(182, 596, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(164, 590, 36, 7);
}

function drawBenchStation(ctx, x, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(x + 52, y + 52, 62, 8, 0, 0, Math.PI * 2); ctx.fill();
  /* iron sides */
  ctx.strokeStyle = '#141f33'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  [x + 8, x + 96].forEach(function (lx) {
    ctx.beginPath(); ctx.moveTo(lx, y + 50); ctx.lineTo(lx, y - 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx, y + 8); ctx.lineTo(lx + (lx < x + 50 ? 14 : -14), y + 8); ctx.stroke();
  });
  /* slats */
  var wood = ctx.createLinearGradient(0, y - 30, 0, y + 16);
  wood.addColorStop(0, '#7a5230'); wood.addColorStop(1, '#54381c');
  ctx.fillStyle = wood;
  MC.rr(ctx, x, y - 30, 104, 11, 4); ctx.fill();
  MC.rr(ctx, x, y - 14, 104, 11, 4); ctx.fill();
  MC.rr(ctx, x - 3, y + 4, 110, 12, 4); ctx.fill();
  /* forgotten newspaper + coffee */
  ctx.save(); ctx.translate(x + 34, y - 2); ctx.rotate(-0.08);
  ctx.fillStyle = '#e8e2d2'; MC.rr(ctx, -20, -6, 40, 9, 2); ctx.fill();
  ctx.fillStyle = 'rgba(51,65,94,0.7)';
  ctx.fillRect(-16, -3.4, 14, 2.4); ctx.fillRect(2, -3.4, 14, 2.4);
  ctx.restore();
  ctx.fillStyle = '#f2e6c8'; MC.rr(ctx, x + 76, y - 12, 13, 15, 3); ctx.fill();
  ctx.fillStyle = '#b5443c'; ctx.fillRect(x + 76, y - 7, 13, 5);
}

function drawKiosk(ctx, changed) {
  var x = 492, w = 126;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, 630, 70, 9, 0, 0, Math.PI * 2); ctx.fill();
  /* body */
  var g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#4a3a5e'); g.addColorStop(0.5, '#5e4a74'); g.addColorStop(1, '#3c2e4e');
  ctx.fillStyle = g; MC.rr(ctx, x, 532, w, 94, 6); ctx.fill();
  /* serving window */
  MC.glow(ctx, x + 42, 576, 62, '255,196,104', 0.45);
  ctx.fillStyle = '#241a30'; MC.rr(ctx, x + 12, 546, 62, 58, 5); ctx.fill();
  var wg = ctx.createLinearGradient(0, 546, 0, 604);
  wg.addColorStop(0, '#ffd98a'); wg.addColorStop(1, '#e09a44');
  ctx.fillStyle = wg; MC.rr(ctx, x + 16, 550, 54, 50, 4); ctx.fill();
  /* jars on the counter shelf */
  [[x + 26, '#b5443c'], [x + 42, '#3f7a8a'], [x + 58, '#7a9a3f']].forEach(function (p) {
    ctx.fillStyle = p[1]; MC.rr(ctx, p[0] - 6, 578, 12, 20, 3); ctx.fill();
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(p[0] - 6, 574, 12, 5);
  });
  ctx.fillStyle = '#2c2138'; ctx.fillRect(x + 12, 600, 62, 6);
  /* counter + menu board */
  ctx.fillStyle = '#77552a'; MC.rr(ctx, x + 6, 604, 74, 9, 3); ctx.fill();
  ctx.fillStyle = '#f2e6c8'; MC.rr(ctx, x + 86, 548, 32, 44, 4); ctx.fill();
  ctx.fillStyle = '#33415e'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TEA', x + 102, 564);
  ctx.fillStyle = 'rgba(51,65,94,0.55)';
  [572, 580, 588].forEach(function (yy) { ctx.fillRect(x + 91, yy, 22, 2.6); });
  /* difference: pitched roof vs flat roof (555,522) */
  if (!changed) {
    var rg = ctx.createLinearGradient(0, 488, 0, 536);
    rg.addColorStop(0, '#a83a4a'); rg.addColorStop(1, '#7a2836');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(x - 10, 536); ctx.lineTo(x + w / 2, 490); ctx.lineTo(x + w + 10, 536);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2.4;
    for (var i = 1; i <= 3; i++) {
      var t = i / 4;
      ctx.beginPath();
      ctx.moveTo(x - 10 + (w / 2 + 10) * t, 536 - 46 * t);
      ctx.lineTo(x + w + 10 - (w / 2 + 10) * t, 536 - 46 * t);
      ctx.stroke();
    }
    MC.circle(ctx, x + w / 2, 488, 6, '#e0b45e');
    /* scalloped awning edge */
    ctx.fillStyle = '#8e2f3e';
    for (var ax = x - 6; ax < x + w + 4; ax += 21) {
      ctx.beginPath(); ctx.arc(ax + 10, 536, 10.5, 0, Math.PI); ctx.fill();
    }
  } else {
    var fg = ctx.createLinearGradient(0, 510, 0, 536);
    fg.addColorStop(0, '#8e2f3e'); fg.addColorStop(1, '#66202c');
    ctx.fillStyle = fg; MC.rr(ctx, x - 10, 512, w + 20, 24, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,190,0.3)'; ctx.fillRect(x - 10, 512, w + 20, 3.4);
    ctx.fillStyle = '#8e2f3e';
    for (var bx = x - 6; bx < x + w + 4; bx += 21) {
      ctx.beginPath(); ctx.arc(bx + 10, 536, 10.5, 0, Math.PI); ctx.fill();
    }
  }
}

function drawPuddle(ctx, changed) {
  var cx = 330, cy = 592;
  var g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 92);
  g.addColorStop(0, 'rgba(120,160,220,0.5)');
  g.addColorStop(0.75, 'rgba(80,115,180,0.34)');
  g.addColorStop(1, 'rgba(80,115,180,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy, 92, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,220,255,0.4)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(cx, cy, 74, 15.5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx - 30, cy + 3, 34, 8, 0, 0, Math.PI * 2); ctx.stroke();
  /* difference: the lamp's golden reflection */
  if (!changed) {
    var rg = ctx.createLinearGradient(0, cy - 16, 0, cy + 16);
    rg.addColorStop(0, 'rgba(255,220,150,0.95)');
    rg.addColorStop(1, 'rgba(255,170,80,0.25)');
    ctx.fillStyle = rg;
    var rand = MC.rng(31);
    for (var i = 0; i < 7; i++) {
      var yy = cy - 13 + i * 4.4;
      var ww = 10 + Math.abs(i - 3) * -1.6 + rand() * 9;
      ctx.beginPath();
      ctx.ellipse(cx + (rand() - 0.5) * 12, yy, Math.max(5, ww), 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    MC.glow(ctx, cx, cy, 52, '255,200,110', 0.4);
  }
  /* moon glints that stay in both panels */
  ctx.fillStyle = 'rgba(220,236,255,0.55)';
  [[cx - 58, cy - 6, 12], [cx + 52, cy + 7, 9], [cx + 30, cy - 9, 7]].forEach(function (p) {
    ctx.beginPath(); ctx.ellipse(p[0], p[1], p[2], 1.9, 0, 0, Math.PI * 2); ctx.fill();
  });
}

function drawRain(ctx) {
  var rand = MC.rng(2024);
  ctx.strokeStyle = 'rgba(190,218,255,0.30)'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
  ctx.beginPath();
  for (var i = 0; i < 130; i++) {
    var x = rand() * 640 - 10, y = rand() * 640;
    ctx.moveTo(x, y); ctx.lineTo(x - 4.5, y + 13);
  }
  ctx.stroke();
}
