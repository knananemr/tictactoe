/*
 * The round table on the first screen: a disc seen from your seat, with dishes on it, that turns under a finger.
 *
 * The disc is a real CSS 3D circle. The dishes stay upright photos: their place, size and depth are worked out here
 * with the same perspective, so they sit exactly on the disc while it turns.
 *
 * The main page (home.js) shows the same table from very close, one dish filling the screen: frame() says where
 * the camera stands for that, and close() moves it between there (1) and the whole table (0).
 */
(function () {
  "use strict";

  var LOW = 60 * Math.PI / 180, HIGH = 36 * Math.PI / 180;      // how far the disc leans back: from your seat, or more from above when there is height to fill
  var FAR = 4;             // eye distance, in table radiuses
  var TAU = Math.PI * 2;
  var RIM = 1.36;          // disc radius, compared with the circle the dishes stand on
  var SIZE = 0.315;        // a dish that is not in front, compared with the picture size set in layout()
  var FOOT = 0.61;         // where a dish touches the table inside its picture (from the top)

  function wrap(a) { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; }
  function ease(t) { return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  /* The dishes do not share the circle evenly: the others make a little room for the one in front */
  function spread(th) { return th + 0.14 * Math.sin(th); }
  /* The café's name stands between two dishes, a little further from the large one in front, which is widest on a table seen from above */
  function between(th, tilt) { return spread(th) + (0.045 + 0.03 * (LOW - tilt) / (LOW - HIGH)) * (Math.sin(2 * th) + Math.sin(3 * th)); }

  /*
   * Where a dish begins and ends in its picture, from the top edge (0) down: a glass begins near the edge, a plate far below it.
   * Read from the picture itself. The third number is where it begins to be solid: you can see through the rim of a glass
   */
  var spans = {};
  function spanOf(id, img) {
    var size = 64, i = 3, k, d, j;
    if (id in spans || !img || !img.complete || !img.naturalWidth) return spans[id];      // complete: the first bytes already tell how wide it is, but there is nothing to see yet
    try {
      var c = document.createElement("canvas"), g; c.width = c.height = size; g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, size, size); d = g.getImageData(0, 0, size, size).data; k = d.length - 1;
      while (i < d.length && d[i] < 40) i += 4;
      j = i; while (j < d.length && d[j] < 100) j += 4;
      while (k > i && d[k] < 200) k -= 4;      // 200: not its shadow
      if (i < k) spans[id] = [Math.floor(i / 4 / size) / size, (Math.floor(k / 4 / size) + 1) / size, Math.floor(j / 4 / size) / size];
    } catch (e) { spans[id] = null; /* opened as a file: a browser does not let the page read pictures then */ }
    return spans[id];
  }

  /* A point on the table, x to the right and y towards you, both in table radiuses */
  function project(x, y, tilt) {
    var t = tilt == null ? LOW : tilt, s = FAR / (FAR - y * Math.sin(t));
    return { x: x * s, y: y * Math.cos(t) * s, s: s };
  }
  /* How far everything reaches above and below the middle of the table, a glass at the back, the rim and a little air included */
  function above(tilt) { var p = project(0, -1, tilt); return 0.03 - p.y + 0.35 * p.s; }
  function below(tilt) { return 0.11 + project(0, RIM, tilt).y + 0.055 * Math.sin(tilt); }

  /* The café's name, bent along the edge of the table. Drawn as one straight line, then slice by slice, so Arabic letters stay joined. */
  var EDGE = RIM * 0.952;      // where the name stands, in table radiuses
  function drawName(t, step) {
    var q = 640, r = EDGE * q, fs = q * 0.095, font = "700 " + fs + "px Rubik, sans-serif";      // q: pixels in one table radius
    var line = document.createElement("canvas"), g = line.getContext("2d"), c = document.createElement("canvas");
    g.font = font; var width = g.measureText(t.text).width, k = Math.min(1, Math.max(0.6, step * 0.6 * r / width)), h = Math.ceil(fs * 1.5);      // a long name gets smaller letters, to fit between two dishes
    line.width = Math.ceil(width + fs); line.height = h;
    g = line.getContext("2d"); g.font = font; g.fillStyle = "#fff"; g.textBaseline = "alphabetic"; g.direction = t.rtl ? "rtl" : "ltr"; g.textAlign = "left";
    g.fillText(t.text, fs / 2, fs * 1.08);
    var half = line.width * k / 2 / r, inner = (r - fs * 1.08 * k) * Math.cos(half), outer = r + fs * 0.42 * k;
    c.width = Math.ceil(2 * outer * Math.sin(half)); c.height = Math.ceil(outer - inner);
    var out = c.getContext("2d"); out.translate(c.width / 2, -inner);
    for (var x = 0; x < line.width; x += 2) {
      out.save(); out.rotate((line.width / 2 - x) * k / r);
      out.drawImage(line, x, 0, 3, h, 0, r - fs * 1.08 * k, 3 * k, h * k);
      out.restore();
    }
    return { c: c, w: c.width / q, h: c.height / q, top: inner / q };
  }

  /*
   * options: rtl, still (no motion), onFront(index), onSettle(index), onMix(from, to, share), onTap(index)
   * el holds .disc-shadow, .disc-edge, .disc-top and one .stand per dish
   */
  function Round(el, options) {
    var o = options, stands = [].slice.call(el.querySelectorAll(".stand")), n = stands.length;
    var step = TAU / n, dir = o.rtl ? -1 : 1;
    var a = 0, v = 0, target = 0, mode = "rest", raf = 0, last = 0, tween = null, front = 0, alive = true;
    var W = 0, H = 0, R = 0, cx = 0, cy = 0, tilt = LOW, grow = 0, gliding = 0;
    var eye = null;      // what is drawn now: size and place compared with the layout, and the angle. Differs from the layout only during a glide
    var shot = null, zoom = 0, table = null, view = null, cut = 0, own = [], crew = null, slip = 0;      // the close-up, see frame() and film()
    var tall = stands.map(function (s) { return s.classList.contains("tall"); });
    var small = tall.map(function (t) { return t ? 0.86 : 1; });      // a glass is narrow and fills its picture: next to a plate it would look like a giant
    var lead = small.slice();      // and in front, so high that it would hide the dishes at the back
    var span = tall.map(function (t) { return t ? [0.03, 0.74] : [0.24, 0.92]; });      // where each one begins and ends in its picture: close up it fills the space between the words and the buttons
    /* Once the pictures are here: how large each dish may be in front */
    function fit() {
      stands.forEach(function (s, i) {
        var e = spanOf(s.dataset.id, s.querySelector(".cut img"));
        if (e) { span[i] = e; lead[i] = Math.min(1, 0.49 / (FOOT - Math.floor(e[2] * 32) / 32)); }
        else if (e === null) span[i] = [0.03, 0.94];      // it can't be read: room for whatever it is
      });
      draw();
    }
    var parts = { shadow: el.querySelector(".disc-shadow"), edge: el.querySelector(".disc-edge"), top: el.querySelector(".disc-top") }, names = [], cam = "";

    function layout() {
      var w = el.clientWidth, h = el.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      W = w; H = h;
      var room = h - 10, tall = function (t) { return above(t) + below(t); };      // 10: a little air between the words above and a glass at the back
      R = Math.min(room / tall(LOW), (w / 2 - 3) / RIM / 1.05, 420);      // the whole table stays on the screen, from edge to edge
      tilt = LOW;
      for (var lo = HIGH, i = 0; i < 12; i++) { var mid = (lo + tilt) / 2; if (tall(mid) * R > room) lo = mid; else tilt = mid; }
      grow = 0.47 + 0.1 * (LOW - tilt) / (LOW - HIGH);      // the dish in front fills the taller table too
      cx = W / 2; cy = H - R * below(tilt) - Math.max(0, h - R * tall(tilt)) * 0.35;
      cut = 0; own = []; dress();
      names.forEach(place); cancelAnimationFrame(gliding); look(1, 0, tilt, grow);
    }
    /* The disc and the pictures are laid out at the size they are looked at, so that they stay sharp close up */
    function carve(r) {
      if (r === cut) return;
      var d = 2 * r * RIM; cut = r;
      [parts.shadow, parts.edge, parts.top].forEach(function (p) {
        p.style.width = p.style.height = d + "px"; p.style.left = cx - d / 2 + "px"; p.style.top = cy - d / 2 + "px";
      });
    }
    function dress() {
      stands.forEach(function (s, i) {
        var d = zoom && shot && i === front ? shot.size : R * 2.02;      // 2.02: picture size of the dish in front
        if (own[i] === d) return;
        own[i] = d; s.style.width = s.style.height = d + "px"; s.style.left = cx + "px"; s.style.top = cy + "px";
      });
    }
    /* A name is a small piece of the table: it turns around the table's middle */
    function place(e) {
      var m = e._name, top = m.top * R; e.style.width = m.w * R + "px"; e.style.height = m.h * R + "px";
      e.style.left = cx - m.w * R / 2 + "px"; e.style.top = cy + top + "px"; e.style.transformOrigin = "50% " + -top + "px";
    }
    /* The café's name between every two dishes, in all its languages, so that no plate stands on it */
    function name(list) {
      names.forEach(function (e) { e.remove(); });
      var drawn = list.map(function (t) { return drawName(t, step); }), m = list.length;
      names = stands.map(function (s, i) {
        var d = drawn[i === n - 1 && m > 2 && i % m === 0 ? 1 : i % m], e = document.createElement("canvas");      // never the same one twice in a row
        e.width = d.c.width; e.height = d.c.height; e.getContext("2d").drawImage(d.c, 0, 0);
        e.className = "disc-name"; e.setAttribute("aria-hidden", "true"); e._name = d; el.insertBefore(e, stands[0]); return e;
      });
      if (R) { names.forEach(place); draw(); }
    }
    function look(k, dy, t, g) { eye = { k: k, dy: dy, tilt: t, grow: g }; film(); }
    /* The camera: at the table, close up, or on its way between the two */
    function film() {
      var z = shot ? zoom : 0;
      view = table = { x: cx, y: cy + eye.dy, r: R * eye.k, tilt: eye.tilt };
      if (z) view = { x: mix(view.x, shot.cx, z), y: mix(view.y, shot.cy, z), r: mix(view.r, shot.r, z), tilt: mix(view.tilt, shot.tilt, z) };
      carve(z === 1 ? shot.r : R);
      cam = "translate(" + (view.x - cx) + "px," + (view.y - cy) + "px) scale(" + view.r / cut + ") perspective(" + FAR * cut + "px) rotateX(" + view.tilt + "rad) ";
      parts.shadow.style.transform = cam + "translate3d(" + cut * 0.12 + "px," + cut * 0.14 + "px," + -cut * 0.2 + "px) scale(1.03)";
      parts.edge.style.transform = cam + "translateZ(" + -cut * 0.055 + "px)";
      parts.top.style.transform = cam;
      draw();
    }
    /*
     * The close-up, in pixels inside el: the space for the dish in front (its middle x, from top down to low, sink: how much of the air that is left
     * goes below it) and the largest its picture may be (size), the disc behind it (cx, cy, r, tilt), how far a turn of one radian takes a dish
     * sideways (swing), and how far from the middle it melts away (fade, if at all)
     */
    function frame(s) { shot = s; if (R) { dress(); film(); } }
    function close(z) { zoom = z; if (R) { if (z === 1) dress(); film(); } }
    /* The layout has just changed: come to it from where the table was (place(), and how far away that is) */
    function glide(was, dy, ms) {
      var t0 = performance.now(), k = was.r / R;
      cancelAnimationFrame(gliding);
      (function step(now) {
        var t = Math.max(0, Math.min(1, (now - t0) / ms)), left = Math.pow(1 - t, 3);
        look(1 + (k - 1) * left, dy * left, tilt + (was.tilt - tilt) * left, grow + (was.grow - grow) * left);
        if (t < 1 && alive) gliding = requestAnimationFrame(step);
      })(t0);
    }

    function draw() {
      if (!R) return;
      var z = shot ? zoom : 0, seen = 1 - clamp(z * 2.5);      // the name on the rim is there for the whole table only
      names.forEach(function (e, i) {
        e.style.opacity = seen === 1 ? "" : 0.55 * seen; if (!seen) return;
        e.style.transform = cam + "rotate(" + -between(wrap(dir * (i + 0.5) * step + a), view.tilt) + "rad)";
      });
      var best = 0, bestAt = 9, second = 0, secondAt = 9, i;
      for (i = 0; i < n; i++) {
        var away = Math.abs(wrap(dir * i * step + a));
        if (away < bestAt) { second = best; secondAt = bestAt; best = i; bestAt = away; }
        else if (away < secondAt) { second = i; secondAt = away; }
      }
      for (i = 0; i < n; i++) {
        var th = wrap(dir * i * step + a), s = stands[i], on = 1, e;
        if (z === 1 && !crew || z && i === best) {      // close up, or leaving it
          var c = closeSeat(i, th); e = seat(i, th, table); on = z === 1 ? c.seen : 1;
          e = { x: mix(e.x, c.x, z), y: mix(e.y, c.y, z), size: mix(e.size, c.size, z) };
        } else {
          var g = z && crew && crew[i]; e = seat(i, th, view); if (z) on = g ? g.seen : clamp(1.4 - z * 1.6);
          if (g) e = { x: mix(g.x, e.x, g.k), y: mix(g.y, e.y, g.k) - g.arc * Math.sin(Math.PI * g.k), size: mix(g.size, e.size, g.k) };
        }
        s.style.transform = "translate3d(" + (e.x - cx).toFixed(2) + "px," + (e.y - cy).toFixed(2) + "px,0) translate(-50%,-" + FOOT * 100 + "%) scale(" + (e.size / own[i]).toFixed(4) + ")";
        s.style.zIndex = Math.round(200 + Math.cos(spread(th)) * 100);
        s.style.opacity = on < 1 ? on.toFixed(3) : ""; s.style.visibility = on > 0 ? "" : "hidden";
      }
      var share = bestAt / (bestAt + secondAt || 1);     // 0 in front, 0.5 half way to the neighbour
      if (o.onMix) o.onMix(best, second, share, mode);
      if (best !== front) { front = best; mark(); if (o.onFront) o.onFront(front, mode); }
    }

    /* Where a dish stands on the table: its foot and its picture's size, in pixels inside el */
    function seat(i, th, v) {
      var f = ease(Math.max(0, 1 - Math.abs(th) / Math.min(step, 0.95))), out = 1 - (tall[i] ? 0.02 : 0.12) * f;      // a wide plate in front comes a little closer in; a narrow glass stands near you
      var t = spread(th), p = project(Math.sin(t) * out, Math.cos(t) * out, v.tilt);
      return { x: v.x + p.x * v.r, y: v.y + p.y * v.r, size: v.r * 2.02 * p.s * (SIZE * small[i] + ((0.33 + eye.grow) * 0.86 * lead[i] - SIZE * small[i]) * f) };
    }
    /* And close up, where one dish fills the screen and the next one waits outside it */
    function closeSeat(i, th) {
      var t = spread(th) + slip, x = shot.swing * Math.sin(t), far = Math.abs(th) > 0.88 ? 0 : 1, room = shot.low - shot.top, high = span[i][1] - span[i][0], size = Math.min(shot.size, room / high);
      var y = shot.low - (room - size * high) * shot.sink - (span[i][1] - FOOT) * size - shot.swing * (1 - Math.cos(t)) * 0.45;
      return { x: shot.x + x, y: y, size: size, seen: shot.fade ? far * clamp(1.25 - Math.abs(x) / shot.fade) : far };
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
    function settle() { a = wrap(a); target = a; if (zoom) { dress(); draw(); } if (o.onSettle) o.onSettle(front); }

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
    var pid = null, x0 = 0, y0 = 0, a0 = 0, moved = false, trail = [], held = el;
    function reach() { return shot && zoom ? shot.swing : R * 1.02; }      // pixels under the finger for a turn of one radian
    function down(e) {
      if (pid !== null || (e.button && e.button !== 0)) return;
      held = e.currentTarget; pid = e.pointerId; x0 = e.clientX; y0 = e.clientY; moved = false; trail = [[e.timeStamp, e.clientX]];
      if (mode === "tween" && tween.done) { var d = tween.done; tween.done = null; d(true); }
      if (mode !== "rest") { mode = "hold"; v = 0; moved = false; }
      a0 = a;
    }
    function move(e) {
      if (e.pointerId !== pid) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!moved) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return;
        moved = true; x0 = e.clientX; a0 = a; try { held.setPointerCapture(pid); } catch (err) { /* old browser */ }
        held.classList.add("held"); start("drag");
        return;
      }
      a = a0 + (e.clientX - x0) / reach();
      trail.push([e.timeStamp, e.clientX]); if (trail.length > 6) trail.shift();
    }
    function up(e) {
      if (e.pointerId !== pid) return;
      pid = null; held.classList.remove("held");
      if (!moved) { if (mode === "hold") { target = nearest(a); start("spring"); } return; }
      var p = trail[0], q = trail[trail.length - 1], dt = Math.max(1, q[0] - p[0]);
      v = e.timeStamp - q[0] > 80 ? 0 : (q[1] - p[1]) / dt * 1000 / reach();
      v = Math.max(-14, Math.min(14, v));
      target = nearest(a + v * 0.24);
      if (shot && zoom) { var was = nearest(a0), turn = a + v * 0.24 - was; target = was + (Math.abs(turn) < step * 0.2 ? 0 : turn < 0 ? -step : step); }      // close up a short swipe is enough, and it is always one dish
      if (o.still) { a = target; v = 0; mode = "rest"; draw(); settle(); } else start("spring");
      el._swallow = performance.now();
    }
    function drop() { pid = null; if (moved) { held.classList.remove("held"); moved = false; } if (mode === "drag" || mode === "hold") { target = nearest(a); start("spring"); } }
    function swallowed(e) { if (performance.now() - (el._swallow || -999) > 60) return false; e.stopPropagation(); e.preventDefault(); return true; }
    function grip(e) { e.addEventListener("pointerdown", down); e.addEventListener("pointermove", move); e.addEventListener("pointerup", up); e.addEventListener("pointercancel", up); }
    grip(el);
    el.addEventListener("click", function (e) {
      if (swallowed(e)) return;
      var s = e.target.closest(".stand"); if (!s) return;
      var i = stands.indexOf(s);
      if (i === front && mode !== "tween") { if (o.onTap) o.onTap(i, s); } else go(i);
      e.stopPropagation();
    });

    var ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(el); else window.addEventListener("resize", layout);
    layout(); mark();

    return {
      go: go, by: by, spinTo: spinTo, layout: layout, glide: glide,
      front: function () { return front; },
      busy: function () { return mode !== "rest"; },
      name: name, fit: fit,
      place: function () { return { x: cx, y: cy, r: R, tilt: tilt, grow: grow }; },
      set: function (i, turnBack) { mode = "tween"; a = target = angleOf(i) + (turnBack || 0); draw(); mode = "rest"; },
      stand: function (i) { return stands[i]; },
      frame: frame, close: close,
      crew: function (list) { crew = list; },      // on the way to the table: where each other dish comes from { x, y, size, arc }, how far it has got (k) and whether it shows (seen)
      slip: function (rad) { slip = rad; if (R && zoom) draw(); },      // close up: pushes the dish in front aside
      grip: function (pad) { grip(pad); pad.addEventListener("click", swallowed); }, drop: drop,      // a larger place to turn the table from
      destroy: function () { alive = false; if (ro) ro.disconnect(); if (raf) cancelAnimationFrame(raf); cancelAnimationFrame(gliding); }
    };
  }

  window.MENU_ROUND = { Round: Round, project: project, span: spanOf, TILT: LOW, FAR: FAR };
})();
