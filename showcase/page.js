/* nfc.mk sales page: the walk past the five plates */
(function () {
  "use strict";
  var root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)"), beside = matchMedia("(min-width: 60rem) and (min-height: 34rem)");
  var $ = function (s, el) { return (el || document).querySelector(s); }, $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* WhatsApp buttons open with the message already written */
  $$("a[data-wa]").forEach(function (a) { a.href = "https://wa.me/972552631814?text=" + encodeURIComponent(a.dataset.wa); });
  /* on a computer WhatsApp gets its own tab; on a phone the app opens over the page */
  if (matchMedia("(hover: hover)").matches) $$('a[href*="wa.me/"], #dock').forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; });

  var walk = $(".walk"), stage = $(".stage", walk), phone = $(".phone", stage), wave = $(".wave", stage), spots = $(".spots", stage);
  var says = $$(".say", stage), screens = $$(".scr", phone), last = says.length - 1;
  var themes = $$("meta[name=theme-color]"), quiet = themes.map(function (m) { return m.content; });
  var rail = $(".table", stage).appendChild(document.createElement("div")); rail.className = "rail";
  var plates = says.map(function (say, i) { var img = $(".plate", say); img.style.setProperty("--i", i); return img; });
  var walking = false, begun = 0, tapped = -1, shown = -1, turn = 0, gapX = 0, gapY = 0, ticking = false, now = "";

  function name(i) { return i ? says[i].dataset.plate : "google"; }
  function colour(i) { return getComputedStyle(root).getPropertyValue("--" + name(i)).trim(); }
  function room() { return walk.offsetHeight - stage.offsetHeight; }
  function go(i, fast) { scrollTo({ top: walk.offsetTop + room() * i / last, behavior: fast || still.matches ? "auto" : "smooth" }); }
  function pose(p) { stage.dataset.pose = p; }

  says.slice(1).forEach(function (say, k) {
    var b = document.createElement("button"); b.type = "button"; b.innerHTML = "<span></span>"; b.firstChild.textContent = say.dataset.name;
    b.addEventListener("click", function () { go(k + 1); }); spots.appendChild(b);
  });

  /* the bars of the browser and the space behind the page wear the colour of the table */
  function around() {
    var past = scrollY > walk.offsetTop + walk.offsetHeight - 80, c = past ? "" : now;
    themes.forEach(function (m, i) { if (m.content !== (c || quiet[i])) m.content = c || quiet[i]; });
    root.style.backgroundColor = past ? "#000" : c;
  }
  function paint(c) { stage.style.backgroundColor = now = c; around(); }

  /* ------------------------------------------------------------ is there room for the walk? */

  /* where the words of a stop end, measured from the top of the screen */
  function ends(i) { var e = $(i ? "p" : ".acts", says[i]); return says[i].offsetTop + e.offsetTop + e.offsetHeight; }

  /* The table starts right under the words, however long they are. When words, plate and phone don't fit on one screen
     (a small window, a phone on its side, very large text) the five plates become a plain list. */
  function fits() {
    if (!CSS.supports("height", "1svh")) return false;
    if (says.some(function (s) { return s.scrollHeight > s.clientHeight + 1; })) return false;
    if (beside.matches) return true;
    var view = says[1].offsetTop + says[1].offsetHeight, half = plates[1].offsetWidth * .275, gap = Math.max(10, view * .02);
    var first = Math.max(view * .68, ends(0) + gap + half);
    var rest = says.slice(1).reduce(function (low, s, k) { return Math.max(low, ends(k + 1) + gap + half); }, view * (innerWidth < 640 ? .51 : .46));
    if (first > view - half * .7 || rest > view - half * 1.6) return false;
    stage.style.setProperty("--low-first", first + "px"); stage.style.setProperty("--low", rest + "px");
    return true;
  }
  function set(yes) {
    root.classList.toggle("walks", yes); spots.hidden = !yes;
    plates.forEach(function (img, i) { var home = yes ? rail : says[i]; if (img.parentNode !== home) home.appendChild(img); });
    if (yes === walking) return;
    walking = yes; tapped = shown = -1; turn++; now = yes ? "" : colour(0);
    stage.style.backgroundColor = ""; wave.style.visibility = "hidden";
    says.forEach(function (s, i) { s.classList.toggle("on", yes && !i); });
    if (yes) pose("away");
  }
  function layout() {
    set(true); if (!fits()) set(false);
    if (walking) {
      var a = plates[0].getBoundingClientRect(), b = plates[1].getBoundingClientRect();
      gapX = b.left - a.left; gapY = b.top - a.top;
    }
    ask();
  }

  /* ------------------------------------------------------------ the walk itself */

  /* scrolling moves the table, but every plate gets a stretch where it lies still */
  function where() {
    var s = clamp((scrollY - walk.offsetTop) / room(), 0, 1) * last, i = Math.min(Math.floor(s), last - 1), f = clamp((s - i - .28) / .44, 0, 1);
    return still.matches ? Math.round(s) : i + f * f * (3 - 2 * f);
  }
  function frame() {
    ticking = false; around(); if (!walking) return;
    var at = where(), near = Math.round(at), off = Math.abs(at - near);
    rail.style.transform = "translate3d(" + (-at * gapX) + "px," + (-at * gapY) + "px,0)";
    if (near !== shown) {
      shown = near; stage.dataset.at = near;
      says.forEach(function (s, i) { s.classList.toggle("on", i === near); });
      [].forEach.call(spots.children, function (b, i) {
        b.classList.toggle("done", i < near);
        if (i === near - 1) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
    }
    if (performance.now() < begun) return;
    if (off < .02) { if (tapped !== near) tap(near); }
    else if (off > .06 && stage.dataset.pose !== "lift") { turn++; if (tapped !== near) tapped = -1; pose("lift"); }
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  function show(i) {
    screens.forEach(function (s) { s.classList.remove("on"); });
    var s = $("[data-for=" + name(i) + "]", phone); void s.offsetWidth; s.classList.add("on");
  }
  /* the phone touches the plate: the plate's colour runs over the table and its page opens */
  function tap(i) {
    var mine = ++turn, c = colour(i); tapped = i;
    if (still.matches) { pose("read"); paint(c); show(i); return; }
    pose("tap");
    setTimeout(function () {
      if (mine !== turn) return;
      show(i); if (now === c) return;
      var r = stage.getBoundingClientRect(), p = plates[i].getBoundingClientRect(), x = p.left + p.width / 2 - r.left, y = p.top + p.height / 2 - r.top;
      var far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)), from = "px at " + x + "px " + y + "px)";
      wave.style.backgroundColor = now = c; wave.style.visibility = "visible"; around();
      wave.animate([{ clipPath: "circle(0" + from }, { clipPath: "circle(" + far + from }], { duration: 750, easing: "cubic-bezier(.3,.1,.2,1)" }).onfinish = function () {
        if (now === c && walking) { stage.style.backgroundColor = c; wave.style.visibility = "hidden"; }
      };
    }, 210);
    setTimeout(function () { if (mine === turn) pose("read"); }, 460);
  }

  /* links to the plates, and the Tab key, reach a stop by walking there */
  document.addEventListener("click", function (e) {
    if (!walking || !e.target.closest('a[href="#services"]')) return;
    e.preventDefault(); go(1, true); $("a", says[1]).focus({ preventScroll: true });
  });
  stage.addEventListener("focusin", function (e) { var i = says.indexOf(e.target.closest(".say")); if (walking && i >= 0 && i !== shown) go(i, true); });

  if (!still.matches) { begun = performance.now() + 450; setTimeout(ask, 470); }
  layout();
  addEventListener("load", function () { if (walking && location.hash === "#services") go(1, true); });
  if (document.fonts) document.fonts.ready.then(layout);
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", layout);
})();

/* prices: build a set by tapping the plates */
(function () {
  "use strict";
  var $ = function (s, el) { return (el || document).querySelector(s); }, $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  var words = JSON.parse($("#words").textContent), wa = "https://wa.me/972552631814?text=";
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
    var i = $$("button", tray).indexOf(b), kind = KINDS[(KINDS.indexOf(b.dataset.type) + 1) % KINDS.length];
    SETS[count][i] = b.dataset.type = kind; dress(b, i); b.className = ""; void b.offsetWidth; b.className = "swap"; total();
  });
  if (count !== 5) deal(); else { $$("button", tray).forEach(dress); total(); }

  /* phones: an order button follows along wherever none is in sight */
  if ("IntersectionObserver" in window) {
    var near = new Set(), see = new IntersectionObserver(function (list) {
      list.forEach(function (x) { near[x.isIntersecting ? "add" : "delete"](x.target); }); dock.hidden = near.size > 0;
    });
    [$(".walk"), order, $(".own .acts"), $("#contact")].forEach(function (el) { see.observe(el); });

    /* the film of the sample café plays while it is on screen, unless it was stopped */
    var film = $(".film video"), hold = $(".hold"), inSight = false;
    var stopped = matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator.connection && navigator.connection.saveData);
    var roll = function () {
      if (inSight && !stopped) { if (!film.src) film.src = film.dataset.src; var p = film.play(); if (p) p.catch(function () {}); } else if (film.src) film.pause();
      $("use", hold).setAttribute("href", stopped ? "#i-play" : "#i-stop"); hold.setAttribute("aria-label", stopped ? hold.dataset.play : hold.dataset.stop);
    };
    hold.hidden = false; hold.addEventListener("click", function () { stopped = !stopped; roll(); });
    new IntersectionObserver(function (list) { inSight = list[0].isIntersecting; roll(); }, { threshold: .25 }).observe(film);
  }

  /* the form writes a WhatsApp message; nothing is sent from here */
  var form = $("#ask");
  function check(el) {
    var ok = el.value.trim() !== ""; $("#" + el.getAttribute("aria-describedby")).hidden = ok;
    if (ok) el.removeAttribute("aria-invalid"); else el.setAttribute("aria-invalid", "true");
    return ok;
  }
  $$("[required]", form).forEach(function (el) { el.addEventListener("input", function () { if (el.hasAttribute("aria-invalid")) check(el); }); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var wrong = $$("[required]", form).filter(function (el) { return !check(el); });
    if (wrong.length) { wrong[0].focus(); return; }
    var field = form.elements, more = field.more.value.trim(), plates = $$("[name=plates]:checked", form).map(function (c) { return c.value; });
    var lines = [words.ask, words.askName + ": " + field.name.value.trim(), words.askPlace + ": " + field.place.value.trim()];
    if (plates.length) lines.push(words.askPlates + ": " + plates.join(", "));
    if (more) lines.push(words.askMore + ": " + more);
    var a = document.createElement("a"); a.href = wa + encodeURIComponent(lines.join("\n"));
    if (matchMedia("(hover: hover)").matches) { a.target = "_blank"; a.rel = "noopener"; }
    document.body.appendChild(a); a.click(); a.remove();
    $("#f-note").textContent = words.sent;
  });
})();
