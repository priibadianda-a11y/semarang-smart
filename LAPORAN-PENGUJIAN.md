# Laporan pengujian paket

## Hasil yang telah dijalankan pada lingkungan pembuatan
- Node.js menjalankan `js/test-cli.cjs`: **9/9 tes lulus**, termasuk seluruh verifikasi.
- 14 simpul, 17 sisi fisik, 5 dua arah, 22 busur.
- Seluruh 196 pasangan asal-tujuan diperiksa: Dijkstra vs Bellman-Ford dan DFS vs enumerasi jalur sederhana; semua pemeriksaan algoritma lulus.
- Sintaks JavaScript semua modul diperiksa dengan `node --check`.
- Struktur paket, referensi file lokal, konsistensi JSON dan dataset fallback, serta archive ZIP diperiksa.

## Batasan verifikasi
- Render dan operasi visual browser belum dapat diverifikasi di lingkungan pembuatan: Chromium lokal tidak tersedia; browser cloud menolak koneksi server lokal dan akses file lokal. Jangan mengartikan tes algoritma Node.js sebagai bukti fungsi UI berjalan pada setiap browser.
- Validasi sistem pada website dirancang melakukan interaksi DOM aktual dan memeriksa hasil. Status awal BELUM DIUJI; jalankan setelah membuka pada browser Anda.
- Pengujian fisik Android, iPhone, ubin OpenStreetMap, foto lokasi asli, dan jarak Google Maps aktual belum dilakukan. Foto pengganti diberi label jelas, dan koordinat V1/V2 tidak direkayasa.
- Hasil tidak dipaksakan agar sesuai narasi PDF. Konflik V6 → V10 muncul pada laporan audit.
