/* nfc.mk sales page: past the five plates.
   With a finger, the plates follow it sideways and every swipe ends on the next plate, never further. Up and down is the phone's own scrolling, so the prices are one swipe away.
   With a mouse, scrolling decides which plate comes next.
   Either way everything that moves is moved by transform and opacity alone, which the graphics chip does by itself. Keep it that way: no clip-path, filter or colour animations here. */
(function () {
  "use strict";
  var root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)"), finger = matchMedia("(pointer: coarse)"), beside = matchMedia("(min-width: 60rem) and (min-height: 34rem) and (pointer: fine)");
  var $ = function (s, el) { return (el || document).querySelector(s); }, $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* WhatsApp buttons open with the message already written */
  $$("a[data-wa]").forEach(function (a) { a.href = "https://wa.me/972552631814?text=" + encodeURIComponent(a.dataset.wa); });
  /* on a computer WhatsApp gets its own tab; on a phone the app opens over the page */
  if (matchMedia("(hover: hover)").matches) $$('a[href*="wa.me/"], #dock').forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; });

  var walk = $(".walk"), stage = $(".stage", walk), table = $(".table", stage), rail = $(".rail", stage), phone = $(".phone", stage), flood = $(".flood", stage), spots = $(".spots", stage);
  var says = $$(".say", stage), texts = $$(".words", stage), acts = $$(".acts", stage), screens = $$(".scr", phone), last = says.length - 1, dir = root.dir === "rtl" ? -1 : 1;
  var names = says.map(function (s, i) { return i ? s.dataset.plate : "google"; }), look = getComputedStyle(root);
  var colours = names.map(function (n) { return look.getPropertyValue("--" + n).trim(); });
  var plates = says.map(function (say, i) { var img = $(".plate", say); img.style.setProperty("--i", i); return img; });
  var themes = $$("meta[name=theme-color]"), quiet = themes.map(function (m) { return m.content; });
  var walking = false, swiping = false, at = 0, tapped = -1, now = "", past = false, atTop = true, next = 0, push = 0, spread = null;

  function pose(p) { stage.dataset.pose = p; }

  var tabs = says.slice(1).map(function (say, k) {
    var b = document.createElement("button"); b.type = "button"; b.innerHTML = "<i></i><span></span>"; b.lastChild.textContent = say.dataset.name;
    b.addEventListener("click", function () { go(k + 1); }); spots.appendChild(b); return b;
  });

  /* the bars of the browser wear the colour of the table */
  function wear() { themes.forEach(function (m, i) { var c = past || !now ? quiet[i] : now; if (m.content !== c) m.content = c; }); }

  /* ------------------------------------------------------------ is there room for it? */

  /* The table starts right under the words, however long they are: the first screen says more than the others, so it lies lower there.
     When words, plate and phone don't fit on one screen (a small window, a phone on its side, very large text) the five plates become a plain list. */
  function fits() {
    var box = $(".says", stage), room = box.offsetHeight, top = box.offsetTop, view = top + room;
    if (beside.matches) return says.every(function (s) { return s.scrollHeight <= room + 1; });
    var half = plates[1].offsetWidth * .275, tall = texts.map(function (t) { return t.offsetHeight; });
    var under = function (words) { return Math.max(top + words + Math.max(10, view * .02) + half, view * (innerWidth < 640 ? .51 : .46)); };
    low = [under(tall[0]), under(Math.max.apply(null, tall.slice(1)))];
    if (Math.max(low[0], low[1]) > view - half * 1.6) return false;
    stage.style.setProperty("--low-first", low[0] + "px"); stage.style.setProperty("--low", low[1] + "px");
    return true;
  }
  function set(yes) {
    root.classList.toggle("walks", yes); root.classList.toggle("swipes", yes && finger.matches); spots.hidden = !yes;
    plates.forEach(function (img, i) { var home = yes ? rail : says[i]; if (img.parentNode !== home) home.appendChild(img); });
    if (yes === walking) return;
    walking = yes; clearTimeout(next); tapped = -1; now = yes ? "" : colours[0]; stage.style.backgroundColor = ""; if (spread) { spread.cancel(); spread = null; }
    if (yes) pose("away");
  }
  function layout() {
    var was = walking, can = CSS.supports("height", "1svh"); set(can); if (can && !fits()) set(false);
    swiping = walking && finger.matches; drawn = [];
    from = walk.offsetTop; way = Math.max(1, walk.offsetHeight - stage.offsetHeight);
    reach = Math.ceil(Math.hypot(stage.offsetWidth, stage.offsetHeight) / (flood.offsetWidth / 2 || 90)) + 1;
    step = Math.abs(plates[1].getBoundingClientRect().left - plates[0].getBoundingClientRect().left) || 1;
    if (swiping) place(at); else { hush(); [table, phone, rail, flood].concat(texts).forEach(function (el) { ["transition", "transform", "opacity", "top"].forEach(function (p) { el.style[p] = ""; }); }); }
    if (walking && !was) { if (!swiping) at = stop(); arrive(); } else if (walking) mark();
    wear();
  }

  /* ------------------------------------------------------------ at a plate */

  function mark() {
    var passing = swiping && show;
    stage.dataset.at = at; if (!swiping) rail.style.setProperty("--at", at); spots.classList.toggle("passing", passing);
    says.forEach(function (s, i) { s.classList.toggle("on", i === at); s.classList.toggle("was", i < at); });
    tabs.forEach(function (b, k) {
      b.classList.toggle("done", k + 1 < at || (k + 1 === at && !passing));
      if (k + 1 === at) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    offer(mine || !swiping ? at : 0);
  }
  /* which pair of buttons shows */
  function offer(i) { acts.forEach(function (a, k) { a.classList.toggle("on", k === i); }); offered = i; }
  function arrive() {
    mark(); clearTimeout(next);
    if (still.matches) { tapped = at; open(); pour(); land(); return; }
    if (stage.dataset.pose === "away") { next = setTimeout(tap, 260); return; }
    pose("lift"); next = setTimeout(at === tapped ? land : tap, 320);
  }
  /* the phone touches the plate, the plate's colour runs over the table and its page opens */
  function tap() {
    pose("tap");
    next = setTimeout(function () { tapped = at; open(); pour(); next = setTimeout(land, 200); }, 140);
  }
  function land() { pose("read"); wait(); }
  function open() {
    clearTimeout(push); screens.forEach(function (s) { s.classList.toggle("on", s.dataset.for === names[at]); s.classList.remove("down"); });
    if (!still.matches) push = setTimeout(function () { screens.forEach(function (s) { s.classList.toggle("down", s.classList.contains("on")); }); }, 2300);          // the long page (Instagram) is pushed up a little later
  }
  function pour() {
    var c = colours[at]; if (c === now) return;
    if (spread) { stage.style.backgroundColor = now; spread.onfinish = null; spread.cancel(); spread = null; }
    now = c; wear();
    if (still.matches) { stage.style.backgroundColor = c; behind(); return; }
    flood.style.backgroundColor = c; if (swiping) flood.style.top = height(at) + "px";
    spread = flood.animate([{ transform: "scale(.03)" }, { transform: "scale(" + reach + ")" }], { duration: 680, easing: "cubic-bezier(.35,.25,.2,1)", fill: "forwards" });
    spread.onfinish = function () { stage.style.backgroundColor = c; spread.cancel(); spread = null; behind(); };
  }
  /* what shows when the page is pulled past its ends: the colour of its first screen, or of its last one */
  function behind() { root.style.backgroundColor = !atTop ? "#000" : swiping ? now : colours[0]; }
  function go(i) {
    /* with a mouse the stage stands still while the page scrolls under it, so a jump in there shows only as the next plate gliding in */
    if (!swiping) { scrollTo({ top: from + way * i / last, behavior: "instant" }); return; }
    mine = true; if (show) stopShow();
    if (i !== pos) glide(i, Math.abs(i - pos) > 1.5 ? 760 : 560, EASE); else offer(i);
  }

  /* ------------------------------------------------------------ with a mouse: scrolling */

  var from = 0, way = 1, reach = 10;
  function share() { return clamp((scrollY - from) / way, 0, 1) * last; }
  function stop() { return Math.round(share()); }
  /* a page that rests between two stops must not make the plates jump to and fro */
  function seek() { if (!walking || swiping) return; var s = share(); if (Math.abs(s - at) > .56) { at = Math.round(s); arrive(); } }

  /* ------------------------------------------------------------ with a finger: swiping */

  var EASE = "cubic-bezier(.4,0,.15,1)", low = [0, 0], step = 1, pos = 0, drawn = [], offered = 0, grip = null, dropped = 0, zoomed = false;

  /* how low the table lies: it rises on the way from the first screen to the first plate */
  function height(s) { return low[1] + (low[0] - low[1]) * (1 - clamp(s, 0, 1)); }
  /* Puts the table and the words where the finger has them: 2 is the second plate, 2.5 is halfway to the third. With ms they glide there. */
  function place(s, ms, ease) {
    var move = ms ? "transform " + ms + "ms " + ease : "none", y = height(s);
    pos = s; rail.style.transition = move; rail.style.transform = "translate3d(" + -s * step * dir + "px,0,0)";
    if (y !== drawn.y) { drawn.y = y; [table, phone].forEach(function (el) { el.style.transition = move; el.style.transform = "translate3d(0," + y + "px,0)"; }); }
    texts.forEach(function (text, i) {
      var off = clamp(i - s, -1, 1), see = clamp(1.12 - Math.abs(off) * 2, 0, 1); if (drawn[i] === off) return;
      drawn[i] = off;
      text.style.transition = ms ? move + ", opacity " + (see ? "260ms linear " + Math.round(ms * .3) + "ms" : "130ms linear") : "none";
      text.style.transform = "translate3d(" + off * step * dir + "px,0,0)"; text.style.opacity = see;
    });
    var near = mine ? Math.round(s) : 0; if (near !== offered) offer(near);
  }
  function glide(to, ms, ease) {
    clearTimeout(next); hush();
    if (still.matches) { place(to); at = to; arrive(); return; }
    place(to, ms, ease); at = to; mark();
    if (stage.dataset.pose !== "away") pose("lift");
    next = setTimeout(to === tapped ? land : tap, ms * .6);
  }

  stage.addEventListener("touchstart", function (e) {
    if (!swiping || zoomed) return;
    if (e.touches.length > 1) { if (grip && grip.side > 0) release(e.timeStamp); grip = null; return; }
    var t = e.touches[0]; grip = { x: t.clientX, y: t.clientY, side: 0, from: at, marks: [[e.timeStamp, t.clientX]] }; wait();
  }, { passive: true });
  stage.addEventListener("touchmove", function (e) {
    if (!grip || grip.side < 0) return;
    var t = e.touches[0], dx = t.clientX - grip.x, dy = t.clientY - grip.y;
    if (!grip.side) {
      if (Math.hypot(dx, dy) < 6) return;
      if (Math.abs(dx) <= Math.abs(dy)) { grip.side = -1; return; }          /* up and down is the page's own */
      grip.side = 1; grip.x += dx > 0 ? 6 : -6; dx = t.clientX - grip.x;
      grip.from = -new DOMMatrixReadOnly(getComputedStyle(rail).transform).m41 * dir / step;          /* where the table is right now, in the middle of a glide too */
      clearTimeout(next); mine = true; if (show) stopShow(); if (stage.dataset.pose !== "away") pose("lift");
    }
    if (e.cancelable) e.preventDefault();          /* or the page would creep up and down meanwhile */
    grip.marks.push([e.timeStamp, t.clientX]); if (grip.marks.length > 8) grip.marks.shift();
    /* never further than the next plate; past the first and the last one the table gives a little, as everything on a phone does */
    var s = clamp(grip.from - dx * dir / step, at - 1, at + 1); place(s < 0 ? s * .28 : s > last ? last + (s - last) * .28 : s);
  }, { passive: false });
  function release(when) {
    var m = grip.marks, z = m[m.length - 1], y = m.filter(function (k) { return z[0] - k[0] < 90; })[0], moved = pos - grip.from;
    var fast = z[0] > y[0] && when - z[0] < 70 ? (y[1] - z[1]) * dir / (z[0] - y[0]) : 0;          /* pixels in a millisecond, forwards */
    var side = Math.abs(fast) > .12 ? Math.sign(fast) : Math.abs(moved) * step > 72 ? Math.sign(moved) : 0;          /* a flick, or a slow pull of about a thumb's width */
    if (side * moved < 0 && Math.abs(moved) > .04) side = 0;          /* pulled one way and flicked back */
    var to = clamp(at + side, 0, last), far = Math.abs(to - pos) * step || 1; fast = fast * (to - pos) > 0 ? Math.abs(fast) : 0;
    /* the glide starts as fast as the finger was */
    var ms = clamp(fast ? 2.2 * far / fast : 240 + far, 260, 440);
    dropped = when; glide(to, ms, "cubic-bezier(.22," + clamp(.22 * fast * ms / far, .16, .9).toFixed(3) + ",.3,1)");
  }
  function lift(e) {
    if (!grip || e.touches.length) return;
    var g = grip, t = e.changedTouches[0]; if (g.side > 0) release(e.timeStamp); grip = null; if (g.side > 0) return;
    wait(); if (g.side || e.type !== "touchend" || e.target.closest("a, button")) return;
    /* a tap on the plate that peeks in from the side brings it here */
    var box = stage.getBoundingClientRect(), off = (t.clientX - box.left - box.width / 2) / step * dir, to = at + Math.sign(off);
    if (Math.abs(off) > .5 && to >= 0 && to <= last && Math.abs(t.clientY - box.top - height(at)) < plates[0].offsetWidth * .3) go(to);
  }
  stage.addEventListener("touchend", lift, { passive: true }); stage.addEventListener("touchcancel", lift, { passive: true });
  /* a swipe that began on a button must not press it */
  stage.addEventListener("click", function (e) { if (dropped && e.timeStamp - dropped < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
  /* whoever zoomed in moves the page around with the finger, not the plates */
  if (window.visualViewport) visualViewport.addEventListener("resize", function () { zoomed = visualViewport.scale > 1.05; stage.style.touchAction = zoomed ? "auto" : ""; });

  /* Until somebody takes over, the plates pass by themselves, like stories, and the first pair of buttons stays, so that nothing changes under a thumb.
     The wait at a plate is an animation, because that can be paused: it fills the line above the plate's name. */
  var show = !still.matches && !!stage.animate, mine = !show, near = true, turn = null, knob = document.createElement("button");
  function wait() {
    if (!swiping || !show || stage.dataset.pose !== "read") return;
    if (at === last) { stopShow(); return; }
    if (!turn) {
      turn = at ? tabs[at - 1].firstChild.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], 5000) : stage.animate(null, { delay: 6500, duration: 1 });
      turn.onfinish = function () { turn = null; glide(at + 1, 640, EASE); };
    }
    if (near && !grip && !document.hidden) turn.play(); else turn.pause();
  }
  function hush() { if (turn) { turn.onfinish = null; turn.cancel(); turn = null; } }
  function stopShow() {
    var half = turn && at; hush(); show = false;
    if (half) { tabs[at - 1].classList.add("done"); void spots.offsetWidth; }          /* a line that was half full is full at once, and doesn't start again */
    mark(); face();
  }
  function face() { $("use", knob).setAttribute("href", show ? "#i-stop" : "#i-play"); knob.setAttribute("aria-label", show ? spots.dataset.stop : spots.dataset.play); }
  knob.type = "button"; knob.className = "knob"; knob.innerHTML = '<svg aria-hidden="true"><use/></svg>'; spots.appendChild(knob); face();
  knob.addEventListener("click", function () {
    if (show) { mine = true; stopShow(); return; }
    show = true; mine = false; face(); mark(); if (at === last) glide(0, 760, EASE); else wait();
  });
  document.addEventListener("visibilitychange", wait);

  /* from the first screen the prices come up like a sheet that is pulled */
  stage.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!swiping || still.matches || !a) return;
    root.style.scrollBehavior = "smooth"; setTimeout(function () { root.style.scrollBehavior = ""; }, 900);
  });
  /* links to the plates, and the Tab key, reach a stop by going there */
  document.addEventListener("click", function (e) {
    if (!walking || !e.target.closest('a[href="#services"]')) return;
    e.preventDefault(); if (swiping) scrollTo({ top: from, behavior: "instant" }); go(1); $("a", says[1]).focus({ preventScroll: true });
  });
  stage.addEventListener("focusin", function (e) { var i = says.indexOf(e.target.closest(".say")); if (walking && i >= 0 && e.target.matches(":focus-visible")) go(i); });

  pose("away"); layout();
  plates.forEach(function (img) { if (img.decode) img.decode().catch(function () {}); });      // unpacked now, not in the middle of a glide
  addEventListener("load", function () { if (walking && location.hash === "#services") go(1); });
  addEventListener("scroll", seek, { passive: true });
  /* The stage, its top bar and the words can change their size at any time: the letters arrive, somebody turns the phone, and an app may first show the page and only then
     give it the whole screen and push it down under its own buttons (the Claude app does). Then the table moves along at once, or the words would lie on top of the plates.
     This runs after the browser has measured and before it draws, so nobody sees it. The bars of a phone's browser, which slide in and out, change none of these sizes.
     "border-box", because the room for an app's own bar is padding, and padding alone would not count. */
  var sizes = new ResizeObserver(function () { layout(); });
  [stage, $(".bar", stage)].concat(texts).forEach(function (el) { sizes.observe(el, { box: "border-box" }); });
  if (finger.addEventListener) finger.addEventListener("change", layout);          /* a mouse was connected to a tablet, or taken away */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (l) { past = !l[l.length - 1].isIntersecting; wear(); }, { rootMargin: "0px 0px -90% 0px" }).observe(walk);
    new IntersectionObserver(function (l) { near = l[l.length - 1].intersectionRatio >= .6; wait(); }, { threshold: .6 }).observe(stage);
    var ends = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { atTop = x.target === walk; behind(); } }); });
    ends.observe(walk); ends.observe($(".foot"));
  }
})();

/* prices: build a set by tapping the plates */
(function () {
  "use strict";
  var $ = function (s, el) { return (el || document).querySelector(s); }, $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var words = JSON.parse($("#words").textContent), wa = "https://wa.me/972552631814?text=", still = matchMedia("(prefers-reduced-motion: reduce)");
  var say = function (key, o) { return words[key].replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); };
  var PRICES = { 1: 200, 2: 300, 5: 500, 10: 800 }, KINDS = ["instagram", "bit", "google", "wifi"];
  /* what we suggest for each size; from there every plate can be swapped */
  var SETS = {
    1: ["bit"], 2: ["bit", "google"],
    5: ["instagram", "instagram", "instagram", "bit", "google"],
    10: ["instagram", "instagram", "instagram", "instagram", "wifi", "wifi", "wifi", "wifi", "bit", "google"]
  };
  var tray = $(".tray"), order = $("#order"), dock = $("#dock"), picture = {}, count = 5;
  $$(".plate").forEach(function (img) { var m = /plate-(\w+)-/.exec(img.src); if (m) picture[m[1]] = img.srcset; });

  function dress(b, i) {
    var kind = b.dataset.type, img = $("img", b);
    img.sizes = Math.ceil(img.offsetWidth) + "px"; img.srcset = picture[kind];
    $("span", b).innerHTML = words.short[kind] + " <small>" + words.place[kind] + "</small>";
    b.setAttribute("aria-label", say("swap", { i: i + 1, n: count, name: words.short[kind] + " " + words.place[kind] }));
  }
  /* the plate turns over, and its other side is the next kind */
  function flip(b, i) {
    var img = $("img", b);
    if (still.matches || !img.animate) { dress(b, i); return; }
    var side = function (deg) { return { transform: "perspective(40rem) rotateY(" + deg + "deg)" }; };
    img.animate([side(0), side(90)], { duration: 120, easing: "ease-in" }).onfinish = function () {
      dress(b, i); img.animate([side(-90), side(0)], { duration: 260, easing: "cubic-bezier(.2,.9,.3,1.2)" });
    };
  }
  function total() {
    var set = SETS[count], price = PRICES[count], n = {}, full = 200 * count;
    set.forEach(function (k) { n[k] = (n[k] || 0) + 1; });
    var kinds = KINDS.filter(function (k) { return n[k]; }).sort(function (a, b) { return n[b] - n[a]; });
    var o = { n: count, price: price, name: words.names[set[0]], mix: kinds.map(function (k) { return n[k] + " " + words.names[k]; }).join(", ") };
    $(".mix").innerHTML = kinds.map(function (k, i) {
      var text = say(n[k] > 1 ? "plates" : "plate", { n: n[k], name: '<span class="nb">' + words.names[k] + "</span>" }) + " " + words.spots[k];
      return (!i ? "" : i < kinds.length - 1 ? ", " : /^\d/.test(text) ? words.andNumber : words.and) + text;
    }).join("");
    $(".price strong").textContent = "₪" + price;
    $(".price .each").innerHTML = say("each", { each: price / count }) + (full > price ? ' <span class="was">' + words.instead + " <s>₪200</s></span>" : "");
    $(".price .save").textContent = full > price ? say("save", { save: (full - price).toLocaleString("en") }) : "";
    $(".price .save").hidden = full === price;
    $("span", order).textContent = say(count > 1 ? "many" : "one", o);
    $("span", dock).textContent = say(count > 1 ? "dockMany" : "dockOne", o);
    order.href = dock.href = wa + encodeURIComponent(say(count > 1 ? "waMany" : "waOne", o));
  }
  function deal() {
    tray.dataset.count = count;
    while (tray.children.length > count) tray.lastElementChild.remove();
    while (tray.children.length < count) tray.appendChild(tray.firstElementChild.cloneNode(true));
    $$("button", tray).forEach(function (b, i) { b.dataset.type = SETS[count][i]; dress(b, i); b.style.setProperty("--k", i); b.className = ""; void b.offsetWidth; b.className = "deal"; });
    total();
  }
  $$("input[name=count]").forEach(function (r) { r.addEventListener("change", function () { count = +r.value; deal(); }); if (r.checked) count = +r.value; });
  tray.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var i = $$("button", tray).indexOf(b);
    SETS[count][i] = b.dataset.type = KINDS[(KINDS.indexOf(b.dataset.type) + 1) % KINDS.length]; b.className = ""; flip(b, i); total();
  });
  if (count !== 5) deal(); else { $$("button", tray).forEach(dress); total(); }
  /* all four pictures are there before the first plate turns over */
  addEventListener("load", function () { KINDS.forEach(function (k) { var im = new Image(); im.sizes = $("img", tray).sizes; im.srcset = picture[k]; }); });

  if ("IntersectionObserver" in window) {
    /* phones: an order button follows along wherever none is in sight */
    var near = new Set(), see = new IntersectionObserver(function (list) {
      list.forEach(function (x) { near[x.isIntersecting ? "add" : "delete"](x.target); }); dock.hidden = near.size > 0;
    }, { rootMargin: "-1px" });
    [$(".walk"), order, $(".own"), $("#contact")].forEach(function (el) { see.observe(el); });

    /* the bubbles and the chat pop up when they come into view, once */
    if (!still.matches) {
      var pop = new IntersectionObserver(function (list) {
        list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove("wait"); pop.unobserve(x.target); } });
      }, { rootMargin: "0px 0px -18% 0px" });
      $$(".proof ul, .chat").forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("wait"); pop.observe(el); } });
    }

    /* the film of the sample café plays while it is on screen, unless it was stopped. The two names above it light up with it, and jump to their part */
    var film = $(".film video"), hold = $(".hold"), parts = $$(".parts button"), enter = +film.dataset.menu, leave = +film.dataset.home, inSight = false;
    var stopped = still.matches || !!(navigator.connection && navigator.connection.saveData);
    var roll = function () {
      if (inSight && !stopped) {
        if (!film.src) film.src = film.dataset.src;
        var p = film.play(); if (p) p.catch(function (e) { if (e.name === "NotAllowedError") { stopped = true; roll(); } });          // an iPhone that saves its battery waits for a tap
      } else if (film.src) film.pause();
      $("use", hold).setAttribute("href", stopped ? "#i-play" : "#i-stop"); hold.setAttribute("aria-label", stopped ? hold.dataset.play : hold.dataset.stop);
    };
    var light = function () { var menu = film.currentTime >= enter && film.currentTime < leave; parts.forEach(function (b, i) { b.setAttribute("aria-pressed", String(!!i === menu)); }); };
    hold.hidden = false; hold.addEventListener("click", function () { stopped = !stopped; roll(); });
    $(".parts").hidden = false; film.addEventListener("timeupdate", light);
    parts.forEach(function (b, i) {
      b.addEventListener("click", function () {
        var jump = function () { film.currentTime = i ? enter - .5 : 0; };
        stopped = false; roll(); if (film.readyState) jump(); else film.addEventListener("loadedmetadata", jump, { once: true });
      });
    });
    new IntersectionObserver(function (list) { inSight = list[list.length - 1].isIntersecting; roll(); }, { threshold: .25 }).observe(film);
  }

  /* the message box opens WhatsApp with what was written; nothing is sent from here */
  var form = $("#ask"), box = $("#f-more");
  box.addEventListener("input", function () { box.style.height = "auto"; box.style.height = box.scrollHeight + 2 + "px"; });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var a = document.createElement("a"); a.href = wa + encodeURIComponent(box.value.trim() || words.ask);
    if (matchMedia("(hover: hover)").matches) { a.target = "_blank"; a.rel = "noopener"; }
    document.body.appendChild(a); a.click(); a.remove();
    $("#f-note").textContent = words.sent;
  });
})();
