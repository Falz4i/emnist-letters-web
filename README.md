# Pengenalan huruf tulisan tangan A–Z

Proyek UAP Pembelajaran Mesin · Kelas A · Tema Education  
Naufal Zainul Zaki · 202310370311217

Aplikasi ini dirancang untuk membantu pengguna berlatih menulis satu huruf dan melihat hasil pengenalan dari CNN dan ResNet-18. Huruf besar dan kecil masuk ke kelas yang sama.

**Status** — Pelatihan dan evaluasi lokal selesai. Prediksi dan Grad-CAM kedua model tersedia di Streamlit lokal. Demo publik belum diterbitkan.

## Hasil pelatihan lokal

[Notebook dengan output](notebooks/02_hasil_training_lokal.ipynb) · [Tabel lengkap](results/metrics/perbandingan.csv) · [Kurva belajar](results/figures/kurva_belajar.png) · [Confusion matrix](results/figures/confusion_matrix.png)

| Model | Akurasi uji | F1 makro uji | Benar dari 20.800 | Waktu pelatihan |
| --- | ---: | ---: | ---: | ---: |
| CNN | 94,46% | 0,9445 | 19.647 | 59 detik |
| ResNet-18 | 95,01% | 0,9501 | 19.762 | 10 menit 45 detik |

Pelatihan menggunakan RTX 3050 Laptop GPU, PyTorch 2.8.0 CUDA 12.8, presisi campuran bfloat16, seed 217 dan 12 epoch per model. Dari 124.800 contoh latih resmi, 112.320 digunakan untuk pelatihan dan 12.480 untuk validasi.

Pemilihan berdasarkan F1 makro validasi menghasilkan bobot epoch 10 untuk kedua model. ResNet-18 unggul pada validasi (0,9505 dibanding 0,9454) dan mengklasifikasikan 115 gambar tambahan dengan benar pada data uji. Selisih akurasi uji 0,55 poin persentase tersebut memerlukan sekitar 91 kali jumlah parameter dan 10,85 kali durasi pelatihan CNN. Kecepatan inferensi web perlu diukur tersendiri.

Kedua model paling sering tertukar antara I dan L. Pada ResNet-18, 171 contoh I terbaca sebagai L dan 169 contoh L terbaca sebagai I. Jumlahnya 340 dari 1.038 kesalahan, sekitar 32,8%. Kemiripan goresan vertikal pada huruf besar dan kecil merupakan dugaan yang perlu diperiksa lewat contoh visual.

Pada epoch 10–12, loss latih ResNet-18 turun dari 0,0642 ke 0,0527 sedangkan loss validasi naik dari 0,1581 ke 0,1781. Gejala ini mendukung penggunaan bobot epoch 10. Hasil satu seed pada EMNIST belum mengukur kemampuan generalisasi ke gambar kanvas pengguna.

## Struktur proyek

```text
emnist-letters-web/
├── app.py                         Aplikasi Streamlit
├── assets/
│   ├── screenshots/               Tangkapan layar aplikasi
│   ├── graphs/                    Grafik pilihan untuk README
│   └── gradcam/                   Contoh visualisasi untuk dokumentasi
├── data/
│   ├── README.md                  Sumber dan format EMNIST Letters
│   └── raw/                       Dataset lokal, diabaikan Git
├── models/                        Bobot dan konfigurasi hasil ekspor
├── notebooks/
│   ├── 01_training_emnist_letters.ipynb
│   └── 02_hasil_training_lokal.ipynb
├── results/
│   ├── figures/                   Gambar hasil eksperimen
│   └── metrics/                   Metrik dan riwayat training
├── src/
│   ├── __init__.py
│   ├── preprocessing.py           Praproses
│   ├── prediction.py              Inferensi
│   ├── gradcam.py                 Grad-CAM kelas teratas
│   ├── networks.py                Arsitektur dari notebook
│   └── web/                       Kanvas, kuis dan evaluasi
├── tests/test_structure.py
├── .gitignore
├── pyproject.toml
├── pdm.lock
└── README.md
```

## Menggunakan Latih Huruf

- **Eksplorasi** — Tulis satu huruf, tekan **Analisis huruf**, atau unggah PNG, JPEG, atau WebP hingga 10 MB. Gunakan latar polos yang kontras. Pilihan contoh A, B, G, M, R dan S mengirim goresan ke model yang sama.
- **Grad-CAM** — Klik peta untuk memperbesar. Aplikasi memakai gradien logit prediksi teratas terhadap aktivasi 7 × 7 sebelum pooling terakhir CNN atau setelah tahap residual ketiga ResNet-18. Gradien dirata-ratakan secara spasial untuk memberi bobot tiap kanal. ReLU mempertahankan dukungan positif. Setiap peta dinormalisasi sendiri. Jika tidak ada aktivasi positif, aplikasi menampilkannya secara eksplisit.
- **Kuis** — Tulis lima huruf acak. Skor mengikuti prediksi ResNet-18 yang dipilih berdasarkan F1 validasi. Kesalahan pengenalan tetap mungkin terjadi.
- **Evaluasi** — Bandingkan hasil uji resmi dan pilih huruf untuk melihat kesalahan dari confusion matrix. Skor softmax untuk satu gambar tidak mengukur akurasi keseluruhan.

Kanvas dan unggahan sudah tegak. Praproses memilih polaritas berdasarkan tepi gambar, memangkas latar, menyesuaikan sisi terpanjang menjadi 22 piksel, lalu memusatkan huruf pada masukan 28 × 28. Hindari foto berisi bayangan, garis buku, atau beberapa huruf.

## Menjalankan website

Siapkan `models/CNN.pt`, `models/ResNet18.pt` dan `models/config.json` dari ekspor notebook serta folder `results/metrics/`. Dua berkas bobot bersifat lokal dan diabaikan Git. Jika belum tersedia, jalankan notebook pelatihan sampai bagian ekspor dan ekstrak `hasil_emnist.zip` di akar repo. Aplikasi memakai state_dict dan arsitektur di `src/networks.py` agar gradien dapat dihitung pada lapisan yang dipilih. Inferensi berjalan di CPU.


Gunakan Python 3.11–3.13 dan PDM. Dari akar repo, jalankan perintah berikut.

```bash
pdm install
pdm run test
pdm run start
```

PDM mengelola dependensi aplikasi. [Notebook pelatihan](notebooks/01_training_emnist_letters.ipynb) memakai lingkungan Google Colab tersendiri. Ikuti [panduan dataset](data/README.md), lalu unggah ZIP EMNIST Letters saat diminta. Ekstrak `hasil_emnist.zip` ke akar repo agar berkas masuk ke `models/` dan `results/`. Pilih grafik untuk dokumentasi dari hasil tersebut setelah eksperimen selesai.

## Rancangan eksperimen

Gunakan [EMNIST Letters dari NIST](https://www.nist.gov/itl/products-and-services/emnist-dataset) dengan 145.600 citra abu-abu berukuran 28 × 28 piksel dan 26 kelas. Pisahkan validasi dari 124.800 data latih secara terstratifikasi. Gunakan 20.800 data uji resmi setelah memilih bobot terbaik berdasarkan validasi.

Bandingkan akurasi dan F1 makro kedua model pada pembagian yang sama. Tinjau pasangan huruf yang sering tertukar dan contoh kesalahan masing-masing model.

## Sebelum pengumpulan

- [x] Dokumentasikan dependensi, langkah instalasi dan perintah menjalankan aplikasi.
- [x] Lengkapi notebook dengan hasil eksperimen, grafik dan pembahasan.
- [x] Dokumentasikan cara memperoleh dan memuat bobot model.
- [ ] Uji aplikasi dari instalasi baru dan tambahkan tautan demo publik.
