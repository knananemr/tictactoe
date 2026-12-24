/*
 * Keeps the menu working when the café's internet doesn't.
 * The page and the café's settings come from the internet first, so a new price shows at once.
 * Photos and letters come from the phone first, so the menu opens fast, and are refreshed behind the scenes.
 *
 * To switch it off for good, replace this whole file with one line:
 * self.addEventListener("activate", function () { self.registration.unregister(); }); self.addEventListener("install", function () { self.skipWaiting(); });
 */
"use strict";

var HOME = self.registration.scope, NAME = "menu:" + HOME;
var SHELL = ["./", "menu.css", "config.js", "words.js", "icons.js", "round.js", "steam.js", "menu.js", "icon.png",
  "fonts/rubik-latin.woff2", "fonts/rubik-hebrew.woff2", "fonts/rubik-arabic.woff2", "fonts/rubik-cyrillic.woff2"];
var FRONT = ["menu.html", "home.css", "home.js", "qr.js"];      // the menu's own address and the main page. The menu also works without them
var PHOTO = /\.(webp|png|jpe?g|avif)$/i, STEADY = /\.(webp|png|jpe?g|avif|svg|woff2)$/i;
var PATIENCE = 3000;      // on very slow internet, show the copy on the phone after 3 seconds

self.addEventListener("install", function (e) {
  var fresh = function (u) { return new Request(u, { cache: "reload" }); };
  e.waitUntil(caches.open(NAME).then(function (c) {
    return c.addAll(SHELL.map(fresh)).then(function () { return Promise.all(FRONT.map(function (u) { return c.add(fresh(u)).catch(function () { /* this café does without it */ }); })); });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.href.indexOf(HOME) !== 0) return;
  e.respondWith(caches.open(NAME).then(function (c) { return STEADY.test(u.pathname) ? phoneFirst(e, c) : internetFirst(e, c); }));
});

function fetchAndKeep(e, c, key) {
  return fetch(e.request).then(function (res) {
    if (res.ok) e.waitUntil(c.put(key, res.clone()).catch(function () { /* the phone is full */ }));
    return res;
  });
}
function phoneFirst(e, c) {
  return c.match(e.request).then(function (had) {
    var fresh = fetchAndKeep(e, c, e.request);
    if (!had) return fresh;
    e.waitUntil(fresh.catch(function () { /* no internet */ }));
    return had;
  });
}
function internetFirst(e, c) {
  var u = new URL(e.request.url), key = u.origin + u.pathname.replace(/index\.html$/, "");      // one copy, whatever comes after the "?": the table's number, or the number of a new version
  return c.match(key).then(function (had) {
    var fresh = fetchAndKeep(e, c, key);
    if (!had) return fresh;
    var late = new Promise(function (ok) { setTimeout(function () { ok(had); }, PATIENCE); });
    return Promise.race([fresh, late]).catch(function () { return had; });
  });
}

/* The page says which photos the menu uses: keep those on the phone and drop the ones that are no longer in it */
self.addEventListener("message", function (e) {
  var m = e.data; if (!m || !m.photos) return;
  e.waitUntil(caches.open(NAME).then(function (c) {
    return c.keys().then(function (keys) {
      var have = keys.map(function (k) { return k.url; });
      var old = have.filter(function (u) { return PHOTO.test(u) && u !== HOME + "icon.png" && m.photos.concat(m.big).indexOf(u) < 0; });
      var missing = m.photos.filter(function (u) { return have.indexOf(u) < 0; });
      return Promise.all(old.map(function (u) { return c.delete(u); }).concat(missing.map(function (u) { return c.add(u).catch(function () { /* next time */ }); })));
    });
  }));
});
