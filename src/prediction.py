"""Inferensi lokal dengan kedua checkpoint terpilih dari validasi."""
import json
from pathlib import Path

import torch

from .networks import architectures
from .inference import predict_tensor
from .preprocessing import prepare

ROOT = Path(__file__).resolve().parents[1]


class Predictor:
    def __init__(self, directory=ROOT/"models"):
        config = json.loads((directory/"config.json").read_text())
        self.classes = config["classes"]
        if self.classes != list("ABCDEFGHIJKLMNOPQRSTUVWXYZ") or config["shape"] != [1,28,28]:
            raise ValueError("Konfigurasi kelas atau dimensi model tidak cocok.")
        self.models = {}
        for name, build in architectures.items():
            net = build()
            net.load_state_dict(torch.load(directory/f"{name}.pt", weights_only=True, map_location="cpu"))
            self.models[name] = net.eval().requires_grad_(False)

    def predict(self, blob):
        return predict_tensor(self, prepare(blob))
