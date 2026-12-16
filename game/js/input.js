/* input.js — pointer + keyboard, and the magnifying loupe.
   Clicks are converted to panel coordinates; in Mirror mode a click on the
   twin panel is un-mirrored (x -> W - x) so it lands on the same logical
   spot the player sees. The loupe copies a zoomed patch of whichever panel
   the mouse is over into a circular overlay canvas. */
(function (global) {
  'use strict';
  var MCA = global.MCA = global.MCA || {};
  var W = MCA.PANEL_W, H = MCA.PANEL_H;

  function toPanelCoords(canvas, ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (W / rect.width),
      y: (ev.clientY - rect.top) * (H / rect.height)
    };
  }

  /* handlers: { onPick(side, x, y), isMirror(), loupeOn() } */
  function attachPanels(left, right, handlers) {
    [['left', left], ['right', right]].forEach(function (pair) {
      var side = pair[0], canvas = pair[1];
      canvas.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        var pt = toPanelCoords(canvas, ev);
        if (side === 'right' && handlers.isMirror()) pt.x = W - pt.x;
        handlers.onPick(side, pt.x, pt.y);
      });
    });
  }

  /* Loupe: follows the mouse over either panel, 2.2x zoom. */
  function attachLoupe(stage, panels, loupeCanvas, handlers) {
    var ZOOM = 2.2, SIZE = 190;
    function hide() { loupeCanvas.hidden = true; }
    panels.forEach(function (canvas) {
      canvas.addEventListener('pointermove', function (ev) {
        if (!handlers.loupeOn()) { hide(); return; }
        var pt = toPanelCoords(canvas, ev);
        var stageRect = stage.getBoundingClientRect();
        var rect = canvas.getBoundingClientRect();
        loupeCanvas.hidden = false;
        loupeCanvas.style.left = (ev.clientX - stageRect.left - SIZE / 2) + 'px';
        loupeCanvas.style.top = (ev.clientY - stageRect.top - SIZE / 2) + 'px';
        var ctx = loupeCanvas.getContext('2d');
        var src = SIZE / ZOOM;
        ctx.clearRect(0, 0, SIZE, SIZE);
        ctx.drawImage(canvas,
          Math.max(0, Math.min(W - src, pt.x - src / 2)),
          Math.max(0, Math.min(H - src, pt.y - src / 2)),
          src, src, 0, 0, SIZE, SIZE);
        /* crosshair */
        ctx.strokeStyle = 'rgba(232,182,76,0.9)'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(SIZE / 2 - 12, SIZE / 2); ctx.lineTo(SIZE / 2 + 12, SIZE / 2);
        ctx.moveTo(SIZE / 2, SIZE / 2 - 12); ctx.lineTo(SIZE / 2, SIZE / 2 + 12);
        ctx.stroke();
        void rect;
      });
      canvas.addEventListener('pointerleave', hide);
    });
  }

  /* keys: {hint, loupe, atlas, restart, mode(index), close} */
  function attachKeys(keys) {
    document.addEventListener('keydown', function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      var k = ev.key.toLowerCase();
      if (k === 'h') keys.hint();
      else if (k === 'l') keys.loupe();
      else if (k === 'a') keys.atlas();
      else if (k === 'r') keys.restart();
      else if (k === 'escape') keys.close();
      else if (k >= '1' && k <= '6') keys.mode(Number(k) - 1);
    });
  }

  MCA.input = {
    toPanelCoords: toPanelCoords,
    attachPanels: attachPanels,
    attachLoupe: attachLoupe,
    attachKeys: attachKeys
  };
})(typeof window !== 'undefined' ? window : globalThis);
