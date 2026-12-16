# SIGAP Ibu Wonosobo

**Sistem Informasi Geospasial Akses PONED/PONEK**: peta web keandalan akses perempuan usia subur (WUS) ke puskesmas PONED dan rumah sakit PONEK di Kabupaten Wonosobo, pada kondisi normal dan pada skenario penutupan jalan akibat longsor.

Halaman: Beranda (ringkasan temuan, kurva cakupan interaktif, galeri fasilitas), Peta Interaktif (skenario normal dan longsor, tema raster 30 m, pembanding geser, profil desa, kartu fasilitas berfoto, bobot AHP yang dapat diubah, unduhan CSV, tur fitur), Tentang, Metodologi, serta Panduan dan FAQ.

Situs: https://sigap-ibu-wonosobo.vercel.app
Video presentasi: https://youtu.be/rYu4wtAbOcw

- Pengolahan: QGIS 3.40 LTR dan GRASS GIS (*r.cost*)
- Peta web: dikembangkan dari ekspor qgis2web (Leaflet) dengan grafik Plotly; huruf Public Sans, Source Serif 4, dan IBM Plex Mono (SIL Open Font License)
- Data: RBI 1:25.000 dan DEMNAS (BIG), indeks bahaya longsor InaRISK (BNPB), WorldPop 2023, lokasi PONED/PONEK Dinas Kesehatan Provinsi Jawa Tengah; peta dasar © Esri, © OpenStreetMap contributors

## Data penelitian
Folder [`data_penelitian/`](data_penelitian/) berisi data hasil olahan yang dipakai dalam paper dan peta web: GeoPackage (batas kabupaten, kecamatan, desa prioritas, fasilitas, jalan rawan, zona bahaya longsor tinggi), raster GeoTIFF 30 m (waktu tempuh normal dan longsor, tambahan waktu, skor bahaya longsor, indeks dan kelas prioritas), tabel ringkasan CSV, serta model *Graphical Modeler* QGIS (`.model3`). Penjelasan setiap kolom tersedia di [`data_penelitian/README.md`](data_penelitian/README.md). Folder ini tidak ikut diterbitkan ke Vercel.

Disusun oleh Diandra Keisya Jihan Feriska (26/589498/PTK/17376), Program Studi Magister Teknik Geomatika, Departemen Teknik Geodesi, Fakultas Teknik, Universitas Gadjah Mada, 2026.

## Publikasi
Situs ini statis (tanpa proses *build*), sehingga dapat diterbitkan dengan:
- **GitHub Pages**: Settings > Pages > Source: *Deploy from a branch*, Branch: `main`, folder `/ (root)`.
- **Vercel**: Add New > Project > impor repository ini, Framework Preset *Other*, Build Command dikosongkan.
