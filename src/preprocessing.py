"""Ubah tulisan pada latar terang atau gelap menjadi citra EMNIST tegak."""
from io import BytesIO

import numpy as np
import torch
from PIL import Image, ImageOps


def prepare(blob):
    if not blob or len(blob) > 2_000_000:
        raise ValueError("Ukuran gambar tidak sesuai.")
    with Image.open(BytesIO(blob), formats=["PNG", "JPEG", "WEBP"]) as image:
        if max(image.size) > 1600:
            raise ValueError("Resolusi gambar terlalu besar.")
        rgba = ImageOps.exif_transpose(image).convert("RGBA")
        gray = Image.alpha_composite(Image.new("RGBA", rgba.size, "white"), rgba).convert("L")
    pixels = np.array(gray, dtype="float32")
    border = np.concatenate([pixels[0], pixels[-1], pixels[:, 0], pixels[:, -1]])
    bg = np.median(border)
    ink = bg - pixels if bg > 127 else pixels - bg
    peak = float(ink.max())
    if peak < 28:
        raise ValueError("Goresan belum terlihat. Coba tulis satu huruf dengan lebih jelas.")
    ink = np.clip((ink / peak - .15) / .85, 0, 1)
    rows, cols = np.where(ink > .28)
    if len(rows) < 6 or max(np.ptp(rows), np.ptp(cols)) < 4:
        raise ValueError("Goresan terlalu kecil. Coba tulis satu huruf.")
    glyph = Image.fromarray((ink * 255).astype('uint8')).crop(
        (cols.min(), rows.min(), cols.max()+1, rows.max()+1))
    scale = 22 / max(glyph.size)
    glyph = glyph.resize(tuple(max(1, round(d*scale)) for d in glyph.size), Image.Resampling.LANCZOS)
    canvas = Image.new("L", (28, 28))
    canvas.paste(glyph, ((28-glyph.width)//2, (28-glyph.height)//2))
    return torch.from_numpy(np.array(canvas)).float()[None, None] / 255
