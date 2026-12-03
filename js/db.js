/* Koneksi Firebase. Bila config belum diisi, berjalan dalam mode demo. */
window.DB = (function () {
  const cfg = window.APP_CONFIG;
  const demo = !cfg.firebase || !cfg.firebase.apiKey;
  let db = null, auth = null;

  if (!demo) {
    firebase.initializeApp(cfg.firebase);
    db = firebase.firestore();
    if (firebase.auth) auth = firebase.auth();
  }

  function pad(n) { return String(n).padStart(3, "0"); }

  /* Simpan refleksi + ambil nomor sertifikat urut (transaksi, aman dipakai bersamaan). */
  const nomorDari = (urut) => cfg.sertifikat.nomorTetap || `${pad(urut)}/${cfg.sertifikat.akhiranNomor}`;

  async function saveReflection(entry) {
    if (demo) {
      await new Promise((r) => setTimeout(r, 500));
      return { id: "demo", nomor: cfg.sertifikat.nomorTetap || `DEMO/${cfg.sertifikat.akhiranNomor}` };
    }
    const counterRef = db.collection("meta").doc("sertifikat");
    const docRef = db.collection("refleksi").doc();
    let urut = 0;
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(counterRef);
      urut = (snap.exists ? snap.data().last : 0) + 1;
      if (snap.exists) tx.update(counterRef, { last: urut });
      else tx.set(counterRef, { last: urut });
      tx.set(docRef, {
        ...entry,
        urut,
        nomor: nomorDari(urut),
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      // Data publik minimal untuk halaman verifikasi (tanpa jawaban refleksi)
      tx.set(db.collection("sertifikat").doc(docRef.id), {
        nama: entry.nama,
        instansi: entry.instansi,
        jabatan: entry.jabatan,
        nomor: nomorDari(urut),
        acara: cfg.acara.nama,
        tanggal: cfg.acara.tanggal,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    });
    return { id: docRef.id, nomor: nomorDari(urut) };
  }

  async function listReflections() {
    if (demo) return [];
    const snap = await db.collection("refleksi").orderBy("createdAt", "desc").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  /* Ambil data sertifikat publik untuk verifikasi. null bila tidak ada. */
  async function getCertificate(id) {
    if (demo) {
      return id === "demo" ? { nama: "Contoh Peserta, S.Pd.", instansi: cfg.sekolah[0], jabatan: "Guru",
        nomor: cfg.sertifikat.nomorTetap, acara: cfg.acara.nama, tanggal: cfg.acara.tanggal } : null;
    }
    const snap = await db.collection("sertifikat").doc(id).get();
    return snap.exists ? snap.data() : null;
  }

  return { demo, saveReflection, listReflections, getCertificate, auth: () => auth };
})();
