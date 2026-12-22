/*
 * Steam over a hot dish: three soft strands that rise, sway and thin out.
 * Drawn small and stretched, 30 times a second, only while the dish is in view.
 *
 * MENU_STEAM(picture, [x, y, width], seconds): where the steam leaves the dish, as parts of the picture (0 to 1).
 */
(function () {
  "use strict";

  var W = 140, H = 200, STRANDS = [[-0.52, 0.4], [0.06, 2.9], [0.55, 5.1]], STEPS = 34, puff = null;

  function makePuff() {
    var c = document.createElement("canvas"), g = c.getContext("2d"), r;
    c.width = c.height = 48; r = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,.42)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 48, 48); return c;
  }

  window.MENU_STEAM = function (im, at, seconds) {
    puff = puff || makePuff();
    var c = document.createElement("canvas"), g = c.getContext("2d"), wide = at[2] * 1.7, t0 = 0, last = 0, stop = 0;
    c.width = W; c.height = H; c.className = "steam"; c.setAttribute("aria-hidden", "true");
    c.style.cssText = "width:" + wide * 100 + "%;left:" + (at[0] - wide / 2) * 100 + "%;top:" + (at[1] - wide * H / W + 0.02) * 100 + "%";
    im.appendChild(c);

    function frame(now) {
      if (!c.isConnected) return;
      requestAnimationFrame(frame);
      if (now - last < 30) return;
      t0 = t0 || now; last = now;
      var t = (now - t0) / 1000, far = stop ? 1 - (now - stop) / 900 : seconds ? Math.min(1, (seconds - t) / 2) : 1, on = Math.min(1, t / 1.2) * far;
      if (far <= 0) { c.remove(); return; }
      g.clearRect(0, 0, W, H);
      STRANDS.forEach(function (k) {
        var p = k[1];
        for (var i = 0; i <= STEPS; i++) {
          var s = i / STEPS, r = 5 + 15 * s;
          var x = W / 2 + k[0] * W * 0.3 * (1 - s * 0.25) + (Math.sin(s * 3.4 - t * 1.2 + p) + 0.45 * Math.sin(s * 7.1 - t * 2 + p * 2.3)) * (2 + 15 * s);
          var y = H - 10 - s * (H - 36);
          var a = Math.pow(Math.sin(Math.PI * Math.min(1, s * 0.96 + 0.04)), 1.4) * (0.5 + 0.5 * Math.sin(s * 5 - t * 1.8 + p * 3));
          g.globalAlpha = 0.2 * a * on;
          g.drawImage(puff, x - r, y - r * 1.5, r * 2, r * 3);
        }
      });
    }
    requestAnimationFrame(frame);
    return function () { stop = stop || performance.now(); };
  };
})();
