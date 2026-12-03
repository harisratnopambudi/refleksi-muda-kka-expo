# Web Refleksi & E-Sertifikat Muda KKA Expo

Peserta mengisi identitas dan refleksi, lalu langsung mengunduh e-sertifikat (PDF/PNG) atas nama masing-masing.
Panitia melihat rekap dan mengunduh CSV lewat `admin.html`.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Halaman peserta: formulir refleksi + unduh sertifikat |
| `admin.html` | Halaman panitia: rekap, cari, lihat refleksi, unduh ulang sertifikat, ekspor CSV |
| `config.js` | **Satu-satunya file yang perlu diubah**: Firebase, data acara, penandatangan, logo, pertanyaan |
| `js/cert.js` | Pembuat sertifikat (canvas) |
| `verifikasi.html` | Halaman cek keaslian sertifikat (dibuka dari QR) |
| `js/qrcode.js` | Pustaka QR (qrcode-generator, MIT) |
| `js/db.js` | Koneksi Firebase + nomor sertifikat otomatis |
| `firestore.rules` | Aturan keamanan database |
| `assets/` | Tempat logo dan gambar tanda tangan (opsional) |

Selama `firebase.apiKey` di `config.js` masih kosong, web berjalan dalam **mode demo**: formulir dan sertifikat bisa dicoba, tetapi data tidak disimpan.

## Langkah pemasangan Firebase (±10 menit)

1. Buka https://console.firebase.google.com → **Add project** → beri nama (misal `muda-kka-expo`).
2. **Build → Firestore Database → Create database** → pilih lokasi `asia-southeast2 (Jakarta)` → *Start in production mode*.
3. **Firestore → Rules** → tempel isi `firestore.rules` → ganti `email.panitia@contoh.com` dengan email panitia → **Publish**.
4. **Build → Authentication → Get started → Email/Password → Enable**. Lalu tab **Users → Add user** untuk email panitia tadi (+ kata sandi).
5. **Project settings (ikon gerigi) → General → Your apps → ikon `</>` (Web)** → daftarkan aplikasi → salin objek `firebaseConfig` ke bagian `firebase` di `config.js`.
6. Unggah seluruh folder ke hosting (GitHub Pages, Firebase Hosting, atau subdomain sendiri). Bila memakai domain sendiri, tambahkan domainnya di **Authentication → Settings → Authorized domains** agar login admin berjalan.

## Melengkapi sertifikat (di `config.js`)

- `penandatangan[0].nama` → nama Kepala Sekolah (sekarang masih `[Nama Kepala Sekolah]`).
- `nip` → opsional, kosongkan bila tidak ada.
- `ttd` → opsional, gambar tanda tangan PNG berlatar transparan, misal `assets/ttd-kepsek.png`.
- `logoKiri` / `logoKanan` → opsional, misal `assets/logo-sekolah.png`.
- `nomorTetap` → nomor resmi yang tercetak di semua sertifikat (`421.2/856-Dikdas/2026`). Kosongkan untuk memakai nomor urut otomatis `001/<akhiranNomor>`.

## Catatan

- Nomor urut peserta (`urut`) tetap dicatat lewat transaksi Firestore, aman walau banyak peserta mengirim bersamaan.
- Peserta yang membuka ulang web di HP yang sama bisa mengunduh lagi sertifikatnya (tersimpan di perangkat).
- Bila peserta kehilangan sertifikat, panitia bisa mengunduh ulang dari `admin.html` (tombol **Sertifikat**).
- CSV memakai pemisah titik koma (`;`) agar langsung rapi saat dibuka di Excel berbahasa Indonesia.

## Domain

Situs dilayani GitHub Pages di **https://expo.sdplus2almuhajirin.sch.id/** (file `CNAME`).

Di pengelola DNS domain sekolah, tambahkan record:

| Tipe  | Nama   | Nilai                          |
|-------|--------|--------------------------------|
| CNAME | `expo` | `harisratnopambudi.github.io.` |

Setelah DNS aktif, centang **Enforce HTTPS** di Settings → Pages, lalu tambahkan `expo.sdplus2almuhajirin.sch.id` di Firebase **Authentication → Settings → Authorized domains**.

## Verifikasi sertifikat (QR)

Dengan `sertifikat.modeTtd: "qr"`, tanda tangan di sertifikat diganti QR. QR membuka
`verifikasi.html?id=<id>&p=<penandatangan>` yang menampilkan data sertifikat dari koleksi Firestore `sertifikat`
(nama, instansi, nomor, tanggal, tanpa jawaban refleksi). Sertifikat yang dipalsukan atau QR yang disalin ke dokumen lain
tidak akan cocok dengan data ini. Ganti ke `"gambar"` bila ingin memakai gambar tanda tangan.

Penting: pasang ulang `firestore.rules` terbaru (ada aturan baru untuk koleksi `sertifikat`).
