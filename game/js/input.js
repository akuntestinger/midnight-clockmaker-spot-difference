'use strict';
/* Mouse + keyboard input. Clicking either panel marks the same point. */
var MC = window.MC || (window.MC = {});

MC.bindInput = function () {
  [MC.canvasLeft, MC.canvasRight].forEach(function (canvas, panel) {
    canvas.addEventListener('pointerdown', function (ev) {
      MC.audio.unlock();
      var rect = canvas.getBoundingClientRect();
      var x = (ev.clientX - rect.left) / rect.width * MC.PANEL_W;
      var y = (ev.clientY - rect.top) / rect.height * MC.PANEL_H;
      MC.state.reticle.visible = false;
      MC.markAt(panel, x, y);
    });
  });

  MC.el['btn-hint'].addEventListener('click', function () {
    MC.audio.unlock();
    MC.useHint();
  });
  document.getElementById('btn-restart').addEventListener('click', function () {
    MC.audio.unlock();
    MC.startLevel(MC.state.levelIndex);
  });
  MC.levelButtons.forEach(function (btn, i) {
    btn.addEventListener('click', function () {
      MC.audio.unlock();
      MC.startLevel(i);
    });
  });
  MC.el['btn-replay'].addEventListener('click', function () {
    MC.startLevel(MC.state.levelIndex);
  });
  MC.el['btn-next'].addEventListener('click', function () {
    MC.startLevel(Math.min(2, MC.state.levelIndex + 1));
  });

  document.addEventListener('keydown', function (ev) {
    var s = MC.state;
    if (!s) return;
    MC.audio.unlock();
    var key = ev.key;
    var step = ev.shiftKey ? 42 : 14;
    var r = s.reticle;
    if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
      ev.preventDefault();
      r.visible = true;
      if (key === 'ArrowLeft') r.x -= step;
      if (key === 'ArrowRight') r.x += step;
      if (key === 'ArrowUp') r.y -= step;
      if (key === 'ArrowDown') r.y += step;
      r.x = Math.max(6, Math.min(MC.PANEL_W - 6, r.x));
      r.y = Math.max(6, Math.min(MC.PANEL_H - 6, r.y));
    } else if (key === '[' || key === ']') {
      r.visible = true;
      r.panel = r.panel === 0 ? 1 : 0;
    } else if (key === 'Enter' || key === ' ') {
      ev.preventDefault();
      r.visible = true;
      MC.markAt(r.panel, r.x, r.y);
    } else if (key === 'h' || key === 'H') {
      MC.useHint();
    } else if (key === '1' || key === '2' || key === '3') {
      MC.startLevel(parseInt(key, 10) - 1);
    } else if (key === 'r' || key === 'R') {
      MC.startLevel(s.levelIndex);
    }
  });
};
