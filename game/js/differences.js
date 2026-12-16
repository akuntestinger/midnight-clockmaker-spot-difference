/* differences.js — exactly 12 fair, visible mutations per scene.
   36 scenes x 12 = 432 differences across the atlas. Hosts are chosen with
   a minimum separation so hit areas never fight; the click resolver uses
   nearest-centre-wins inside a generous radius. Each mutation is described
   in words ("The gear changed colour") for the found-toast. DOM-free. */
(function (global) {
  'use strict';
  var MCA = global.MCA = global.MCA || {};

  var DIFFS_PER_SCENE = 12;
  var MIN_SEPARATION = 58; /* px between difference centres */

  /* Which mutation kinds each prop type supports. */
  var KINDS = {
    wallClock: ['hands', 'recolor', 'remove'],
    bigClock: ['hands', 'remove'],
    pendulumClock: ['hands', 'recolor', 'remove'],
    gear: ['teeth', 'recolor', 'resize', 'remove'],
    lantern: ['toggle', 'recolor', 'remove'],
    lampPost: ['toggle', 'remove'],
    tableLamp: ['toggle', 'recolor', 'remove'],
    candle: ['toggle', 'remove'],
    windowLit: ['toggle', 'remove'],
    roundWindow: ['toggle', 'recolor'],
    shelfJars: ['count', 'recolor', 'remove'],
    shelfBooks: ['count', 'recolor', 'remove'],
    banner: ['count', 'recolor', 'remove'],
    stars: ['count', 'remove'],
    firework: ['count', 'recolor', 'remove'],
    flag: ['flip', 'recolor', 'remove'],
    bird: ['flip', 'shift', 'remove'],
    cat: ['flip', 'recolor', 'remove'],
    owl: ['flip', 'recolor', 'remove'],
    boat: ['shift', 'recolor', 'remove'],
    cloud: ['shift', 'resize', 'remove'],
    moon: ['phase', 'remove'],
    sun: ['resize', 'recolor'],
    pendulum: ['swing', 'remove'],
    telescope: ['swing', 'recolor', 'remove'],
    hourglass: ['flip', 'recolor', 'remove'],
    globe: ['recolor', 'remove'],
    sign: ['recolor', 'flip', 'remove'],
    portrait: ['recolor', 'remove'],
    key: ['flip', 'recolor', 'remove'],
    valve: ['recolor', 'resize', 'remove'],
    lifeRing: ['recolor', 'remove'],
    anchor: ['shift', 'remove']
  };
  var DEFAULT_KINDS = ['remove', 'recolor', 'shift', 'resize'];

  var KIND_TEXT = {
    remove: 'vanished', recolor: 'changed colour', shift: 'moved', resize: 'changed size',
    hands: 'tells a different time', toggle: 'lit up / went dark', count: 'changed number',
    flip: 'faces the other way', teeth: 'grew different teeth', phase: 'changed phase',
    swing: 'swings the other way'
  };

  function cloneProp(p) {
    var out = {};
    for (var k in p) out[k] = p[k];
    return out;
  }

  /* Apply one mutation; returns the mutated prop, or null when removed. */
  function mutate(rng, prop, kind) {
    var p = cloneProp(prop);
    switch (kind) {
      case 'remove': return null;
      case 'recolor': {
        /* Pick only a palette colour far from the original (RGB distance
           >= 140) so the change is unmistakable side by side; near pairs
           like orange->red measured max pixel delta 30 under hour tint.
           Still exactly one rng.pick draw, so hosts/kinds/order are
           unchanged — only the target colour differs. */
        var rgb = function (hex) {
          var n = parseInt(hex.slice(1), 16);
          return [n >> 16 & 255, n >> 8 & 255, n & 255];
        };
        var from = rgb(p.c);
        var far = MCA.PROP_COLORS.filter(function (c) {
          if (c === p.c) return false;
          var t = rgb(c);
          var d = Math.sqrt(Math.pow(t[0] - from[0], 2) +
            Math.pow(t[1] - from[1], 2) + Math.pow(t[2] - from[2], 2));
          return d >= 140;
        });
        var others = MCA.PROP_COLORS.filter(function (c) { return c !== p.c; });
        p.c = rng.pick(far.length ? far : others);
        return p;
      }
      case 'shift': p.x += (p.x < MCA.PANEL_W / 2 ? 1 : -1) * rng.float(30, 44); return p;
      case 'resize': p.s *= p.s > 1.15 ? 0.68 : 1.38; return p;
      case 'hands': p.v = (p.v + rng.int(2, 5)) % 12; return p;
      case 'toggle': p.on = !p.on; return p;
      case 'count': p.n = p.n >= 5 ? p.n - rng.int(2, 3) : p.n + rng.int(2, 3); return p;
      case 'teeth': p.n = p.n >= 5 ? p.n - 2 : p.n + 2; return p;
      case 'flip': p.flip = !p.flip; return p;
      case 'phase': p.v = (p.v + rng.int(3, 6)) % 12; return p;
      case 'swing': p.a = p.a >= 0 ? -Math.abs(p.a) - 0.45 : Math.abs(p.a) + 0.45; return p;
      default: return p;
    }
  }

  /* Build the twin panel + difference list for a scene.
     Returns { twinProps, diffs } where each diff is
     { id, propId, kind, x, y, r, label } in panel coordinates. */
  function buildDifferences(scene) {
    var rng = new MCA.Rng((scene.seed ^ 0x9e3779b9) >>> 0);
    var hosts = rng.shuffled(scene.props);
    var chosen = [];
    /* Greedy pick with separation; relax only if a layout is too dense. */
    for (var sep = MIN_SEPARATION; sep >= 30 && chosen.length < DIFFS_PER_SCENE; sep -= 7) {
      for (var i = 0; i < hosts.length && chosen.length < DIFFS_PER_SCENE; i++) {
        var h = hosts[i];
        if (chosen.indexOf(h) !== -1) continue;
        var clear = chosen.every(function (c) {
          var dx = c.x - h.x, dy = c.y - h.y;
          return dx * dx + dy * dy >= sep * sep;
        });
        if (clear) chosen.push(h);
      }
    }

    var twinById = {};
    scene.props.forEach(function (p) { twinById[p.id] = cloneProp(p); });

    var diffs = chosen.map(function (host, idx) {
      var kinds = KINDS[host.type] || DEFAULT_KINDS;
      /* Weight against plain removal so most changes are transformations. */
      var pool = kinds.concat(kinds.filter(function (k) { return k !== 'remove'; }));
      var kind = rng.pick(pool);
      var mutated = mutate(rng, host, kind);
      if (mutated) twinById[host.id] = mutated; else delete twinById[host.id];
      var baseR = (MCA.PROP_RADIUS[host.type] || 26) * host.s;
      var cx = host.x, cy = host.y;
      if (kind === 'shift' && mutated) cx = (host.x + mutated.x) / 2;
      return {
        id: idx, propId: host.id, kind: kind, type: host.type,
        x: cx, y: cy,
        /* Generous for big objects, forgiving for small ones. */
        r: Math.max(30, Math.min(64, baseR + 14)),
        label: 'The ' + (MCA.PROP_NAMES[host.type] || host.type) + ' ' + KIND_TEXT[kind]
      };
    });

    var twinProps = scene.props
      .filter(function (p) { return twinById[p.id]; })
      .map(function (p) { return twinById[p.id]; });
    return { twinProps: twinProps, diffs: diffs };
  }

  /* Nearest-centre-wins hit test. Returns the diff or null. */
  function hitTest(diffs, x, y) {
    var best = null, bestD = Infinity;
    for (var i = 0; i < diffs.length; i++) {
      var d = diffs[i];
      var dx = x - d.x, dy = y - d.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= d.r && dist < bestD) { best = d; bestD = dist; }
    }
    return best;
  }

  MCA.DIFFS_PER_SCENE = DIFFS_PER_SCENE;
  MCA.buildDifferences = buildDifferences;
  MCA.hitTest = hitTest;
})(typeof window !== 'undefined' ? window : globalThis);
