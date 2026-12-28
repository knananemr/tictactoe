# The nfc.mk sales page

What a business owner sees before buying plates: a phone taps each of the five plates and its page opens, then a set to build with its price, a film of the Menu plate, what customers say, how it works, the warranty, questions, and a chat that opens WhatsApp with the message already written.

Live at https://knananemr.github.io/tictactoe/showcase/ (Hebrew) and https://knananemr.github.io/tictactoe/showcase/en.html (English). `he.html` only redirects old links.

## Changing it

Both pages are built from one file. Don't edit `index.html` or `en.html`, the next build writes over them.

1. Edit `src/page.html`. Every text stands there once in each language, side by side: `[[Hebrew||English]]`.
2. Run `python3 showcase/build.py`. Run it after a change to `page.css`, `page.js` or a picture too: it gives each file a new address, so phones never mix old and new.
3. Look at it with `python3 -m http.server` from the top folder of the repo, at http://localhost:8000/showcase/.

| File | What it holds |
|---|---|
| `src/page.html` | All texts, links and the questions |
| `page.css` | The looks. The colour of each plate is at the top |
| `page.js` | The five plates at the top, the set builder, the film and the chat |
| `img/` | Plates, the café on the phones, the film, the logo, and what WhatsApp shows for a link (`share-he.jpg`, `share-en.jpg`) |
| `fonts/` | Rubik, with its license |

## When a price changes

Prices are written in more than one place, so search for the old number:

- `page.js`: `PRICES` (what each set costs) and `SETS` (what we suggest in it). `total()` compares each set with single plates at ₪200.
- `src/page.html`: the description and the price list for search engines at the top, the order button of each plate and the message behind it, the four sizes, the set of 5 that shows first (with "instead of" and "You save"), and the question about cost, whose short answer stands on the yellow tag next to it.

## Good to know

- The reviews are the customers' own words. The short line on a bubble is cut out of them, letter for letter, and a tap opens the whole text. Don't change either, and don't add a number or a review that isn't real.
- The five plates move in two ways. On a phone or a tablet they follow the finger sideways, and every swipe ends on the next plate, never further; a swipe up is the page's own, so the prices are one swipe away. Until somebody touches them they pass by themselves, like stories (the button next to their names stops that). With a mouse, scrolling brings them one after the other.
- Some apps open a page at one size and make it larger a moment later (the bar at the top, too). The words would then lie on the plates, so `page.js` watches the sizes and places everything again each time they change.
- They must stay light, or they lag on a phone: everything that moves is moved by `transform` and `opacity` alone. No moving `clip-path`, blur or colours, and no work for every step of the scroll.
- The plates are soft and don't snap, so nothing on the page says that one breaks. The warranty picture shows a worn plate with a corner that peels off.
- Green means WhatsApp. Every button that opens it is `class="btn wa"`, and nothing else on the page is that green.
- Facts are said with an icon or a picture, a few bold words and at most one short line under them. Long texts here go unread.
- The profile on the Instagram plate's phone was drawn for this page, around a café that doesn't exist. Instagram doesn't allow a hyphen in a name, so `mishmisha-cafe` can never be somebody's real account; keep the hyphen. No picture, icon or logo of Instagram's app was copied. On this page it only shows what the plate does. Meta asks for permission before its app is shown in paid ads, film or large print, so don't use it there without asking them.
- The logo is black and white in itself. On a dark background it stands on a white tile, as in the footer; without it its phone disappears.
- Each step of "How it works", the warranty and the reviews wear the colour of the plate in their picture.
- The plates and the pictures `how-*.webp` (how it works, the warranty) were made in 3D from the drawings of the real plates. The drawings and the scripts are not in this repo; nfc.mk keeps them with its project files, in `showcase/`.
- 055-263-1814 is the only phone number on the page.
- The plates need room for the words, a plate and the phone on one screen. In a small window, on a phone held sideways or with very large text there isn't, so `page.js` measures it and shows the plates as a plain list. Without the script, and on phones from before 2022, the page is that list too.
- The film (`img/cafe-he.mp4`, `img/cafe-en.mp4`) and the café pictures show the sample café in `demo/`. When its look changes, they need to be made again. The film starts on the café's main page; `data-menu` and `data-home` in `src/page.html` are the seconds in which it enters the menu and comes back.
- Everything on the phones about Mishmisha Café is made up, and the page says so. Its name, Wi-Fi and pictures are those of the sample café in `demo/`.
