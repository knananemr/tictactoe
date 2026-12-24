# Menu import tool

Turns a client's filled sheet and photos into their website: main page and menu, in the look of `demo/`.

```
pip install -r tools/menu-import/requirements.txt
python3 tools/menu-import/import_menu.py --out /tmp/client-name sheet.xlsx photos.zip
```

What comes out:
- `check.jpg`: every dish that was cut out of its photo. **Look at it first**, closely at white plates.
- `report.md`: what must be fixed and what is worth a look.
- `site/`: the website, ready to upload. To look at it: `python3 -m http.server` in that folder.

The first run fetches the model that finds the dishes (224 MB). It needs about 7 GB of free memory and up to half a minute per photo. A second run over the same photos takes seconds. Everything stays on your own computer.

## Options

| | |
|---|---|
| `--round 004,012` | These items keep their photo as a round plate with a white rim. For a dish that was cut out badly. `--round all` for a whole menu. |
| `--live https://example.com/cafe/` | For the real site, with the address it will have. Lets Google list it, and gives the link a picture in WhatsApp. Without it the pages are hidden from Google. |

## What the client sends

- The filled `client-menu-sheet-TEMPLATE.xlsx`. `example-la-layl.xlsx` is a filled one (made-up café).
- Photos named by item code: item 001 uses `001.jpg`. JPG, PNG, WebP and iPhone HEIC work. What makes a good photo: `tools/menu-photos/README.md`. Without any photos the menu is all lettering, and works too.
- `logo.jpg` becomes the icon on the phone's home screen, `banner.jpg` the picture WhatsApp shows for the link. Without them the dish in front does both.

## What the tool decides

- **The round table.** Seven dishes: what the café recommends, then what is new, then the rest, with something from every category. To choose them by hand, change `ring` in `site/config.js`.
- **The screen's colour** for every dish, so that the dish stands out on it. That is `tone` in the same file.
- **Cut out or round.** A dish that is cut off by the edge of its photo, or too small in it, stays a round photo.
- **A short list** where more than a quarter of the photos are missing is shown as an ordinary list.

Nothing is guessed about the menu itself. A row with a problem is left out and listed in the report.

What the sheet does not ask for can be added to `site/config.js` by hand: Arabic and Russian names, allergens (`contains`, only what the café confirmed), steam, the real size of small cups. How: `demo/README.md`. A new import starts from the sheet again.

## Good to know

- The look comes from `demo/`, so a design change there reaches the next import.
- This repo is public. Keep real clients' sheets and photos out of it until they agree to publish.

Tests: `python3 -m pytest tools/menu-import` (needs node).
