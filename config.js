/* =========================================================
   KONFIGURASI WEB REFLEKSI & E-SERTIFIKAT MUDA KKA EXPO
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
    nama: "Muda KKA Expo",
    subjudul: "Pameran Interaktif Pengimbasan Pembelajaran Mendalam serta Koding dan Kecerdasan Artifisial",
    penyelenggara: "SDS Plus 2 Al-Muhajirin",
    kota: "Purwakarta",
    tanggal: "2 Desember 2026"
  },

  /* 3. SERTIFIKAT */
  sertifikat: {
    // Nomor: 001/MKE/SDSP2/XII/2026  (angka urut otomatis + akhiran ini)
    akhiranNomor: "MKE/SDSP2/XII/2026",
    sebagai: "Peserta",
    // Kalimat isi. {acara}, {subjudul}, {penyelenggara}, {tanggal} diganti otomatis.
    isi: "atas partisipasinya dalam kegiatan {acara}: {subjudul}, yang diselenggarakan oleh {penyelenggara} pada {tanggal}.",

    // Logo opsional (letakkan file di folder assets/). Kosongkan "" bila tidak dipakai.
    logoKiri: "assets/logo-kemendikdasmen-bbgtk.png",
    logoKanan: "assets/logo-merdeka.png",
    // Logo di tengah atas (urut kiri ke kanan). Kosongkan [] untuk memakai lambang Muda KKA Expo.
    logoTengah: ["assets/logo-yayasan.png", "assets/logo-sekolah.png"],
    logoTengahTinggi: 130,
    logoKiriTinggi: 100,   // tinggi logo di sertifikat (px, kanvas 2000 x 1414)
    logoKananTinggi: 80,

    penandatangan: [
      {
        keterangan: "Mengetahui,",
        jabatan: "Kepala SDS Plus 2 Al-Muhajirin",
        nama: "[Nama Kepala Sekolah]",
        nip: "",                 // opsional, contoh "NIP. 1980..." ; kosongkan bila tidak ada
        ttd: ""                  // opsional, gambar tanda tangan PNG transparan, contoh "assets/ttd-kepsek.png"
      },
      {
        keterangan: "Purwakarta, 2 Desember 2026",
        jabatan: "Ketua Panitia",
        nama: "N. Sri Nurpikawati, S.Pd.",
        nip: "",
        ttd: ""
      }
    ]
  },

  /* 4. FORMULIR */
  sekolah: [
    "SDN Ekologi", "SDN Ciseureuh 5", "SDN Ciseureuh 6", "SDN Ciseureuh 7",
    "SDN Ciseureuh 9", "SDN Citalang 1", "SDN Citalang 2", "SDN 1 Cikumpay",
    "SD Al Hikam", "SDN Salam Mulya", "SDN 2 Cimahi", "SDN 2 Tanjungsari"
  ],
  jabatan: ["Kepala Sekolah", "Guru", "Lainnya"],
  pertanyaan: [
    "Praktik baik apa yang paling berkesan bagi Bapak/Ibu dari Muda KKA Expo?",
    "Apa yang akan Bapak/Ibu coba terapkan di sekolah setelah kegiatan ini?",
    "Dukungan apa yang Bapak/Ibu butuhkan untuk menerapkannya?"
  ],
  minimalKarakterJawaban: 10
};
