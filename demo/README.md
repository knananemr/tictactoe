# The café's page and menu

What a guest sees after tapping the Menu plate: the café's table, with the dishes on it.
No app, no build step, no tracking. Nothing a guest picks leaves their phone.

This folder is live at https://knananemr.github.io/tictactoe/demo/ and is the one to copy for a real café.
La Layl Café is made up: its dishes, prices, allergens, hours, address and Wi-Fi are examples.

Look at it: `python3 -m http.server` in this folder, or just open `index.html`.

## The main page

`index.html` is what a guest sees right after tapping the plate: one large dish, the café's name, "See the menu", Wi-Fi, "Rate us" and the café's links.

It is not a page of its own. It is the menu's round table seen from very close: "See the menu" (or pushing the page up, or a tap on the dish) moves the camera back until the whole table is there. Nothing loads in between, and the phone's back button goes the same way back. A guest can already turn the table here by swiping the dish sideways.

`menu.html` is the same page opened at the menu, for a plate that leads there directly. An arrow at the top goes to the main page.

The main page adds three files to the menu: `home.js`, `home.css` and `qr.js` (draws the Wi-Fi code on the phone itself, so the password goes nowhere). For a café that wants the menu alone, take those three lines out of the page.

| In `config.js` | What it does |
|---|---|
| `tap.tiles: [{ type: "wifi" }, { type: "google", url: "https://..." }, ...]` | The buttons, in this order. Wi-Fi and Google get the two large ones, the others become small icons. Types: `wifi google waze instagram facebook tiktok whatsapp phone email website`. Links given in `info` are used too, and a button without an address does not appear. |
| `info.sample: true` | A made-up café: buttons without an address stay, and say what they would open. |
| `brand.name: { he, ar, en, ru }` | The café's name, or one text for all languages. The page makes it as large as it can and breaks it into lines by itself. An English name on the Hebrew page keeps its own order. |
| `brand.sign: "images/sign.svg"` | The café's logo or lettering in place of its name in large type. One colour on a clear background (SVG or PNG): it takes the colour of the letters, light or dark, to suit the dish. |

## Make it a café's own menu

From a filled menu sheet and photos, `tools/menu-import` makes the whole site by itself, everything below included.

By hand: copy this folder and change `config.js` and the photos. In `index.html` and `menu.html`, change the café's name and the few words about it at the top: the title and what WhatsApp shows for the link. `share.jpg` is the picture it shows, and its address there has to be the full one.

The settings files written for the older menu work here as they are. The colours in their `theme` are not used, because every dish brings its own colour.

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

Program each table's plate with its number: `.../demo/?t=7`. The menu then says "Table 7", and so does the screen for the waiter.

For showing or filming, the address can also carry: `lang=en`, `light=day` or `night`, `size=large`, `item=f01` (opens a dish), `at=13:30` (pretends it is that time).
The same, shorter: `#en-night-large-t7-f01-at1330`.

## Good to know

- Light: follows the phone, otherwise dark from 19:00 to 06:00. A guest can change it. The screen for the waiter is always white, because dark letters on white are easier to read at arm's length.
- "My table" is forgotten after five hours, so the next visit starts clean.
- No internet: `sw.js` keeps a copy on the phone after the first visit. New prices still show at once when there is internet. How to switch it off is written at its top.
- Fonts: Rubik (OFL). Icons: Phosphor (MIT). Both are in this folder.

## Changing it while it is live

- A new price or dish: change `config.js`. Guests see it within about ten minutes, which is how long phones and the web host keep a file.
- Any other file: also raise the number after every `?` in `index.html` and `menu.html`, so that a phone which was here a moment ago does not mix old files with new ones.

## Before it goes live for a real café

- The Arabic and Russian were written by Claude. Let a native speaker read them once.
- Try it on a few real phones. One iPhone was tried twice on 23 December 2026 and what it showed is fixed; the last fixes were checked in Chrome and WebKit (the engine inside Safari) on a computer. No Android phone yet.
- The accessibility text is a starting point, not a legal statement.
