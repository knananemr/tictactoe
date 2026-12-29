/* The poster that moves. Dishes are in config.js, words in words.js, drawings in doodles.js. */
(function () {
  "use strict";
  var F = window.FOOD, D = window.DOODLE, L, lang;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  F.scenes = { drop: { side: 1 }, roll: { side: 1 }, pop: { star: 1 }, bounce: { star: .8 }, slide: { disc: 1 } };
  var cur = F.currency, dishes = {}, at = {};
  F.menu.forEach(function (c) { at[c.id] = 0; c.dishes.forEach(function (d) { dishes[d.id] = d; d.cat = c; }); });
  var name = function (o, l) { return o[l || lang] || o.en || o.he; };
  var money = function (n) { return '<bdi class="money" dir="ltr">' + cur + n + "</bdi>"; };
  var pic = function (id, small) { return "food/" + id + (small ? "-s" : "") + ".webp"; };

  /* What is kept on this phone, for five hours: the tray, the language, what the guest doesn't eat */
  var KEY = "mazboot-1", mem = { tray: [], no: [] };
  try { var old = JSON.parse(localStorage.getItem(KEY)); if (old && Date.now() - old.at < 5 * 36e5) mem = old; else if (old) mem.lang = old.lang; } catch (e) {}
  mem.tray = (mem.tray || []).filter(function (t) { return dishes[t.id]; }); mem.no = mem.no || [];
  function keep() { mem.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  var asked = (location.search.match(/lang=(\w\w)/) || location.hash.match(/^#(he|ar|en|ru)\b/) || [])[1];
  lang = [asked, mem.lang].concat((navigator.languages || []).map(function (l) { return l.slice(0, 2).replace("iw", "he"); }), "he").find(function (l) { return F.languages.indexOf(l) >= 0; });

  /* ---------- the poster ---------- */
  var back = {
    burgers: function () { return D.cloth("under"); },
    shawarma: function () { return D.burst("under") + D.spark("sp2"); },
    pizza: function () { return D.rays("under"); },
    sides: function () { return D.splash("under") + '<i class="look">' + D.eyes() + "</i>"; },
    drinks: function () { return '<i class="under disc"></i>'; }
  };
  function draw() {
    L = window.WORDS[lang]; document.documentElement.lang = lang; document.documentElement.dir = L.dir;
    document.title = name(F.brand);
    $("#page").innerHTML =
      '<header><h1><span class="ink fit" data-max="150">' + esc(name(F.brand)) + '</span></h1>' + (window.FRONT ? '<button class="house">' + D.house() + "<span>" + esc(L.front) + "</span></button>" : '<p class="mood hand">' + F.tagline[lang].map(esc).join("<br>") + D.under() + "</p>" + D.aster("aster")) +
      '<div class="strip"><p class="now-open">' + now() + "</p>" + infoButton("info") + "</div></header>" +
      F.menu.map(function (c) {
        return '<section id="' + c.id + '" class="poster ' + c.id + (c.seen || calm ? "" : " wait") + '" aria-label="' + esc(name(c.name)) + '"><h2><span class="ink fit" data-max="' + (lang === "ar" && c.id === "burgers" ? 74 : 92) + '">' + esc(name(c.name)) + "</span></h2>" +
          '<div class="stage"><div class="back">' + back[c.id]() + '</div><div class="mover"><button class="food" aria-label=""></button></div>' +
          '<div class="side"><p class="note hand"><span></span>' + D.arrow() + '</p><div class="tag">' + D.price() + "<b></b></div></div></div>" +
          '<div class="picks" role="group" aria-label="' + esc(L.dishes) + '">' + c.dishes.map(function (d, i) {
            return '<button data-i="' + i + '" data-id="' + d.id + '"><span class="ph"><img src="' + pic(d.id, 1) + '" alt="" loading="lazy" draggable="false"></span><span class="nm">' + esc(name(d.name)) + "</span>" + money(d.price) + "</button>";
          }).join("") + "</div>" +
          '<div class="now" aria-live="polite"><h3></h3><p></p></div>' +
          '<div class="acts"><button class="apart">' + "</button><button class=\"add\"></button></div></section>";

      }).join("") +
      '<footer><div class="check"></div><p class="hand">' + esc(F.tagline[lang].join(", ")) + "</p>" + infoButton("info2") + '<p class="small">' + esc(L.sample) + "</p></footer>";
    $("#dock").innerHTML = '<div class="tabs"><i class="on"></i>' + F.menu.map(function (c) { return '<a href="#' + c.id + '" data-to="' + c.id + '" aria-label="' + esc(name(c.name)) + '"><img src="' + pic(c.dishes[c.id === "drinks" ? 1 : 0].id, 1) + '" alt="" draggable="false"></a>'; }).join("") + '</div><button id="tray" aria-label="' + esc(L.tray) + '"><span class="mini"></span><b></b><small></small></button>';
    F.menu.forEach(function (c) { fill(c); }); if (front) front.draw(); marks(); count(); fit(); watch();
  }
  function infoButton(id) {
    return '<button id="' + id + '" class="info" aria-label="' + esc(L.info) + '">' + D.wifi() + "<span>" + esc(L.wifi) + "</span>" + D.globe() + "<span>" + esc(L.lang) + "</span>" + D.dots("more") + "</button>";
  }
  // Open or closed right now, by the phone's clock. A night that ends after midnight belongs to the day before
  function now() {
    var t = new Date(), day = t.getDay(), m = t.getHours() * 60 + t.getMinutes(), say = ["shut"];
    var span = function (d) { var h = F.info.week[(d + 7) % 7]; if (!h) return; h = h.split("-"); var n = h.map(function (x) { x = x.split(":"); return x[0] * 60 + +x[1]; }); return { from: n[0], to: n[1] <= n[0] ? n[1] + 1440 : n[1], opens: h[0], shuts: h[1] }; };
    var last = span(day - 1), today = span(day);
    if (last && m + 1440 < last.to) say = ["open", last.shuts];
    else if (today && m < today.from) say = ["opens", today.opens];
    else if (today && m < today.to) say = ["open", today.shuts];
    return '<b class="' + say[0] + '">' + esc(L[say[0]][0]) + "</b><span>" + esc(L[say[0]][1]).replace("{x}", '<bdi dir="ltr">' + esc(say[1] || "") + "</bdi>") + "</span>";
  }
  // Large words are made as wide as the page allows
  function fit() {
    $$(".fit").forEach(function (e) {
      e.style.fontSize = "100px"; var room = e.parentNode.clientWidth, w = e.offsetWidth; if (!w) return;
      var px = Math.min(+e.dataset.max, e.closest("#front") ? innerHeight * .26 : 999, 100 * room / w * .985); e.style.fontSize = px.toFixed(1) + "px"; hug(e, px);
    });
    if (front) front.place();
  }
  // A line of text keeps the same height whatever its letters are, but Arabic dots and tails hang far below it.
  // So the title's box is made as high as the letters that are really drawn
  var pen = document.createElement("canvas").getContext("2d");
  function hug(e, px) {
    var box = e.parentNode, tall = box.tagName === "H1" && lang !== "ar" ? 1.22 : 1, up = /en|ru/.test(lang), edge = parseFloat(getComputedStyle(e).webkitTextStrokeWidth) / 2 || 0;
    pen.font = "900 " + px + "px Big, sans-serif"; var m = pen.measureText(up ? e.textContent.toUpperCase() : e.textContent), high = (m.actualBoundingBoxAscent + edge) * tall, deep = (m.actualBoundingBoxDescent + edge) * tall;
    var foot = document.createElement("i"); foot.style.display = "inline-block"; e.style.top = "0"; e.style.transform = "none"; box.style.height = (high + deep).toFixed(1) + "px"; box.append(foot);
    var line = foot.getBoundingClientRect().bottom; foot.remove();
    e.style.transformOrigin = "50% " + (line - e.getBoundingClientRect().top).toFixed(1) + "px"; if (tall > 1) e.style.transform = "scaleY(" + tall + ")";
    e.style.top = (box.getBoundingClientRect().top + high - line).toFixed(1) + "px";
  }
  // Every large picture is loaded and unpacked once, before anyone asks for it
  var kept = {};
  function big(id) {
    var im = kept[id]; if (im) return im;
    im = kept[id] = new Image(); im.alt = ""; im.draggable = false; im.decoding = "async"; im.src = pic(id);
    im.done = im.decode().catch(function () {}).then(function () { im.ok = true; }); return im;
  }
  // Every dish covers about the same area and stays inside the room its poster has.
  // The star, disc, cloth or rays behind it are laid around the middle of that dish
  function size(c) {
    var s = $("#" + c.id + " .stage"), im = big(c.dishes[at[c.id]].id), a = im.naturalWidth / im.naturalHeight; if (!a) return im.done.then(function () { if (im.naturalWidth) size(c); });
    var m = $(".mover", s), w = m.clientWidth, h = s.clientHeight, way = F.scenes[c.scene], rim = 0, tall, wide, y;
    if (way.side) { tall = h - 8; wide = Math.min(w, Math.sqrt(a) * h * .92); }
    else if (way.disc) { tall = h; wide = w; }
    else {
      // Wide dishes stay below the price and the words; the star shows all around
      rim = h * .115; tall = a > .9 ? h - rim - Math.max(h * (a > 1.1 ? .21 : .12), 56) : h - rim * 1.7; wide = Math.min(w * .71, Math.sqrt(a) * h * .84);
    }
    var fw = Math.floor(Math.min(wide, tall * a)), fh = fw / a; im.style.width = fw + "px"; im.style.marginBottom = rim + "px";
    y = way.side || way.disc ? h / 2 : h - rim - fh / 2;
    var u = $(".under", s), x = m.offsetLeft + w / 2, sw, sh;
    if (c.scene === "drop") { sw = fw * 1.2; sh = Math.min(fh * 1.08, h * .97); }
    else if (c.scene === "roll") { sw = sh = s.clientWidth * 1.7; }
    else if (way.disc) { sw = sh = h * .84; }
    else { sh = 2 * (h + 1 - y); sw = Math.min(Math.max(sh * way.star, fw + rim * 3 * way.star), s.clientWidth - 6); }
    u.style.transform = "translate(" + x + "px," + y + "px) scale(" + (sw / 300).toFixed(3) + "," + (sh / 300).toFixed(3) + ") translate(-50%,-50%)";
  }
  function fill(c) {
    var s = $("#" + c.id), d = c.dishes[at[c.id]], im = big(d.id);
    s.dataset.dish = d.id; $(".food", s).replaceChildren(im); size(c); $(".food", s).setAttribute("aria-label", name(d.name) + ". " + (d.stack ? L.apart : L.change));
    $(".tag b", s).innerHTML = money(d.price); $(".note span", s).textContent = name(d.note);
    $(".now h3", s).innerHTML = esc(name(d.name)) + (d.hot ? D.flame("hot") : "") + (d.veg && c.id !== "drinks" ? D.leaf("veg") : "");
    $(".now p", s).textContent = d.about ? name(d.about) : list(d).map(low).join(lang === "ar" ? "، " : ", ").replace(/^./, function (x) { return x.toUpperCase(); });
    $(".apart", s).textContent = d.stack ? L.apart : L.change; $(".add", s).innerHTML = "<i>+</i>" + esc(L.add);
    $$(".picks button", s).forEach(function (b, i) { b.setAttribute("aria-pressed", i === at[c.id]); });
    var bad = clash(d); s.classList.toggle("bad", !!bad);
    var st = $(".stamp", s); if (st) st.remove();
    if (bad) $(".stage", s).insertAdjacentHTML("beforeend", '<b class="stamp">' + esc(L.has + ": " + bad) + "</b>");
  }
  var list = function (d) { return (d.stack || d.inside).filter(function (k) { return !/^(bun|bun2|base)$/.test(k); }); };
  var low = function (k) { return name(F.inside[k]).toLowerCase().replace("bbq", "BBQ"); };
  function clash(d) { return mem.no.filter(function (k) { return d.has.indexOf(k) >= 0; }).map(function (k) { return L.a[k]; }).join(", "); }
  function marks() { $$(".picks button").forEach(function (b) { b.classList.toggle("bad", !!clash(dishes[b.dataset.id])); }); }

  /* The next dish takes the place of the last one: never two at a time, and never outside its own room.
     Every section has its own way of doing it */
  var leaving = {};
  function go(c, i, dir) {
    var n = c.dishes.length; i = (i + n) % n; if (i === at[c.id]) return leaving[c.id] || settle(c);
    var s = $("#" + c.id), m = $(".mover", s); big(c.dishes[i].id);
    dir = dir || (i > at[c.id] ? -1 : 1) * (L.dir === "rtl" ? -1 : 1); at[c.id] = i;
    $$(".picks button", s).forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
    // Quick taps: the last dish is already on its way out, and the newest choice comes in
    if (leaving[c.id]) return; leaving[c.id] = true;
    var pushed = m.style.transform, now = getComputedStyle(m), from = { transform: now.transform, opacity: now.opacity };
    // Still hardly there: just change what is coming
    if (now.opacity < .7 && big(c.dishes[i].id).ok) { leaving[c.id] = false; return fill(c); }
    m.getAnimations().forEach(function (a) { a.cancel(); }); m.style.transform = "";
    // A dish pushed by a finger goes on the same way; a tapped one shrinks a little
    var left = calm ? Promise.resolve() : m.animate([from, { transform: pushed ? "translateX(" + dir * 70 + "%)" : "scale(.86)", opacity: 0 }], { duration: pushed ? 110 : 80, easing: "ease-in", fill: "forwards" }).finished.catch(function () {});
    left.then(function ready() {
      var now = big(c.dishes[at[c.id]].id); if (!now.ok) return now.done.then(ready);
      leaving[c.id] = false; m.getAnimations().forEach(function (a) { a.cancel(); }); fill(c); enter(c, dir);
    });
  }
  // d: which way the finger went, 1 right, -1 left
  function step(c, d) { go(c, at[c.id] + (L.dir === "rtl" ? d : -d), d); }
  var ways = {
    drop: function () { return [{ transform: "translateY(5%) scale(1.05,.74)", opacity: 0 }, { transform: "scale(.97,1.03)", opacity: 1, offset: .5 }, { transform: "translateY(1%) scale(1.02,.975)", offset: .76 }, { transform: "none", opacity: 1 }]; },
    pop: function (d) { return [{ transform: "rotate(" + -d * 13 + "deg) scale(.8)", opacity: 0 }, { transform: "rotate(" + d * 3 + "deg) scale(1.03)", opacity: 1, offset: .6 }, { transform: "none", opacity: 1 }]; },
    roll: function (d) { return [{ transform: "rotate(" + -d * 110 + "deg) scale(.86)", opacity: 0 }, { transform: "rotate(" + -d * 40 + "deg) scale(.97)", opacity: 1, offset: .35 }, { transform: "none", opacity: 1 }]; },
    bounce: function () { return [{ transform: "scale(.72)", opacity: 0 }, { transform: "scale(1.04)", opacity: 1, offset: .5 }, { transform: "scale(.985)", offset: .76 }, { transform: "none", opacity: 1 }]; },
    slide: function (d) { return [{ transform: "translateX(" + -d * 9 + "%) rotate(" + d * 7 + "deg)", opacity: 0 }, { transform: "translateX(" + d * 1.5 + "%) rotate(" + -d * 3 + "deg)", opacity: 1, offset: .55 }, { transform: "none", opacity: 1 }]; }
  };
  function enter(c, dir) {
    if (calm) return; var s = $("#" + c.id);
    $(".mover", s).animate(ways[c.scene](dir || 1), { duration: c.scene === "roll" ? 420 : 340, easing: "cubic-bezier(.3,.7,.3,1)" });
    $(".tag", s).animate([{ transform: "scale(0) rotate(-60deg)" }, { transform: "scale(1.18) rotate(6deg)", offset: .7 }, { transform: "none" }], { duration: 300, delay: 90, fill: "backwards", easing: "ease-out" });
    $(".note", s).animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 200, delay: 140, fill: "backwards" });
  }
  function settle(c) {
    var m = $("#" + c.id + " .mover"), t = m.style.transform; m.style.transform = "";
    if (t && !calm) m.animate([{ transform: t }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.3,1.5,.5,1)" });
  }

  /* The food follows the finger; one swipe is one dish */
  var drag = null, moved = false;
  function pos(e) { return { x: e.clientX, y: e.clientY }; }
  $("#page").addEventListener("pointerdown", function (e) {
    var st = e.target.closest(".stage"); if (!st || e.button) return; moved = false;
    var c = F.menu.find(function (k) { return k.id === st.parentNode.id; });
    drag = { c: c, m: $(".mover", st), p: pos(e), t: e.timeStamp, id: e.pointerId, x: 0 };
  });
  addEventListener("pointermove", function (e) {
    look(e.clientX, e.clientY);
    if (!drag || e.pointerId !== drag.id) return; var dx = e.clientX - drag.p.x;
    if (!moved && Math.abs(dx) < 9) return; if (!moved && !leaving[drag.c.id]) drag.m.getAnimations().forEach(function (a) { a.cancel(); }); moved = true; drag.x = dx;
    if (calm || leaving[drag.c.id]) return;
    drag.m.style.transform = "translateX(" + dx.toFixed(1) + "px) rotate(" + (drag.c.id === "pizza" ? dx * .42 : dx * .05).toFixed(2) + "deg)";
  });
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return; var g = drag, v = g.x / Math.max(1, e.timeStamp - g.t); drag = null; if (!moved) return;
    setTimeout(function () { moved = false; }, 30);
    if (e.type === "pointerup" && (Math.abs(g.x) > 62 || Math.abs(v) > .32 && Math.abs(g.x) > 18)) { var d = g.x > 0 ? 1 : -1; step(g.c, d); } else settle(g.c);
  }
  addEventListener("pointerup", up); addEventListener("pointercancel", up);

  // The drawn eyes watch the finger
  var eyesAt;
  function look(x, y) {
    if (eyesAt) { eyesAt = [x, y]; return; } eyesAt = [x, y];
    requestAnimationFrame(function () { var p = eyesAt; eyesAt = null; turnEyes(p[0], p[1]); });
  }
  function turnEyes(x, y) {
    var e = $(".look"); if (!e) return; var r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    var a = Math.atan2(y - r.top - r.height / 2, x - r.left - r.width / 2);
    $(".pupils", e).style.transform = "translate(" + (Math.cos(a) * 9).toFixed(1) + "px," + (Math.sin(a) * 13).toFixed(1) + "px)";
  }

  $("#page").addEventListener("click", function (e) {
    if (moved) { e.preventDefault(); return; } var b = e.target.closest("button"); if (!b) return;
    if (b.matches(".info")) return openInfo(); if (b.matches(".house")) return front.toFront();
    var s = b.closest(".poster"), c = F.menu.find(function (k) { return k.id === s.id; }), d = c.dishes[at[c.id]];
    if (b.dataset.i) return go(c, +b.dataset.i);
    if (b.matches(".food,.apart")) return openDish(d);
    if (b.matches(".add")) { put({ id: d.id, off: [], plus: [], n: 1 }); fly(d, $(".food", s)); }
  });
  var hand = document.documentElement.classList;
  addEventListener("pointerdown", function () { hand.add("mouse"); }, true);
  addEventListener("keydown", function (e) { if (/^(Tab|Arrow)/.test(e.key)) hand.remove("mouse"); }, true);
  $("#page").addEventListener("keydown", function (e) {
    if (!/^Arrow(Left|Right)$/.test(e.key)) return; var s = e.target.closest(".poster"); if (!s || !e.target.closest(".stage")) return;
    var c = F.menu.find(function (k) { return k.id === s.id; }); go(c, at[c.id] + ((e.key === "ArrowRight") === (L.dir === "ltr") ? 1 : -1));
  });

  /* ---------- the bar at the bottom ---------- */
  var eye, arrive, room;
  function watch() {
    if (eye) eye.disconnect();
    eye = new IntersectionObserver(function () {
      // The poster in the middle of the screen is the one lit up below
      var id = F.menu[0].id; $$(".poster").forEach(function (s) { if (s.getBoundingClientRect().top <= innerHeight / 2) id = s.id; });
      $$("#dock a").forEach(function (a, i) {
        if (a.dataset.to !== id) return a.removeAttribute("aria-current");
        a.setAttribute("aria-current", "true"); $("#dock .on").style.transform = "translateX(" + (L.dir === "rtl" ? -100 : 100) * i + "%)";
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    if (arrive) arrive.disconnect(); var hidden = front && front.here();
    // The food waits outside the picture until its poster is well in view
    arrive = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return; var s = x.target.parentNode, c = F.menu.find(function (k) { return k.id === s.id; }); arrive.unobserve(x.target);
        if (!c.seen) { c.seen = 1; big(c.dishes[at[c.id]].id).done.then(function () { s.classList.remove("wait"); enter(c, L.dir === "rtl" ? -1 : 1); }); }
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    if (room) room.disconnect();
    room = new ResizeObserver(function (es) { es.forEach(function (x) { size(F.menu.find(function (k) { return k.id === x.target.parentNode.id; })); }); });
    $$(".poster").forEach(function (s) { eye.observe(s); if (!hidden) arrive.observe($(".stage", s)); room.observe($(".stage", s)); });
  }
  var layers = Object.keys(F.inside).filter(function (k) { return F.inside[k].layer; });
  $("#dock").addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (a) { e.preventDefault(); $("#" + a.dataset.to).scrollIntoView({ behavior: calm ? "auto" : "smooth" }); return; }
    if (e.target.closest("#tray")) openTray();
  });
  function count(hop) {
    var n = pieces().length, b = $("#tray"); $("b", b).textContent = n || ""; b.classList.toggle("full", n > 0);
    // The button is the tray itself, small: what was picked last lies on it, with the price underneath
    $(".mini", b).innerHTML = pieces().slice(-3).map(function (id) { return '<img src="' + pic(id, 1) + '" alt="">'; }).join("");
    $("small", b).innerHTML = n ? money(total()) : esc(L.tray);
    b.setAttribute("aria-label", L.tray + (n ? ", " + n + ", " + cur + total() : ""));
    if (hop && !calm) b.animate([{ transform: "none" }, { transform: "scale(1.22) rotate(-8deg)" }, { transform: "none" }], { duration: 320 });
  }
  // Everything that lies on the tray, one by one; a meal brings its fries and cola
  function pieces() {
    var all = []; mem.tray.forEach(function (t) { for (var i = 0; i < t.n; i++) all = all.concat(t.id, t.meal ? F.meal.items : []); }); return all;
  }
  function total() { return mem.tray.reduce(function (s, t) { return s + cost(t) * t.n; }, 0); }
  // Equal dishes share one line. Gives back the number of the line it ended up on; `at` is where a new line goes
  function put(t, at) {
    var same = function (u) { return u.id === t.id && (u.size || 0) === (t.size || 0) && !u.meal === !t.meal && u.off.join() === t.off.join() && u.plus.join() === t.plus.join(); };
    var u = mem.tray.find(same); if (u) u.n += t.n; else mem.tray.splice(at === undefined ? mem.tray.length : at, 0, t); keep(); return mem.tray.indexOf(u || t);
  }
  // A changed dish takes the place of the old one; with "just one" the others stay as they were
  function swap(was, t) {
    var i = mem.tray.indexOf(was); was.n -= t.n; if (was.n < 1) mem.tray.splice(i, 1); else i++;
    i = put(t, i); count(); return i;
  }
  function fly(d, el) {
    var a = el.getBoundingClientRect(), b = $("#tray").getBoundingClientRect(); if (calm) return count();
    var i = new Image(); i.src = pic(d.id); i.className = "fly"; i.alt = ""; var w = Math.min(190, a.width); i.style.cssText = "width:" + w + "px;left:" + (a.left + a.width / 2 - w / 2) + "px;top:" + (a.top + a.height / 2 - w / 2) + "px";
    document.body.append(i); var x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
    i.animate([{ transform: "none" }, { transform: "translate(" + x * .4 + "px," + (y * .4 - 70) + "px) scale(.75) rotate(-14deg)", offset: .45 }, { transform: "translate(" + x + "px," + y + "px) scale(.12) rotate(20deg)" }], { duration: 520, easing: "ease-in" }).finished.then(function () { i.remove(); count(true); });
  }
  function cost(t) {
    var d = dishes[t.id], c = d.cat, n = d.price + (c.sizes ? c.sizes[t.size || 0].add : 0) + (t.meal ? F.meal.price : 0);
    t.plus.forEach(function (k) { n += c.extras[k]; }); return n;
  }

  /* ---------- everything that opens over the poster ---------- */
  var O = $("#over"), last, shut;
  function open(cls, html, label) {
    if (!O.firstChild) { last = document.activeElement; try { history.pushState({ over: 1, menu: !(front && front.here()) }, ""); } catch (e) {} }
    O.innerHTML = '<div class="sheet ' + cls + '" role="dialog" aria-modal="true" aria-label="' + esc(label) + '" tabindex="-1">' + html + "</div>";
    document.documentElement.classList.add("held"); shut = null; $(".sheet", O).focus({ preventScroll: true }); rest();
  }
  // What lies underneath can't be reached: the page under a sheet, and the menu under the main page
  function rest() { var over = !!O.firstChild, away = !!front && front.here(); $("#page").inert = $("#dock").inert = over || away; if (front) front.el.inert = over || !away; }
  function gone() { if (!O.firstChild) return; O.innerHTML = ""; document.documentElement.classList.remove("held"); rest(); if (last && last.isConnected) last.focus({ preventScroll: true }); }
  function close() { gone(); try { if (history.state && history.state.over) history.back(); } catch (e) {} }
  addEventListener("popstate", function (e) {
    if (shut) { var f = shut; shut = null; try { history.pushState({ over: 1, menu: 1 }, ""); } catch (x) {} return f(); }
    if (O.firstChild) return gone(); if (front) front.sync(e.state);
  });
  addEventListener("keydown", function (e) {
    if (!O.firstChild) return; if (e.key === "Escape") return shut ? shut() : close();
    if (e.key !== "Tab") return; var f = $$("button:not([disabled]),a", O); if (!f.length) return;
    if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === $(".sheet", O))) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
  });
  var X = function () { return '<button class="x" aria-label="' + esc(L.close) + '">' + D.x() + "</button>"; };

  /* A dish, up close. A burger comes apart into its layers; a tap throws a layer out.
     Opened from the tray, `was` is the line being changed: it starts as it was ordered, and saving goes back to the tray */
  function openDish(d, was) {
    var c = d.cat, t = { id: d.id, off: [], plus: [], n: 1, size: c.sizes ? 0 : undefined, meal: false };
    if (was) { t.off = was.off.slice(); t.plus = was.plus.slice(); t.size = c.sizes ? was.size || 0 : undefined; t.meal = !!was.meal; }
    var from = was ? $(".sheet", O).scrollTop : 0, back = function (i) { openTray({ top: from, line: i }); };
    var ex = Object.keys(c.extras || {}).filter(function (k) { return (d.stack || d.inside).indexOf(k) < 0; });
    open("dish " + c.id + (d.stack ? " stacked" : ""),
      '<div class="head"><h2>' + esc(name(d.name)) + "</h2>" + X() + '</div><p class="tip hand">' + esc(L.tapOut) + "</p>" +
      '<div class="zone">' + (d.stack ? '<img class="whole" src="' + pic(d.id) + '" alt=""><div class="pile"></div>' :
        '<div class="plate">' + D.burst("burst") + '<img src="' + pic(d.id) + '" alt=""></div><div class="notes">' + d.inside.filter(function (k) { return (d.fixed || []).indexOf(k) < 0; }).map(function (k, i) { var out = t.off.indexOf(k) >= 0; return '<button class="slip hand' + (out ? " out" : "") + '" data-k="' + k + '" aria-pressed="' + !out + '" style="rotate:' + [-3, 2, -1.5, 3, -2, 1.5][i % 6] + 'deg">' + esc(name(F.inside[k])) + D.strike("strike") + "</button>"; }).join("") + "</div>") + "</div>" +
      '<div class="foot">' + (was && was.n > 1 ? '<div class="sizes many"><button data-n="1" aria-pressed="true">' + esc(L.one) + '</button><button data-n="' + was.n + '" aria-pressed="false">' + esc(L.every.replace("{x}", was.n)) + "</button></div>" : "") + (c.sizes ? '<div class="sizes">' + c.sizes.map(function (z, i) { return '<button data-size="' + i + '" aria-pressed="' + (i === t.size) + '">' + esc(name(z.name)) + (z.add ? " <small>" + money(z.add).replace(">", ">+") + "</small>" : "") + "</button>"; }).join("") + "</div>" : "") +
      (ex.length ? '<div class="extras"><b>' + esc(L.extra) + "</b>" + ex.map(function (k) { return '<button data-plus="' + k + '" aria-pressed="' + (t.plus.indexOf(k) >= 0) + '">' + (F.inside[k].layer ? '<img src="' + pic(k) + '" alt="">' : "") + "<span>" + esc(name(F.inside[k])) + "</span><small><bdi dir=\"ltr\">+" + cur + c.extras[k] + "</bdi></small></button>"; }).join("") + "</div>" : "") +
      (c.meal ? '<button class="meal" aria-pressed="' + t.meal + '"><span class="duo">' + F.meal.items.map(function (i) { return '<img src="' + pic(i, 1) + '" alt="">'; }).join("") + "</span><span>" + esc(L.meal) + "</span><small><bdi dir=\"ltr\">+" + cur + F.meal.price + "</bdi></small><i></i></button>" : "") +
      '<p class="has">' + esc(d.has.length ? L.has + ": " + d.has.map(function (k) { return L.a[k]; }).join(", ") : L.none) + ". " + esc(L.ask) + "</p>" +
      '<button class="go"><span>' + esc(was ? L.save : L.toTray) + "</span><b></b></button></div>", name(d.name));
    if (was) shut = back;
    var sheet = $(".sheet", O), pile = $(".pile", O), zone = $(".zone", O), split = false;
    var sum = function () { $(".go b", sheet).innerHTML = money(cost(t) * t.n); }; sum();

    // Where every layer goes. Extras slip in above the meat
    var order = d.stack ? d.stack.slice() : []; if (d.stack) t.plus.forEach(function (k) { order.splice(order.length - 2, 0, k); });
    function lay(first) {
      if (!d.stack) return; var W = zone.clientWidth, H = zone.clientHeight, rtl = L.dir === "rtl", n = order.length;
      var els = order.map(function (k, i) {
        var e = $('[data-k="' + k + '"]', pile);
        if (!e) {
          var solid = /^(bun|bun2|base)$/.test(k) || (d.fixed || []).indexOf(k) >= 0;
          pile.insertAdjacentHTML("beforeend", '<div class="lay" data-k="' + k + '"><img src="' + pic(k) + '" alt="" draggable="false"><button class="hand"' + (solid ? " data-solid" : "") + ' aria-pressed="true"><span>' + esc(name(F.inside[k])) + D.strike("strike") + "</span><u></u></button></div>");
          e = pile.lastChild; e.fresh = true; if (t.off.indexOf(k) >= 0) { e.classList.add("out"); $("button", e).setAttribute("aria-pressed", "false"); }
        }
        e.style.zIndex = n - i; return e;
      });
      var ims = els.map(function (e) { return $("img", e); }), ratio = ims.map(function (im) { return (im.naturalHeight || 160) / 502; }), wide = ims.map(function (im) { return (im.naturalWidth || 502) / 502; });
      var total = ratio.reduce(function (a, b) { return a + b; }, 0), bw = Math.min(W * .5, (H - 6 * n) / total * 1.06, 250), gap = (H - total * bw) / n, y = gap / 2;
      var cx = rtl ? bw * .62 + 6 : W - bw * .62 - 6;
      els.forEach(function (e, i) {
        var h = ratio[i] * bw, mid = y + h / 2; y += h + gap; var im = ims[i], w = wide[i] * bw;
        e.style.setProperty("--h", (h + gap).toFixed(1) + "px"); e.mid = mid; e.style.top = (mid - (h + gap) / 2).toFixed(1) + "px";
        im.style.width = w.toFixed(1) + "px"; im.style.left = (cx - w / 2).toFixed(1) + "px";
        $("button", e).style[rtl ? "left" : "right"] = "0"; $("u", e).style.width = Math.max(10, W - bw * 1.27 - 118) + "px";
        var tight = "translateY(" + ((H / 2 - mid) * .74).toFixed(1) + "px)";
        if (first && !calm) { im.animate([{ transform: tight }, { transform: "none" }], { duration: 620, delay: Math.abs(i - n / 2) * 16, easing: "cubic-bezier(.2,1.55,.4,1)", fill: "backwards" }); $("button", e).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 330 + i * 45, fill: "backwards" }); }
        else if (e.fresh && !first && !calm) im.animate([{ transform: "translateY(-" + (mid + 160) + "px) rotate(-12deg)" }, { transform: "translateY(8px) scaleY(.8)", offset: .7 }, { transform: "none" }], { duration: 460, easing: "ease-in" });
        e.fresh = false;
      });
    }
    if (d.stack) {
      var got = Promise.all(d.stack.map(function (k) { var i = new Image(); i.src = pic(k); return i.decode ? i.decode().catch(function () {}) : 0; }));
      Promise.all([got, new Promise(function (r) { setTimeout(r, calm ? 0 : 430); })]).then(function () {
        if (!sheet.isConnected) return; lay(true); $$("img", pile).forEach(function (i) { if (!i.complete) i.onload = function () { lay(); }; });
        $(".whole", sheet).remove(); sheet.classList.add("open"); split = true;
      });
      if (!calm) $(".whole", sheet).animate([{ transform: "scale(.8)" }, { transform: "scale(1.02)", offset: .45 }, { transform: "scale(1.1,.82)", offset: .85 }, { transform: "scale(1.02,1)" }], { duration: 430, easing: "ease-in-out" });
    }
    var re = function () { if (!sheet.isConnected) return removeEventListener("resize", re); if (split) lay(); }; addEventListener("resize", re);

    function toggle(k, el, b) {
      var i = t.off.indexOf(k), out = i < 0; if (out) t.off.push(k); else t.off.splice(i, 1);
      t.off.sort(); el.classList.toggle("out", out); b.setAttribute("aria-pressed", !out); sum();
    }
    sheet.addEventListener("click", function (e) {
      var b = e.target.closest("button"), l = e.target.closest(".lay"); if (l && !b) b = $("button", l);
      if (!b) return;
      if (b.matches(".x")) return was ? back() : close();
      if (l) {
        if (b.hasAttribute("data-solid")) { if (!calm) $("img", l).animate([{ transform: "none" }, { transform: "translateX(7px)" }, { transform: "translateX(-7px)" }, { transform: "none" }], { duration: 220 }); return; }
        var k = l.dataset.k;
        if (t.plus.indexOf(k) >= 0) return $('[data-plus="' + k + '"]', sheet).click();
        return toggle(k, l, b);
      }
      if (b.matches(".slip")) return toggle(b.dataset.k, b, b);
      if (b.dataset.n) { t.n = +b.dataset.n; $$("[data-n]", sheet).forEach(function (z) { z.setAttribute("aria-pressed", z === b); }); return sum(); }
      if (b.dataset.size) { t.size = +b.dataset.size; $$("[data-size]", sheet).forEach(function (z) { z.setAttribute("aria-pressed", z === b); }); size(); return sum(); }
      if (b.dataset.plus) {
        var p = b.dataset.plus, j = t.plus.indexOf(p); if (j < 0) t.plus.push(p); else t.plus.splice(j, 1); t.plus.sort(); b.setAttribute("aria-pressed", j < 0);
        if (d.stack && split) { if (j < 0) { order.splice(order.length - 2, 0, p); lay(); } else { order.splice(order.indexOf(p), 1); $('.lay[data-k="' + p + '"]', pile).remove(); lay(); } }
        return sum();
      }
      if (b.matches(".meal")) { t.meal = !t.meal; b.setAttribute("aria-pressed", t.meal); return sum(); }
      if (b.matches(".go") && was) return back(swap(was, t));
      if (b.matches(".go")) {
        put(t); var box = $(".whole,.pile,.plate", sheet), img = { getBoundingClientRect: (function (r) { return function () { return r; }; })(box.getBoundingClientRect()) };
        if (split && !calm) { $$(".lay", pile).forEach(function (q) { $("img", q).animate([{ transform: "none" }, { transform: "translateY(" + ((zone.clientHeight / 2 - q.mid) * .8) + "px)" }], { duration: 170, easing: "ease-in", fill: "forwards" }); }); setTimeout(function () { close(); fly(d, img); }, 175); b.disabled = true; }
        else { close(); fly(d, img); }
      }
    });
    function size() { if (c.sizes) $(".plate img", sheet).style.transform = "scale(" + c.sizes[t.size].scale + ")"; } size();
  }

  /* The tray: a drawing of what is on it, then the list, then the screen for the counter */
  function say(t, l, W) {
    var d = dishes[t.id], a = []; if (d.cat.sizes) a.push(name(d.cat.sizes[t.size || 0].name, l));
    if (t.off.length) a.push(W.without + " " + t.off.map(function (k) { return name(F.inside[k], l).toLowerCase(); }).join(", "));
    if (t.plus.length) a.push("+ " + t.plus.map(function (k) { return name(F.inside[k], l); }).join(", "));
    if (t.meal) a.push("+ " + W.meal); return a;
  }
  // Where the food lies on the tray, by how many there are: across, down, width, turn
  var spots = [[[50, 50, 62, -4]], [[29, 50, 50, -6], [72, 51, 46, 5]], [[27, 42, 45, -6], [70, 38, 40, 6], [55, 71, 36, -3]], [[25, 36, 40, -6], [66, 32, 38, 5], [38, 68, 34, 4], [79, 66, 34, -5]],
    [[22, 34, 36, -6], [54, 29, 34, 4], [84, 37, 31, 6], [36, 70, 33, 4], [70, 69, 33, -5]], [[20, 32, 34, -6], [51, 29, 33, 4], [82, 33, 32, 6], [22, 70, 32, 5], [52, 69, 32, -4], [80, 68, 32, 3]]];
  // From seven on the food lies in rows, and the tray grows so that all of it stays in sight
  function rows(n) {
    var cols = n < 9 || n === 11 || n === 12 ? 4 : 5, k = Math.ceil(n / cols), at = 0, high = Math.max(2 / 3, k * (cols === 4 ? .2 : .175) + .17), turn = [-5, 4, -3, 6, -6, 3, 5], out = [];
    for (var row = 0; row < k; row++) for (var i = 0, here = Math.ceil((n - at) / (k - row)), first = at; i < here; i++, at++)
      out.push([50 + (i - (here - 1) / 2) * 78 / cols, (.1 + (row + .5) * (high - .2) / k) / high * 100, cols === 4 ? 25 : 20.5, turn[(first + i) % 7]]);
    return { spots: out, high: high };
  }
  // seen: coming back from changing a dish, with how far the page was scrolled and the line that was changed
  function openTray(seen) {
    var T = mem.tray, all = pieces(), again = !!seen || !!$(".traybox .bill", O);
    if (!T.length) { open("traybox", '<div class="head"><h2>' + esc(L.tray) + "</h2>" + X() + '</div><div class="board"></div><p class="none hand">' + esc(L.empty) + '</p><button class="go x"><span>' + esc(L.emptyBtn) + "</span></button>", L.tray); $(".sheet", O).onclick = function (e) { if (e.target.closest(".x")) close(); }; return; }
    // Above twenty, equal dishes share a place and say how many they are
    var many = {}, show = all; if (all.length > 20) { all.forEach(function (id) { many[id] = (many[id] || 0) + 1; }); show = Object.keys(many); }
    show = show.slice().sort(function (a, b) { return (/^p/.test(b) - /^p/.test(a)) || (/^d/.test(a) - /^d/.test(b)); });
    var lie = show.length > 6 ? rows(show.length) : { spots: spots[show.length - 1], high: 2 / 3 };
    open("traybox" + (again ? " again" : ""), '<div class="head"><h2>' + esc(L.tray) + ' <span class="num">' + all.length + "</span></h2>" + X() + '</div><div class="board" style="aspect-ratio:' + (1 / lie.high).toFixed(3) + '">' + show.map(function (id, i) {
      var s = lie.spots[i]; return '<i data-w="' + (show.length === 1 && dishes[id].cat.id !== "drinks" ? 67 : s[2]) + '" style="left:' + s[0] + "%;top:" + s[1] + "%;rotate:" + s[3] + "deg;animation-delay:" + i * 25 + 'ms"><img src="' + pic(id) + '" alt="" decoding="sync">' + (many[id] > 1 ? '<b style="rotate:' + -s[3] + 'deg">×' + many[id] + "</b>" : "") + "</i>";
    }).join("") + "</div>" +
      '<div class="bill"><ul class="lines">' + T.map(function (t, i) {
        var d = dishes[t.id]; return '<li' + (seen && seen.line === i ? ' class="new"' : "") + '><img src="' + pic(t.id, 1) + '" alt=""><div><b>' + esc(name(d.name)) + "</b><p>" + say(t, lang, L).map(esc).join("<br>") + '</p><button class="edit" data-edit="' + i + '" aria-label="' + esc(L.edit + ": " + name(d.name)) + '">' + D.pencil() + "<span>" + esc(L.edit) + '</span></button></div><div class="by">' + money(cost(t) * t.n) + '<div class="step"><button data-i="' + i + '" data-by="-1" aria-label="' + esc(L.less + ": " + name(d.name)) + '">−</button><b>' + t.n + '</b><button data-i="' + i + '" data-by="1" aria-label="' + esc(L.more + ": " + name(d.name)) + '">+</button></div></div></li>';
      }).join("") + '</ul><p class="sum"><span>' + esc(L.total) + "</span>" + money(total()) + '</p></div><div class="end"><button class="go show"><span>' + esc(L.show) + '</span></button><small>' + esc(L.sent) + '</small><button class="clear">' + esc(L.clear) + "</button></div>", L.tray);
    // The sharp pictures are cut tight, so each gets a width by its shape: all dishes look equally big
    $$(".board i", O).forEach(function (q) {
      var im = $("img", q), seat = function () { var a = im.naturalWidth / im.naturalHeight; if (a) q.style.width = q.dataset.w * Math.min(.76 * Math.sqrt(a), .9, .9 * a) + "%"; };
      if (im.complete) seat(); im.onload = seat;
    });
    if (seen) $(".sheet", O).scrollTop = seen.top;
    $(".sheet", O).onclick = function (e) {
      var b = e.target.closest("button"), li = e.target.closest(".lines li"); if (!b && li) b = $(".edit", li); if (!b) return;
      if (b.dataset.edit) return openDish(dishes[T[b.dataset.edit].id], T[b.dataset.edit]);
      if (b.matches(".x")) return close(); if (b.matches(".show")) return openCounter();
      if (b.matches(".clear")) { mem.tray = []; keep(); count(); return openTray(); }
      var t = T[+b.dataset.i]; t.n += +b.dataset.by; var y = $(".sheet", O).scrollTop; if (t.n < 1) T.splice(+b.dataset.i, 1); keep(); count(); openTray(); $(".sheet", O).scrollTop = y;
    };
  }
  function openCounter() {
    var sl = F.staffLang, W = window.WORDS[sl];
    open("counter", '<div class="head"><h2>' + esc(W.counter) + "</h2>" + X() + '</div><ul dir="' + W.dir + '" lang="' + sl + '">' + mem.tray.map(function (t) { return "<li><b>" + t.n + '</b><div><strong>' + esc(name(dishes[t.id].name, sl)) + "</strong>" + say(t, sl, W).map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div></li>"; }).join("") + '</ul><p class="sum" dir="' + W.dir + '"><span>' + esc(W.total) + "</span>" + money(total()) + '</p><button class="go backto"><span>' + esc(L.back) + "</span></button>", L.counter);
    shut = function () { openTray(); }; $(".sheet", O).onclick = function (e) { if (e.target.closest(".x")) { shut = null; close(); } else if (e.target.closest(".backto")) openTray(); };
  }

  /* Language, what a guest doesn't eat, hours, Wi-Fi, address */
  function openInfo() {
    var w = F.info.wifi, today = new Date().getDay(), big2 = { he: "\u05e2\u05d1", ar: "\u0639\u0631", en: "EN", ru: "RU" };
    var day = function (i) { return new Intl.DateTimeFormat(lang, { weekday: "short" }).format(new Date(2026, 0, 4 + i)).replace(/^\u05d9\u05d5\u05dd /, ""); };
    open("about", '<div class="head"><h2>' + esc(name(F.brand)) + '<small class="hand">' + esc(L.all) + "</small></h2>" + X() + "</div>" +
      '<section class="wifi">' + D.wifi("sign") + "<dl><dt>" + esc(L.net) + "</dt><dd><bdi>" + esc(w.name) + "</bdi></dd><dt>" + esc(L.pass) + "</dt><dd><bdi>" + esc(w.password) + '</bdi></dd></dl><button class="copy">' + esc(L.copy) + "</button></section>" +
      "<h3>" + D.globe() + esc(L.lang) + '</h3><div class="tiles langs">' + F.languages.map(function (l) { return '<button data-lang="' + l + '" lang="' + l + '" aria-pressed="' + (l === lang) + '"><b aria-hidden="true">' + (big2[l] || l) + "</b><span>" + window.WORDS[l].me + "</span></button>"; }).join("") + "</div>" +
      '<section class="cant"><h3>' + esc(L.cant) + "</h3><p>" + esc(L.cantHint) + '</p><div class="tiles">' + Object.keys(L.a).map(function (k) { return '<button data-no="' + k + '" aria-pressed="' + (mem.no.indexOf(k) >= 0) + '">' + D[k]() + "<span>" + esc(L.a[k]) + "</span></button>"; }).join("") + "</div></section>" +
      "<h3>" + D.clock() + esc(L.hours) + '</h3><ol class="week">' + F.info.week.map(function (h, i) { return "<li" + (i === today ? ' aria-current="date"' : "") + "><span>" + esc(day(i)) + '</span><bdi dir="ltr">' + (h ? h.split("-").map(esc).join("<br>") : "–") + "</bdi></li>"; }).join("") + "</ol>" +
      "<h3>" + D.pin() + esc(L.where) + "</h3><p>" + esc(name(F.info.address)) + '</p><p class="small">' + esc(L.sample) + "</p>", L.info);
    $(".sheet", O).onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return; if (b.matches(".x")) return close();
      if (b.dataset.lang) { lang = mem.lang = b.dataset.lang; keep(); var y = $(".sheet", O).scrollTop; draw(); openInfo(); $(".sheet", O).classList.add("again"); $(".sheet", O).scrollTop = y; return; }
      if (b.dataset.no) { var k = b.dataset.no, i = mem.no.indexOf(k); if (i < 0) mem.no.push(k); else mem.no.splice(i, 1); b.setAttribute("aria-pressed", i < 0); keep(); marks(); F.menu.forEach(fill); return; }
      if (b.matches(".copy")) { var ok = function () { b.textContent = L.copied; }; try { navigator.clipboard.writeText(w.password).then(ok, function () {}); } catch (x) {} }
    };
  }

  // The main page stands in front of the menu (front.js)
  var front = window.FRONT && window.FRONT({ food: F, calm: calm, esc: esc, name: name, now: now, info: openInfo, rest: rest, begin: function () { watch(); }, words: function () { return L; }, lang: function () { return lang; } });
  draw(); rest();
  // The rest of the pictures come one after the other, so the first poster isn't held up
  function ahead() {
    var ids = []; F.menu.forEach(function (c) { c.dishes.forEach(function (d) { ids.push(d.id); }); });
    (function next() { var id = ids.shift(); if (id) big(id).done.then(next); else layers.forEach(function (k) { new Image().src = pic(k); }); })();
  }
  if (document.readyState === "complete") ahead(); else addEventListener("load", ahead);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(fit); document.fonts.addEventListener("loadingdone", fit); }
  var W0 = innerWidth; addEventListener("resize", function () { if (innerWidth !== W0) { W0 = innerWidth; fit(); } });
  var hash = location.hash.slice(1); if (hash && F.menu.some(function (c) { return c.id === hash; })) {
    // Once more when the letters are here, because they change the heights above it, unless the guest has moved on
    var there = function () { $("#" + hash).scrollIntoView(); at0 = scrollY; }, at0; there();
    if (document.fonts) document.fonts.ready.then(function () { requestAnimationFrame(function () { if (Math.abs(scrollY - at0) < 80) there(); }); });
  }
})();
