"""Read one letter at a time from the original, upright EMNIST previews."""
import base64
import json
import string
from functools import lru_cache
from io import BytesIO
from pathlib import Path

import numpy as np
import torch
from PIL import Image


@lru_cache(maxsize=26)
def samples(letter):
    if not isinstance(letter, str) or len(letter) != 1 or letter not in string.ascii_uppercase:
        raise ValueError("Pilih huruf A–Z.")
    path = Path(__file__).resolve().parents[1] / "assets/gallery" / f"{letter}.json"
    return json.loads(path.read_text(encoding="ascii"))


def gallery_input(letter, index):
    if type(index) is not int or not 0 <= index < 100:
        raise ValueError("Nomor gambar tidak tersedia.")
    raw = base64.b64decode(samples(letter)[index], validate=True)
    with Image.open(BytesIO(raw)) as img:
        if img.size != (28, 28) or img.mode != "L":
            raise ValueError("Format gambar galeri tidak sesuai.")
        return torch.from_numpy(np.array(img)).float()[None, None] / 255
