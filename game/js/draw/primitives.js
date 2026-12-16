'use strict';
/* Drawing primitives shared by all three scenes. Everything is procedural
   canvas work — no images, no fonts beyond the system serif. */
var MC = window.MC || (window.MC = {});

/* Deterministic RNG so both panels share identical decoration. */
MC.rng = function (seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

MC.rr = function (ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

MC.circle = function (ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
};

MC.line = function (ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
};

/* Soft radial light glow. */
MC.glow = function (ctx, x, y, r, rgb, alpha) {
  var g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')');
  g.addColorStop(0.45, 'rgba(' + rgb + ',' + (alpha * 0.42) + ')');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
};

/* Vertical plank wall with grain streaks. */
MC.plankWall = function (ctx, w, h, top, bottom, plankW, seed) {
  var g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  var rand = MC.rng(seed);
  for (var x = 0; x < w; x += plankW) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x, 0, 2, h);
    ctx.fillStyle = 'rgba(255,225,170,0.05)'; ctx.fillRect(x + 2, 0, 2, h);
    for (var i = 0; i < 5; i++) {
      var gx = x + 4 + rand() * (plankW - 8);
      ctx.strokeStyle = 'rgba(0,0,0,' + (0.05 + rand() * 0.09) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(gx, rand() * h * 0.4);
      ctx.bezierCurveTo(gx + 3, h * 0.35, gx - 3, h * 0.65, gx + 2, h * (0.7 + rand() * 0.3));
      ctx.stroke();
    }
  }
};

/* Stone / brick courses. */
MC.brickWall = function (ctx, w, h, top, bottom, seed) {
  var g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  var rand = MC.rng(seed), bh = 34, bw = 86;
  for (var row = 0, y = 0; y < h; row++, y += bh) {
    var off = (row % 2) * (bw / 2);
    for (var x = -bw + off; x < w; x += bw) {
      var l = rand() * 0.1;
      ctx.fillStyle = 'rgba(255,205,150,' + l + ')';
      ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, bw - 2, bh - 2);
    }
  }
};

/* Wooden floor boards in perspective-ish horizontal bands. */
MC.woodFloor = function (ctx, y0, w, h, seed) {
  var g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, '#5a3d20'); g.addColorStop(1, '#33200f');
  ctx.fillStyle = g; ctx.fillRect(0, y0, w, h);
  var rand = MC.rng(seed), rows = 5;
  for (var i = 0; i <= rows; i++) {
    var y = y0 + Math.pow(i / rows, 1.35) * h;
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, y, w, 2.5);
    ctx.fillStyle = 'rgba(255,220,165,0.07)'; ctx.fillRect(0, y + 2.5, w, 2);
  }
  for (var j = 0; j < 26; j++) {
    var gx = rand() * w, gy = y0 + rand() * h;
    ctx.strokeStyle = 'rgba(0,0,0,' + (0.08 + rand() * 0.12) + ')';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 40 + rand() * 90, gy + (rand() - 0.5) * 5); ctx.stroke();
  }
};

MC.stars = function (ctx, x, y, w, h, count, seed, bright) {
  var rand = MC.rng(seed);
  for (var i = 0; i < count; i++) {
    var sx = x + rand() * w, sy = y + rand() * h, r = 0.7 + rand() * 1.7;
    ctx.fillStyle = 'rgba(255,246,220,' + (0.35 + rand() * 0.6) + ')';
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    if (bright && rand() > 0.86) {
      ctx.strokeStyle = 'rgba(255,240,200,0.55)'; ctx.lineWidth = 1.2;
      var L = 5 + rand() * 5;
      ctx.beginPath();
      ctx.moveTo(sx - L, sy); ctx.lineTo(sx + L, sy);
      ctx.moveTo(sx, sy - L); ctx.lineTo(sx, sy + L);
      ctx.stroke();
    }
  }
};

/* Big four-point sparkle star (the one that can go out). */
MC.sparkleStar = function (ctx, x, y, r) {
  MC.glow(ctx, x, y, r * 2.4, '255,240,190', 0.55);
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  MC.circle(ctx, x, y, r * 0.22, '#ffffff');
};

MC.moon = function (ctx, x, y, r) {
  MC.glow(ctx, x, y, r * 2.6, '220,232,255', 0.4);
  var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.2, x, y, r);
  g.addColorStop(0, '#fdf6dc'); g.addColorStop(1, '#d9c894');
  MC.circle(ctx, x, y, r, g);
  ctx.fillStyle = 'rgba(160,145,105,0.5)';
  MC.circle(ctx, x - r * 0.3, y + r * 0.15, r * 0.16, 'rgba(160,145,105,0.45)');
  MC.circle(ctx, x + r * 0.35, y - r * 0.3, r * 0.11, 'rgba(160,145,105,0.4)');
  MC.circle(ctx, x + r * 0.1, y + r * 0.45, r * 0.09, 'rgba(160,145,105,0.4)');
};

var ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
MC.ROMAN = ROMAN;

/* Clock face. opts: {face, rim, numeral, hour, minute, hideNumeral, hands, glass} */
MC.clockFace = function (ctx, cx, cy, r, opts) {
  opts = opts || {};
  /* rim */
  var rimG = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.3, cx, cy, r * 1.12);
  rimG.addColorStop(0, opts.rimLight || '#a87c3a');
  rimG.addColorStop(1, opts.rim || '#5e421c');
  MC.circle(ctx, cx, cy, r * 1.09, rimG);
  MC.circle(ctx, cx, cy, r * 1.0, opts.rimDark || '#3c2a10');
  /* face */
  var fg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.15, cx, cy, r);
  fg.addColorStop(0, opts.faceLight || '#fdf3d3');
  fg.addColorStop(1, opts.face || '#e8d5a4');
  MC.circle(ctx, cx, cy, r * 0.96, fg);
  /* minute ticks */
  for (var i = 0; i < 60; i++) {
    var a = (i / 60) * Math.PI * 2, big = i % 5 === 0;
    var r1 = r * (big ? 0.86 : 0.9), r2 = r * 0.94;
    MC.line(ctx, cx + Math.sin(a) * r1, cy - Math.cos(a) * r1,
      cx + Math.sin(a) * r2, cy - Math.cos(a) * r2,
      opts.tick || 'rgba(70,50,20,0.75)', big ? 3 : 1.4);
  }
  /* numerals */
  ctx.fillStyle = opts.numeral || '#4a3418';
  ctx.font = 'bold ' + Math.round(r * 0.19) + 'px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (var n = 0; n < 12; n++) {
    if (opts.hideNumeral === ROMAN[n]) continue;
    var na = (n / 12) * Math.PI * 2;
    ctx.fillText(ROMAN[n], cx + Math.sin(na) * r * 0.72, cy - Math.cos(na) * r * 0.72 + 1);
  }
  if (opts.hands !== false) {
    var hour = opts.hour == null ? 10 : opts.hour;
    var minute = opts.minute == null ? 10 : opts.minute;
    var ha = ((hour % 12) + minute / 60) / 12 * Math.PI * 2;
    var ma = (minute / 60) * Math.PI * 2;
    hand(ctx, cx, cy, ha, r * 0.52, r * 0.085, opts.hand || '#33240f');
    hand(ctx, cx, cy, ma, r * 0.78, r * 0.058, opts.hand || '#33240f');
    MC.circle(ctx, cx, cy, r * 0.075, opts.hand || '#33240f');
    MC.circle(ctx, cx, cy, r * 0.035, '#e8b64c');
  }
  if (opts.glass) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.96, 0, Math.PI * 2); ctx.clip();
    var gg = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.4, cy + r * 0.6);
    gg.addColorStop(0, 'rgba(255,255,255,0.20)');
    gg.addColorStop(0.5, 'rgba(255,255,255,0.03)');
    gg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  }
};
function hand(ctx, cx, cy, angle, len, width, color) {
  var dx = Math.sin(angle), dy = -Math.cos(angle);
  var px = Math.cos(angle), py = Math.sin(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - dx * len * 0.18, cy - dy * len * 0.18);
  ctx.lineTo(cx + px * width, cy + py * width);
  ctx.lineTo(cx + dx * len, cy + dy * len);
  ctx.lineTo(cx - px * width, cy - py * width);
  ctx.closePath(); ctx.fill();
}

/* Gear with teeth, spokes, hub and bolts. palette: {light, mid, dark} */
MC.gear = function (ctx, cx, cy, r, teeth, palette, rotation) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(rotation || 0);
  var tooth = r * 0.16, inner = r - tooth;
  var g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.2, 0, 0, r * 1.05);
  g.addColorStop(0, palette.light); g.addColorStop(0.65, palette.mid); g.addColorStop(1, palette.dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  var step = (Math.PI * 2) / teeth;
  for (var i = 0; i < teeth; i++) {
    var a = i * step;
    var pts = [[a, inner], [a + step * 0.28, inner], [a + step * 0.4, r], [a + step * 0.62, r], [a + step * 0.74, inner]];
    for (var j = 0; j < pts.length; j++) {
      var px = Math.cos(pts[j][0]) * pts[j][1], py = Math.sin(pts[j][0]) * pts[j][1];
      if (i === 0 && j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  /* rim ring */
  ctx.beginPath(); ctx.arc(0, 0, inner * 0.92, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = r * 0.07; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, inner * 0.92, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,235,200,0.18)'; ctx.lineWidth = 2; ctx.stroke();
  /* spokes */
  var spokes = r > 55 ? 6 : 5;
  ctx.fillStyle = palette.dark;
  for (var s = 0; s < spokes; s++) {
    ctx.save(); ctx.rotate((s / spokes) * Math.PI * 2 + 0.3);
    MC.rr(ctx, r * 0.16, -r * 0.075, inner * 0.72, r * 0.15, r * 0.06); ctx.fill();
    ctx.restore();
  }
  /* hub + bolts */
  var hg = ctx.createRadialGradient(-r * 0.1, -r * 0.1, 2, 0, 0, r * 0.3);
  hg.addColorStop(0, palette.light); hg.addColorStop(1, palette.dark);
  MC.circle(ctx, 0, 0, r * 0.27, hg);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.27, 0, Math.PI * 2); ctx.stroke();
  for (var b = 0; b < 6; b++) {
    var ba = (b / 6) * Math.PI * 2;
    MC.circle(ctx, Math.cos(ba) * r * 0.18, Math.sin(ba) * r * 0.18, Math.max(2.2, r * 0.035), 'rgba(20,14,8,0.85)');
    MC.circle(ctx, Math.cos(ba) * r * 0.18 - 1, Math.sin(ba) * r * 0.18 - 1, Math.max(1, r * 0.014), 'rgba(255,240,210,0.7)');
  }
  MC.circle(ctx, 0, 0, r * 0.07, '#241a10');
  ctx.restore();
};

MC.COPPER = { light: '#e8a05c', mid: '#b06a30', dark: '#6e3f18' };
MC.BRASS = { light: '#f0cd7e', mid: '#c29440', dark: '#75571f' };
MC.SILVER = { light: '#eef2f6', mid: '#aeb9c4', dark: '#5f6b78' };
MC.IRON = { light: '#8d97a3', mid: '#59636e', dark: '#2e353d' };

/* Hanging oil lamp. flameRgb like '255,180,80'. */
MC.hangingLamp = function (ctx, x, y, scale, flameRgb, glowAlpha) {
  MC.glow(ctx, x, y, 120 * scale, flameRgb, glowAlpha == null ? 0.5 : glowAlpha);
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  /* cap + handle */
  ctx.fillStyle = '#3a2c18';
  ctx.beginPath(); ctx.moveTo(-16, -26); ctx.lineTo(16, -26); ctx.lineTo(9, -40); ctx.lineTo(-9, -40); ctx.closePath(); ctx.fill();
  MC.line(ctx, 0, -40, 0, -58, '#2c2113', 4);
  /* glass */
  var g = ctx.createRadialGradient(0, 2, 2, 0, 2, 30);
  g.addColorStop(0, 'rgba(255,246,214,0.95)');
  g.addColorStop(0.55, 'rgba(' + flameRgb + ',0.75)');
  g.addColorStop(1, 'rgba(' + flameRgb + ',0.12)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-15, -26); ctx.quadraticCurveTo(-24, 4, -13, 24);
  ctx.lineTo(13, 24); ctx.quadraticCurveTo(24, 4, 15, -26);
  ctx.closePath(); ctx.fill();
  /* flame */
  ctx.fillStyle = '#fff8e2';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(8, 0, 4, 12);
  ctx.quadraticCurveTo(0, 17, -4, 12);
  ctx.quadraticCurveTo(-8, 0, 0, -16);
  ctx.fill();
  /* frame + base */
  ctx.strokeStyle = '#3a2c18'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-15, -26); ctx.quadraticCurveTo(-24, 4, -13, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(15, -26); ctx.quadraticCurveTo(24, 4, 13, 24); ctx.stroke();
  ctx.fillStyle = '#4a3719';
  MC.rr(ctx, -17, 24, 34, 10, 3); ctx.fill();
  ctx.restore();
};

/* Candle with optional flame. Base sits at (x, yBase). */
MC.candle = function (ctx, x, yBase, h, lit) {
  if (lit) MC.glow(ctx, x, yBase - h - 12, 74, '255,186,92', 0.55);
  /* holder */
  ctx.fillStyle = '#8a6a30';
  ctx.beginPath(); ctx.ellipse(x, yBase, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e5222'; ctx.fillRect(x - 5, yBase - 8, 10, 8);
  /* wax */
  var g = ctx.createLinearGradient(x - 9, 0, x + 9, 0);
  g.addColorStop(0, '#d9c9a3'); g.addColorStop(0.45, '#fbf2da'); g.addColorStop(1, '#c4ae82');
  ctx.fillStyle = g;
  MC.rr(ctx, x - 9, yBase - h, 18, h - 4, 4); ctx.fill();
  ctx.fillStyle = '#fbf2da';
  ctx.beginPath(); ctx.ellipse(x, yBase - h + 2, 9, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  /* drips */
  ctx.fillStyle = 'rgba(251,242,218,0.9)';
  MC.rr(ctx, x - 9, yBase - h + 2, 5, 16, 2.5); ctx.fill();
  MC.rr(ctx, x + 4, yBase - h + 2, 5, 11, 2.5); ctx.fill();
  MC.line(ctx, x, yBase - h, x, yBase - h - 6, '#3a2c18', 2);
  if (lit) {
    var fg = ctx.createRadialGradient(x, yBase - h - 13, 1, x, yBase - h - 13, 15);
    fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.4, '#ffd98a'); fg.addColorStop(1, 'rgba(255,140,40,0.15)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(x, yBase - h - 30);
    ctx.quadraticCurveTo(x + 8, yBase - h - 12, x + 3.5, yBase - h - 5);
    ctx.quadraticCurveTo(x, yBase - h - 2, x - 3.5, yBase - h - 5);
    ctx.quadraticCurveTo(x - 8, yBase - h - 12, x, yBase - h - 30);
    ctx.fill();
  }
};

/* One book spine. */
MC.book = function (ctx, x, yBase, w, h, color, tilt) {
  ctx.save(); ctx.translate(x + w / 2, yBase); ctx.rotate(tilt || 0);
  var g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, shade(color, -34)); g.addColorStop(0.4, color); g.addColorStop(1, shade(color, -46));
  ctx.fillStyle = g;
  MC.rr(ctx, -w / 2, -h, w, h, 2.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,222,150,0.85)';
  ctx.fillRect(-w / 2 + 2, -h + 7, w - 4, 2.4);
  ctx.fillRect(-w / 2 + 2, -14, w - 4, 2.4);
  ctx.restore();
};
function shade(hex, amt) {
  var n = parseInt(hex.slice(1), 16);
  var r = Math.max(0, Math.min(255, (n >> 16) + amt));
  var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  var b = Math.max(0, Math.min(255, (n & 255) + amt));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
MC.shade = shade;

/* Sleeping cat curled on a cushion, centre (x,y). */
MC.sleepingCat = function (ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  /* cushion */
  ctx.fillStyle = '#7a2e35';
  ctx.beginPath(); ctx.ellipse(0, 16, 56, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#93393f';
  ctx.beginPath(); ctx.ellipse(0, 12, 54, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,140,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.ellipse(0, 12, 46, 12.5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  /* body curl */
  var g = ctx.createRadialGradient(-12, -14, 6, 0, 0, 52);
  g.addColorStop(0, '#e8975a'); g.addColorStop(1, '#b45f28');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(-4, 0, 44, 27, 0, 0, Math.PI * 2); ctx.fill();
  /* stripes */
  ctx.strokeStyle = 'rgba(120,55,18,0.55)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  [-26, -10, 6].forEach(function (sx) {
    ctx.beginPath(); ctx.arc(sx, -6, 15, Math.PI * 1.15, Math.PI * 1.72); ctx.stroke();
  });
  /* tail wrapping front */
  ctx.strokeStyle = '#c46c30'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(2, 4, 38, Math.PI * 0.12, Math.PI * 0.78); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,55,18,0.6)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(2, 4, 38, Math.PI * 0.3, Math.PI * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.arc(2, 4, 38, Math.PI * 0.52, Math.PI * 0.62); ctx.stroke();
  /* head resting */
  var hg = ctx.createRadialGradient(30, -16, 4, 34, -8, 26);
  hg.addColorStop(0, '#f0a468'); hg.addColorStop(1, '#c46c30');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.ellipse(34, -8, 23, 19, 0, 0, Math.PI * 2); ctx.fill();
  /* ears */
  ctx.fillStyle = '#c46c30';
  ctx.beginPath(); ctx.moveTo(18, -22); ctx.lineTo(21, -36); ctx.lineTo(31, -25); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(40, -25); ctx.lineTo(49, -35); ctx.lineTo(52, -20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b8a0';
  ctx.beginPath(); ctx.moveTo(21, -24); ctx.lineTo(22.5, -32); ctx.lineTo(28, -25); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(43, -24); ctx.lineTo(48, -31); ctx.lineTo(49.5, -21); ctx.closePath(); ctx.fill();
  /* closed eyes + nose + whiskers */
  ctx.strokeStyle = '#5e3410'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(28, -11, 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(43, -11, 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.fillStyle = '#c95f6e';
  ctx.beginPath(); ctx.moveTo(33, -3); ctx.lineTo(39, -3); ctx.lineTo(36, 1.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,220,0.75)'; ctx.lineWidth = 1.3;
  [[52, -4, 66, -7], [52, 0, 66, 1], [20, -3, 7, -6]].forEach(function (w) {
    ctx.beginPath(); ctx.moveTo(w[0], w[1]); ctx.lineTo(w[2], w[3]); ctx.stroke();
  });
  /* paw */
  ctx.fillStyle = '#e8975a';
  ctx.beginPath(); ctx.ellipse(22, 15, 13, 7.5, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(120,55,18,0.6)'; ctx.lineWidth = 1.8;
  MC.line(ctx, 27, 10, 28, 18, 'rgba(120,55,18,0.6)', 1.8);
  MC.line(ctx, 32, 11, 33, 19, 'rgba(120,55,18,0.6)', 1.8);
  ctx.restore();
  /* Zzz */
  ctx.fillStyle = 'rgba(230,238,255,0.9)';
  ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('z', x + 50 * s, y - 42 * s);
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('z', x + 63 * s, y - 58 * s);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Z', x + 78 * s, y - 78 * s);
};

/* Owl perched, centre (x,y), height ~64*s. */
MC.owl = function (ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  var g = ctx.createRadialGradient(-8, -18, 5, 0, 0, 42);
  g.addColorStop(0, '#a9805a'); g.addColorStop(1, '#6b4a2c');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 2, 25, 33, 0, 0, Math.PI * 2); ctx.fill();
  /* belly */
  ctx.fillStyle = '#e4cda4';
  ctx.beginPath(); ctx.ellipse(0, 13, 15.5, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(120,85,45,0.65)'; ctx.lineWidth = 2;
  [-6, 2, 10, 18].forEach(function (yy) {
    ctx.beginPath(); ctx.arc(-5, yy, 5, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(5, yy, 5, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  });
  /* wings */
  ctx.fillStyle = '#7d5836';
  ctx.beginPath(); ctx.ellipse(-22, 6, 9, 24, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(22, 6, 9, 24, -0.25, 0, Math.PI * 2); ctx.fill();
  /* ear tufts */
  ctx.fillStyle = '#6b4a2c';
  ctx.beginPath(); ctx.moveTo(-20, -24); ctx.lineTo(-24, -40); ctx.lineTo(-9, -30); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(20, -24); ctx.lineTo(24, -40); ctx.lineTo(9, -30); ctx.closePath(); ctx.fill();
  /* face discs + eyes */
  ctx.fillStyle = '#efdcba';
  MC.circle(ctx, -10, -16, 11.5, '#efdcba');
  MC.circle(ctx, 10, -16, 11.5, '#efdcba');
  MC.circle(ctx, -10, -16, 6.4, '#f5a623');
  MC.circle(ctx, 10, -16, 6.4, '#f5a623');
  MC.circle(ctx, -10, -16, 3.4, '#1d1408');
  MC.circle(ctx, 10, -16, 3.4, '#1d1408');
  MC.circle(ctx, -11.5, -18, 1.4, '#ffffff');
  MC.circle(ctx, 8.5, -18, 1.4, '#ffffff');
  /* beak */
  ctx.fillStyle = '#d9822b';
  ctx.beginPath(); ctx.moveTo(-4.5, -8); ctx.lineTo(4.5, -8); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill();
  /* feet */
  ctx.strokeStyle = '#d9822b'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  [-11, 11].forEach(function (fx) {
    ctx.beginPath();
    ctx.moveTo(fx, 33); ctx.lineTo(fx - 6, 39);
    ctx.moveTo(fx, 33); ctx.lineTo(fx, 40);
    ctx.moveTo(fx, 33); ctx.lineTo(fx + 6, 39);
    ctx.stroke();
  });
  ctx.restore();
};

/* Pigeon standing, centre (x,y). */
MC.pigeon = function (ctx, x, y, s, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale((flip ? -1 : 1) * s, s);
  /* tail */
  ctx.fillStyle = '#5d6b7d';
  ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-34, 12); ctx.lineTo(-32, 18); ctx.lineTo(-12, 12); ctx.closePath(); ctx.fill();
  /* body */
  var g = ctx.createRadialGradient(2, -10, 4, 0, 0, 30);
  g.addColorStop(0, '#aebdd0'); g.addColorStop(1, '#68788f');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 2, 24, 16.5, -0.12, 0, Math.PI * 2); ctx.fill();
  /* wing */
  ctx.fillStyle = '#7d8fa8';
  ctx.beginPath(); ctx.ellipse(-3, 3, 17, 10.5, -0.18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(40,52,70,0.65)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-16, 8); ctx.quadraticCurveTo(0, 13, 13, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-15, 2); ctx.quadraticCurveTo(0, 7, 12, 0); ctx.stroke();
  /* iridescent neck + head */
  ctx.fillStyle = '#3f8f7a';
  ctx.beginPath(); ctx.ellipse(17, -7, 9.5, 12, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d8fa8';
  MC.circle(ctx, 23, -16, 9.5, '#8b9cb4');
  MC.circle(ctx, 26, -18, 2.1, '#141a24');
  MC.circle(ctx, 26.8, -18.8, 0.8, '#ffffff');
  ctx.fillStyle = '#e0a13c';
  ctx.beginPath(); ctx.moveTo(31, -17); ctx.lineTo(40, -14.5); ctx.lineTo(31, -12); ctx.closePath(); ctx.fill();
  /* feet */
  ctx.strokeStyle = '#d96a5a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  [-4, 7].forEach(function (fx) {
    ctx.beginPath();
    ctx.moveTo(fx, 16); ctx.lineTo(fx - 4, 22);
    ctx.moveTo(fx, 16); ctx.lineTo(fx + 1, 22.5);
    ctx.moveTo(fx, 16); ctx.lineTo(fx + 6, 21.5);
    ctx.stroke();
  });
  ctx.restore();
};

/* Suitcase with straps + handle, base at yBase. */
MC.suitcase = function (ctx, x, yBase, w, h, color) {
  var g = ctx.createLinearGradient(x, yBase - h, x, yBase);
  g.addColorStop(0, shade(color, 26)); g.addColorStop(1, shade(color, -30));
  ctx.fillStyle = g;
  MC.rr(ctx, x, yBase - h, w, h, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  MC.rr(ctx, x, yBase - h, w, h, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(46,30,16,0.9)';
  ctx.fillRect(x + w * 0.18, yBase - h, 7, h);
  ctx.fillRect(x + w * 0.74, yBase - h, 7, h);
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x + w * 0.18 - 1.5, yBase - h * 0.55, 10, 8);
  ctx.fillRect(x + w * 0.74 - 1.5, yBase - h * 0.55, 10, 8);
  ctx.strokeStyle = '#3a2812'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.36, yBase - h);
  ctx.quadraticCurveTo(x + w / 2, yBase - h - 15, x + w * 0.64, yBase - h);
  ctx.stroke();
  /* travel stickers */
  MC.circle(ctx, x + w * 0.45, yBase - h * 0.68, 7, '#e8dcc0');
  MC.circle(ctx, x + w * 0.45, yBase - h * 0.68, 4.4, '#b5443c');
  MC.circle(ctx, x + w * 0.6, yBase - h * 0.3, 5.5, '#7fa6c9');
};

/* Vignette + warm grade over a finished scene. */
MC.vignette = function (ctx, w, h, strength) {
  var g = ctx.createRadialGradient(w / 2, h * 0.46, h * 0.34, w / 2, h * 0.52, h * 0.86);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(8,5,2,' + (strength == null ? 0.42 : strength) + ')');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
};
