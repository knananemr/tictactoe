# The new menu

What a guest sees after tapping the Menu plate: the café's table, with the dishes on it.
No app, no build step, no tracking. Nothing a guest picks leaves their phone.

**Status:** a new version next to the live one. `demo/menu.html` (live) is untouched.
La Layl Café is made up: its dishes, prices, allergens, hours, address and Wi-Fi are examples.

Look at it: `python3 -m http.server` in this folder, or just open `index.html`.

## Make it a café's own menu

Copy this folder and change only `config.js` (and the photos). The settings files we already have work as they are:
`demo/config.js` and the `config.js` that `tools/menu-import` writes. The colours in their `theme` are not used here, because every dish brings its own colour.

These extras are optional. Without them the menu still works, with less in it.

| In `config.js` | What it does |
|---|---|
| item `dish: "dishes/f01"` | A cut-out photo (`f01-s.webp` and `f01-l.webp`). `tools/menu-photos` makes them from ordinary photos and fills in this line, `tone` and `tall` too. A normal photo in `image` also works and is shown as a round plate. |
| item `tone: "#BE3820"` | The screen's colour while this dish is in front. Lettering turns dark or pale by itself. |
| item `scale: 0.8` | Real size next to the other drinks (an espresso is smaller than a mug). |
| item `tall: true` | A tall glass: it stands a little lower on its own page, so the name isn't left far below it. |
| item `steam: [x, y, width]` | Where steam rises, as parts of the photo (0 to 1). Only for hot dishes. |
| item `contains: ["milk", "gluten"]` | Allergens: `milk eggs gluten nuts peanuts sesame soy fish`. `[]` means none of them. Leave it out if the café has not told you; the dish is then hidden from guests who filter. **Only what the café confirmed.** |
| item `vegan`, `vegetarian`, `spicy` | `true` when it is. |
| item `goesWith: ["n03", "n04"]` | "Goes well with" suggestions. |
| extra `without: ["milk"], contains: ["gluten"]` | An extra that replaces something. Oat milk keeps the lattes on the list for a guest who hides milk. |
| category `ground: { day, night }` | The section's background. |
| category `layout: "rows"` | Small pictures side by side (drinks). Without it: one big plate per row (food). |
| `ring: { morning, day, evening }` | Which dishes stand on the round table, by time of day; the first one is in front. Seven at most, because more would touch each other on a phone. With fewer than seven the menu adds popular ones, and without `ring` it chooses them all. |
| `languages: ["he", "ar", "en", "ru"]` | Any of these four. A guest gets their phone's language. |
| `staffLang: "he"` | The language of the screen for the waiter. |
| `info.address`, `info.week`, `info.wifi`, `info.phone`, `info.review` ... | The café sheet. Links and Wi-Fi from the main page settings (`tap.tiles`) are used too. |
| `picks: false` | Turns "my table" off: a menu to look at only. |

## One address per table

Program each table's plate with its number: `.../menu/?t=7`. The menu then says "Table 7", and so does the screen for the waiter.

For showing or filming, the address can also carry: `lang=en`, `light=day` or `night`, `size=large`, `item=f01` (opens a dish), `at=13:30` (pretends it is that time).
The same, shorter: `#en-night-large-t7-f01-at1330`.

## Good to know

- Light: follows the phone, otherwise dark from 19:00 to 06:00. A guest can change it. The screen for the waiter is always white, because dark letters on white are easier to read at arm's length.
- "My table" is forgotten after five hours, so the next visit starts clean.
- No internet: `sw.js` keeps a copy on the phone after the first visit. New prices still show at once when there is internet. How to switch it off is written at its top.
- Fonts: Rubik (OFL). Icons: Phosphor (MIT). Both are in this folder.

## Before it goes live for a real café

- The Arabic and Russian were written by Claude. Let a native speaker read them once.
- Try it on a few real phones. One iPhone was tried twice on 23 December 2026 and what it showed is fixed; the last fixes were checked in Chrome and WebKit (the engine inside Safari) on a computer. No Android phone yet.
- The accessibility text is a starting point, not a legal statement.
