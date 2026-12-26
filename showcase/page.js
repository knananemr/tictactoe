/* nfc.mk sales page: past the five plates.
   Scrolling only decides which plate comes next. Everything that then moves is moved by transform and opacity alone, which the graphics chip does by itself,
   so nothing is redrawn on the way and a slow or busy phone doesn't make it stutter. Keep it that way: no work per scroll step, no clip-path, filter or colour animations here. */
(function () {
  "use strict";
  var root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)"), beside = matchMedia("(min-width: 60rem) and (min-height: 34rem)"), finger = matchMedia("(pointer: coarse)");
  var $ = function (s, el) { return (el || document).querySelector(s); }, $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* WhatsApp buttons open with the message already written */
  $$("a[data-wa]").forEach(function (a) { a.href = "https://wa.me/972552631814?text=" + encodeURIComponent(a.dataset.wa); });
  /* on a computer WhatsApp gets its own tab; on a phone the app opens over the page */
  if (matchMedia("(hover: hover)").matches) $$('a[href*="wa.me/"], #dock').forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; });

  var walk = $(".walk"), stage = $(".stage", walk), rail = $(".rail", stage), phone = $(".phone", stage), flood = $(".flood", stage), spots = $(".spots", stage);
  var says = $$(".say", stage), screens = $$(".scr", phone), last = says.length - 1;
  var names = says.map(function (s, i) { return i ? s.dataset.plate : "google"; }), look = getComputedStyle(root);
  var colours = names.map(function (n) { return look.getPropertyValue("--" + n).trim(); });
  var plates = says.map(function (say, i) { var img = $(".plate", say); img.style.setProperty("--i", i); return img; });
  var themes = $$("meta[name=theme-color]"), quiet = themes.map(function (m) { return m.content; });
  var walking = false, at = 0, tapped = -1, now = "", past = false, from = 0, way = 1, reach = 10, next = 0, spread = null;

  function pose(p) { stage.dataset.pose = p; }
  /* the stage stands still while the page scrolls under it, so a jump in there shows only as the next plate gliding in */
  function go(i) { scrollTo({ top: from + way * i / last, behavior: "instant" }); }

  says.slice(1).forEach(function (say, k) {
    var b = document.createElement("button"); b.type = "button"; b.innerHTML = "<span></span>"; b.firstChild.textContent = say.dataset.name;
    b.addEventListener("click", function () { go(k + 1); }); spots.appendChild(b);
  });

  /* the bars of the browser wear the colour of the table */
  function wear() { themes.forEach(function (m, i) { var c = past || !now ? quiet[i] : now; if (m.content !== c) m.content = c; }); }

  /* ------------------------------------------------------------ is there room for it? */

  /* The table starts right under the words, however long they are. When words, plate and phone don't fit on one screen
     (a small window, a phone on its side, very large text) the five plates become a plain list. */
  function fits() {
    var box = $(".says", stage), room = box.offsetHeight, top = box.offsetTop, view = top + room;
    var words = says.map(function (s) { return $(".words", s).offsetHeight; });
    if (beside.matches) return says.every(function (s) { return s.scrollHeight <= room + 1; });
    var half = plates[1].offsetWidth * .275, gap = Math.max(10, view * .02);
    var first = Math.max(view * .66, top + words[0] + gap + half);
    var rest = Math.max.apply(null, words.slice(1).concat(0)) + top + gap + half; rest = Math.max(rest, view * (innerWidth < 640 ? .51 : .46));
    if (first > view - half * .7 || rest > view - half * 1.6) return false;
    stage.style.setProperty("--low-first", first + "px"); stage.style.setProperty("--low", rest + "px");
    return true;
  }
  function set(yes) {
    root.classList.toggle("walks", yes); spots.hidden = !yes;
    plates.forEach(function (img, i) { var home = yes ? rail : says[i]; if (img.parentNode !== home) home.appendChild(img); });
    if (yes === walking) return;
    walking = yes; clearTimeout(next); tapped = -1; now = yes ? "" : colours[0]; stage.style.backgroundColor = ""; if (spread) { spread.cancel(); spread = null; }
    if (yes) pose("away");
  }
  function layout() {
    var was = walking, can = CSS.supports("height", "1svh"); set(can); if (can && !fits()) set(false);
    from = walk.offsetTop; way = Math.max(1, walk.offsetHeight - stage.offsetHeight);
    reach = Math.ceil(Math.hypot(stage.offsetWidth, stage.offsetHeight) / (flood.offsetWidth / 2 || 90)) + 1;
    if (walking && !was) { at = stop(); arrive(); }
    wear();
  }

  /* ------------------------------------------------------------ from plate to plate */

  function share() { return clamp((scrollY - from) / way, 0, 1) * last; }
  function stop() { return Math.round(share()); }
  function arrive() {
    stage.dataset.at = at; rail.style.setProperty("--at", at);
    says.forEach(function (s, i) { s.classList.toggle("on", i === at); s.classList.toggle("was", i < at); });
    [].forEach.call(spots.children, function (b, i) {
      b.classList.toggle("done", i < at);
      if (i === at - 1) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    clearTimeout(next);
    if (still.matches) { tapped = at; pose("read"); open(); pour(); return; }
    if (stage.dataset.pose === "away") { next = setTimeout(tap, 260); return; }
    pose("lift"); next = setTimeout(at === tapped ? function () { pose("read"); } : tap, 320);
  }
  /* a finger that rests between two stops must not make the plates jump to and fro */
  function seek() { if (!walking) return; var s = share(); if (Math.abs(s - at) > .56) { at = Math.round(s); arrive(); } }

  /* the phone touches the plate, the plate's colour runs over the table and its page opens */
  function tap() {
    tapped = at; pose("tap");
    next = setTimeout(function () { open(); pour(); next = setTimeout(function () { pose("read"); }, 200); }, 140);
  }
  function open() { screens.forEach(function (s) { s.classList.toggle("on", s.dataset.for === names[at]); }); }
  function pour() {
    var c = colours[at]; if (c === now) return;
    if (spread) { stage.style.backgroundColor = now; spread.onfinish = null; spread.cancel(); spread = null; }
    now = c; wear();
    if (still.matches) { stage.style.backgroundColor = c; return; }
    flood.style.backgroundColor = c;
    spread = flood.animate([{ transform: "scale(.03)" }, { transform: "scale(" + reach + ")" }], { duration: 680, easing: "cubic-bezier(.35,.25,.2,1)", fill: "forwards" });
    spread.onfinish = function () { stage.style.backgroundColor = c; spread.cancel(); spread = null; };
  }

  /* a swipe sideways moves on to the next plate too */
  var x0 = null, y0 = 0, dir = root.dir === "rtl" ? -1 : 1;
  stage.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (x0 === null || !walking) return;
    var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) > 44 && Math.abs(dx) > 1.6 * Math.abs(dy)) go(clamp(at + (dx < 0 ? dir : -dir), 0, last));
  }, { passive: true });

  /* links to the plates, and the Tab key, reach a stop by going there */
  document.addEventListener("click", function (e) {
    if (!walking || !e.target.closest('a[href="#services"]')) return;
    e.preventDefault(); go(1); $("a", says[1]).focus({ preventScroll: true });
  });
  stage.addEventListener("focusin", function (e) { var i = says.indexOf(e.target.closest(".say")); if (walking && i >= 0 && e.target.matches(":focus-visible")) go(i); });

  pose("away"); layout();
  plates.forEach(function (img) { if (img.decode) img.decode().catch(function () {}); });      // unpacked now, not in the middle of a glide
  addEventListener("load", function () { if (walking && location.hash === "#services") go(1); });
  if (document.fonts) document.fonts.ready.then(layout);
  addEventListener("scroll", seek, { passive: true });
  /* on a phone the bars of the browser slide in and out while scrolling; that changes nothing here */
  var w = innerWidth, h = innerHeight, soon = 0;
  addEventListener("resize", function () {
    if (finger.matches && innerWidth === w && Math.abs(innerHeight - h) < 140) return;
    w = innerWidth; h = innerHeight; clearTimeout(soon); soon = setTimeout(layout, 80);
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (l) { past = !l[l.length - 1].isIntersecting; wear(); }, { rootMargin: "0px 0px -90% 0px" }).observe(walk);
    /* what shows when the page is pulled past its ends: the colour of its first screen, or of its last one */
    var ends = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) root.style.backgroundColor = x.target === walk ? colours[0] : "#000"; }); });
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
    $("span", b).textContent = words.short[kind];
    b.setAttribute("aria-label", say("swap", { i: i + 1, n: count, name: words.names[kind] }));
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
    $(".price .each").textContent = say("each", { each: price / count });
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
