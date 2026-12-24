#!/usr/bin/env python3
"""Turn a client's filled menu sheet and photos into their website (main page + menu).

    python3 tools/menu-import/import_menu.py --out DIR sheet.xlsx photos.zip
    python3 tools/menu-import/import_menu.py --out DIR everything.zip

Inputs can be the sheet, zips, photos and folders, in any mix. The look comes from
demo/, so a design change there reaches the next import too. The dishes are cut out of
their photos by tools/menu-photos.

Nothing is guessed. A row with something missing is left out and listed in report.md.
Exit code: 0 = complete, 1 = built, but something must be fixed, 2 = could not build.
"""
import argparse
import datetime as dt
import hashlib
import html
import io
import json
import re
import shutil
import sys
import zipfile
from itertools import permutations
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit

from openpyxl import load_workbook
from PIL import Image

sys.path.insert(1, str(Path(__file__).resolve().parents[1] / "menu-photos"))
import cut  # noqa: E402
import pictures  # noqa: E402

DESIGN = Path(__file__).resolve().parents[2] / "demo"
PLAIN = "#A9683A"       # the screen's colour when no dish has a photo, as in demo/menu.js
SAMPLE = {"README.md", "config.js", "index.html", "menu.html", "icon.png", "share.jpg", "dishes"}      # what belongs to the made-up café in it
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
# The menu writes "vegan" and "spicy" next to a dish by itself, but uses "vegetarian" only to filter by. It reads the English word
# "Vegetarian" as that same mark and shows nothing, so the label for it has another word.
MARKS = {"טבעוני": "vegan", "צמחוני": "vegetarian", "חריף": "spicy"}
LABELS = {"צמחוני": "Veggie", "ללא גלוטן": "Gluten free", "ללא חלב": "Dairy free"}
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
        self.fix, self.check, self.lists = [], [], {}

    def must(self, msg):
        self.fix.append(msg)

    def note(self, msg):
        self.check.append(msg)

    def add(self, what, who):
        """For a remark that fits many items: they share one line."""
        self.lists.setdefault(what, []).append(who)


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
    """The number with its country code (Israel when it starts with 0). A toll-free 1-800 number stays as it is."""
    d = re.sub(r"\D", "", raw)
    if kind == "phone" and re.fullmatch(r"1[78]00\d{6}", d):
        return d
    if kind == "phone" and re.fullmatch(r"\*?\d{4,5}", re.sub(r"[\s-]", "", raw)):
        rep.must(f'Business: "{raw}" is a short number. An iPhone does not call those from a web page, so the button was left out. Is there a full number?')
        return ""
    if raw.strip().startswith("+") or d.startswith("972"):
        d = re.sub(r"^9720", "972", d)
    elif d.startswith("00"):
        d = d[2:]
    elif d.startswith("0"):
        d = "972" + d[1:]
    else:
        d = ""
    if not 10 <= len(d) <= 15:
        rep.must(f'Business: the {kind} number "{raw}" does not look complete. The button was left out.')
        return ""
    return "+" + d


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
    if he["wifi"]:
        tiles.append({"type": "wifi", "network": he["wifi"], "password": he["wifipw"]})
        if not he["wifipw"]:
            rep.note("Business: the Wi-Fi has no password. Is it an open network?")
    elif he["wifipw"]:
        rep.must("Business: there is a Wi-Fi password but no network name. The button was left out.")
    for k in ("google", "instagram", "tiktok", "whatsapp", "facebook", "phone", "website"):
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
    for k, what in (("wifi", "guest Wi-Fi"), ("google", "Google review link")):
        if not he[k]:
            rep.note(f"Business: no {what}. It would get one of the two large buttons on the main page.")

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
           "tiles": tiles, "week": week}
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
            rep.add("Categories without an English name (the Hebrew one shows instead)", he)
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
        for k, allowed in (("status", STATUSES), ("badge", BADGES), ("diet1", {**MARKS, **LABELS}), ("diet2", {**MARKS, **LABELS})):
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
            rep.add("Items without an English name (the Hebrew one shows instead)", code)
        elif bool(v["ing_he"]) != bool(v["ing_en"]) or bool(v["desc_he"]) != bool(v["desc_en"]):
            rep.add("Items with a description or ingredients in one language only", code)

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
        tags = []
        if v["badge"] == "מומלץ":
            it["featured"] = True
            tags.append({"he": "מומלץ", "en": "Recommended"})
        elif v["badge"]:
            tags.append(BADGES[v["badge"]])
        for d in dict.fromkeys((v["diet1"], v["diet2"])):
            if d in MARKS:
                it[MARKS[d]] = True
            if d in LABELS:
                tags.append({"he": d, "en": LABELS[d]})
        if tags:
            it["tags"] = tags
        if STATUSES.get(v["status"]):
            it[STATUSES[v["status"]]] = True
        cats[v["cat"]]["items"].append(it)
        stats["added"] += 1
    for he, c in cats.items():
        if not c["items"]:
            rep.note(f'Category "{he}" has no items, so it does not show.')
    return codes_known, stats


# ---------- photos ----------
def place_photos(photos, others, items, codes_known, stay_round, see, site, rep):
    """Gives every item its picture. Returns what each dish looks like (to choose its colour by), and the logo and banner."""
    looks, brand, used = {}, {}, {}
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
        try:
            rgb, own = cut.open_photo(io.BytesIO(data))
        except Exception as e:  # any unreadable picture must not stop the import
            rep.must(f'Photo "{name}" could not be opened ({type(e).__name__}). Please send it again.')
            continue
        used[key] = name
        h, w = rgb.shape[:2]
        if max(w, h) < {"logo": 200, "banner": 1200}.get(key, 600):
            rep.add("Small photos, which may look blurry", f"{name} ({w}x{h})")
        if key in ("logo", "banner"):
            brand[key] = rgb
            continue
        # Pictures are always saved fresh, so the phone's location data is not published with them.
        try:
            if stay_round & {key, "all"}:
                raise cut.Skip("")
            rgba, tall = cut.cut(rgb, cut.find_dish(rgb, see) if own is None else own)
            cut.save(rgba, site / "dishes", key)
            items[key].update({"dish": f"dishes/{key}", **({"tall": True} if tall else {})})
            looks[key] = cut.small(rgba, 520)
        except cut.Skip as e:
            square = cut.round_photo(rgb, e.box)
            Image.fromarray(square).save(site / "images" / f"{key}.webp", quality=82, method=6)
            items[key]["image"] = f"images/{key}.webp"
            looks[key] = pictures.as_plate(square)
            if str(e):
                rep.add("Shown as round photos", f"{name} ({e})")
        print(f'{name}: {"cut out" if "dish" in items[key] else "a round photo"}', flush=True)
    for name in sorted(others):
        rep.add("Files that were not used", name)
    for i in items:
        if i not in looks:
            rep.add("Items without a photo", i)
    return looks, brand


def set_table(cats):
    """
    The dishes for the round table, the front one first. Seven is what fits.
    What the café recommends comes first, then what is new, then the rest: always from the category that has the fewest there, so it is never a table of coffees.
    A dish that was cut out of its photo stands better than a round photo.
    """
    kind = {i["id"]: c for c in cats.values() for i in c["items"]}
    there = [i for c in sorted(cats.values(), key=lambda c: "layout" in c) for i in c["items"] if "dish" in i or "image" in i]      # plates before cups
    there = [i for i in there if "soldOut" not in i and "hidden" not in i]
    liked = lambda i: "featured" in i or "popular" in i.get("tags", [])
    picks = []
    for wanted in (liked, lambda i: "new" in i.get("tags", []), lambda i: "dish" in i, lambda i: True):
        while len(picks) < 7 and (rest := [i for i in there if wanted(i) and i not in picks]):
            picks.append(min(rest, key=lambda i: sum(kind[p["id"]] is kind[i["id"]] for p in picks)))
    if len(picks) < 3:      # the menu then opens without a table
        return []
    front = max(picks, key=lambda i: ("layout" not in kind[i["id"]], liked(i), "dish" in i))      # a large plate, not a cup

    def same(order):
        """How many dishes stand next to one of their own kind."""
        return sum((kind[a["id"]] is kind[b["id"]]) + 0.5 * ("tall" in a and "tall" in b) for a, b in zip(order, order[1:] + order[:1]))
    return min(([front, *p] for p in permutations([i for i in picks if i is not front])), key=same)


def tidy_lists(cats, rep):
    """A short list stands three next to each other, each under its photo. With many photos missing it looks torn, so it becomes the ordinary list."""
    for he, c in cats.items():
        shown = [i for i in c["items"] if "hidden" not in i]
        with_photo = sum("dish" in i or "image" in i for i in shown)
        if "layout" in c and 0 < with_photo < 0.75 * len(shown):
            del c["layout"]
            rep.add("Short lists shown as an ordinary list until more of their items have a photo", he)


def colour(ring, items, looks):
    """A screen colour for every dish with a photo. The table comes first, so that neighbours on it get different ones."""
    used = []
    for i in dict.fromkeys([i["id"] for i in ring] + [i for i in items if i in looks]):
        items[i]["tone"] = cut.pick_tone(looks[i], used)


# ---------- writing the site ----------
def swap(src, pattern, new, what):
    out, n = re.subn(pattern, lambda _: new, src, flags=re.S)
    if n != 1:
        raise CannotBuild(f"The design in demo/ has changed: {what} was not found.")
    return out


def page(file, biz, tone, live, version):
    """index.html or menu.html of the demo, with this business in it instead of the made-up café."""
    e = lambda s: html.escape(s, quote=True)
    names = list(dict.fromkeys(n for n in (biz["name"].get("he"), biz["name"].get("en")) if n))
    about = e(biz["hint"].get("he") or "התפריט, הקישורים ושעות הפתיחה במקום אחד")
    out = (DESIGN / file).read_text("utf-8")
    out = swap(out, "<title>.*?</title>", f"<title>{e(names[0]) if names else ''}</title>", "the title")
    out = swap(out, '<meta name="description" content=".*?">', f'<meta name="description" content="{about}">', "the description")
    out = swap(out, '<meta name="theme-color" content=".*?">', f'<meta name="theme-color" content="{tone}">', "the browser's colour")
    out = swap(out, '<meta property="og:title" content=".*?">', f'<meta property="og:title" content="{e(" · ".join(names))}">', "the title for shared links")
    out = swap(out, '<meta property="og:description" content=".*?">', f'<meta property="og:description" content="{about}">', "the text for shared links")
    out = swap(out, '<meta property="og:image" content=".*?">\n', f'<meta property="og:image" content="{e(live)}share.jpg">\n' if live else "", "the picture for shared links")
    if live:
        out = swap(out, '<meta name="robots" content="noindex">\n', "", "the noindex tag")
    out, n = re.subn(r'((?:href|src)="[\w-]+\.(?:css|js))\?\d+"', rf'\1?{version}"', out)
    if not n:
        raise CannotBuild('The design in demo/ has changed: the numbers after "?" were not found.')
    return out


def config_js(biz, cats, ring):
    info = {k: biz[k] for k in ("address", "week") if biz[k]}
    data = {
        "brand": {"name": biz["name"]}, "languages": ["he", "en"], "defaultLang": "he", "staffLang": "he", "currency": "₪",
        **({"ring": {"day": [i["id"] for i in ring]}} if ring else {}),
        "info": {**({"about": biz["hint"]} if biz["hint"] else {}), **info},
        "tap": {"tiles": biz["tiles"], **({"contact": {"map": biz["map"]}} if biz["map"] else {})},
        "categories": [c for c in cats.values() if c["items"]],
    }
    # "<" is escaped so no text from the sheet can end the script or add HTML.
    body = json.dumps(data, ensure_ascii=False, indent=2).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    return ("/* Made from the café's menu sheet by tools/menu-import. What else can stand here is explained in demo/README.md */\n"
            f"window.MENU_CONFIG = {body};\n")


def write_site(site, biz, cats, ring, brand, live):
    for f in DESIGN.iterdir():
        if f.is_dir() and f.name not in SAMPLE:
            shutil.copytree(f, site / f.name)
        elif f.name not in SAMPLE and not f.name.startswith("."):
            shutil.copyfile(f, site / f.name)
    (site / "config.js").write_text(config_js(biz, cats, ring), "utf-8")
    front = ring[0] if ring else next((i for c in cats.values() for i in c["items"] if "tone" in i), None)
    tone, dish = front["tone"] if front else PLAIN, pictures.dish_picture(site, front)
    pictures.save_icon(site / "icon.png", dish, tone, brand.get("logo"))
    pictures.save_share(site / "share.jpg", dish, tone, brand.get("banner"))
    # Phones and web hosts keep files for a while. The mark after "?" is new whenever something changed, so old and new never mix.
    code = b"".join(f.read_bytes() for f in sorted(site.iterdir()) if f.suffix in (".js", ".css"))
    for f in ("index.html", "menu.html"):
        (site / f).write_text(page(f, biz, tone, live, hashlib.sha256(code).hexdigest()[:6]), "utf-8")
    for f in ("dishes", "images"):
        if not any((site / f).iterdir()):
            (site / f).rmdir()


def report_text(biz, cats, stats, ring, looks, cuts, rep):
    name = biz["name"].get("en") or biz["name"].get("he") or "(no name)"
    called = lambda i: i["name"].get("en") or i["name"]["he"]
    lines = [f"# {name}: import report", "",
             f'{stats["added"]} of {stats["filled"]} items are in the menu, in {sum(bool(c["items"]) for c in cats.values())} categories, with {len(looks)} photos.', "",
             "**Ready.**" if not rep.fix else f"**Not ready: {len(rep.fix)} thing(s) to fix.**"]
    if cuts:
        lines += ["", f"Look at check.jpg first: {cuts} dishes were cut out of their photos by a program. One that came out badly can stay a round photo: import again with `--round` and its code."]
    if ring:
        lines += ["", "On the round table, the front one first: " + ", ".join(called(i) for i in ring) + "."]
    for title, rows in (("Must be fixed", rep.fix), ("Worth a look", rep.check + [f"{what}: {', '.join(who)}." for what, who in rep.lists.items()])):
        if rows:
            lines += ["", f"## {title}", *(f"- {r}" for r in rows)]
    return "\n".join(lines) + "\n"


def build(inputs, out, live="", stay_round=(), see=None):
    out = Path(out)
    if out.exists() and (not out.is_dir() or any(out.iterdir())):
        raise CannotBuild(f"{out} is not empty. Choose a new folder.")
    if live and not re.fullmatch(r"https?://[^\s/\"'<>]+(/[^\s\"'<>]*)?", live):
        raise CannotBuild(f"{live} is not a web address. It looks like https://example.com/cafe/")
    live = live and re.sub(r"[^/]+\.html$", "", live).rstrip("/") + "/"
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
    stay_round = {c.zfill(3) if c.isdigit() else c.lower() for c in stay_round}
    if wrong := sorted(stay_round - codes - {"all"}):
        raise CannotBuild(f'--round: no item has the code {", ".join(wrong)}.')
    for f in ("index.html", "menu.html"):       # a changed design shows now, not after all the photos were cut
        page(f, biz, PLAIN, live, "")
    # The site goes in its own folder, so the report is never uploaded with it.
    site = out / "site"
    for f in ("dishes", "images"):
        (site / f).mkdir(parents=True)
    items = {i["id"]: i for c in cats.values() for i in c["items"]}
    try:
        looks, brand = place_photos(photos, others, items, codes, stay_round, see or cut.load_model(), site, rep)
    except cut.NoModel as e:
        shutil.rmtree(site)
        raise CannotBuild(f"{e} With --round all it is not needed: every photo then stays a round photo.")
    ring = set_table(cats)
    tidy_lists(cats, rep)
    colour(ring, items, looks)
    write_site(site, biz, cats, ring, brand, live)
    done = {i: {"rgba": looks[i], "tone": items[i]["tone"]} for i in sorted(looks) if "dish" in items[i]}
    if done:
        cut.check_sheet(done, out / "check.jpg")
    txt = report_text(biz, cats, stats, ring, looks, len(done), rep)
    (out / "report.md").write_text(txt, "utf-8")
    return rep, txt


def main():
    ap = argparse.ArgumentParser(description="Client menu sheet + photos -> website")
    ap.add_argument("inputs", nargs="+", help="the sheet, a zip, photos or a folder")
    ap.add_argument("--out", required=True, help="a new folder: gets site/, report.md and check.jpg")
    ap.add_argument("--round", default="", metavar="CODES", help="items whose photo stays a round photo, like 004,012, or: all")
    ap.add_argument("--live", default="", metavar="ADDRESS", help="for the real site, its address: lets Google list it and gives the shared link a picture")
    a = ap.parse_args()
    try:
        rep, txt = build(a.inputs, a.out, a.live, split_list(a.round))
    except CannotBuild as e:
        print(f"Could not build the site: {e}", file=sys.stderr)
        return 2
    print("\n" + txt)
    return 1 if rep.fix else 0


if __name__ == "__main__":
    sys.exit(main())
