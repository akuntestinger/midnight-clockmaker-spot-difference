'use strict';
/* The Midnight Clockmaker — level + difference data.
   Coordinates are in panel space (620 x 640). Both panels are drawn by the
   same scene function; variant 1 applies exactly these changes and no others.
   r is the gold ring radius; hitR (optional) widens the click target for
   differences whose changed object is much larger than the ring, so clicking
   a visible edge of the object still counts. Default hit radius is r + 14. */
var MC = window.MC || (window.MC = {});
MC.PANEL_W = 620;
MC.PANEL_H = 640;

MC.LEVELS = [
  {
    id: 'workshop', name: 'The Workshop', time: 180, seed: 1103,
    differences: [
      { id: 'cat',      x: 255, y: 564, r: 42, label: 'The sleeping cat has vanished' },
      { id: 'hands',    x: 340, y: 150, r: 44, label: 'The great clock tells a different time' },
      { id: 'book',     x: 538, y: 128, r: 28, label: 'A book changed its cover' },
      { id: 'candle',   x: 458, y: 398, r: 32, label: 'The candle flame is gone' },
      { id: 'cup',      x: 305, y: 412, r: 27, label: 'A second cup appeared' },
      { id: 'pendulum', x: 100, y: 472, r: 34, label: 'The pendulum bob became a star' },
      { id: 'curtain',  x: 72,  y: 145, r: 38, hitR: 125, label: 'The curtain changed colour' }
    ]
  },
  {
    id: 'tower', name: 'The Gear Tower', time: 240, seed: 2207,
    differences: [
      { id: 'smallgear', x: 515, y: 455, r: 46, label: 'A small gear is missing' },
      { id: 'hands',     x: 310, y: 230, r: 42, label: 'The tower hands moved' },
      { id: 'gearcolor', x: 520, y: 100, r: 40, hitR: 72, label: 'A copper gear turned silver' },
      { id: 'screwdriver', x: 162, y: 590, r: 38, label: 'The screwdriver slid across the bench' },
      { id: 'vii',       x: 257, y: 323, r: 30, label: 'The numeral VII is missing' },
      { id: 'owl',       x: 548, y: 298, r: 34, label: 'An owl arrived on the beam' },
      { id: 'key',       x: 110, y: 470, r: 34, label: 'The winding key turned' },
      { id: 'lamp',      x: 150, y: 358, r: 36, label: 'The lamp burns green now' },
      { id: 'chain',     x: 445, y: 430, r: 36, hitR: 120, label: 'A counterweight chain is gone' },
      { id: 'rosette',   x: 310, y: 68,  r: 38, label: 'The rosette lost two petals' }
    ]
  },
  {
    id: 'station', name: 'Midnight Station', time: 300, seed: 3313,
    differences: [
      { id: 'hands',      x: 175, y: 165, r: 42, label: 'The station clock minute hand moved' },
      { id: 'suitcase',   x: 96,  y: 511, r: 36, label: 'A suitcase vanished from the trolley' },
      { id: 'umbrella',   x: 270, y: 358, r: 40, hitR: 70, label: 'The umbrella changed colour' },
      { id: 'silhouette', x: 462, y: 340, r: 34, label: 'A passenger left the window' },
      { id: 'pigeon',     x: 505, y: 74,  r: 30, label: 'A pigeon landed on the beam' },
      { id: 'platform',   x: 400, y: 92,  r: 34, label: 'The platform number changed' },
      { id: 'signal',     x: 165, y: 362, r: 36, label: 'The signal lamp slid down its pole' },
      { id: 'puddle',     x: 330, y: 588, r: 38, label: 'The lamp reflection left the puddle' },
      { id: 'scarf',      x: 270, y: 440, r: 28, label: 'The scarf changed colour' },
      { id: 'timetable',  x: 85,  y: 392, r: 38, hitR: 68, label: 'The timetable hangs crooked' },
      { id: 'star',       x: 80,  y: 62,  r: 28, label: 'A bright star went out' },
      { id: 'kiosk',      x: 555, y: 522, r: 36, label: 'The kiosk roof flattened' }
    ]
  }
];
