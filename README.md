# Pengenalan huruf tulisan tangan A–Z

Proyek UAP Pembelajaran Mesin · Kelas A · Tema Education  
Naufal Zainul Zaki · 202310370311217

Aplikasi ini dirancang untuk membantu pengguna berlatih menulis satu huruf dan melihat hasil pengenalan dari CNN dan ResNet-18. Huruf besar dan kecil masuk ke kelas yang sama.

**Status saat ini** — Kerangka proyek. Kedua model belum dilatih dan aplikasi belum tersedia.

## Navigasi

| Lokasi | Isi yang direncanakan |
| --- | --- |
| [Notebook eksperimen](notebooks/01_training_emnist_letters.ipynb) | Pemeriksaan data, pelatihan, evaluasi dan perbandingan |
| [Panduan data](data/README.md) | Sumber, nama berkas dan lokasi dataset |
| src/ | Fungsi praproses, arsitektur model dan prediksi bersama |
| models/ | Bobot model terlatih untuk penggunaan lokal |
| app/ | Antarmuka web latihan menulis |
| results/figures/ | Kurva belajar, matriks kebingungan dan contoh prediksi |
| results/metrics/ | Tabel metrik kedua model |
| docs/ | Dokumentasi demo dan tangkapan layar |

## Rancangan eksperimen

Gunakan [EMNIST Letters dari NIST](https://www.nist.gov/itl/products-and-services/emnist-dataset) dengan 145.600 citra abu-abu berukuran 28 × 28 piksel dan 26 kelas. Pisahkan validasi dari 124.800 data latih secara terstratifikasi. Gunakan 20.800 data uji resmi setelah memilih bobot terbaik berdasarkan validasi.

Bandingkan akurasi dan F1 makro kedua model pada pembagian yang sama. Tinjau pasangan huruf yang sering tertukar dan contoh kesalahan masing-masing model.

## Sebelum pengumpulan

- [ ] Dokumentasikan dependensi, langkah instalasi dan perintah menjalankan aplikasi.
- [ ] Lengkapi notebook dengan hasil eksperimen, grafik dan pembahasan.
- [ ] Dokumentasikan cara memperoleh dan memuat bobot model.
- [ ] Uji aplikasi dari instalasi baru dan tambahkan tautan demo publik.
