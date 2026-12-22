# Menu photo tool

Cuts each dish out of its photo, so it can stand on the round table of the new menu (`menu/`).

```
pip install -r tools/menu-photos/requirements.txt
python3 tools/menu-photos/cut.py photos/ menu/dishes/ --config menu/config.js
```

- `photos/` holds `001.jpg`, `002.jpg` ... named by item code, like for the import tool. JPG, PNG, WebP and iPhone HEIC work.
- `dishes/` gets two pictures per dish: small (`-s.webp`) and large (`-l.webp`), with nothing behind them and a soft shadow.
- `--config` fills in the menu's settings: the cut-out picture, a screen colour (`tone`), and `tall` for a tall glass. A colour that is already there stays.
- `check.jpg` shows every cut-out on its colour. **Look at it before anyone else sees the menu**, and change a `tone` by hand where another one looks better.

The first run fetches a 224 MB model (BiRefNet, MIT licence) into `~/.cache/nfc-mk`. Everything runs on your own computer; no photo is sent anywhere. It needs about 7 GB of free memory and 15 to 25 seconds per photo.

## A photo that works

- The whole plate or glass is in the photo, with some table around it. A dish that is cut off by the edge stays an ordinary round photo, and the tool says so.
- Taken from the side at about 45 degrees, like someone sitting at the table sees it. All dishes from the same height look best together.
- A plain table in another colour than the plate. A white plate on a white table can get lost; the food is then cut out without it.
- Daylight from a window. No flash.

## What it does not do

- The shadow is drawn, not the real one from the photo. The 18 sample dishes in `menu/dishes/` were finished more carefully by hand.
- The empty part of a glass keeps the colour of the table it was photographed on.
- Steam is not added. For a hot dish, add `steam` in `config.js` (see `menu/README.md`).

Tests: `python3 -m pytest tools/menu-photos`
