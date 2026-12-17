"""Grad-CAM kelas teratas. Tidak memakai hook global antarsesi."""
import base64
from io import BytesIO

import numpy as np
import torch
from PIL import Image


def explain(model, x, name):
    with torch.enable_grad():
        if name == "CNN":
            # Ambil aktivasi 7x7 tepat sebelum pooling terakhir.
            activation = model.features[2][:3](model.features[:2](x))
            tail = model.features[2][3]
        else:
            # Tahap residual ketiga masih mempertahankan resolusi 7x7.
            activation = model.features[:6](x)
            tail = model.features[6:]
        features = activation.detach().requires_grad_(True)
        logits = model.head(tail(features))
        score = logits[0, logits[0].argmax()]
        grad, = torch.autograd.grad(score, features)
        weights = grad.mean(dim=(2, 3), keepdim=True)
        cam = (features.detach() * weights).sum(1).relu()[0]
        cam = cam / cam.max().clamp_min(1e-10)
    return logits.detach()[0], cam


def overlay(x, cam):
    def enlarge(a):
        return np.asarray(Image.fromarray(a.numpy()).resize((280, 280), Image.Resampling.BILINEAR))
    heat = enlarge(cam)
    # Nilai rendah berwarna biru tua, maksimum kuning terang.
    palette = np.array([[15,19,51],[39,44,126],[60,61,198],[147,46,180],
                        [231,53,100],[255,113,44],[255,219,62],[255,249,164]])
    rgb = np.stack([np.interp(heat, np.linspace(0,1,len(palette)), c)
                    for c in palette.T], axis=-1)
    stroke = enlarge(x[0,0])[...,None] * .58
    image = Image.fromarray((rgb*(1-stroke)+255*stroke).astype("uint8"))
    buf = BytesIO()
    image.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("ascii")
