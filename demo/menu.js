/*
 * The menu itself. Reads config.js (the café), words.js (the interface in four languages) and round.js (the table).
 * No framework, no build step, no tracking. Nothing a guest picks ever leaves the phone.
 *
 * home.js, here called HOME, adds the café's main page in front of it. Without that file the menu stands alone.
 */
(function () {
  "use strict";

  var C = window.MENU_CONFIG, W = window.MENU_WORDS, I = window.MENU_ICONS, T = window.MENU_ROUND;
  var root = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, from) { return [].slice.call((from || document).querySelectorAll(sel)); };
  var info = C.info || {}, contact = (C.tap && C.tap.contact) || {}, CUR = C.currency || "₪", PICKS = C.picks !== false;
  var LANGS = (C.languages || ["he", "en"]).filter(function (l) { return W[l]; });
  var DEFAULT = W[C.defaultLang] ? C.defaultLang : LANGS[0], STAFF = W[C.staffLang] ? C.staffLang : DEFAULT;
  var HOME = null;
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var wide = matchMedia("(min-width: 1000px)");

  /* ---------- the café's data ---------- */

  var LOOKS = [
    { day: "#E8C499", night: "#3B2312", tone: "#A9683A" }, { day: "#CBDD9A", night: "#20341A", tone: "#6E8B3D" },
    { day: "#F4AE90", night: "#47180F", tone: "#C2482F" }, { day: "#F6D273", night: "#42300C", tone: "#E3A93A" },
    { day: "#F2B9C4", night: "#431727", tone: "#C25A75" }, { day: "#BCD6E8", night: "#14293A", tone: "#2E6E7E" }
  ];
  var OLD_TAGS = { "vegan": "vegan", "vegetarian": "vegetarian", "spicy": "spicy", "gluten free": "gluten", "dairy free": "milk" };
  var ITEMS = [], BY = {};

  var CATS = (C.categories || []).map(function (c, ci) {
    var look = LOOKS[ci % LOOKS.length], ground = c.ground || {};
    var cat = { id: c.id, name: c.name, rows: c.layout === "rows", day: ground.day || look.day, night: ground.night || look.night, items: [] };
    (c.items || []).forEach(function (it) {
      if (it.hidden) return;
      var tags = [], free = [], flags = {};
      (it.tags || []).forEach(function (t) {
        if (t === "new") tags.push("isNew"); else if (t === "popular") tags.push("popular");
        else if (t && typeof t === "object") {
          var known = OLD_TAGS[String(t.en || "").toLowerCase()];
          if (known === "gluten" || known === "milk") { free.push(known); tags.push(t); }
          else if (known) flags[known] = true; else tags.push(t);
        }
      });
      var x = {
        id: String(it.id), cat: cat, price: +it.price || 0, name: it.name, desc: it.desc || it.description, ingredients: it.ingredients,
        pic: it.dish ? { s: it.dish + "-s.webp", l: it.dish + "-l.webp", cut: true } : it.image ? { s: it.image, l: it.image, cut: false } : null,
        scale: it.scale || 1, tall: !!it.tall, tone: it.tone || c.tone || look.tone, sizes: it.sizes || [], extras: it.extras || [], tags: tags, free: free,
        steam: it.steam || null, contains: it.contains || null, vegan: !!(it.vegan || flags.vegan), vegetarian: !!(it.vegetarian || flags.vegetarian), spicy: !!(it.spicy || flags.spicy),
        goesWith: it.goesWith || [], soldOut: !!it.soldOut, featured: !!it.featured
      };
      cat.items.push(x); ITEMS.push(x); BY[x.id] = x;
    });
    return cat;
  }).filter(function (c) { return c.items.length; });

  /* ---------- what this phone remembers ---------- */

  var KEY = "menu:" + location.pathname.replace(/[^/]*$/, "") + ":";
  function load(k) { try { return JSON.parse(localStorage.getItem(KEY + k)); } catch (e) { return null; } }
  function keep(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }

  /* ?lang=en&light=night&size=large&t=7&item=f01&at=13:30, or the same as one #en-night-large-t7-f01-at1330. #menu skips the main page */
  var ask = (function () {
    var out = {}, q = new URLSearchParams(location.search);
    ["lang", "light", "size", "t", "item", "at", "page"].forEach(function (k) { if (q.get(k)) out[k] = q.get(k); });
    if (!out.page) out.page = root.dataset.page;      // menu.html
    var hash = ""; try { hash = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* not ours */ }
    hash.split("-").forEach(function (p) {
      var m; p = p.replace(/^.*\//, "");      // links to a dish in the menu before this one looked like #coffee/c01
      if (W[p]) out.lang = p; else if (p === "day" || p === "night" || p === "auto") out.light = p;
      else if (p === "large" || p === "normal") out.size = p; else if ((m = /^t(\d{1,3})$/.exec(p))) out.t = m[1];
      else if ((m = /^at(\d\d)(\d\d)$/.exec(p))) out.at = m[1] + ":" + m[2]; else if (BY[p]) out.item = p; else if (p === "menu") out.page = p;
    });
    return out;
  })();

  function now() {
    var d = new Date(), m = /^(\d{1,2}):(\d\d)$/.exec(ask.at || "");
    if (m) d.setHours(+m[1], +m[2], 0, 0);
    return d;
  }
  function phoneLang() {
    var list = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i]).slice(0, 2).toLowerCase(); if (l === "iw") l = "he";
      if (LANGS.indexOf(l) >= 0) return l;
    }
    return DEFAULT;
  }

  var prefs = load("prefs") || {}, saved = load("table") || {};
  if (!saved.at || Date.now() - saved.at > 5 * 3600e3) saved = {};
  var S = {
    lang: LANGS.indexOf(ask.lang) >= 0 ? ask.lang : LANGS.indexOf(prefs.lang) >= 0 ? prefs.lang : phoneLang(),
    size: ask.size === "large" || ask.size === "normal" ? ask.size : prefs.size || "normal",
    light: /^(day|night|auto)$/.test(ask.light || "") ? ask.light : prefs.light || "auto",
    table: /^\d{1,3}$/.test(ask.t || "") ? ask.t : saved.table || (C.table ? String(C.table) : ""),
    picks: (saved.picks || []).filter(function (p) { return BY[p.id]; }), allergies: saved.allergies || [], note: saved.note || "",
    hide: [], diet: []
  };
  function keepPrefs() { keep("prefs", { lang: S.lang, size: S.size, light: S.light }); }
  function keepTable() { keep("table", { at: Date.now(), table: S.table, picks: S.picks, allergies: S.allergies, note: S.note }); }

  /* ---------- words, prices, colours ---------- */

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tx(o, lang) {
    if (o == null || typeof o !== "object") return o == null ? "" : String(o);
    return o[lang || S.lang] || o[DEFAULT] || o.en || o[Object.keys(o)[0]] || "";
  }
  function w(k, v, lang) {
    var s = W[lang || S.lang][k]; if (s == null) s = W.en[k] || "";
    return v ? s.replace(/\{(\w)\}/g, function (m, x) { return v[x] == null ? "" : v[x]; }) : s;
  }
  function big(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function amount(n) { var p = String(Math.round(n * 100) / 100).split("."); return p[0].replace(/\B(?=(\d{3})+$)/g, ",") + (p[1] ? "." + (p[1] + "0").slice(0, 2) : ""); }
  function money(n) { return '<bdi class="money" dir="ltr">' + esc(CUR) + amount(n) + "</bdi>"; }
  function cost(n) { return n > 0 ? money(n) : ""; }      // a dish without a price shows none
  function icon(n) { return '<svg class="i" viewBox="0 0 256 256" aria-hidden="true"><path d="' + I[n] + '"/></svg>'; }
  function start() { return W[S.lang].dir === "rtl" ? "right" : "left"; }
  function end() { return W[S.lang].dir === "rtl" ? "left" : "right"; }
  function safeUrl(u) { return /^(https?:|tel:|mailto:)/i.test(u || "") ? u : ""; }

  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function lum(c) { return c.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  var DARK = [43, 18, 8], PALE = [255, 250, 243];
  /* Dark or pale lettering on a dish's colour, whichever reads better */
  function inkOn(hex) { return contrast(rgb(hex), DARK) >= contrast(rgb(hex), PALE) ? DARK : PALE; }
  function css(c) { return "rgb(" + c.map(Math.round).join(",") + ")"; }
  /* The shadow a colour throws on itself: deeper and just as rich. Plain black on it would look dirty */
  function shade(c) { return css(c.map(function (v) { return v * 0.35 + v * v / 255 * 0.52; })); }
  function toneVars(hex, given) {
    var ink = given || inkOn(hex), dark = ink === DARK, pill = dark ? "rgba(255,255,255,.62)" : "rgba(255,246,234,.18)";
    if (!dark && hex[0] === "#" && contrast(rgb(hex).map(function (v, i) { return v + (PALE[i] - v) * 0.18; }), PALE) < 4.6) pill = "rgba(20,5,0,.24)";      // a lighter button would swallow its own price
    return "--tone:" + hex + ";--shade:" + shade(hex[0] === "#" ? rgb(hex) : hex.match(/\d+/g).map(Number)) + ";--ink:" + css(ink) + ";--paper:" + css(dark ? DARK : PALE) + ";--on-paper:" + (dark ? css(PALE) : "#2B1208") + ";--sheen:" + (dark ? 0.34 : 0.13) + ";--pill:" + pill;
  }

  function isNight() {
    if (S.light !== "auto") return S.light === "night";
    var host = root.getAttribute("data-theme");
    if (host === "dark" || host === "light") return host === "dark";
    if (matchMedia("(prefers-color-scheme: dark)").matches) return true;
    var h = now().getHours(); return h >= 19 || h < 6;
  }

  /* ---------- opening hours ---------- */

  var DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  function mins(t) { var m = /^(\d{1,2}):(\d\d)$/.exec(t.trim()); return m ? +m[1] * 60 + +m[2] : null; }
  function ranges(d) {
    var s = info.week && info.week[DAYS[(d + 7) % 7]];
    if (!s || /closed/i.test(s)) return [];
    return String(s).split(",").map(function (r) { var p = r.split("-"); return { from: mins(p[0]), to: mins(p[1] || ""), a: p[0].trim(), b: (p[1] || "").trim() }; })
      .filter(function (r) { return r.from != null && r.to != null; });
  }
  function dayName(d, form) { return new Intl.DateTimeFormat(W[S.lang].locale, { weekday: form || "long" }).format(new Date(2026, 1, 1 + d)); } // 1 Feb 2026 is a Sunday
  function openNow() {
    if (!info.week) return null;
    var t = now(), d = t.getDay(), m = t.getHours() * 60 + t.getMinutes(), i, r;
    var last = ranges(d - 1);
    for (i = 0; i < last.length; i++) if (last[i].to <= last[i].from && m < last[i].to) return { open: true, text: w("openUntil", { t: last[i].b }) };
    var today = ranges(d);
    for (i = 0; i < today.length; i++) { r = today[i]; if (m >= r.from && (m < r.to || r.to <= r.from)) return { open: true, text: w("openUntil", { t: r.b }) }; }
    for (i = 0; i < today.length; i++) if (today[i].from > m) return { open: false, text: w("opensAt", { t: today[i].a }) };
    for (i = 1; i <= 7; i++) {
      r = ranges(d + i); if (!r.length) continue;
      return { open: false, text: i === 1 && r[0].from <= m ? w("opensAt", { t: r[0].a }) : w("opensDay", { d: dayName((d + i) % 7, "short"), t: r[0].a }) };      // the next time a clock shows that hour: it needs no day
    }
    return null;
  }

  /* ---------- filter: what a guest can't eat ---------- */

  function clash(list, hide) { return list.some(function (x) { return hide.indexOf(x) >= 0; }); }
  /* Does this dish fit the filter? If one extra makes it fit (oat milk instead of milk), say which. */
  function fits(it) {
    if (S.diet.indexOf("vegan") >= 0 && !it.vegan) return null;
    if (S.diet.indexOf("vegetarian") >= 0 && !it.vegan && !it.vegetarian) return null;
    if (!S.hide.length) return { extra: -1 };
    if (!it.contains) return S.hide.every(function (h) { return it.free.indexOf(h) >= 0 || (it.vegan && /^(milk|eggs|fish)$/.test(h)); }) ? { extra: -1 } : null;
    if (!clash(it.contains, S.hide)) return { extra: -1 };
    for (var i = 0; i < it.extras.length; i++) {
      var e = it.extras[i]; if (!e.without) continue;
      if (!clash(it.contains.filter(function (c) { return e.without.indexOf(c) < 0; }).concat(e.contains || []), S.hide)) return { extra: i };
    }
    return null;
  }
  function filtering() { return S.hide.length + S.diet.length > 0; }
  function shown() { return ITEMS.filter(fits); }
  function chips() {
    var out = [], order = ["milk", "gluten", "eggs", "nuts", "peanuts", "sesame", "soy", "fish"];
    order.forEach(function (a) {
      if (ITEMS.some(function (i) { return (i.contains && i.contains.indexOf(a) >= 0) || i.free.indexOf(a) >= 0; })) out.push({ kind: "hide", key: a, label: W[S.lang].without[a] });
    });
    ["vegetarian", "vegan"].forEach(function (k) {
      var n = ITEMS.filter(function (i) { return i.vegan || (k === "vegetarian" && i.vegetarian); }).length;
      if (n && n < ITEMS.length && (k === "vegan" || ITEMS.some(function (i) { return i.vegetarian; }))) out.push({ kind: "diet", key: k, label: w(k) });
    });
    return out;
  }

  /* ---------- pieces of the page ---------- */

  function pic(it, opt) {
    opt = opt || {};
    if (!it.pic) return "";
    return '<span class="im ' + (it.pic.cut ? it.tall ? "cut tall" : "cut" : "photo") + '"' + (opt.style ? ' style="' + opt.style + '"' : "") + ">" +
      '<img src="' + esc(opt.big ? it.pic.l : it.pic.s) + (opt.big ? '" data-small="' + esc(it.pic.s) : "") + '" alt="' + esc(opt.alt || "") + '" width="720" height="720" decoding="async" draggable="false"' + (opt.lazy ? ' loading="lazy"' : "") + "></span>";
  }
  /* Once the first screen is up, get the next photos ready one by one, so none pops in while scrolling */
  var SAVE = !!(navigator.connection && navigator.connection.saveData);
  function warmUp() {
    var list = SAVE ? [] : all("#list img[loading=lazy]").slice(0, 24);
    (function next() {
      var i = list.shift(); if (!i || !i.decode) return;
      i.loading = "eager"; i.decode().catch(function () { /* missing photo */ }).then(next);
    })();
  }
  /* Show the small picture at once, then swap in the big one when it has arrived */
  function sharpen(im, it) {
    var img = im && im.querySelector("img"); if (!img || !it.pic.cut || img.dataset.big || img.getAttribute("src") === it.pic.l) return;
    img.dataset.big = "1";
    var b = new Image(); b.src = it.pic.l;
    (b.decode ? b.decode() : Promise.resolve()).then(function () { if (img.isConnected) img.src = b.src; }).catch(function () { /* offline: the small one stays */ });
  }
  /* The steam melts away before it reaches `edge`: the top of the page, or the words above the table */
  function steam(im, it, edge, seconds) {
    if (!im || !it.steam || !window.MENU_STEAM || still.matches) return null;
    return window.MENU_STEAM(im, it.steam, function () {
      var r = im.parentNode.getBoundingClientRect();      // not the picture itself: it moves while the screen opens
      return r.width ? (r.top + r.height * it.steam[1] - edge()) / r.width : 1;
    }, seconds);
  }
  function tagList(it) {
    var t = [];
    if (it.soldOut) t.push(w("soldOut"));
    else it.tags.forEach(function (k) { t.push(typeof k === "string" ? w(k) : tx(k)); });
    if (it.vegan) t.push(w("vegan"));
    if (it.spicy) t.push(w("spicy"));
    return t.length ? '<p class="tags">' + esc(t.join(w("comma"))) + "</p>" : "";
  }
  /* What one tap on + costs: the first size, plus the extra the filter calls for */
  function priceOf(it) { return each(plain(it)); }
  /* The price is also the button that puts the dish on the table */
  function buy(it, act) {
    if (!PICKS || it.soldOut) return '<p class="price">' + cost(priceOf(it)) + "</p>";
    return '<button class="buy" ' + (act === "add" ? 'id="add-' + esc(it.id) + '" ' : "") + 'type="button" data-do="' + act + '" data-id="' + esc(it.id) + '">' + cost(priceOf(it)) + '<span class="n" aria-hidden="true"></span>' + icon("plus") + "</button>";
  }

  var ring = [], round = null;
  function pickRing() {
    var h = now().getHours(), part = h < 11 ? "morning" : h < 17 ? "day" : "evening", ids = (C.ring && (C.ring[part] || C.ring.day)) || [];
    var ok = function (i) { return i && i.pic && !i.soldOut && fits(i); };
    var list = ids.map(function (i) { return BY[i]; }).filter(ok);
    var more = ITEMS.filter(function (i) { return ok(i) && list.indexOf(i) < 0; }).sort(function (a, b) { return score(b) - score(a); });
    function score(i) { return (i.featured ? 2 : 0) + (i.tags.indexOf("popular") >= 0 ? 2 : 0) + (i.tags.indexOf("isNew") >= 0 ? 1 : 0); }
    while (list.length < 7 && more.length) list.push(more.shift());
    return list.length >= 3 ? list.slice(0, 7) : [];      // seven is what fits around the table on a phone without touching
  }

  function cafeWord() { return w(info.week && wifi() && placeUrl() ? "cafe" : "about"); }
  function stageHtml() {
    var open = openNow(), tbl = S.table && PICKS ? w("table", { n: S.table }) : "", line = tbl && open ? tbl + w("comma") + open.text.charAt(0).toLowerCase() + open.text.slice(1) : tbl || (open ? open.text : cafeWord());
    var arrow = function (s) { var cut = Math.max(0, s.lastIndexOf(" ")); return esc(s.slice(0, cut)) + '<span class="nb">' + esc(s.slice(cut)) + icon("down") + "</span>"; };      // the last words and the arrow stay together
    var h = '<header class="stage" id="stage"><div class="bar">' + (HOME ? '<button class="ic" id="btn-home" type="button" data-do="to-home" aria-label="' + esc(HOME.word()) + '">' + icon(start()) + "</button>" : "") + '<div class="cafe"><h1 tabindex="-1"><bdi>' + esc(tx(C.brand.name)) + "</bdi></h1>" +
      '<button class="now" id="btn-cafe" type="button" data-do="cafe">' + (HOME && tbl && open ? '<span id="now-full">' + arrow(line) + '</span><span id="now-short" hidden>' + arrow(open.text) + "</span>" : arrow(line)) + "</button></div>" +
      '<div class="tools"><button class="ic" id="btn-find" type="button" data-do="find" aria-label="' + esc(w("find")) + '">' + icon("search") + "</button>" +
      '<button class="ic" id="btn-reading" type="button" data-do="reading" aria-label="' + esc(w("reading")) + '">' + icon("globe") + "</button></div></div>" + (HOME ? HOME.html() : "");
    if (!ring.length) return h + "</header>";
    return h +
      '<div class="front" id="front"><p class="front-name" id="front-name"></p><p class="front-line" id="front-line"></p></div>' +
      '<div class="round" id="round" role="group" aria-label="' + esc(w("ring")) + '"><i class="disc-shadow"></i><i class="disc-edge"></i><i class="disc-top"></i>' +
      ring.map(function (it, i) { return '<button class="stand' + (it.tall ? " tall" : "") + '" type="button" data-id="' + esc(it.id) + '" tabindex="-1" aria-hidden="true">' + pic(it, { big: !i && HOME && HOME.here() }) + "</button>"; }).join("") + "</div>" +
      '<div class="acts">' + (PICKS ? '<button class="btn solid" id="front-add" type="button" data-do="front-add">' + icon("plus") + "<span>" + esc(w("add")) + "</span></button>" : "") +
      '<button class="btn line" id="btn-choose" type="button" data-do="choose">' + icon("dice") + "<span>" + esc(w("choose")) + "</span></button>" +
      '<span class="turns"><button class="ic" id="btn-prev" type="button" data-do="prev" aria-label="' + esc(w("prev")) + '">' + icon(start()) + '</button><button class="ic" id="btn-next" type="button" data-do="next" aria-label="' + esc(w("next")) + '">' + icon(end()) + "</button></span></div></header>";
  }

  function railHtml() {
    var cats = CATS.filter(function (c) { return c.items.some(fits); }), bare = cats.filter(function (c) { return !c.items.some(function (i) { return i.pic; }); }).length;
    var words = bare > cats.length * 0.4; root.classList.toggle("word-rail", words);      // mostly without photos: words only, and a lower bar
    return '<nav class="rail" id="rail" aria-label="' + esc(w("sections")) + '"><div class="rail-in' + (cats.length < 4 ? " few" : "") + '">' + cats.map(function (c) {
      var it = !words && (c.items.filter(function (i) { return i.pic && i.featured; })[0] || c.items.filter(function (i) { return i.pic; })[0]);
      return '<a class="tab" id="tab-' + esc(c.id) + '" href="#cat-' + esc(c.id) + '" data-do="tab" data-cat="' + esc(c.id) + '">' + (it ? pic(it) : "") + "<span>" + esc(tx(c.name)) + "</span></a>";
    }).join("") + '</div></nav><div class="under" id="under"></div>';
  }

  function itemHtml(it, rows) {
    var f = fits(it), swap = f && f.extra >= 0 ? w("withExtra", { x: tx(it.extras[f.extra].name) }) : "";
    return '<li class="item' + (it.soldOut ? " out" : "") + (it.pic ? "" : " bare") + '" id="item-' + esc(it.id) + '" data-id="' + esc(it.id) + '">' +
      (it.pic ? '<div class="pic' + (it.pic.cut ? "" : " flat") + '">' + pic(it, { lazy: true, style: rows ? "--k:" + it.scale : "" }) + "</div>" : "") +
      '<div class="txt"><h3><button class="open" type="button" data-do="open" data-id="' + esc(it.id) + '">' + esc(tx(it.name)) + "</button></h3>" +
      '<span class="see" aria-hidden="true">' + esc(w("details")) + icon(end()) + "</span>" +
      (rows && it.pic ? "" : it.desc ? '<p class="desc">' + esc(tx(it.desc)) + "</p>" : "") +
      (rows && it.pic ? "" : tagList(it)) + (swap ? '<p class="swap">' + esc(swap) + "</p>" : "") +
      buy(it, "add") + "</div></li>";
  }

  function listHtml() {
    var h = "";
    if (filtering()) {
      var names = chips().filter(function (c) { return S[c.kind].indexOf(c.key) >= 0; }).map(function (c) { return c.label; }).join(w("comma"));
      h += '<div class="hiding" id="hiding"><p>' + esc(w("hiding")) + " <b>" + esc(names) + '</b></p><button class="btn line" type="button" data-do="unfilter">' + esc(w("reset")) + "</button></div>";
    }
    CATS.forEach(function (c) {
      var items = c.items.filter(fits); if (!items.length) return;
      var n = items.length, counter = c.rows && items.some(function (i) { return i.pic; }), cols = n % 3 === 1 || n === 2 ? 2 : 3;
      h += '<section class="cat ' + (counter ? "counter cols-" + cols : "big") + '" id="cat-' + esc(c.id) + '" data-cat="' + esc(c.id) + '" style="--day:' + c.day + ";--night:" + c.night + '" aria-labelledby="h-' + esc(c.id) + '">' +
        '<h2 id="h-' + esc(c.id) + '">' + esc(tx(c.name)) + "</h2><ul>" + items.map(function (i) { return itemHtml(i, counter); }).join("") + "</ul></section>";
    });
    if (!shown().length) h += '<div class="hiding none"><p>' + esc(w("none")) + "</p></div>";
    return '<main id="list" tabindex="-1">' + h + "</main>";
  }

  function footHtml() {
    var open = openNow();
    return '<footer class="foot" id="foot"><p class="foot-name"><bdi>' + esc(tx(C.brand.name)) + "</bdi></p>" +
      (info.about ? "<p>" + esc(tx(info.about)) + "</p>" : "") + (info.address ? "<p>" + esc(tx(info.address)) + "</p>" : "") + (open ? "<p>" + esc(open.text) + "</p>" : "") +
      '<button class="btn line" type="button" data-do="cafe">' + esc(cafeWord()) + "</button>" + (HOME ? '<button class="btn line" type="button" data-do="to-home">' + esc(HOME.word()) + "</button>" : "") +
      '<p class="small">' + esc(w("allergy")) + "</p>" + (info.notice ? '<p class="small">' + esc(tx(info.notice)) + "</p>" : "") + '<p class="small">' + esc(w("by")) + "</p></footer>";
  }

  /* ---------- the first screen ---------- */

  /*
   * The whole first screen wears the colour of the dish in front. It glides there instead of jumping,
   * so a fast spin never makes the screen flash.
   */
  var tone = { c: null, goal: null, ink: null, raf: 0, last: 0 };
  function paintRail(bg, ink) { var r = $("rail"); r.style.setProperty("--rail", bg); r.style.setProperty("--rail-ink", ink); r._bg = $("under").style.backgroundColor = bg; }
  function paintStage() {
    var st = $("stage"), rail = $("rail"), v = css(tone.c), d = contrast(tone.c, DARK), p = contrast(tone.c, PALE);
    var ink = tone.ink ? (tone.ink === DARK ? (p > d * 1.12 ? PALE : DARK) : (d > p * 1.12 ? DARK : PALE)) : d >= p ? DARK : PALE;
    st.style.setProperty("--tone", v); st.style.setProperty("--shade", shade(tone.c));
    if (ink !== tone.ink || !st._skin) { tone.ink = ink; st._skin = 1; st.style.cssText = toneVars(v, ink); }
    if (!rail.classList.contains("stuck")) paintRail(v, css(ink));
  }
  function aim(c, quick) {
    tone.goal = c;
    if (quick || still.matches || !tone.c) { tone.c = c.slice(); paintStage(); return; }
    if (!tone.raf) { tone.last = performance.now(); tone.raf = requestAnimationFrame(glideTone); }
  }
  function glideTone(t) {
    tone.raf = 0; if (!$("stage")) return;
    var f = 1 - Math.exp(-Math.min(60, Math.max(1, t - tone.last)) / 130), far = 0; tone.last = t;
    tone.c = tone.c.map(function (v, n) { var d = tone.goal[n] - v; far = Math.max(far, Math.abs(d)); return v + d * f; });
    if (far < 0.6) tone.c = tone.goal.slice(); else tone.raf = requestAnimationFrame(glideTone);
    paintStage(); if (far < 0.6) tintBars();
  }
  function mixTone(i, j, share, mode) {
    if (mode === "tween") return;
    var a = ring[i]._rgb, b = ring[j]._rgb, k = share * share * share * 4;      // hold the colour near the front, meet half way
    aim(a.map(function (v, n) { return v + (b[n] - v) * k; }));
  }

  function fitName(el, text) {
    el.innerHTML = "<span>" + esc(text) + "</span>";
    var t = el.firstChild, room = el.clientHeight, size = Math.min(room, innerWidth * 0.2, 88), low = room * 0.36;
    for (; size > low; size *= 0.94) {
      el.style.fontSize = size + "px";
      if (t.scrollWidth <= el.clientWidth + 1 && t.offsetHeight <= room + 1) break;
    }
  }
  /* Two buttons in one row, whatever the language and text size: first with less air, then "Surprise me" as the dice alone */
  function fitActs() {
    var a = document.querySelector(".acts"), b = $("btn-choose"); if (!a) return;
    var side = parseFloat(getComputedStyle(a).paddingLeft), over = function () { return b.offsetLeft < side - 1 || b.offsetLeft + b.offsetWidth > a.clientWidth - side + 1; };
    a.className = "acts"; b.removeAttribute("aria-label");
    if (over()) a.classList.add("tight");
    if (over()) { a.classList.add("dice"); b.setAttribute("aria-label", w("choose")); }
  }
  /* A long name gets smaller letters, so it never runs under the plate next to it or off the screen */
  function fitHeads(sel) {
    var heads = all(sel || ".item h3"); heads.forEach(function (h) { h.style.fontSize = ""; });
    heads.map(function (h) { return h.clientWidth && h.scrollWidth > h.clientWidth ? parseFloat(getComputedStyle(h).fontSize) * Math.max(0.6, h.clientWidth / h.scrollWidth * 0.985) : 0; })
      .forEach(function (px, i) { if (px) heads[i].style.fontSize = px + "px"; });
  }
  var captioned = -1;      // the dish the title names. While the table turns, another one can be in front
  function showFront(i, quick) {
    var it = ring[i], nm = $("front-name"), ln = $("front-line"), add = $("front-add");
    captioned = i;
    fitName(nm, tx(it.name)); ln.innerHTML = '<span class="front-price">' + cost(priceOf(it)) + "</span> " + esc(tx(it.desc));
    if (add) add.setAttribute("aria-label", w("addName", { x: tx(it.name) }));
    if (!quick && !still.matches) [nm, ln].forEach(function (e) { e.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" }); });
  }
  function setupRound(first) {
    if (round) { round.destroy(); round = null; }
    if (!ring.length) return;
    ring.forEach(function (it) { it._rgb = rgb(it.tone); });
    var byHand = false;
    round = T.Round($("round"), {
      rtl: W[S.lang].dir === "rtl", still: still.matches,
      onMix: mixTone,
      onFront: function (i, mode) {
        if (steaming) { steaming(); steaming = null; }
        if (mode !== "tween") showFront(i);
        if (HOME) HOME.turned();
        if (byHand && navigator.vibrate) try { navigator.vibrate(6); } catch (e) { /* not allowed */ }
      },
      onSettle: function (i) { if (captioned !== i) showFront(i); aim(ring[i]._rgb); settled(i); },
      onTap: function (i, s) { openDish(ring[i].id, s.querySelector(".im")); }
    });
    [$("round"), $("home-pad")].forEach(function (e) { if (e) e.addEventListener("pointerdown", function () { byHand = true; }); });
    aim(ring[0]._rgb, true); showFront(0, true); settled(0); fitActs();
    var words = LANGS.filter(function (l) { return l !== "ru"; }).map(function (l) { return { text: tx(C.brand.name, l), rtl: W[l].dir === "rtl" }; })
      .filter(function (t, i, a) { return a.findIndex(function (x) { return x.text === t.text; }) === i; });
    var mine = round, draw = function () { if (round === mine) round.name(words); };
    if (document.fonts && document.fonts.load) Promise.all(words.map(function (t) { return document.fonts.load("700 40px Rubik", t.text); })).then(draw, draw); else draw();
    var spin = first && !still.matches && !(HOME && HOME.here()), imgs = all("#round .im img"), left = imgs.length, begun = false, go = function () {
      if (begun || round !== mine) return;
      begun = true; mine.fit(); $("round").classList.add("ready"); if (spin) mine.spinTo(0, 0, 1700);
    };
    if (spin) mine.set(0, W[S.lang].dir === "rtl" ? -3.6 : 3.6);
    imgs.forEach(function (im) { if (im.complete) left--; else im.onload = im.onerror = function () { left--; if (begun) mine.fit(); else if (!left) go(); }; });
    if (!left || !spin) go(); else setTimeout(go, 1200);
  }
  var steaming = null;
  function settled(i) {
    if (steaming) steaming(); steaming = steam(document.querySelectorAll("#round .stand")[i].firstChild, ring[i], function () { return HOME && HOME.here() ? HOME.edge() : $("front").getBoundingClientRect().bottom; }, 12);
    all("#round .stand").forEach(function (s, k) { s.tabIndex = k === i ? 0 : -1; if (k === i) { s.removeAttribute("aria-hidden"); s.setAttribute("aria-label", tx(ring[k].name)); } else s.setAttribute("aria-hidden", "true"); });
    sharpen(document.querySelectorAll("#round .stand")[i], ring[i]);
    tintBars();
  }
  function choose() {
    if (!ring.length || !round) return;
    var i = round.front(), k = i;
    while (k === i) k = Math.floor(Math.random() * ring.length);
    $("btn-choose").classList.add("rolling"); $("front").classList.add("guess"); aim(ring[k]._rgb);
    round.spinTo(k, 2, 2600, function () { var b = $("btn-choose"); if (b) { b.classList.remove("rolling"); if (captioned !== k) showFront(k, true); $("front").classList.remove("guess"); } hop(k); say(tx(ring[k].name)); });
  }
  function hop(k) {
    var im = round && round.stand(k) && round.stand(k).querySelector(".im"); if (!im || still.matches) return;
    im.animate([{ transform: "none" }, { transform: "translateY(-7%) scale(1.04)", offset: 0.35 }, { transform: "none", offset: 0.7 }, { transform: "translateY(-1.5%)", offset: 0.84 }, { transform: "none" }], { duration: 620, easing: "ease-out" });
  }

  /* ---------- sticky rail, and the colour behind the phone's own bars ---------- */

  var active = "", bodyColor = "";
  function onScroll() {
    var rail = $("rail"), st = $("stage"); if (!rail) return;
    var two = wide.matches, stuck = two || rail.getBoundingClientRect().top <= 1 && scrollY > 4;
    var line = rail.firstChild.getBoundingClientRect().bottom + 24, cur = null;
    all("#list .cat").forEach(function (s) { if (!s.hidden && s.getBoundingClientRect().top <= line) cur = s; });
    if (stuck && !cur) cur = document.querySelector("#list .cat");
    rail.classList.toggle("stuck", stuck);
    all("#list h2").forEach(function (h) {      // a section's big title melts away as it goes under the bar, which carries the same word
      var r = h.getBoundingClientRect(), v = stuck ? Math.max(0, Math.min(1, (r.bottom - line + 12) / r.height)) : 1; v = (v * v).toFixed(2);
      if (h._seen !== v) { h._seen = v; h.style.opacity = v; }
    });
    var floor = $("floor"), low = floor.getBoundingClientRect(), base = low.height && all("#list > *, #foot").filter(function (s) { var r = s.getBoundingClientRect(), y = low.top + low.height / 2; return r.top <= y && r.bottom > y; })[0], bg = base ? getComputedStyle(base).backgroundColor : "transparent";
    if (floor._bg !== bg) { floor._bg = bg; floor.style.backgroundColor = bg; }
    var id = cur && stuck ? cur.dataset.cat : "";
    if (stuck && cur) { var look = getComputedStyle(cur); paintRail(look.backgroundColor, look.color); } else if (tone.c) paintRail(css(tone.c), css(tone.ink));
    if (id !== active) {
      active = id;
      all(".tab", rail).forEach(function (t) {
        var on = t.dataset.cat === id; t.classList.toggle("on", on); if (on) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
        if (on && stuck) { var box = rail.firstChild, r = t.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollBy({ left: r.left + r.width / 2 - b.left - b.width / 2, behavior: still.matches ? "auto" : "smooth" }); }
      });
    }
    if (st) tintBars();
  }
  function tintBars() {
    // on a computer this colours the strip under the page's scrollbar, which is always on the right
    var rail = $("rail"), c = rail && rail.classList.contains("stuck") && !(wide.matches && root.dir === "rtl") && !(HOME && HOME.here()) ? rail._bg : tone.goal ? css(tone.goal) : "";
    if (!c || c === bodyColor) return;
    bodyColor = c; document.body.style.backgroundColor = c; root.style.backgroundColor = c; root.style.setProperty("--strip", c);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", c);
  }
  function toCat(id, quick) {
    var s = $("cat-" + id); if (!s) return;
    var y = s.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(s).scrollMarginTop) || 0);
    scrollTo({ top: y, behavior: quick || still.matches ? "auto" : "smooth" });
  }

  /* ---------- my table ---------- */

  function same(a, b) { return a.id === b.id && a.size === b.size && a.extras.join() === b.extras.join(); }
  function each(p) {
    var it = BY[p.id], sum = it.sizes.length ? it.sizes[Math.max(0, p.size)].price : it.price;
    p.extras.forEach(function (i) { if (it.extras[i]) sum += it.extras[i].price || 0; }); return sum;
  }
  function count() { return S.picks.reduce(function (s, p) { return s + p.n; }, 0); }
  function sum() { return S.picks.reduce(function (s, p) { return s + p.n * each(p); }, 0); }
  function detail(p, lang) {
    var it = BY[p.id], d = [];
    if (it.sizes.length > 1) d.push(tx(it.sizes[Math.max(0, p.size)].name, lang));
    p.extras.forEach(function (i) { if (it.extras[i]) d.push(tx(it.extras[i].name, lang)); });
    return d.join(w("comma", null, lang));
  }
  function plain(it) { var f = fits(it); return { id: it.id, size: it.sizes.length ? 0 : -1, extras: f && f.extra >= 0 ? [f.extra] : [], n: 1 }; }
  function addPick(p) {
    var old = S.picks.filter(function (x) { return same(x, p); })[0];
    if (old) old.n = Math.min(20, old.n + p.n); else S.picks.push(p);
    keepTable();
  }
  function put(p, from) {
    var first = !S.picks.length; addPick(p);
    var it = BY[p.id], done = function () { dockHtml(true); };
    if (first) { dockHtml(); $("dock").classList.add("wait"); }
    say(w("added", { x: tx(it.name) }));
    counters();
    if (from && !still.matches) fly(from, $("dock").querySelector(".minis") || $("dock"), done); else done();
    if (first && !still.matches) $("dock").animate([{ transform: "translateY(140%)" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  function counters() {
    var by = {}; S.picks.forEach(function (p) { by[p.id] = (by[p.id] || 0) + p.n; });
    all(".buy").forEach(function (b) {
      var it = BY[b.dataset.id], n = by[it.id] || 0; b.classList.toggle("has", n > 0); b.querySelector(".n").textContent = n || "";
      b.setAttribute("aria-label", w("addName", { x: tx(it.name) }) + (priceOf(it) ? ", " + CUR + amount(priceOf(it)) : "") + (n ? ", " + w("mine") + ": " + n : ""));
    });
  }
  function dockHtml(bump) {
    var d = $("dock"), n = count(), was = d.hidden;
    d.hidden = !PICKS || !n;
    if (d.hidden !== was) makeRoom(!d.hidden);
    if (d.hidden) return;
    var seen = []; S.picks.slice().reverse().forEach(function (p) { if (BY[p.id].pic && seen.length < 3) seen.push(BY[p.id]); });
    d.innerHTML = '<span class="minis">' + seen.map(function (i) { return pic(i); }).join("") + '</span><span class="dock-name">' + esc(w("mine")) + '<b class="dock-n">' + n + "</b></span>" + money(sum());
    d.setAttribute("aria-label", w("mine") + ", " + n + ", " + CUR + amount(sum()));
    d.classList.remove("snug");
    var pile = d.querySelector(".minis"), last = d.lastElementChild, rtl = root.dir === "rtl";
    var over = function () { var air = parseFloat(getComputedStyle(d).paddingInlineEnd) - 1; return rtl ? last.offsetLeft < air : last.offsetLeft + last.offsetWidth > d.clientWidth - air; };      // fewer plates before smaller words
    while (over() && pile.children.length > 1) pile.lastChild.remove();
    if (over()) d.classList.add("snug");
    if (over()) pile.remove();
    d.classList.remove("wait");
    if (bump && !still.matches) d.animate([{ transform: "none" }, { transform: "scale(1.05)" }, { transform: "none" }], { duration: 260, easing: "ease-out" });
  }
  /* The bar at the bottom needs a place: the first screen moves up for it in one motion instead of jumping */
  function makeRoom(on) {
    var el = $("round"), low = all(".acts, .tab span:last-child"), before = low.map(topOf), a = round && round.place(), y = el && topOf(el), list = $("list"), was = topOf(list);
    function topOf(e) { return e.getBoundingClientRect().top; }
    root.style.overflowAnchor = "none"; root.classList.toggle("has-dock", on);
    if (scrollY > 4 && Math.abs(topOf(list) - was) > 0.5) scrollBy(0, topOf(list) - was);      // someone reading the list keeps their place
    requestAnimationFrame(function () { root.style.overflowAnchor = ""; });
    onScroll(); if (!round) return;
    round.layout(); var b = round.place();
    if (still.matches || !a.r || y > innerHeight || y + el.clientHeight < 0) return;
    var how = { duration: 380, easing: "cubic-bezier(.215,.61,.355,1)" };      // the same way round.glide slows down
    round.glide(a, y + a.y - topOf(el) - b.y, 380);
    low.forEach(function (e, i) { e.animate([{ transform: "translateY(" + (before[i] - topOf(e)) + "px)" }, { transform: "none" }], how); });
  }

  /* A dish travels in an arc from where it lies to the bottom of the screen */
  function fly(im, to, done) {
    var a = im.getBoundingClientRect(), b = to.getBoundingClientRect(); if (!a.width || !b.width) { done(); return; }
    var x = document.createElement("div"), y = im.cloneNode(true); x.className = "flying"; x.appendChild(y); x.style.width = x.style.height = a.width + "px"; x.style.left = a.left + "px"; x.style.top = a.top + "px";
    y.style.cssText = ""; var host = topDialog() || document.body; host.appendChild(x);
    var k = 56 / a.width, dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height * 0.61), ms = 620;
    x.animate([{ transform: "none" }, { transform: "translateX(" + dx + "px)" }], { duration: ms, easing: "cubic-bezier(.3,.2,.5,1)", fill: "forwards" });
    y.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(" + -Math.min(70, a.top * 0.3) + "px) scale(" + (0.5 + k / 2) + ")", offset: 0.35, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: "translateY(" + dy + "px) scale(" + k + ")", opacity: 1 }], { duration: ms, easing: "ease-out", fill: "forwards" })
      .onfinish = function () { x.remove(); done(); };
  }

  /* ---------- opening and closing screens ---------- */

  var stack = [], ignorePop = 0, late = 0;
  try { history.scrollRestoration = "manual"; } catch (e) { /* old browser */ }      // closing a screen must not move the page
  function topDialog() { return stack.length ? stack[stack.length - 1].d : null; }
  function openDialog(d, leave) {
    var e = { d: d, leave: leave, pushed: false };
    d.showModal(); stack.push(e); root.classList.add("modal");
    var title = d.querySelector("h2"); if (title) title.focus({ preventScroll: true });      // a screen reader starts at the name, not at "close"
    remember(); return e;
  }
  /* Every open screen is one step for the phone's back button. While a step back is still under way, a new one waits:
   * a busy phone would mix them up and leave the menu */
  function remember() {
    if (ignorePop) return;
    if (HOME) HOME.owe();
    stack.forEach(function (e, i) { var at = { menu: i + 1 }; if (!e.pushed) try { history.pushState(HOME ? HOME.stamp(at) : at, ""); e.pushed = true; } catch (err) { /* not allowed here */ } });
  }
  function stepBack() {
    ignorePop++; clearTimeout(late); late = setTimeout(function () { ignorePop = 0; remember(); }, 3000);      // in case the browser never answers
    try { history.back(); } catch (err) { ignorePop--; }
  }
  function closeTop(viaBack) {
    var e = stack.pop(); if (!e) return;
    var end = function () { if (e.d.open) e.d.close(); if (!stack.length) root.classList.remove("modal"); };
    if (e.pushed && !viaBack) stepBack();
    if (e.leave) e.leave(end); else end();
  }
  addEventListener("popstate", function (e) {
    if (!ignorePop) { if (stack.length) closeTop(true); else if (HOME) HOME.step(e.state, e.hasUAVisualTransition); return; }
    if (!--ignorePop) { clearTimeout(late); remember(); }
  });
  all("dialog").forEach(function (d) {
    d.addEventListener("cancel", function (e) { e.preventDefault(); if (topDialog() === d) closeTop(); });
    d.addEventListener("click", function (e) {
      if (e.target !== d) return;
      var r = d.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
      closeTop();
      var under = document.elementFromPoint(e.clientX, e.clientY), b = under && under.closest && under.closest("[data-do=open]");
      if (b && d.id === "dish") setTimeout(function () { b.click(); }, 340);
    });
  });
  function headHtml(id, title) { return '<div class="dlg-head"><h2 id="' + id + '" tabindex="-1">' + esc(title) + '</h2><button class="ic" type="button" data-do="close" aria-label="' + esc(w("close")) + '">' + icon("x") + "</button></div>"; }
  function sheetIn(d) { if (!still.matches) d.animate([{ transform: "translateY(24px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }); }
  function sheetOut(d) { return function (end) { if (still.matches) return end(); d.animate([{ opacity: 1 }, { transform: "translateY(18px)", opacity: 0 }], { duration: 160, easing: "ease-in" }).onfinish = end; }; }

  /* ---------- one dish ---------- */

  var D = null;
  function dishOrder() { return shown(); }
  function openDish(id, from, line) {
    var it = BY[id]; if (!it) return;
    var p = line == null ? plain(it) : S.picks[line];
    D = { id: id, size: p.size, extras: p.extras.slice(), n: p.n, line: line == null ? -1 : line, from: from || null };
    var d = $("dish"); d.innerHTML = '<div class="flood"></div><div class="dish-in" id="dish-in"></div>'; fillDish();
    openDialog(d, leaveDish); fitHeads("#dish-name"); fitDish();
    var im = d.querySelector(".dish-stage .im");
    if (!still.matches) {
      var r = from && from.getBoundingClientRect(), seen = r && r.width && r.bottom > 0 && r.top < innerHeight, box = d.getBoundingClientRect();
      flood(d, seen ? r.left + r.width / 2 - box.left : box.width / 2, seen ? r.top + r.height / 2 - box.top : box.height * 0.4, true);
      if (seen && im) { glide(im, r, true); from.classList.add("away"); }
      all(".dish-body > *, .dish-foot, .dish-top", d).forEach(function (e, i) { e.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 300, delay: 110 + i * 22, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }); });
    }
    if (im) sharpen(im, it);
  }
  function flood(d, x, y, open) {
    var f = d.querySelector(".flood"), far = Math.hypot(Math.max(x, d.clientWidth - x), Math.max(y, d.clientHeight - y)) * 2 / 100;
    f.style.left = x - 50 + "px"; f.style.top = y - 50 + "px"; f.style.display = "block"; d.classList.add("flooding");
    var k = [{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1.2)", opacity: 1, offset: 0.12 }, { transform: "scale(" + far * 1.02 + ")", opacity: 1 }];
    var a = f.animate(open ? k : k.slice().reverse().map(function (s) { var c = Object.assign({}, s); if (c.offset) c.offset = 1 - c.offset; return c; }), { duration: open ? 460 : 330, easing: open ? "cubic-bezier(.3,.7,.2,1)" : "cubic-bezier(.4,.1,.7,.7)", fill: "forwards" });
    return new Promise(function (ok) { a.onfinish = function () { if (open) { d.classList.remove("flooding"); f.style.display = "none"; a.cancel(); } ok(); }; });
  }
  function glide(im, r, open) {
    var t = im.getBoundingClientRect(), dx = r.left + r.width / 2 - (t.left + t.width / 2), dy = r.top + r.height / 2 - (t.top + t.height / 2), k = r.width / t.width;
    var a = [{ transform: "translate(" + dx + "px," + dy + "px) scale(" + k + ")" }, { transform: "none" }];
    return im.animate(open ? a : a.reverse(), { duration: open ? 480 : 320, easing: open ? "cubic-bezier(.25,.9,.25,1)" : "cubic-bezier(.4,0,.3,1)", fill: open ? "none" : "forwards" });
  }
  function home(id) {
    var el = D && D.from && D.from.isConnected ? D.from : null;
    if (!el && round && ring[round.front()] && ring[round.front()].id === id && scrollY < 80) el = round.stand(round.front()).querySelector(".im");
    if (!el) { var li = $("item-" + id); el = li && li.querySelector(".im"); }
    if (!el) return null; var r = el.getBoundingClientRect(); return r.width && r.bottom > 40 && r.top < innerHeight - 40 ? el : null;
  }
  function leaveDish(end) {
    var d = $("dish"), im = d.querySelector(".dish-stage .im"), id = D.id, dock = D.toDock && $("dock").querySelector(".minis");
    var fin = function () { all(".away").forEach(function (e) { e.classList.remove("away"); }); end(); };
    if (still.matches) { fin(); return; }
    var back = home(id); all(".away").forEach(function (e) { if (e !== back) e.classList.remove("away"); });
    var rest = all(".dish-body, .dish-foot, .dish-top", d); rest.forEach(function (e) { e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, fill: "forwards" }); });
    if (dock && im) {
      /* onto my table: the plate drops into the bar at the bottom, and its colour goes with it */
      all(".away").forEach(function (e) { e.classList.remove("away"); });
      var b = dock.getBoundingClientRect(), m = d.getBoundingClientRect(), a = im.getBoundingClientRect(), k = 60 / a.width, x = b.left + b.width / 2, y = b.top + b.height / 2;
      flood(d, x - m.left, y - m.top, false);
      im.animate([{ transform: "none" }, { transform: "translate(" + (x - a.left - a.width / 2) * 0.35 + "px,-26px) scale(" + (0.62 + k * 0.38) + ")", offset: 0.38, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: "translate(" + (x - a.left - a.width / 2) + "px," + (y - a.top - a.height / 2) + "px) scale(" + k + ")" }], { duration: 460, easing: "ease-out", fill: "forwards" })
        .onfinish = function () { fin(); dockHtml(true); };
    } else if (back && im) {
      back.classList.add("away"); var r = back.getBoundingClientRect(), box = d.getBoundingClientRect();
      flood(d, r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top, false); glide(im, r, false).onfinish = fin;
    } else d.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(20px)" }], { duration: 190, easing: "ease-in" }).onfinish = fin;
  }
  function fillDish() {
    var it = BY[D.id], d = $("dish"), order = dishOrder(), many = order.length > 1 && D.line < 0;
    d.style.cssText = toneVars(it.tone);
    var con = it.contains && it.contains.length ? '<p class="fact"><b>' + esc(w("contains")) + "</b> <span>" + esc(it.contains.map(function (a) { return W[S.lang].a[a] || a; }).join(w("comma"))) + "</span></p>" : "";
    var ing = it.ingredients && tx(it.ingredients), list = Array.isArray(ing) ? ing : it.ingredients && (it.ingredients[S.lang] || it.ingredients[DEFAULT]) || [];
    var pairs = it.goesWith.map(function (i) { return BY[i]; }).filter(function (i) { return i && !i.soldOut && fits(i); });
    $("dish-in").innerHTML =
      '<div class="dish-scroll"><div class="dish-top"><button class="ic" id="dish-close" type="button" data-do="close" aria-label="' + esc(w("close")) + '">' + icon("x") + '</button><b class="top-name" aria-hidden="true">' + esc(tx(it.name)) + "</b>" +
      (many ? '<span class="dish-nav"><button class="ic" id="dish-prev" type="button" data-do="dish-prev" aria-label="' + esc(w("prev")) + '">' + icon(start()) + '</button><button class="ic" id="dish-next" type="button" data-do="dish-next" aria-label="' + esc(w("next")) + '">' + icon(end()) + "</button></span>" : "") + "</div>" +
      (it.pic ? '<div class="dish-stage' + (it.pic.cut ? it.tall ? " tall" : "" : " flat") + '" id="dish-stage"><div class="sized">' + pic(it, { alt: tx(it.name) }) + "</div></div>" : "") +
      '<div class="dish-body"><h2 id="dish-name" tabindex="-1">' + esc(tx(it.name)) + "</h2>" + (it.desc ? '<p class="lead">' + esc(tx(it.desc)) + "</p>" : "") + tagList(it) +
      (list.length ? '<p class="fact"><b>' + esc(w("inside")) + "</b> <span>" + esc(list.join(w("comma"))) + "</span></p>" : "") + con +
      '<p class="fact quiet">' + esc(w("allergy")) + "</p>" +
      (it.sizes.length > 1 || it.extras.length ? '<div class="picks">' : "") +
      (it.sizes.length > 1 ? '<div class="pickrow" role="radiogroup" aria-labelledby="dish-size"><b id="dish-size">' + esc(w("size")) + '</b><div class="opts">' + it.sizes.map(function (s, i) { return '<label class="opt"><input type="radio" name="size" value="' + i + '"' + (i === D.size ? " checked" : "") + "><span>" + esc(tx(s.name)) + " " + cost(s.price) + "</span></label>"; }).join("") + "</div></div>" : "") +
      (it.extras.length ? '<div class="pickrow" role="group" aria-labelledby="dish-extras"><b id="dish-extras">' + esc(w("extras")) + '</b><div class="opts">' + it.extras.map(function (x, i) { return '<label class="opt"><input type="checkbox" name="extra" value="' + i + '"' + (D.extras.indexOf(i) >= 0 ? " checked" : "") + "><span>" + icon("check") + esc(tx(x.name)) + (x.price ? " " + money(x.price) : "") + "</span></label>"; }).join("") + "</div></div>" : "") +
      (it.sizes.length > 1 || it.extras.length ? "</div>" : "") +
      (pairs.length && D.line < 0 ? '<div class="pairs"><h3>' + esc(w("goesWith")) + "</h3><ul>" + pairs.map(function (q) {
        return '<li><button class="pair" type="button" data-do="pair" data-id="' + esc(q.id) + '">' + pic(q) + "<span><b>" + esc(tx(q.name)) + "</b></span></button>" + buy(q, "pair-add") + "</li>";
      }).join("") + "</ul></div>" : "") + "</div></div>" +
      '<div class="dish-foot">' + (it.soldOut ? '<p class="btn solid off">' + esc(w("soldOut")) + "</p>" : PICKS ? '<div class="step" role="group" aria-label="' + esc(w("amount")) + '"><button class="ic" type="button" data-do="less" aria-label="' + esc(w("less")) + '">' + icon("minus") + '</button><output id="dish-n">1</output><button class="ic" type="button" data-do="more" aria-label="' + esc(w("more")) + '">' + icon("plus") + "</button></div>" + '<button class="btn solid" id="dish-add" type="button" data-do="dish-add"></button>' : "") + "</div>";
    dishSums(); counters(); swipe($("dish-stage")); fitHeads("#dish-name"); fitDish(); slides(d.querySelector(".dish-scroll"), d.querySelector(".dish-top"), $("dish-name"));
    steam(d.querySelector(".dish-stage .im"), it, function () { return d.getBoundingClientRect().top; });
  }
  /* A bar that stays at the top of a screen: solid once the page slides under it, and with the name in it once the big one is gone */
  function slides(box, bar, title) {
    var look = function () {
      var b = bar.getBoundingClientRect(); bar.classList.toggle("over", box.scrollTop > 4);
      if (title) bar.classList.toggle("named", b.height > 0 && title.getBoundingClientRect().bottom < b.bottom + 2);
    };
    box.onscroll = look; look();
  }
  /* The picture gives way to the words, down to a point: a dish and its choices should show without scrolling */
  function fitDish() {
    var d = $("dish"), st = $("dish-stage"), im = st && st.querySelector(".im"), sc = d.querySelector(".dish-scroll"), more = d.querySelector(".pairs"); if (!im || !d.open) return;
    var body = sc.querySelector(".dish-body"), end = more ? more.previousElementSibling : body.lastElementChild, fold = sc.offsetTop + sc.offsetHeight;
    st.style.removeProperty("--pic"); if (more) more.style.removeProperty("margin-block-start");
    var picks = body.querySelector(".picks"), side = im.offsetWidth, least = Math.min(side, (S.size === "large" ? 208 : 256) - (picks ? 0 : 16), innerHeight * 0.41), over = body.offsetTop + end.offsetTop + end.offsetHeight + 14 - fold;      // offsets, because the words may still be gliding in
    var keep = 1 + Math.min(0, parseFloat(getComputedStyle(st).marginBlockEnd)) / side;      // the words stand a little inside the picture's empty lower edge, so they move less than the picture shrinks
    if (over > 0) st.style.setProperty("--pic", (side = Math.max(least, side - over / keep)) + "px");
    var top = function (e) { return e.getBoundingClientRect().top; };
    var cut = all(".opt", body).map(function (o) { return fold - body.offsetTop - picks.offsetTop - top(o) + top(picks); }).filter(function (v) { return v > -16 && v < 24; })[0];
    if (cut != null) st.style.setProperty("--pic", side + (cut - 24) / keep + "px");      // choices that do not fit: half a button at the edge says there is more, a thin line does not
    var peek = more ? fold - body.offsetTop - more.offsetTop : 0;
    if (peek > 0 && peek < 32) more.style.marginBlockStart = parseFloat(getComputedStyle(more).marginBlockStart) + peek + "px";      // not half a line at the edge
  }
  function dishSums() {
    var it = BY[D.id], p = { id: D.id, size: D.size, extras: D.extras }, b = $("dish-add");
    if ($("dish-n")) $("dish-n").textContent = D.n;
    if (b) b.innerHTML = "<span>" + esc(w(D.line >= 0 ? "save" : "add")) + "</span>" + cost(each(p) * D.n);
    var s = document.querySelector("#dish .sized"); if (s && it.sizes.length > 1) s.style.setProperty("--k", (0.86 + 0.14 * (D.size / (it.sizes.length - 1))).toFixed(3));
  }
  function step(k, slid) {
    var order = dishOrder(), i = order.indexOf(BY[D.id]), next = order[(i + k + order.length) % order.length], d = $("dish"), dir = W[S.lang].dir === "rtl" ? -1 : 1;
    var go = function () {
      var p = plain(next); D = { id: next.id, size: p.size, extras: p.extras, n: 1, line: -1, from: null };
      fillDish(); var im = d.querySelector(".dish-stage .im"); if (im) sharpen(im, next);
      if (!still.matches) {
        if (im) im.animate([{ transform: "translateX(" + dir * k * 70 + "%) rotate(" + dir * k * 6 + "deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: "cubic-bezier(.2,.85,.25,1)" });
        d.querySelector(".dish-body").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
      }
      d.querySelector("#dish-name").focus({ preventScroll: true });
    };
    var im0 = d.querySelector(".dish-stage .im");
    if (still.matches || !im0) return go();
    im0.animate([{ transform: "translateX(" + (slid || 0) + "px)" }, { transform: "translateX(" + -dir * k * 90 + "%)", opacity: 0 }], { duration: 170, easing: "ease-in", fill: "forwards" }).onfinish = go;
  }
  /* On the picture: sideways for the next dish, down to close */
  function swipe(el) {
    if (!el) return;
    var id = null, x = 0, y = 0, axis = "", im = el.querySelector(".im"), d = $("dish");
    el.addEventListener("pointerdown", function (e) { if (id === null && !(e.button > 0)) { id = e.pointerId; x = e.clientX; y = e.clientY; axis = ""; } });
    el.addEventListener("pointermove", function (e) {
      if (e.pointerId !== id) return; var dx = e.clientX - x, dy = e.clientY - y;
      if (!axis) { if (Math.hypot(dx, dy) < 8) return; axis = Math.abs(dx) > Math.abs(dy) ? "x" : dy > 0 && d.querySelector(".dish-scroll").scrollTop <= 0 ? "y" : "no"; if (axis !== "no") try { el.setPointerCapture(id); } catch (err) { /* old browser */ } }
      if (axis === "x" && D.line < 0) im.style.transform = "translateX(" + dx + "px) rotate(" + dx / 40 + "deg)";
      if (axis === "y") im.style.transform = "translateY(" + dy * 0.6 + "px) scale(" + Math.max(0.7, 1 - dy / 900) + ")";
    });
    var done = function (e) {
      if (e.pointerId !== id) return; id = null; var dx = e.clientX - x, dy = e.clientY - y, dir = W[S.lang].dir === "rtl" ? -1 : 1;
      if (e.type === "pointerup" && axis === "x" && Math.abs(dx) > 54 && D.line < 0) { im.style.transform = ""; step(dx < 0 ? dir : -dir, dx); return; }
      if (e.type === "pointerup" && axis === "y" && dy > 90) { closeTop(); return; }
      if (im.style.transform) { im.animate([{ transform: im.style.transform }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" }); im.style.transform = ""; }
    };
    el.addEventListener("pointerup", done); el.addEventListener("pointercancel", done);
  }
  function dishAdd() {
    var p = { id: D.id, size: D.size, extras: D.extras.slice().sort(), n: D.n }, im = document.querySelector("#dish .dish-stage .im");
    if (D.line >= 0) { S.picks[D.line] = p; keepTable(); closeTop(); fillMine(); counters(); dockHtml(); return; }
    var first = !S.picks.length;
    addPick(p); if (first) dockHtml();
    counters(); say(w("added", { x: tx(BY[p.id].name) }));
    if (im && !still.matches) { $("dock").classList.add("wait"); D.toDock = true; }
    closeTop(); if (!D.toDock) dockHtml(true);
  }

  /* ---------- the "my table" screen ---------- */

  var PLACES = [[[0, 0.44]], [[-0.62, 0.44], [0.62, 0.44]], [[-0.64, 0.74], [0.64, 0.74], [0, -0.4]], [[-0.64, 0.82], [0.64, 0.82], [-0.62, -0.32], [0.62, -0.32]],
    [[0, 0.98], [-0.9, 0.3], [0.9, 0.3], [-0.5, -0.62], [0.5, -0.62]], [[-0.5, 1], [0.5, 1], [-1, 0.02], [1, 0.02], [-0.5, -0.8], [0.5, -0.8]],
    [[0, 0.1], [-0.54, 1], [0.54, 1], [-1.02, 0.1], [1.02, 0.1], [-0.54, -0.82], [0.54, -0.82]]];
  function sceneHtml() {
    var plates = []; S.picks.forEach(function (p) { for (var i = 0; i < p.n; i++) if (BY[p.id].pic) plates.push(BY[p.id]); });
    plates = plates.slice(0, 7); if (!plates.length) return "";
    var at = PLACES[plates.length - 1], size = [1.5, 1.32, 1.12, 1.06, 0.96, 0.9, 0.86][plates.length - 1];
    var order = plates.map(function (it, i) { return { it: it, x: at[i][0], y: at[i][1] }; });
    return '<div class="scene" id="scene" aria-hidden="true"' + (isNight() ? ' style="' + toneVars("#6A3E25") + ';--cast:#0E0401"' : "") + '><i class="disc-shadow"></i><i class="disc-edge"></i><i class="disc-top"></i>' +
      order.map(function (o) { return '<span class="stand" data-x="' + o.x + '" data-y="' + o.y + '" data-k="' + size * (0.55 + 0.45 * Math.min(1.1, o.it.scale)) + '">' + pic(o.it) + "</span>"; }).join("") + "</div>";
  }
  function layScene(anim) {
    var el = $("scene"); if (!el) return;
    var wd = el.clientWidth, h = el.clientHeight, Rr = Math.min(h / 1.95, (wd / 2 - 4) / 1.5), cx = wd / 2, cy = h - Rr * 1.2, d = 2 * Rr * 1.42, cam = "perspective(" + T.FAR * Rr + "px) rotateX(" + T.TILT + "rad) ";
    [["shadow", "translate3d(" + Rr * 0.12 + "px," + Rr * 0.14 + "px," + -Rr * 0.2 + "px)"], ["edge", "translateZ(" + -Rr * 0.06 + "px)"], ["top", ""]].forEach(function (p) {
      var e = el.querySelector(".disc-" + p[0]); e.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + (cx - d / 2) + "px;top:" + (cy - d / 2) + "px;transform:" + cam + p[1];
    });
    all(".stand", el).forEach(function (s, i) {
      var p = T.project(+s.dataset.x, +s.dataset.y), k = Rr * +s.dataset.k * p.s;
      s.style.cssText = "width:" + k + "px;height:" + k + "px;left:" + (cx + p.x * Rr) + "px;top:" + (cy + p.y * Rr) + "px;transform:translate(-50%,-61%);z-index:" + Math.round(100 + s.dataset.y * 50);
      if (anim && !still.matches) s.querySelector(".im").animate([{ transform: "translateY(-34px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, delay: 120 + i * 50, easing: "cubic-bezier(.3,1.3,.5,1)", fill: "backwards" });
    });
  }
  function fillMine(anim) {
    var d = $("mine"), n = count(), al = ["gluten", "milk", "eggs", "nuts", "peanuts", "sesame", "soy", "fish"];
    d.style.cssText = toneVars(isNight() ? "#2A150B" : "#E9C9A1");
    d.innerHTML = '<div class="mine-scroll">' + headHtml("mine-title", w("mine")) + (S.table ? '<p class="mine-table">' + esc(w("table", { n: S.table })) + "</p>" : "") +
      (n ? sceneHtml() + '<ul class="lines">' + S.picks.map(function (p, i) {
        var it = BY[p.id], x = detail(p);
        return '<li><div class="line-txt"><button class="line-name" type="button" data-do="edit" data-i="' + i + '" aria-label="' + esc(w("change", { x: tx(it.name) })) + '">' + esc(tx(it.name)) + "</button>" + (x ? "<p>" + esc(x) + "</p>" : "") + cost(each(p) * p.n) + "</div>" +
          '<div class="step" role="group" aria-label="' + esc(tx(it.name)) + '"><button class="ic" type="button" data-do="line-less" data-i="' + i + '" aria-label="' + esc(w("less")) + '">' + icon(p.n > 1 ? "minus" : "trash") + "</button><output>" + p.n + '</output><button class="ic" type="button" data-do="line-more" data-i="' + i + '" aria-label="' + esc(w("more")) + '">' + icon("plus") + "</button></div></li>";
      }).join("") + "</ul>" +
      '<p class="total"><span>' + esc(w("total")) + "</span>" + money(sum()) + "</p>" +
      '<fieldset class="extras"><legend>' + esc(w("tellAllergy")) + "</legend>" + al.map(function (a) { return '<label class="opt"><input type="checkbox" name="allergy" value="' + a + '"' + (S.allergies.indexOf(a) >= 0 ? " checked" : "") + "><span>" + icon("check") + esc(big(W[S.lang].a[a])) + "</span></label>"; }).join("") + "</fieldset>" +
      '<label class="note"><span>' + esc(w("note")) + '</span><textarea id="note" rows="2" maxlength="140" placeholder="' + esc(w("notePh")) + '">' + esc(S.note) + "</textarea></label>" +
      '<p class="stays">' + esc(w("stays")) + '</p><button class="btn line" type="button" id="btn-clear" data-do="clear">' + esc(w("clear")) + "</button></div>" +
      '<div class="mine-foot"><button class="btn solid" id="btn-show" type="button" data-do="waiter">' + esc(w("show")) + "</button></div>"
      : '<div class="empty"><p class="big">' + esc(w("emptyTitle")) + "</p><p>" + esc(w("emptyText")) + "</p></div></div>");
    layScene(anim); slides(d.querySelector(".mine-scroll"), d.querySelector(".dlg-head"));
  }
  var undo = null;
  function line(i, k) {
    var p = S.picks[i], gone = p && p.n + k < 1; if (!p) return;
    if (gone) { undo = JSON.stringify(S.picks); S.picks.splice(i, 1); } else p.n = Math.min(20, p.n + k);
    keepTable(); refreshMine();
    if (gone) toast(w("removed", { x: tx(BY[p.id].name) }), true);      // after the redraw, which would wipe it
  }
  function refreshMine() {
    var sc = document.querySelector("#mine .mine-scroll"), y = sc ? sc.scrollTop : 0; fillMine(false); sc = document.querySelector("#mine .mine-scroll"); if (sc) sc.scrollTop = y;
    counters(); dockHtml();
  }

  /* ---------- the screen for the waiter ---------- */

  var lock = null, turned = false;
  function openWaiter() {
    var d = $("waiter"), L = STAFF; turned = false; d.classList.remove("turned"); d.lang = L; d.dir = W[L].dir;
    d.style.cssText = "--tone:#FFFFFF;--ink:#1E0D05;--paper:#1E0D05;--on-paper:#FFFFFF";      // at night too: black on white reads fastest, and waiters always see the same screen
    var al = S.allergies.map(function (a) { return W[L].a[a]; });
    d.innerHTML = '<div class="w-page"><h2 id="waiter-title" tabindex="-1">' + esc(S.table ? w("table", { n: S.table }, L) : w("mine", null, L)) + "</h2>" +
      (al.length ? '<p class="w-allergy"><b>' + esc(w("wAllergy", null, L)) + ":</b> " + esc(al.join(w("comma", null, L))) + "</p>" : "") +
      "<ul>" + S.picks.map(function (p) { var x = detail(p, L); return '<li><b class="w-n">' + p.n + '</b><span><b>' + esc(tx(BY[p.id].name, L)) + "</b>" + (x ? "<small>" + esc(x) + "</small>" : "") + "</span></li>"; }).join("") + "</ul>" +
      (S.note ? '<p class="w-note"><b>' + esc(w("wNote", null, L)) + ":</b> " + esc(S.note) + "</p>" : "") +
      '<p class="w-total"><span>' + esc(w("total", null, L)) + "</span>" + money(sum()) + "</p></div>" +
      '<div class="w-foot" lang="' + S.lang + '" dir="' + W[S.lang].dir + '"><button class="btn line" id="btn-turn" type="button" data-do="turn">' + icon("turn") + "<span>" + esc(w("turn")) + '</span></button><button class="btn line" type="button" data-do="close">' + esc(w("back")) + "</button></div>";
    openDialog(d, function (end) { if (lock) { try { lock.release(); } catch (e) { /* gone already */ } lock = null; } sheetOut(d)(end); });
    sheetIn(d);
    if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { if (d.open) lock = l; else l.release(); }).catch(function () { /* battery saver */ });
  }

  /* ---------- search and filter ---------- */

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7\u064b-\u065f\u0670\u0640'’׳״"`]/g, "")
      .replace(/ך/g, "כ").replace(/ם/g, "מ").replace(/ן/g, "נ").replace(/ף/g, "פ").replace(/ץ/g, "צ")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/\s+/g, " ").trim();
  }
  function words(it) {
    if (it._words) return it._words;
    var out = []; [it.name, it.desc, it.cat.name].concat(it.extras.map(function (e) { return e.name; })).forEach(function (o) { if (o && typeof o === "object") for (var k in o) out.push(o[k]); else if (o) out.push(o); });
    if (it.ingredients) for (var l in it.ingredients) out = out.concat(it.ingredients[l]);
    return (it._words = norm(out.join(" ")));
  }
  function results() {
    var q = norm(($("find-q") || {}).value), parts = q.split(" ").filter(Boolean);
    var list = shown().filter(function (it) { var t = words(it); return parts.every(function (p) { return t.indexOf(p) >= 0; }); });
    if (q) list.sort(function (a, b) { return hit(b) - hit(a); });
    function hit(it) { var n = norm(LANGS.map(function (l) { return tx(it.name, l); }).join(" ")); return n.indexOf(q) >= 0 ? 1 : 0; }
    $("find-out").innerHTML = list.length ? "<ul>" + list.map(function (it) {
      var f = fits(it), swap = f && f.extra >= 0 ? w("withExtra", { x: tx(it.extras[f.extra].name) }) : "";
      return '<li><button class="pair" type="button" data-do="found" data-id="' + esc(it.id) + '">' + pic(it, { lazy: true }) + "<span><b>" + esc(tx(it.name)) + "</b>" + (swap ? "<i>" + esc(swap) + "</i>" : "") + "</span></button>" + buy(it, "found-add") + "</li>";
    }).join("") + "</ul>" : '<div class="empty"><p class="big">' + esc(w("none")) + '</p><button class="btn line" type="button" data-do="unfind">' + esc(w("reset")) + "</button></div>";
    counters();
  }
  function openFind() {
    var d = $("find"), before = S.hide.concat(S.diet).join();
    d.style.cssText = toneVars(isNight() ? "#2A150B" : "#E9C9A1");
    d.innerHTML = '<div class="find-head"><h2 id="find-title" class="hid">' + esc(w("find")) + '</h2><label class="field">' + icon("search") + '<input id="find-q" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(w("findPh")) + '" aria-label="' + esc(w("findPh")) + '"></label><button class="ic" type="button" data-do="close" aria-label="' + esc(w("close")) + '">' + icon("x") + "</button></div>" +
      '<div class="find-scroll"><fieldset class="extras"><legend>' + esc(w("hide")) + "</legend>" + chips().map(function (c) { return '<label class="opt"><input type="checkbox" name="' + c.kind + '" value="' + c.key + '"' + (S[c.kind].indexOf(c.key) >= 0 ? " checked" : "") + "><span>" + icon("check") + esc(c.label) + "</span></label>"; }).join("") + '</fieldset><p class="fact quiet">' + esc(w("allergy")) + '</p><div id="find-out" aria-live="polite"></div></div>';
    openDialog(d, function (end) { if (S.hide.concat(S.diet).join() !== before) redraw(true); sheetOut(d)(end); });
    sheetIn(d); results(); if (matchMedia("(hover: hover)").matches) $("find-q").focus({ preventScroll: true });      // on a phone the keyboard would cover the filter
    $("find-q").addEventListener("input", results);
    $("find-q").addEventListener("keydown", function (e) { if (e.key === "Enter") this.blur(); });
  }

  /* ---------- language, text size, light, and the café ---------- */

  function choice(name, title, list, value) {
    return '<fieldset class="pick n' + list.length + '"><legend>' + esc(title) + "</legend>" + list.map(function (o) { return '<label class="opt"' + (o.lang ? ' lang="' + o.lang + '"' : "") + '><input type="radio" name="' + name + '" value="' + o.v + '"' + (o.v === value ? " checked" : "") + "><span>" + (o.icon ? icon(o.icon) : "") + esc(o.t) + "</span></label>"; }).join("") + "</fieldset>";
  }
  function fillReading() {
    $("reading").innerHTML = headHtml("reading-title", w("lang")) +
      choice("lang", w("lang"), LANGS.map(function (l) { return { v: l, t: W[l].name, lang: l }; }), S.lang).replace("<legend>", '<legend class="hid">') +
      choice("size", w("text"), [{ v: "normal", t: w("normal") }, { v: "large", t: w("large") }], S.size) +
      choice("light", w("light"), [{ v: "auto", t: w("auto") }, { v: "day", t: w("day"), icon: "sun" }, { v: "night", t: w("night"), icon: "moon" }], S.light);
    slides($("reading"), $("reading").firstChild);
  }
  function openReading() { var d = $("reading"); fillReading(); openDialog(d, sheetOut(d)); sheetIn(d); }
  /* Links come from info (instagram, review, whatsapp ...) or from the café's main page settings (tap.tiles, tap.socials) */
  var TILES = ((C.tap && C.tap.tiles) || []).concat((C.tap && C.tap.socials) || []);
  var KINDS = { phone: "phone", whatsapp: "whatsapp", instagram: "instagram", tiktok: "tiktok", facebook: "facebook", website: "globe", email: "mail", review: "star" };
  function tile(kind) { return TILES.filter(function (t) { return t && t.type === kind; })[0] || {}; }
  function wifi() { if (info.wifi && info.wifi.name) return info.wifi; var t = tile("wifi"); return t.network ? { name: t.network, password: t.password } : null; }
  function placeUrl() { return safeUrl(contact.map) || (contact.lat && contact.lon ? "https://www.waze.com/ul?ll=" + contact.lat + "%2C" + contact.lon + "&navigate=yes" : info.address ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(tx(info.address, DEFAULT)) : ""); }
  function linkTo(kind) {
    var t = tile(kind === "review" ? "google" : kind), v = info[kind] || t.url || t.phone || t.email || (kind === "whatsapp" && contact.whatsapp) || "", n = String(v).replace(/[^\d+]/g, "");
    if (kind === "phone") return n ? "tel:" + n : "";
    if (kind === "whatsapp" && !/^http/i.test(v)) return n ? "https://wa.me/" + n.replace(/^\+|^0(?=\d{9}$)/, function (m) { return m === "0" ? "972" : ""; }) : "";
    if (kind === "email" && v && !/^mailto:/i.test(v)) return "mailto:" + v;
    return safeUrl(v);
  }
  function openCafe() {
    var d = $("cafe"), today = now().getDay(), h = headHtml("cafe-title", tx(C.brand.name)), links = [], net = wifi(), map = info.sample ? "" : placeUrl();
    if (map) links.push([map, "pin", w("directions")]);
    Object.keys(KINDS).forEach(function (k) { var u = linkTo(k); if (u) links.push([u, KINDS[k], { phone: w("call"), review: w("review"), website: w("site"), email: w("mail"), whatsapp: "WhatsApp", instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook" }[k]]); });
    if (info.address) h += '<p class="lead">' + esc(tx(info.address)) + "</p>";
    if (links.length) h += '<div class="links">' + links.map(function (l) { return '<a class="btn line" href="' + esc(l[0]) + '" target="_blank" rel="noopener">' + icon(l[1]) + "<span>" + esc(l[2]) + "</span></a>"; }).join("") + "</div>";
    if (net) h += '<div class="wifi"><h3>' + icon("wifi") + esc(w("wifi")) + "</h3><dl><div><dt>" + esc(w("network")) + '</dt><dd dir="ltr">' + esc(net.name) + "</dd></div>" + (net.password ? "<div><dt>" + esc(w("password")) + '</dt><dd dir="ltr">' + esc(net.password) + '</dd></div></dl><button class="btn solid" type="button" id="btn-wifi" data-do="wifi">' + icon("copy") + "<span>" + esc(w("copy")) + "</span></button>" : "</dl>") + "</div>";
    if (info.week) h += "<h3>" + esc(w("hours")) + '</h3><dl class="week">' + DAYS.map(function (k, i) { var r = ranges(i); return "<div" + (i === today ? ' class="today"' : "") + "><dt>" + esc(dayName(i)) + (i === today ? " <i>(" + esc(w("today").toLowerCase()) + ")</i>" : "") + '</dt><dd dir="ltr">' + (r.length ? r.map(function (x) { return x.a + "–" + x.b; }).join(", ") : esc(w("closed"))) + "</dd></div>"; }).join("") + "</dl>";
    h += "<h3>" + esc(w("a11y")) + '</h3><p>' + esc(w("a11yText")) + "</p>" + (info.notice ? '<p class="small">' + esc(tx(info.notice)) + "</p>" : "");
    d.innerHTML = h; openDialog(d, sheetOut(d)); sheetIn(d); slides(d, d.firstChild);
  }

  /* ---------- small messages ---------- */

  var toastTimer = 0;
  function toast(text, canUndo) {
    var old = $("toast"); if (old) old.remove();
    var t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status");
    t.innerHTML = "<span>" + esc(text) + "</span>" + (canUndo ? '<button type="button" id="btn-undo" data-do="undo">' + esc(w("undo")) + "</button>" : "");
    (topDialog() || document.body).appendChild(t); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.remove(); }, canUndo ? 6000 : 2600);
  }
  function say(text) { var l = $("live"); if (!l) { l = document.createElement("div"); l.id = "live"; l.className = "hid"; l.setAttribute("aria-live", "polite"); document.body.appendChild(l); } l.textContent = ""; setTimeout(function () { l.textContent = text; }, 60); }

  /* ---------- drawing it all ---------- */

  function applyPrefs() {
    root.lang = S.lang; root.dir = W[S.lang].dir; root.dataset.light = isNight() ? "night" : "day"; root.dataset.size = S.size;
    document.title = tx(C.brand.name); $("skip").textContent = w("skip");
  }
  /* What is fitted to the width of its words is fitted again once this language's lettering is here. Asked for by name: Safari has no event for it */
  function lettered() {
    var fit = function () {
      if (round) { fitActs(); showFront(captioned, true); }      // not round.front(): the table may be turning
      fitHeads(); fitHeads("#dish-name"); fitDish(); if (HOME) HOME.fit();
    };
    var here = function () { fit(); setTimeout(fit, 120); };      // Safari says "loaded" a moment before it draws with it
    if (document.fonts && document.fonts.load) document.fonts.load("700 20px Rubik", w("size") + w("extras") + CUR + tx(C.brand.name) + "0a").then(here, here);      // the café's name may be in another alphabet
  }
  function redraw(keepPlace) {
    var y = scrollY; applyPrefs(); ring = pickRing(); active = "";
    $("app").innerHTML = stageHtml() + railHtml() + listHtml() + footHtml() + '<i class="floor" id="floor"></i>';
    $("app").className = ring.length ? "" : "no-ring";
    if (!ring.length) aim(rgb(C.tone || LOOKS[0].tone), true);
    dockHtml(); counters(); fitHeads(); setupRound(!keepPlace); if (HOME) HOME.ready(!keepPlace); lettered();
    if (keepPlace) scrollTo(0, y);
    onScroll();
    all("#app .im img").forEach(function (im) {
      im.addEventListener("error", function () {
        var small = im.dataset.small, p = im.closest(".pic, .stand"); im.removeAttribute("data-small");
        if (small) im.src = small; else if (p) p.classList.add("lost");      // no internet: the small picture is on the phone, the big one may not be
      });
    });
  }

  var DO = {
    close: function () { closeTop(); },
    find: openFind, reading: openReading, cafe: openCafe, choose: choose,
    mine: function () { var d = $("mine"); openDialog(d, sheetOut(d)); fillMine(true); sheetIn(d); $("mine-title").focus({ preventScroll: true }); },
    waiter: openWaiter,
    turn: function () { turned = !turned; $("waiter").classList.toggle("turned", turned); },
    prev: function () { if (round) round.by(-1); }, next: function () { if (round) round.by(1); },
    "front-add": function () { var i = captioned; if (PICKS && !$("front").classList.contains("guess")) put(plain(ring[i]), round.stand(i).querySelector(".im")); },
    tab: function (b, e) { e.preventDefault(); toCat(b.dataset.cat); },
    add: function (b) { var it = BY[b.dataset.id], li = b.closest(".item"); put(plain(it), li && li.querySelector(".im")); },
    open: function (b) { var li = b.closest(".item"); openDish(b.dataset.id, li && li.querySelector(".im")); },
    "dish-prev": function () { step(-1); }, "dish-next": function () { step(1); },
    less: function () { D.n = Math.max(1, D.n - 1); dishSums(); }, more: function () { D.n = Math.min(20, D.n + 1); dishSums(); },
    "dish-add": dishAdd,
    pair: function (b) { var n = BY[b.dataset.id], p = plain(n); D = { id: n.id, size: p.size, extras: p.extras, n: 1, line: -1, from: null }; fillDish(); document.querySelector("#dish .dish-scroll").scrollTop = 0; var im = document.querySelector("#dish .dish-stage .im"); if (im) { sharpen(im, n); if (!still.matches) im.animate([{ transform: "scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: "cubic-bezier(.2,.9,.3,1.1)" }); } $("dish-name").focus({ preventScroll: true }); },
    "pair-add": function (b) { put(plain(BY[b.dataset.id]), null); toast(w("added", { x: tx(BY[b.dataset.id].name) })); },
    found: function (b) { openDish(b.dataset.id, b.querySelector(".im")); }, "found-add": function (b) { put(plain(BY[b.dataset.id]), null); toast(w("added", { x: tx(BY[b.dataset.id].name) })); },
    unfind: function () { S.hide = []; S.diet = []; $("find-q").value = ""; all("#find input[type=checkbox]").forEach(function (i) { i.checked = false; }); results(); },
    unfilter: function () { S.hide = []; S.diet = []; redraw(true); },
    edit: function (b) { openDish(S.picks[+b.dataset.i].id, null, +b.dataset.i); },
    "line-less": function (b) { line(+b.dataset.i, -1); }, "line-more": function (b) { line(+b.dataset.i, 1); },
    clear: function () { undo = JSON.stringify(S.picks); S.picks = []; keepTable(); refreshMine(); toast(w("cleared"), true); },
    undo: function () { if (undo) { S.picks = JSON.parse(undo); undo = null; keepTable(); refreshMine(); var t = $("toast"); if (t) t.remove(); } },
    wifi: function () { var ok = function () { toast(w("copied")); }; try { navigator.clipboard.writeText(wifi().password).then(ok, function () { /* the password is on screen */ }); } catch (e) { /* the password is on screen */ } }
  };
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-do]"); if (b && DO[b.dataset.do]) DO[b.dataset.do](b, e); });
  document.addEventListener("change", function (e) {
    var t = e.target, v = t.value, list;
    if (t.name === "lang" || (t.name === "size" && t.closest("#reading")) || t.name === "light") { S[t.name] = v; keepPrefs(); redraw(true); fillReading(); var on = document.querySelector('#reading input[name="' + t.name + '"]:checked'); if (on) on.focus(); }
    else if (t.name === "size") { D.size = +v; dishSums(); }
    else if (t.name === "extra") { D.extras = D.extras.filter(function (x) { return x !== +v; }); if (t.checked) D.extras.push(+v); D.extras.sort(); dishSums(); }
    else if (t.name === "allergy" || t.name === "hide" || t.name === "diet") {
      list = S[t.name === "allergy" ? "allergies" : t.name]; var i = list.indexOf(v); if (t.checked && i < 0) list.push(v); if (!t.checked && i >= 0) list.splice(i, 1);
      if (t.name === "allergy") keepTable(); else results();
    }
  });
  document.addEventListener("input", function (e) { if (e.target.id === "note") { S.note = e.target.value; keepTable(); } });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" || !e.target.closest || !e.target.closest("#round, #dish")) return;
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    var k = (e.key === "ArrowRight") === (W[S.lang].dir === "ltr") ? 1 : -1;
    if (topDialog() && topDialog().id === "dish") { if (D.line < 0) step(k); } else if (round) { round.by(k); setTimeout(function () { var s = round.stand(round.front()); if (s) s.focus({ preventScroll: true }); }, 420); }
  });
  document.addEventListener("pointerdown", function () { root.classList.add("touch"); }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Tab" || !/^(textarea|search)$/.test(e.target.type || "")) root.classList.remove("touch"); }, true);      // typing doesn't count
  var ticking = false;
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
  var lastW = innerWidth;
  addEventListener("resize", function () { layScene(); onScroll(); if (innerWidth !== lastW) { lastW = innerWidth; homeBar(); fitHeads(); if (round) { showFront(captioned, true); fitActs(); } } fitDish(); if (HOME) HOME.fit(true); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () { if (S.light === "auto") redraw(true); });
  if (window.MutationObserver) new MutationObserver(function () { if (S.light === "auto" && (isNight() ? "night" : "day") !== root.dataset.light) redraw(true); }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  addEventListener("offline", function () { toast(w("offline")); });

  /* The strip the iPhone keeps for its home bar. Safari changes it while the page scrolls, and the first screen must not jump: measured once */
  function homeBar() {
    var p = document.createElement("i"); p.style.cssText = "position:fixed;visibility:hidden;height:env(safe-area-inset-bottom)"; document.body.appendChild(p);
    root.style.setProperty("--safe-b", p.offsetHeight + "px"); p.remove();
  }

  /* What the main page needs from here */
  if (window.MENU_HOME) {
    HOME = window.MENU_HOME({
      config: C, ask: ask, still: still, KINDS: KINDS, project: T.project, span: T.span, esc: esc, tx: tx, w: w, icon: icon, pic: pic,
      lang: function () { return S.lang; }, ring: function () { return ring; }, round: function () { return round; },
      linkTo: linkTo, safeUrl: safeUrl, placeUrl: placeUrl, wifi: wifi, toast: toast,
      headHtml: headHtml, openDialog: openDialog, sheetIn: sheetIn, sheetOut: sheetOut, slides: slides, remember: remember, stepBack: stepBack,
      busy: function () { return stack.length > 0; },
      calm: function () { if (steaming) { steaming(); steaming = null; } },
      arrived: function () { onScroll(); if (round && !round.busy()) settled(round.front()); }
    });
    Object.keys(HOME.DO).forEach(function (k) { DO[k] = HOME.DO[k]; });
    $("skip").addEventListener("click", function (e) { if (HOME.here()) { e.preventDefault(); DO["to-menu"](); } });
  }

  homeBar(); redraw(); setTimeout(warmUp, 2200);
  if (ask.item && BY[ask.item]) openDish(ask.item, null);

  /* A copy on the phone, for when the café's internet is down (sw.js) */
  if ("serviceWorker" in navigator && /^http/.test(location.protocol) && window.isSecureContext && window.top === window.self) {
    navigator.serviceWorker.register("sw.js").then(function () { return navigator.serviceWorker.ready; }).then(function (r) {
      var list = function (k) { return ITEMS.filter(function (i) { return i.pic; }).map(function (i) { return new URL(i.pic[k], location.href).href; }); };
      if (!SAVE) setTimeout(function () { r.active.postMessage({ photos: list("s").slice(0, 80), big: list("s").concat(list("l")) }); }, 3000);      // the first screen goes first
    }).catch(function () { /* works without it */ });
  }
})();
