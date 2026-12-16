# Data Hasil Olahan: Keandalan Akses PONED/PONEK Kabupaten Wonosobo

Folder ini berisi data hasil olahan yang digunakan dalam paper dan peta web SIGAP Ibu Wonosobo. Seluruh data diolah dengan QGIS 3.40 LTR dan GRASS GIS (*r.cost*). Data masukan asli (RBI, DEMNAS, InaRISK, dan WorldPop) tidak disertakan karena dapat diunduh langsung dari penyedianya.

## Struktur folder

```
data_penelitian/
├── vektor/sigap_ibu_wonosobo.gpkg   GeoPackage, enam lapisan
├── raster/                          GeoTIFF 30 m, enam berkas
├── tabel/                           CSV ringkasan, lima berkas
└── model/                           model Graphical Modeler QGIS (.model3)
```

## Sistem koordinat

Semua lapisan vektor dan raster memakai WGS 84 / UTM zona 49S (EPSG:32749) dengan satuan meter. Raster berukuran sel 30 m × 30 m (1.464 kolom × 1.769 baris) dan saling berimpit. Kolom `lintang` dan `bujur` pada tabel fasilitas dinyatakan dalam derajat desimal WGS 84 (EPSG:4326).

## Sumber data masukan

| Data | Sumber | Keterangan |
|---|---|---|
| Batas desa, jaringan jalan, badan air | Rupabumi Indonesia (RBI) 1:25.000, Badan Informasi Geospasial | Kelas jalan dari atribut `REMARK` |
| Model elevasi | DEMNAS, Badan Informasi Geospasial | Tujuh lembar 0,27 detik busur, dicuplik ulang ke 30 m (metode rerata) |
| Bahaya longsor | Indeks bahaya tanah longsor InaRISK, BNPB | Kelas tinggi: indeks > 0,666 |
| Perempuan usia subur (WUS) | WorldPop Age and Sex Structures 2023 (R2024B) | Perempuan 15–49 tahun, resolusi 100 m, diubah menjadi titik |
| Lokasi PONED/PONEK | Dinas Kesehatan Provinsi Jawa Tengah | Koordinat diverifikasi ulang oleh peneliti |

## Lapisan vektor (`vektor/sigap_ibu_wonosobo.gpkg`)

### `batas_kabupaten` (1 fitur, poligon)
Batas administrasi Kabupaten Wonosobo.

### `batas_kecamatan` (15 fitur, poligon)
Batas kecamatan yang diperoleh dari penggabungan (*dissolve*) batas desa RBI.

### `desa_prioritas` (265 fitur, poligon)

| Kolom | Satuan | Keterangan |
|---|---|---|
| `kode_desa` | | Kode wilayah desa/kelurahan (Kemendagri) dari RBI |
| `nama_desa`, `kecamatan` | | Nama desa/kelurahan dan kecamatan |
| `jumlah_wus` | jiwa | Jumlah WUS di dalam desa (WorldPop 2023) |
| `waktu_normal_menit` | menit | Rerata waktu tempuh berbobot WUS ke fasilitas terdekat, kondisi normal |
| `waktu_longsor_menit` | menit | Rerata waktu tempuh berbobot WUS ke fasilitas terdekat, skenario longsor |
| `tambahan_waktu_menit` | menit | Selisih kedua kolom sebelumnya |
| `persen_wus_lebih120_normal` | % | Persentase WUS dengan waktu tempuh lebih dari 120 menit, kondisi normal |
| `persen_wus_lebih120_longsor` | % | Idem, skenario longsor |
| `skor_waktu`, `skor_wus`, `skor_longsor`, `skor_jalan` | 1–5 | Rerata skor keempat parameter di dalam desa (*Zonal statistics*) |
| `indeks_prioritas` | 1–5 | Rerata indeks prioritas dengan bobot AHP |
| `peringkat` | | Peringkat indeks prioritas (1 = paling tinggi) |
| `kelas_prioritas` | | Lima kelas *natural breaks* (Jenks) dari `indeks_prioritas` |
| `indeks_bobot_sama` | 1–5 | Indeks dengan bobot sama (0,25 untuk setiap parameter), untuk uji sensitivitas |
| `indeks_bobot_anggraini` | 1–5 | Indeks dengan bobot rujukan Anggraini dan Pratama, untuk uji sensitivitas |

Batas kelas `kelas_prioritas`: sangat rendah 1,34–1,65; rendah 1,65–1,87; sedang 1,87–2,12; tinggi 2,12–2,42; sangat tinggi 2,42–2,89.

Bobot AHP yang dipakai adalah waktu tempuh 0,483, kepadatan WUS 0,272, bahaya longsor 0,157, dan kerapatan jalan 0,088 (CR = 0,005).

### `fasilitas_poned_ponek` (10 fitur, titik)

| Kolom | Keterangan |
|---|---|
| `kode`, `nama`, `jenis` | Kode fasilitas, nama, dan jenis layanan (PONED atau PONEK) |
| `alamat`, `tempat_tidur` | Alamat dan jumlah tempat tidur menurut sumber (0 berarti tidak tercatat) |
| `dasar_status`, `sumber_koordinat` | Dasar penetapan status layanan dan asal koordinat |
| `lintang`, `bujur` | Koordinat dalam derajat desimal |
| `wus_terlayani` | Jumlah WUS yang fasilitas terdekatnya adalah fasilitas ini (kondisi normal, jiwa) |
| `waktu_rerata_menit` | Rerata waktu tempuh berbobot WUS ke fasilitas ini (menit) |
| `pangsa_wus_persen` | Persentase `wus_terlayani` terhadap seluruh WUS kabupaten |

### `jalan_rawan_longsor` (1.331 fitur, garis)
Ruas jalan RBI yang melintasi zona bahaya longsor tinggi dan diperlakukan sebagai tertutup pada skenario longsor. Kolom `kelas_jalan` berisi kolektor, lokal, atau lingkungan; `kecepatan_kmj` berisi kecepatan rencana yang dipakai pada permukaan biaya (40, 20, atau 15 km/jam); `kabupaten` menunjukkan kabupaten asal ruas, karena analisis mencakup *buffer* 3 km di luar batas Wonosobo.

### `zona_bahaya_longsor_tinggi` (1.161 fitur, poligon)
Hasil vektorisasi sel InaRISK kelas tinggi (indeks > 0,666) setelah dicuplik ulang ke 30 m. Cakupannya meliputi wilayah *buffer* 3 km.

## Raster (`raster/`)

| Berkas | Tipe | NoData | Keterangan |
|---|---|---|---|
| `waktu_tempuh_normal_menit.tif` | Float32 | −9999 | Waktu tempuh ke fasilitas PONED/PONEK terdekat, kondisi normal (menit) |
| `waktu_tempuh_longsor_menit.tif` | Float32 | −9999 | Waktu tempuh ke fasilitas terdekat, skenario longsor (menit) |
| `tambahan_waktu_menit.tif` | Float32 | −9999 | Selisih waktu tempuh skenario longsor terhadap kondisi normal (menit) |
| `skor_bahaya_longsor.tif` | Byte | 0 | Skor bahaya longsor 1–5 hasil reklasifikasi indeks InaRISK |
| `indeks_prioritas.tif` | Float32 | −9999 | Indeks prioritas AHP per sel, rentang 1–5 |
| `kelas_prioritas.tif` | Byte | 0 | Lima kelas interval sama dari indeks prioritas (1 = sangat rendah, 5 = sangat tinggi) |

Semua raster dipotong ke batas Kabupaten Wonosobo. Sel badan air tidak memiliki nilai waktu tempuh karena diperlakukan sebagai penghalang. Tiga sel yang terkurung badan air pada raster waktu tempuh bernilai sangat besar (di atas 20.000 menit); sel tersebut tidak berpenduduk dan tidak memengaruhi ringkasan berbobot WUS. Untuk visualisasi di QGIS, gunakan batas peregangan *Cumulative count cut* atau batas tetap 0–180 menit.

Waktu tempuh dihitung dengan *r.cost* (gerak *knight's move*) di atas permukaan friksi gabungan. Sel jalan memakai kecepatan rencana kelas jalan, sedangkan sel di luar jalan memakai kecepatan berjalan kaki fungsi Tobler, V = 6 · exp(−3,5 · |S + 0,05|). Pada skenario longsor, sel jalan di dalam zona bahaya tinggi dianggap tertutup bagi kendaraan tetapi tetap dapat dilalui dengan berjalan kaki.

## Tabel (`tabel/`)

| Berkas | Isi |
|---|---|
| `desa_prioritas.csv` | Atribut lapisan `desa_prioritas` tanpa geometri, diurutkan menurut peringkat |
| `fasilitas_poned_ponek.csv` | Atribut lapisan `fasilitas_poned_ponek` |
| `kecamatan.csv` | Rerata waktu tempuh berbobot WUS per kecamatan ke fasilitas terdekat dan ke RS PONEK, beserta persentase WUS yang menjangkau RS PONEK dalam 60 menit |
| `cakupan_kabupaten.csv` | Persentase WUS kabupaten yang terjangkau dalam 30, 60, 90, dan 120 menit, untuk fasilitas terdekat dan RS PONEK |
| `jalan_rawan_per_kelas.csv` | Panjang total jalan, panjang jalan di zona bahaya tinggi, dan persentasenya menurut kelas jalan |

Berkas CSV disimpan dengan pengodean UTF-8 dan pemisah koma; tanda desimal memakai titik.

## Model (`model/`)

`model_sigap_ibu_wonosobo.model3` adalah model *Graphical Modeler* QGIS 3.40 yang merangkai tahapan utama pengolahan: kemiringan lereng dan kecepatan Tobler, rasterisasi jalan menurut kelas, permukaan friksi normal dan longsor, waktu tempuh kumulatif *r.cost*, reklasifikasi empat parameter, dan *weighted overlay* berbobot AHP. Masukannya adalah DEM 30 m, lapisan jalan dengan kolom `kec_kmj`, badan air, raster indeks bahaya longsor 30 m, titik fasilitas, dan raster kepadatan WUS. Keluarannya adalah friksi normal, waktu tempuh normal dan longsor, tambahan waktu tempuh, serta indeks prioritas.

Untuk membukanya, pilih *Processing > Graphical Modeler*, lalu *Open Model*. Model juga dapat ditambahkan ke *Processing Toolbox* melalui *Models > Add Model to Toolbox*. Batas kelas kuantil kepadatan WUS dan kerapatan jalan sudah tertulis di dalam model sesuai hasil penelitian.

## Membuka data di QGIS

1. Seret `vektor/sigap_ibu_wonosobo.gpkg` ke kanvas QGIS, lalu pilih lapisan yang ingin dimuat.
2. Seret berkas GeoTIFF dari folder `raster/`. Proyeksi akan dikenali otomatis sebagai EPSG:32749.
3. Berkas CSV dapat dibuka dengan *Layer > Add Layer > Add Delimited Text Layer* (tanpa geometri) atau dengan aplikasi lembar kerja.

## Sitasi

Feriska, D. K. J. (2026). *Keandalan akses ke puskesmas PONED dan rumah sakit PONEK di Kabupaten Wonosobo pada skenario penutupan jalan akibat longsor* [Data set]. Program Studi Magister Teknik Geomatika, Universitas Gadjah Mada. https://github.com/diandrakjferiska/sigap-ibu-wonosobo
