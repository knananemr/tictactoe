/*
 * Digital menu: builds the whole menu page from the client's config.js (window.MENU_CONFIG).
 * View only: no cart, no ordering, no accounts. Shared by every client, never copied.
 *
 * Reads from config.js:
 *   brand        { name, logo }
 *   theme.menu   colours for this page: { bg, soft, accent, primary, ink, card, radius } (all optional)
 *   languages, defaultLang, currency
 *   info         { about, address, phone, hours: [{ days, time }], week: { sun: "12:00-23:00", ... } }
 *   tap          main page links reused here: socials [{ type, url }], contact { whatsapp, map, lat, lon, place }, demo
 *   categories   [{ id, name, items: [{ id, name, desc, price, image, sizes, extras, ingredients, tags,
 *                                       calories, time, featured, soldOut, hidden }] }]
 *   info.notice: optional short line under the header (e.g. "Prices include VAT", or "Sample prices" on a demo)
 */
(function () {
  "use strict";

  var cfg = window.MENU_CONFIG;
  var doc = document;

  function fatal(err) {
    if (err && window.console) console.error("Menu config problem:", err);
    if (!doc.body) { doc.addEventListener("DOMContentLoaded", function () { fatal(err); }); return; }
    doc.body.innerHTML = '<div class="fatal"><p lang="he" dir="rtl">התפריט אינו זמין כרגע</p><p lang="en" dir="ltr">The menu is unavailable right now</p></div>';
  }
  if (!cfg || !Array.isArray(cfg.categories)) { fatal("MENU_CONFIG or its categories are missing"); return; }

  // ---------- Interface text ----------
  var UI = {
    en: {
      dir: "ltr", self: "English", menu: "Our menu", all: "All", search: "Search the menu", clear: "Clear search",
      results: function (n) { return n + (n === 1 ? " result" : " results"); },
      items: function (n) { return n + (n === 1 ? " item" : " items"); },
      noRes: "Nothing found", noResSub: "Try another word, or browse the categories.", showAll: "Show the whole menu",
      view: "View details", more: "More about", sizes: "Sizes", extras: "Extras", addExtras: "Add extras", options: function (n) { return n === 1 ? "1 option" : n + " options"; }, inside: "Ingredients", good: "Good to know", prep: "Prep time", cal: "Calories", about: "~",
      kcal: "kcal", min: "min", estimate: "Calories and preparation times are estimates.",
      soldOut: "Not available today", tags: { "new": "New", popular: "Best seller", vegan: "Vegan", spicy: "Spicy" }, featured: "Recommended",
      open: "Open now", closed: "Closed now", hours: "Opening hours", findUs: "Find us", directions: "Directions",
      whatsapp: "WhatsApp", call: "Call", instagram: "Instagram", google: "Google review", tiktok: "TikTok", facebook: "Facebook", website: "Website",
      mainPage: "Main page", info: "Info", close: "Close", categories: "Menu", language: "Language",
      hoursTodo: "Opening hours will be added here", days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], closedDay: "Closed"
    },
    he: {
      dir: "rtl", self: "עברית", menu: "התפריט שלנו", all: "הכול", search: "חיפוש בתפריט", clear: "ניקוי החיפוש",
      results: function (n) { return n === 1 ? "תוצאה אחת" : n + " תוצאות"; },
      items: function (n) { return n === 1 ? "פריט אחד" : n + " פריטים"; },
      noRes: "לא נמצא דבר", noResSub: "נסו מילה אחרת, או עברו בין הקטגוריות.", showAll: "הצגת כל התפריט",
      view: "לפרטים", more: "עוד על", sizes: "גדלים", extras: "תוספות", addExtras: "אפשר להוסיף תוספות", options: function (n) { return n === 1 ? "אפשרות אחת" : n + " אפשרויות"; }, inside: "מרכיבים", good: "כדאי לדעת", prep: "זמן הכנה", cal: "קלוריות", about: "כ־",
      kcal: "קק״ל", min: "דק׳", estimate: "הקלוריות וזמני ההכנה משוערים.",
      soldOut: "לא זמין היום", tags: { "new": "חדש", popular: "הכי נמכר", vegan: "טבעוני", spicy: "חריף" }, featured: "מומלץ",
      open: "פתוח עכשיו", closed: "סגור עכשיו", hours: "שעות פתיחה", findUs: "איך מגיעים", directions: "ניווט",
      whatsapp: "וואטסאפ", call: "התקשרו", instagram: "אינסטגרם", google: "דרגו אותנו", tiktok: "טיקטוק", facebook: "פייסבוק", website: "אתר",
      mainPage: "לעמוד הראשי", info: "מידע", close: "סגירה", categories: "תפריט", language: "שפה",
      hoursTodo: "שעות הפתיחה יתווספו כאן", days: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"], closedDay: "סגור"
    },
    ar: {
      dir: "rtl", self: "العربية", menu: "قائمتنا", all: "الكل", search: "ابحث في القائمة", clear: "مسح البحث",
      results: function (n) { return n + " نتيجة"; },
      items: function (n) { return n + " أصناف"; },
      noRes: "لم يتم العثور على شيء", noResSub: "جرّب كلمة أخرى أو تصفّح الأقسام.", showAll: "عرض القائمة كاملة",
      view: "التفاصيل", more: "المزيد عن", sizes: "الأحجام", extras: "إضافات", addExtras: "أضف إضافات", options: function (n) { return n + " خيارات"; }, inside: "المكوّنات", good: "معلومات مفيدة", prep: "وقت التحضير", cal: "السعرات", about: "~",
      kcal: "سعرة", min: "دقيقة", estimate: "السعرات وأوقات التحضير تقديرية.",
      soldOut: "غير متوفر اليوم", tags: { "new": "جديد", popular: "الأكثر مبيعاً", vegan: "نباتي", spicy: "حار" }, featured: "موصى به",
      open: "مفتوح الآن", closed: "مغلق الآن", hours: "ساعات العمل", findUs: "موقعنا", directions: "الاتجاهات",
      whatsapp: "واتساب", call: "اتصال", instagram: "إنستغرام", google: "قيّمونا على جوجل", tiktok: "تيك توك", facebook: "فيسبوك", website: "الموقع",
      mainPage: "الصفحة الرئيسية", info: "معلومات", close: "إغلاق", categories: "القائمة", language: "اللغة",
      hoursTodo: "ستُضاف ساعات العمل هنا", days: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], closedDay: "مغلق"
    }
  };

  // ---------- Language ----------
  var LANGS = (Array.isArray(cfg.languages) && cfg.languages.length ? cfg.languages : [cfg.defaultLang || "en"])
    .filter(function (l) { return UI[l]; });
  if (!LANGS.length) LANGS = ["en"];
  var lang = (function () {
    var saved, fromUrl;
    try { saved = localStorage.getItem("menu-lang"); } catch (e) {}
    try { fromUrl = new URLSearchParams(location.search).get("lang"); } catch (e) {}
    if (LANGS.indexOf(saved) >= 0) return saved;
    if (LANGS.indexOf(fromUrl) >= 0) return fromUrl;
    return LANGS.indexOf(cfg.defaultLang) >= 0 ? cfg.defaultLang : LANGS[0];
  })();
  function u() { return UI[lang]; }

  // A text is either plain ("Espresso") or per language ({ en: "Espresso", he: "אספרסו" }).
  function t(v) {
    if (v == null) return "";
    if (typeof v === "string" || typeof v === "number") return String(v);
    if (typeof v === "object" && !Array.isArray(v)) {
      if (v[lang] != null && String(v[lang]).trim() !== "") return String(v[lang]);
      for (var i = 0; i < LANGS.length; i++) if (v[LANGS[i]] != null && String(v[LANGS[i]]).trim() !== "") return String(v[LANGS[i]]);
      for (var k in v) if (typeof v[k] === "string" && v[k].trim()) return v[k];
    }
    return "";
  }
  // A list per language ({ en: [...], he: [...] }) or one list.
  function list(v) {
    if (Array.isArray(v)) return v;
    if (v && typeof v === "object") {
      if (Array.isArray(v[lang]) && v[lang].length) return v[lang];
      for (var i = 0; i < LANGS.length; i++) if (Array.isArray(v[LANGS[i]]) && v[LANGS[i]].length) return v[LANGS[i]];
    }
    return [];
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function safeUrl(s) {
    s = String(s || "").trim();
    return /^(https?:|tel:|mailto:|images\/|\.{0,2}\/|[\w-]+\.(?:jpe?g|png|webp|avif|gif|svg)$|[\w-]+\.html(?:[?#][^\s"'<>]*)?$)/i.test(s) && !/^javascript:/i.test(s) ? s : "";
  }

  // ---------- Prices ----------
  var CUR = cfg.currency == null ? "₪" : String(cfg.currency);
  function num(p) { return typeof p === "number" && isFinite(p) ? p : (typeof p === "string" && /^\s*\d+(\.\d+)?\s*$/.test(p) ? parseFloat(p) : null); }
  function money(n) { return CUR + (Math.round(n * 100) % 100 ? n.toFixed(2) : String(Math.round(n))); }
  function priceText(p) { var n = num(p); return n != null ? money(n) : t(p); }
  function cardPrice(it) {
    if (it.sizes.length) {
      var ns = it.sizes.map(function (s) { return num(s.price); }).filter(function (n) { return n != null; });
      if (ns.length) return money(Math.min.apply(null, ns));
    }
    return priceText(it.price);
  }

  // ---------- Icons (Lucide outline set, the same family as the main page) ----------
  var P = {
    back: '<path d="m15 18-6-6 6-6"/>',
    chev: '<path d="m9 18 6-6-6-6"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    pin: '<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4z"/><path d="M17.5 6.5h.01"/>',
    star: '<path d="M11.5 2.3a.5.5 0 0 1 1 0l2.3 4.7a2.1 2.1 0 0 0 1.6 1.2l5.2.7a.5.5 0 0 1 .3.9l-3.8 3.7a2.1 2.1 0 0 0-.6 1.9l.9 5.1a.5.5 0 0 1-.8.6l-4.6-2.4a2.1 2.1 0 0 0-2 0L6.4 21a.5.5 0 0 1-.8-.6l.9-5.1a2.1 2.1 0 0 0-.6-1.9L2.2 9.8a.5.5 0 0 1 .3-.9l5.1-.7a2.1 2.1 0 0 0 1.6-1.2z"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6a2 2 0 0 1 .7 1.5v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    nav: '<path d="M3 11 22 2l-9 19-2-8z"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    timer: '<path d="M10 2h4"/><path d="M12 14l3-3"/><circle cx="12" cy="14" r="8"/>',
    globe2: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    coffee: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
    soda: '<path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"/><path d="M5 8h14"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/><path d="m12 8 1-6h2"/>',
    cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/>',
    icecream: '<path d="m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11"/><path d="M17 7A5 5 0 0 0 7 7"/><path d="M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    tiktok: '<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>'
  };
  function icon(n, cls) { return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || "") + "</svg>"; }

  // ---------- Data ----------
  function tagKey(g) {
    var s = typeof g === "string" ? g : (g && typeof g === "object" ? (g.en || "") : "");
    s = String(s).trim().toLowerCase();
    return ({ "new": "new", popular: "popular", "best seller": "popular", vegan: "vegan", spicy: "spicy" })[s] || null;
  }
  function tagLabel(g) { var k = tagKey(g); return k ? u().tags[k] : t(g); }

  var cats = [];
  try {
    var seen = {};
    cfg.categories.forEach(function (c, ci) {
      if (!c || !Array.isArray(c.items)) return;
      var id = String(c.id || "cat" + ci).replace(/[^\w-]/g, "") || "cat" + ci;
      while (seen[id]) id += "-";
      seen[id] = 1;
      var items = c.items.filter(function (it) { return it && !it.hidden && t(it.name).trim(); }).map(function (it, ii) {
        return {
          raw: it, key: id + "/" + (it.id || ii), catId: id, catName: c.name, catEmoji: c.emoji,
          name: it.name, desc: it.desc, price: it.price, image: safeUrl(it.image), emoji: it.emoji,
          sizes: Array.isArray(it.sizes) ? it.sizes.filter(function (s) { return s && t(s.name); }) : [],
          extras: Array.isArray(it.extras) ? it.extras.filter(function (s) { return s && t(s.name); }) : [],
          ingredients: it.ingredients, tags: Array.isArray(it.tags) ? it.tags : [],
          calories: num(it.calories), time: num(it.time), featured: !!it.featured, soldOut: !!(it.soldOut || it.available === false)
        };
      });
      if (items.length) cats.push({ id: id, name: c.name, emoji: c.emoji, layout: c.layout === "rows" ? "rows" : "cards", items: items });
    });
  } catch (e) { fatal(e); return; }
  if (!cats.length) { fatal("No categories with items"); return; }
  var byKey = {};
  cats.forEach(function (c) { c.items.forEach(function (it) { byKey[it.key] = it; }); });

  // Search ignores case, Hebrew final letters, niqqud and punctuation, in every language at once.
  var FINALS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  function norm(s) {
    return String(s).toLowerCase().replace(/[֑-ׇً-ٟ]/g, "").replace(/[ךםןףץ]/g, function (c) { return FINALS[c]; })
      .replace(/[׳״'"`’‘]/g, "") // geresh and gershayim vanish: קפוצ׳ינו = קפוצ'ינו = קפוצינו
      .replace(/[.,·()\-–—!?:;\/]/g, " ").replace(/\s+/g, " ").trim();
  }
  function allText(v) {
    if (v == null) return "";
    if (typeof v !== "object") return String(v);
    if (Array.isArray(v)) return v.map(allText).join(" ");
    return Object.keys(v).map(function (k) { return allText(v[k]); }).join(" ");
  }
  cats.forEach(function (c) {
    c.items.forEach(function (it) {
      it.hay = norm([it.name, it.desc, it.ingredients, it.tags, c.name, it.sizes.map(function (s) { return s.name; }), it.extras.map(function (s) { return s.name; })].map(allText).join(" "));
    });
  });

  // ---------- Business info ----------
  var info = cfg.info || {}, tap = cfg.tap || {}, contact = tap.contact || {}, brand = cfg.brand || {};
  var DEMO = !!tap.demo;
  function isPlaceholder(s) { return !s || /YOUR_|972500000000|example\.com/i.test(String(s)); }

  function firstDial(p) {
    var s = Array.isArray(p) ? p[0] : String(p || "").split(/[,;|]/)[0];
    s = String(s || "").replace(/(ext\.?|שלוחה).*$/i, "");
    var m = s.match(/\+?[\d*#][\d\s().\-]{2,}/);
    return m ? m[0].replace(/[^\d+*#]/g, "") : "";
  }
  function mapUrl() {
    if (contact.map && !isPlaceholder(contact.map)) return safeUrl(contact.map);
    if (contact.lat != null && contact.lon != null) return "https://waze.com/ul?ll=" + contact.lat + "," + contact.lon + "&navigate=yes";
    var q = t(contact.place) || t(info.address);
    return q ? "https://waze.com/ul?q=" + encodeURIComponent(q) : "";
  }

  // Opening hours: either rows to show as written ({ days, time }), or a week ({ sun: "12:00-23:00", ... })
  // which also lets the page say "Open now" / "Closed now".
  var DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  function parseSpan(s) {
    var m = String(s || "").match(/(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})/);
    return m ? [(+m[1]) * 60 + (+m[2]), (+m[3]) * 60 + (+m[4])] : null;
  }
  function hours() {
    var week = info.week, now = new Date(), today = now.getDay(), rows = [], status = null;
    if (week && typeof week === "object" && DAY_KEYS.some(function (k) { return k in week; })) {
      var mins = now.getHours() * 60 + now.getMinutes();
      DAY_KEYS.forEach(function (k, d) {
        var v = t(week[k]).trim(), span = parseSpan(v);
        rows.push({ days: u().days[d], time: v && !/closed|סגור|مغلق/i.test(v) ? v.replace(/\s*[-–—]\s*/, " – ") : u().closedDay, today: d === today });
      });
      // Open if today's span covers now, or yesterday's span runs past midnight into now.
      var spT = parseSpan(t(week[DAY_KEYS[today]])), spY = parseSpan(t(week[DAY_KEYS[(today + 6) % 7]]));
      var open = false;
      if (spT) open = spT[1] > spT[0] ? mins >= spT[0] && mins < spT[1] : mins >= spT[0];
      if (!open && spY && spY[1] <= spY[0]) open = mins < spY[1];
      status = open ? "open" : "closed";
    } else {
      list(info.hours).forEach(function (h) {
        if (typeof h === "string") rows.push({ days: "", time: h });
        else if (h && typeof h === "object") rows.push({ days: t(h.days || h.day), time: t(h.time || h.hours) });
      });
    }
    return { rows: rows, status: status };
  }

  // ---------- Theme ----------
  function rgb(c) {
    var el = doc.createElement("i"); el.style.color = c; doc.body.appendChild(el);
    var m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g); el.remove();
    return m ? m.slice(0, 3).map(Number) : null;
  }
  function lum(c) {
    return 0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2]);
    function ch(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  }
  function onColour(c) { // white or a dark brown, whichever reads better on c
    var L = lum(c), dark = [43, 26, 14];
    return (1.05) / (L + 0.05) >= (L + 0.05) / (lum(dark) + 0.05) ? "#FFFFFF" : "#2B1A0E";
  }
  function applyTheme() {
    var th = (cfg.theme && cfg.theme.menu) || {}, root = doc.documentElement.style;
    var map = { bg: "--bg", soft: "--soft", accent: "--accent", primary: "--primary", ink: "--ink", card: "--card", muted: "--muted", line: "--line", radius: "--radius" };
    Object.keys(map).forEach(function (k) { if (th[k]) root.setProperty(map[k], String(th[k])); });
    var cs = getComputedStyle(doc.documentElement);
    var a = rgb(cs.getPropertyValue("--accent").trim()), p = rgb(cs.getPropertyValue("--primary").trim());
    if (a) root.setProperty("--on-accent", onColour(a));
    if (p) root.setProperty("--on-primary", onColour(p));
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", cs.getPropertyValue("--bg").trim() || "#FDF5EB");
  }

  // ---------- State ----------
  var state = { q: "", active: cats[0].id };
  var app, els = {};

  function initials(name) {
    var w = String(name).replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
    return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || "?").slice(0, 2)).toUpperCase();
  }
  function logoHtml() {
    var src = safeUrl(brand.logo), en = brand.name && typeof brand.name === "object" ? brand.name.en : "";
    return '<span class="logo">' + (src ? '<img src="' + esc(src) + '" alt="">' : '<span aria-hidden="true">' + esc(initials(en || t(brand.name))) + "</span>") + "</span>";
  }
  function homeUrl() { // the main page; set homeUrl: "" in config.js to hide the link
    if (typeof cfg.homeUrl === "string") return safeUrl(cfg.homeUrl);
    return cfg.tap ? "index.html?lang=" + lang : "";
  }

  // An item opens only when it has something the card does not already show.
  function hasMore(it) {
    return !!(it.image || it.extras.length || list(it.ingredients).length || it.calories != null || it.time != null);
  }
  function badgeOf(it) {
    var U = u();
    if (it.soldOut) return ["out", U.soldOut];
    if (it.tags.some(function (g) { return tagKey(g) === "new"; })) return ["", U.tags["new"]];
    if (it.tags.some(function (g) { return tagKey(g) === "popular"; })) return ["", U.tags.popular];
    if (it.featured) return ["", U.featured];
    return null;
  }
  function plainTags(it) {
    return it.tags.filter(function (g) { var k = tagKey(g); return k !== "new" && k !== "popular"; }).map(tagLabel).filter(Boolean);
  }
  // Every size with its own price: "Small ₪15 · Large ₪18".
  function sizesHtml(it) {
    if (!it.sizes.length) return "";
    return '<p class="sizes">' + it.sizes.map(function (s) {
      var p = priceText(s.price);
      return "<span>" + esc(t(s.name)) + (p ? ' <b dir="ltr">' + esc(p) + "</b>" : "") + "</span>";
    }).join("") + "</p>";
  }
  function priceHtml(it) {
    if (it.sizes.length) return "";
    var p = priceText(it.price);
    return p ? '<span class="price" dir="ltr">' + esc(p) + "</span>" : "";
  }
  function openAttrs(it) {
    return hasMore(it) ? ' tabindex="0" role="button" data-key="' + esc(it.key) + '" aria-label="' + esc(u().more + ": " + t(it.name)) + '"' : "";
  }

  function shell() {
    var name = esc(t(brand.name)), U = u(), other = LANGS.length > 1 ? LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length] : null;
    var home = homeUrl();
    var langBtn = other ? '<button type="button" class="lang" data-act="lang" lang="' + other + '" aria-label="' + esc(U.language + ": " + UI[other].self) + '">' +
      icon("globe") + "<span>" + esc(other.toUpperCase()) + "</span></button>" : "";
    return '' +
      '<aside class="side" aria-label="' + esc(U.categories) + '">' +
        '<div class="side-brand">' + logoHtml() + '<span class="brand-name">' + name + "</span></div>" +
        '<ul class="nav" id="side-nav"></ul>' +
        '<div class="side-foot">' +
          (home ? '<a class="foot-link" href="' + esc(home) + '">' + icon("back", "flip") + "<span>" + esc(U.mainPage) + "</span></a>" : "") +
        "</div>" +
      "</aside>" +
      '<main class="main" id="main">' +
        '<header class="top">' +
          (home ? '<a class="back" href="' + esc(home) + '" aria-label="' + esc(U.mainPage) + '">' + icon("back", "flip") + "</a>" : "") +
          '<div class="brand">' + logoHtml() + '<div class="brand-txt"><h1 class="brand-name">' + name + '</h1><span class="brand-sub">' + esc(U.menu) + "</span></div></div>" +
          langBtn +
        "</header>" +
        (t(info.notice) ? '<p class="notice">' + esc(t(info.notice)) + "</p>" : "") + // optional line, e.g. "Sample prices"
        '<div class="search" role="search">' + icon("search") +
          '<label class="sr" for="q">' + esc(U.search) + "</label>" +
          '<input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="' + esc(U.search) + '">' +
          '<button type="button" class="clear" data-act="clear" aria-label="' + esc(U.clear) + '" hidden>' + icon("x") + "</button>" +
        "</div>" +
        '<nav class="tabs-bar" id="bar" aria-label="' + esc(U.categories) + '"><div class="tabs" id="tabs"></div>' +
          '<button type="button" class="tabs-more l" data-act="tabs-l" tabindex="-1" aria-hidden="true">' + icon("back") + "</button>" +
          '<button type="button" class="tabs-more r" data-act="tabs-r" tabindex="-1" aria-hidden="true">' + icon("chev") + "</button></nav>" +
        '<div id="list" aria-live="polite"></div>' +
        '<section class="biz" id="biz-m"></section>' +
      "</main>" +
      '<aside class="aside"><section class="biz" id="biz-d"></section></aside>';
  }

  function render() {
    var U = u();
    doc.documentElement.lang = lang;
    doc.documentElement.dir = U.dir;
    app.setAttribute("dir", U.dir);
    app.innerHTML = shell();
    els.tabs = doc.getElementById("tabs");
    els.bar = doc.getElementById("bar");
    els.nav = doc.getElementById("side-nav");
    els.list = doc.getElementById("list");
    els.q = doc.getElementById("q");
    els.clear = app.querySelector(".clear");
    els.q.value = state.q;
    els.clear.hidden = !state.q;
    renderNav();
    renderList();
    var biz = bizHtml();
    doc.getElementById("biz-m").innerHTML = biz;
    doc.getElementById("biz-d").innerHTML = biz;
    spy();
  }

  function renderNav() {
    els.tabs.innerHTML = cats.map(function (c) {
      return '<a class="tab" href="#cat-' + c.id + '" data-cat="' + c.id + '">' + esc(t(c.name)) + "</a>";
    }).join("");
    els.nav.innerHTML = cats.map(function (c) {
      return '<li><a href="#cat-' + c.id + '" data-cat="' + c.id + '"><span>' + esc(t(c.name)) + '</span><span class="count">' + c.items.length + "</span></a></li>";
    }).join("");
    markActive(state.active, false);
  }
  function markActive(id, scrollTab) {
    state.active = id;
    var on = !state.q;
    [els.tabs, els.nav].forEach(function (box) {
      box.querySelectorAll("[data-cat]").forEach(function (a) {
        var cur = on && a.getAttribute("data-cat") === id;
        if (cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    });
    // Keep the active tab fully in view: centre it inside the bar without moving the page.
    var tab = els.tabs.querySelector('[data-cat="' + id + '"]');
    if (tab && els.tabs.offsetParent) {
      var box = els.tabs, r = tab.getBoundingClientRect(), b = box.getBoundingClientRect();
      box.scrollBy({ left: (r.left + r.width / 2) - (b.left + b.width / 2), behavior: scrollTab && motionOk() ? "smooth" : "auto" });
    }
    tabHints();
  }
  // Show a fade and a small arrow only on the side that has more tabs to swipe to.
  function tabHints() {
    if (!els.tabs || !els.bar) return;
    var b = els.tabs.getBoundingClientRect(), all = els.tabs.children, first = all[0], last = all[all.length - 1];
    if (!first) return;
    var xs = [first.getBoundingClientRect(), last.getBoundingClientRect()];
    var minL = Math.min(xs[0].left, xs[1].left), maxR = Math.max(xs[0].right, xs[1].right);
    els.bar.classList.toggle("more-l", minL < b.left - 2);
    els.bar.classList.toggle("more-r", maxR > b.right + 2);
  }
  function motionOk() { return !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }

  // ---------- Cards ----------
  // With a photo: a card in the grid. Without: a compact row in the category's list.
  function photoCard(it) {
    var b = badgeOf(it), tags = plainTags(it), more = hasMore(it);
    return '<article class="pcard' + (it.soldOut ? " sold" : "") + (more ? " tap" : "") + '"' + openAttrs(it) + ">" +
      '<div class="ph">' + photo(it, true) + (b ? '<span class="badge ' + b[0] + '">' + esc(b[1]) + "</span>" : "") + "</div>" +
      '<div class="pb">' +
        '<div class="line"><h3 class="name">' + esc(t(it.name)) + "</h3>" + priceHtml(it) + "</div>" +
        (t(it.desc) ? '<p class="desc clamp">' + esc(t(it.desc)) + "</p>" : "") +
        sizesHtml(it) +
        (tags.length ? '<p class="tags">' + esc(tags.join(" · ")) + "</p>" : "") +
      "</div></article>";
  }
  // A row can carry a small round photo (categories with layout "rows"); the big photo opens in the sheet.
  // Rows in a "rows" category (the drinks) put the price on its own line under the description:
  // one bold price, or every size on the same line, e.g.  קטן ₪15 · גדול ₪18
  function priceLine(it) {
    var parts = it.sizes.length ? it.sizes.map(function (s) {
      var p = priceText(s.price);
      return "<span>" + esc(t(s.name)) + (p ? ' <b dir="ltr">' + esc(p) + "</b>" : "") + "</span>";
    }) : (priceText(it.price) ? ['<b dir="ltr">' + esc(priceText(it.price)) + "</b>"] : []);
    return parts.length ? '<p class="pline">' + parts.join('<span class="sep" aria-hidden="true">·</span>') + "</p>" : "";
  }
  function textRow(it, below) {
    var b = badgeOf(it), tags = plainTags(it), more = hasMore(it), th = !!it.image;
    return '<li class="row' + (th ? " has-thumb" : "") + (it.soldOut ? " sold" : "") + (more ? " tap" : "") + '"' + openAttrs(it) + ">" +
      (th ? '<img class="thumb" src="' + esc(it.image) + '" alt="" loading="lazy" decoding="async" width="72" height="72">' : "") +
      '<div class="rb">' +
        '<div class="line"><h3 class="name">' + esc(t(it.name)) +
          (b ? ' <span class="badge ' + b[0] + '">' + esc(b[1]) + "</span>" : "") + "</h3>" + (below ? "" : priceHtml(it)) + "</div>" +
        (t(it.desc) ? '<p class="desc' + (th ? " clamp" : "") + '">' + esc(t(it.desc)) + "</p>" : "") +
        (below ? priceLine(it) : sizesHtml(it)) +
        (tags.length ? '<p class="tags">' + esc(tags.join(" · ")) + "</p>" : "") +
      "</div>" +
      (more && !th ? icon("chev", "more flip") : "") +
      "</li>";
  }
  function photo(it, lazy) {
    return '<img src="' + esc(it.image) + '" alt="" ' + (lazy ? 'loading="lazy" decoding="async" ' : "") + 'width="800" height="600">';
  }
  function sectionHtml(c, items, head) {
    var asRows = c.layout === "rows",
        pics = asRows ? [] : items.filter(function (it) { return it.image; }),
        rows = asRows ? items : items.filter(function (it) { return !it.image; });
    return '<section class="section" id="cat-' + c.id + '" data-cat="' + c.id + '">' +
      '<div class="section-h"><h2>' + esc(head) + "</h2><span>" + esc(u().items(items.length)) + "</span></div>" +
      (pics.length ? '<div class="grid">' + pics.map(photoCard).join("") + "</div>" : "") +
      (rows.length ? '<ul class="rows">' + rows.map(function (it) { return textRow(it, asRows); }).join("") + "</ul>" : "") +
      "</section>";
  }

  function renderList() {
    var U = u(), q = norm(state.q), html;
    app.classList.toggle("searching", !!q);
    if (q) {
      var words = q.split(" "), n = 0;
      html = cats.map(function (c) {
        var hits = c.items.filter(function (it) { return words.every(function (w) { return it.hay.indexOf(w) >= 0; }); });
        n += hits.length;
        return hits.length ? sectionHtml(c, hits, t(c.name)) : "";
      }).join("");
      html = n
        ? '<p class="count-line">' + esc(U.results(n)) + "</p>" + html
        : '<div class="empty"><strong>' + esc(U.noRes) + "</strong>" + esc(U.noResSub) + '<br><button type="button" data-act="clear">' + esc(U.showAll) + "</button></div>";
    } else {
      html = cats.map(function (c) { return sectionHtml(c, c.items, t(c.name)); }).join("");
    }
    els.list.innerHTML = html;
    els.list.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () { // a broken photo: drop the photo, keep the text
        var card = img.closest(".pcard"); if (card) card.classList.add("nophoto"); img.remove();
      }, { once: true });
    });
  }

  function bizHtml() {
    var U = u(), h = hours(), addr = t(info.address).trim(), map = mapUrl(), dial = firstDial(info.phone), home = homeUrl();
    var out = '<div class="biz-h">' + logoHtml() + '<div class="biz-t"><strong>' + esc(t(brand.name)) + "</strong>" +
      (h.status ? '<span class="status ' + h.status + '">' + esc(h.status === "open" ? U.open : U.closed) + "</span>" : "") + "</div></div>";
    if (addr || map) {
      out += '<div class="place">' + icon("pin") + "<span>" + esc(addr || t(contact.place)) + "</span>" +
        (map ? '<a class="go" href="' + esc(map) + '" target="_blank" rel="noopener">' + esc(U.directions) + icon("chev", "flip") + "</a>" : "") + "</div>";
    }
    if (h.rows.length) {
      out += '<h3 class="biz-sub">' + icon("clock") + esc(U.hours) + '</h3><ul class="hours">' + h.rows.map(function (r) {
        return "<li" + (r.today ? ' class="today"' : "") + "><span>" + esc(r.days) + '</span><span dir="ltr">' + esc(r.time) + "</span></li>";
      }).join("") + "</ul>";
    }
    if (dial) out += '<a class="call" href="tel:' + esc(dial) + '">' + icon("phone") + "<span>" + esc(U.call) + '</span><span dir="ltr">' + esc(String(Array.isArray(info.phone) ? info.phone[0] : info.phone).split(/[,;|]/)[0].trim()) + "</span></a>";
    if (home) out += '<a class="home-btn" href="' + esc(home) + '">' + icon("back", "flip") + "<span>" + esc(U.mainPage) + "</span></a>";
    return out;
  }

  // ---------- Product details ----------
  var openSheet = null;
  function detailHtml(it) {
    var U = u(), ing = list(it.ingredients).map(t).filter(Boolean), tags = plainTags(it), tiles = [], pills = [], b = badgeOf(it);
    var one = !it.sizes.length && priceText(it.price);
    if (it.time != null) tiles.push([U.prep, U.about + it.time + " " + U.min]);
    if (it.calories != null) tiles.push([U.cal, U.about + Number(it.calories).toLocaleString("en") + " " + U.kcal]);
    if (b) pills.push('<span class="pill ' + (b[0] || "hot") + '">' + esc(b[1]) + "</span>");
    tags.forEach(function (g) { pills.push('<span class="pill">' + esc(g) + "</span>"); });
    // Layout: big rounded photo (shown whole) with the close button on its corner; name with the price
    // on the same line (two-size drinks: both labelled prices on the line under the name); pills;
    // description; info tiles; extras; ingredients as outlined pills. Each part only when there is data.
    return '<div class="sheet-top' + (it.image ? " over" : "") + '"><span class="grab" aria-hidden="true"></span>' +
        '<button type="button" class="x" data-act="close" aria-label="' + esc(U.close) + '">' + icon("x") + "</button></div>" +
      (it.image ? '<div class="ph" style="--ph-bg:url(&quot;' + esc(it.image) + '&quot;)">' + photo(it, false) + "</div>" : "") +
      '<div class="sheet-b">' +
        '<div class="title-row"><h2 id="sheet-title">' + esc(t(it.name)) + "</h2>" +
          (one ? '<b class="price-big" dir="ltr">' + esc(one) + "</b>" : "") + "</div>" +
        (one ? "" : priceLine(it)) +
        (pills.length ? '<div class="pills">' + pills.join("") + "</div>" : "") +
        (t(it.desc) ? '<p class="full">' + esc(t(it.desc)) + "</p>" : "") +
        (tiles.length ? '<div class="tiles">' + tiles.map(function (x) {
          return '<div class="tile"><span>' + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b></div>"; }).join("") +
          '</div><p class="note">' + esc(U.estimate) + "</p>" : "") +
        // Extras: one clear button ("Add extras · 2 options"); a tap opens the list with the prices.
        (it.extras.length ? '<button type="button" class="xtra" data-act="extras" aria-expanded="false" aria-controls="xtra-list">' +
          '<span class="xi">' + icon("plus") + '</span><span class="xt"><b>' + esc(U.addExtras) + "</b><small>" + esc(U.options(it.extras.length)) + "</small></span>" + icon("down", "xc") + "</button>" +
          '<ul class="opts" id="xtra-list" hidden>' + it.extras.map(function (s) {
          var n = num(s.price); return "<li><span>" + esc(t(s.name)) + '</span><b dir="ltr">' + (n != null ? "+" + esc(money(n)) : esc(t(s.price))) + "</b></li>"; }).join("") + "</ul>" : "") +
        (ing.length ? "<h3>" + esc(U.inside) + '</h3><ul class="chips">' + ing.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul>" : "") +
      "</div>" +
      '<div class="sheet-more" aria-hidden="true"><span>' + icon("chev") + "</span></div>";
  }
  function openDetail(key, fromPop) {
    var it = byKey[key]; if (!it || !hasMore(it)) return;
    closeDetail(true);
    // Opened while a category tap is still gliding: remember where the page was heading, not a point
    // halfway there, so closing lands on the finished spot with no jump.
    var heading = jumpTo && Date.now() < jumpTo.until ? jumpTo.y : null;
    jumpTo = null;
    var back = doc.activeElement;
    if (!back || back === doc.body || !app.contains(back)) back = els.list.querySelector('[data-key="' + key + '"]');
    var scrim = doc.createElement("div");
    scrim.className = "scrim";
    scrim.innerHTML = '<div class="sheet" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="sheet-title" dir="' + u().dir + '">' + detailHtml(it) + "</div>";
    doc.body.appendChild(scrim);
    doc.body.style.overflow = "hidden";
    var src = !fromPop && back && back.querySelector ? back.querySelector(".thumb, .ph img") : null;
    flyPhoto(src, scrim.querySelector(".sheet .ph img"));
    requestAnimationFrame(function () { scrim.classList.add("in"); });
    scrim.addEventListener("click", function (e) {
      if (e.target === scrim || e.target.closest("[data-act=close]")) { closeDetail(); return; }
      var xb = e.target.closest("[data-act=extras]");
      if (xb) {
        var open = xb.getAttribute("aria-expanded") !== "true", list = xb.nextElementSibling;
        xb.setAttribute("aria-expanded", open ? "true" : "false");
        list.hidden = !open;
        var sh = scrim.querySelector(".sheet");
        if (open) {
          // make sure the opened list can be seen: grow the sheet if there is room, else scroll to it
          sh.style.maxHeight = "";
          var lr = list.getBoundingClientRect(), sr = sh.getBoundingClientRect();
          if (lr.bottom > sr.bottom - 12) sh.scrollBy({ top: lr.bottom - sr.bottom + 24, behavior: motionOk() ? "smooth" : "auto" });
        }
        sh.dispatchEvent(new Event("scroll"));
      }
    });
    openSheet = { el: scrim, back: back, key: key, y: heading != null ? heading : scrollY, active: state.active };
    var sheet = scrim.querySelector(".sheet");
    // Fits its content up to about 80% of the screen and always opens at the top. When the details
    // need more room it scrolls inside, with a fade and an arrow at the bottom edge until the end is reached.
    sheet.scrollTop = 0;
    var ph = sheet.querySelector(".ph");
    var moreHint = function () {
      sheet.classList.toggle("has-more", sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop > 8);
      sheet.classList.toggle("scrolled", sheet.scrollTop > 4);
    };
    // Opening height. Default (cfg.detailHeight, a share of the screen, 0.6 if not set): on phones every
    // item opens at most about 60% high; the photo frame gets shorter (the whole photo still shows) so the
    // essentials (photo, name, price, description, X) fit, and extras and ingredients sit below, with the
    // scroll cue. detailHeight: "full" instead lets the sheet grow to almost the whole screen so that
    // everything fits without scrolling (the earlier behaviour).
    var share = cfg.detailHeight === "full" ? 0 : (+cfg.detailHeight > 0.3 && +cfg.detailHeight <= 1 ? +cfg.detailHeight : 0.6);
    var fit = function () {
      if (!sheet.isConnected) return;
      if (ph) ph.style.height = "";
      sheet.style.maxHeight = "";
      if (share && innerWidth < 600) {
        var r = sheet.getBoundingClientRect(), b = sheet.querySelector(".sheet-b");
        var ess = b ? [].slice.call(b.children).filter(function (e) { return /title-row|pline|pills|full|xtra/.test(e.className); }) : [];
        var last = ess.length ? ess[ess.length - 1] : null;
        var need = function () { return last ? last.getBoundingClientRect().bottom - r.top + sheet.scrollTop + 60 : 0; }; // 60: room for the "more" fade and arrow below the description
        var cap = Math.round((window.visualViewport ? visualViewport.height : innerHeight) * share);
        var over = need() - cap;
        if (over > 0 && ph) { ph.style.height = Math.max(130, ph.offsetHeight - over) + "px"; }
        sheet.style.maxHeight = Math.min(innerHeight - 40, Math.max(cap, Math.ceil(need()))) + "px"; // never hide the essentials
      } else if (ph) {
        var over2 = sheet.scrollHeight - sheet.clientHeight;
        if (over2 > 0) ph.style.height = Math.max(130, ph.offsetHeight - over2 - 1) + "px";
      }
      moreHint();
    };
    fit();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fit);
    sheet.addEventListener("scroll", moreHint, { passive: true });
    var pic = sheet.querySelector(".ph img"); if (pic && !pic.complete) pic.addEventListener("load", fit, { once: true });
    sheet.focus({ preventScroll: true });
    // The browser must not put back its own saved scroll spot when the sheet closes (it is stale if the
    // page was still gliding); closeDetail restores the exact spot itself. Set on the menu's entry before
    // the sheet's entry is added; switched back to "auto" once the sheet is closed.
    if (!fromPop) { try { history.scrollRestoration = "manual"; history.pushState({ item: key }, "", "#" + encodeURIComponent(key)); } catch (e) {} }
  }
  // The one authored moment: the photo the guest tapped travels into the sheet's photo frame.
  // A copy flies above everything (so nothing clips it) from the tapped photo's spot and crop to the
  // full photo; the real photo shows again when it lands. Skipped for reduced motion.
  var flyDone = null;
  function flyPhoto(from, to) {
    // Phones: the sheet itself slides up from the bottom, so no photo flight competes with it.
    if (!from || !to || !motionOk() || !to.animate || !from.complete || innerWidth < 600) return;
    var a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (!a.width || !b.width || a.bottom < 0 || a.top > innerHeight) return;
    var shift = 32; // the sheet starts 32px low and rises; land where the photo will end up
    var s = Math.max(a.width / b.width, a.height / b.height);
    var ix = Math.max(0, (b.width - a.width / s) / 2), iy = Math.max(0, (b.height - a.height / s) / 2);
    var r0 = parseFloat(getComputedStyle(from).borderRadius) || 12;
    var fly = doc.createElement("img");
    fly.className = "fly"; fly.src = to.currentSrc || to.src; fly.alt = "";
    fly.style.cssText = "left:" + b.left + "px;top:" + (b.top - shift) + "px;width:" + b.width + "px;height:" + b.height + "px;border-radius:16px";
    doc.body.appendChild(fly);
    to.parentNode.classList.add("landing");
    from.classList.add("flying-from"); // the photo moves, it is not copied
    var dx = (a.left + a.width / 2) - (b.left + b.width / 2), dy = (a.top + a.height / 2) - (b.top - shift + b.height / 2);
    var anim = fly.animate([
      { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")", clipPath: "inset(" + iy + "px " + ix + "px round " + (r0 / s) + "px)" },
      { transform: "none", clipPath: "inset(0px 0px round 16px)" }
    ], { duration: 420, easing: "cubic-bezier(.16, 1, .3, 1)" });
    var done = flyDone = function () { to.parentNode.classList.remove("landing"); from.classList.remove("flying-from"); fly.remove(); flyDone = null; };
    anim.onfinish = done; anim.oncancel = done;
    setTimeout(done, 1500); // safety net: never leave a photo hidden
  }
  function closeDetail(quiet, popped) {
    if (!openSheet) return;
    var s = openSheet; openSheet = null;
    s.el.classList.remove("in"); s.el.classList.add("out");
    if (flyDone) flyDone(); // closed mid-flight: put both photos back at once
    var gone = false, drop = function () { if (!gone) { gone = true; s.el.remove(); } };
    s.el.addEventListener("transitionend", function (e) { if (e.target === s.el && e.propertyName === "background-color") drop(); });
    setTimeout(drop, motionOk() ? 1500 : 400); // safety net if no transition runs
    doc.body.style.overflow = "";
    // Put the guest back exactly where they were: same scroll spot, same category, focus on the item they opened.
    holdSpy = Date.now() + 400;
    if (Math.abs(scrollY - s.y) > 1) scrollTo(0, s.y);
    if (s.active && s.active !== state.active) markActive(s.active, false);
    var back = s.back && doc.contains(s.back) ? s.back : els.list.querySelector('[data-key="' + s.key + '"]');
    if (back && back.focus) back.focus({ preventScroll: true });
    if (Math.abs(scrollY - s.y) > 1) scrollTo(0, s.y);
    if (!quiet && !popped) {
      try { if (history.state && history.state.item) history.back(); else history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    }
  }

  // ---------- Categories follow the scroll ----------
  var observer = null, holdSpy = 0, jumpTo = null; // jumpTo: where a category tap is still gliding to
  function barH() { return els.bar && getComputedStyle(els.bar).position === "sticky" ? els.bar.offsetHeight : 0; }
  function spy() {
    if (observer) observer.disconnect();
    if (!("IntersectionObserver" in window)) return;
    var top = barH() + 12;
    observer = new IntersectionObserver(function () {
      if (state.q || Date.now() < holdSpy) return;
      // the last section whose top has passed the bar is the current one
      var cur = cats[0].id;
      els.list.querySelectorAll(".section").forEach(function (s) { if (s.getBoundingClientRect().top - top <= 1) cur = s.getAttribute("data-cat"); });
      if (innerHeight + scrollY >= doc.documentElement.scrollHeight - 2) { var all = els.list.querySelectorAll(".section"); if (all.length) cur = all[all.length - 1].getAttribute("data-cat"); }
      if (cur !== state.active) markActive(cur, true);
    }, { rootMargin: "-" + top + "px 0px -55% 0px", threshold: [0, 1] });
    els.list.querySelectorAll(".section").forEach(function (s) { observer.observe(s); });
  }
  function goTo(id) {
    if (state.q) { state.q = ""; els.q.value = ""; els.clear.hidden = true; renderList(); spy(); }
    var sec = doc.getElementById("cat-" + id); if (!sec) return;
    holdSpy = Date.now() + 700;
    markActive(id, true);
    var y = sec.getBoundingClientRect().top + scrollY - barH() - 8;
    jumpTo = { y: Math.max(0, Math.min(y, doc.documentElement.scrollHeight - innerHeight)), until: Date.now() + 900 };
    scrollTo({ top: y, behavior: motionOk() ? "smooth" : "auto" });
  }

  // Fetch the main page quietly once the menu has settled, so "back to the main page" opens at once.
  function prefetchHome() {
    var home = homeUrl();
    if (!home || /^https?:/i.test(home)) return; // only our own pages
    var go = function () { var l = doc.createElement("link"); l.rel = "prefetch"; l.href = home; doc.head.appendChild(l); };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200);
  }

  // ---------- Events ----------
  function bind() {
    doc.addEventListener("touchstart", function () {}, { passive: true }); // lets iPhone Safari show pressed (:active) states
    app.addEventListener("click", function (e) {
      var el = e.target.closest("[data-act],[data-cat],[data-key],a");
      if (!el) return;
      if (el.hasAttribute("data-cat") && el.tagName === "A") { e.preventDefault(); goTo(el.getAttribute("data-cat")); return; }
      if (el.tagName === "A") {
        // back to the main page: tell it to skip its opening animation, so it is simply there
        if (el.matches(".back, .foot-link, .home-btn")) { try { sessionStorage.setItem("from-menu", "1"); } catch (x) {} }
        return;
      }
      var act = el.getAttribute("data-act");
      if (act === "lang") {
        lang = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
        try { localStorage.setItem("menu-lang", lang); } catch (x) {}
        var y = scrollY;
        render();
        scrollTo(0, y);
        var again = app.querySelector(".top .lang");
        if (again) again.focus({ preventScroll: true });
        return;
      }
      if (act === "tabs-l" || act === "tabs-r") { els.tabs.scrollBy({ left: (act === "tabs-l" ? -1 : 1) * els.tabs.clientWidth * 0.6, behavior: motionOk() ? "smooth" : "auto" }); return; }
      if (act === "clear") { state.q = ""; els.q.value = ""; els.clear.hidden = true; renderList(); markActive(state.active, false); spy(); els.q.focus(); return; }
      if (el.hasAttribute("data-key")) openDetail(el.getAttribute("data-key"));
    });
    app.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.hasAttribute && e.target.hasAttribute("data-key")) { e.preventDefault(); openDetail(e.target.getAttribute("data-key")); }
    });
    app.addEventListener("input", function (e) {
      if (e.target.id !== "q") return;
      state.q = e.target.value;
      els.clear.hidden = !state.q;
      renderList(); markActive(state.active, false);
      if (motionOk()) { els.list.classList.remove("swap"); void els.list.offsetWidth; els.list.classList.add("swap"); }
      if (!state.q) spy();
    });
    doc.addEventListener("keydown", function (e) {
      if (!openSheet) return;
      if (e.key === "Escape") { closeDetail(); return; }
      if (e.key === "Tab") { // keep focus inside the open product
        var f = openSheet.el.querySelectorAll("button, a[href]"), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    addEventListener("popstate", function (e) {
      var key = e.state && e.state.item;
      if (key && byKey[key]) openDetail(key, true); else closeDetail(false, true);
      if (!key) setTimeout(function () { try { history.scrollRestoration = "auto"; } catch (x) {} }, 300);
    });
    var stuck = false;
    addEventListener("scroll", function () {
      if (!els.bar) return;
      var on = els.bar.getBoundingClientRect().top <= 0.5;
      if (on !== stuck) { stuck = on; els.bar.classList.toggle("stuck", on); }
    }, { passive: true });
    var hintRaf = 0;
    app.addEventListener("scroll", function (e) {
      if (e.target !== els.tabs || hintRaf) return;
      hintRaf = requestAnimationFrame(function () { hintRaf = 0; tabHints(); });
    }, { passive: true, capture: true });
    addEventListener("resize", tabHints);
    var w = innerWidth;
    addEventListener("resize", function () { if (Math.abs(innerWidth - w) > 40) { w = innerWidth; spy(); } });
  }

  // ---------- Start ----------
  // Some hosts load this script before <body> exists: wait for it instead of failing.
  if (doc.body) start(); else doc.addEventListener("DOMContentLoaded", start);
  function start() {
  try {
    applyTheme();
    app = doc.createElement("div");
    app.className = "app";
    doc.body.appendChild(app);
    render();
    bind();
    prefetchHome();
    // A shared link to one product (menu.html#coffee/c02) opens it.
    var h = decodeURIComponent(location.hash.slice(1));
    if (h && byKey[h]) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} openDetail(h); }
  } catch (e) { fatal(e); }
  }
})();
