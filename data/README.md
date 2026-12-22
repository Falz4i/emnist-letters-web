# EMNIST Letters

**[Unduh EMNIST-Letters.zip (36 MB)](https://github.com/Falz4i/emnist-letters-web/releases/download/dataset-emnist-letters-v1/EMNIST-Letters.zip)** · [Sumber resmi NIST](https://www.nist.gov/itl/products-and-services/emnist-dataset) · [Arsip NIST seluruh varian](https://biometrics.nist.gov/cs_links/EMNIST/gzip.zip)

Arsip NIST (sekitar 562 MB) mencakup enam varian EMNIST. ZIP proyek (35,92 MB) hanya memuat lima berkas varian Letters dan mencakup seluruh 145.600 gambar, yaitu 124.800 gambar latih dan 20.800 gambar uji. [Lihat perbandingan arsip dan pembagian data](../README.md#dataset).

Untuk Colab, unggah ZIP saat notebook memintanya. Untuk pelatihan lokal, ekstrak ZIP ke `data/raw/` di dalam repo. Biarkan berkas `.gz` tetap terkompresi.

SHA-256 ZIP proyek untuk verifikasi unduhan adalah `64216f6fbe7f014a6d813279f03e8aff7b2de19bd89b2fc53704d57201b1ebcc`.

Jika mengunduh arsip lengkap dari NIST, pilih hanya lima berkas berikut.

- emnist-letters-mapping.txt
- emnist-letters-train-images-idx3-ubyte.gz
- emnist-letters-train-labels-idx1-ubyte.gz
- emnist-letters-test-images-idx3-ubyte.gz
- emnist-letters-test-labels-idx1-ubyte.gz

Setiap kelas memiliki 4.800 contoh latih dan 800 contoh uji. Label asli 1–26 harus dipetakan ke indeks 0–25 untuk klasifikasi. Periksa orientasi citra IDX dengan menampilkan contoh huruf setelah transposisi. Gambar dari kanvas web yang sudah tegak tidak memerlukan transposisi IDX.
