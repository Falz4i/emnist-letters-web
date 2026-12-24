import base64
import csv
from io import BytesIO
import json
from pathlib import Path
import string
import unittest

from PIL import Image

METRICS = Path(__file__).resolve().parents[1] / "results/metrics"


def read_csv(name):
    with (METRICS / (name + ".csv")).open() as f:
        return list(csv.DictReader(f))


class ObservatoryTests(unittest.TestCase):
    def test_summary_and_examples(self):
        errors = json.loads((METRICS / "mistakes.json").read_text())
        letters = string.ascii_uppercase
        for row in read_csv("perbandingan"):
            model = row["model"]
            matrix = read_csv(model + "_confusion")
            self.assertEqual([r[""] for r in matrix], list(letters))
            for r in matrix:
                self.assertEqual(sum(int(r[c]) for c in letters), 800)
            hits = sum(int(r[c]) for r, c in zip(matrix, letters))
            self.assertAlmostEqual(hits / 20800, float(row["accuracy"]))
            history = read_csv(model + "_history")
            self.assertEqual([int(h["epoch"]) for h in history], list(range(1, 13)))
            best = max(history, key=lambda h: float(h["val_f1"]))
            self.assertEqual(row["epoch"], best["epoch"])
            self.assertAlmostEqual(float(row["val_f1"]), float(best["val_f1"]))
            for r in matrix:
                wrong = [c for c in letters if c != r[""] and int(r[c])]
                top = sorted(wrong, key=lambda c: -int(r[c]))[:3]
                cases = [e for e in errors[model] if e["actual"] == r[""]]
                self.assertEqual([e["predicted"] for e in cases], top)
                for e in cases:
                    self.assertTrue(0 <= e["index"] < 20800)
                    self.assertTrue(0 < e["score"] <= 1)
                    with Image.open(BytesIO(base64.b64decode(e["png"], validate=True))) as img:
                        self.assertEqual(img.size, (28, 28))
                        img.verify()
