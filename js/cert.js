/* Pembuat e-sertifikat (canvas -> PNG / PDF). Dipakai oleh index.html dan admin.html. */
window.Cert = (function () {
  const W = 2000, H = 1414; // A4 landscape, ±170 dpi
  const STAND = ["#C2255C", "#6741D9", "#C2410C", "#FCC419", "#1971C2", "#2B8A3E"];
  const INK = "#1F2433", MUTED = "#5B6170", LINE = "#D9DCE3", GOLD = "#B8892B";
  const SANS = '"Plus Jakarta Sans", system-ui, sans-serif';
  const SERIF = '"Playfair Display", Georgia, serif';

  function loadImg(src) {
    return new Promise((res) => {
      if (!src) return res(null);
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = src;
    });
  }

  async function ensureFonts() {
    if (!document.fonts) return;
    try {
      await Promise.all([
        `400 30px ${SANS}`, `600 30px ${SANS}`, `700 30px ${SANS}`, `800 30px ${SANS}`,
        `italic 700 100px ${SERIF}`
      ].map((f) => document.fonts.load(f)));
    } catch (e) { /* lanjut dengan font cadangan */ }
  }

  function fill(t, a) {
    return t.replace(/\{acara\}/g, a.nama).replace(/\{subjudul\}/g, a.subjudul)
      .replace(/\{penyelenggara\}/g, a.penyelenggara).replace(/\{tanggal\}/g, a.tanggal);
  }

  function wrapLines(ctx, text, maxW) {
    const words = text.split(/\s+/); const lines = []; let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function spaced(ctx, text, x, y, spacing) {
    // teks rata tengah dengan jarak huruf (tanpa bergantung ctx.letterSpacing)
    const chars = [...text];
    const total = chars.reduce((s, c) => s + ctx.measureText(c).width, 0) + spacing * (chars.length - 1);
    let cx = x - total / 2;
    ctx.textAlign = "left";
    for (const c of chars) { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + spacing; }
    ctx.textAlign = "center";
  }

  function emblem(ctx, cx, cy, r) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = r * 0.2;
    for (let i = 0; i < 6; i++) {
      const a0 = (-90 + i * 60 + 4) * Math.PI / 180, a1 = (-90 + (i + 1) * 60 - 4) * Math.PI / 180;
      ctx.strokeStyle = STAND[i];
      ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
    }
    ctx.strokeStyle = INK; ctx.lineWidth = r * 0.07; ctx.lineJoin = "round";
    const s = r * 0.32;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.55, cy - s * 0.6); ctx.lineTo(cx - s * 1.25, cy); ctx.lineTo(cx - s * 0.55, cy + s * 0.6);
    ctx.moveTo(cx + s * 0.55, cy - s * 0.6); ctx.lineTo(cx + s * 1.25, cy); ctx.lineTo(cx + s * 0.55, cy + s * 0.6);
    ctx.moveTo(cx + s * 0.25, cy - s * 0.85); ctx.lineTo(cx - s * 0.25, cy + s * 0.85);
    ctx.stroke();
    ctx.restore();
  }

  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* motif jalur sirkuit di sudut (tema koding), sx/sy = arah ke dalam */
  function circuit(ctx, ox, oy, sx, sy, k) {
    const paths = [
      [[0, 70], [150, 70], [200, 120], [330, 120]],
      [[0, 120], [90, 120], [150, 180], [150, 260]],
      [[70, 0], [70, 110], [120, 160]],
      [[130, 0], [130, 40], [190, 40], [240, 90], [420, 90]],
      [[0, 200], [60, 200], [100, 240], [100, 330]],
      [[220, 0], [220, 20], [300, 20], [340, 60], [520, 60]],
      [[0, 280], [40, 320], [40, 420]]
    ];
    ctx.save();
    ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
    paths.forEach((p, i) => {
      const col = rgba(STAND[i % STAND.length], 0.22);
      ctx.strokeStyle = col; ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      p.forEach(([x, y], j) => { const X = ox + sx * x * k, Y = oy + sy * y * k; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
      ctx.stroke();
      const [ex, ey] = p[p.length - 1];
      ctx.beginPath(); ctx.arc(ox + sx * ex * k, oy + sy * ey * k, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.restore();
  }

  function background(ctx) {
    // kertas
    ctx.fillStyle = "#FCFBF7"; ctx.fillRect(88, 88, W - 176, H - 176);
    // pola titik halus
    ctx.fillStyle = "rgba(31,36,51,0.055)";
    for (let y = 112; y < H - 100; y += 30) for (let x = 112; x < W - 100; x += 30) {
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    // cincin besar samar di belakang nama
    ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = 34;
    for (let i = 0; i < 6; i++) {
      const a0 = (-90 + i * 60 + 3) * Math.PI / 180, a1 = (-90 + (i + 1) * 60 - 3) * Math.PI / 180;
      ctx.strokeStyle = rgba(STAND[i], 0.055);
      ctx.beginPath(); ctx.arc(W / 2, 700, 430, a0, a1); ctx.stroke();
    }
    ctx.restore();
    // sirkuit di sudut kiri atas dan kanan bawah
    circuit(ctx, 88, 88, 1, 1, 0.6);
    circuit(ctx, W - 88, H - 88, -1, -1, 0.6);
  }

  /* data: {nama, instansi, jabatan, nomor} ; cfg: APP_CONFIG */
  async function render(data, cfg) {
    await ensureFonts();
    const A = cfg.acara, S = cfg.sertifikat;
    const logoList = S.logo || [];
    const loaded = await Promise.all([...logoList.map((l) => loadImg(l.src)), ...S.penandatangan.map((p) => loadImg(p.ttd))]);
    // item deretan: logo, atau garis pemisah ({ pemisah: true })
    const logos = logoList.map((l, i) => l.pemisah ? { sep: true, h: l.tinggi || 64 } : (loaded[i] && { im: loaded[i], h: l.tinggi || 64 })).filter(Boolean);
    const ttds = loaded.slice(logoList.length);
    const pakaiQR = S.modeTtd === "qr" && data.id;

    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";

    // latar & bingkai
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);
    const seg = W / 6;
    STAND.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(i * seg, 0, seg + 1, 22); ctx.fillRect(i * seg, H - 22, seg + 1, 22); });
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(70, 70, W - 140, H - 140);
    if (S.latar !== false) background(ctx);
    ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.strokeRect(88, 88, W - 176, H - 176);

    // deretan logo di tengah atas (atau lambang acara bila tidak ada logo)
    if (logos.some((l) => !l.sep)) {
      const gap = S.jarakLogo || 44, cy = 190, SEP_W = S.tebalPemisah || 2.2;
      const ws = logos.map((l) => l.sep ? SEP_W : l.im.width * (l.h / l.im.height));
      let x = W / 2 - (ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)) / 2;
      logos.forEach((l, k) => {
        if (l.sep) { ctx.fillStyle = S.warnaPemisah || "#044CCC"; ctx.fillRect(x, cy - l.h / 2, SEP_W, l.h); }
        else ctx.drawImage(l.im, x, cy - l.h / 2, ws[k], l.h);
        x += ws[k] + gap;
      });
    } else {
      emblem(ctx, W / 2, 205, 68);
    }

    // judul
    ctx.fillStyle = INK; ctx.font = `800 92px ${SANS}`;
    spaced(ctx, "SERTIFIKAT", W / 2, 375, 18);
    ctx.fillStyle = MUTED; ctx.font = `500 28px ${SANS}`;
    ctx.fillText(`Nomor: ${data.nomor}`, W / 2, 425);

    ctx.fillStyle = INK; ctx.font = `400 32px ${SANS}`;
    ctx.fillText("diberikan kepada", W / 2, 505);

    // nama (diperkecil otomatis bila panjang)
    let fs = 112;
    ctx.font = `italic 700 ${fs}px ${SERIF}`;
    while (ctx.measureText(data.nama).width > 1500 && fs > 56) { fs -= 4; ctx.font = `italic 700 ${fs}px ${SERIF}`; }
    ctx.fillStyle = INK; ctx.fillText(data.nama, W / 2, 622);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W / 2 - 520, 656); ctx.lineTo(W / 2 + 520, 656); ctx.stroke();

    // instansi
    ctx.fillStyle = INK; ctx.font = `600 34px ${SANS}`;
    const inst = [data.jabatan, data.instansi].filter(Boolean).join(" · ");
    ctx.fillText(inst, W / 2, 712);

    // sebagai + isi
    ctx.font = `700 38px ${SANS}`; ctx.fillStyle = STAND[0];
    ctx.fillText(`sebagai ${S.sebagai}`, W / 2, 790);
    ctx.font = `400 30px ${SANS}`; ctx.fillStyle = INK;
    const lines = wrapLines(ctx, fill(S.isi, A), 1450);
    lines.forEach((l, i) => ctx.fillText(l, W / 2, 850 + i * 44));

    // tanda tangan
    const n = S.penandatangan.length;
    const top = 1052;
    S.penandatangan.forEach((p, i) => {
      const cx = n === 1 ? W / 2 : 520 + i * ((W - 1040) / (n - 1));
      ctx.fillStyle = INK; ctx.font = `400 28px ${SANS}`;
      ctx.fillText(p.keterangan || "", cx, top);
      ctx.fillText(p.jabatan || "", cx, top + 40);
      if (pakaiQR) {
        drawQR(ctx, verifyUrl(cfg, data.id, i), cx, top + 114, 118);
      } else if (ttds[i]) {
        let h = S.penandatangan[i].ttdTinggi || 100, w = ttds[i].width * (h / ttds[i].height);
        if (w > 440) { w = 440; h = ttds[i].height * (w / ttds[i].width); }
        ctx.drawImage(ttds[i], cx - w / 2, top + 108 - h / 2, w, h);
      }
      ctx.font = `700 30px ${SANS}`;
      ctx.fillText(p.nama || "", cx, top + 196);
      const nw = ctx.measureText(p.nama || "").width;
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - nw / 2, top + 206); ctx.lineTo(cx + nw / 2, top + 206); ctx.stroke();
      if (p.nip) { ctx.font = `400 26px ${SANS}`; ctx.fillText(p.nip, cx, top + 240); }
    });

    if (pakaiQR) {
      ctx.fillStyle = MUTED; ctx.font = `400 21px ${SANS}`;
      const host = (cfg.situs || location.origin).replace(/^https?:\/\//, "").replace(/\/$/, "");
      ctx.fillText(`Ditandatangani secara elektronik. Pindai kode QR untuk memeriksa keaslian sertifikat di ${host}`, W / 2, 1322);
    }

    return c;
  }

  function verifyUrl(cfg, id, p) {
    const base = cfg.situs || new URL(".", location.href).href;
    return `${base.replace(/\/?$/, "/")}verifikasi.html?id=${encodeURIComponent(id)}&p=${p}`;
  }

  // Gambar QR (qrcode-generator) di tengah (cx, cy) dengan sisi `size` px.
  function drawQR(ctx, text, cx, cy, size) {
    if (typeof qrcode !== "function") return;
    const qr = qrcode(0, "M"); qr.addData(text); qr.make();
    const n = qr.getModuleCount(), quiet = 2, cell = size / (n + quiet * 2);
    const x0 = cx - size / 2, y0 = cy - size / 2;
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(x0, y0, size, size);
    ctx.fillStyle = "#1F2433";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) ctx.fillRect(Math.floor(x0 + (c + quiet) * cell), Math.floor(y0 + (r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
    }
  }

  function safeName(s) { return (s || "sertifikat").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "_").slice(0, 60); }

  function downloadPNG(canvas, nama) {
    canvas.toBlob((b) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = `Sertifikat_${safeName(nama)}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, "image/png");
  }

  function downloadPDF(canvas, nama) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 297, 210);
    pdf.save(`Sertifikat_${safeName(nama)}.pdf`);
  }

  return { render, downloadPNG, downloadPDF };
})();
