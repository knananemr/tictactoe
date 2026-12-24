/*
 * A QR code, drawn on the phone itself: nothing is sent anywhere to make it.
 * MENU_QR(text) gives { size, path }: how many squares wide, and an SVG path of the dark ones. null when the text is too long (over 213 letters).
 * Follows ISO/IEC 18004: byte mode, versions 1 to 10, error correction level M.
 */
(function () {
  "use strict";

  /* per version: all codewords, correction codewords per block, blocks */
  var SIZES = [[26, 10, 1], [44, 16, 1], [70, 26, 1], [100, 18, 2], [134, 24, 2], [172, 16, 4], [196, 18, 4], [242, 22, 4], [292, 22, 5], [346, 26, 5]];
  var MARKS = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];      // the centres of the small squares
  var MASKS = [
    function (x, y) { return (x + y) % 2; }, function (x, y) { return y % 2; }, function (x) { return x % 3; }, function (x, y) { return (x + y) % 3; },
    function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2; }, function (x, y) { return x * y % 2 + x * y % 3; },
    function (x, y) { return (x * y % 2 + x * y % 3) % 2; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2; }
  ];

  /* Error correction: arithmetic on bytes in the field the standard uses */
  function times(a, b) { var r = 0; for (var i = 7; i >= 0; i--) { r = r << 1 ^ (r >> 7) * 0x11D; if (b >> i & 1) r ^= a; } return r; }
  function divisor(n) {
    var d = [], root = 1, i, j; for (i = 0; i < n; i++) d.push(i === n - 1 ? 1 : 0);
    for (i = 0; i < n; i++) { for (j = 0; j < n; j++) { d[j] = times(d[j], root); if (j + 1 < n) d[j] ^= d[j + 1]; } root = times(root, 2); }
    return d;
  }
  function correction(data, d) {
    var r = d.map(function () { return 0; });
    data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); d.forEach(function (c, i) { r[i] ^= times(c, f); }); });
    return r;
  }

  function bytes(text) { return unescape(encodeURIComponent(text)).split("").map(function (c) { return c.charCodeAt(0); }); }

  /* The text as codewords, with the correction codewords, in the order they are drawn */
  function codewords(data, v) {
    var s = SIZES[v - 1], room = s[0] - s[1] * s[2], bits = [], out = [], i;
    function put(value, n) { for (var k = n - 1; k >= 0; k--) bits.push(value >> k & 1); }
    put(4, 4); put(data.length, v < 10 ? 8 : 16); data.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, room * 8 - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (i = 0; bits.length < room * 8; i++) put(i % 2 ? 0x11 : 0xEC, 8);
    for (i = 0; i < bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    var short = Math.floor(room / s[2]), long = room % s[2], d = divisor(s[1]), blocks = [], checks = [], at = 0, all = [];
    for (i = 0; i < s[2]; i++) { var n = short + (i >= s[2] - long ? 1 : 0), part = out.slice(at, at + n); at += n; blocks.push(part); checks.push(correction(part, d)); }
    for (i = 0; i <= short; i++) blocks.forEach(function (b) { if (i < b.length) all.push(b[i]); });
    for (i = 0; i < s[1]; i++) checks.forEach(function (b) { all.push(b[i]); });
    return all;
  }

  function draw(data, v) {
    var n = 17 + v * 4, dark = [], fixed = [], x, y, i, marks = MARKS[v - 1];
    for (y = 0; y < n; y++) { dark.push([]); fixed.push([]); for (x = 0; x < n; x++) { dark[y].push(0); fixed[y].push(0); } }
    function set(x, y, on) { if (x < 0 || y < 0 || x >= n || y >= n) return; dark[y][x] = on ? 1 : 0; fixed[y][x] = 1; }
    function finder(cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var far = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, far !== 2 && far !== 4); } }
    for (i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
    marks.forEach(function (a, p) { marks.forEach(function (b, q) {
      if (!p && !q || !p && q === marks.length - 1 || p === marks.length - 1 && !q) return;      // the corners have their own large squares
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }); });
    function format(mask) {
      var r = mask, k; for (k = 0; k < 10; k++) r = r << 1 ^ (r >> 9) * 0x537;      // level M is 00
      var f = (mask << 10 | r) ^ 0x5412, bit = function (k) { return f >> k & 1; };
      for (k = 0; k <= 5; k++) set(8, k, bit(k));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (k = 9; k < 15; k++) set(14 - k, 8, bit(k));
      for (k = 0; k < 8; k++) set(n - 1 - k, 8, bit(k));
      for (k = 8; k < 15; k++) set(8, n - 15 + k, bit(k));
      set(8, n - 8, 1);
    }
    format(0);
    if (v > 6) { var r = v; for (i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1F25; var f = v << 12 | r; for (i = 0; i < 18; i++) { set(n - 11 + i % 3, Math.floor(i / 3), f >> i & 1); set(Math.floor(i / 3), n - 11 + i % 3, f >> i & 1); } }
    /* The data goes up and down in columns two squares wide, from the right */
    var words = codewords(data, v), at = 0;
    for (var right = n - 1; right > 0; right -= 2) {
      if (right === 6) right = 5;
      for (i = 0; i < n; i++) for (var j = 0; j < 2; j++) {
        x = right - j; y = (right + 1 & 2) === 0 ? n - 1 - i : i;
        if (!fixed[y][x] && at < words.length * 8) { dark[y][x] = words[at >> 3] >> 7 - (at & 7) & 1; at++; }
      }
    }
    function flip(mask) { for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (!fixed[y][x] && !MASKS[mask](x, y)) dark[y][x] ^= 1; }
    /* How hard a pattern is to read: long stripes, blocks, shapes that look like a corner, too much of one colour */
    function trouble() {
      var sum = 0, on = 0, x, y;
      for (var turn = 0; turn < 2; turn++) for (y = 0; y < n; y++) {
        var run = 0, last = -1, line = "";
        for (x = 0; x < n; x++) { var c = turn ? dark[x][y] : dark[y][x]; line += c; if (c === last) { run++; if (run === 5) sum += 3; else if (run > 5) sum++; } else { last = c; run = 1; } }
        for (x = 0; x + 11 <= n; x++) { var cut = line.substr(x, 11); if (cut === "10111010000" || cut === "00001011101") sum += 40; }
      }
      for (y = 0; y < n; y++) for (x = 0; x < n; x++) { on += dark[y][x]; if (x && y && dark[y][x] === dark[y - 1][x] && dark[y][x] === dark[y][x - 1] && dark[y][x] === dark[y - 1][x - 1]) sum += 3; }
      return sum + Math.floor(Math.abs(on * 20 / (n * n) - 10)) * 10;
    }
    var best = 0, least = Infinity;
    for (i = 0; i < 8; i++) { format(i); flip(i); var t = trouble(); if (t < least) { least = t; best = i; } flip(i); }
    format(best); flip(best);
    return dark;
  }

  window.MENU_QR = function (text) {
    var data = bytes(text), v = 1;
    while (v <= 10 && (v < 10 ? 2 : 3) + data.length > SIZES[v - 1][0] - SIZES[v - 1][1] * SIZES[v - 1][2]) v++;
    if (v > 10) return null;
    var dark = draw(data, v), path = "";
    dark.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (row[x]) { var from = x; while (row[x + 1]) x++; path += "M" + from + " " + y + "h" + (x - from + 1) + "v1H" + from + "z"; } });
    return { size: dark.length, path: path };
  };
})();
