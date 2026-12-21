# SEMARANG SMART ROUTE

Sistem edukasi pencarian rute terpendek dan terjauh berbasis graf berbobot Kota Semarang — Matematika Diskrit.

## Mulai cepat (VS Code)

1. Ekstrak ZIP. Buka folder hasil ekstraksi di VS Code (**File → Open Folder**).
2. Pastikan `index.html`, `css/`, `js/`, `data/`, dan `assets/` berada pada level root tersebut.
3. Buka langsung `index.html` di browser, atau gunakan ekstensi Live Server (klik kanan index.html → **Open with Live Server**).
4. Alternatif: jalankan `python -m http.server 8000` dari root lalu buka http://localhost:8000. Algoritma dan graf tidak membutuhkan API eksternal. Ubin OpenStreetMap memerlukan koneksi internet; Leaflet disertakan secara lokal.
5. Pilih V1 dan V12, klik **Bandingkan rute**. Buka proses Dijkstra, jalankan verifikasi dan tes sistem.

## Publikasi GitHub Pages (gratis)

1. Buat repository GitHub, misalnya `semarang-smart-route`. Untuk GitHub Pages pada akun gratis, gunakan repository public. **Periksa izin untuk memublikasikan alamat V1 dan data PDF sebelum menjadikan repository publik.** Jika alamat V1 bersifat pribadi, anonimisasi pada nodes.json dan dataset.js sebelum publikasi.
2. Ekstrak ZIP dan upload **isi** folder hasil ekstraksi ke root repository (jangan upload ZIP saja dan jangan tambahkan satu folder pembungkus). File `.nojekyll` di root ikut disertakan.
3. Commit ke branch `main`. Buka Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)` → Save.
4. Tunggu deployment berstatus sukses pada tab Actions. Buka URL yang tercantum di Settings → Pages (biasanya `https://USERNAME.github.io/semarang-smart-route/`).
5. Uji dari HP dan laptop. Peta memerlukan internet dan ketersediaan tile OpenStreetMap.

Website belum dipublikasikan oleh pembuat paket ini. URL di atas adalah pola, bukan URL aktif yang telah diperiksa.

## Audit sumber PDF

Sumber: *PPT Graph Matematika Diskrit_Austin WIratama_07460.pdf* (Austin Wiratama, A12.2026.07460).
- Slide 3: diagram graf. 17 penghubung fisik; 12 satu arah + 5 dua arah = 22 busur.
- Slide 4–5: 14 nama dan alamat. Koordinat tidak diberikan di PDF.
- Slide 6: adjacency list. Seluruh ketetanggaan konsisten dengan diagram.
- Konflik: pada diagram V6 → V10 = 0,9 km, tetapi narasi contoh memakai 0,8 km. Website mempertahankan diagram sebagai dataset utama.
- Referensi narasi V1 → V3 → V6 → V10 → V12, 3,2 km. Pada diagram, lintasan tersebut justru 3,3 km.
- Dijkstra pada dataset diagram menghasilkan **V1 → V3 → V4 → V5 → V10 → V12 = 3,2 km**.
- DFS/backtracking menghasilkan **V1 → V3 → V6 → V10 → V11 → V12 = 3,6 km**.
- Rute terjauh diartikan sebagai *jalur sederhana*: tidak mengulang simpul. Jika asal sama dengan tujuan, lintasan 0 km dengan satu simpul.
- Model waktu menggunakan 20–30 km/jam berdasarkan PDF. Rentang = floor(jarak/30 × 60) hingga ceil(jarak/20 × 60) menit; bukan informasi trafik. Contoh hasil 3,2 km memberi 6–10 menit menurut formula, berbeda dengan estimasi referensi 10–15 menit tanpa penjelasan tundaan.

## Data lokasi dan peta

Semua alamat utama mengikuti PDF. Kode pos yang tersedia ditambahkan dari hasil pencarian lokasi. Perubahan aktual alamat atau akses jalan tidak diperiksa di lapangan. Sumber koordinat publik dicatat per simpul di `data/nodes.json`, ditampilkan pada popup dan halaman Tentang. V4 memiliki perbedaan sumber; koordinat dipilih dari sumber yang saling sesuai. V9 menggunakan pusat sel plus code 2CJM+6CJ, bukan titik pintu masuk. V14 bersumber dari situs resmi Accor. V1 dan V2 belum mempunyai koordinat yang dapat dikonfirmasi; keduanya tersedia pada graf skematis dan seluruh proses algoritma tetapi tidak memiliki marker geografis palsu. Pada detail lokasi tersedia formulir untuk memasukkan koordinat yang sudah dicek sendiri (sesi saja).

Gambar pada kartu dan popup merupakan ilustrasi pengganti buatan untuk proyek ini, berlabel jelas dan bukan foto lokasi. Tidak ada foto yang digunakan tanpa izin. Garis peta adalah segmen lurus antar koordinat yang tersedia, tidak menunjukkan jalur jalan persis. Peta dasar: OpenStreetMap contributors. Marker tetap tersedia jika ubin peta gagal termuat.

Perbandingan Google Maps menggunakan links dengan asal, tujuan, dan waypoint. Website tidak memakai Directions API; jarak Maps belum diverifikasi sampai pengguna memasukkan jarak yang diperiksa sendiri (ditandai input manual). Kemungkinan waypoint terbatas di perangkat mobile; cek rute di Maps sebelum memasukkan jarak.

## Pengujian

Di website:
- **Verifikasi & Validasi** → Jalankan verifikasi: mengecek 14 simpul, 17 sisi/22 busur, bobot, arah, adjacency list, seluruh 196 pasangan, Dijkstra vs Bellman-Ford, rekonstruksi, relaksasi dan DFS vs enumerasi antrean jalur sederhana.
- **Jalankan validasi**: menjalankan skenario antarmuka yang dapat diuji programatis, membuka popup marker, dan mengembalikan pilihan sebelum tes. Tes perangkat fisik, data Maps aktual, dan foto asli tetap berstatus belum diuji.
- **Pengujian Sistem** → Jalankan semua tes: regresi algoritma, pasangan identik, tidak terjangkau, arah dan keseluruhan pasangan.
- Uji lewat Node.js (tanpa npm install): `node js/test-cli.cjs`.

## Struktur

```
index.html
.nojekyll
css/style.css
js/app.js
js/graph.js
js/dijkstra.js
js/longest-path.js
js/map.js
js/verification.js
js/validation.js
js/tests.js
js/test-cli.cjs
data/nodes.json
data/edges.json
data/dataset.js
assets/images/placeholder.svg
assets/vendor/leaflet/
README.md
```

Data kanonis adalah JSON. Jika memperbarui JSON, sinkronkan `data/dataset.js` (fallback ketika dibuka via file://) menggunakan perintah dari root:

```bash
python -c "import json,pathlib; p=pathlib.Path('data'); d={k:json.loads((p/(k+'.json')).read_text(encoding='utf-8')) for k in ['nodes','edges']}; (p/'dataset.js').write_text('window.SSR_DATA = '+json.dumps(d,ensure_ascii=False)+';',encoding='utf-8')"
```

Leaflet disertakan sesuai lisensinya (lihat `assets/vendor/leaflet/LICENSE`). Kredit peta sesuai atribusi OpenStreetMap. Proyek ini merupakan simulasi akademik, bukan layanan navigasi real-time.
