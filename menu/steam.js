/*
 * Steam over a hot dish: thin wisps that curl as they rise, widen and melt away.
 * Drawn small and stretched, 30 times a second, only while the dish is in view.
 *
 * MENU_STEAM(picture, [x, y, width], room, seconds): where the steam leaves the dish, as parts of the picture (0 to 1).
 * room() says how far up it may go, as a part of the picture's width: it melts away before that.
 */
(function () {
  "use strict";

  var W = 150, H = 170, STEPS = 60, puff = null;
  /* each wisp: where it starts, its own rhythm, how high it gets, how fast it climbs */
  var WISPS = [[-0.62, 0.3, 0.8, 0.95], [-0.2, 2.1, 1, 1.1], [0.24, 4.4, 0.9, 1], [0.64, 5.6, 0.72, 0.9]];

  function makePuff() {
    var c = document.createElement("canvas"), g = c.getContext("2d"), r;
    c.width = c.height = 48; r = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.4, "rgba(255,255,255,.45)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 48, 48); return c;
  }

  window.MENU_STEAM = function (im, at, room, seconds) {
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
      var lid = room ? H - 8 - room() * W / wide : -H;
      g.clearRect(0, 0, W, H);
      WISPS.forEach(function (k) {
        var p = k[1], top = (H - 24) * k[2], u = t * k[3];
        for (var i = 0; i <= STEPS; i++) {
          var s = i / STEPS, loose = 1.5 + 11 * s;
          var x = W / 2 + k[0] * W * 0.27 * (1 - 0.35 * s) + Math.sin(s * 6.2 - u * 1.5 + p) * loose + Math.sin(s * 12.5 - u * 2.3 + p * 2.3) * loose * 0.32;
          var thick = 0.62 + 0.38 * Math.sin(s * 9 - u * 2.1 + p * 1.7), r = (2.8 + 10.5 * s) * (0.7 + 0.5 * thick);
          var a = Math.min(1, s * 7) * Math.pow(1 - s, 1.25) * (0.35 + 0.65 * thick) * (0.55 + 0.45 * Math.sin(u * 0.8 + p * 2.9));
          var y = H - 8 - s * top;
          a *= Math.max(0, Math.min(1, (y - r * 1.25 - lid) / 45));
          g.globalAlpha = 0.24 * a * on;
          g.drawImage(puff, x - r, y - r * 1.25, r * 2, r * 2.5);
        }
      });
    }
    requestAnimationFrame(frame);
    return function () { stop = stop || performance.now(); };
  };
})();
