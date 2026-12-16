/* atlas.js — the 36-scene progress map (6 locations x 6 hours) plus the
   6-mode reference cards shown beneath it. Pure DOM building; main.js owns
   what happens on a pick. */
(function (global) {
  'use strict';
  var MCA = global.MCA = global.MCA || {};

  /* Cell gradient per hour, echoing the scene palettes. */
  var HOUR_CELL = {
    dawn: ['#7a5a7d', '#c97a5a'], noon: ['#4f9dc9', '#8fd0e8'], dusk: ['#5c4478', '#c95f4a'],
    midnight: ['#232a5c', '#141a3d'], storm: ['#4a5566', '#2e3742'], festival: ['#4a2b6b', '#2b1a4d']
  };

  function starRow(n) {
    var s = '';
    for (var i = 0; i < 3; i++) s += i < n ? '★' : '<span class="off">★</span>';
    return s;
  }

  /* Render the grid into #atlas-grid. opts: {progress, current, onPick} */
  function renderAtlas(opts) {
    var grid = document.getElementById('atlas-grid');
    grid.innerHTML = '';

    var corner = document.createElement('div');
    corner.className = 'atlas-corner';
    corner.textContent = MCA.completedScenes(opts.progress) + ' / 36 done · ' +
      MCA.totalStars(opts.progress) + ' ★';
    grid.appendChild(corner);

    MCA.HOURS.forEach(function (hour) {
      var h = document.createElement('div');
      h.className = 'atlas-colhead';
      h.textContent = hour.name;
      grid.appendChild(h);
    });

    MCA.LOCATIONS.forEach(function (loc, li) {
      var rh = document.createElement('div');
      rh.className = 'atlas-rowhead';
      rh.textContent = loc.name;
      grid.appendChild(rh);

      MCA.HOURS.forEach(function (hour, hi) {
        var index = li * MCA.HOURS.length + hi;
        var stars = opts.progress.stars[index] || 0;
        var locked = index >= opts.progress.unlocked;
        var cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'atlas-cell' + (index === opts.current ? ' current' : '');
        cell.style.setProperty('--cell-a', HOUR_CELL[hour.id][0]);
        cell.style.setProperty('--cell-b', HOUR_CELL[hour.id][1]);
        cell.disabled = locked;
        cell.title = locked ? 'Finish the previous scene to unlock' : loc.blurb;
        cell.innerHTML =
          '<span class="cell-top"><span class="cell-num">#' + (index + 1) + '</span>' +
          '<span class="cell-stars">' + (locked ? '🔒' : starRow(stars)) + '</span></span>' +
          '<span class="cell-name">' + hour.name + '</span>' +
          '<span class="cell-meta">' + (locked ? 'locked' :
            stars > 0 ? 'best ' + (opts.progress.best[index] || 0) : '12 differences') + '</span>';
        cell.addEventListener('click', function () { opts.onPick(index); });
        grid.appendChild(cell);
      });
    });

    var modes = document.getElementById('atlas-modes');
    modes.innerHTML = '';
    MCA.MODES.forEach(function (mode) {
      var card = document.createElement('div');
      card.className = 'mode-card';
      card.innerHTML = '<h3>' + mode.name + '</h3><p>' + mode.desc + '</p>';
      modes.appendChild(card);
    });
  }

  MCA.renderAtlas = renderAtlas;
  MCA.starRow = starRow;
})(typeof window !== 'undefined' ? window : globalThis);
