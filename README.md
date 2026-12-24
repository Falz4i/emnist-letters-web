# Latih Huruf

[![Buka demo](https://img.shields.io/badge/Buka_demo-Streamlit-237A46?style=for-the-badge&logo=streamlit&logoColor=white)](https://latih-huruf.streamlit.app/)
[![Download dataset EMNIST Letters ZIP 36 MB](https://img.shields.io/badge/Download_dataset-ZIP_36_MB-1463A5?style=for-the-badge)](https://github.com/Falz4i/emnist-letters-web/releases/download/dataset-emnist-letters-v1/EMNIST-Letters.zip)
[![Sumber resmi NIST](https://img.shields.io/badge/Sumber_resmi-NIST-A84B13?style=for-the-badge)](https://www.nist.gov/itl/products-and-services/emnist-dataset)

**Pengembangan Aplikasi Web Interaktif untuk Pengenalan Huruf Alfabet Tulisan Tangan Menggunakan Perbandingan CNN dan ResNet-18 dengan Visualisasi Grad-CAM**

Latih Huruf membaca satu huruf tulisan tangan A–Z dari kanvas atau unggahan. Pengguna dapat membandingkan tiga tebakan teratas tiap model, melihat bagian gambar yang mendukung prediksinya, lalu mencoba kuis lima huruf.

**UAP Pembelajaran Mesin 7A** · Informatika, Universitas Muhammadiyah Malang · Tema Education

[Naufal Zainul Zaki](https://github.com/Falz4i) · NIM 202310370311217

| Gambar masukan | Grad-CAM CNN | Grad-CAM ResNet-18 |
| :---: | :---: | :---: |
| ![Gambar uji sintetis huruf A](assets/gradcam/contoh-A.png) | ![CNN menyorot garis tengah A](assets/gradcam/CNN-A.png) | ![ResNet-18 menyorot bagian bawah A](assets/gradcam/ResNet18-A.png) |
| [Buka contoh A](assets/gradcam/contoh-A.png) | Prediksi **A** | Prediksi **A** |

Kedua model mengenali contoh A yang sama. CNN memberi dukungan terbesar di sekitar garis melintang, sedangkan ResNet-18 menyorot area di bawah garis tersebut. Contoh sintetis ini berasal dari [pengujian aplikasi](tests/test_inference.py). Kedua peta dihasilkan dengan bobot terlatih. [Cara membaca Grad-CAM](#membaca-grad-cam).

**Hasil utama.** Pada 20.800 gambar uji EMNIST Letters, ResNet-18 mengenali **95,01%** gambar dengan benar dan CNN **94,46%**. Selisihnya 115 gambar. CNN selesai dilatih dalam sekitar satu menit dan memiliki sekitar 1/91 jumlah parameter ResNet-18.

[Instalasi](#instalasi) · [Panduan demo](#panduan-demo) · [Dataset](#dataset) · [Arsitektur](#arsitektur) · [Pelatihan](#pelatihan) · [Hasil](#hasil-pengujian) · [Analisis kesalahan](#analisis-kesalahan) · [Struktur proyek](#struktur-proyek) · [Referensi](#referensi)

## Instalasi

Coba [demo publik](https://latih-huruf.streamlit.app/) atau jalankan aplikasi secara lokal melalui Streamlit. Untuk melihat hasil eksperimen tanpa memasang aplikasi, buka [notebook dengan seluruh output](notebooks/02_hasil_training_lokal.ipynb).

### 1. Siapkan lingkungan

Gunakan Python 3.11–3.13, Git, dan PDM. Inferensi serta Grad-CAM berjalan di CPU. Lewati perintah kloning jika sudah memiliki folder proyek.

```bash
git clone https://github.com/Falz4i/emnist-letters-web.git
cd emnist-letters-web
python -m pip install pdm
pdm install
```

[pyproject.toml](pyproject.toml) menetapkan dependensi aplikasi. [pdm.lock](pdm.lock) menyimpan versi yang diselesaikan PDM. Notebook pelatihan memakai lingkungan terpisah.

### 2. Siapkan bobot dan metrik

Kedua bobot terlatih dan metrik sudah disertakan dalam repo. Setelah kloning, aplikasi bisa dijalankan tanpa mengunduh dataset atau melatih ulang. Untuk mengganti model, ikuti [langkah pelatihan](#menjalankan-ulang-eksperimen) dan gunakan bobot, konfigurasi, serta metrik dari eksperimen yang sama.

Untuk Streamlit Community Cloud, pilih cabang `main`, berkas utama `app.py` dan Python 3.12. [requirements.txt](requirements.txt) memuat dependensi inferensi CPU. PDM tetap tersedia untuk pengembangan lokal.

| Berkas yang dibaca aplikasi | Fungsi |
| --- | --- |
| `models/CNN.pt` dan `models/ResNet18.pt` | Bobot PyTorch dalam bentuk `state_dict` |
| [models/config.json](models/config.json) | Urutan kelas, dimensi masukan, dan konfigurasi eksperimen |
| [perbandingan.csv](results/metrics/perbandingan.csv) | Metrik ringkasan kedua model |
| [CNN_confusion.csv](results/metrics/CNN_confusion.csv) dan [ResNet18_confusion.csv](results/metrics/ResNet18_confusion.csv) | Jumlah prediksi untuk setiap pasangan huruf |

Aplikasi memuat definisi jaringan dari [src/networks.py](src/networks.py) agar bisa mengambil aktivasi internal untuk Grad-CAM. Ekspor `*.torchscript.pt` tersedia dalam arsip hasil untuk keperluan lain. Dataset mentah hanya diperlukan saat melatih ulang.

### 3. Jalankan dan periksa

```bash
pdm run test
pdm run start
```

Buka URL lokal yang dicetak Streamlit di terminal. Hentikan server dengan `Ctrl+C`. Di Windows, [Buka Latih Huruf.cmd](Buka%20Latih%20Huruf.cmd) memakai Python aktif dan alamat [127.0.0.1:8521](http://127.0.0.1:8521). Jika dependensi hanya ada di lingkungan PDM, gunakan `pdm run start`.

Enam pengujian mencakup struktur repo, sintaks notebook, gambar kosong, polaritas gambar, kesesuaian keluaran Grad-CAM dengan inferensi biasa, dan prediksi contoh A. Dua pengujian integrasi akan dilewati jika bobot tidak tersedia. Periksa apakah laporan memuat `skipped`.

## Panduan demo

### Beranda Desa Tani

Pilih gedung untuk berjalan ke pintu dan membuka kegiatannya. Sekolah membuka **Mulai Belajar**, kincir angin membuka **Kuis Huruf**, lumbung membuka **Misi Kata**, dan perpustakaan membuka **Galeri Huruf**. Tombol **Evaluasi Model** berada di bawah peta.

- Klik atau ketuk jalan untuk memindahkan karakter. Gunakan **WASD** atau tombol panah untuk berjalan sendiri, **Enter** di dekat pintu untuk masuk, dan **Esc** untuk menghentikan perjalanan.
- Klik **Beranda** untuk kembali ke peta. Bintang di kiri atas menunjukkan skor kuis terbaik selama sesi halaman ini.
- Tombol jeda menghentikan animasi dekoratif dan membuat perjalanan dengan klik berlangsung seketika.

### Ruangan dan perpindahan

Setiap kegiatan memiliki interior tersendiri. Eksplorasi berlangsung di **Ruang Kelas**, Kuis Huruf di **Menara Kincir**, Misi Kata di **Lumbung Kata**, Galeri Huruf di **Perpustakaan**, dan Evaluasi Model di **Observatorium**.

Saat berpindah lewat peta atau menu, petani dan kucing muncul sejenak bersama nama tujuan. Bilah animasi menandai perpindahan ruangan. Hasil prediksi memiliki indikator pemrosesan tersendiri. Tombol jeda melewati transisi ini. Jika perangkat meminta pengurangan gerak, animasi dimulai dalam keadaan dijeda.

![Lima interior Desa Aksara](src/web/rooms.png)

[Andika Bold](src/web/OFL-andika.txt) menampilkan huruf latihan dan prediksi. [Nunito](src/web/OFL-nunito.txt) digunakan untuk menu, instruksi, dan skor. [Pixelify Sans](src/web/OFL.txt) tetap digunakan pada logo dan papan nama desa. Ketiga font disertakan dalam aplikasi beserta lisensi SIL Open Font License.

| Mode | Langkah | Yang diamati |
| --- | --- | --- |
| **Eksplorasi** | Pilih contoh A, B, G, M, R, atau S. Gambar huruf sendiri lalu tekan **Analisis huruf**. | Huruf pilihan CNN dan ResNet-18, tiga skor softmax teratas, serta kesepakatan kedua model. |
| **Unggah** | Pilih satu gambar PNG, JPEG, atau WebP hingga 10 MB. Gunakan latar polos dan goresan kontras. | Hasil analisis muncul otomatis. Klik **Gambar** untuk kembali ke kanvas. |
| **Grad-CAM** | Klik peta warna di kartu masing-masing model. | Peta berukuran lebih besar, kelas yang dijelaskan, dan lapisan yang digunakan. |
| **Misi Kata** | Pilih kata dengan panah, isi satu huruf per kotak, lalu tekan **Periksa kata**. | Bandingkan rangkaian prediksi dan jumlah huruf yang cocok per model. Klik huruf hasil untuk melihat kedua peta Grad-CAM. |
| **Kuis** | Tulis lima huruf acak satu per satu dan tekan **Periksa jawaban**. | Skor bertambah ketika prediksi ResNet-18 sesuai dengan huruf yang diminta. |
| **Galeri Dataset** | Pilih huruf A–Z, lalu klik gambar atau tekan **Acak gambar**. Panah menelusuri 10 gambar per halaman. | Bandingkan label asli dengan tiga prediksi teratas dan Grad-CAM CNN serta ResNet-18. |
| **Evaluasi** | Buka Observatorium dari peta atau menu Evaluasi. | Lima submenu untuk menelusuri hasil eksperimen. |

### Panduan Observatorium

1. **Ringkasan Model** membandingkan akurasi, presisi makro, recall makro, F1 makro, loss uji, parameter, dan waktu training.
2. **Grafik Training** menampilkan data latih dan validasi selama 12 epoch. Ganti metrik antara akurasi, loss, dan F1 makro. Pilih epoch untuk membandingkan nilai kedua model. Bobot yang dipakai berasal dari epoch 10.
3. **Confusion Matrix** memuat 26 × 26 jumlah prediksi per model. Baris adalah label asli dan kolom adalah prediksi. Misalnya, pilih I → L untuk membandingkan jumlah kesalahan kedua model.
4. **Analisis Kesalahan** menampilkan gambar uji asli, label, prediksi dan skor softmax. Klik gambar untuk melihat indeks dan versi besar. Contoh diambil dari data uji resmi, terpisah dari Galeri Huruf.
5. **Kesimpulan** membahas akurasi, ukuran model, waktu training, dan batas interpretasi hasil.

Data grafik berasal dari [CSV eksperimen](results/metrics). Untuk membuat ulang [contoh kesalahan](results/metrics/mistakes.json), jalankan `python export_mistakes.py data/raw` dari akar repo setelah menyiapkan data uji dan bobot. Skrip menjalankan inferensi tanpa gradien pada 20.800 gambar, memeriksa setiap sel terhadap CSV matriks, lalu menyimpan contoh pertama untuk maksimal tiga prediksi salah paling sering per huruf dan model. Aplikasi membaca hasil yang tersimpan.

**Skenario demo singkat.** Mulai dari A, buka dua peta Grad-CAM, lalu gambar I dan L dengan gaya tulisan yang mirip. Jika hasilnya berbeda, lihat skor kedua dan ketiga. Buka **Evaluasi** untuk memeriksa seberapa sering kedua huruf tertukar pada data uji. Skor kuis mengikuti keputusan model sehingga tulisan yang terbaca oleh manusia tetap dapat dinilai salah.

### Membaca Grad-CAM

[Implementasi Grad-CAM](src/gradcam.py) menjelaskan kelas dengan skor tertinggi dari setiap model. Jika CNN memilih G dan ResNet-18 memilih Q, kedua peta menjelaskan kelas yang berbeda.

1. Ambil aktivasi **7 × 7** dari blok konvolusi terakhir CNN sebelum pooling atau tahap residual ketiga ResNet-18.
2. Hitung gradien logit kelas terpilih terhadap aktivasi tersebut. Rata-rata gradien spasial menjadi bobot tiap kanal.
3. Jumlahkan aktivasi berbobot, lalu terapkan ReLU untuk mempertahankan kontribusi positif.
4. Normalisasi setiap peta secara terpisah, perbesar dengan interpolasi bilinear, lalu tampilkan bersama goresan masukan.

Kuning menandai dukungan positif paling kuat dalam satu peta. Biru tua menunjukkan dukungan rendah. Bandingkan **lokasi** sorotan antarjaringan. Intensitas kedua peta memiliki skala masing-masing. Karena sumbernya hanya 7 × 7, batas sorotan bersifat kasar. Aplikasi memberi keterangan jika tidak ada aktivasi positif.

## Dataset

[EMNIST Letters dari NIST](https://www.nist.gov/itl/products-and-services/emnist-dataset) berisi gambar abu-abu 28 × 28 piksel. Huruf kapital dan kecil bergabung dalam 26 kelas. Sebagai contoh, `A` dan `a` memiliki target yang sama. Aplikasi menerima satu karakter per gambar.

### Mengapa ukuran ZIP proyek 36 MB, sedangkan arsip NIST 562 MB?

[Arsip resmi NIST (sekitar 562 MB)](https://biometrics.nist.gov/cs_links/EMNIST/gzip.zip) mencakup enam varian EMNIST, yaitu ByClass, ByMerge, Balanced, Letters, Digits, dan MNIST. Proyek ini hanya menggunakan **Letters** untuk mengenali huruf A–Z. Karena itu, [ZIP proyek (35,92 MB)](https://github.com/Falz4i/emnist-letters-web/releases/download/dataset-emnist-letters-v1/EMNIST-Letters.zip) hanya memuat [lima berkas Letters](data/README.md). Berkas gambar dan label tetap terkompresi dalam format `.gz`.

**Seluruh 145.600 gambar EMNIST Letters tetap disertakan**, terdiri dari 124.800 gambar latih resmi dan 20.800 gambar uji resmi. Sebagian data latih digunakan untuk validasi seperti ditunjukkan pada tabel berikut.

![Contoh 26 huruf dari bagian latih setelah koreksi orientasi](results/figures/contoh_huruf.png)

| Bagian | Gambar per huruf | Total | Penggunaan |
| --- | ---: | ---: | --- |
| Latih | 4.320 | 112.320 | Memperbarui bobot |
| Validasi | 480 | 12.480 | Memilih epoch dan mengatur laju belajar |
| Uji resmi | 800 | 20.800 | Mengukur performa akhir |
| **Total** | **5.600** | **145.600** | **26 kelas seimbang** |

Validasi mengambil 10% dari 124.800 gambar latih resmi secara terstratifikasi dengan seed 217. Kedua model memakai pembagian yang sama tanpa augmentasi. [Distribusi per kelas](results/metrics/distribusi.csv).

### Galeri Dataset

Menu **Galeri** memuat 100 contoh per huruf dari bagian latih resmi EMNIST Letters. Sebanyak 2.600 PNG dipilih tanpa pengulangan menggunakan NumPy `default_rng(217)` secara berurutan dari A sampai Z. Aplikasi memuat satu huruf setiap kali dari [aset galeri](assets/gallery). Setiap PNG menyimpan indeks asli pada metadata `Source`.

Gambar sudah tegak dan berukuran 28 × 28 piksel. Model menerima nilai piksel dibagi 255, sama seperti pada notebook. Hasil di galeri digunakan untuk demonstrasi. Angka pada menu Evaluasi tetap berasal dari 20.800 gambar uji resmi.

### Praproses

| Tahap | File IDX saat pelatihan | Kanvas dan unggahan web |
| --- | --- | --- |
| Orientasi | Tukar sumbu tinggi dan lebar untuk memperbaiki orientasi penyimpanan. | Pertahankan tulisan tegak dan ikuti orientasi EXIF gambar. |
| Latar dan ukuran | Gunakan citra satu kanal 28 × 28 yang tersedia. | Perkirakan warna latar dari tepi, pangkas ruang kosong, sesuaikan sisi terpanjang menjadi 22 piksel dan pusatkan pada bidang 28 × 28. |
| Normalisasi | Bagi intensitas piksel dengan 255. | Hasilkan goresan terang pada latar gelap, lalu bagi dengan 255. |
| Label | Geser label 1–26 menjadi 0–25. | Petakan indeks keluaran kembali ke A–Z. |

[Praproses web](src/preprocessing.py) menolak gambar kosong dan goresan yang terlalu kecil. Foto dengan garis buku, bayangan, atau beberapa karakter dapat membuat pemotongan keliru.

## Arsitektur

Kedua model dilatih dari awal. Dimensi di bawah ditulis dalam urutan kanal × tinggi × lebar, tanpa dimensi batch. Keluaran akhir berupa 26 logit. Softmax digunakan untuk menyajikan skor prediksi.

### CNN

| Tahap | Operasi | Keluaran |
| --- | --- | --- |
| Masukan | Gambar abu-abu | 1 × 28 × 28 |
| Blok 1 | Konvolusi 3 × 3, BatchNorm, ReLU, MaxPool 2 × 2 | 32 × 14 × 14 |
| Blok 2 | Urutan yang sama, 64 kanal | 64 × 7 × 7 |
| Blok 3 | Urutan yang sama, 128 kanal | 128 × 3 × 3 |
| Klasifikasi | Flatten, dropout 0,3, linear | 1.152 → 26 |

### ResNet-18

| Tahap | Operasi | Keluaran |
| --- | --- | --- |
| Konvolusi awal | Kernel 3 × 3, stride 1, BatchNorm, ReLU | 64 × 28 × 28 |
| Tahap 1 | 2 BasicBlock, stride awal 1 | 64 × 28 × 28 |
| Tahap 2 | 2 BasicBlock, stride awal 2 | 128 × 14 × 14 |
| Tahap 3 | 2 BasicBlock, stride awal 2 | 256 × 7 × 7 |
| Tahap 4 | 2 BasicBlock, stride awal 2 | 512 × 4 × 4 |
| Klasifikasi | Adaptive average pooling, flatten, linear | 512 → 26 |

Setiap BasicBlock menjumlahkan keluaran dua konvolusi dengan jalur pintas sebelum ReLU. Saat ukuran berubah, proyeksi 1 × 1 menyamakan dimensi. Konvolusi awal menerima satu kanal dan tidak diikuti max pooling agar detail citra kecil tetap tersedia. Perbedaan kapasitas dan kedalaman ikut memengaruhi hasil, sehingga eksperimen membandingkan dua arsitektur secara keseluruhan.

## Pelatihan

| Pengaturan | Nilai pada eksperimen lokal |
| --- | --- |
| Perangkat | NVIDIA GeForce RTX 3050 Laptop GPU |
| Framework | PyTorch 2.8.0+cu128 |
| Presisi | Autocast bfloat16 saat latihan, float32 saat validasi dan uji |
| Optimizer | AdamW, learning rate awal 0,001 dan weight decay 0,0001 |
| Fungsi loss | CrossEntropyLoss |
| Batch dan seed | 128 dan 217 |
| Penjadwal | ReduceLROnPlateau berdasarkan F1 makro validasi, faktor 0,5 dan patience 1 |
| Penghentian dini | Setelah 3 epoch tanpa perbaikan F1 makro validasi |
| Durasi | Kedua model mencapai batas 12 epoch. Bobot terbaik keduanya berasal dari epoch 10. |

![Kurva loss, akurasi dan F1 makro untuk CNN serta ResNet-18](results/figures/kurva_belajar.png)

Pada ResNet-18, loss latih turun dari 0,0642 pada epoch 10 menjadi 0,0527 pada epoch 12. Dalam rentang yang sama, loss validasi naik dari 0,1581 menjadi 0,1781. Pola ini menunjukkan kemungkinan overfitting. F1 makro validasi mencapai nilai tertinggi pada epoch 10, sehingga evaluasi menggunakan bobot dari epoch tersebut.

Riwayat lengkap tersedia untuk [CNN](results/metrics/CNN_history.csv) dan [ResNet-18](results/metrics/ResNet18_history.csv).

### Menjalankan ulang eksperimen

1. [Unduh EMNIST-Letters.zip](https://github.com/Falz4i/emnist-letters-web/releases/download/dataset-emnist-letters-v1/EMNIST-Letters.zip) (36 MB). Untuk Colab, unggah ZIP saat diminta. Untuk komputer lokal, ekstrak lima berkas ke `data/raw/` sesuai [panduan data](data/README.md).
2. Buka [notebook pelatihan](notebooks/01_training_emnist_letters.ipynb) di Colab, aktifkan GPU jika tersedia dan jalankan semua sel. Untuk penggunaan lokal, letakkan berkas di `data/raw/` dan gunakan kernel yang menyediakan PyTorch, NumPy, pandas, Matplotlib, scikit-learn serta IPython.
3. Periksa distribusi kelas, orientasi contoh gambar, dan riwayat kedua model. Notebook memilih bobot berdasarkan F1 makro validasi sebelum menguji kedua jaringan.
4. Simpan `hasil_emnist.zip` serta notebook dengan outputnya. Salin isi folder `models/` dan `results/` dari ZIP ke lokasi yang sesuai di repo.

[Notebook hasil lokal](notebooks/02_hasil_training_lokal.ipynb) mendokumentasikan eksekusi dengan CUDA dan bfloat16. Notebook utama dapat memakai CPU atau GPU. Perbedaan presisi, perangkat dan versi pustaka dapat memengaruhi hasil.

## Hasil pengujian

| Metrik | CNN | ResNet-18 |
| --- | ---: | ---: |
| F1 makro validasi terbaik | 0,9454 | **0,9505** |
| Akurasi uji | 94,46% | **95,01%** |
| Presisi makro | 94,46% | **95,02%** |
| Recall makro | 94,46% | **95,01%** |
| F1 makro uji | 94,45% | **95,01%** |
| Loss uji | 0,1686 | **0,1630** |
| Benar | 19.647 | **19.762** |
| Salah | 1.153 | **1.038** |
| Parameter | **122.874** | 11.181.018 |
| Waktu pelatihan | **59 detik** | 10 menit 45 detik |

[Metrik asli dalam CSV](results/metrics/perbandingan.csv). Akurasi menghitung proporsi seluruh prediksi yang benar. Presisi mengukur berapa banyak prediksi suatu huruf yang tepat. Recall mengukur berapa banyak contoh asli huruf itu yang berhasil dikenali. F1 makro merata-ratakan F1 dari 26 huruf dengan bobot sama. Recall makro sama dengan akurasi karena setiap kelas memiliki 800 contoh uji.

**Pemilihan model.** ResNet-18 memperoleh F1 makro validasi tertinggi sehingga dipakai untuk menilai kuis. Pada data uji, akurasinya unggul 0,55 poin persentase. CNN membutuhkan waktu pelatihan lebih singkat dan memiliki jauh lebih sedikit parameter. Latensi inferensi web belum diukur.

<details>
<summary><strong>Lihat presisi, recall, dan F1 untuk seluruh 26 huruf</strong></summary>

Setiap nilai di bawah dinyatakan dalam persen. P berarti presisi dan R berarti recall.

| Huruf | CNN P | CNN R | CNN F1 | ResNet-18 P | ResNet-18 R | ResNet-18 F1 |
| :---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 94,64 | 94,88 | 94,76 | 96,73 | 96,12 | 96,43 |
| B | 96,18 | 97,62 | 96,90 | 99,37 | 97,88 | 98,61 |
| C | 97,01 | 97,38 | 97,19 | 97,03 | 98,12 | 97,58 |
| D | 96,56 | 94,88 | 95,71 | 96,50 | 96,50 | 96,50 |
| E | 96,88 | 96,88 | 96,88 | 98,97 | 96,38 | 97,66 |
| F | 98,22 | 96,62 | 97,42 | 98,73 | 96,88 | 97,79 |
| G | 85,86 | 86,50 | 86,18 | 86,29 | 88,12 | 87,20 |
| H | 96,20 | 95,00 | 95,60 | 96,39 | 96,75 | 96,57 |
| I | 77,48 | 73,12 | 75,24 | 76,39 | 75,62 | 76,01 |
| J | 97,22 | 96,12 | 96,67 | 96,16 | 97,12 | 96,64 |
| K | 96,44 | 98,25 | 97,34 | 98,25 | 98,50 | 98,38 |
| L | 74,79 | 78,25 | 76,48 | 76,62 | 76,62 | 76,62 |
| M | 98,03 | 99,62 | 98,82 | 98,88 | 99,62 | 99,25 |
| N | 95,85 | 95,25 | 95,55 | 95,69 | 97,12 | 96,40 |
| O | 96,31 | 97,88 | 97,09 | 97,24 | 97,00 | 97,12 |
| P | 98,27 | 99,12 | 98,69 | 98,51 | 99,12 | 98,82 |
| Q | 85,75 | 87,25 | 86,49 | 88,71 | 88,38 | 88,54 |
| R | 96,85 | 96,00 | 96,42 | 96,40 | 97,00 | 96,70 |
| S | 98,62 | 98,38 | 98,50 | 98,75 | 98,62 | 98,69 |
| T | 97,61 | 97,00 | 97,30 | 97,41 | 98,75 | 98,08 |
| U | 94,96 | 94,12 | 94,54 | 95,67 | 93,88 | 94,76 |
| V | 95,56 | 94,12 | 94,84 | 93,23 | 94,62 | 93,92 |
| W | 98,63 | 99,00 | 98,81 | 99,62 | 98,62 | 99,12 |
| X | 97,36 | 96,88 | 97,12 | 96,79 | 97,88 | 97,33 |
| Y | 96,01 | 96,38 | 96,19 | 96,95 | 95,38 | 96,16 |
| Z | 98,76 | 99,38 | 99,07 | 99,13 | 99,62 | 99,38 |

Sumber tabel [laporan CNN](results/metrics/CNN_kelas.csv) dan [laporan ResNet-18](results/metrics/ResNet18_kelas.csv).

</details>

## Analisis kesalahan

![Confusion matrix kedua model dengan label asli pada baris dan prediksi pada kolom](results/figures/confusion_matrix.png)

Baris menunjukkan huruf asli dan kolom menunjukkan prediksi. Diagonal memuat jawaban benar. Grafik menggunakan persentase per baris, sedangkan tabel berikut menampilkan jumlah gambar dari berkas CSV.

| Huruf asli → prediksi | CNN | ResNet-18 |
| --- | ---: | ---: |
| I → L | 191 | 171 |
| L → I | 155 | 169 |
| G → Q | 82 | 74 |
| Q → G | 79 | 80 |
| U → V | 24 | 37 |
| V → U | 25 | 22 |

**I dan L merupakan tantangan utama.** Pada ResNet-18, 340 dari 1.038 kesalahan (32,8%) berasal dari pasangan ini. Model mengurangi kesalahan I → L sebanyak 20 gambar dibanding CNN, tetapi menambah 14 kesalahan L → I. Huruf I memiliki F1 terendah pada kedua model. Kemiripan goresan vertikal pada variasi huruf kapital dan kecil merupakan salah satu kemungkinan penjelasan.

**Keunggulan rata-rata tidak merata.** Untuk huruf V, CNN mencapai F1 94,84% dan ResNet-18 93,92%. Perubahan ini dapat ditelusuri dengan memilih U dan V di halaman Evaluasi.

![Contoh kesalahan pada data uji, dari label asli menuju prediksi masing-masing model](results/figures/contoh_kesalahan.png)

## Penggunaan dari Python

Setelah menyiapkan dependensi dan bobot, jalankan kode ini dari akar repo dengan interpreter proyek. Contoh memakai masukan yang sama dengan gambar pembuka README.

```python
import base64
from pathlib import Path
from src.prediction import Predictor

predictor = Predictor()
image = Path("assets/gradcam/contoh-A.png").read_bytes()
for result in predictor.predict(image):
    print(result["model"], result["top"])
    path = Path(f'{result["model"]}-gradcam.png')
    path.write_bytes(base64.b64decode(result["heat"]))
```

Fungsi [Predictor.predict](src/prediction.py) mengembalikan nama model, tiga pasangan huruf dan skor, peta PNG dalam Base64, serta penanda `active` untuk aktivasi positif. Skor softmax satu gambar tidak menyatakan akurasi model pada populasi.

## Struktur proyek

```text
emnist-letters-web/
├── app.py                     # Halaman Streamlit dan penghubung ke model
├── Buka Latih Huruf.cmd       # Peluncur Windows
├── assets/gradcam/            # Contoh masukan dan dua peta aktual
├── data/README.md             # Sumber dan penempatan data
├── models/                    # Konfigurasi dan bobot terlatih
├── notebooks/                 # Pelatihan dan laporan eksperimen lokal
├── results/
│   ├── figures/               # Kurva, matriks, dan contoh kesalahan
│   └── metrics/               # CSV evaluasi dan riwayat per epoch
├── src/
│   ├── networks.py            # CNN, BasicBlock, dan ResNet-18
│   ├── preprocessing.py       # Praproses citra dari web
│   ├── prediction.py          # Pemuatan bobot dan skor kelas
│   ├── gradcam.py             # Gradien, pembobotan kanal, dan peta
│   └── web/                   # HTML, CSS, dan JavaScript interaktif
├── tests/                     # Uji struktur, input, dan integrasi
├── pyproject.toml             # Dependensi dan perintah PDM
└── pdm.lock                   # Versi dependensi aplikasi
```

## Keterbatasan dan pengembangan

- Hasil berasal dari satu seed pada EMNIST Letters. Pengujian terpisah dengan tulisan pengguna dan foto ponsel diperlukan untuk mengukur performa aplikasi di luar dataset.
- Misi Kata memakai model huruf yang sama tanpa pelatihan ulang. Target hanya dipakai untuk mencocokkan prediksi per posisi di browser. Tulisan sambung dalam satu kotak tidak didukung. Skor latihan terpisah dari evaluasi EMNIST.
- Kuis menggunakan pengenal huruf. Skornya tidak mengukur kerapian, arah goresan, atau keterampilan menulis.
- Evaluasi lanjutan dapat membandingkan ukuran goresan, mengukur latensi CPU, dan memeriksa khusus pasangan I/L dan G/Q. Gunakan data validasi untuk memilih perubahan agar data uji tetap menjadi evaluasi akhir.

## Referensi

- NIST. [The EMNIST Dataset](https://www.nist.gov/itl/products-and-services/emnist-dataset). Sumber data dan definisi pembagian Letters.
- Cohen dkk. [EMNIST: an extension of MNIST to handwritten letters](https://arxiv.org/abs/1702.05373). Latar belakang dataset.
- He dkk. [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385). Arsitektur jaringan residual.
- Selvaraju dkk. [Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization](https://arxiv.org/abs/1610.02391). Metode visualisasi berbasis gradien.
