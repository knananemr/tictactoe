#!/usr/bin/env python3
"""Turn a client's filled menu sheet and photos into their website (main page + menu).

    python3 tools/menu-import/import_menu.py --out DIR sheet.xlsx photos.zip
    python3 tools/menu-import/import_menu.py --out DIR everything.zip

Inputs can be the sheet, zips, photos and folders, in any mix. The look comes from
demo/, so a design change there reaches the next import too.

Nothing is guessed. A row with something missing is left out and listed in report.md.
Exit code: 0 = complete, 1 = built, but something must be fixed, 2 = could not build.
"""
import argparse
import datetime as dt
import html
import io
import json
import re
import shutil
import sys
import zipfile
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit

from openpyxl import load_workbook
from PIL import Image, ImageOps

try:  # iPhone photos (HEIC)
    from pillow_heif import register_heif_opener
    register_heif_opener()
except ImportError:
    pass

DESIGN = Path(__file__).resolve().parents[2] / "demo"
PHOTO_EXT = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
MAX_FILE = 60 * 1024 * 1024
MAX_TOTAL = 1024 * 1024 * 1024

T_BIZ, T_CATS, T_OPTS, T_MENU = "העסק", "קטגוריות", "גדלים ותוספות", "תפריט"
MENU_HEADERS = {
    "code": "קוד", "cat": "קטגוריה", "name_he": "שם המנה בעברית", "name_en": "שם באנגלית",
    "desc_he": "תיאור קצר בעברית", "desc_en": "תיאור באנגלית", "price": "מחיר ₪",
    "status": "מצב", "badge": "תווית", "diet1": "סימון 1", "diet2": "סימון 2",
    "size1": "גודל 1", "sprice1": "מחיר 1", "size2": "גודל 2", "sprice2": "מחיר 2",
    "size3": "גודל 3", "sprice3": "מחיר 3",
    "extra1": "תוספת 1", "extra2": "תוספת 2", "extra3": "תוספת 3", "extra4": "תוספת 4",
    "ing_he": "מרכיבים בעברית", "ing_en": "מרכיבים באנגלית",
}
BIZ_LABELS = {
    "name": "שם העסק", "hint": "מה יש בתפריט", "address": "כתובת", "map": "קישור למפה",
    "instagram": "Instagram", "google": "ביקורת ב-Google", "tiktok": "TikTok", "whatsapp": "WhatsApp",
    "facebook": "Facebook", "phone": "טלפון", "website": "אתר",
    "wifi": "שם רשת Wi-Fi לאורחים", "wifipw": "סיסמת Wi-Fi לאורחים",
}
DAYS = {"ראשון": "sun", "שני": "mon", "שלישי": "tue", "רביעי": "wed", "חמישי": "thu", "שישי": "fri", "שבת": "sat"}
DAY_EN = {"sun": "Sunday", "mon": "Monday", "tue": "Tuesday", "wed": "Wednesday", "thu": "Thursday", "fri": "Friday", "sat": "Saturday"}
BADGES = {"חדש": "new", "הכי נמכר": "popular", "מומלץ": "featured"}
DIETS = {"טבעוני": "Vegan", "צמחוני": "Vegetarian", "חריף": "Spicy", "ללא גלוטן": "Gluten free", "ללא חלב": "Dairy free"}
STATUSES = {"זמין": None, "לא זמין היום": "soldOut", "מוסתר": "hidden"}
LAYOUTS = {"תמונות גדולות": None, "רשימה קצרה": "rows"}
LINK_HOSTS = {
    "instagram": ("instagram.com",), "tiktok": ("tiktok.com",), "facebook": ("facebook.com", "fb.com", "fb.me"),
    "google": ("g.page", "google.com", "google.co.il", "goo.gl", "share.google"),
    "map": ("google.com", "google.co.il", "goo.gl", "waze.com", "share.google"),
}


class CannotBuild(Exception):
    pass


class Report:
    def __init__(self):
        self.fix, self.check = [], []

    def must(self, msg):
        self.fix.append(msg)

    def note(self, msg):
        self.check.append(msg)


# ---------- reading cells ----------
def text(v):
    """Cell value as clean text ('' when empty). Drops invisible direction marks."""
    if v is None:
        return ""
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    s = re.sub("[\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]", "", str(v)).replace("\xa0", " ")
    return re.sub(r"\s+", " ", s).strip()


def price(v):
    """(number, None) or (None, problem). An empty cell is (None, None)."""
    if isinstance(v, bool):
        return None, "is not a number"
    s = text(v)
    if not s:
        return None, None
    s = re.sub(r'\s*(₪|ש"ח|ש״ח|שח)\s*', "", s)
    if not re.fullmatch(r"\d+(\.\d{1,2})?|\d+,\d{1,2}", s):
        return None, f'"{text(v)}" is not a price'
    n = float(s.replace(",", "."))
    return (int(n) if n.is_integer() else n), None


def clock(v):
    """'07:30' from a time cell or typed text; None if it is not a time."""
    if isinstance(v, (dt.time, dt.datetime)):
        return f"{v.hour:02d}:{v.minute:02d}"
    if isinstance(v, dt.timedelta):
        v = v.total_seconds() / 86400
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        if not 0 <= v <= 1:
            return None
        m = round(v * 1440) % 1440
        return f"{m // 60:02d}:{m % 60:02d}"
    m = re.fullmatch(r"(\d{1,2})[:.](\d{2})(?::\d{2})?", text(v))
    if not m or int(m[1]) > 24 or int(m[2]) > 59 or (int(m[1]) == 24 and int(m[2])):
        return None
    return f"{int(m[1]) % 24:02d}:{m[2]}"


def both(he, en):
    d = {"he": he, "en": en}
    return {k: v for k, v in d.items() if v}


def split_list(s):
    return [p.strip() for p in re.split(r"[,،;\n]", s) if p.strip()]


def link(kind, raw, rep):
    s = raw
    if kind in ("instagram", "tiktok") and re.fullmatch(r"@[\w.]+", s):
        s = f"https://www.{kind}.com/{s if kind == 'tiktok' else s[1:]}"
    elif not re.match(r"https?://", s, re.I):
        if not re.match(r"[\w-]+(\.[\w-]+)+(/|$)", s):
            rep.must(f'Business: the {kind} link "{raw}" is not a web address. The button was left out.')
            return ""
        s = "https://" + s
    try:
        host = (urlsplit(s).hostname or "").lower()
    except ValueError:
        host = ""
    if not host or re.search(r"[\s\"'<>]", s):
        rep.must(f'Business: the {kind} link "{raw}" is not a web address. The button was left out.')
        return ""
    hosts = LINK_HOSTS.get(kind)
    if hosts and not any(host == h or host.endswith("." + h) for h in hosts):
        rep.note(f"Business: the {kind} link goes to {host}. Is that right?")
    return s


def phone(raw, kind, rep):
    """Digits with the country code (Israel when it starts with 0)."""
    d = re.sub(r"\D", "", raw)
    if raw.strip().startswith("+") or d.startswith("972"):
        d = re.sub(r"^9720", "972", d)
    elif d.startswith("00"):
        d = d[2:]
    elif d.startswith("0"):
        d = "972" + d[1:]
    elif kind == "phone" and re.fullmatch(r"\*?\d{4,5}|1[78]00\d{6}", raw.replace("-", "").replace(" ", "")):
        rep.must(f'Business: "{raw}" is a short or toll-free number, which the page cannot dial yet. The button was left out.')
        return ""
    else:
        d = ""
    if not 10 <= len(d) <= 15:
        rep.must(f'Business: the {kind} number "{raw}" does not look complete. The button was left out.')
        return ""
    return d


# ---------- collecting files ----------
def collect(paths):
    """Every sheet and photo in the inputs, as (name, bytes). Zips are read in memory, never unpacked to disk."""
    sheets, photos, others, total = [], [], [], 0

    def add(name, data):
        base = PurePosixPath(name.replace("\\", "/")).name
        ext = Path(base).suffix.lower()
        if base.startswith((".", "~$")) or "__MACOSX" in name:
            return
        if ext == ".xlsx":
            sheets.append((base, data))
        elif ext in PHOTO_EXT:
            photos.append((base, data))
        else:
            others.append(base)

    for p in map(Path, paths):
        if not p.exists():
            raise CannotBuild(f"{p} was not found.")
        for f in sorted(x for x in p.rglob("*") if x.is_file()) if p.is_dir() else [p]:
            if f.suffix.lower() != ".zip":
                add(f.name, f.read_bytes())
                continue
            try:
                with zipfile.ZipFile(f) as z:
                    for i in z.infolist():
                        if i.is_dir():
                            continue
                        total += i.file_size
                        if i.file_size > MAX_FILE or total > MAX_TOTAL:
                            raise CannotBuild(f"{f.name}: {i.filename} is too big. One file can be up to 60 MB, all together up to 1 GB.")
                        add(i.filename, z.read(i))
            except (zipfile.BadZipFile, RuntimeError, NotImplementedError) as e:
                raise CannotBuild(f"{f.name} could not be opened. It may be damaged or have a password. ({e})")
    if len(sheets) != 1:
        found = ", ".join(n for n, _ in sheets) or "none"
        raise CannotBuild(f"There must be exactly one .xlsx sheet. Found: {found}.")
    return sheets[0], photos, others


# ---------- reading the sheet ----------
def header_map(ws, wanted, row=4):
    seen = {}
    for c in ws[row]:
        seen.setdefault(text(c.value).rstrip(" *"), c.column)
    missing = [h for h in wanted.values() if h not in seen]
    if missing:
        raise CannotBuild(f'Tab "{ws.title}" is missing these columns: {", ".join(missing)}. Was a heading changed?')
    return {k: seen[h] for k, h in wanted.items()}


def read_business(ws, rep):
    rows = {text(ws.cell(r, 1).value).rstrip(" *"): r for r in range(1, ws.max_row + 1) if ws.cell(r, 1).value is not None}
    missing = [l for l in [*BIZ_LABELS.values(), *DAYS] if l not in rows]
    if missing:
        raise CannotBuild(f'Tab "{ws.title}" is missing these rows: {", ".join(missing)}.')
    he = {k: text(ws.cell(rows[l], 3).value) for k, l in BIZ_LABELS.items()}
    en = {k: text(ws.cell(rows[BIZ_LABELS[k]], 4).value) for k in ("name", "hint", "address")}
    for k, what in (("name", "business name"), ("address", "address")):
        if not he[k]:
            rep.must(f"Business: the {what} is missing.")
        elif not en[k]:
            rep.note(f"Business: no English {what}. The Hebrew one shows instead.")

    tiles = []
    for k in ("instagram", "google", "tiktok", "whatsapp", "facebook", "phone", "website"):
        if not he[k]:
            continue
        if k in ("whatsapp", "phone"):
            n = phone(he[k], k, rep)
            if n:
                tiles.append({"type": k, "phone": n})
        else:
            u = link(k, he[k], rep)
            if u:
                tiles.append({"type": k, "url": u})
    if he["wifi"]:
        tiles.append({"type": "wifi", "network": he["wifi"], "password": he["wifipw"]})
        if not he["wifipw"]:
            rep.note("Business: the Wi-Fi has no password. Is it an open network?")
    elif he["wifipw"]:
        rep.must("Business: there is a Wi-Fi password but no network name. The button was left out.")
    if len(tiles) > 5:
        rep.must("Business: the page fits 5 buttons. Left out: " + ", ".join(t["type"] for t in tiles[5:]) + ".")
        tiles = tiles[:5]
    elif len(tiles) < 2:
        rep.note(f"Business: only {len(tiles)} button(s) on the main page. 2 to 5 looks best.")

    week, bad = {}, []
    for label, key in DAYS.items():
        r = rows[label]
        a, b, closed = ws.cell(r, 3).value, ws.cell(r, 4).value, text(ws.cell(r, 5).value)
        has = bool(text(a) or text(b))
        o, c = clock(a), clock(b)
        if closed == "כן" and not has:
            week[key] = "closed"
        elif closed:
            bad.append(DAY_EN[key] + " (marked closed, but also has hours)" if closed == "כן" else f'{DAY_EN[key]} ("{closed}" is not an option)')
        elif o and c and o != c:
            week[key] = f"{o}-{c}"
        elif o and c:
            bad.append(DAY_EN[key] + " (opens and closes at the same time)")
        else:
            bad.append(DAY_EN[key] + (" (not a time)" if text(a) and text(b) else " (not filled in)"))
    if bad:
        rep.must("Business: opening hours need fixing, so none are shown yet: " + ", ".join(bad) + ".")
        week = {}
    biz = {"name": both(he["name"], en["name"]), "hint": both(he["hint"], en["hint"]),
           "address": both(he["address"], en["address"]), "map": link("map", he["map"], rep) if he["map"] else "",
           "phone": he["phone"] if any(t["type"] == "phone" for t in tiles) else "", "tiles": tiles, "week": week}
    return biz


def read_categories(ws, rep):
    cols = header_map(ws, {"he": "שם בעברית", "en": "שם באנגלית", "look": "איך להציג"})
    cats = {}
    for r in range(6, 26):
        he, en, look = (text(ws.cell(r, cols[k]).value) for k in ("he", "en", "look"))
        if not he:
            if en or look:
                rep.must(f"Categories row {r}: the Hebrew name is missing.")
            continue
        if he in cats:
            rep.must(f'Categories row {r}: "{he}" appears twice. The first one was used.')
            continue
        c = {"id": f"c{len(cats) + 1}", "name": both(he, en), "items": []}
        if look and look not in LAYOUTS:
            rep.must(f'Categories: "{he}" has an unknown look, "{look}". Big photos were used.')
        elif LAYOUTS.get(look):
            c["layout"] = LAYOUTS[look]
        if not en:
            rep.note(f'Categories: "{he}" has no English name.')
        cats[he] = c
    return cats


def read_options(ws, rep):
    sizes, extras = {}, {}
    for r in range(6, 36):
        he, en = text(ws.cell(r, 1).value), text(ws.cell(r, 2).value)
        if he and r <= 15:
            sizes.setdefault(he, both(he, en))
        he, en = text(ws.cell(r, 4).value), text(ws.cell(r, 5).value)
        p, bad = price(ws.cell(r, 6).value)
        if he in extras:
            rep.must(f'Extras row {r}: "{he}" appears twice. The first one was used.')
        elif he:
            extras[he] = {"name": both(he, en), "price": p}
            if p is None:
                rep.must(f'Extras: "{he}" ' + (f"has a price problem: {bad}." if bad else "has no price. Write 0 if it is free.") + " It was left out of the menu.")
        elif en or p is not None or bad:
            rep.must(f"Extras row {r}: the Hebrew name is missing.")
    return sizes, extras


def read_menu(ws, cats, sizes, extras, rep):
    col = header_map(ws, MENU_HEADERS)
    seen_codes, seen_names, stats = {}, {}, {"filled": 0, "added": 0}
    codes_known = set()
    for r in range(6, ws.max_row + 1):
        raw = {k: ws.cell(r, c).value for k, c in col.items()}
        v = {k: text(x) for k, x in raw.items()}
        code = v["code"].zfill(3) if v["code"].isdigit() else v["code"].lower()
        if not any(x for k, x in v.items() if k != "code"):
            continue
        stats["filled"] += 1
        if code:
            codes_known.add(code)
        who = f'Item {code or "in row " + str(r)}' + (f' ({v["name_he"]})' if v["name_he"] else "")
        probs = []
        if not re.fullmatch(r"[a-z0-9_-]+", code):
            probs.append("the code is missing or not valid")
        elif code in seen_codes:
            probs.append(f"the code is already used in row {seen_codes[code]}")
        seen_codes.setdefault(code, r)
        if not v["cat"]:
            probs.append("no category")
        elif v["cat"] not in cats:
            probs.append(f'the category "{v["cat"]}" is not in the Categories tab')
        if not v["name_he"]:
            probs.append("no Hebrew name")
        main, bad = price(raw["price"])
        if bad:
            probs.append(f"price {bad}")
        got = []
        for n in "123":
            s, (p, bad) = v["size" + n], price(raw["sprice" + n])
            if bad:
                probs.append(f"price of size {n} {bad}")
            elif s and p is None:
                probs.append(f'size "{s}" has no price')
            elif p is not None and not s:
                probs.append(f"price {n} has no size next to it")
            elif s and s not in sizes:
                probs.append(f'size "{s}" is not in the Sizes tab')
            elif s:
                got.append({"name": sizes[s], "price": p})
        if main is None and not got and not probs:
            probs.append("no price")
        for k, allowed in (("status", STATUSES), ("badge", BADGES), ("diet1", DIETS), ("diet2", DIETS)):
            if v[k] and v[k] not in allowed:
                probs.append(f'"{v[k]}" is not one of the options')
        picked = [v["extra" + n] for n in "1234" if v["extra" + n]]
        probs += [f'extra "{e}" is not in the Extras tab' for e in picked if e not in extras]
        if probs:
            rep.must(f"{who}: " + "; ".join(probs) + ". Left out of the menu.")
            continue

        if got and main is not None:
            rep.note(f"{who}: has sizes and also a main price ({main}). The size prices are shown.")
        if not got and main == 0:
            rep.note(f"{who}: the price is 0. Is it free?")
        if v["name_he"] in seen_names:
            rep.note(f'{who}: the same name is also item {seen_names[v["name_he"]]}.')
        seen_names.setdefault(v["name_he"], code)
        if not v["name_en"]:
            rep.note(f"{who}: no English name. The Hebrew one shows instead.")
        if bool(v["ing_he"]) != bool(v["ing_en"]) or bool(v["desc_he"]) != bool(v["desc_en"]):
            rep.note(f"{who}: the description or ingredients are filled in one language only.")

        it = {"id": code, "price": min(s["price"] for s in got) if got else main, "name": both(v["name_he"], v["name_en"])}
        if v["desc_he"] or v["desc_en"]:
            it["desc"] = both(v["desc_he"], v["desc_en"])
        if got:
            it["sizes"] = got
        ex = [extras[e] for e in dict.fromkeys(picked) if extras[e]["price"] is not None]
        if ex:
            it["extras"] = ex
        ing = {k: split_list(v["ing_" + k]) for k in ("he", "en") if v["ing_" + k]}
        if ing:
            it["ingredients"] = ing
        tags = [BADGES[v["badge"]]] if v["badge"] and BADGES[v["badge"]] != "featured" else []
        tags += [{"he": d, "en": DIETS[d]} for d in dict.fromkeys((v["diet1"], v["diet2"])) if d]
        if tags:
            it["tags"] = tags
        if BADGES.get(v["badge"]) == "featured":
            it["featured"] = True
        if STATUSES.get(v["status"]):
            it[STATUSES[v["status"]]] = True
        cats[v["cat"]]["items"].append(it)
        stats["added"] += 1
    for he, c in cats.items():
        if not c["items"]:
            rep.note(f'Category "{he}" has no items, so it does not show.')
    return codes_known, stats


# ---------- photos ----------
def save_photo(data, dest, box):
    with Image.open(io.BytesIO(data)) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode in ("RGBA", "LA", "P"):
            im = im.convert("RGBA")
            flat = Image.new("RGB", im.size, "white")
            flat.paste(im, mask=im.getchannel("A"))
            im = flat
        im = im.convert("RGB")
        size = im.size
        im.thumbnail(box, Image.LANCZOS)
        # Saved fresh, so the phone's location data is not published with the photo.
        im.save(dest, "JPEG", quality=82, optimize=True, progressive=True)
    return size


def place_photos(photos, others, cats, codes_known, img_dir, rep):
    items = {i["id"]: i for c in cats.values() for i in c["items"]}
    brand, used = {}, {}
    for name, data in sorted(photos):
        stem = Path(name).stem.strip().lower()
        key = stem.zfill(3) if stem.isdigit() else stem
        if key not in ("logo", "banner") and key not in items:
            if key not in codes_known:
                rep.must(f'Photo "{name}" matches no item. Name it by the item code, like 001.jpg.')
            continue
        if key in used:
            rep.must(f'Photos "{used[key]}" and "{name}" are both for {key}. The first one was used.')
            continue
        box = {"logo": (480, 480), "banner": (1600, 1600)}.get(key, (1000, 1000))
        try:
            w, h = save_photo(data, img_dir / f"{key}.jpg", box)
        except Exception as e:  # any unreadable picture must not stop the import
            (img_dir / f"{key}.jpg").unlink(missing_ok=True)
            rep.must(f'Photo "{name}" could not be opened ({type(e).__name__}). Please send it again.')
            continue
        used[key] = name
        if max(w, h) < (200 if key == "logo" else 600):
            rep.note(f'Photo "{name}" is small ({w}x{h}) and may look blurry.')
        if key in ("logo", "banner"):
            brand[key] = f"images/{key}.jpg"
        else:
            items[key]["image"] = f"images/{key}.jpg"
    if others:
        rep.note("Files that were not used: " + ", ".join(sorted(others)) + ".")
    bare = [i for i in items if "image" not in items[i]]
    if bare:
        rep.note(f"{len(bare)} item(s) have no photo: " + ", ".join(bare) + ".")
    if "logo" not in brand:
        rep.note("No logo.jpg. The page shows the first letters of the name instead.")
    return brand, len([k for k in used if k in items])


# ---------- writing the site ----------
def theme_block(src):
    """The `theme: {...}` part of a demo config, copied as it is."""
    m = re.search(r'"?theme"?\s*:\s*\{', src)
    if not m:
        raise CannotBuild("The design in demo/ has changed: its theme settings were not found.")
    depth = 0
    for i in range(m.end() - 1, len(src)):
        depth += {"{": 1, "}": -1}.get(src[i], 0)
        if not depth:
            return src[m.end() - 1:i + 1]
    raise CannotBuild("The design in demo/ has changed: its theme settings could not be read.")


def config_js(data, theme):
    # "<" is escaped so no text from the sheet can end the script or add HTML.
    body = json.dumps(data, ensure_ascii=False, indent=2).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    return "window.MENU_CONFIG = " + body[:-2] + ',\n  "theme": ' + theme + "\n};\n"


def swap(src, pattern, new, what):
    out, n = re.subn(pattern, lambda _: new, src, count=1, flags=re.S)
    if n != 1:
        raise CannotBuild(f"The design in demo/ has changed: {what} was not found.")
    return out


def write_site(out, biz, cats, brand, live):
    main_src = (DESIGN / "index.html").read_text("utf-8")
    menu_src = (DESIGN / "menu.html").read_text("utf-8")
    conf_src = (DESIGN / "config.js").read_text("utf-8")
    block = r"/\*\s*\* CLIENT CONFIG.*?\*/\s*window\.MENU_CONFIG = \{.*?\n\};\n"
    found = re.search(block, main_src, re.S)
    if not found:
        raise CannotBuild("The design in demo/ has changed: the main page settings were not found.")

    b = {"name": biz["name"], **brand}
    base = {"brand": b, "languages": ["he", "en"], "defaultLang": "he"}
    contact = {"map": biz["map"]}
    info = {"address": biz["address"], **({"week": biz["week"]} if biz["week"] else {})}
    main = {**base, "tap": {"demo": False, "menuUrl": "menu.html", **({"menuHint": biz["hint"]} if biz["hint"] else {}),
                            "tiles": biz["tiles"], "contact": contact}, "info": info}
    menu = {**base, "currency": "₪", "tap": {"demo": False, "menuUrl": "index.html", "socials": [], "contact": contact},
            "info": {**info, "phone": biz["phone"]}, "categories": [c for c in cats.values() if c["items"]]}

    e = lambda s: html.escape(s, quote=True)
    he, en = biz["name"].get("he", ""), biz["name"].get("en", "")
    title = e(he or en)
    pair = e(" · ".join(x for x in (he, en) if x))
    sub = e(biz["hint"].get("he", "") or "התפריט המלא שלנו")
    og = f'<meta name="description" content="{sub}">\n<meta property="og:type" content="website">\n<meta property="og:title" content="{pair}">\n<meta property="og:description" content="{sub}">\n'

    page = swap(main_src, block, config_js(main, theme_block(found[0])), "the main page settings")
    page = swap(page, r"<!-- PUBLIC DEMO.*?-->\n", og, "the demo note")
    page = swap(page, r"<title>.*?</title>", f"<title>{title}</title>", "the main page title")
    m = swap(menu_src, r"<title>.*?</title>", f"<title>תפריט · {title}</title>", "the menu title")
    m = swap(m, r'<meta property="og:title" content=".*?">', f'<meta property="og:title" content="{pair}">', "the menu link preview")
    if live:
        page, m = (swap(p, r'\s*<meta name="robots" content="noindex">', "", "the noindex tag") for p in (page, m))
    (out / "index.html").write_text(page, "utf-8")
    (out / "menu.html").write_text(m, "utf-8")
    (out / "config.js").write_text(config_js(menu, theme_block(conf_src)), "utf-8")
    for f in ("menu.js", "menu.css"):
        shutil.copyfile(DESIGN / f, out / f)


def report_text(biz, stats, n_photos, n_cats, rep):
    name = biz["name"].get("en") or biz["name"].get("he") or "(no name)"
    lines = [f"# {name}: import report", "",
             f'{stats["added"]} of {stats["filled"]} items are in the menu, in {n_cats} categories, with {n_photos} photos.', "",
             "**Ready.**" if not rep.fix else f"**Not ready: {len(rep.fix)} thing(s) to fix.**"]
    for title, rows in (("Must be fixed", rep.fix), ("Worth a look", rep.check)):
        if rows:
            lines += ["", f"## {title}", *(f"- {r}" for r in rows)]
    return "\n".join(lines) + "\n"


def build(inputs, out, live=False):
    out = Path(out)
    if out.exists() and (not out.is_dir() or any(out.iterdir())):
        raise CannotBuild(f"{out} is not empty. Choose a new folder.")
    (sheet_name, sheet), photos, others = collect(inputs)
    try:
        wb = load_workbook(io.BytesIO(sheet), data_only=True)
    except Exception as e:  # openpyxl raises many kinds for a damaged file
        raise CannotBuild(f"{sheet_name} could not be opened ({type(e).__name__}).")
    missing = [t for t in (T_BIZ, T_CATS, T_OPTS, T_MENU) if t not in wb.sheetnames]
    if missing:
        raise CannotBuild(f'{sheet_name} is not the client menu sheet. Missing tabs: {", ".join(missing)}.')
    rep = Report()
    biz = read_business(wb[T_BIZ], rep)
    cats = read_categories(wb[T_CATS], rep)
    sizes, extras = read_options(wb[T_OPTS], rep)
    codes, stats = read_menu(wb[T_MENU], cats, sizes, extras, rep)
    if not stats["added"]:
        raise CannotBuild("No item could be added.\n" + "\n".join(f"- {m}" for m in rep.fix or ["The Menu tab is empty."]))
    # The site goes in its own folder, so the report is never uploaded with it.
    site = out / "site"
    (site / "images").mkdir(parents=True)
    brand, n_photos = place_photos(photos, others, cats, codes, site / "images", rep)
    write_site(site, biz, cats, brand, live)
    txt = report_text(biz, stats, n_photos, sum(bool(c["items"]) for c in cats.values()), rep)
    (out / "report.md").write_text(txt, "utf-8")
    return rep, txt


def main():
    ap = argparse.ArgumentParser(description="Client menu sheet + photos -> website")
    ap.add_argument("inputs", nargs="+", help="the sheet, a zip, photos or a folder")
    ap.add_argument("--out", required=True, help="a new folder: gets site/ and report.md")
    ap.add_argument("--live", action="store_true", help="for the real site: let Google list it")
    a = ap.parse_args()
    try:
        rep, txt = build(a.inputs, a.out, a.live)
    except CannotBuild as e:
        print(f"Could not build the site: {e}", file=sys.stderr)
        return 2
    print(txt)
    return 1 if rep.fix else 0


if __name__ == "__main__":
    sys.exit(main())
