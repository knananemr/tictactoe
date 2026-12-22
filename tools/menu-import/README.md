# Menu import tool

Turns a client's filled sheet and photos into their website: main page + menu.

```
pip install -r tools/menu-import/requirements.txt
python3 tools/menu-import/import_menu.py --out /tmp/client-name sheet.xlsx photos.zip
```

The result has two parts:
- `site/`: the website, ready to upload. Look at it through a local server (`python3 -m http.server`).
- `report.md`: what must be fixed and what is worth a look.

Good to know:
- `client-menu-sheet-TEMPLATE.xlsx` is the empty sheet for clients. `example-la-layl.xlsx` is a filled one (made-up café).
- A photo is matched by the item code: item 001 uses `001.jpg`. Also `logo.jpg` and `banner.jpg`. JPG, PNG, WebP and iPhone HEIC work.
- Nothing is guessed. A row with a problem is left out and listed in the report.
- The look comes from `demo/`, so a design change there reaches the next import.
- Pages are hidden from Google until you add `--live`.
- This repo is public. Keep real clients' sheets and photos out of it until they agree to publish.

Tests: `python3 -m pytest tools/menu-import` (needs node).
