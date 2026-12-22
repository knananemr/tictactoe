"""Tests without the big model: the dish is drawn, and "seeing" it is faked."""
import re
from pathlib import Path

import cv2
import numpy as np
import pytest

import cut


def photo(shape, size=(900, 1200)):
    """A white dish on a brown table, and the mask a perfect model would give."""
    m = np.zeros(size, np.uint8)
    shape(m)
    rgb = np.where(m[..., None] > 0, np.uint8([240, 236, 230]), np.uint8([120, 84, 60]))
    return rgb, m


def plate(m):
    cv2.ellipse(m, (520, 430), (300, 207), 0, 0, 360, 255, -1)


def glass(m):
    cv2.rectangle(m, (500, 150), (700, 640), 255, -1)
    cv2.ellipse(m, (600, 640), (100, 69), 0, 0, 360, 255, -1)


def finish(shape):
    rgb, m = photo(shape)
    return cut.cut(rgb, cut.find_dish(rgb, lambda part: cv2.resize(m, part.shape[1::-1]) if part.shape == rgb.shape else m_of(m, rgb, part)))


def m_of(m, rgb, part):
    """The same place in the mask as this close-up is in the photo."""
    y = (part.__array_interface__["data"][0] - rgb.__array_interface__["data"][0]) // rgb.strides[0]
    x = (part.__array_interface__["data"][0] - rgb.__array_interface__["data"][0]) % rgb.strides[0] // 3
    return m[y:y + part.shape[0], x:x + part.shape[1]]


def test_plate_fills_its_place():
    rgba, tall = finish(plate)
    x0, y0, x1, y1 = cut.box_of(rgba[..., :3].min(2) > 200)
    assert rgba.shape == (1200, 1200, 4) and not tall
    assert abs((x1 - x0) / 1200 - 0.80) < 0.01                  # as wide as the menu allows
    assert abs((x0 + x1) / 2 / 1200 - 0.50) < 0.01              # in the middle
    assert abs((y0 + y1) / 2 / 1200 - 0.61) < 0.01              # standing at 61%


def test_nothing_of_the_table_is_left():
    rgba, _ = finish(plate)
    dish = rgba[rgba[..., 3] == 255][:, :3].astype(int)
    assert (dish.min(1) > 200).all()
    assert rgba[5, 5, 3] == 0 and rgba[-1].max() == 0


def test_shadow_falls_to_the_lower_right():
    a = finish(plate)[0][..., 3].astype(int)
    assert a[940, 1010] > 40 > a[520, 110]


def test_glass_is_tall():
    assert finish(glass)[1]


@pytest.mark.parametrize("x, side", [(150, "left"), (1100, "right")])
def test_dish_cut_off_by_the_photo(x, side):
    rgb, m = photo(lambda m: cv2.ellipse(m, (x, 430), (300, 207), 0, 0, 360, 255, -1))
    with pytest.raises(cut.Skip, match=side):
        cut.find_dish(rgb, lambda part: cv2.resize(m, part.shape[1::-1]) if part.shape == rgb.shape else m_of(m, rgb, part))


def test_empty_photo():
    with pytest.raises(cut.Skip, match="no dish"):
        cut.find_dish(np.zeros((600, 800, 3), np.uint8), lambda part: np.zeros(part.shape[:2], np.uint8))


def test_every_colour_carries_lettering():
    def light(rgb):
        r, g, b = (v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in (int(c) / 255 for c in rgb))
        return r * 0.2126 + g * 0.7152 + b * 0.0722
    js = (Path(cut.__file__).parents[2] / "menu/menu.js").read_text("utf-8")
    inks = [light(re.search(rf"{n} = \[(\d+), (\d+), (\d+)\]", js).groups()) for n in ("DARK", "PALE")]
    for t in cut.TONES:
        ground = light(int(t[i:i + 2], 16) for i in (1, 3, 5))
        assert max((max(ground, i) + 0.05) / (min(ground, i) + 0.05) for i in inks) > 5, t


def test_neighbours_get_different_colours():
    rgba, used = finish(plate)[0], []
    tones = [cut.pick_tone(rgba, used) for _ in range(6)]
    assert len(set(tones)) == 6


def test_config(tmp_path):
    f = tmp_path / "config.js"
    f.write_text('{ "id": "001", "image": "images/001.jpg", "price": 9 }, { id: "c02", image: \'images/c02.jpg\', tone: "#123456" }, { "image": "images/003.jpg" }', "utf-8")
    done = {"001": {"tone": "#BE3820", "tall": True}, "c02": {"tone": "#35509A", "tall": False}}
    assert cut.write_config(f, tmp_path / "dishes", done) == 2
    assert f.read_text("utf-8") == ('{ "id": "001", "dish": "dishes/001", "tone": "#BE3820", "tall": true, "price": 9 }, '
                                    '{ id: "c02", dish: "dishes/c02", tone: "#123456" }, { "image": "images/003.jpg" }')
