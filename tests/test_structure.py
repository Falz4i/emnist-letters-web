"""Periksa struktur proyek tanpa mengunduh data atau menjalankan training."""

import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class ProjectTests(unittest.TestCase):
    def test_notebook(self):
        path = ROOT / "notebooks/01_training_emnist_letters.ipynb"
        notebook = json.loads(path.read_text(encoding="utf-8"))
        self.assertEqual(notebook["nbformat"], 4)
        code = [c for c in notebook["cells"] if c["cell_type"] == "code"]
        self.assertTrue(code)
        for i, cell in enumerate(code):
            compile("".join(cell["source"]), f"cell_{i}", "exec")

    def test_paths(self):
        for folder in ("assets/screenshots", "assets/graphs", "assets/gradcam",
                       "data/raw", "models", "results/figures", "results/metrics"):
            self.assertTrue((ROOT / folder).is_dir(), folder)
        for file in ("app.py", "src/preprocessing.py", "src/prediction.py", "src/gradcam.py"):
            compile((ROOT / file).read_text(encoding="utf-8"), file, "exec")
