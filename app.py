"""Latih Huruf · jalankan dengan streamlit run app.py."""
import base64
import csv
from pathlib import Path

import streamlit as st
import torch
from PIL import Image

from src.prediction import Predictor

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "src/web"
st.set_page_config(page_title="Latih Huruf · EMNIST", page_icon="✍️", layout="wide")
st.html("""<style>
[data-testid="stHeader"],[data-testid="stToolbar"],#MainMenu,footer {display:none}
.stMainBlockContainer {padding:0!important;max-width:none!important}
.stApp {background:#f7f7f2}
[data-testid="stElementContainer"]:has(.stHtml){display:none}
</style>""")


@st.cache_resource
def load_model(version):
    torch.set_num_threads(3)
    return Predictor()


@st.cache_data
def evaluation():
    folder = ROOT / "results/metrics"
    with (folder/"perbandingan.csv").open() as f:
        rows = list(csv.DictReader(f))
    for row in rows:
        with (folder/(row["model"]+"_confusion.csv")).open() as f:
            row["matrix"] = [list(map(int,r[1:])) for r in list(csv.reader(f))[1:]]
    return rows


def predictor():
    version = tuple((ROOT/"models"/name).stat().st_mtime_ns
                    for name in ("CNN.pt", "ResNet18.pt", "config.json"))
    return load_model(version)


def analyze():
    req = st.session_state["studio"]["request"]
    if not req:
        return
    reply = {"id":req["id"]}
    try:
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
    css=(WEB/"style.css").read_text(encoding="utf8"),
    js=(WEB/"studio.js").read_text(encoding="utf8"))
studio(key="studio", data={"answer":st.session_state.get("answer"),"evaluation":evaluation()},
       on_request_change=analyze)
