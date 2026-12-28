/* The hand-drawn things on the poster. All of them are plain SVG, drawn here. */
window.DOODLE = (function () {
  // A star with n points; `r` is how deep the cuts go, `j` how uneven the points are
  function star(n, r, j) {
    var p = "", k = 0;
    for (var i = 0; i < n * 2; i++) {
      var a = Math.PI * i / n - Math.PI / 2, w = i % 2 ? r : 1 - (j || 0) * ((k = (k * 7 + 3) % 11) / 11);
      p += (i ? "L" : "M") + (50 + 50 * w * Math.cos(a)).toFixed(1) + " " + (50 + 50 * w * Math.sin(a)).toFixed(1);
    }
    return p + "Z";
  }
  // A checkered cloth that waves
  function cloth(cols, rows, c) {
    var p = "";
    function at(x, y) { return (x * c + Math.sin(y * .75 + 1) * 7).toFixed(1) + " " + (y * c + Math.sin(x * .62) * 10 + 12).toFixed(1); }
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) if ((x + y) % 2 === 0)
      p += "M" + at(x, y) + "L" + at(x + .5, y) + "L" + at(x + 1, y) + "L" + at(x + 1, y + 1) + "L" + at(x + .5, y + 1) + "L" + at(x, y + 1) + "Z";
    return p;
  }
  function svg(box, inner, cls) { return '<svg class="dd ' + (cls || "") + '" viewBox="' + box + '" aria-hidden="true">' + inner + "</svg>"; }
  var line = 'fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
  var rays = "", i;
  for (i = 0; i < 16; i++) { var a = i * Math.PI / 8, b = a + Math.PI / 16; rays += "M100 100L" + [100 + 150 * Math.cos(a), 100 + 150 * Math.sin(a)].map(Math.round).join(" ") + "L" + [100 + 150 * Math.cos(b), 100 + 150 * Math.sin(b)].map(Math.round).join(" ") + "Z"; }
  return {
    aster: function (c) { return svg("0 0 100 100", '<path fill="currentColor" d="' + star(8, .36, .22) + '"/>', c); },
    burst: function (c) { return svg("0 0 100 100", '<path fill="currentColor" d="' + star(15, .74, .16) + '"/>', c); },
    price: function (c) { return svg("0 0 100 100", '<path fill="currentColor" d="' + star(14, .84, 0) + '"/>', c); },
    splash: function (c) { return svg("0 0 100 100", '<path fill="currentColor" d="' + star(11, .6, .3) + '"/>', c); },
    cloth: function (c) { return svg("0 0 400 300", '<path fill="currentColor" d="' + cloth(11, 8, 36) + '"/>', c); },
    rays: function (c) { return svg("0 0 200 200", '<path fill="currentColor" d="' + rays + '"/>', c); },
    arrow: function (c) { return svg("0 0 80 80", '<path ' + line + ' d="M12 10C6 42 24 62 62 60M46 45L64 60L48 74"/>', c); },
    zig: function (c) { return svg("0 0 90 60", '<path ' + line + ' d="M6 44L20 10L34 42L50 8L60 44L82 16"/>', c); },
    squig: function (c) { return svg("0 0 160 50", '<path fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" d="M10 30C24 6 40 6 50 25S76 44 90 25S118 6 128 25S146 40 152 32"/>', c); },
    dashes: function (c) { return svg("0 0 70 70", '<path fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" d="M12 34L22 58M34 12L38 50M60 14L54 46"/>', c); },
    spark: function (c) { return svg("0 0 60 80", '<path ' + line + ' d="M30 6C32 30 38 36 54 40C38 44 32 50 30 74C28 50 22 44 6 40C22 36 28 30 30 6Z"/>', c); },
    under: function (c) { return svg("0 0 160 20", '<path fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" d="M8 13C50 5 110 5 152 9"/>', c); },
    strike: function (c) { return svg("0 0 160 30", '<path fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" d="M6 18C40 8 70 24 100 13S140 12 154 16" pathLength="1"/>', c); },
    eyes: function (c) { return svg("0 0 120 90", '<g fill="#FFF9EC" stroke="#1D1A14" stroke-width="5"><ellipse cx="34" cy="46" rx="25" ry="35" transform="rotate(8 34 46)"/><ellipse cx="85" cy="46" rx="25" ry="35" transform="rotate(8 85 46)"/></g><g class="pupils" fill="#1D1A14"><ellipse cx="34" cy="50" rx="12" ry="17"/><ellipse cx="85" cy="50" rx="12" ry="17"/></g>', c); },
    flame: function (c) { return svg("0 0 40 50", '<path fill="currentColor" d="M21 2C25 13 36 18 36 32C36 42 29 48 20 48S4 42 4 32C4 25 8 21 11 15C13 20 15 21 17 21C15 13 17 7 21 2Z"/><path fill="#FFF9EC" d="M21 26C22 31 27 33 27 39C27 43 24 45 20 45S13 43 13 38C13 34 17 32 21 26Z"/>', c); },
    leaf: function (c) { return svg("0 0 50 50", '<path fill="currentColor" d="M46 4C20 4 6 16 8 40L4 46L8 48L13 42C36 44 47 28 46 4Z"/><path fill="none" stroke="#FFF9EC" stroke-width="3" stroke-linecap="round" d="M12 40L34 17"/>', c); },
    tray: function (c) { return svg("0 0 60 40", '<path ' + line + ' d="M6 18H54L48 32H12ZM22 17C22 4 38 4 38 17"/>', c); },
    dots: function (c) { return svg("0 0 60 60", '<path ' + line.replace('"5"', '"6"') + ' d="M10 18H50M10 30H38M10 42H46"/>', c); },
    x: function (c) { return svg("0 0 60 60", '<path ' + line.replace('"5"', '"8"') + ' d="M14 14L46 46M46 14L14 46"/>', c); }
  };
})();
