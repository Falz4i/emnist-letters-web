# EMNIST Letters

Sumber resmi [NIST](https://www.nist.gov/itl/products-and-services/emnist-dataset) · [Unduh arsip gzip seluruh varian](https://biometrics.nist.gov/cs_links/EMNIST/gzip.zip)

Pada laptop proyek, lima berkas sudah ada di `../EMNIST Letters/` relatif terhadap akar repo. Tidak perlu menyalinnya. Untuk komputer baru, ekstrak hanya lima berkas berikut dari arsip ZIP ke `data/raw/` di dalam repo. Pertahankan kompresi .gz.

- emnist-letters-mapping.txt
- emnist-letters-train-images-idx3-ubyte.gz
- emnist-letters-train-labels-idx1-ubyte.gz
- emnist-letters-test-images-idx3-ubyte.gz
- emnist-letters-test-labels-idx1-ubyte.gz

Setiap kelas memiliki 4.800 contoh latih dan 800 contoh uji. Label asli 1–26 harus dipetakan ke indeks 0–25 untuk klasifikasi. Periksa orientasi citra IDX dengan menampilkan contoh huruf setelah transposisi. Gambar dari kanvas web yang sudah tegak tidak memerlukan transposisi IDX.
