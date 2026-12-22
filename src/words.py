import base64
from PIL import Image


def predict_letters(predictor, images):
    """Keep the target on the client and preserve the order of the boxes."""
    if not isinstance(images, list) or not 3 <= len(images) <= 5:
        raise ValueError("Gunakan 3 sampai 5 kotak huruf.")
    results = []
    for n, image in enumerate(images, 1):
        try:
            if not isinstance(image, str) or len(image) > 400_000:
                raise ValueError("Format gambar tidak sesuai.")
            results.append(predictor.predict(base64.b64decode(image, validate=True)))
        except (OSError, Image.DecompressionBombError, ValueError) as exc:
            detail = str(exc) if type(exc) is ValueError else "Gambar tidak terbaca."
            raise ValueError(f"Kotak {n} — {detail}") from exc
    return results
