/*
 * The main page: what a guest sees right after tapping the plate. One giant burger under the name of the place.
 * The page itself opens like that burger. A tap on it, on the button, or a push upwards lifts the lid, and the menu is inside.
 * app.js calls FRONT(M) and lends it what is in M. Without this file the menu stands alone.
 *
 * Icons of the links: Phosphor (MIT), https://phosphoricons.com
 */
window.FRONT = function (M) {
  "use strict";
  var F = M.food, D = window.DOODLE, root = document.documentElement, calm = M.calm;
  var C = F.front || {}, links = C.links || {}, burger = C.burger, layers = burger.layers;
  var MAKER = "https://knananemr.github.io/tictactoe/showcase/";
  var MARKS = {
    google: "M234.29,114.85l-45,38.83L203,211.75a16.4,16.4,0,0,1-24.5,17.82L128,198.49,77.47,229.57A16.4,16.4,0,0,1,53,211.75l13.76-58.07-45-38.83A16.46,16.46,0,0,1,31.08,86l59-4.76,22.76-55.08a16.36,16.36,0,0,1,30.27,0l22.75,55.08,59,4.76a16.46,16.46,0,0,1,9.37,28.86Z",
    waze: "M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z",
    instagram: "M176,24H80A56.06,56.06,0,0,0,24,80v96a56.06,56.06,0,0,0,56,56h96a56.06,56.06,0,0,0,56-56V80A56.06,56.06,0,0,0,176,24ZM128,176a48,48,0,1,1,48-48A48.05,48.05,0,0,1,128,176Zm60-96a12,12,0,1,1,12-12A12,12,0,0,1,188,80Zm-28,48a32,32,0,1,1-32-32A32,32,0,0,1,160,128Z",
    tiktok: "M232,80v40a8,8,0,0,1-8,8,103.25,103.25,0,0,1-48-11.71V156a76,76,0,0,1-152,0c0-36.9,26.91-69.52,62.6-75.88A8,8,0,0,1,96,88v42.69a8,8,0,0,1-4.57,7.23A20,20,0,1,0,120,156V24a8,8,0,0,1,8-8h40a8,8,0,0,1,8,8,48.05,48.05,0,0,0,48,48A8,8,0,0,1,232,80Z",
    whatsapp: "M152.58,145.23l23,11.48A24,24,0,0,1,152,176a72.08,72.08,0,0,1-72-72A24,24,0,0,1,99.29,80.46l11.48,23L101,118a8,8,0,0,0-.73,7.51,56.47,56.47,0,0,0,30.15,30.15A8,8,0,0,0,138,155ZM232,128A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Zm-40,24a8,8,0,0,0-4.42-7.16l-32-16a8,8,0,0,0-8,.5l-14.69,9.8a40.55,40.55,0,0,1-16-16l9.8-14.69a8,8,0,0,0,.5-8l-16-32A8,8,0,0,0,104,64a40,40,0,0,0-40,40,88.1,88.1,0,0,0,88,88A40,40,0,0,0,192,152Z"
  };
  var box = document.createElement("div"); box.id = "front"; box.className = "front"; document.body.insertBefore(box, document.getElementById("over"));
  var $ = function (s) { return box.querySelector(s); }, $$ = function (s) { return Array.from(box.querySelectorAll(s)); };
  var p = 0, open = false, raf = 0, size = {}, parts = [], entered = false;

  /* ---------- the page ---------- */
  function mark(k) { return '<span class="coin c-' + k + '"><svg viewBox="0 0 256 256" aria-hidden="true">' + (k === "instagram" ? '<defs><radialGradient id="ig" gradientUnits="userSpaceOnUse" cx="80" cy="250" r="240"><stop offset="0" stop-color="#FFC83D"/><stop offset=".28" stop-color="#FB6A2C"/><stop offset=".55" stop-color="#E1306C"/><stop offset=".8" stop-color="#B02CB4"/><stop offset="1" stop-color="#6A3FD8"/></radialGradient></defs>' : "") +
    (k === "tiktok" ? '<path fill="#17DAD3" transform="translate(-9 -7)" d="' + MARKS[k] + '"/><path fill="#FE2C55" transform="translate(9 7)" d="' + MARKS[k] + '"/>' : "") + '<path d="' + MARKS[k] + '"/></svg></span>'; }
  // A link opens its page. In a sample a link without an address stays, and says what it would open
  function link(k, cls, label, text) {
    var inside = mark(k) + (text ? "<span>" + M.esc(label) + "</span>" : ""), as = ' class="' + cls + '"' + (text ? "" : ' aria-label="' + M.esc(label) + '"');
    if (/^https?:\/\//i.test(links[k] || "")) return "<a" + as + ' href="' + M.esc(links[k]) + '" target="_blank" rel="noopener">' + inside + "</a>";
    return C.sample ? "<button" + as + ' data-link="' + k + '">' + inside + "</button>" : "";
  }
  function draw() {
    var L = M.words(), esc = M.esc, names = { waze: L.way, instagram: "Instagram", tiktok: "TikTok", whatsapp: "WhatsApp" };
    box.innerHTML =
      '<div class="half lid"><i class="turn">' + D.rays() + '</i><i class="sun">' + D.burst() + '</i></div><div class="half tray"></div>' +
      '<div class="top"><div class="bar"><p class="now-open">' + M.now() + '</p><button class="tongue" aria-label="' + esc(L.info) + '">' + D.globe() + "<span>" + esc(L.lang) + '</span></button></div><h1><span class="ink fit" data-max="190">' + esc(M.name(F.brand)) + '</span></h1><p class="line hand">' + F.tagline[M.lang()].map(esc).join(M.lang() === "ar" ? "، " : ", ") + "</p></div>" +
      '<div class="room"><p class="note hand"><span>' + esc(L.openMe) + "</span>" + D.arrow() + "</p></div>" +
      '<div class="ways"><button class="enter"><span>' + esc(L.menu) + "</span>" + D.peek() + '</button><div class="pair"><button class="way" data-wifi>' + '<span class="coin c-wifi">' + D.wifi() + "</span><span>" + esc(L.wifi) + "</span></button>" + link("google", "way", L.rate, true) + "</div>" +
      '<div class="more">' + ["waze", "instagram", "tiktok", "whatsapp"].map(function (k) { return link(k, "dot", names[k]); }).join("") + '<a class="by" href="' + MAKER + '" target="_blank" rel="noopener">' + esc(C.sample ? L.bySample : L.by) + "</a></div></div>" +
      '<div class="stack" aria-hidden="true">' + layers.map(function (l, i) { return '<img src="food/' + l.id + '.webp" alt="" draggable="false" style="z-index:' + (layers.length - i) + '">'; }).join("") + '</div><button class="hero" aria-label="' + esc(L.menu) + '"><img src="' + burger.photo + '" alt="" draggable="false" fetchpriority="high"></button><p class="toast" role="status"></p>';
    parts = $$(".stack img"); parts.forEach(function (i) { if (!i.complete) i.onload = place; }); var w = $(".hero img"); if (!w.complete) w.onload = place;
    place();
  }

  /* ---------- where everything is ---------- */
  function place() {
    var H = box.clientHeight, W = box.clientWidth, whole = $(".hero"), im = $(".hero img"); if (!im) return;
    var a = im.naturalWidth ? im.naturalWidth / im.naturalHeight : burger.shape, r = $(".room").getBoundingClientRect(), o = box.getBoundingClientRect(), ways = $(".ways"), wide = getComputedStyle(box).getPropertyValue("--wide").trim() === "1";
    var cut = burger.cut, w, h, x = r.left - o.left + r.width / 2, y, seam;
    // Measured without the opening movement
    if (wide) { seam = ways.offsetTop - 26; h = Math.min((seam - 24) / cut, (H - seam - 24) / (1 - cut), r.width * .94 / a, 470); y = seam - h * cut; }
    else { var t = $(".room").offsetTop, rh = $(".room").offsetHeight; h = Math.min(rh - 10, r.width * .8 / a, 400); y = t + rh - h - 4; seam = y + h * cut; }
    w = h * a; if (!wide) x += (root.dir === "rtl" ? -1 : 1) * Math.min(14, (W - w) / 2 - 8);      // a little away from the words beside it
    var note = $(".note"); note.style.top = wide ? Math.max(20, y - r.top + o.top - 56).toFixed(0) + "px" : ""; size = { H: H, seam: seam, h: h };
    whole.style.cssText = "width:" + w.toFixed(1) + "px;height:" + h.toFixed(1) + "px;left:" + (x - w / 2).toFixed(1) + "px;top:" + y.toFixed(1) + "px";
    $(".lid").style.height = seam.toFixed(0) + "px"; $(".tray").style.top = seam.toFixed(0) + "px";
    var sun = $(".sun"), sw = wide ? w * 1.24 : w * 1.22, turn = $(".turn"), tw = 2.3 * Math.max(W, seam);
    sun.style.cssText = "width:" + sw + "px;height:" + sw + "px;left:" + (x - sw / 2) + "px;top:" + (seam - sw * .55) + "px"; var over = wide ? 20 : $(".line").offsetTop + $(".line").offsetHeight + 7;
    // Its points stay below the words
    sun.style.transformOrigin = "50% 55%"; sun.style.transform = "scaleY(" + Math.min(1, (seam - over) / (sw * .55)).toFixed(3) + ")";
    turn.style.cssText = "width:" + tw + "px;height:" + tw + "px;left:" + (x - tw / 2) + "px;top:" + (seam - tw / 2) + "px";
    // The layers lie exactly where they are in the photo
    var k = w / burger.width;
    parts.forEach(function (e, i) { var l = layers[i], lw = (e.naturalWidth || 502) * k; e.style.width = lw.toFixed(1) + "px"; e.style.left = (x - lw / 2).toFixed(1) + "px"; e.style.top = (y + l.top * k).toFixed(1) + "px"; });
    pose(p);
  }
  // p: 0 the main page, 1 the menu. Only things that cost the phone nothing are moved
  function pose(v) {
    p = v; var up = -v * (size.seam + 30), down = v * (size.H - size.seam + 30), n = layers.length;
    $(".lid").style.transform = $(".top").style.transform = "translateY(" + up.toFixed(1) + "px)"; $(".tray").style.transform = $(".ways").style.transform = "translateY(" + down.toFixed(1) + "px)";
    $(".note").style.opacity = Math.max(0, 1 - v * 9);
    // The photo gives way to its layers in the very first moment
    $(".hero").style.opacity = Math.max(0, Math.min(1, 1.5 - v * 25)).toFixed(3); $(".hero").style.visibility = v > .06 ? "hidden" : ""; $(".stack").style.visibility = v > 0 ? "visible" : "hidden";
    parts.forEach(function (e, i) {
      var lift = i < burger.lid, late = lift ? i / burger.lid : (n - 1 - i) / (n - burger.lid), way = Math.pow(v, 1 + late * .75), far = lift ? -(size.seam + size.h * .6) : size.H - size.seam + size.h * .6, turn = [7, -13, 10, -8, 12, -9, 5][i % 7];
      e.style.transform = "translate(" + (Math.sin(v * Math.PI) * turn * 1.6).toFixed(1) + "px," + (way * far).toFixed(1) + "px) rotate(" + (way * turn).toFixed(2) + "deg)";
    });
  }
  function glide(goal, fast) {
    cancelAnimationFrame(raf); var from = p, t0 = 0, time = calm || document.hidden ? 0 : Math.max(180, 640 * Math.abs(goal - from)) * (fast ? .8 : 1), begun = goal === 0;
    box.style.visibility = ""; box.classList.add("moving");
    (function step(t) {
      if (t && !t0) t0 = t; var q = !time ? 1 : t0 ? Math.min(1, (t - t0) / time) : 0, e = from > .02 && goal ? 1 - Math.pow(1 - q, 2) : q < .5 ? 2 * q * q : 1 - Math.pow(2 - 2 * q, 2) / 2;
      pose(from + (goal - from) * e);
      if (!begun && p > .45) { begun = true; M.begin(); }
      if (q < 1) { raf = requestAnimationFrame(step); return; }
      box.classList.remove("moving"); if (!goal) scrollTo(0, 0); else { box.style.visibility = "hidden"; if (!begun) M.begin(); }
    })(0);
  }

  /* ---------- there and back ---------- */
  function set(on) { open = on; root.classList.toggle("at-front", !on); M.rest(); }
  function toMenu(fast) {
    if (open) return; try { history.pushState({ menu: 1 }, ""); entered = true; } catch (e) {}
    scrollTo(0, 0); set(true); glide(1, fast);
  }
  function toFront() {
    if (!open) return; if (entered) { setTimeout(function () { if (open) back(); }, 350); try { return history.back(); } catch (e) {} } try { history.replaceState(null, ""); } catch (e) {} back();
  }
  function back() { entered = false; box.style.visibility = ""; box.querySelector(".now-open").innerHTML = M.now(); set(false); glide(0); }

  var toastEnd;
  function toast(text) { var t = $(".toast"); t.textContent = text; t.classList.add("on"); clearTimeout(toastEnd); toastEnd = setTimeout(function () { t.classList.remove("on"); }, 4200); }

  // The lid follows the finger
  var g = null, dragged = false;
  box.addEventListener("pointerdown", function (e) { dragged = false; if (open || e.button || e.target.closest(".ways,.bar")) return; cancelAnimationFrame(raf); g = { id: e.pointerId, y: e.clientY, t: e.timeStamp, p: p }; });
  addEventListener("pointermove", function (e) {
    if (!g || e.pointerId !== g.id) return; var d = g.y - e.clientY; if (!dragged && Math.abs(d) < 9) return; dragged = true;
    if (!calm) pose(Math.max(0, Math.min(.9, g.p + d / (size.H * .8))));
  });
  function let_go(e) {
    if (!g || e.pointerId !== g.id) return; var d = g.y - e.clientY, v = d / Math.max(1, e.timeStamp - g.t); g = null; if (!dragged) return; setTimeout(function () { dragged = false; }, 40);
    if (e.type === "pointerup" && (d > size.H * .13 || v > .4 && d > 20)) toMenu(true); else glide(0);
  }
  addEventListener("pointerup", let_go); addEventListener("pointercancel", let_go);
  box.addEventListener("wheel", function (e) { if (e.deltaY > 12) toMenu(); }, { passive: true });
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (dragged || !b) return; var L = M.words();
    if (b.matches(".enter,.hero")) return toMenu(); if (b.matches("[data-wifi],.tongue")) return M.info();
    if (b.dataset.link) { var k = b.dataset.link; toast(k === "google" ? L.sampleRate : k === "waze" ? L.sampleWay : L.sampleLink.replace("{x}", { instagram: "Instagram", tiktok: "TikTok", whatsapp: "WhatsApp" }[k])); }
  });
  new ResizeObserver(function () { if (box.firstChild) place(); }).observe(box);

  /* ---------- where to start ---------- */
  var state = null; try { state = history.state; history.scrollRestoration = "manual"; } catch (e) {}
  open = !!(state && state.menu) || /(^#|-)menu\b/.test(location.hash) || F.menu.some(function (c) { return location.hash === "#" + c.id; });
  if (open) try { history.replaceState({ menu: 1 }, ""); } catch (e) {}
  p = open ? 1 : 0; root.classList.toggle("at-front", !open); if (open) box.style.visibility = "hidden";
  return { el: box, draw: draw, place: place, here: function () { return !open; }, toFront: toFront,
    // The phone's back and forward buttons
    sync: function (s) { var menu = !!(s && s.menu); if (menu === open) return; if (menu) { entered = true; scrollTo(0, 0); set(true); glide(1); } else back(); } };
};
