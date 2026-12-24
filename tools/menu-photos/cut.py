#!/usr/bin/env python3
"""Cut the dishes out of a café's photos, for the menu in demo/.

    python3 tools/menu-photos/cut.py photos/ demo/dishes/ --config demo/config.js

photos/001.jpg becomes dishes/001-s.webp and dishes/001-l.webp: the dish alone, with a soft shadow, standing where the
round table expects it. Every dish also gets a screen colour. A photo that can't be cut well stays an ordinary photo.
Look at check.jpg before anyone else sees the menu.

tools/menu-import uses this file too, so a whole client site comes out of one command.
"""
import argparse
import hashlib
import io
import os
import re
import sys
import urllib.request
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageCms, ImageDraw, ImageFont, ImageOps

try:  # iPhone photos (HEIC)
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

PHOTO_EXT = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
NOT_DISHES = {"logo", "banner"}

# BiRefNet, small version, MIT licence
MODEL = "https://github.com/ZhengPeng7/BiRefNet/releases/download/v1/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx"
MODEL_SHA = "5600024376f572a557870a5eb0afb1e5961636bef4e1e22132025467d0f03333"
CACHE = Path.home() / ".cache/nfc-mk"

MOST = 3000                 # larger photos are shrunk to this first
SIZE = 1200                 # the large picture; the small one is 720
WIDTH, FOOT = 0.80, 0.61    # a dish is up to 80% as wide as its picture and stands 61% from the top (demo/round.js)

# Screen colours that carry dark or pale lettering well (contrast 5.3 or more)
TONES = ["#BE3820", "#35509A", "#F29A2E", "#38754F", "#EE9FB2", "#2A6878", "#F3D25A", "#7B3F2C", "#C6D84E", "#7FA6CC",
         "#5A3420", "#DDA36A", "#2C5A4D", "#EBB2BF", "#96521F", "#A9C24B", "#4C6E5F", "#DDA83F"]


class Skip(Exception):
    """This photo stays an ordinary photo, and why. `box`: where the dish is in it, when that is known."""
    def __init__(self, why, box=None):
        super().__init__(why)
        self.box = box


class NoModel(Exception):
    """The model that finds the dish could not be fetched."""


# ---------- the photo ----------
def open_photo(file):
    """The photo the way a phone shows it: upright, in its true colours. And a mask, when its background is already see-through."""
    im = ImageOps.exif_transpose(Image.open(file))
    icc, own = im.info.get("icc_profile"), None
    if "A" in im.getbands() or "transparency" in im.info:
        im = im.convert("RGBA")
        own = im.getchannel("A")
        white = Image.new("RGB", im.size, "white")
        white.paste(im, mask=own)
        im = white
    if icc and im.mode in ("RGB", "CMYK", "L"):     # an iPhone saves more colours than a web page expects: without this they come out dull
        try:
            im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"), outputMode="RGB")
        except (ImageCms.PyCMSError, OSError):
            pass
    im = im.convert("RGB")
    for i in (im, own):
        if i:
            i.thumbnail((MOST, MOST), Image.LANCZOS)
    if own:
        own = np.asarray(own)
        if (own < 16).mean() < 0.02 or (own > 240).mean() < 0.02:
            own = None
    return np.asarray(im), own


def round_photo(rgb, box=None, size=800):
    """The square around the dish. The menu shows a photo that stays a photo as a round plate."""
    h, w = rgb.shape[:2]
    x0, y0, x1, y1 = box or (0, 0, w, h)
    side = int(min(w, h, max(x1 - x0, y1 - y0) * 1.15))
    x, y = (int(np.clip((a + b - side) / 2, 0, n - side)) for a, b, n in ((x0, x1, w), (y0, y1, h)))
    part = rgb[y:y + side, x:x + side]
    return cv2.resize(part, (size, size), interpolation=cv2.INTER_AREA) if side > size else part


# ---------- finding the dish ----------
def load_model():
    """
    Returns see(photo): for every pixel, how surely it belongs to the dish (0 to 255).
    What it saw is kept, so a second run over the same photos takes seconds. The model is only loaded for a photo it hasn't seen.
    """
    net, seen = [], CACHE / "seen"
    mean, std = np.float32([0.485, 0.456, 0.406]), np.float32([0.229, 0.224, 0.225])

    def wake():
        import onnxruntime
        file = CACHE / "birefnet-small.onnx"
        if not file.exists():
            print("First run: fetching the model that finds the dish (224 MB).", flush=True)
            CACHE.mkdir(parents=True, exist_ok=True)
            part = file.with_suffix(".part")
            try:
                urllib.request.urlretrieve(MODEL, part)
            except OSError as e:
                raise NoModel(f"The model that finds the dish could not be fetched ({e}).")
            if hashlib.sha256(part.read_bytes()).hexdigest() != MODEL_SHA:
                part.unlink()
                raise NoModel("The model that finds the dish did not arrive whole. Run the command again.")
            part.rename(file)
        options = onnxruntime.SessionOptions()
        options.enable_cpu_mem_arena = options.enable_mem_pattern = False      # a little slower, but 7 GB of memory instead of 12
        return onnxruntime.InferenceSession(str(file), options, providers=["CPUExecutionProvider"])

    def see(rgb):
        kept = seen / (hashlib.sha256(f"{MODEL_SHA} {rgb.shape}".encode() + rgb.tobytes()).hexdigest()[:32] + ".png")
        if kept.exists():
            return np.asarray(Image.open(kept))
        if not net:
            net.append(wake())
        x = cv2.resize(rgb, (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        y = net[0].run([net[0].get_outputs()[-1].name], {net[0].get_inputs()[0].name: ((x - mean) / std).transpose(2, 0, 1)[None]})[0].squeeze()
        if y.min() < 0 or y.max() > 1:
            y = 1 / (1 + np.exp(-y))
        m = cv2.resize((y * 255).astype(np.uint8), rgb.shape[1::-1], interpolation=cv2.INTER_CUBIC)
        seen.mkdir(parents=True, exist_ok=True)
        part = kept.with_suffix(".part")
        Image.fromarray(m).save(part, "PNG")
        part.rename(kept)
        return m
    return see


def box_of(mask):
    ys, xs = np.nonzero(mask.any(1))[0], np.nonzero(mask.any(0))[0]
    return (xs[0], ys[0], xs[-1] + 1, ys[-1] + 1) if len(xs) else None


def find_dish(rgb, see):
    """The dish as a mask. Looks twice: over the whole photo to find it, then close up for a clean edge."""
    h, w = rgb.shape[:2]
    m = see(rgb)
    box = box_of(m > 128)
    if not box or (m > 128).mean() < 0.02:
        raise Skip("no dish was found in it")
    x0, y0, x1, y1 = box
    px, py = int((x1 - x0) * 0.12), int((y1 - y0) * 0.12)
    x0, y0, x1, y1 = max(0, x0 - px), max(0, y0 - py), min(w, x1 + px), min(h, y1 + py)
    if (x1 - x0) * (y1 - y0) < 0.5 * w * h:
        close = np.zeros_like(m)
        close[y0:y1, x0:x1] = see(rgb[y0:y1, x0:x1])
        m = close
    # crumbs and cutlery that lie apart from the dish go
    n, lab, stats, _ = cv2.connectedComponentsWithStats((m > 100).astype(np.uint8))
    if n < 2:
        raise Skip("no dish was found in it")
    areas = stats[1:, cv2.CC_STAT_AREA]
    keep = np.isin(lab, 1 + np.nonzero(areas >= areas.max() * 0.08)[0]).astype(np.uint8)
    m = np.where(cv2.dilate(keep, np.ones((7, 7), np.uint8)) > 0, m, 0).astype(np.uint8)
    solid = m > 128
    x0, y0, x1, y1 = box_of(solid)
    for side, run in (("left", solid[:, :2]), ("right", solid[:, -2:]), ("top", solid[:2].T), ("bottom", solid[-2:].T)):
        if run.any(1).sum() > 0.06 * max(x1 - x0, y1 - y0):
            raise Skip(f"the dish is cut off at the {side} edge of the photo", (x0, y0, x1, y1))
    if max(x1 - x0, y1 - y0) < 300:
        raise Skip("the dish is too small in it", (x0, y0, x1, y1))
    return m


# ---------- the picture for the menu ----------
def ramp(x, a, b):
    t = np.clip((x.astype(np.float32) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def stand(m):
    """Where the dish touches the table (x, y), how wide it stands there, and how wide its square picture is."""
    x0, y0, x1, y1 = box_of(m > 128)
    from_row = y0 + int((y1 - y0) * 0.55)
    rows = (m[from_row:y1] > 128).sum(1)
    base = int(rows.max())
    xs = np.nonzero(m[from_row + int(rows.argmax())] > 128)[0]
    x, y = (xs[0] + xs[-1]) / 2, y1 - base * 0.345
    return x, y, base, max((x1 - x0) / WIDTH, (y - y0) / 0.585, (y1 - y) / 0.33)


def shadow(a, base, tall):
    """The light comes from the upper left. A plate's shadow lies close to it, a glass lays a longer one to its right."""
    n = a.shape[0]
    foot = n * FOOT

    def cast(matrix, soft, dark):
        return cv2.GaussianBlur(cv2.warpAffine(a, np.float32(matrix), (n, n)), (0, 0), n * soft) * dark
    if not tall:
        return np.maximum(cast([[1, 0, n * 0.026], [0, 1, n * 0.024]], 0.012, 0.42),
                          cast([[1, 0, n * 0.050], [0, 1, n * 0.040]], 0.030, 0.30))
    ring = np.zeros_like(a)
    cv2.ellipse(ring, (int(n * 0.515), int(foot + n * 0.018)), (int(base * 0.52), int(base * 0.35)), 0, 0, 360, 1, -1, cv2.LINE_AA)
    lying = cast([[1, -0.30, 0.30 * foot], [0, 0.16, 0.86 * foot]], 0.022, 0.30)
    return np.maximum(cv2.GaussianBlur(ring, (0, 0), n * 0.014) * 0.42, lying)


def cut(rgb, m):
    """The finished picture as RGBA, and whether it is a tall one."""
    x, y, base, side = stand(m)
    k = SIZE / side
    move = np.float32([[k, 0, SIZE * 0.5 - x * k], [0, k, SIZE * FOOT - y * k]])
    if k < 0.5:     # a big photo: shrink it in steps first, so that nothing flickers
        f = 2 * k
        rgb, m = (cv2.resize(i, None, fx=f, fy=f, interpolation=cv2.INTER_AREA) for i in (rgb, m))
        move[:, :2] /= f
    how = cv2.INTER_CUBIC if k > 1 else cv2.INTER_LINEAR
    col = cv2.warpAffine(rgb, move, (SIZE, SIZE), flags=how, borderMode=cv2.BORDER_REPLICATE)
    a = ramp(cv2.warpAffine(m, move, (SIZE, SIZE), flags=how), 70, 200)
    # the edge takes its colour from just inside the dish, so nothing of the old background is left on it
    solid = cv2.erode((a > 0.98).astype(np.uint8), np.ones((3, 3), np.uint8))
    _, lab = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(solid)
    nearest = np.zeros(lab.max() + 1, np.int32)
    nearest[lab[ys, xs]] = np.arange(len(ys))
    edge = (solid == 0) & (a > 0)
    col[edge] = col[ys[nearest[lab[edge]]], xs[nearest[lab[edge]]]]
    tall = (y - box_of(m > 128)[1] / (1 if k >= 0.5 else 2 * k)) > 1.1 * base
    s = shadow(a, base * k, tall)
    line = np.arange(SIZE, dtype=np.float32)
    s *= ramp(np.minimum(line, SIZE - 1 - line), 0, 70)[None] * ramp(SIZE - 1 - line, 0, 60)[:, None]     # none at the picture's own edge
    both = a + (1 - a) * s
    rgba = np.dstack([col * (a / np.maximum(both, 1e-4))[..., None], both * 255])
    return (rgba + 0.5).clip(0, 255).astype(np.uint8), bool(tall)


def small(rgba, size=720):
    pm = rgba.astype(np.float32)
    pm[..., :3] *= pm[..., 3:] / 255
    pm = cv2.resize(pm, (size, size), interpolation=cv2.INTER_AREA)
    pm[..., :3] *= 255 / np.maximum(pm[..., 3:], 1)
    return (pm + 0.5).clip(0, 255).astype(np.uint8)


def save(rgba, out, key):
    Image.fromarray(rgba, "RGBA").save(out / f"{key}-l.webp", quality=84, method=6, alpha_quality=90)
    Image.fromarray(small(rgba), "RGBA").save(out / f"{key}-s.webp", quality=82, method=6, alpha_quality=88)


# ---------- the colour of the screen ----------
def lab(rgb):
    return cv2.cvtColor(np.float32(rgb).reshape(-1, 1, 3) / 255, cv2.COLOR_RGB2LAB).reshape(-1, 3)


TONE_LAB = lab([[int(t[i:i + 2], 16) for i in (1, 3, 5)] for t in TONES])


def pick_tone(rgba, used):
    """A colour the dish stands out on, near its own colour or opposite to it, and not one its neighbours have."""
    tiny = small(rgba, 160)
    inside = cv2.erode((tiny[..., 3] > 250).astype(np.uint8), np.ones((3, 3), np.uint8))
    rim = inside - cv2.erode(inside, np.ones((9, 9), np.uint8))
    rim, food = np.median(lab(tiny[rim > 0][:, :3]), 0), lab(tiny[inside > 0][:, :3])
    chroma = np.hypot(food[:, 1], food[:, 2])
    food = food[chroma > 20] if (chroma > 20).mean() > 0.08 else None
    best, score = 0, -9e9
    for i, t in enumerate(TONE_LAB):
        s = -max(0, 32 - np.linalg.norm(t - rim)) * 0.08
        if food is not None:
            own, tone = np.arctan2(food[:, 2].sum(), food[:, 1].sum()), np.arctan2(t[2], t[1])
            s += 0.5 * np.cos(2 * (own - tone)) - max(0, 34 - np.linalg.norm(t - food.mean(0))) * 0.05
        s -= 0.45 * used.count(i)
        for back, u in enumerate(reversed(used[-3:])):
            s -= max(0, 45 - np.linalg.norm(t - TONE_LAB[u])) * 0.03 / (1 + back)
        if s > score:
            best, score = i, s
    used.append(best)
    return TONES[best]


# ---------- what comes out ----------
def write_config(config, out, done):
    """In config.js, every item whose photo was cut gets `dish`, `tone` and, for a tall glass, `tall`. A tone that is already there stays."""
    src, folder, n = config.read_text("utf-8"), os.path.relpath(out, config.parent).replace(os.sep, "/"), 0
    starts = [m.start() for m in re.finditer(r"""["']?\bid["']?\s*:""", src)] + [len(src)]

    def swap(m):
        nonlocal n
        d, q = done.get(Path(m[3]).stem), m[1]
        if not d:
            return m[0]
        n += 1
        item = src[max([i for i in starts if i < m.start()], default=0):min(i for i in starts if i > m.start())]
        has_tone = re.search(r"""\btone["']?\s*:""", item)
        return (f'{q}dish{q}: "{folder}/{Path(m[3]).stem}"' + ("" if has_tone else f', {q}tone{q}: "{d["tone"]}"')
                + (f", {q}tall{q}: true" if d["tall"] else ""))
    config.write_text(re.sub(r"""(["']?)\bimage\1\s*:\s*(["'])([^"']+)\2""", swap, src), "utf-8")
    return n


def check_sheet(done, path):
    cols, cell = 6, 260
    page = Image.new("RGB", (cols * cell, -(-len(done) // cols) * cell), "white")
    pen, font = ImageDraw.Draw(page), ImageFont.load_default(18)
    for i, (key, d) in enumerate(done.items()):
        x, y = i % cols * cell, i // cols * cell
        page.paste(d["tone"], (x, y, x + cell, y + cell))
        im = Image.fromarray(small(d["rgba"], cell), "RGBA")
        page.paste(im, (x, y), im)
        pen.text((x + 10, y + 8), key, fill="white" if sum(page.getpixel((x + 2, y + 2))) < 380 else "black", font=font)
    page.save(path, quality=88)


def main():
    ap = argparse.ArgumentParser(description="Cut the dishes out of a café's photos for the menu in demo/.")
    ap.add_argument("photos", type=Path, help="folder with 001.jpg, 002.jpg ... named by item code")
    ap.add_argument("out", type=Path, help="the menu's dishes/ folder")
    ap.add_argument("--config", type=Path, help="config.js to fill in: dish, tone and tall for every cut photo")
    ap.add_argument("--check", type=Path, default=Path("check.jpg"), help="where to put the picture to look over (default: check.jpg)")
    a = ap.parse_args()
    files = sorted(f for f in a.photos.iterdir() if f.suffix.lower() in PHOTO_EXT and f.stem not in NOT_DISHES)
    if not files:
        sys.exit(f"No photos in {a.photos}.")
    a.out.mkdir(parents=True, exist_ok=True)
    see, done, used, left = load_model(), {}, [], []
    for f in files:
        try:
            rgb, own = open_photo(f)
            rgba, tall = cut(rgb, find_dish(rgb, see) if own is None else own)
        except (Skip, OSError) as e:
            left.append(f"{f.name}: {e if isinstance(e, Skip) else 'the file could not be read'}. It stays an ordinary photo.")
            print(left[-1], flush=True)
            continue
        except NoModel as e:
            sys.exit(str(e))
        done[f.stem] = {"rgba": small(rgba, 520), "tone": pick_tone(rgba, used), "tall": tall}
        save(rgba, a.out, f.stem)
        print(f'{f.stem}: tone {done[f.stem]["tone"]}{", tall" if tall else ""}', flush=True)
    if done:
        check_sheet(done, a.check)
        print(f"\n{len(done)} cut out, {len(left)} left as they are. Look at {a.check} before anyone else sees the menu.")
        if a.config:
            print(f"{write_config(a.config, a.out, done)} items in {a.config} now use their cut-out picture.")


if __name__ == "__main__":
    main()
