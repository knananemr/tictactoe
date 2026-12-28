# The page a Wi-Fi plate opens

A guest taps the plate and sees the shop's name, the network and the password, with one button that copies the password. Below that, where to paste it, and a code that friends at the table can scan.

One page serves every shop. The shop's details are not in this repo and not on the website: they are inside the link on the plate, after the `#`. That part of a link stays on the phone, browsers never send it.

- `index.html`: the guest's page. Without anything after the address it shows the made-up café from `demo/`, marked as a sample, to show to a customer.
- `make.html`: for us. Type the shop's name, network and password, look at the page, copy the link. Nothing typed there is sent or saved.
- `qr.js`: draws the code on the phone itself. The same file as in `demo/`.
- `fonts/`: Rubik, cut down to the letters people use, because a guest opens this page on mobile data, before the Wi-Fi. A page loads only the letters it shows.

## A plate for a new shop

1. Open `make.html` and type the details exactly as the shop's own phone shows them.
2. At the shop, scan the code on the page with a phone. It joins only if the details are right.
3. Write the link on the plate, the way an Instagram link is written.

If the shop changes its password, make a new link and write its plates again.

## Rules

- **Never move or remove `/tictactoe/wifi/`.** The address is written on plates that are already on tables.
- **Links that are already out must keep working.** If the way `make.html` writes them changes, `index.html` has to go on reading the old ones too.
- **No real shop's details in this repo**, also not in an example.
- The three things in a link: a letter for the alphabet (`h` Hebrew, `a` Arabic, `u` any other), two letters that prove nothing is missing or changed, and the details in base64url. A spoilt link says so and sends the guest to the staff. It never shows a wrong password.
- The smallest plate chips hold a link of about 140 letters. `make.html` says so when a link gets longer.

## Good to know

- An iPhone can't join a Wi-Fi network from a plate by itself, only open a link. That is why there is a page.
- The guest needs a little mobile internet to open it.
- Hebrew, Arabic, English and Russian, by the phone's language. Arabic and Russian have not been read by a native speaker.

Tests and pictures: see the project's shared folder, `wifi/`.
