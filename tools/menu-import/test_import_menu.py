"""Run: python3 -m pytest tools/menu-import"""
import io
import json
import re
import subprocess
import sys
import zipfile
from pathlib import Path

import pytest
from openpyxl import load_workbook
from PIL import Image

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
import import_menu as im  # noqa: E402

DEMO = HERE.parents[1] / "demo"
EXAMPLE = HERE / "example-la-layl.xlsx"


def config(path):
    """Run the page's settings in node, as a browser would."""
    src = path.read_text("utf-8")
    if path.suffix == ".html":
        src = re.search(r"window\.MENU_CONFIG = \{.*?\n\};\n", src, re.S)[0]
    out = subprocess.run(["node", "-e", "global.window={};eval(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(window.MENU_CONFIG))"],
                         input=src, capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def demo_items():
    return [i for c in config(DEMO / "config.js")["categories"] for i in c["items"]]


def photo_zip(path, names, sheet=None):
    with zipfile.ZipFile(path, "w") as z:
        for name, src in names.items():
            z.writestr(name, src if isinstance(src, bytes) else Path(src).read_bytes())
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


def test_example_gives_the_live_demo_menu(tmp_path):
    items = demo_items()
    names = {f"photos/{n:03d}.jpg": DEMO / i["image"] for n, i in enumerate(items, 1)}
    names |= {"photos/logo.jpg": DEMO / "images/logo.jpg", "photos/banner.jpg": DEMO / "images/banner.jpg",
              "__MACOSX/photos/._001.jpg": b"x", "photos/.DS_Store": b"x"}
    rep, _ = im.build([photo_zip(tmp_path / "all.zip", names, EXAMPLE)], tmp_path / "out")
    assert rep.fix == []
    got, want = config(tmp_path / "out/site/config.js"), config(DEMO / "config.js")
    n = 0
    for c in want["categories"]:
        c.pop("id"), c.pop("emoji")
        for i in c["items"]:
            n += 1
            i.pop("emoji")
            i.update(id=f"{n:03d}", image=f"images/{n:03d}.jpg")
    for c in got["categories"]:
        c.pop("id")
    assert got["categories"] == want["categories"]
    assert got["info"]["week"] == want["info"]["week"]
    assert got["theme"] == want["theme"]
    home = config(tmp_path / "out/site/index.html")
    assert home["theme"] == config(DEMO / "index.html")["theme"]
    assert home["tap"]["demo"] is False
    assert {"type": "whatsapp", "phone": "972500000000"} in home["tap"]["tiles"]
    for f in ("index.html", "menu.html"):
        page = (tmp_path / "out/site" / f).read_text("utf-8")
        assert "PUBLIC DEMO" not in page and "(Demo)" not in page and "עמוד לדוגמה · nfc.mk" not in page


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
    rep, _ = im.build([edited(tmp_path, {im.T_MENU: cells})], tmp_path / "out")
    assert len(rep.fix) == 1 and words in rep.fix[0]
    assert sum(len(c["items"]) for c in config(tmp_path / "out/site/config.js")["categories"]) == 17


def test_business_problems(tmp_path):
    p = edited(tmp_path, {im.T_BIZ: {"C6": None, "C10": "my page", "C13": "12", "C24": None, "E25": "כן"}})
    rep, _ = im.build([p], tmp_path / "out")
    all_ = "\n".join(rep.fix)
    for w in ("business name is missing", "instagram link", "whatsapp number", "Sunday (not filled in)", "Monday (marked closed"):
        assert w in all_
    assert "week" not in config(tmp_path / "out/site/index.html")["info"]


def test_photo_problems(tmp_path):
    buf = io.BytesIO()
    Image.new("RGB", (900, 700), "red").save(buf, "JPEG")
    ok = buf.getvalue()
    z = photo_zip(tmp_path / "p.zip", {"1.jpg": ok, "a/001.JPG": ok, "waffle.jpg": ok, "002.jpg": b"not a photo", "../../003.jpg": ok, "notes.txt": b"hi"})
    rep, _ = im.build([EXAMPLE, z], tmp_path / "out")
    all_ = "\n".join(rep.fix)
    assert "both for 001" in all_ and '"waffle.jpg" matches no item' in all_ and '"002.jpg" could not be opened' in all_
    assert sorted(f.name for f in (tmp_path / "out/site/images").iterdir()) == ["001.jpg", "003.jpg"]
    assert not (tmp_path / "003.jpg").exists()


def test_phone_photo_is_turned_and_loses_its_location(tmp_path):
    img, ex, buf = Image.new("RGB", (4000, 3000), "red"), Image.Exif(), io.BytesIO()
    ex[0x0112], ex[0x010F] = 6, "Phone"
    img.save(buf, "JPEG", exif=ex)
    im.build([EXAMPLE, photo_zip(tmp_path / "p.zip", {"001.jpg": buf.getvalue()})], tmp_path / "out")
    with Image.open(tmp_path / "out/site/images/001.jpg") as out:
        assert out.size == (750, 1000) and not out.getexif()


def test_text_from_the_sheet_cannot_add_code(tmp_path):
    evil = '</script><script>alert(1)</script>"'
    im.build([edited(tmp_path, {im.T_BIZ: {"C6": evil}, im.T_MENU: {"D6": evil}})], tmp_path / "out")
    for f in ("index.html", "menu.html", "config.js"):
        assert "<script>alert" not in (tmp_path / "out/site" / f).read_text("utf-8")
    assert config(tmp_path / "out/site/index.html")["brand"]["name"]["he"] == evil


@pytest.mark.parametrize("raw, want", [("050-123-4567", "972501234567"), ("+972 50 123 4567", "972501234567"), ("+972-050-1234567", "972501234567"), ("04-999-1234", "97249991234"), ("501234567", ""), ("050", "")])
def test_phone(raw, want):
    assert im.phone(raw, "whatsapp", im.Report()) == want


def test_live_page_can_be_listed(tmp_path):
    im.build([EXAMPLE], tmp_path / "a")
    im.build([EXAMPLE], tmp_path / "b", live=True)
    assert "noindex" in (tmp_path / "a/site/index.html").read_text("utf-8")
    assert "noindex" not in (tmp_path / "b/site/index.html").read_text("utf-8") + (tmp_path / "b/site/menu.html").read_text("utf-8")


def test_refuses_what_it_cannot_use(tmp_path):
    (tmp_path / "full").mkdir()
    (tmp_path / "full/x").write_text("keep")
    with pytest.raises(im.CannotBuild, match="not empty"):
        im.build([EXAMPLE], tmp_path / "full")
    with pytest.raises(im.CannotBuild, match="No item"):
        im.build([HERE / "client-menu-sheet-TEMPLATE.xlsx"], tmp_path / "o1")
    with pytest.raises(im.CannotBuild, match="exactly one"):
        im.build([photo_zip(tmp_path / "p.zip", {"001.jpg": b""})], tmp_path / "o2")
    (tmp_path / "bad.xlsx").write_bytes(b"nope")
    with pytest.raises(im.CannotBuild, match="could not be opened"):
        im.build([tmp_path / "bad.xlsx"], tmp_path / "o3")
