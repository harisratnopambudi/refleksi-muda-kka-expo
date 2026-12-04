/* =========================================================
   KONFIGURASI WEB REFLEKSI & E-SERTIFIKAT MUDA EXPO
   Ubah isi file ini saja; file lain tidak perlu disentuh.
   ========================================================= */
window.APP_CONFIG = {
  /* 1. FIREBASE
     Salin dari Firebase Console > Project settings > General > Your apps > SDK setup (Config).
     Selama apiKey masih kosong, web berjalan dalam MODE DEMO (data tidak disimpan). */
  firebase: {
    apiKey: "AIzaSyB_g5Tddr6hZayhcETMKRpP9AHu9dfc21U",
    authDomain: "muda-kka-expo.firebaseapp.com",
    projectId: "muda-kka-expo",
    storageBucket: "muda-kka-expo.firebasestorage.app",
    messagingSenderId: "461935194126",
    appId: "1:461935194126:web:cd32c6b930e3c0ba900c5f"
  },

  /* 2. DATA ACARA */
  acara: {
    nama: "MUDA EXPO",
    subjudul: "Pameran Interaktif Pengimbasan Pembelajaran Mendalam serta Koding dan Kecerdasan Artifisial",
    penyelenggara: "SDS PLUS 2 ALMUHAJIRIN",
    kota: "Purwakarta",
    tanggal: "9 Desember 2026"
  },

  /* Alamat situs (dipakai di QR verifikasi sertifikat) */
  // Kosong = QR memakai alamat situs yang sedang dibuka (untuk uji coba di GitHub Pages).
  // Isi "https://expo.sdplus2almuhajirin.sch.id/" setelah domain sekolah aktif.
  situs: "",

  /* 3. SERTIFIKAT */
  sertifikat: {
    // "qr"     : tanda tangan diganti QR verifikasi keaslian (disarankan, tidak bisa disalin-pakai)
    // "gambar" : memakai gambar tanda tangan (file di kolom ttd)
    modeTtd: "qr",
    // Nomor sertifikat resmi, sama untuk semua peserta.
    // Kosongkan ("") bila ingin nomor urut otomatis: 001/<akhiranNomor>.
    nomorTetap: "421.2/856-Dikdas/2026",
    akhiranNomor: "MKE/SDSP2/XII/2026",
    sebagai: "Peserta",
    // Kalimat isi. {acara}, {subjudul}, {penyelenggara}, {tanggal} diganti otomatis.
    isi: "atas partisipasinya dalam kegiatan {acara}: {subjudul}, yang diselenggarakan oleh {penyelenggara} pada {tanggal}.",

    // Logo berderet di tengah atas, urut kiri ke kanan. tinggi = px pada kanvas 2000 x 1414.
    // Kosongkan [] untuk memakai lambang MUDA EXPO.
    logo: [
      { src: "assets/logo-yayasan.png", tinggi: 72 },
      { src: "assets/logo-sekolah.png", tinggi: 72 },
      { pemisah: true, tinggi: 50 },
      { src: "assets/logo-disdik.png", tinggi: 64 },
      { pemisah: true, tinggi: 50 },
      { src: "assets/logo-kemendikdasmen-bbgtk.png", tinggi: 62 },
      { pemisah: true, tinggi: 50 },
      { src: "assets/logo-merdeka.png", tinggi: 54 }
    ],
    jarakLogo: 36,
    // garis pemisah dibuat sama persis dengan garis di logo Merdeka (tinggi 93% logo, tebal ±4%, warna #044CCC)
    warnaPemisah: "#044CCC",
    tebalPemisah: 2.2,
    latar: true,           // false = sertifikat polos tanpa motif latar

    penandatangan: [
      {
        keterangan: "Mengetahui,",
        jabatan: "Kepala SDS PLUS 2 ALMUHAJIRIN",
        nama: "Hj. Lia Yulindaria, S.P., S.Pd., M.Pd.",
        nip: "NIY. 07699114",     // opsional; kosongkan bila tidak ada
        ttd: "assets/ttd-kepsek.png"                  // opsional, gambar tanda tangan PNG transparan, contoh "assets/ttd-kepsek.png"
      },
      {
        keterangan: "Purwakarta, 9 Desember 2026",
        jabatan: "Ketua Panitia",
        nama: "N. Sri Nurpikawati, S.Pd.",
        nip: "NIY. 13699373",
        ttd: "assets/ttd-ketua.png",
        ttdTinggi: 140                                 // tinggi gambar ttd di sertifikat (px), bawaan 100
      }
    ]
  },

  /* 4. FORMULIR */
  sekolah: [
    "SDN Ekologi Kahuripan Padjajaran", "SDN 5 Ciseureuh", "SDN 6 Ciseureuh", "SDN 7 Ciseureuh",
    "SDN 9 Ciseureuh", "SDN 1 Citalang", "SDN 2 Citalang", "SD Negeri 1 Cikumpay",
    "SDS IT Al Hikam", "SDN Salammulya", "SD Negeri 2 Cimahi", "SD Negeri 2 Tanjung Sari"
  ],
  jabatan: ["Kepala Sekolah", "Guru", "Lainnya"],
  pertanyaan: [
    "Praktik baik apa yang paling berkesan bagi Bapak/Ibu dari MUDA EXPO?",
    "Apa yang akan Bapak/Ibu coba terapkan di sekolah setelah kegiatan ini?",
    "Dukungan apa yang Bapak/Ibu butuhkan untuk menerapkannya?"
  ],
  minimalKarakterJawaban: 10
};
