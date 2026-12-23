# Project: knanamer's Workspace

## About
Personal projects workspace on macOS.

## Current Projects
- `tictactoe.html` — web-based Tic-Tac-Toe game (playable in browser)
- `tictactoe.py` — terminal-based Tic-Tac-Toe game
- `qr-menu/` — QR-code digital menu template (Hebrew + English, view-only); per-client content lives in `qr-menu/config.js`
- `menu/` — the new café menu (dishes on a round table), not live yet; per-café content lives in `menu/config.js`, guide in `menu/README.md`. `menu/home.html` is the café's main page (what a tap on the plate opens), `menu/index.html` the menu alone. `tools/menu-photos/` cuts dishes out of a café's photos for it
- `showcase/` — nfc.mk products showcase page: `index.html` (Hebrew, the default, right to left) and `en.html` (English). Edit `en.html`, then run `python3 showcase/tools/make-hebrew.py` to rebuild `index.html`. `he.html` only redirects old links to the Hebrew page

## GitHub
- Repo: https://github.com/knananemr/tictactoe
- Always commit with clean messages and push after changes

## Rules
- Never commit `.env` files or secrets
- Keep commit messages short and descriptive
- Push to GitHub after every meaningful change so there's always a saved version
