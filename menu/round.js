/*
 * The round table on the first screen: a disc seen from your seat, with dishes on it, that turns under a finger.
 *
 * The disc is a real CSS 3D circle. The dishes stay upright photos: their place, size and depth are worked out here
 * with the same perspective, so they sit exactly on the disc while it turns.
 */
(function () {
  "use strict";

  var TILT = 60 * Math.PI / 180, COS = Math.cos(TILT), SIN = Math.sin(TILT);
  var FAR = 4;             // eye distance, in table radiuses
  var TAU = Math.PI * 2;
  var RIM = 1.36;          // disc radius, compared with the circle the dishes stand on
  var FOOT = 0.61;         // where a dish touches the table inside its picture (from the top)

  function wrap(a) { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; }
  function ease(t) { return t * t * (3 - 2 * t); }

  /* A point on the table, x to the right and y towards you, both in table radiuses */
  function project(x, y) {
    var s = FAR / (FAR - y * SIN);
    return { x: x * s, y: y * COS * s, s: s };
  }

  /* The café's name around the rim. Drawn as one long line, then bent slice by slice, so Arabic letters stay joined. */
  function drawRim(canvas, texts, color) {
    var size = canvas.width, c = size / 2, r = size * 0.476, fs = size * 0.043, gap = fs * 1.5;
    var line = document.createElement("canvas"), g = line.getContext("2d");
    var font = "700 " + fs + "px Rubik, sans-serif";
    g.font = font;
    var widths = texts.map(function (t) { return g.measureText(t.text).width; });
    var once = widths.reduce(function (a, b) { return a + b + gap; }, 0);
    var around = TAU * r, times = Math.max(1, Math.round(around / once)), k = around / (once * times);
    var h = Math.ceil(fs * 1.5);
    line.width = Math.ceil(once); line.height = h;
    g = line.getContext("2d"); g.font = font; g.fillStyle = color; g.textBaseline = "alphabetic";
    var x = gap / 2;
    texts.forEach(function (t, i) {
      g.direction = t.rtl ? "rtl" : "ltr"; g.textAlign = "left";
      g.fillText(t.text, x, fs * 1.08); x += widths[i] + gap;
    });
    var out = canvas.getContext("2d");
    out.clearRect(0, 0, size, size); out.save(); out.translate(c, c);
    var stepPx = 2, n = Math.floor(once / stepPx);
    for (var t2 = 0; t2 < times; t2++) for (var i = 0; i < n; i++) {
      var sx = i * stepPx, along = (t2 * once + sx) * k / r;
      out.save(); out.rotate(-along);
      out.drawImage(line, sx, 0, stepPx + 1, h, 0, r - fs * 1.08, (stepPx + 1) * k, h);
      out.restore();
    }
    out.restore();
  }

  /*
   * options: rtl, still (no motion), onFront(index), onSettle(index), onMix(from, to, share), onTap(index)
   * el holds .disc (with .disc-shadow, .disc-edge, .disc-top, .disc-rim) and one .stand per dish
   */
  function Round(el, options) {
    var o = options, stands = [].slice.call(el.querySelectorAll(".stand")), n = stands.length;
    var step = TAU / n, dir = o.rtl ? -1 : 1;
    var a = 0, v = 0, target = 0, mode = "rest", raf = 0, last = 0, tween = null, front = 0, alive = true;
    var W = 0, H = 0, R = 0, cx = 0, cy = 0;
    var small = stands.map(function (s) { return s.classList.contains("tall") ? 0.86 : 1; });      // a glass is narrow and fills its picture: next to a plate it would look like a giant
    var parts = { shadow: el.querySelector(".disc-shadow"), edge: el.querySelector(".disc-edge"), top: el.querySelector(".disc-top"), rim: el.querySelector(".disc-rim") };

    function layout() {
      var w = el.clientWidth, h = el.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      W = w; H = h;
      R = Math.min((h - 10) / 1.85, w * 0.56, 420);      // 10: a little air between the words above and a glass at the back
      cx = W / 2; cy = H - R * 1.12 - Math.max(0, h - R * 1.85) * 0.35;
      var d = 2 * R * RIM;
      [parts.shadow, parts.edge, parts.top, parts.rim].forEach(function (p) {
        p.style.width = p.style.height = d + "px"; p.style.left = cx - d / 2 + "px"; p.style.top = cy - d / 2 + "px";
      });
      var cam = "perspective(" + FAR * R + "px) rotateX(" + TILT + "rad) ";
      parts.shadow.style.transform = cam + "translate3d(" + R * 0.12 + "px," + R * 0.14 + "px," + -R * 0.2 + "px) scale(1.03)";
      parts.edge.style.transform = cam + "translateZ(" + -R * 0.055 + "px)";
      parts.top.style.transform = cam;
      parts.rim._cam = cam;
      var big = R * 2.02;                 // picture size of the dish in front
      stands.forEach(function (s) { s.style.width = s.style.height = big + "px"; s.style.left = cx + "px"; s.style.top = cy + "px"; });
      draw();
    }

    function draw() {
      if (!R) return;
      parts.rim.style.transform = parts.rim._cam + "rotate(" + -a + "rad)";
      var best = 0, bestAt = 9, second = 0, secondAt = 9;
      for (var i = 0; i < n; i++) {
        var th = wrap(dir * i * step + a), at = Math.abs(th);
        if (at < bestAt) { second = best; secondAt = bestAt; best = i; bestAt = at; }
        else if (at < secondAt) { second = i; secondAt = at; }
        th += 0.26 * Math.sin(th);      // the others make room for it, and fewer of them hide behind the next one
        var near = ease(Math.max(0, 1 - at / Math.min(step, 0.95))), out = 1 - 0.12 * near;   // the front dish comes a little closer in, and up to you
        var p = project(Math.sin(th) * out, Math.cos(th) * out);
        var k = p.s * (0.33 * (small[i] + (1 - small[i]) * near) + 0.47 * near);            // share of the front picture size
        var s = stands[i];
        s.style.transform = "translate3d(" + (p.x * R).toFixed(2) + "px," + (p.y * R).toFixed(2) + "px,0) translate(-50%,-" + FOOT * 100 + "%) scale(" + k.toFixed(4) + ")";
        s.style.zIndex = Math.round(200 + Math.cos(th) * 100);
      }
      var share = bestAt / (bestAt + secondAt || 1);     // 0 in front, 0.5 half way to the neighbour
      if (o.onMix) o.onMix(best, second, share, mode);
      if (best !== front) { front = best; mark(); if (o.onFront) o.onFront(front, mode); }
    }

    function mark() { stands.forEach(function (s, i) { s.classList.toggle("front", i === front); }); }

    function tick(now) {
      raf = 0; if (!alive) return;
      var dt = Math.min(0.034, (now - last) / 1000 || 0.016); last = now;
      if (mode === "tween") {
        var t = Math.min(1, (now - tween.t0) / tween.ms), e = tween.ease(t);
        a = tween.from + (tween.to - tween.from) * e;
        if (tween.done && Math.abs(tween.to - a) < 0.05) { var d = tween.done; tween.done = null; d(); }   // as good as landed
        if (t >= 1) { a = target = tween.to; v = 0; mode = "rest"; draw(); settle(); return; }
      } else if (mode === "spring") {
        var K = 130, D = 21, m = Math.max(1, Math.ceil(dt / 0.008)), sdt = dt / m;
        for (var i = 0; i < m; i++) { v += (-K * (a - target) - D * v) * sdt; a += v * sdt; }
        if (Math.abs(a - target) < 0.0006 && Math.abs(v) < 0.004) { a = target; v = 0; mode = "rest"; draw(); settle(); return; }
      } else if (mode !== "drag") return;
      draw(); run();
    }
    function run() { if (!raf) raf = requestAnimationFrame(tick); }
    function start(m) { mode = m; last = performance.now(); run(); }
    function settle() { a = wrap(a); target = a; if (o.onSettle) o.onSettle(front); }

    function angleOf(i) { return -dir * i * step; }
    function nearest(x) { return Math.round(x / step) * step; }

    function go(i, still) {
      var to = a + wrap(angleOf(i) - a);
      if (o.still || still) { a = target = to; v = 0; mode = "rest"; draw(); settle(); return; }
      target = to; start("spring");
    }
    function by(k) { go(((front + k) % n + n) % n); }

    /* Turn a few times and stop at dish i */
    function spinTo(i, turns, ms, done) {
      if (o.still) { go(i, true); if (done) done(); return; }
      var to = a + wrap(angleOf(i) - a), way = -dir;
      while ((to - a) * way < turns * TAU - 0.001) to += way * TAU;
      tween = { from: a, to: to, t0: performance.now(), ms: ms, ease: function (t) { return 1 - Math.pow(1 - t, 3.4); }, done: done };
      target = to; start("tween");
    }

    /* Finger */
    var pid = null, x0 = 0, y0 = 0, a0 = 0, moved = false, trail = [];
    function down(e) {
      if (pid !== null || (e.button && e.button !== 0)) return;
      pid = e.pointerId; x0 = e.clientX; y0 = e.clientY; moved = false; trail = [[e.timeStamp, e.clientX]];
      if (mode === "tween" && tween.done) { var d = tween.done; tween.done = null; d(true); }
      if (mode !== "rest") { mode = "hold"; v = 0; moved = false; }
      a0 = a;
    }
    function move(e) {
      if (e.pointerId !== pid) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!moved) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return;
        moved = true; x0 = e.clientX; a0 = a; try { el.setPointerCapture(pid); } catch (err) { /* old browser */ }
        el.classList.add("held"); start("drag");
        return;
      }
      a = a0 + (e.clientX - x0) / (R * 1.02);
      trail.push([e.timeStamp, e.clientX]); if (trail.length > 6) trail.shift();
    }
    function up(e) {
      if (e.pointerId !== pid) return;
      pid = null; el.classList.remove("held");
      if (!moved) { if (mode === "hold") { target = nearest(a); start("spring"); } return; }
      var p = trail[0], q = trail[trail.length - 1], dt = Math.max(1, q[0] - p[0]);
      v = e.timeStamp - q[0] > 80 ? 0 : (q[1] - p[1]) / dt * 1000 / (R * 1.02);
      v = Math.max(-14, Math.min(14, v));
      target = nearest(a + v * 0.24);
      if (o.still) { a = target; v = 0; mode = "rest"; draw(); settle(); } else start("spring");
      el._swallow = performance.now();
    }
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", function (e) {
      if (performance.now() - (el._swallow || -999) < 60) { e.stopPropagation(); e.preventDefault(); return; }
      var s = e.target.closest(".stand"); if (!s) return;
      var i = stands.indexOf(s);
      if (i === front && mode !== "tween") { if (o.onTap) o.onTap(i, s); } else go(i);
      e.stopPropagation();
    });

    var ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(el); else window.addEventListener("resize", layout);
    layout(); mark();

    return {
      go: go, by: by, spinTo: spinTo, layout: layout,
      front: function () { return front; },
      busy: function () { return mode !== "rest"; },
      place: function () { return { x: cx, y: cy, r: R }; },
      set: function (i, turnBack) { mode = "tween"; a = target = angleOf(i) + (turnBack || 0); draw(); mode = "rest"; },
      stand: function (i) { return stands[i]; },
      destroy: function () { alive = false; if (ro) ro.disconnect(); if (raf) cancelAnimationFrame(raf); }
    };
  }

  window.MENU_ROUND = { Round: Round, project: project, drawRim: drawRim, TILT: TILT, FAR: FAR, RIM: RIM, FOOT: FOOT };
})();
