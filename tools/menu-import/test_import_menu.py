"""Run: python3 -m pytest tools/menu-import (needs node). The photos are drawn, and finding the dish in them is faked, so no model is needed."""
import io
import json
import re
import subprocess
import sys
import zipfile
from pathlib import Path

import cv2
import numpy as np
import pytest
from openpyxl import load_workbook
from PIL import Image

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
import import_menu as im  # noqa: E402
import cut  # noqa: E402  from tools/menu-photos, where import_menu looks for it

DEMO = HERE.parents[1] / "demo"
EXAMPLE = HERE / "example-la-layl.xlsx"


def see(rgb):
    """Stands in for the model: the drawn plates are white, the drawn tables brown."""
    return np.where(rgb.min(2) > 150, 255, 0).astype(np.uint8)


def photo(x=600, kind="JPEG", **more):
    """A white plate on a brown table, as the file a client sends. `x`: how far the plate is from the left."""
    rgb = np.full((900, 1200, 3), (120, 84, 60), np.uint8)
    cv2.ellipse(rgb, (x, 450), (300, 207), 0, 0, 360, (240, 236, 230), -1)
    im_, buf = Image.fromarray(rgb), io.BytesIO()
    if kind == "PNG":       # the client removed the background already
        im_.putalpha(Image.fromarray(see(rgb)))
    im_.save(buf, kind, **more)
    return buf.getvalue()


def zipped(path, files, sheet=None):
    with zipfile.ZipFile(path, "w") as z:
        for name, data in files.items():
            z.writestr(name, data)
        if sheet:
            z.write(sheet, "my menu.xlsx")
    return path


def edited(tmp_path, changes):
    wb = load_workbook(EXAMPLE)
    for tab, cells in changes.items():
        for ref, v in cells.items():
            wb[tab][ref] = v
    p = tmp_path / "sheet.xlsx"
    wb.save(p)
    return p


def config(path):
    """The page's settings, read by node the way a browser reads them."""
    out = subprocess.run(["node", "-e", "global.window={};eval(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(window.MENU_CONFIG))"],
                         input=path.read_text("utf-8"), capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def built(tmp_path, *inputs, **how):
    rep, _ = im.build(inputs, tmp_path / "out", see=see, **how)
    return rep, config(tmp_path / "out/site/config.js")


def items_of(settings):
    return {i["id"]: i for c in settings["categories"] for i in c["items"]}


# ---------- the whole way ----------
def test_example_gives_the_menu_of_the_live_cafe(tmp_path):
    files = {f"photos/{n:03d}.jpg": photo() for n in range(1, 19)} | {"__MACOSX/photos/._001.jpg": b"x", "photos/.DS_Store": b"x"}
    rep, got = built(tmp_path, zipped(tmp_path / "all.zip", files, EXAMPLE))
    want = config(DEMO / "config.js")
    assert rep.fix == []
    he_en = lambda names: {k: names[k] for k in ("he", "en")}
    mine = [(i["name"], i["price"], [(s["name"], s["price"]) for s in i.get("sizes", [])], i.get("soldOut")) for i in items_of(got).values()]
    live = [(he_en(i["name"]), i["price"], [(he_en(s["name"]), s["price"]) for s in i.get("sizes", [])], i.get("soldOut")) for i in items_of(want).values()]
    assert mine == live
    assert [c.get("layout") for c in got["categories"]] == [c.get("layout") for c in want["categories"]]
    assert got["info"]["week"] == want["info"]["week"]
    assert {"type": "whatsapp", "phone": "+972500000000"} in got["tap"]["tiles"]
    assert len(got["ring"]["day"]) == 7


def test_site_is_whole_and_holds_nothing_of_the_made_up_cafe(tmp_path):
    p = edited(tmp_path, {im.T_BIZ: {"C6": "קפה אחר", "D6": "Another Café", "C7": "עוגות", "D7": "Cakes", "C17": "Guests"}})
    _, got = built(tmp_path, zipped(tmp_path / "p.zip", {f"{n:03d}.jpg": photo() for n in range(1, 9)}), p)
    site = tmp_path / "out/site"
    needed = {x for f in ("index.html", "menu.html") for x in re.findall(r'(?:href|src)="([\w./-]+)', (site / f).read_text("utf-8"))}
    needed |= {x for part in re.findall(r"var (?:SHELL|FRONT) = \[(.*?)\]", (site / "sw.js").read_text("utf-8"), re.S) for x in re.findall(r'"([\w./-]+)"', part)}
    needed |= {i["dish"] + end for i in items_of(got).values() if "dish" in i for end in ("-s.webp", "-l.webp")} | {"share.jpg"}
    assert len(needed) > 30 and [x for x in needed if not (site / x).exists()] == []
    assert len(list((site / "dishes").iterdir())) == 16 and not (site / "README.md").exists()
    for f in site.glob("*.*"):
        if f.suffix in (".html", ".js", ".css"):
            assert not re.search("Layl|לייל", f.read_text("utf-8")), f.name
    page = (site / "index.html").read_text("utf-8")
    assert "<title>קפה אחר</title>" in page and 'content="קפה אחר · Another Café"' in page and 'content="עוגות"' in page
    assert got["ring"]["day"][0] in items_of(got) and items_of(got)[got["ring"]["day"][0]]["tone"] in page


def test_a_change_gives_both_pages_a_new_mark(tmp_path):
    marks = []
    for n, price in enumerate((9, 9, 10)):
        im.build([edited(tmp_path, {im.T_MENU: {"H6": price}})], tmp_path / f"o{n}", see=see)
        found = {m for f in ("index.html", "menu.html") for m in re.findall(r'\.(?:js|css)\?(\w+)"', (tmp_path / f"o{n}/site" / f).read_text("utf-8"))}
        assert len(found) == 1
        marks.append(found)
    assert marks[0] == marks[1] != marks[2]


def test_live_address(tmp_path):
    im.build([EXAMPLE], tmp_path / "a", see=see)
    im.build([EXAMPLE], tmp_path / "b", see=see, live="https://example.com/cafe/index.html")
    for f in ("index.html", "menu.html"):
        hidden, live = ((tmp_path / d / "site" / f).read_text("utf-8") for d in "ab")
        assert "noindex" in hidden and "og:image" not in hidden
        assert "noindex" not in live and 'content="https://example.com/cafe/share.jpg"' in live
    with pytest.raises(im.CannotBuild, match="not a web address"):
        im.build([EXAMPLE], tmp_path / "c", see=see, live="example")


# ---------- the sheet ----------
@pytest.mark.parametrize("cells, words", [
    ({"C6": None}, "no category"),
    ({"C6": "תה"}, "not in the Categories tab"),
    ({"D6": None}, "no Hebrew name"),
    ({"H6": None}, "no price"),
    ({"H6": "בערך 9"}, "is not a price"),
    ({"H6": -4}, "is not a price"),
    ({"M6": "קטן"}, "has no price"),
    ({"N6": 5}, "no size next to it"),
    ({"M6": "ענק", "N6": 5}, "not in the Sizes tab"),
    ({"S6": "קצפת"}, "not in the Extras tab"),
    ({"A6": "002", "A7": "002"}, "already used"),
    ({"J6": "מבצע"}, "not one of the options"),
])
def test_a_bad_row_is_left_out_and_named(tmp_path, cells, words):
    rep, got = built(tmp_path, edited(tmp_path, {im.T_MENU: cells}))
    assert len(rep.fix) == 1 and words in rep.fix[0]
    assert len(items_of(got)) == 17


def test_business_problems(tmp_path):
    rep, got = built(tmp_path, edited(tmp_path, {im.T_BIZ: {"C6": None, "C10": "my page", "C13": "12", "C24": None, "E25": "כן"}}))
    all_ = "\n".join(rep.fix)
    for w in ("business name is missing", "instagram link", "whatsapp number", "Sunday (not filled in)", "Monday (marked closed"):
        assert w in all_
    assert "week" not in got["info"] and [t["type"] for t in got["tap"]["tiles"]] == ["wifi"]


def test_marks_and_badges(tmp_path):
    _, got = built(tmp_path, edited(tmp_path, {im.T_MENU: {"J6": "מומלץ", "K6": "טבעוני", "L6": "חריף", "J7": None, "K7": "צמחוני", "L7": "ללא גלוטן"}}))
    a, b = items_of(got)["001"], items_of(got)["002"]
    assert a["featured"] and a["vegan"] and a["spicy"] and [t["en"] for t in a["tags"]] == ["Recommended"]
    assert b["vegetarian"] and "featured" not in b and [t["he"] for t in b["tags"]] == ["צמחוני", "ללא גלוטן"]
    # the menu keeps these words to itself, so a mark that has to be seen needs another one
    old = re.search(r"var OLD_TAGS = \{(.*?)\};", (DEMO / "menu.js").read_text("utf-8"))[1]
    assert '"vegetarian"' in old and not set(re.findall(r'"([\w ]+)":', old)) - {"gluten free", "dairy free"} & {v.lower() for v in im.LABELS.values()}


def test_missing_english_is_one_line(tmp_path):
    rep, _ = built(tmp_path, edited(tmp_path, {im.T_MENU: {f"E{r}": None for r in range(6, 24)}}))
    assert rep.fix == [] and len(rep.lists["Items without an English name (the Hebrew one shows instead)"]) == 18
    assert (tmp_path / "out/report.md").read_text("utf-8").count("English") == 1


@pytest.mark.parametrize("raw, want", [("050-123-4567", "+972501234567"), ("+972 50 123 4567", "+972501234567"), ("+972-050-1234567", "+972501234567"), ("04-999-1234", "+97249991234"),
                                       ("00972501234567", "+972501234567"), ("+44 20 7946 0958", "+442079460958"), ("501234567", ""), ("050", "")])
def test_phone(raw, want):
    assert im.phone(raw, "whatsapp", im.Report()) == want


def test_short_numbers():
    rep = im.Report()
    assert im.phone("1-800-123-456", "phone", rep) == "1800123456" and rep.fix == []
    assert im.phone("*2345", "phone", rep) == "" and "short number" in rep.fix[0]


def test_text_from_the_sheet_cannot_add_code(tmp_path):
    evil = '</script><script>alert(1)</script>"'
    _, got = built(tmp_path, edited(tmp_path, {im.T_BIZ: {"C6": evil, "C7": evil}, im.T_MENU: {"D6": evil}}))
    for f in ("index.html", "menu.html", "config.js"):
        assert "<script>alert" not in (tmp_path / "out/site" / f).read_text("utf-8")
    assert got["brand"]["name"]["he"] == evil


# ---------- photos ----------
def test_photo_problems(tmp_path):
    ok = photo()
    z = zipped(tmp_path / "p.zip", {"1.jpg": ok, "a/001.JPG": ok, "waffle.jpg": ok, "002.jpg": b"not a photo", "../../003.jpg": ok, "notes.txt": b"hi"})
    rep, _ = built(tmp_path, EXAMPLE, z)
    all_ = "\n".join(rep.fix)
    assert "both for 001" in all_ and '"waffle.jpg" matches no item' in all_ and '"002.jpg" could not be opened' in all_
    assert rep.lists["Files that were not used"] == ["notes.txt"]
    assert sorted(f.name for f in (tmp_path / "out/site/dishes").iterdir()) == ["001-l.webp", "001-s.webp", "003-l.webp", "003-s.webp"]
    assert not (tmp_path / "out/site/images").exists() and not (tmp_path / "003.jpg").exists()


def test_a_dish_that_cannot_be_cut_out_stays_a_round_photo(tmp_path):
    z = zipped(tmp_path / "p.zip", {"001.jpg": photo(), "002.jpg": photo(x=150), "003.jpg": photo()})
    rep, got = built(tmp_path, EXAMPLE, z, stay_round=["3"])
    a, b, c = (items_of(got)[i] for i in ("001", "002", "003"))
    assert a["dish"] == "dishes/001" and b["image"] == "images/002.webp" and c["image"] == "images/003.webp"
    assert rep.fix == [] and rep.lists["Shown as round photos"] == ["002.jpg (the dish is cut off at the left edge of the photo)"]
    assert (tmp_path / "out/check.jpg").exists()
    with pytest.raises(im.CannotBuild, match="044"):
        im.build([EXAMPLE], tmp_path / "o2", see=see, stay_round=["44"])


def test_a_photo_without_a_background_is_used_as_it_is(tmp_path):
    def blind(rgb):
        raise AssertionError("nothing to look for")
    im.build([EXAMPLE, zipped(tmp_path / "p.zip", {"001.png": photo(kind="PNG")})], tmp_path / "out", see=blind)
    assert items_of(config(tmp_path / "out/site/config.js"))["001"]["dish"] == "dishes/001"


def test_pictures_lose_the_place_they_were_taken(tmp_path):
    ex = Image.Exif()
    ex[0x010F] = "Phone"
    ex.get_ifd(0x8825)[1] = "N"
    files = {f"{n}.jpg": photo(exif=ex) for n in ("001", "002", "logo", "banner")}
    built(tmp_path, EXAMPLE, zipped(tmp_path / "p.zip", files), stay_round=["002"])
    pictures = [f for f in (tmp_path / "out/site").rglob("*") if f.suffix in (".webp", ".jpg", ".png")]
    assert len(pictures) == 5
    for f in pictures:
        with Image.open(f) as p:
            assert not p.getexif() and "Phone" not in str(p.info), f.name


def test_without_the_model_nothing_is_left_behind(tmp_path):
    def far_away(rgb):
        raise cut.NoModel("It could not be fetched.")
    z = zipped(tmp_path / "p.zip", {"001.jpg": photo()})
    with pytest.raises(im.CannotBuild, match="--round all"):
        im.build([EXAMPLE, z], tmp_path / "out", see=far_away)
    im.build([EXAMPLE, z], tmp_path / "out", see=far_away, stay_round=["all"])       # the same folder is free again


# ---------- the round table ----------
def table(**kinds):
    """The table for these categories. Each dish is written as its marks and its name: "* " recommended, "- " sold out, "~ " only a round photo."""
    cats = {k: {**({"layout": "rows"} if k == "cups" else {}), "items": [
        {"id": d.split()[-1], **({"image": "x"} if "~" in d else {"dish": "x"}), **({"featured": True} if "*" in d else {}), **({"soldOut": True} if "-" in d else {})} for d in v]} for k, v in kinds.items()}
    return [i["id"] for i in im.set_table(cats)]


def test_table_has_something_of_everything():
    got = table(cups=[f"c{n}" for n in range(9)], food=["f1", "f2", "- f3"], cakes=["* k1", "k2"])
    assert len(got) == 7 and got[0] == "k1" and {"f1", "f2", "k2"} <= set(got) and "f3" not in got
    kinds = [i[0] for i in got]
    assert sum(a == b for a, b in zip(kinds, kinds[1:] + kinds[:1])) == 0


def test_table_puts_a_plate_in_front_and_cut_dishes_first():
    got = table(cups=["* c1", "c2"], food=["~ f1", "~ f2", "f3"])
    assert got[0] == "f3" and set(got) == {"c1", "c2", "f1", "f2", "f3"}


def test_no_table_for_two_dishes():
    assert table(food=["f1", "f2"]) == []


@pytest.mark.parametrize("photos, tidy", [(0, True), (3, False), (5, True), (6, True)])
def test_short_list_needs_most_of_its_photos(photos, tidy):
    cats, rep = {"קפה": {"layout": "rows", "items": [{"id": str(n), **({"dish": "x"} if n < photos else {})} for n in range(6)]}}, im.Report()
    im.tidy_lists(cats, rep)
    assert ("layout" in cats["קפה"]) is tidy and bool(rep.lists) is not tidy


# ---------- what it refuses ----------
def test_refuses_what_it_cannot_use(tmp_path):
    (tmp_path / "full").mkdir()
    (tmp_path / "full/x").write_text("keep")
    with pytest.raises(im.CannotBuild, match="not empty"):
        im.build([EXAMPLE], tmp_path / "full")
    with pytest.raises(im.CannotBuild, match="No item"):
        im.build([HERE / "client-menu-sheet-TEMPLATE.xlsx"], tmp_path / "o1")
    with pytest.raises(im.CannotBuild, match="exactly one"):
        im.build([zipped(tmp_path / "p.zip", {"001.jpg": b""})], tmp_path / "o2")
    (tmp_path / "bad.xlsx").write_bytes(b"nope")
    with pytest.raises(im.CannotBuild, match="could not be opened"):
        im.build([tmp_path / "bad.xlsx"], tmp_path / "o3")
