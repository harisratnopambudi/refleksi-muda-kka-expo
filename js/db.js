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
    });
    return { id: docRef.id, nomor: nomorDari(urut) };
  }

  async function listReflections() {
    if (demo) return [];
    const snap = await db.collection("refleksi").orderBy("createdAt", "desc").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  return { demo, saveReflection, listReflections, auth: () => auth };
})();
