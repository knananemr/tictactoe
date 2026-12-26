/*
 * The café's main page: what a guest sees right after tapping the plate.
 *
 * It is not a page of its own but the menu's round table seen from very close: one dish, the café's name and a few buttons.
 * "See the menu" moves the camera back until the whole table is there. So nothing loads in between, and the way back is the same way.
 *
 * Loaded before menu.js, which asks it for its part of the first screen. Without this file the menu simply opens by itself.
 * Where the guest is: p, from 0 (the main page) to 1 (the menu). Everything that moves on the way is worked out from p,
 * so a tap, a finger that pushes the page up and the phone's back button all play the same scene.
 */
(function () {
  "use strict";

  /* The words of this page only. {x} is filled in below. All others come from words.js */
  var WORDS = {
    he: {
      menu: "לתפריט", rate: "דרגו אותנו", home: "לעמוד הראשי", by: "עמוד של nfc.mk", sample: "עמוד לדוגמה של nfc.mk",
      how: "מעתיקים את הסיסמה ובוחרים את {x} בהגדרות ה־Wi-Fi בטלפון.", next: "עכשיו בוחרים את {x} בהגדרות ה־Wi-Fi בטלפון ומדביקים.",
      free: "הרשת פתוחה, בלי סיסמה. בוחרים את {x} בהגדרות ה־Wi-Fi בטלפון.", scan: "עוד מישהו בשולחן? שיסרוק את זה עם המצלמה.", code: "קוד QR לרשת {x}",
      reviews: "זה עמוד לדוגמה. בבית קפה אמיתי הכפתור פותח את הביקורות שלו ב־Google.", way: "זה עמוד לדוגמה. בבית קפה אמיתי הכפתור פותח ניווט.", other: "זה עמוד לדוגמה. בבית קפה אמיתי הכפתור פותח את ה־{x} שלו."
    },
    ar: {
      menu: "إلى القائمة", rate: "قيّمونا", home: "إلى الصفحة الرئيسية", by: "صفحة من nfc.mk", sample: "صفحة نموذجية من nfc.mk",
      how: "انسخوا كلمة المرور، ثم اختاروا {x} في إعدادات الواي فاي في الهاتف.", next: "اختاروا الآن {x} في إعدادات الواي فاي في الهاتف والصقوها هناك.",
      free: "الشبكة مفتوحة بلا كلمة مرور. اختاروا {x} في إعدادات الواي فاي في الهاتف.", scan: "شخص آخر على الطاولة؟ يمكنه مسح هذا بالكاميرا.", code: "رمز QR للشبكة {x}",
      reviews: "هذه صفحة نموذجية. في مقهى حقيقي يفتح هذا الزر تقييماته على Google.", way: "هذه صفحة نموذجية. في مقهى حقيقي يفتح هذا الزر الاتجاهات.", other: "هذه صفحة نموذجية. في مقهى حقيقي يفتح هذا الزر {x}."
    },
    en: {
      menu: "See the menu", rate: "Rate us", home: "Main page", by: "Page by nfc.mk", sample: "Sample page by nfc.mk",
      how: "Copy the password, then choose {x} in your phone’s Wi-Fi settings.", next: "Now choose {x} in your phone’s Wi-Fi settings and paste it there.",
      free: "No password needed. Choose {x} in your phone’s Wi-Fi settings.", scan: "Someone else at the table? They can scan this with their camera.", code: "QR code for {x}",
      reviews: "This is a sample page. At a real café, this opens its Google reviews.", way: "This is a sample page. At a real café, this opens directions.", other: "This is a sample page. At a real café, this opens its {x}."
    },
    ru: {
      menu: "Открыть меню", rate: "Оцените нас", home: "На главную", by: "Страница от nfc.mk", sample: "Образец от nfc.mk",
      how: "Скопируйте пароль и выберите {x} в настройках Wi-Fi телефона.", next: "Теперь выберите {x} в настройках Wi-Fi телефона и вставьте его.",
      free: "Пароль не нужен. Выберите {x} в настройках Wi-Fi телефона.", scan: "Кто-то ещё за столом? Пусть наведёт сюда камеру.", code: "QR-код сети {x}",
      reviews: "Это образец страницы. В настоящем кафе кнопка откроет отзывы в Google.", way: "Это образец страницы. В настоящем кафе кнопка построит маршрут.", other: "Это образец страницы. В настоящем кафе кнопка откроет {x}."
    }
  };
  var BRANDS = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook", whatsapp: "WhatsApp" };
  var MAKER = "https://knananemr.github.io/tictactoe/showcase/";

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function part(p, from, to) { return clamp((p - from) / (to - from)); }                  // how far one mover has got, when it moves between these two points of the way
  function soft(t) { return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* M: what menu.js lends to this page */
  window.MENU_HOME = function (M) {
    var root = document.documentElement, C = M.config, info = C.info || {}, tap = C.tap || {}, demo = !!(info.sample || tap.demo);
    var $ = function (id) { return document.getElementById(id); }, all = function (sel, from) { return [].slice.call((from || document).querySelectorAll(sel)); };
    var esc = M.esc, w = M.w, icon = M.icon, tx = M.tx;
    var beside = matchMedia("(min-width: 1000px), (min-width: 480px) and (orientation: landscape)");      // the words on one side and the dish on the other
    function own(k, x) { var s = (WORDS[M.lang()] || WORDS.en)[k]; return x == null ? s : s.replace("{x}", x); }

    /* ---------- the buttons ---------- */

    /* The café's links, in the order of tap.tiles, then what only info has. In a sample café a button without an address stays, and says what it would open */
    function links() {
      var out = [], had = {};
      function add(kind, label, own_) {
        var url = kind === "map" ? own_ || (demo ? "" : M.placeUrl()) : kind === "wifi" ? "" : M.linkTo(kind);
        if (had[kind] || (kind === "wifi" ? !M.wifi() : !url && !(demo && label !== null))) return;
        had[kind] = 1;
        out.push({ kind: kind, url: url, icon: kind === "wifi" ? "wifi" : kind === "map" ? "pin" : M.KINDS[kind], label: (label && tx(label)) || (kind === "wifi" ? "Wi-Fi" : kind === "review" ? own("rate") : kind === "map" ? w("directions") : BRANDS[kind] || w({ phone: "call", email: "mail", website: "site" }[kind])) });
      }
      (tap.tiles || []).concat(tap.socials || []).forEach(function (t) {
        var kind = !t ? "" : t.type === "google" ? "review" : /^(waze|maps?|directions)$/.test(t.type) ? "map" : t.type;
        if (kind === "wifi" || kind === "map" || M.KINDS[kind]) add(kind, t.label, kind === "map" ? M.safeUrl(t.url) : "");
      });
      ["wifi", "review", "map"].concat(Object.keys(M.KINDS)).forEach(function (k) { add(k, k === "map" && info.address ? "" : null); });
      return out;
    }
    /* Each mark in its own colour on a small light plate, so that it reads on the ground of every dish */
    function coin(n) {
      var d = (window.MENU_ICONS_SOLID || {})[n] || window.MENU_ICONS[n], path = function (as) { return "<path " + as + ' d="' + d + '"/>'; };
      return '<span class="coin c-' + n + '"><svg viewBox="0 0 256 256" aria-hidden="true">' + (n === "instagram" ? '<defs><radialGradient id="ig" gradientUnits="userSpaceOnUse" cx="80" cy="250" r="240"><stop offset="0" stop-color="#FFC83D"/><stop offset=".28" stop-color="#FB6A2C"/><stop offset=".55" stop-color="#E1306C"/><stop offset=".8" stop-color="#B02CB4"/><stop offset="1" stop-color="#6A3FD8"/></radialGradient></defs>' + path('fill="url(#ig)"') :
        n === "tiktok" ? path('fill="#17DAD3" transform="translate(-9 -7)"') + path('fill="#FE2C55" transform="translate(9 7)"') + path('fill="#111"') : path("")) + "</svg></span>";
    }
    function button(l, wide_) {
      var inside = coin(l.icon) + (wide_ ? "<span>" + esc(l.label) + "</span>" : ""), as = 'class="' + (wide_ ? "btn line" : "ic") + '" id="home-' + l.kind + '"' + (wide_ ? "" : ' aria-label="' + esc(l.label) + '"');
      if (l.kind === "wifi") return "<button " + as + ' type="button" data-do="net">' + inside + "</button>";
      if (!l.url) return "<button " + as + ' type="button" data-do="sample" data-kind="' + l.kind + '">' + inside + "</button>";
      return "<a " + as + ' href="' + esc(l.url) + '"' + (/^http/i.test(l.url) ? ' target="_blank" rel="noopener"' : "") + ">" + inside + "</a>";
    }

    /* The name word by word, so that each can fly by itself. An English name keeps the order of its words on the Hebrew page too, and the other way round */
    var LEFTWARD = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
    function nameHtml(name) {
      var runs = [], main = "";
      name.trim().split(/\s+/).forEach(function (word) {
        var letter = /[A-Za-z\u00c0-\u024f\u0370-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/.exec(word), dir = !letter ? "" : LEFTWARD.test(letter[0]) ? "rtl" : "ltr", last = runs[runs.length - 1];
        main = main || dir;
        if (last && (!dir || !last.dir || last.dir === dir)) { last.words.push(word); last.dir = last.dir || dir; } else runs.push({ dir: dir, words: [word] });
      });
      return '<span class="home-words"' + (main ? ' dir="' + main + '"' : "") + ">" + runs.map(function (r) {
        return "<span" + (r.dir ? ' dir="' + r.dir + '"' : "") + ">" + r.words.map(function (x) { return "<b>" + esc(x) + "</b>"; }).join(" <br hidden>") + "</span>";
      }).join(" <br hidden>") + "</span>";
    }

    function html() {
      var list = links(), name = tx(C.brand.name), sign = C.brand.sign;
      var big = ["wifi", "review"].map(function (k) { return list.filter(function (l) { return l.kind === k; })[0]; }).filter(Boolean);
      list.forEach(function (l) { if (big.length < 2 && big.indexOf(l) < 0 && l.kind !== "map") big.push(l); });
      var rest = list.filter(function (l) { return big.indexOf(l) < 0; }).sort(function (a, b) { return (b.kind === "map") - (a.kind === "map"); });
      return '<div class="home" id="home"><i class="home-ground" id="home-ground"></i>' +
        '<h1 class="home-name' + (sign ? " sign" : /[\u0600-\u06ff]/.test(name) ? " joined" : "") + '" id="home-name" tabindex="-1">' + (sign ? '<i role="img" aria-label="' + esc(name) + '" style="--sign:url(&quot;' + esc(sign) + '&quot;)"></i>' : nameHtml(name)) + "</h1>" +
        '<div class="home-pad" id="home-pad" data-do="to-menu"></div><i class="home-ghost" id="home-ghost"></i>' +
        '<div class="home-acts" id="home-acts"><button class="home-menu" id="btn-menu" type="button" data-do="to-menu"><span class="home-minis" id="home-minis" aria-hidden="true"></span><b id="home-word">' + esc(own("menu")) + "</b></button>" +
        (big.length ? '<div class="home-two">' + big.map(function (l) { return button(l, true); }).join("") + "</div>" : "") +
        '<div class="home-row"><span class="home-links" style="--n:' + rest.length + '">' + rest.map(function (l) { return button(l); }).join("") + '</span><a class="home-by" href="' + MAKER + '" target="_blank" rel="noopener">' + esc(own(demo ? "sample" : "by")) + "</a></div></div></div>";
    }

    /* A few of the other dishes wait on the menu button. They are the ones that fly to the table */
    var waiting = [];
    function minis(quiet) {
      var box = $("home-minis"), ring = M.ring(), n = ring.length, r = M.round(); if (!box || !r) return;
      var f = r.front(), next = [1, n - 1, 2].map(function (k) { return (f + k) % n; }).filter(function (i, k, l) { return i !== f && l.indexOf(i) === k; });
      if (next.join() === waiting.join() && box.children.length) return;
      var was = waiting; waiting = next;
      box.innerHTML = next.map(function (i) { return M.pic(ring[i]); }).join("");
      all(".cut img", box).forEach(function (img) { if (img.complete) stand(img); else img.onload = function () { stand(img); }; });
      if (!quiet) pop(all(".im", box).filter(function (im, k) { return was[k] !== next[k]; }), 0);
    }
    /* They all stand on one line, though a cup ends higher in its picture than a plate does */
    function stand(img) {
      var im = img.parentNode, it = M.ring()[waiting[[].indexOf.call(im.parentNode.children, im)]], s = it && M.span(it.id, img);
      if (s) im.style.translate = "0 " + (0.92 - s[1]) * 100 + "%";
    }
    function pop(list, wait) {
      if (!M.still.matches) list.forEach(function (im, k) { im.animate([{ transform: "scale(0)" }, { transform: "scale(1.14)", offset: 0.6 }, { transform: "none" }], { duration: 380, delay: wait + k * 80, easing: "cubic-bezier(.3,.7,.4,1)", fill: "backwards" }); });
    }

    /* ---------- the close-up ---------- */

    /*
     * The shape of a word as it is drawn, in hundredths of the letters' size: the air it keeps at its left and its right (an L more than an A),
     * and in every column how far the ink goes above and below the line it stands on
     */
    var shapes = {};
    function shape(word, dir) {
      if (shapes[dir + word]) return shapes[dir + word];
      var out = { l: 0, r: 0, up: {}, down: {}, width: 1 }, c = document.createElement("canvas"), g = c.getContext("2d"), font = "800 100px Rubik, sans-serif", first = 0, last = 0, d, x, y;
      g.font = font; out.width = Math.ceil(g.measureText(word).width) || 1; c.width = out.width + 60; c.height = 190;
      g.font = font; g.direction = dir; g.textAlign = "left"; g.fillText(word, 30, 120);
      try { d = g.getImageData(0, 0, c.width, 190).data; } catch (e) { return out; }      // a browser that does not let the page read drawings
      for (x = 0; x < c.width; x++) for (y = 0; y < 190; y++) if (d[(y * c.width + x) * 4 + 3] > 127) {
        first = first || x; last = x; out.down[x - 30] = y - 119; if (!(x - 30 in out.up)) out.up[x - 30] = 120 - y;
      }
      out.l = first - 30; out.r = 29 + out.width - last; if (Math.abs(out.l) > 25 || Math.abs(out.r) > 25) out.l = out.r = 0;
      return (shapes[dir + word] = out);
    }
    /* The café's name, as large as it goes while the dish below it keeps its size. A long one takes two or three lines */
    function fitSign() {
      var el = $("home-name"), pad = $("home-pad"), page = $("home"), look = getComputedStyle(page);
      var room = beside.matches ? page.clientHeight - parseFloat(look.paddingTop) - parseFloat(look.paddingBottom) - $("home-acts").offsetHeight - 3 * parseFloat(look.rowGap) : el.offsetHeight + pad.offsetHeight;
      var dish = Math.min(pad.clientWidth * 1.06, 640) * 0.68 + 26, most = !M.round() ? room * 0.6 : beside.matches ? Math.min(room, page.clientHeight * 0.5) : Math.max(room * 0.17, Math.min(room * 0.44, room - dish));
      if (el.classList.contains("sign")) el.style.height = Math.min(most, el.clientWidth * 0.4) + "px"; else typeset(el, most);
    }
    /* The words of the name in as many lines as make them largest. Every line begins right at the page's edge, and the longest one may reach the other */
    function typeset(el, most) {
      var words = all("b", el), breaks = all("br", el), n = words.length, best = [], pick = null, css, now;
      breaks.forEach(function (e) { e.hidden = true; }); el.style.lineHeight = ""; el.style.fontSize = "100px"; css = getComputedStyle(el);      // first all of them on one line, to see how wide they are
      words.forEach(function (e) { e.style.left = ""; });
      var frame = box(el), start = frame.left + parseFloat(css.paddingLeft), room = frame.right - parseFloat(css.paddingRight) - start;
      var tall = parseFloat(css.lineHeight) / 100, under = parseFloat(css.paddingBottom) / 100, gap = parseFloat(css.letterSpacing) || 0;      // the gap between letters also comes after the last one, on the right in every language
      var boxes = words.map(box), wide = boxes.map(function (b) { return b.width / 100; }), looks = words.map(function (e) { return shape(e.textContent, getComputedStyle(e).direction); });
      var reach = Math.max.apply(0, boxes.map(function (b) { return b.right; })) - Math.min.apply(0, boxes.map(function (b) { return b.left; }));
      var space = n < 2 ? 0 : wide.reduce(function (rest, w) { return rest - w; }, reach / 100) / (n - 1);

      /* How large the letters may be, for lines as wide as this many letter sizes */
      function fit(width, lines) { return Math.min(room / width, most / (lines * tall + under), room * 0.5); }
      for (var way = 0; way < 1 << Math.min(n - 1, 11); way++) {      // every way to break the name into lines: one bit for each space
        var width = [wide[0]];
        for (var i = 1; i < n; i++) if (way >> (i - 1) & 1) width.push(wide[i]); else width[width.length - 1] += space + wide[i];
        var widest = Math.max.apply(0, width), px = fit(widest, width.length), had = best[width.length];
        if (!had || px > had.px || px === had.px && widest < had.widest) best[width.length] = { px: px, widest: widest, lines: width.length, way: way };
      }
      best.forEach(function (b) { if (!pick || b.px > pick.px * 1.25) pick = b; });      // one more line has to be worth it
      breaks.forEach(function (e, i) { e.hidden = !(pick.way >> i & 1); });

      /* The lines with letters of this size, each from its first ink to its last */
      function lines(px) {
        var out = []; now = px; el.style.fontSize = px + "px"; words.forEach(function (e) { e.style.left = ""; });
        words.forEach(function (e, i) {
          var b = box(e), o = out.filter(function (o) { return Math.abs(o.top - b.top) < px * 0.4; })[0]; if (!o) out.push(o = { top: b.top, l: 1e9, r: -1e9, words: [] });
          o.words.push(i); o.l = Math.min(o.l, b.left + looks[i].l * px / 100); o.r = Math.max(o.r, b.right - (looks[i].r + gap) * px / 100);
        });
        return out;
      }
      function put(px) {
        var out = lines(px);
        out.forEach(function (o) { o.words.forEach(function (i) { words[i].style.left = (root.dir === "rtl" ? start + room - o.r : start - o.l) + "px"; }); });
        return out;
      }
      /* How far apart the lines have to stand: the tail of a y must not touch the letter below it, and the dots of two Arabic lines must not look like the dots of one letter */
      function apart(list) {
        var need = 0, rows = list.map(function (o) {
          var up = {}, down = {};
          o.words.forEach(function (i) {
            var b = box(words[i]), s = looks[i], k = b.width / now * 100 / s.width;
            Object.keys(s.up).forEach(function (x) { var at = Math.round(((b.left - start) / now * 100 + x * k) / 2); up[at] = Math.max(s.up[x], at in up ? up[at] : -99); down[at] = Math.max(s.down[x], at in down ? down[at] : -99); });
          });
          return { up: up, down: down };
        });
        rows.slice(1).forEach(function (row, i) { Object.keys(row.up).forEach(function (x) { for (var j = -3; j < 4; j++) if (+x + j in rows[i].down) need = Math.max(need, rows[i].down[+x + j] + row.up[x]); }); });
        return Math.min(1.5, need / 100 + (el.classList.contains("joined") ? 0.14 : 0.05));
      }
      var ink = Math.max.apply(0, lines(pick.px).map(function (o) { return o.r - o.l; })) / pick.px, need = apart(put(fit(ink, pick.lines)));
      if (pick.lines > 1 && need > tall) { tall = need; el.style.lineHeight = need; put(fit(ink, pick.lines)); }
    }
    /* The words on the menu button stay in one line: a narrow phone or large letters leave room for fewer dishes next to them */
    function fitMenu() {
      var pill = $("btn-menu"), word = $("home-word"), n = $("home-minis").children.length; word.style.fontSize = "";
      for (var k = n; k >= 0; k--) { pill.dataset.n = k; if (word.scrollWidth <= word.clientWidth) return; }
      word.style.fontSize = Math.max(0.6, word.clientWidth / word.scrollWidth * 0.98) + "em";
    }
    function fitTwo() {
      var two = document.querySelector(".home-two"); if (!two) return; two.classList.remove("tight");
      if (all(".btn span", two).some(function (s) { return s.getClientRects().length && s.offsetHeight > parseFloat(getComputedStyle(s).fontSize) * 1.8; })) two.classList.add("tight");
    }
    /* The line with the table and the hours is one line. When the menu's bar, which has more in it, is too narrow for both, it keeps the hours */
    function fitNow() {
      var full = $("now-full"), short = $("now-short"); if (!full) return;
      full.hidden = false; short.hidden = true;
      if (p > 0.36 && full.offsetWidth > document.querySelector(".cafe").clientWidth) { full.hidden = true; short.hidden = false; }
    }
    /* Where the camera stands: the plate as large as the space between the name and the buttons allows, the far edge of the table behind it */
    function shoot() {
      var a = $("home-pad").getBoundingClientRect(), b = $("round").getBoundingClientRect(), wide = beside.matches;
      var x = a.left + a.width / 2 - b.left, top = a.top - b.top + 10, low = Math.max(top + 1, a.bottom - b.top - 16), most = Math.min(a.width * (wide ? 1.02 : 1.06), 820), sink = 0.45, tilt = 52 * Math.PI / 180;
      var plate = Math.min(most, (low - top) / 0.68), foot = low - (low - top - plate * 0.68) * sink - plate * 0.31, r = Math.max(plate * 0.8, a.width * (wide ? 0.62 : 0.84));
      var half = r * 1.43, out = wide ? half - a.width / 2 : 0, fall = (1 - Math.sqrt(1 - Math.pow(out / half, 2))) * r * 0.73;      // next to the words, the table comes in from the side: its edge must not cross them
      var far = Math.max(top - 8, foot - plate * 0.46) - fall;      // the horizon
      return { x: x, top: top, low: low, sink: sink, size: most, r: r, tilt: tilt, cx: x + (root.dir === "rtl" ? -out : out), cy: far - M.project(0, -1.36, tilt).y * r, swing: wide ? a.width * 0.9 : a.width * 1.2, fade: wide ? a.width * 0.5 : 0 };
    }
    function look() { var r = M.round(); if (r) { r.frame(shoot()); r.close(1 - p); } }

    /* ---------- the way to the menu, and back ---------- */

    var p = 0, goal = 0, moving = false, raf = 0, movers = [], touched = [], crew = [];

    function clean() { touched.forEach(function (e) { e.style.transform = e.style.opacity = e.style.visibility = e.style.width = e.style.height = ""; }); touched = []; movers = []; }
    function mover(e, fn) { if (e) { touched.push(e); movers.push(function (q) { fn(e.style, q); }); } }
    function fade(e, from, to, rise) { mover(e, function (s, q) { var t = soft(part(q, from, to)); s.opacity = t; if (rise) s.transform = "translateY(" + (1 - t) * rise + "px)"; }); }
    function leave(e, to) { mover(e, function (s, q) { s.opacity = 1 - part(q, 0, to); }); }
    function box(e) { return e.getBoundingClientRect(); }
    /* The place of a piece of text itself, without the air of its line */
    function ink(node, from, to) { var r = document.createRange(); r.setStart(node, from); r.setEnd(node, to); return r.getBoundingClientRect(); }

    /* Every mover gets its start and its end, measured on the page as it is now */
    function plan() {
      clean();
      var ltr = root.dir !== "rtl", bar = document.querySelector(".bar"), now = $("btn-cafe"), globe = $("btn-reading"), tools = document.querySelector(".tools"), small = document.querySelector(".cafe h1"), wide = beside.matches && innerWidth > 999;
      var b = box(bar), pad = parseFloat(getComputedStyle(bar).paddingInlineStart), n = box(now), g = box(globe);
      var edge = ltr ? wide ? 0 : b.left : wide ? root.clientWidth : b.right, dx = ltr ? edge + pad - n.left : edge - pad - n.right;
      var level = b.top + 2.28125 * parseFloat(getComputedStyle(root).fontSize), dy = level - n.top - n.height / 2, lift = level - g.top - g.height / 2;      // level: the middle of the bar on the main page. A long name makes the menu's bar higher
      /* the line with the hours is the same one on both screens. On the main page it stands in the corner, level with the language button; it is out of sight while the name passes */
      mover(now, function (s, q) { var up = q < 0.36; if (up !== now._up) { now._up = up; fitNow(); } s.transform = up ? "translate(" + dx + "px," + dy + "px)" : ""; s.opacity = up ? 1 - part(q, 0, 0.16) : part(q, 0.58, 0.78); });
      var far = !wide ? 0 : ltr ? root.clientWidth - b.right : -b.left;
      if (far || Math.abs(lift) > 1) mover(tools, function (s, q) { var t = 1 - soft(part(q, 0.05, 0.75)); s.transform = t ? "translate(" + far * t + "px," + lift * t + "px)" : ""; });
      if (!moving) return;

      /* the name: every word flies to its place in the small one */
      var text = (small.querySelector("bdi") || small).firstChild, words = all("#home-name b"), at = 0;
      if (words.length && text) words.forEach(function (e) {
        var word = e.textContent, from = text.data.indexOf(word, at); at = from + word.length; if (from < 0) return;
        var o = box(e), a = ink(e.firstChild, 0, word.length), z = ink(text, from, at), k = z.width / a.width, x = z.left - o.left - (a.left - o.left) * k, y = z.top - o.top - (a.top - o.top) * k;
        mover(e, function (s, q) { var t = soft(part(q, 0, 0.64)); s.transform = "translate(" + x * t + "px," + y * t + "px) scale(" + (1 + (k - 1) * t) + ")"; s.visibility = q > 0.7 ? "hidden" : ""; });
      }); else leave($("home-name"), 0.35);
      mover(small, function (s, q) { s.visibility = words.length ? q > 0.7 ? "visible" : "hidden" : "visible"; if (!words.length) s.opacity = part(q, 0.45, 0.7); });

      /* the buttons go, and the large one turns into "Put on my table" */
      all("#home-word, .home-two, .home-row").forEach(function (e) { leave(e, 0.2); });
      var ghost = $("home-ghost"), add = $("front-add"), h = box($("home")), f = box($("btn-menu")), t1 = add && M.round() ? box(add) : null;
      mover(ghost, function (s, q) {
        var t = t1 ? soft(part(q, 0, 0.62)) : 0, to = t1 || f;
        s.transform = "translate(" + (mix(f.left, to.left, t) - h.left) + "px," + (mix(f.top, to.top, t) - h.top) + "px)"; s.width = mix(f.width, to.width, t) + "px"; s.height = mix(f.height, to.height, t) + "px";
        s.opacity = t1 ? 1 : 1 - part(q, 0, 0.3);
      });

      /* the menu's own things arrive */
      fade($("front"), 0.5, 0.86, 16); fade(add, 0.55, 0.78); fade($("btn-choose"), 0.6, 0.9, 12); fade(document.querySelector(".turns"), 0.6, 0.9);
      fade($("btn-find"), 0.7, 0.95); fade($("btn-home"), 0.7, 0.95);
      if (!wide) all(".tab").forEach(function (e, i) { fade(e, 0.42 + 0.04 * i, 0.78 + 0.04 * i, 44); });
      if (!$("dock").hidden) mover($("dock"), function (s, q) { s.transform = "translateY(" + (1 - soft(part(q, 0.6, 1))) * 150 + "%)"; });
      if (wide) { var stage = box($("stage")).width, full = root.clientWidth; mover($("home-ground"), function (s, q) { s.width = mix(full, stage, soft(part(q, 0.08, 0.8))) + "px"; }); }

      /* the dishes on the button fly to their places at the table; the ones behind them follow */
      var r = M.round(); crew = []; if (!r) return;
      var el = box($("round")), m = box($("home-minis"));
      var spots = all("#home-minis .im").map(function (im) { var d = im.offsetWidth; return { x: m.left + im.offsetLeft + d / 2 - el.left, y: m.top + im.offsetTop + d * (0.61 + (parseFloat(im.style.translate.split(" ")[1]) || 0) / 100) - el.top, size: d }; });      // offsets: they may still be popping up
      if (!spots.length) return;
      var order = waiting.concat(M.ring().map(function (it, i) { return i; }).filter(function (i) { return i !== r.front() && waiting.indexOf(i) < 0; }));
      order.forEach(function (i, k) { var s = spots[Math.min(k, spots.length - 1)]; crew[i] = { x: s.x, y: s.y, size: s.size, arc: 34 + 12 * (k % 3), from: 0.03 + 0.05 * k, late: k >= spots.length, k: 0, seen: 1 }; });
    }
    function pose(q) {
      p = q;
      crew.forEach(function (c) { c.k = soft(part(q, c.from, c.from + 0.56)); c.seen = c.late ? clamp(part(q, c.from, c.from + 0.05)) : 1; });
      movers.forEach(function (f) { f(q); });
      var r = M.round(); if (r) { r.crew(crew.length ? crew : null); r.close(1 - soft(part(q, 0, 0.88))); }
    }

    function begin() {
      if (moving) return;
      var note = $("toast"); if (note) note.remove();
      M.calm(); moving = true; root.classList.add("moving"); root.classList.toggle("homeward", p > 0.5); root.classList.remove("at-home");
      if (p > 0.5) { minis(true); fitMenu(); fitTwo(); fitSign(); }      // coming back: the language or the text size may have changed in the menu
      if (M.round()) M.round().frame(shoot());
      plan(); pose(p);
    }
    function play(to, ms) {
      goal = to; cancelAnimationFrame(raf);
      if (M.still.matches || p === to && !moving) { land(to); return; }
      begin();
      var from = p, t0 = performance.now(), all_ = ms || 1050, time = Math.max(260, all_ * Math.abs(to - from));
      (function step(now) {
        var t = clamp((now - t0) / time);
        pose(from + (to - from) * (1 - Math.pow(1 - t, 1.9)));
        if (t < 1) raf = requestAnimationFrame(step); else land(to);
      })(t0);
    }
    /* Arrived: everything goes back to its own style sheet, and only one of the two screens is left */
    function land(to) {
      cancelAnimationFrame(raf); p = goal = to; moving = false; crew = []; clean();
      root.classList.toggle("at-home", !to); root.classList.remove("moving", "homeward"); asleep(!to);
      var r = M.round(); if (r) r.crew(null);
      if (to) { if (r) r.close(0); fitNow(); } else { scrollTo(0, 0); lay(); }
      M.arrived(!to);
      var focus = to ? document.querySelector(".cafe h1") : $("btn-menu"); if (focus && !M.busy()) focus.focus({ preventScroll: true });
    }
    /* What is not on the screen can't be reached by keyboard or read aloud either */
    function asleep(on) { all("#front, #round, .acts, #rail, #list, #foot, #dock, #btn-find, #btn-home").forEach(function (e) { e.inert = on; }); }

    /* The main page at rest. If even the buttons alone are higher than the screen, the page may be scrolled */
    function lay() {
      var page = $("home"); root.classList.remove("low");
      fitMenu(); fitTwo(); fitSign();
      var over = box($("home-acts")).bottom + parseFloat(getComputedStyle(page).paddingBottom) - box(page).bottom;
      if (over > 1) { root.style.setProperty("--low", page.clientHeight + over + "px"); root.classList.add("low"); }
      look(); plan(); movers.forEach(function (f) { f(0); });
    }

    /* First time here: the plate slides in over the table, as if someone has just put it down for you */
    function arrive() {
      var r = M.round(), few = $("home-minis"); if (!r || M.still.matches) return;
      var img = r.stand(r.front()).querySelector("img"), side = root.dir === "rtl" ? -1 : 1, begun = false;
      r.slip(side * 1.1); few.style.opacity = 0;
      var go = function () {
        if (begun || M.round() !== r) return; begun = true; few.style.opacity = ""; pop(all(".im", few), 620);
        var t0 = performance.now();
        (function step(now) { var t = clamp((now - t0) / 1250); if (M.round() !== r) return; r.slip(side * 1.1 * Math.pow(1 - t, 3.6)); if (t < 1) requestAnimationFrame(step); })(t0);
      };
      (img.decode ? img.decode() : Promise.resolve()).then(go, go); setTimeout(go, 2500);
    }

    /* From somewhere down in the list the table is out of sight: the colour of the dish closes over the page, and opens on the main page */
    function cut() {
      var e = document.createElement("i"); e.className = "home-cut"; e.style.background = getComputedStyle($("stage")).backgroundColor; document.body.appendChild(e);
      goal = 0;
      e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: "forwards" }).onfinish = function () { land(0); e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" }).onfinish = function () { e.remove(); }; };
    }

    /* ---------- the phone's back button ---------- */

    var owed = false;
    function owe() { if (!owed) return; owed = false; try { history.pushState({ page: "menu", over: 1 }, ""); } catch (e) { /* not allowed here */ } }
    function toMenu(ms) { if (goal === 1) return; owed = true; M.remember(); play(1, ms); }
    function toHome() {
      if (goal === 0) return;
      if (owed) owed = false; else if (history.state && history.state.over) M.stepBack(); else try { history.replaceState({ page: "home" }, ""); } catch (e) { /* not allowed here */ }
      show(0);
    }
    function show(to) { if (!to && scrollY > 60 && innerWidth < 1000 && !M.still.matches) cut(); else { if (!to && innerWidth < 1000) scrollTo(0, 0); play(to); } }

    /* ---------- a finger that pushes the page up opens the menu too ---------- */

    var hushed = 0;
    function swipes(stage) {
      var id = null, x = 0, y = 0, on = false, trail = [];
      stage.addEventListener("pointerdown", function (e) { if (p || moving || id !== null || e.button > 0 || root.classList.contains("low")) return; id = e.pointerId; x = e.clientX; y = e.clientY; on = false; trail = [[e.timeStamp, y]]; });
      stage.addEventListener("pointermove", function (e) {
        if (e.pointerId !== id) return;
        var dx = Math.abs(e.clientX - x), up = y - e.clientY;
        if (!on) {
          if (dx > 9 && dx > Math.abs(up)) { id = null; return; }      // sideways: the table turns
          if (up < 10) return;
          on = true; y = e.clientY; try { stage.setPointerCapture(id); } catch (err) { /* old browser */ }
          if (M.round()) M.round().drop();
          if (!M.still.matches) { goal = 0; begin(); }
        }
        trail.push([e.timeStamp, e.clientY]); if (trail.length > 5) trail.shift();
        if (!M.still.matches) pose(clamp((y - e.clientY) / (innerHeight * 0.5)) * 0.9);
      });
      var done = function (e) {
        if (e.pointerId !== id) return; id = null; if (!on) return;
        var f = trail[0], l = trail[trail.length - 1], speed = (f[1] - l[1]) / Math.max(1, l[0] - f[0]); hushed = performance.now();
        if (e.type === "pointerup" && (y - e.clientY > innerHeight * 0.12 || speed > 0.35)) toMenu(900); else play(0, 700);
      };
      stage.addEventListener("pointerup", done); stage.addEventListener("pointercancel", done);
      stage.addEventListener("wheel", function (e) { if (!p && !moving && e.deltaY > 14) toMenu(); }, { passive: true });
    }

    /* ---------- Wi-Fi ---------- */

    function how(k) { return esc(own(k)).replace(/(ה־)?Wi-Fi/, '<span class="nb">$&</span>').replace("{x}", '<b dir="ltr">' + esc(M.wifi().name) + "</b>"); }
    function openNet() {
      var net = M.wifi(), d = $("net"), safe = function (s) { return String(s).replace(/([\\;,:"])/g, "\\$1"); };
      var qr = window.MENU_QR && window.MENU_QR("WIFI:T:" + (net.password ? "WPA" : "nopass") + ";S:" + safe(net.name) + ";" + (net.password ? "P:" + safe(net.password) + ";" : "") + ";");
      d.innerHTML = M.headHtml("net-title", w("wifi")) +
        '<dl class="net"><div><dt>' + esc(w("network")) + '</dt><dd dir="ltr">' + esc(net.name) + "</dd></div>" + (net.password ? "<div><dt>" + esc(w("password")) + '</dt><dd dir="ltr">' + esc(net.password) + "</dd></div>" : "") + "</dl>" +
        (net.password ? '<button class="btn solid" type="button" id="btn-net" data-do="net-copy">' + icon("copy") + "<span>" + esc(w("copy")) + "</span></button>" : "") +
        '<p class="net-how" id="net-how" aria-live="polite">' + how(net.password ? "how" : "free") + "</p>" +
        (qr ? '<div class="net-qr"><svg viewBox="-4 -4 ' + (qr.size + 8) + " " + (qr.size + 8) + '" role="img" aria-label="' + esc(own("code", net.name)) + '" shape-rendering="crispEdges"><path d="' + qr.path + '"/></svg><p>' + esc(own("scan")) + "</p></div>" : "");
      M.openDialog(d, M.sheetOut(d)); M.sheetIn(d); M.slides(d, d.firstChild);
    }
    function copyNet() {
      var ok = function () { var b = $("btn-net"); if (!b) return; b.innerHTML = icon("check") + "<span>" + esc(w("copied")) + "</span>"; $("net-how").innerHTML = how("next"); };
      var no = function () { var s = getSelection(), dd = all("#net dd"), r = document.createRange(); r.selectNodeContents(dd[dd.length - 1]); s.removeAllRanges(); s.addRange(r); };      // not allowed to copy: the password is marked, ready to copy by hand
      try { navigator.clipboard.writeText(M.wifi().password).then(ok, no); } catch (e) { no(); }
    }

    /* ---------- what menu.js needs ---------- */

    var old = null; try { old = history.state; } catch (e) { /* not allowed here */ }
    if (M.ask.item || (old && old.page || M.ask.page) === "menu") p = goal = 1;      // after a reload: where the guest was
    root.classList.toggle("at-home", !p);

    return {
      html: html,
      here: function () { return p < 1; },                         // is the main page, or a part of it, on the screen?
      edge: function () { return box($("home-name")).bottom; },    // the steam must not reach the name
      /* The first screen was drawn (again) */
      ready: function (first) {
        cancelAnimationFrame(raf); if (moving) { moving = false; root.classList.remove("moving", "homeward"); p = goal; root.classList.toggle("at-home", !p); }
        crew = []; touched = []; movers = []; waiting = [];
        swipes($("stage")); asleep(!p);
        var r = M.round(); if (r) { r.grip($("home-pad")); r.crew(null); }
        if (p) { fitNow(); return; }
        minis(true); lay(); if (first) arrive();
      },
      /* The letters or the screen have changed */
      fit: function (turned) { if (!turned) shapes = {}; if (moving) { if (turned) land(goal); } else if (!p) lay(); else fitNow(); },
      turned: function () { if (!p && !moving) minis(); },         // another dish is in front
      owe: owe,
      stamp: function (at) { if (goal) { at.page = "menu"; at.over = history.state && history.state.over; } return at; },
      /* The phone's back or forward button. done: the phone has already played a page turn of its own */
      step: function (state, done) { var to = state && state.page === "menu" ? 1 : state && state.menu ? goal : 0; if (to === goal) return; if (done) { goal = to; land(to); } else show(to); },
      word: function () { return own("home"); },
      DO: {
        "to-menu": function () { if (performance.now() - hushed > 90) toMenu(); }, "to-home": toHome,
        net: openNet, "net-copy": copyNet,
        sample: function (b) { var k = b.dataset.kind; M.toast(k === "review" ? own("reviews") : k === "map" ? own("way") : own("other", BRANDS[k] || b.getAttribute("aria-label") || b.textContent)); }
      }
    };
  };
})();
