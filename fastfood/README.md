# Fast food menu

A phone menu for a fast food place, opened by a tap on an nfc.mk plate. Shown with a made-up place, Mazboot. Everything about it (name, prices, hours, address, Wi-Fi) is invented. No order is sent and nothing is paid.

The first screen is the main page: one giant burger under the name, "To the menu", Wi-Fi, "Rate us" and the links. A tap on the burger or the button, or a push upwards, opens the page like a burger, and the menu is inside. The phone's back button goes back. `index.html#menu` opens the menu directly, `#pizza` (or another section) that section, `#en` a language.

Five sections, each a poster of its own. One swipe changes the dish. A burger comes apart into its layers: tap a layer to leave it out, add others. "My tray" collects the dishes, lets the guest change each of them again (one or all of the same), and shows them on a large Hebrew screen for the counter.

## Make one for a real place

1. Copy this folder.
2. Edit `config.js`: name, languages, hours, address, Wi-Fi, dishes, prices, what each dish contains (`has` drives "What don't you eat?", so get it from the owner).
3. Main page: in `front` in `config.js`, give each link its full address and set `sample: false`, so links without an address disappear. Its burger is `food/front.webp` (940 px wide) and the same layers. Another burger needs its own `top` numbers: lay the layers over the photo until they match.
4. Replace the photos in `food/`. A dish needs `<id>.webp` (longest side 760 px, pizzas and drinks 920 px, cropped tight) and a small square `<id>-s.webp` (240 px, with the dish in the middle and some room around it), both cut out on a transparent background. The page picks the size of the large one by itself, so that it stays clear of the price and the words. The layers of a burger are separate pictures, named in `inside` in `config.js`; a dish without `stack` simply has a list of ingredients.
5. Keep the lettering in `fonts/` (see `fonts/LICENSE.md`).

## Files

- `config.js` everything about the place, `words.js` the words on the buttons in four languages
- `app.js` how it works, `doodles.js` the drawings, `style.css` the look
- `front.js` and `front.css` the main page. Take these two lines out of `index.html` for a menu alone. The icons of its links are Phosphor (MIT)

- `share.jpg` the picture WhatsApp shows for the link (1200 x 630, has the name in it). Its full address, the title and the description stand at the top of `index.html`

Live at https://knananemr.github.io/tictactoe/fastfood/. If a css or js file changes after going live, raise the number after `?` in `index.html`, so phones don't mix old and new files.

The food pictures are computer-made (Figma AI), not photos of real dishes.
