# Menu photo tool

Cuts each dish out of its photo, so it can stand on the round table of the menu (`demo/`).

For a new client, use `tools/menu-import`: it makes the whole site from their sheet and photos, and uses this tool by itself. Use this one alone to add photos to a menu that already exists.

```
pip install -r tools/menu-photos/requirements.txt
python3 tools/menu-photos/cut.py photos/ demo/dishes/ --config demo/config.js
```

- `photos/` holds `001.jpg`, `002.jpg` ... named by item code, like for the import tool. JPG, PNG, WebP and iPhone HEIC work. A PNG whose background was already removed is used as it is.
- `dishes/` gets two pictures per dish: small (`-s.webp`) and large (`-l.webp`), with nothing behind them and a soft shadow.
- `--config` fills in the menu's settings: the cut-out picture, a screen colour (`tone`), and `tall` for a tall glass. A colour that is already there stays.
- `check.jpg` shows every cut-out on its colour. **Look at it before anyone else sees the menu**, and change a `tone` by hand where another one looks better.

The first run fetches a 224 MB model (BiRefNet, MIT licence) into `~/.cache/nfc-mk`. Everything runs on your own computer; no photo is sent anywhere. It needs about 7 GB of free memory and up to half a minute per photo. What it saw is kept in the same place (`seen/`), so a second run over the same photos takes seconds.

## A photo that works

- The whole plate or glass is in the photo, with some table around it. A dish that is cut off by the edge stays an ordinary round photo, and the tool says so.
- Taken from the side at about 45 degrees, like someone sitting at the table sees it. All dishes from the same height look best together.
- A plain table in another colour than the plate. A white plate on a white table can get lost; the food is then cut out without it.
- Daylight from a window. No flash.

## What it does not do

- The shadow is drawn, not the real one from the photo. The 18 sample dishes in `demo/dishes/` were finished more carefully by hand.
- The empty part of a glass keeps the colour of the table it was photographed on.
- Steam is not added. For a hot dish, add `steam` in `config.js` (see `demo/README.md`).

Tests: `python3 -m pytest tools/menu-photos`
