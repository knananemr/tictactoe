"""The two pictures a site needs besides its dishes: the icon for the home screen, and the one WhatsApp shows for the link."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import cut  # tools/menu-photos

FINE = 2        # everything is drawn twice as large and then shrunk, so that no edge looks jagged


def lighter(colour, t):
    return tuple(round(v + (255 - v) * t) for v in (int(colour[i:i + 2], 16) for i in (1, 3, 5)))


def disc(size, colour="white"):
    out = Image.new("RGBA", (size, size))
    ImageDraw.Draw(out).ellipse((0, 0, size - 1, size - 1), fill=colour)
    return out


def dish_picture(site, item):
    """The dish as it looks in the menu, on nothing: its cut-out, or its photo as a round plate. An empty plate for a café without photos."""
    if item and "dish" in item:
        return Image.open(site / f'{item["dish"]}-l.webp').convert("RGBA")
    if item:
        food = Image.open(site / item["image"]).convert("RGB").resize((780, 780), Image.LANCZOS)
        food.putalpha(disc(780).getchannel("A"))
    else:
        food = disc(560, "#F1EBE3")
    n = cut.SIZE
    shade = Image.new("L", (n, n))
    shade.paste(110, (n // 2 - 410 + n // 30, n // 2 - 410 + n // 24), disc(820).getchannel("A"))
    out = Image.new("RGBA", (n, n))
    out.putalpha(shade.filter(ImageFilter.GaussianBlur(n / 45)))
    for part in (disc(820), food):
        out.alpha_composite(part, ((n - part.width) // 2,) * 2)
    return out


def put(page, dish, width, height, y):
    """Lays the dish in the middle of the page, as large as this width and height allow. `y`: the middle of the dish."""
    x0, y0, x1, y1 = dish.getchannel("A").point(lambda a: 255 * (a > 200)).getbbox()       # without its shadow
    k = min(width / (x1 - x0), height / (y1 - y0))
    im = dish.resize((round(dish.width * k), round(dish.height * k)), Image.LANCZOS)
    page.paste(im, (round(page.width / 2 - (x0 + x1) / 2 * k), round(y - (y0 + y1) / 2 * k)), im)


def save_icon(path, dish, tone, logo=None):
    """The café's logo if there is one, otherwise the dish that stands in front."""
    n = 256
    if logo is not None:
        h, w = logo.shape[:2]
        k = n / max(w, h)
        im = Image.fromarray(logo).resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
        rim = np.concatenate([logo[[0, -1]].reshape(-1, 3), logo[:, [0, -1]].reshape(-1, 3)])
        icon = Image.new("RGB", (n, n), tuple(int(v) for v in np.median(rim, 0)))       # a wide logo gets more of its own background
        icon.paste(im, ((n - im.width) // 2, (n - im.height) // 2))
    else:
        icon = Image.new("RGB", (n * FINE, n * FINE), tone)
        put(icon, dish, n * FINE * 0.8, n * FINE * 0.8, n * FINE * 0.5)
        icon = icon.resize((n, n), Image.LANCZOS)
    icon.save(path, "PNG", optimize=True)


def save_share(path, dish, tone, banner=None):
    """1200 x 630: the café's own picture if there is one, otherwise the dish on its table."""
    w, h = 1200, 630
    if banner is not None:
        k = max(w / banner.shape[1], h / banner.shape[0])
        im = Image.fromarray(banner)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        x, y = (im.width - w) // 2, (im.height - h) // 2
        im = im.crop((x, y, x + w, y + h))
    else:
        im = Image.new("RGB", (w * FINE, h * FINE), tone)
        x, y, rx, ry = (v * FINE for v in (w / 2, h * 0.96, w * 0.56, h * 0.78))
        ImageDraw.Draw(im).ellipse((x - rx, y - ry, x + rx, y + ry), fill=lighter(tone, 0.09), outline=lighter(tone, 0.3), width=FINE)
        put(im, dish, h * FINE * 0.96, h * FINE * 0.82, h * FINE * 0.51)
        im = im.resize((w, h), Image.LANCZOS)
    im.save(path, "JPEG", quality=86, optimize=True, progressive=True)


def as_plate(square):
    """A round photo with its white rim, for choosing the colour behind it."""
    n = square.shape[0]
    out = disc(n)
    food = Image.fromarray(square).resize((round(n * 0.92),) * 2)
    out.paste(food, (round(n * 0.04),) * 2, disc(food.width))
    return np.asarray(out)
