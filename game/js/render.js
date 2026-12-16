/* render.js — Canvas 2D painter for both panels.
   Layer order: sky -> distant silhouette -> location architecture ->
   celestial props -> furniture props (painter's order by y) -> light pools
   -> hour tint + vignette. Mirror mode flips the whole panel transform, so
   the twin is a true mirror image; input.js un-mirrors clicks to match.
   No text is painted inside panels, so mirroring never looks broken. */
(function (global) {
  'use strict';
  var MCA = global.MCA = global.MCA || {};
  var W = MCA.PANEL_W, H = MCA.PANEL_H;
  var OUT = 'rgba(24,18,44,0.55)';
  var GOLD = '#e8b64c', CREAM = '#f3ead8', WOOD = '#7a4a2b', WOOD_D = '#5d3820';
  var BRASS = '#c9973f', TEAL = '#2e7f86', IRON = '#3c4257';

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function fillStroke(ctx, fill) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
  }
  function line(ctx, x1, y1, x2, y2, color, width) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = width || 2; ctx.lineCap = 'round'; ctx.stroke();
  }
  function shade(hex, f) { /* multiply a #rrggbb colour by f */
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f), b = Math.min(255, (n & 255) * f);
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }
  function grad(ctx, y0, y1, c0, c1) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    return g;
  }

  /* ---------------- architecture (per location) ---------------- */

  function archWorkshop(ctx, hour) {
    ctx.fillStyle = grad(ctx, 0, H, shade('#8a6a52', 1 - hour.dark * 0.45), shade('#6b4e3a', 1 - hour.dark * 0.45));
    ctx.fillRect(0, 0, W, H);
    /* arched window showing the hour's sky */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(218, 268); ctx.lineTo(218, 128); ctx.arc(262, 128, 44, Math.PI, 0); ctx.lineTo(306, 268); ctx.closePath();
    ctx.clip();
    ctx.fillStyle = grad(ctx, 40, 270, hour.sky[0], hour.sky[1]); ctx.fillRect(212, 40, 100, 235);
    if (hour.dark > 0.6) { ctx.fillStyle = 'rgba(255,255,240,0.9)'; circle(ctx, 284, 104, 13); ctx.fill(); }
    else { ctx.fillStyle = hour.glow; circle(ctx, 244, 108, 17); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = WOOD_D; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(218, 268); ctx.lineTo(218, 128); ctx.arc(262, 128, 44, Math.PI, 0); ctx.lineTo(306, 268); ctx.stroke();
    line(ctx, 262, 86, 262, 268, WOOD_D, 5); line(ctx, 218, 178, 306, 178, WOOD_D, 5);
    /* wainscot + floor planks */
    ctx.fillStyle = shade('#5d4030', 1 - hour.dark * 0.4); ctx.fillRect(0, 300, W, 62);
    ctx.fillStyle = grad(ctx, 362, H, shade('#7a5638', 1 - hour.dark * 0.4), shade('#54381f', 1 - hour.dark * 0.4));
    ctx.fillRect(0, 362, W, H - 362);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    for (var x = 30; x < W; x += 62) line(ctx, x, 362, x - 14, H, 'rgba(0,0,0,0.22)', 2);
    /* workbench */
    ctx.fillStyle = WOOD; rr(ctx, 96, 352, 330, 16, 4); fillStroke(ctx, WOOD);
    ctx.fillStyle = WOOD_D; ctx.fillRect(112, 368, 14, 58); ctx.fillRect(396, 368, 14, 58);
    ctx.fillRect(96, 402, 330, 8);
    /* shelf rails */
    line(ctx, 34, 238, 160, 238, WOOD_D, 6); line(ctx, 438, 224, 568, 224, WOOD_D, 6);
  }

  function archStation(ctx, hour) {
    /* distant rooftops */
    ctx.fillStyle = shade('#4a4468', 1 - hour.dark * 0.35);
    ctx.beginPath();
    ctx.moveTo(0, 330); ctx.lineTo(0, 268); ctx.lineTo(70, 268); ctx.lineTo(104, 238); ctx.lineTo(140, 268);
    ctx.lineTo(300, 268); ctx.lineTo(348, 232); ctx.lineTo(420, 268); ctx.lineTo(520, 268); ctx.lineTo(560, 240);
    ctx.lineTo(600, 268); ctx.lineTo(600, 330); ctx.closePath(); ctx.fill();
    /* clock tower */
    ctx.fillStyle = shade('#8d7a68', 1 - hour.dark * 0.4); ctx.fillRect(112, 84, 136, 268);
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.strokeRect(112, 84, 136, 268);
    ctx.fillStyle = shade('#5d4a6e', 1 - hour.dark * 0.3);
    ctx.beginPath(); ctx.moveTo(100, 88); ctx.lineTo(180, 22); ctx.lineTo(260, 88); ctx.closePath(); fillStroke(ctx, ctx.fillStyle);
    ctx.fillStyle = shade('#6e5c4c', 1 - hour.dark * 0.4); ctx.fillRect(112, 196, 136, 10); ctx.fillRect(112, 286, 136, 10);
    /* station building right */
    ctx.fillStyle = shade('#7d6a58', 1 - hour.dark * 0.4); ctx.fillRect(300, 252, 300, 100);
    ctx.fillStyle = shade('#4f4460', 1 - hour.dark * 0.3);
    ctx.beginPath(); ctx.moveTo(288, 254); ctx.lineTo(450, 208); ctx.lineTo(612, 254); ctx.closePath(); ctx.fill();
    /* platform + tracks */
    ctx.fillStyle = grad(ctx, 352, H, shade('#6b6478', 1 - hour.dark * 0.4), shade('#453f55', 1 - hour.dark * 0.4));
    ctx.fillRect(0, 352, W, H - 352);
    line(ctx, 0, 428, W, 428, '#2c2838', 5); line(ctx, 0, 442, W, 442, '#2c2838', 5);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (var x = 8; x < W; x += 34) line(ctx, x, 424, x, 446, 'rgba(0,0,0,0.35)', 4);
    line(ctx, 0, 352, W, 352, GOLD, 3);
  }

  function archGearHall(ctx, hour) {
    ctx.fillStyle = grad(ctx, 0, H, shade('#4c4666', 1 - hour.dark * 0.35), shade('#332e4c', 1 - hour.dark * 0.35));
    ctx.fillRect(0, 0, W, H);
    /* stone arches */
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 10;
    [110, 300, 490].forEach(function (cx) {
      ctx.beginPath(); ctx.arc(cx, 210, 86, Math.PI, 0); ctx.stroke();
      line(ctx, cx - 86, 210, cx - 86, 372, 'rgba(0,0,0,0.28)', 10);
      line(ctx, cx + 86, 210, cx + 86, 372, 'rgba(0,0,0,0.28)', 10);
    });
    /* columns */
    [18, 566].forEach(function (x) {
      ctx.fillStyle = shade('#5d567e', 1 - hour.dark * 0.35); ctx.fillRect(x, 60, 26, 312);
      ctx.fillStyle = BRASS; ctx.fillRect(x - 3, 52, 32, 12); ctx.fillRect(x - 3, 366, 32, 12);
    });
    /* overhead pipes */
    line(ctx, 0, 26, W, 26, IRON, 9); line(ctx, 0, 26, W, 26, 'rgba(255,255,255,0.14)', 3);
    /* tiled floor */
    ctx.fillStyle = grad(ctx, 372, H, shade('#3e3a58', 1 - hour.dark * 0.35), shade('#27233e', 1 - hour.dark * 0.35));
    ctx.fillRect(0, 372, W, H - 372);
    for (var x = 0; x <= W; x += 60) line(ctx, x, 372, x - 18, H, 'rgba(255,255,255,0.07)', 2);
    line(ctx, 0, 372, W, 372, BRASS, 3);
  }

  function archObservatory(ctx, hour) {
    /* dome silhouette with open slit */
    ctx.fillStyle = shade('#3d3a5c', 1 - hour.dark * 0.3);
    ctx.beginPath(); ctx.arc(430, 252, 196, Math.PI, 0); ctx.lineTo(626, 252); ctx.lineTo(234, 252); ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(430, 252, 196, Math.PI, 0); ctx.closePath(); ctx.clip();
    ctx.fillStyle = grad(ctx, 40, 252, hour.sky[0], hour.sky[1]);
    ctx.beginPath(); ctx.moveTo(398, 252); ctx.lineTo(448, 66); ctx.lineTo(496, 66); ctx.lineTo(478, 252); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(430, 252, 196, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(430, 252, 158, Math.PI, 0); ctx.stroke();
    /* left wall with round window frame (prop sits in it) */
    ctx.fillStyle = shade('#554e78', 1 - hour.dark * 0.35); ctx.fillRect(0, 252, W, 120);
    ctx.fillStyle = shade('#463f66', 1 - hour.dark * 0.35); ctx.fillRect(0, 252, 234, 120);
    /* floor */
    ctx.fillStyle = grad(ctx, 372, H, shade('#4a4266', 1 - hour.dark * 0.35), shade('#2e2947', 1 - hour.dark * 0.35));
    ctx.fillRect(0, 372, W, H - 372);
    line(ctx, 0, 372, W, 372, BRASS, 3);
    for (var x = 40; x < W; x += 74) line(ctx, x, 372, x - 12, H, 'rgba(0,0,0,0.22)', 2);
  }

  function archHarbor(ctx, hour) {
    /* distant headland */
    ctx.fillStyle = shade('#3f4a66', 1 - hour.dark * 0.3);
    ctx.beginPath(); ctx.moveTo(300, 318); ctx.quadraticCurveTo(450, 262, 600, 306); ctx.lineTo(600, 340); ctx.lineTo(300, 340); ctx.closePath(); ctx.fill();
    /* lighthouse */
    var lx = 84, lw = 68;
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? shade('#c94f4f', 1 - hour.dark * 0.35) : shade('#e8e0cc', 1 - hour.dark * 0.35);
      var y0 = 96 + i * 52, inset = i * 2;
      ctx.beginPath();
      ctx.moveTo(lx + inset, y0); ctx.lineTo(lx + lw - inset, y0);
      ctx.lineTo(lx + lw - inset - 2, y0 + 52); ctx.lineTo(lx + inset + 2, y0 + 52);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.fillStyle = IRON; rr(ctx, lx + 8, 66, lw - 16, 32, 5); fillStroke(ctx, IRON);
    ctx.beginPath(); ctx.moveTo(lx + 2, 68); ctx.lineTo(lx + lw / 2, 38); ctx.lineTo(lx + lw - 2, 68); ctx.closePath();
    fillStroke(ctx, shade('#8a3b3b', 1 - hour.dark * 0.3));
    if (hour.dark > 0.45) { /* beam */
      var beam = ctx.createLinearGradient(lx + lw / 2, 82, W, 150);
      beam.addColorStop(0, 'rgba(255,240,180,0.4)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(lx + lw / 2, 82); ctx.lineTo(W, 96); ctx.lineTo(W, 212); ctx.closePath(); ctx.fill();
    }
    /* sea + quay */
    ctx.fillStyle = grad(ctx, 330, 412, shade('#2e6b86', 1 - hour.dark * 0.4), shade('#1d4a63', 1 - hour.dark * 0.4));
    ctx.fillRect(0, 330, W, 82);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (var r2 = 0; r2 < 3; r2++) {
      ctx.beginPath();
      for (var x = 0; x <= W; x += 12) {
        var y = 348 + r2 * 22 + Math.sin((x + r2 * 40) / 26) * 3;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = grad(ctx, 412, H, shade('#6b6478', 1 - hour.dark * 0.4), shade('#453f55', 1 - hour.dark * 0.4));
    ctx.fillRect(0, 412, W, H - 412);
    line(ctx, 0, 412, W, 412, GOLD, 3);
  }

  function archMarket(ctx, hour) {
    /* building row */
    var houses = [[0, 150, '#7d5a4e'], [128, 196, '#6e5a7d'], [252, 128, '#8a6a52'], [376, 186, '#5d6e7d'], [492, 158, '#7d4e5a']];
    houses.forEach(function (hs) {
      var x = hs[0], top = 300 - hs[1];
      ctx.fillStyle = shade(hs[2], 1 - hour.dark * 0.4); ctx.fillRect(x, top, 124, hs[1]);
      ctx.fillStyle = shade('#4f3a4a', 1 - hour.dark * 0.3);
      ctx.beginPath(); ctx.moveTo(x - 6, top + 4); ctx.lineTo(x + 62, top - 38); ctx.lineTo(x + 130, top + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = hour.dark > 0.4 ? 'rgba(255,205,110,0.9)' : 'rgba(220,238,250,0.85)';
      for (var wy = top + 26; wy < 282; wy += 44) for (var wx = x + 16; wx < x + 104; wx += 36) {
        rr(ctx, wx, wy, 20, 28, 3); ctx.fill();
      }
    });
    /* central clock tower silhouette behind the square clock */
    ctx.fillStyle = shade('#5d4a63', 1 - hour.dark * 0.35); ctx.fillRect(262, 58, 76, 242);
    ctx.beginPath(); ctx.moveTo(254, 62); ctx.lineTo(300, 14); ctx.lineTo(346, 62); ctx.closePath();
    fillStroke(ctx, shade('#41324a', 1 - hour.dark * 0.3));
    /* stall awnings */
    [[36, '#c94f4f'], [404, '#2e7f86']].forEach(function (st) {
      var x = st[0];
      ctx.fillStyle = shade('#6b4e3a', 1 - hour.dark * 0.35); ctx.fillRect(x, 300, 160, 76);
      for (var i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? CREAM : st[1];
        ctx.beginPath();
        ctx.moveTo(x - 8 + i * 29, 300); ctx.lineTo(x + 6 + i * 29, 262); ctx.lineTo(x + 35 + i * 29, 262); ctx.lineTo(x + 21 + i * 29, 300);
        ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke();
      }
      line(ctx, x + 4, 300, x + 4, 376, WOOD_D, 5); line(ctx, x + 156, 300, x + 156, 376, WOOD_D, 5);
    });
    /* cobbles */
    ctx.fillStyle = grad(ctx, 376, H, shade('#5d5670', 1 - hour.dark * 0.4), shade('#3c3750', 1 - hour.dark * 0.4));
    ctx.fillRect(0, 376, W, H - 376);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 2;
    for (var cx = 26; cx < W; cx += 52) { ctx.beginPath(); ctx.arc(cx, 414, 24, 0, Math.PI); ctx.stroke(); }
    line(ctx, 0, 376, W, 376, GOLD, 3);
  }

  var ARCH = {
    workshop: archWorkshop, station: archStation, gearhall: archGearHall,
    observatory: archObservatory, harbor: archHarbor, market: archMarket
  };

  /* ---------------- prop painters ----------------
     Each painter draws centred on (0,0) at scale 1; renderPanel translates
     and scales. p = {c colour, v variant, n count, on lit, flip, a angle}. */

  function paintClockFace(ctx, p, r) {
    circle(ctx, 0, 0, r); fillStroke(ctx, CREAM);
    circle(ctx, 0, 0, r * 0.86);
    ctx.strokeStyle = 'rgba(24,18,44,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, big = i % 3 === 0;
      line(ctx, Math.sin(a) * r * 0.72, -Math.cos(a) * r * 0.72,
        Math.sin(a) * r * (big ? 0.84 : 0.8), -Math.cos(a) * r * (big ? 0.84 : 0.8),
        '#2c2440', big ? 3.4 : 1.8);
    }
    var hourA = (p.v % 12) * Math.PI / 6, minA = ((p.v * 5 + 7) % 12) * Math.PI / 6;
    line(ctx, 0, 0, Math.sin(hourA) * r * 0.5, -Math.cos(hourA) * r * 0.5, '#2c2440', 4.6);
    line(ctx, 0, 0, Math.sin(minA) * r * 0.76, -Math.cos(minA) * r * 0.76, '#2c2440', 3);
    circle(ctx, 0, 0, r * 0.1); fillStroke(ctx, GOLD);
  }

  var PAINTERS = {
    wallClock: function (ctx, p) {
      circle(ctx, 0, 0, 30); fillStroke(ctx, p.c);
      paintClockFace(ctx, p, 25);
    },
    bigClock: function (ctx, p) {
      circle(ctx, 0, 0, 34); fillStroke(ctx, BRASS);
      circle(ctx, 0, 0, 30); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
      paintClockFace(ctx, p, 27);
    },
    pendulumClock: function (ctx, p) {
      rr(ctx, -24, -64, 48, 128, 8); fillStroke(ctx, WOOD);
      rr(ctx, -17, -58, 34, 52, 6); fillStroke(ctx, shade(p.c, 0.8));
      ctx.save(); ctx.translate(0, -32); paintClockFace(ctx, p, 15); ctx.restore();
      rr(ctx, -14, 2, 28, 52, 5); fillStroke(ctx, 'rgba(200,225,245,0.35)');
      var sway = Math.sin(p.a * 3) * 9;
      line(ctx, 0, 4, sway, 40, BRASS, 3);
      circle(ctx, sway, 46, 9); fillStroke(ctx, GOLD);
      ctx.fillStyle = WOOD_D; ctx.fillRect(-28, 60, 56, 7);
    },
    gear: function (ctx, p) {
      var teeth = 6 + p.n * 2, r = 26;
      ctx.save(); ctx.rotate(p.v * 0.35);
      ctx.beginPath();
      for (var i = 0; i < teeth; i++) {
        var a0 = (i / teeth) * Math.PI * 2, step = Math.PI * 2 / teeth;
        var pts = [[a0, r], [a0 + step * 0.32, r], [a0 + step * 0.45, r * 1.24], [a0 + step * 0.78, r * 1.24], [a0 + step * 0.9, r]];
        pts.forEach(function (pt, j) {
          var x = Math.cos(pt[0]) * pt[1], y = Math.sin(pt[0]) * pt[1];
          if (i === 0 && j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
      }
      ctx.closePath(); fillStroke(ctx, p.c);
      circle(ctx, 0, 0, r * 0.62); fillStroke(ctx, shade(p.c, 0.72));
      for (var k = 0; k < 4; k++) {
        var a = k * Math.PI / 2 + 0.4;
        circle(ctx, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.15);
        fillStroke(ctx, 'rgba(20,16,40,0.55)');
      }
      circle(ctx, 0, 0, r * 0.2); fillStroke(ctx, BRASS);
      ctx.restore();
    },
    lantern: function (ctx, p, hour) {
      line(ctx, 0, -34, 0, -20, IRON, 2.5);
      ctx.beginPath(); ctx.moveTo(-13, -12); ctx.lineTo(0, -22); ctx.lineTo(13, -12); ctx.closePath();
      fillStroke(ctx, p.c);
      rr(ctx, -11, -12, 22, 30, 4);
      fillStroke(ctx, p.on ? '#ffd97a' : 'rgba(160,175,200,0.5)');
      if (p.on) { circle(ctx, 0, 3, 6); ctx.fillStyle = '#fff3c4'; ctx.fill(); }
      line(ctx, -11, 3, 11, 3, OUT, 1.6); line(ctx, 0, -12, 0, 18, OUT, 1.6);
      rr(ctx, -13, 18, 26, 5, 2); fillStroke(ctx, p.c);
    },
    lampPost: function (ctx, p) {
      line(ctx, 0, 52, 0, -30, IRON, 5);
      ctx.beginPath(); ctx.moveTo(-14, 54); ctx.lineTo(14, 54); ctx.lineTo(8, 42); ctx.lineTo(-8, 42); ctx.closePath();
      fillStroke(ctx, IRON);
      circle(ctx, 0, -40, 15); fillStroke(ctx, p.on ? '#ffd97a' : 'rgba(160,175,200,0.55)');
      if (p.on) { circle(ctx, 0, -40, 7); ctx.fillStyle = '#fff3c4'; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-17, -50); ctx.lineTo(0, -64); ctx.lineTo(17, -50); ctx.closePath();
      fillStroke(ctx, p.c);
    },
    tableLamp: function (ctx, p) {
      ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(-11, -34); ctx.lineTo(11, -34); ctx.lineTo(20, -6); ctx.closePath();
      fillStroke(ctx, p.on ? shade(p.c, 1.25) : p.c);
      if (p.on) { ctx.fillStyle = 'rgba(255,230,160,0.85)'; ctx.beginPath(); ctx.ellipse(0, -4, 17, 4.5, 0, 0, Math.PI * 2); ctx.fill(); }
      line(ctx, 0, -6, 0, 16, IRON, 4);
      ctx.beginPath(); ctx.ellipse(0, 20, 15, 5, 0, 0, Math.PI * 2); fillStroke(ctx, p.c);
    },
    candle: function (ctx, p) {
      rr(ctx, -7, -4, 14, 30, 3); fillStroke(ctx, CREAM);
      ctx.fillStyle = shade(p.c, 1); rr(ctx, -7, 12, 14, 6, 2); ctx.fill();
      if (p.on) {
        ctx.beginPath(); ctx.ellipse(0, -14, 5.5, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ffb84c'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, -11, 2.6, 5.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#fff3c4'; ctx.fill();
      } else {
        line(ctx, 0, -4, 3, -12, 'rgba(120,120,140,0.8)', 2);
      }
      ctx.beginPath(); ctx.ellipse(0, 28, 14, 4.5, 0, 0, Math.PI * 2); fillStroke(ctx, BRASS);
    },
    windowLit: function (ctx, p) {
      rr(ctx, -19, -27, 38, 54, 5); fillStroke(ctx, WOOD_D);
      rr(ctx, -14, -22, 28, 44, 3);
      fillStroke(ctx, p.on ? '#ffce6b' : 'rgba(140,165,195,0.75)');
      line(ctx, 0, -22, 0, 22, WOOD_D, 3.4); line(ctx, -14, 0, 14, 0, WOOD_D, 3.4);
      if (p.on) { ctx.fillStyle = 'rgba(255,243,196,0.8)'; ctx.fillRect(-12, -20, 10, 18); }
    },
    roundWindow: function (ctx, p, hour) {
      /* Frame ring carries p.c: 'recolor' was a zero-pixel change before. */
      circle(ctx, 0, 0, 27); fillStroke(ctx, p.c);
      circle(ctx, 0, 0, 21);
      fillStroke(ctx, p.on ? grad(ctx, -21, 21, hour.sky[0], hour.sky[1]) : 'rgba(140,165,195,0.8)');
      line(ctx, -21, 0, 21, 0, WOOD_D, 3.4); line(ctx, 0, -21, 0, 21, WOOD_D, 3.4);
      if (p.on && hour.dark > 0.5) { ctx.fillStyle = '#fff'; circle(ctx, 8, -9, 2.4); ctx.fill(); circle(ctx, -11, 7, 2); ctx.fill(); }
    },
    shelfJars: function (ctx, p) {
      line(ctx, -38, 26, 38, 26, WOOD_D, 6);
      var cols = [p.c, TEAL, GOLD, '#c94f86', '#4f9d69', '#4f7fc9'];
      var step = 68 / p.n, jw = Math.min(18, step - 2.5);
      for (var i = 0; i < p.n; i++) {
        var x = -34 + step * (i + 0.5);
        var h = 26 + ((i * 7 + p.v) % 3) * 7;
        rr(ctx, x - jw / 2, 23 - h, jw, h, 5); fillStroke(ctx, cols[i % cols.length]);
        rr(ctx, x - jw / 3, 20 - h, jw * 0.66, 6, 2); fillStroke(ctx, WOOD_D);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - jw / 2 + 2.4, 26 - h, 3.4, h - 8);
      }
    },
    shelfBooks: function (ctx, p) {
      line(ctx, -38, 26, 38, 26, WOOD_D, 6);
      var cols = [p.c, '#c94f4f', TEAL, GOLD, '#7a5fb0', '#4f9d69', '#d97b3f'];
      var count = p.n + 2, bw = 68 / count - 2.2, x = -34;
      for (var i = 0; i < count; i++) {
        var h = 30 + ((i * 11 + p.v) % 4) * 5;
        rr(ctx, x, 23 - h, bw, h, 2); fillStroke(ctx, cols[i % cols.length]);
        line(ctx, x + 2, 30 - h, x + bw - 2, 30 - h, 'rgba(255,255,255,0.5)', 2);
        x += bw + 2.2;
      }
    },
    banner: function (ctx, p) {
      ctx.beginPath(); ctx.moveTo(-52, -14); ctx.quadraticCurveTo(0, 8, 52, -14);
      ctx.strokeStyle = 'rgba(243,234,216,0.75)'; ctx.lineWidth = 2.4; ctx.stroke();
      var cols = [p.c, GOLD, TEAL, '#c94f86', '#4f9d69', '#d97b3f', '#4f7fc9', '#c94f4f'];
      for (var i = 0; i < p.n + 2; i++) {
        var t = (i + 0.5) / (p.n + 2);
        var x = -52 + t * 104, y = -14 + Math.sin(t * Math.PI) * 15;
        var hw = Math.min(8.5, 50 / (p.n + 2));
        ctx.beginPath(); ctx.moveTo(x - hw, y); ctx.lineTo(x + hw, y); ctx.lineTo(x, y + 19); ctx.closePath();
        fillStroke(ctx, cols[i % cols.length]);
      }
    },
    flag: function (ctx, p) {
      line(ctx, 0, 26, 0, -28, IRON, 3.4);
      circle(ctx, 0, -30, 4); fillStroke(ctx, GOLD);
      var d = p.flip ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(0, -27);
      ctx.quadraticCurveTo(d * 17, -33, d * 33, -24);
      ctx.quadraticCurveTo(d * 17, -17, 0, -12);
      ctx.closePath(); fillStroke(ctx, p.c);
      circle(ctx, d * 13, -21, 4.6); ctx.fillStyle = CREAM; ctx.fill();
    },
    sign: function (ctx, p) {
      line(ctx, 0, 34, 0, -8, WOOD_D, 5);
      var d = p.flip ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(d * -30, -30); ctx.lineTo(d * 20, -30); ctx.lineTo(d * 34, -17);
      ctx.lineTo(d * 20, -4); ctx.lineTo(d * -30, -4); ctx.closePath();
      fillStroke(ctx, p.c);
      circle(ctx, d * -14, -17, 8); fillStroke(ctx, CREAM);
      line(ctx, d * -14, -17, d * -14, -23, '#2c2440', 2.2);
      line(ctx, d * -14, -17, d * -9, -14, '#2c2440', 2.2);
      line(ctx, d * 0, -17, d * 16, -17, CREAM, 3.4);
    },
    portrait: function (ctx, p) {
      rr(ctx, -23, -29, 46, 58, 4); fillStroke(ctx, BRASS);
      rr(ctx, -17, -23, 34, 46, 3); fillStroke(ctx, shade(p.c, 0.75));
      circle(ctx, 0, -8, 9); fillStroke(ctx, '#e8c39a');
      ctx.beginPath(); ctx.arc(0, 23, 13, Math.PI, 0); ctx.closePath(); fillStroke(ctx, p.c);
      ctx.beginPath(); ctx.arc(0, -11, 10, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#3a2c22');
    },
    hourglass: function (ctx, p) {
      /* Caps + sand carry p.c so a 'recolor' mutation is plainly visible
         (previously fixed WOOD/GOLD made recolor a zero-pixel change). */
      ctx.save(); if (p.flip) ctx.rotate(Math.PI);
      rr(ctx, -15, -26, 30, 6, 3); fillStroke(ctx, shade(p.c, 0.72));
      rr(ctx, -15, 20, 30, 6, 3); fillStroke(ctx, shade(p.c, 0.72));
      ctx.beginPath();
      ctx.moveTo(-12, -20); ctx.quadraticCurveTo(-3, -4, -12, 20);
      ctx.lineTo(12, 20); ctx.quadraticCurveTo(3, -4, 12, -20); ctx.closePath();
      fillStroke(ctx, 'rgba(205,232,248,0.55)');
      ctx.beginPath(); ctx.moveTo(-8, -17); ctx.lineTo(8, -17); ctx.lineTo(0, -3); ctx.closePath();
      ctx.fillStyle = p.c; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-9, 19); ctx.lineTo(0, 8); ctx.lineTo(9, 19); ctx.closePath();
      ctx.fillStyle = p.c; ctx.fill();
      ctx.restore();
    },
    teapot: function (ctx, p) {
      ctx.beginPath(); ctx.ellipse(0, 6, 21, 16, 0, 0, Math.PI * 2); fillStroke(ctx, p.c);
      ctx.beginPath(); ctx.moveTo(17, 0); ctx.quadraticCurveTo(32, -8, 30, -16); ctx.quadraticCurveTo(22, -12, 15, -6); ctx.closePath();
      fillStroke(ctx, shade(p.c, 0.85));
      ctx.beginPath(); ctx.arc(-21, 2, 9, Math.PI * 0.5, Math.PI * 1.55); ctx.strokeStyle = shade(p.c, 0.8); ctx.lineWidth = 5; ctx.stroke();
      rr(ctx, -9, -14, 18, 7, 3); fillStroke(ctx, shade(p.c, 0.8));
      circle(ctx, 0, -17, 4.4); fillStroke(ctx, GOLD);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(28, -22); ctx.quadraticCurveTo(33, -30, 28, -37); ctx.stroke();
    },
    plant: function (ctx, p) {
      ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(14, 8); ctx.lineTo(10, 30); ctx.lineTo(-10, 30); ctx.closePath();
      fillStroke(ctx, p.c);
      rr(ctx, -16, 2, 32, 9, 3); fillStroke(ctx, shade(p.c, 0.8));
      for (var i = 0; i < 6; i++) {
        var a = -Math.PI / 2 + (i - 2.5) * 0.42;
        var ex = Math.cos(a) * 26, ey = 2 + Math.sin(a) * 30;
        ctx.beginPath(); ctx.moveTo(0, 4);
        ctx.quadraticCurveTo(Math.cos(a) * 16, 2 + Math.sin(a) * 18, ex, ey);
        ctx.quadraticCurveTo(Math.cos(a + 0.35) * 14, 2 + Math.sin(a + 0.35) * 16, 0, 4);
        ctx.closePath(); fillStroke(ctx, i % 2 ? '#3f8a54' : '#4f9d69');
      }
      circle(ctx, 0, -16, 5); fillStroke(ctx, '#e87a9a');
    },
    cat: function (ctx, p) {
      var d = p.flip ? -1 : 1;
      ctx.save(); ctx.scale(d, 1);
      ctx.beginPath(); ctx.ellipse(0, 8, 20, 12, 0, 0, Math.PI * 2); fillStroke(ctx, p.c);
      circle(ctx, 17, -4, 11); fillStroke(ctx, p.c);
      [[9, -12], [22, -13]].forEach(function (e) {
        ctx.beginPath(); ctx.moveTo(e[0] - 5, e[1] + 5); ctx.lineTo(e[0], e[1] - 6); ctx.lineTo(e[0] + 6, e[1] + 5); ctx.closePath();
        fillStroke(ctx, p.c);
      });
      ctx.beginPath(); ctx.moveTo(-18, 6); ctx.quadraticCurveTo(-32, -4, -27, -18);
      ctx.strokeStyle = shade(p.c, 0.85); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
      circle(ctx, 20, -6, 1.9); ctx.fillStyle = '#1c1830'; ctx.fill();
      line(ctx, 26, -1, 33, -3, 'rgba(255,255,255,0.7)', 1.4);
      line(ctx, 26, 1, 33, 2, 'rgba(255,255,255,0.7)', 1.4);
      ctx.restore();
    },
    owl: function (ctx, p) {
      var d = p.flip ? -1 : 1;
      ctx.save(); ctx.scale(d, 1);
      ctx.beginPath(); ctx.ellipse(0, 2, 16, 21, 0, 0, Math.PI * 2); fillStroke(ctx, p.c);
      ctx.beginPath(); ctx.ellipse(0, 9, 10, 13, 0, 0, Math.PI * 2); fillStroke(ctx, shade(p.c, 1.35));
      [[-11, -17], [11, -17]].forEach(function (e) {
        ctx.beginPath(); ctx.moveTo(e[0] - 5, e[1] + 6); ctx.lineTo(e[0], e[1] - 6); ctx.lineTo(e[0] + 6, e[1] + 6); ctx.closePath();
        fillStroke(ctx, shade(p.c, 0.85));
      });
      [-7, 7].forEach(function (ex) {
        circle(ctx, ex, -9, 6); fillStroke(ctx, '#fff');
        circle(ctx, ex + 1.6, -9, 2.8); ctx.fillStyle = '#1c1830'; ctx.fill();
      });
      ctx.beginPath(); ctx.moveTo(-3.4, -2); ctx.lineTo(3.4, -2); ctx.lineTo(0, 3); ctx.closePath();
      fillStroke(ctx, GOLD);
      line(ctx, -7, 23, -7, 27, GOLD, 2.6); line(ctx, 7, 23, 7, 27, GOLD, 2.6);
      ctx.restore();
    },
    bird: function (ctx, p) {
      var d = p.flip ? -1 : 1;
      ctx.save(); ctx.scale(d, 1);
      ctx.beginPath(); ctx.ellipse(0, 2, 15, 9, -0.25, 0, Math.PI * 2); fillStroke(ctx, p.c);
      circle(ctx, 13, -5, 7.4); fillStroke(ctx, shade(p.c, 1.15));
      ctx.beginPath(); ctx.moveTo(19, -6); ctx.lineTo(28, -3.4); ctx.lineTo(19, -1); ctx.closePath();
      fillStroke(ctx, GOLD);
      ctx.beginPath(); ctx.ellipse(-2, 0, 10, 5.4, -0.5, 0, Math.PI * 2); fillStroke(ctx, shade(p.c, 0.75));
      ctx.beginPath(); ctx.moveTo(-13, 4); ctx.lineTo(-25, 10); ctx.lineTo(-12, 10); ctx.closePath();
      fillStroke(ctx, shade(p.c, 0.85));
      circle(ctx, 15, -7, 1.8); ctx.fillStyle = '#1c1830'; ctx.fill();
      ctx.restore();
    },
    key: function (ctx, p) {
      /* Whole key carries p.c so a 'recolor' mutation is plainly visible
         (previously fixed GOLD made recolor a zero-pixel change). */
      ctx.save(); ctx.rotate(p.flip ? 2.5 : 0.7);
      circle(ctx, 0, -13, 10); ctx.strokeStyle = p.c; ctx.lineWidth = 5.4; ctx.stroke();
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.4;
      circle(ctx, 0, -13, 12.6); ctx.stroke(); circle(ctx, 0, -13, 7.4); ctx.stroke();
      line(ctx, 0, -3, 0, 24, p.c, 5.4);
      line(ctx, 0, 15, 10, 15, p.c, 5);
      line(ctx, 0, 23, 8, 23, p.c, 5);
      ctx.restore();
    },
    stool: function (ctx, p) {
      ctx.beginPath(); ctx.ellipse(0, -12, 23, 8, 0, 0, Math.PI * 2); fillStroke(ctx, p.c);
      line(ctx, -15, -8, -19, 24, WOOD_D, 5); line(ctx, 15, -8, 19, 24, WOOD_D, 5);
      line(ctx, 0, -6, 0, 24, WOOD_D, 5);
      line(ctx, -17, 12, 17, 12, WOOD_D, 3.4);
    },
    crate: function (ctx, p) {
      rr(ctx, -24, -22, 48, 46, 3); fillStroke(ctx, shade('#a4713f', 1));
      ctx.strokeStyle = WOOD_D; ctx.lineWidth = 3.4;
      ctx.strokeRect(-24, -22, 48, 46);
      line(ctx, -24, -22, 24, 24, WOOD_D, 3); line(ctx, 24, -22, -24, 24, WOOD_D, 3);
      ctx.fillStyle = p.c; rr(ctx, -24, -22, 48, 9, 3); ctx.fill();
    },
    barrel: function (ctx, p) {
      ctx.beginPath();
      ctx.moveTo(-17, -26); ctx.quadraticCurveTo(-24, 0, -17, 26);
      ctx.lineTo(17, 26); ctx.quadraticCurveTo(24, 0, 17, -26); ctx.closePath();
      fillStroke(ctx, shade('#8a5a34', 1));
      ctx.beginPath(); ctx.ellipse(0, -26, 17, 5.4, 0, 0, Math.PI * 2); fillStroke(ctx, '#a4713f');
      [-13, 0, 13].forEach(function (y) {
        ctx.beginPath(); ctx.ellipse(0, y, 21.5 - Math.abs(y) * 0.18, 5, 0, 0, Math.PI);
        ctx.strokeStyle = p.c; ctx.lineWidth = 4.4; ctx.stroke();
      });
    },
    bench: function (ctx, p) {
      rr(ctx, -38, -22, 76, 9, 3); fillStroke(ctx, p.c);
      rr(ctx, -38, -8, 76, 8, 3); fillStroke(ctx, shade(p.c, 0.85));
      rr(ctx, -40, 8, 80, 9, 3); fillStroke(ctx, WOOD);
      line(ctx, -32, 17, -32, 34, IRON, 5); line(ctx, 32, 17, 32, 34, IRON, 5);
      line(ctx, -34, -22, -34, 8, IRON, 4); line(ctx, 34, -22, 34, 8, IRON, 4);
    },
    suitcase: function (ctx, p) {
      rr(ctx, -26, -14, 52, 38, 6); fillStroke(ctx, p.c);
      line(ctx, -26, 5, 26, 5, shade(p.c, 0.7), 4);
      rr(ctx, -9, -24, 18, 11, 5); ctx.strokeStyle = WOOD_D; ctx.lineWidth = 4; ctx.stroke();
      [-16, 16].forEach(function (x) { ctx.fillStyle = GOLD; rr(ctx, x - 4, 0, 8, 10, 2); ctx.fill(); });
      circle(ctx, 12, -6, 5); ctx.fillStyle = CREAM; ctx.fill();
    },
    pendulum: function (ctx, p) {
      line(ctx, -30, -52, 30, -52, WOOD_D, 7);
      var bx = Math.sin(p.a) * 44, by = -52 + Math.cos(p.a) * 96;
      line(ctx, 0, -52, bx, by, BRASS, 4);
      circle(ctx, bx, by + 8, 17); fillStroke(ctx, GOLD);
      circle(ctx, bx, by + 8, 10); ctx.strokeStyle = 'rgba(24,18,44,0.35)'; ctx.lineWidth = 2; ctx.stroke();
      circle(ctx, 0, -52, 6); fillStroke(ctx, IRON);
    },
    valve: function (ctx, p) {
      line(ctx, 0, 26, 0, 4, IRON, 8);
      ctx.save(); ctx.rotate(p.v * 0.5);
      circle(ctx, 0, -8, 19); ctx.strokeStyle = p.c; ctx.lineWidth = 6; ctx.stroke();
      for (var i = 0; i < 3; i++) {
        var a = i * Math.PI * 2 / 3;
        line(ctx, 0, -8, Math.cos(a) * 18, -8 + Math.sin(a) * 18, p.c, 5);
      }
      ctx.restore();
      circle(ctx, 0, -8, 5.4); fillStroke(ctx, IRON);
    },
    telescope: function (ctx, p) {
      ctx.save(); ctx.rotate(-0.5 + p.a * 0.35);
      rr(ctx, -46, -11, 92, 22, 9); fillStroke(ctx, BRASS);
      rr(ctx, 30, -14, 20, 28, 6); fillStroke(ctx, p.c);
      rr(ctx, -54, -7, 12, 14, 4); fillStroke(ctx, IRON);
      circle(ctx, 50, 0, 8); fillStroke(ctx, '#bfe6f5');
      ctx.restore();
      line(ctx, 0, 8, -26, 52, WOOD_D, 5.4);
      line(ctx, 0, 8, 26, 52, WOOD_D, 5.4);
      line(ctx, 0, 8, 2, 54, WOOD_D, 5.4);
      circle(ctx, 0, 6, 7); fillStroke(ctx, IRON);
    },
    globe: function (ctx, p) {
      ctx.save(); ctx.rotate(0.41);
      circle(ctx, 0, -8, 27); fillStroke(ctx, '#4f7fc9');
      ctx.fillStyle = p.c;
      [[-12, -20, 11], [10, -26, 8], [4, -2, 12], [-16, 4, 8], [16, 10, 7]].forEach(function (b) {
        ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[2] * 0.66, 0.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.beginPath(); ctx.ellipse(0, -8, 27, 9, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.arc(0, -8, 32, Math.PI * 0.15, Math.PI * 0.95);
      ctx.strokeStyle = BRASS; ctx.lineWidth = 3.4; ctx.stroke();
      line(ctx, 0, 22, 0, 32, WOOD_D, 5);
      ctx.beginPath(); ctx.ellipse(0, 36, 19, 5.4, 0, 0, Math.PI * 2); fillStroke(ctx, WOOD);
    },
    boat: function (ctx, p) {
      ctx.beginPath();
      ctx.moveTo(-42, 8); ctx.lineTo(42, 8); ctx.lineTo(30, 26); ctx.lineTo(-28, 26); ctx.closePath();
      fillStroke(ctx, p.c);
      line(ctx, -42, 8, 42, 8, WOOD_D, 4);
      line(ctx, 0, 8, 0, -44, WOOD_D, 4);
      ctx.beginPath(); ctx.moveTo(3, -42); ctx.lineTo(3, 2); ctx.lineTo(30, 2); ctx.closePath();
      fillStroke(ctx, CREAM);
      ctx.beginPath(); ctx.moveTo(-3, -34); ctx.lineTo(-3, 2); ctx.lineTo(-24, 2); ctx.closePath();
      fillStroke(ctx, shade(p.c, 1.3));
      ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(15, -39); ctx.lineTo(0, -34); ctx.closePath();
      fillStroke(ctx, '#c94f4f');
    },
    anchor: function (ctx, p) {
      ctx.strokeStyle = IRON; ctx.lineWidth = 6; ctx.lineCap = 'round';
      circle(ctx, 0, -24, 7); ctx.stroke();
      line(ctx, 0, -17, 0, 24, IRON, 6);
      line(ctx, -15, -8, 15, -8, IRON, 5.4);
      ctx.beginPath(); ctx.arc(0, 2, 21, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
      [[-21, 8], [21, 8]].forEach(function (f) {
        ctx.beginPath(); ctx.moveTo(f[0], f[1] - 9); ctx.lineTo(f[0] + (f[0] < 0 ? -7 : 7), f[1] + 3); ctx.lineTo(f[0] + (f[0] < 0 ? 6 : -6), f[1] + 4); ctx.closePath();
        fillStroke(ctx, IRON);
      });
    },
    lifeRing: function (ctx, p) {
      circle(ctx, 0, 0, 21); fillStroke(ctx, CREAM);
      for (var i = 0; i < 4; i++) {
        var a = i * Math.PI / 2 + 0.4;
        ctx.save(); ctx.rotate(a);
        rr(ctx, -7, -23, 14, 13, 3); fillStroke(ctx, p.c);
        ctx.restore();
      }
      circle(ctx, 0, 0, 10.5); fillStroke(ctx, 'rgba(46,107,134,0.9)');
    },
    sun: function (ctx, p) {
      ctx.save(); ctx.rotate(p.v * 0.2);
      ctx.strokeStyle = '#ffb84c'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        line(ctx, Math.cos(a) * 24, Math.sin(a) * 24, Math.cos(a) * 33, Math.sin(a) * 33, '#ffb84c', 4.4);
      }
      ctx.restore();
      circle(ctx, 0, 0, 21); fillStroke(ctx, p.c === '#e8b64c' ? '#ffd97a' : shade(p.c, 1.35));
      circle(ctx, -6, -6, 6); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    },
    moon: function (ctx, p) {
      circle(ctx, 0, 0, 23); fillStroke(ctx, '#f2ecd8');
      var phase = (p.v % 12) / 12; /* 0 full .. 0.5 new .. 1 full */
      var k = Math.cos(phase * Math.PI * 2);
      ctx.save();
      circle(ctx, 0, 0, 23); ctx.clip();
      ctx.fillStyle = 'rgba(26,30,64,0.92)';
      ctx.beginPath(); ctx.ellipse(k * 23, 0, 23, 23, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      circle(ctx, -8, 7, 4); ctx.fillStyle = 'rgba(180,170,150,0.5)'; ctx.fill();
      circle(ctx, 6, -10, 3); ctx.fill();
    },
    cloud: function (ctx, p, hour) {
      var base = hour.id === 'storm' ? '#525d6e' : 'rgba(255,255,255,0.92)';
      ctx.fillStyle = base;
      [[-24, 6, 17], [0, -6, 23], [25, 6, 18], [2, 10, 20]].forEach(function (b) {
        circle(ctx, b[0], b[1], b[2]); ctx.fill();
      });
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, -6, 23, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      if (hour.id === 'storm') {
        ctx.strokeStyle = 'rgba(190,215,240,0.8)'; ctx.lineWidth = 2.4;
        [-20, -4, 12, 26].forEach(function (x) { line(ctx, x, 22, x - 6, 38, 'rgba(190,215,240,0.8)', 2.4); });
      }
    },
    stars: function (ctx, p) {
      var rng = new MCA.Rng(5000 + p.id * 131 + p.v);
      for (var i = 0; i < 4 + p.n * 3; i++) {
        var x = rng.float(-42, 42), y = rng.float(-26, 26), r = rng.float(1.6, 3.6);
        ctx.fillStyle = i % 4 === 0 ? GOLD : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(x, y - r * 2); ctx.lineTo(x + r * 0.6, y - r * 0.6); ctx.lineTo(x + r * 2, y);
        ctx.lineTo(x + r * 0.6, y + r * 0.6); ctx.lineTo(x, y + r * 2); ctx.lineTo(x - r * 0.6, y + r * 0.6);
        ctx.lineTo(x - r * 2, y); ctx.lineTo(x - r * 0.6, y - r * 0.6); ctx.closePath(); ctx.fill();
      }
    },
    firework: function (ctx, p) {
      for (var i = 0; i < 10 + p.n * 2; i++) {
        var a = (i / (10 + p.n * 2)) * Math.PI * 2;
        var r1 = 10, r2 = 26 + (i % 3) * 6;
        line(ctx, Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2,
          i % 2 ? p.c : GOLD, 3);
        circle(ctx, Math.cos(a) * (r2 + 4), Math.sin(a) * (r2 + 4), 2.6);
        ctx.fillStyle = i % 2 ? GOLD : p.c; ctx.fill();
      }
      circle(ctx, 0, 0, 4.4); ctx.fillStyle = '#fff'; ctx.fill();
    }
  };

  var CELESTIAL_TYPES = { sun: 1, moon: 1, cloud: 1, stars: 1, firework: 1 };
  var GLOW_TYPES = { lantern: 1, lampPost: 1, tableLamp: 1, candle: 1, windowLit: 1 };

  /* Draw one full panel. opts: { mirror:boolean } */
  function renderPanel(ctx, scene, props, opts) {
    opts = opts || {};
    var hour = scene.meta.hour;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (opts.mirror) { ctx.translate(W, 0); ctx.scale(-1, 1); }

    /* sky (interiors paint over it with walls) */
    ctx.fillStyle = grad(ctx, 0, H, hour.sky[0], hour.sky[1]);
    ctx.fillRect(0, 0, W, H);
    if (hour.dark > 0.55 && !scene.meta.location.interior) {
      var srng = new MCA.Rng(777 + scene.meta.index);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (var i = 0; i < 46; i++) {
        var sx = srng.float(4, W - 4), sy = srng.float(4, 240);
        ctx.globalAlpha = srng.float(0.25, 0.9);
        circle(ctx, sx, sy, srng.float(0.8, 1.9)); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    ARCH[scene.meta.location.id](ctx, hour);

    var sorted = props.slice().sort(function (a, b) {
      var ca = CELESTIAL_TYPES[a.type] ? 0 : 1, cb = CELESTIAL_TYPES[b.type] ? 0 : 1;
      if (ca !== cb) return ca - cb;
      return a.y - b.y;
    });
    sorted.forEach(function (p) {
      var paint = PAINTERS[p.type];
      if (!paint) return;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(p.s, p.s);
      paint(ctx, p, hour);
      ctx.restore();
    });

    /* warm light pools around lit props after dark */
    if (hour.dark > 0.25) {
      ctx.globalCompositeOperation = 'lighter';
      props.forEach(function (p) {
        if (!GLOW_TYPES[p.type] || !p.on) return;
        var r = 74 * p.s;
        var g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, r);
        g.addColorStop(0, 'rgba(255,196,92,' + (0.30 * hour.dark) + ')');
        g.addColorStop(1, 'rgba(255,196,92,0)');
        ctx.fillStyle = g; circle(ctx, p.x, p.y, r); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
    }

    /* storm rain */
    if (hour.id === 'storm') {
      var rrng = new MCA.Rng(4242 + scene.meta.index);
      ctx.strokeStyle = 'rgba(190,215,240,0.4)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (var j = 0; j < 90; j++) {
        var rx = rrng.float(0, W), ry = rrng.float(0, H);
        ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15);
      }
      ctx.stroke();
    }

    /* hour tint + vignette */
    ctx.fillStyle = hour.tint; ctx.fillRect(0, 0, W, H);
    var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.86);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,24,0.34)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  /* Gold ring marker for a found difference (drawn on the fx overlay). */
  function drawMarker(ctx, x, y, r, pulse) {
    ctx.save();
    ctx.strokeStyle = 'rgba(20,14,4,0.55)'; ctx.lineWidth = 6;
    circle(ctx, x, y, r); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3.6;
    circle(ctx, x, y, r); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,243,196,0.95)'; ctx.lineWidth = 1.6;
    circle(ctx, x, y, r - 3.4); ctx.stroke();
    if (pulse > 0) {
      ctx.strokeStyle = 'rgba(255,217,122,' + (0.75 * pulse) + ')';
      ctx.lineWidth = 3;
      circle(ctx, x, y, r + (1 - pulse) * 26); ctx.stroke();
    }
    ctx.restore();
  }

  function drawMiss(ctx, x, y, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ff7a6b'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    line(ctx, x - 11, y - 11, x + 11, y + 11, '#ff7a6b', 4.4);
    line(ctx, x + 11, y - 11, x - 11, y + 11, '#ff7a6b', 4.4);
    ctx.restore();
  }

  MCA.renderPanel = renderPanel;
  MCA.drawMarker = drawMarker;
  MCA.drawMiss = drawMiss;
})(typeof window !== 'undefined' ? window : globalThis);
