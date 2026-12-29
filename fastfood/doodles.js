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
  function svg(box, inner, cls) { return '<svg class="dd ' + (cls || "") + '" viewBox="' + box + '"' + (cls === "under" ? ' preserveAspectRatio="none"' : "") + ' aria-hidden="true">' + inner + "</svg>"; }
  var line = 'fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
  var rays = "", i;
  for (i = 0; i < 16; i++) { var a = i * Math.PI / 8, b = a + Math.PI / 16; rays += "M100 100L" + [100 + 150 * Math.cos(a), 100 + 150 * Math.sin(a)].map(Math.round).join(" ") + "L" + [100 + 150 * Math.cos(b), 100 + 150 * Math.sin(b)].map(Math.round).join(" ") + "Z"; }
  return {
    aster: function (c) { return svg("0 0 100 100", '<path fill="currentColor" d="' + star(8, .36, .22) + '"/>', c); },
    burst: function (c) { return svg("1.7 2.2 95.2 93.9", '<path fill="currentColor" d="' + star(15, .74, .16) + '"/>', c); },
    price: function (c) { return svg("0 0 100 100", '<path fill="currentColor" d="' + star(14, .84, 0) + '"/>', c); },
    splash: function (c) { return svg("4.5 4.1 93.6 84.7", '<path fill="currentColor" d="' + star(11, .6, .3) + '"/>', c); },
    cloth: function (c) { return svg("0 0 400 300", '<path fill="currentColor" d="' + cloth(11, 8, 36) + '"/>', c); },
    rays: function (c) { return svg("0 0 200 200", '<path fill="currentColor" d="' + rays + '"/>', c); },
    arrow: function (c) { return svg("0 0 80 80", '<path ' + line + ' d="M12 10C6 42 24 62 62 60M46 45L64 60L48 74"/>', c); },
    spark: function (c) { return svg("0 0 60 80", '<path ' + line + ' d="M30 6C32 30 38 36 54 40C38 44 32 50 30 74C28 50 22 44 6 40C22 36 28 30 30 6Z"/>', c); },
    under: function (c) { return svg("0 0 160 20", '<path fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" d="M8 13C50 5 110 5 152 9"/>', c); },
    strike: function (c) { return svg("0 0 160 30", '<path fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" d="M6 18C40 8 70 24 100 13S140 12 154 16" pathLength="1"/>', c); },
    eyes: function (c) { return svg("0 0 120 90", '<g fill="#FFF9EC" stroke="#1D1A14" stroke-width="5"><ellipse cx="34" cy="46" rx="25" ry="35" transform="rotate(8 34 46)"/><ellipse cx="85" cy="46" rx="25" ry="35" transform="rotate(8 85 46)"/></g><g class="pupils" fill="#1D1A14"><ellipse cx="34" cy="50" rx="12" ry="17"/><ellipse cx="85" cy="50" rx="12" ry="17"/></g>', c); },
    flame: function (c) { return svg("0 0 40 50", '<path fill="currentColor" d="M21 2C25 13 36 18 36 32C36 42 29 48 20 48S4 42 4 32C4 25 8 21 11 15C13 20 15 21 17 21C15 13 17 7 21 2Z"/><path fill="#FFF9EC" d="M21 26C22 31 27 33 27 39C27 43 24 45 20 45S13 43 13 38C13 34 17 32 21 26Z"/>', c); },
    leaf: function (c) { return svg("0 0 50 50", '<path fill="currentColor" d="M46 4C20 4 6 16 8 40L4 46L8 48L13 42C36 44 47 28 46 4Z"/><path fill="none" stroke="#FFF9EC" stroke-width="3" stroke-linecap="round" d="M12 40L34 17"/>', c); },
    dots: function (c) { return svg("0 0 60 60", '<path ' + line.replace('"5"', '"6"') + ' d="M10 18H50M10 30H38M10 42H46"/>', c); },
    wifi: function (c) { return svg("0 0 60 60", '<path ' + line.replace('"5"', '"7"') + ' d="M7 25C20 12 40 12 53 25M17 36C25 29 35 29 43 36"/><circle cx="30" cy="47" r="5" fill="currentColor"/>', c); },
    globe: function (c) { return svg("0 0 60 60", '<path ' + line + ' d="M30 7A23 23 0 1 1 29.9 7M30 7C16 20 16 40 30 53C44 40 44 20 30 7M9 22H51M9 38H51"/>', c); },
    clock: function (c) { return svg("0 0 60 60", '<path ' + line + ' d="M30 7A23 23 0 1 1 29.9 7M30 17V31L40 37"/>', c); },
    pencil: function (c) { return svg("0 0 60 60", '<path ' + line + ' d="M10 50L14 36L39 11C42 8 46 9 49 12C52 15 52 18 49 21L24 46L10 50ZM34 17L43 27"/>', c); },
    house: function (c) { return svg("0 0 60 60", '<path ' + line + ' d="M7 29L30 9L53 29M13 25V51H47V25M25 51V37H35V51"/>', c); },
    // A burger with its lid up
    peek: function (c) { return svg("0 0 80 66", '<path ' + line.replace('"5"', '"6"') + ' d="M10 26C12 8 32 3 48 6C62 9 70 16 70 27ZM10 43C18 37 24 49 33 43S50 37 56 43S66 47 71 42M12 54H68C68 60 63 62 58 62H22C16 62 12 59 12 54Z"/>', c); },
    pin: function (c) { return svg("0 0 60 60", '<path ' + line + ' d="M30 54C18 40 12 32 12 24A18 18 0 0 1 48 24C48 32 42 40 30 54Z"/><circle cx="30" cy="24" r="6" fill="currentColor"/>', c); },
    meat: function (c) { return svg("0 0 60 60", '<path ' + line + ' d="M8 34C6 17 23 7 38 10C54 13 57 28 48 37C41 44 35 41 29 48C21 56 10 49 8 34Z"/><circle cx="37" cy="25" r="6.5" ' + line + '/><path ' + line + ' d="M18 34C19 27 22 23 26 21"/>', c); },
    milk: function (c) { return svg("0 0 60 60", '<path ' + line + ' d="M15 8H45L41 52H19ZM17 24C24 19 34 30 43 23"/>', c); },
    gluten: function (c) { return svg("0 0 60 60", '<path ' + line + ' d="M30 55V18M30 18C24 13 26 7 30 4C34 7 36 13 30 18M30 31C20 31 16 25 16 18C25 18 30 23 30 31C30 23 35 18 44 18C44 25 40 31 30 31M30 46C20 46 16 40 16 33C25 33 30 38 30 46C30 38 35 33 44 33C44 40 40 46 30 46"/>', c); },
    egg: function (c) { return svg("0 0 60 60", '<path ' + line + ' d="M30 6C41 6 49 24 49 35A19 19 0 0 1 11 35C11 24 19 6 30 6Z"/><path ' + line + ' d="M21 36C21 41 25 45 30 45"/>', c); },
    sesame: function (c) { return svg("0 0 60 60", '<g fill="currentColor"><ellipse cx="18" cy="17" rx="6" ry="9" transform="rotate(-30 18 17)"/><ellipse cx="42" cy="15" rx="6" ry="9" transform="rotate(35 42 15)"/><ellipse cx="30" cy="33" rx="6" ry="9" transform="rotate(8 30 33)"/><ellipse cx="14" cy="45" rx="6" ry="9" transform="rotate(50 14 45)"/><ellipse cx="46" cy="45" rx="6" ry="9" transform="rotate(-25 46 45)"/></g>', c); },
    x: function (c) { return svg("0 0 60 60", '<path ' + line.replace('"5"', '"8"') + ' d="M14 14L46 46M46 14L14 46"/>', c); }
  };
})();
