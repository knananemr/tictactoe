# Project: knanamer's Workspace

## About
Personal projects workspace on macOS.

## Current Projects
- `tictactoe.html` — web-based Tic-Tac-Toe game (playable in browser)
- `tictactoe.py` — terminal-based Tic-Tac-Toe game
- `qr-menu/` — QR-code digital menu template (Hebrew + English, view-only); per-client content lives in `qr-menu/config.js`
- `demo/` — live café website (made-up Mishmisha Café): `index.html` is the main page (what a tap on the plate opens), `menu.html` the same page opened at the menu. Also the template for a real café: per-café content lives in `demo/config.js`, guide in `demo/README.md`. `tools/menu-photos/` cuts dishes out of a café's photos for it
- `showcase/` — live sales page for the nfc.mk plates: `index.html` (Hebrew, the default, right to left) and `en.html` (English). Both are built: edit `src/page.html`, then run `python3 showcase/build.py`. Guide in `showcase/README.md`. `he.html` only redirects old links to the Hebrew page
- `fastfood/` — live fast food main page and menu (made-up place Mazboot): per-restaurant content lives in `fastfood/config.js`, guide in `fastfood/README.md`

## GitHub
- Repo: https://github.com/knananemr/tictactoe
- Always commit with clean messages and push after changes

## Rules
- Never commit `.env` files or secrets
- Keep commit messages short and descriptive
- Push to GitHub after every meaningful change so there's always a saved version
