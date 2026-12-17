"""Halaman awal proyek UAP EMNIST Letters."""

import streamlit as st

st.set_page_config(page_title="Latih Huruf | EMNIST Letters")
st.title("Latih Huruf")
st.caption("EMNIST Letters · CNN dan ResNet-18")
st.info("Halaman persiapan. Prediksi dan Grad-CAM belum tersedia.")
st.write("Aplikasi ini dirancang untuk mengenali satu huruf tulisan tangan A–Z. "
         "Huruf besar dan kecil masuk ke kelas yang sama.")
st.link_button("Lihat dataset EMNIST", "https://www.nist.gov/itl/products-and-services/emnist-dataset")
