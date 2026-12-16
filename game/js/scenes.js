/* scenes.js — the atlas data: 6 locations x 6 hours = 36 scenes.
   Each location owns a hand-placed prop layout (silhouette + furniture), so
   scenes differ in composition, not just colour. Each hour owns a palette
   (sky, light, celestial props). buildScene() materialises one scene's
   props deterministically from its seed; differences.js then mutates
   exactly 12 of them for the twin panel. DOM-free on purpose. */
(function (global) {
  'use strict';
  var MCA = global.MCA = global.MCA || {};

  var PANEL_W = 600, PANEL_H = 450;

  /* Prop paint colours — warm clockmaker palette, readable on every hour. */
  var PROP_COLORS = ['#c94f4f', '#2e7f86', '#e8b64c', '#7a5fb0', '#4f9d69', '#d97b3f', '#4f7fc9', '#c94f86'];

  /* The six hours. sky: [top, bottom]; tint: ambient light wash; dark: 0..1
     how much the scene dims (drives lit windows / lantern glow strength). */
  var HOURS = [
    { id: 'dawn',     name: 'Dawn',     sky: ['#33477e', '#e8906f'], glow: '#ffb37a', tint: 'rgba(255,150,90,0.10)',  dark: 0.35, celestial: 'sun-low' },
    { id: 'noon',     name: 'Noon',     sky: ['#5db4e0', '#dff3fb'], glow: '#fff3b0', tint: 'rgba(255,250,220,0.05)', dark: 0.0,  celestial: 'sun-high' },
    { id: 'dusk',     name: 'Dusk',     sky: ['#3a2b5c', '#e76f51'], glow: '#ff9e6b', tint: 'rgba(200,90,120,0.12)',  dark: 0.5,  celestial: 'sun-set' },
    { id: 'midnight', name: 'Midnight', sky: ['#0a0f28', '#1d2a52'], glow: '#cfe0ff', tint: 'rgba(30,40,110,0.16)',   dark: 1.0,  celestial: 'moon' },
    { id: 'storm',    name: 'Storm',    sky: ['#2c333f', '#5a6b7a'], glow: '#aebfd0', tint: 'rgba(70,90,110,0.20)',   dark: 0.65, celestial: 'storm' },
    { id: 'festival', name: 'Festival', sky: ['#1a1440', '#4a2b6b'], glow: '#ffd97a', tint: 'rgba(150,60,160,0.12)',  dark: 0.85, celestial: 'festival' }
  ];

  /* Prop slots per location: [type, x, y, scale]. Hand-placed so every
     location reads differently; the seed only jitters, recolours and
     re-parameterises them. 20-22 slots + 3 celestial = plenty of hosts
     for the 12 differences. */
  var LOCATIONS = [
    {
      id: 'workshop', name: 'Clockmaker Workshop', interior: true,
      extra: [['portrait', 368, 94, 0.75], ['plant', 66, 302, 0.85], ['candle', 252, 242, 0.75]],
      blurb: 'Benches, jars of springs and a grandfather clock that ticks in B-flat.',
      slots: [
        ['wallClock', 452, 96, 1.05], ['gear', 118, 92, 0.95], ['gear', 198, 62, 0.6],
        ['lantern', 302, 60, 0.9], ['lantern', 524, 72, 0.8], ['shelfJars', 96, 212, 1.0],
        ['shelfBooks', 502, 198, 1.0], ['pendulumClock', 396, 302, 1.1], ['tableLamp', 208, 316, 0.9],
        ['hourglass', 270, 332, 0.8], ['teapot', 148, 340, 0.9], ['plant', 550, 342, 1.0],
        ['candle', 332, 344, 0.8], ['portrait', 300, 152, 0.9], ['key', 362, 212, 0.8],
        ['owl', 72, 150, 0.8], ['cat', 472, 394, 0.9], ['stool', 118, 394, 0.9],
        ['crate', 542, 400, 0.9], ['banner', 300, 34, 1.0], ['sign', 208, 152, 0.9],
        ['barrel', 60, 402, 0.85]
      ]
    },
    {
      id: 'station', name: 'Station Clock Tower', interior: false,
      blurb: 'The 6:04 to everywhere leaves from under the great tower clock.',
      slots: [
        ['bigClock', 180, 132, 1.55], ['lampPost', 66, 332, 1.1], ['lampPost', 524, 332, 1.1],
        ['sign', 334, 182, 1.0], ['bench', 362, 384, 1.0], ['suitcase', 434, 400, 0.9],
        ['barrel', 92, 400, 0.9], ['crate', 502, 404, 0.9], ['banner', 334, 88, 1.1],
        ['flag', 180, 38, 0.9], ['windowLit', 118, 244, 0.8], ['windowLit', 242, 244, 0.8],
        ['wallClock', 434, 122, 0.9], ['plant', 300, 400, 0.9], ['cat', 252, 406, 0.8],
        ['bird', 472, 92, 0.8], ['bird', 392, 64, 0.7], ['lantern', 300, 252, 0.8],
        ['portrait', 556, 224, 0.8], ['gear', 524, 152, 0.7], ['plant', 142, 400, 0.8]
      ]
    },
    {
      id: 'gearhall', name: 'The Gear Hall', interior: true,
      extra: [['portrait', 548, 58, 0.7], ['candle', 152, 408, 0.75], ['plant', 384, 332, 0.8]],
      blurb: 'Three storeys of brass teeth, all meshing, none of them quiet.',
      slots: [
        ['gear', 118, 122, 1.7], ['gear', 302, 84, 1.2], ['gear', 482, 132, 1.5],
        ['gear', 208, 212, 0.9], ['gear', 424, 242, 0.8], ['pendulum', 300, 302, 1.3],
        ['wallClock', 300, 182, 1.0], ['lantern', 78, 302, 0.9], ['lantern', 522, 302, 0.9],
        ['valve', 150, 332, 0.8], ['valve', 462, 342, 0.8], ['hourglass', 212, 370, 0.9],
        ['crate', 90, 404, 0.9], ['barrel', 512, 404, 0.9], ['banner', 300, 34, 1.1],
        ['sign', 118, 244, 0.85], ['plant', 542, 370, 0.8], ['cat', 362, 406, 0.85],
        ['candle', 260, 394, 0.8], ['key', 392, 152, 0.8], ['shelfBooks', 542, 212, 0.85]
      ]
    },
    {
      id: 'observatory', name: 'Observatory Dome', interior: false,
      blurb: 'Star charts, a brass telescope, and a clock set by the transit of Venus.',
      slots: [
        ['telescope', 332, 302, 1.3], ['globe', 122, 342, 1.0], ['portrait', 142, 142, 1.0],
        ['wallClock', 545, 108, 1.0], ['lantern', 242, 82, 0.85], ['lantern', 542, 222, 0.8],
        ['shelfBooks', 522, 332, 0.95], ['hourglass', 212, 382, 0.85], ['plant', 60, 382, 0.9],
        ['cat', 432, 406, 0.85], ['candle', 300, 394, 0.8], ['gear', 90, 242, 0.8],
        ['banner', 300, 36, 1.0], ['sign', 392, 192, 0.85], ['stool', 252, 402, 0.85],
        ['crate', 560, 406, 0.85], ['owl', 472, 212, 0.8], ['key', 182, 252, 0.75],
        ['teapot', 152, 394, 0.8], ['roundWindow', 300, 142, 0.9]
      ]
    },
    {
      id: 'harbor', name: 'Harbor Lighthouse Clock', interior: false,
      blurb: 'The lighthouse keeps harbour time; the boats pretend to agree.',
      slots: [
        ['bigClock', 118, 152, 1.15], ['lampPost', 302, 342, 1.0], ['lampPost', 542, 342, 1.0],
        ['boat', 422, 370, 1.1], ['boat', 252, 394, 0.8], ['anchor', 182, 402, 0.9],
        ['crate', 332, 406, 0.9], ['barrel', 92, 406, 0.9], ['barrel', 522, 406, 0.8],
        ['sign', 432, 212, 0.95], ['banner', 382, 98, 1.0], ['flag', 118, 46, 0.9],
        ['bird', 302, 82, 0.8], ['bird', 472, 62, 0.7], ['lantern', 212, 302, 0.85],
        ['cat', 472, 406, 0.85], ['plant', 560, 382, 0.8], ['windowLit', 118, 252, 0.75],
        ['windowLit', 118, 312, 0.75], ['gear', 560, 172, 0.7], ['lifeRing', 252, 252, 0.8]
      ]
    },
    {
      id: 'market', name: 'Market Square', interior: false,
      blurb: 'Stalls, bunting and the square clock that settles every argument.',
      slots: [
        ['wallClock', 300, 98, 1.15], ['banner', 300, 152, 1.2], ['lantern', 90, 182, 0.9],
        ['lantern', 512, 182, 0.9], ['lantern', 300, 222, 0.8], ['crate', 90, 406, 0.95],
        ['crate', 172, 406, 0.85], ['barrel', 502, 406, 0.9], ['plant', 242, 400, 0.9],
        ['plant', 372, 400, 0.85], ['sign', 150, 262, 0.9], ['sign', 462, 262, 0.9],
        ['cat', 312, 412, 0.85], ['teapot', 212, 352, 0.85], ['shelfJars', 432, 352, 0.9],
        ['hourglass', 122, 352, 0.8], ['flag', 300, 38, 0.9], ['bird', 142, 82, 0.75],
        ['bird', 472, 72, 0.7], ['stool', 542, 400, 0.85], ['key', 372, 302, 0.75],
        ['candle', 272, 354, 0.75]
      ]
    }
  ];

  /* Celestial / ambient props per hour, for outdoor scenes. Interiors get
     two extra furnishings instead so the prop count stays uniform. */
  var CELESTIAL = {
    'sun-low':  [['sun', 518, 88, 0.9], ['cloud', 138, 68, 1.0], ['cloud', 362, 52, 0.8]],
    'sun-high': [['sun', 302, 62, 1.0], ['cloud', 108, 64, 0.9], ['cloud', 502, 86, 0.85]],
    'sun-set':  [['sun', 94, 122, 1.0], ['cloud', 332, 64, 0.9], ['stars', 502, 58, 0.8]],
    'moon':     [['moon', 518, 76, 1.0], ['stars', 148, 62, 1.0], ['stars', 342, 46, 0.8]],
    'storm':    [['cloud', 178, 58, 1.25], ['cloud', 452, 72, 1.05], ['cloud', 318, 42, 0.9]],
    'festival': [['moon', 82, 72, 0.9], ['stars', 302, 52, 0.9], ['firework', 482, 98, 1.0]]
  };

  /* Base hit/draw radius per prop type (before scale). */
  var PROP_RADIUS = {
    wallClock: 30, bigClock: 34, pendulumClock: 30, gear: 32, lantern: 22, lampPost: 26,
    shelfJars: 34, shelfBooks: 34, tableLamp: 24, hourglass: 20, teapot: 24, plant: 26,
    candle: 18, portrait: 28, key: 22, owl: 22, cat: 24, stool: 24, crate: 28, barrel: 26,
    banner: 40, sign: 30, flag: 24, windowLit: 24, roundWindow: 26, bench: 36, suitcase: 26,
    bird: 20, pendulum: 30, valve: 22, telescope: 38, globe: 28, boat: 40, anchor: 26,
    lifeRing: 24, sun: 30, moon: 28, cloud: 36, stars: 34, firework: 34
  };

  var PROP_NAMES = {
    wallClock: 'wall clock', bigClock: 'great clock', pendulumClock: 'grandfather clock',
    gear: 'gear', lantern: 'lantern', lampPost: 'lamp post', shelfJars: 'shelf of jars',
    shelfBooks: 'bookshelf', tableLamp: 'table lamp', hourglass: 'hourglass', teapot: 'teapot',
    plant: 'potted plant', candle: 'candle', portrait: 'portrait', key: 'brass key', owl: 'owl',
    cat: 'cat', stool: 'stool', crate: 'crate', barrel: 'barrel', banner: 'bunting', sign: 'sign',
    flag: 'flag', windowLit: 'window', roundWindow: 'round window', bench: 'bench',
    suitcase: 'suitcase', bird: 'bird', pendulum: 'pendulum', valve: 'valve wheel',
    telescope: 'telescope', globe: 'globe', boat: 'boat', anchor: 'anchor', lifeRing: 'life ring',
    sun: 'sun', moon: 'moon', cloud: 'cloud', stars: 'star cluster', firework: 'firework'
  };

  function sceneCount() { return LOCATIONS.length * HOURS.length; } /* 36 */
  function sceneMeta(index) {
    var loc = LOCATIONS[Math.floor(index / HOURS.length)];
    var hour = HOURS[index % HOURS.length];
    return {
      index: index, location: loc, hour: hour,
      name: loc.name + ' · ' + hour.name,
      shortName: hour.name
    };
  }
  function sceneSeed(index) { return (1000003 + index * 7919) >>> 0; }

  function makeProp(rng, slot, id) {
    var type = slot[0];
    return {
      id: id, type: type,
      x: slot[1] + rng.float(-4, 4),
      y: slot[2] + rng.float(-3, 3),
      s: slot[3] * rng.float(0.94, 1.06),
      c: type === 'sun' ? '#e8b64c' : rng.pick(PROP_COLORS),
      v: rng.int(0, 11),          /* variant: clock hour / moon phase / pattern */
      n: rng.int(3, 6),           /* count: jars, books, flags, teeth groups… */
      on: rng.chance(0.72),       /* lit or not */
      flip: rng.chance(0.5),
      a: rng.float(-0.5, 0.5)     /* angle: pendulum swing, telescope tilt… */
    };
  }

  /* Materialise a scene. seedOverride powers Daily Seed / Endless variants
     of the same location+hour with a fresh layout. */
  function buildScene(index, seedOverride) {
    var meta = sceneMeta(index);
    var rng = new MCA.Rng(seedOverride != null ? seedOverride : sceneSeed(index));
    var slots = meta.location.slots.slice();
    var extra = meta.location.extra || CELESTIAL[meta.hour.celestial];
    /* Interior extras can collide with a location's own slots; nudge by seed. */
    var props = slots.concat(extra).map(function (slot, i) { return makeProp(rng, slot, i); });
    return { meta: meta, props: props, seed: seedOverride != null ? seedOverride : sceneSeed(index) };
  }

  MCA.PANEL_W = PANEL_W;
  MCA.PANEL_H = PANEL_H;
  MCA.PROP_COLORS = PROP_COLORS;
  MCA.HOURS = HOURS;
  MCA.LOCATIONS = LOCATIONS;
  MCA.PROP_RADIUS = PROP_RADIUS;
  MCA.PROP_NAMES = PROP_NAMES;
  MCA.sceneCount = sceneCount;
  MCA.sceneMeta = sceneMeta;
  MCA.buildScene = buildScene;
})(typeof window !== 'undefined' ? window : globalThis);
