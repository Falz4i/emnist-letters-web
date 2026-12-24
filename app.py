"""Latih Huruf · jalankan dengan streamlit run app.py."""
import base64
import csv
import json
from pathlib import Path

import streamlit as st
import torch
from PIL import Image

from src.gallery import gallery_input, samples
from src.inference import predict_tensor
from src.prediction import Predictor
from src.words import predict_letters

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "src/web"
st.set_page_config(page_title="Desa Aksara · Latih Huruf", page_icon="✍️", layout="wide")


def asset(name):
    return base64.b64encode((WEB/name).read_bytes()).decode("ascii")


st.html("""<style>
@font-face{font-family:Desa;src:url(data:font/ttf;base64,FONTDATA) format("truetype");font-weight:400 700;font-display:swap}
@font-face{font-family:Andika;src:url(data:font/woff2;base64,ANDIKAFONT) format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:Nunito;src:url(data:font/woff2;base64,NUNITOFONT) format("woff2");font-weight:400 800;font-display:swap}
[data-testid="stHeader"],[data-testid="stToolbar"],#MainMenu,footer {display:none}
.stMainBlockContainer {padding:0!important;max-width:none!important}
.stApp {background:#582a1d}
[data-testid="stElementContainer"]:has(.stHtml){display:none}
</style>""".replace("FONTDATA", asset("pixel.ttf"))
    .replace("ANDIKAFONT", asset("andika.woff2"))
    .replace("NUNITOFONT", asset("nunito.woff2")))


@st.cache_resource
def load_model(version):
    torch.set_num_threads(3)
    return Predictor()


@st.cache_data
def evaluation():
    folder = ROOT / "results/metrics"
    with (folder/"perbandingan.csv").open() as f:
        rows = list(csv.DictReader(f))
    mistakes = json.loads((folder/"mistakes.json").read_text(encoding="utf8"))
    for row in rows:
        row["errors"] = mistakes[row["model"]]
        with (folder/(row["model"]+"_history.csv")).open() as f:
            row["history"] = [{k:float(v) for k,v in rec.items()} for rec in csv.DictReader(f)]
        with (folder/(row["model"]+"_confusion.csv")).open() as f:
            row["matrix"] = [list(map(int,r[1:])) for r in list(csv.reader(f))[1:]]
    return rows


def predictor():
    # Invalidate cached instances when the predictor or model definitions change.
    files = ("models/CNN.pt", "models/ResNet18.pt", "models/config.json",
             "src/prediction.py", "src/networks.py", "src/inference.py")
    version = tuple((ROOT / name).stat().st_mtime_ns for name in files)
    return load_model(version)


def analyze():
    req = st.session_state["studio"]["request"]
    if not req:
        return
    reply = {"id":req["id"]}
    try:
        if "gallery" in req:
            letter = req["gallery"]
            x = gallery_input(letter, req.get("index"))
            if req.get("load"):
                reply["samples"] = samples(letter)
            reply["models"] = predict_tensor(predictor(), x)
        elif "images" in req:
            reply["letters"] = predict_letters(predictor(), req["images"])
        else:
            blob = base64.b64decode(req["image"], validate=True)
            reply["models"] = predictor().predict(blob)
    except (ValueError, OSError, Image.DecompressionBombError) as exc:
        reply["error"] = str(exc) if isinstance(exc,ValueError) else "Gambar tidak terbaca."
    st.session_state.answer = reply


if not all((ROOT/"models"/f"{name}.pt").is_file() for name in ("CNN","ResNet18")) or not (ROOT/"models/config.json").is_file():
    st.error("Ekstrak CNN.pt dan ResNet18.pt dari hasil_emnist.zip ke folder models.")
    st.stop()

predictor()
studio = st.components.v2.component("latih_huruf",
    html=(WEB/"index.html").read_text(encoding="utf8"),
    css=((WEB/"style.css").read_text(encoding="utf8") + (WEB/"farm.css").read_text(encoding="utf8")
         + (WEB/"observatory.css").read_text(encoding="utf8"))
        .replace("ROOM_ART", asset("rooms.png")).replace("FARMMAP", asset("tani.png")),
    js=(WEB/"studio.js").read_text(encoding="utf8")
        .replace("// OBSERVATORY", (WEB/"observatory.js").read_text(encoding="utf8"))
        .replace("// FARM", (WEB/"farm.js").read_text(encoding="utf8"))
        .replace("// GALLERY", (WEB/"gallery.js").read_text(encoding="utf8"))
        .replace("// WORDS", (WEB/"words.js").read_text(encoding="utf8"))
        .replace("// VILLAGE", (WEB/"village.js").read_text(encoding="utf8")))
studio(key="studio", data={"answer":st.session_state.get("answer"),"evaluation":evaluation()},
       on_request_change=analyze)
