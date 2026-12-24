# The nfc.mk sales page

What a business owner sees before buying plates: a phone taps each of the five plates and its page opens, then prices, the Menu plate, reviews, warranty, questions and a form that writes a WhatsApp message.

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
| `page.js` | The walk past the plates, the set builder, the film and the form |
| `img/` | Plates, the café on the phones, the film, the logo, and what WhatsApp shows for a link (`share-he.jpg`, `share-en.jpg`) |
| `fonts/` | Rubik, with its license |

## When a price changes

Prices are written in more than one place, so search for the old number:

- `page.js`: `PRICES` (what each set costs) and `SETS` (what we suggest in it). `total()` compares each set with single plates at ₪200.
- `src/page.html`: the description and the price list for search engines at the top, the button and the "set of 10" link of each plate, the four sizes, the set of 5 that shows first, and the question about cost.

## Good to know

- The reviews are the customers' own words. Don't change them, and don't add a number or a review that isn't real.
- 055-263-1814 is the only phone number on the page.
- The walk past the plates needs room for the words, a plate and the phone on one screen. In a small window, on a phone held sideways or with very large text there isn't, so `page.js` measures it and shows the plates as a plain list. Without the script, and on phones from before 2022, the page is that list too.
- The film (`img/cafe-he.mp4`, `img/cafe-en.mp4`) and the café pictures show the sample café in `demo/`. When its look changes, they need to be made again.
- Everything on the phones about La Layl Café is made up, and the page says so.
