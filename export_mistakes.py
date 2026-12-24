"""Export representative test mistakes using the saved checkpoints, without fitting."""
import base64
import csv
import gzip
import io
import json
from pathlib import Path

import numpy as np
from PIL import Image
import torch

from src.prediction import Predictor, ROOT


@torch.inference_mode()
def export(folder):
    torch.set_num_threads(4)
    model = Predictor()
    metric = ROOT / "results/metrics"
    with gzip.open(folder / "emnist-letters-test-images-idx3-ubyte.gz") as f:
        images = np.frombuffer(f.read(), np.uint8, offset=16).reshape(20800,28,28).transpose(0,2,1)
    with gzip.open(folder / "emnist-letters-test-labels-idx1-ubyte.gz") as f:
        labels = np.frombuffer(f.read(), np.uint8, offset=8).astype(int)-1
    assert np.all(np.bincount(labels) == 800) and len(labels) == len(images)
    examples = {}
    for name, net in model.models.items():
        scores = []
        for start in range(0,len(labels),64):
            batch = torch.from_numpy(images[start:start+64].copy()).float()[:,None]/255
            scores.append(net(batch).softmax(1))
        confidence, pred = torch.cat(scores).max(1)
        pred = pred.numpy()
        with (metric / (name+"_confusion.csv")).open() as f:
            matrix = np.array([r[1:] for r in list(csv.reader(f))[1:]],dtype=int)
        observed = np.bincount(26*labels+pred, minlength=676).reshape(26,26)
        print(name, "correct", observed.trace(), "absolute cell difference", abs(matrix-observed).sum(),flush=True)
        if not np.array_equal(matrix, observed):
            raise ValueError("Test results differ from saved confusion matrix")
        examples[name] = []
        for i, letter in enumerate(model.classes):
            # Show up to three different wrong predictions, most frequent first.
            for j in np.argsort(-matrix[i],kind="stable"):
                if j==i or not matrix[i,j]:
                    continue
                index = int(np.flatnonzero((labels==i)&(pred==j))[0])
                buffer = io.BytesIO()
                Image.fromarray(images[index]).save(buffer,format="PNG")
                examples[name].append(dict(index=index,actual=letter,predicted=model.classes[j],
                    score=float(confidence[index]),png=base64.b64encode(buffer.getvalue()).decode()))
                if sum(item["actual"]==letter for item in examples[name])==3:
                    break
    (metric / "mistakes.json").write_text(json.dumps(examples,indent=2)+"\n",encoding="utf8")


if __name__=="__main__":
    import sys
    export(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/"data/raw")
