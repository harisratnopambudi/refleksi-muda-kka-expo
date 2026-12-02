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

  function drawLogo(ctx, img, x, cy, maxH, maxW, align) {
    if (!img) return;
    let h = maxH, w = img.width * (h / img.height);
    if (w > maxW) { w = maxW; h = img.height * (w / img.width); }
    ctx.drawImage(img, align === "right" ? x - w : x, cy - h / 2, w, h);
  }

  /* data: {nama, instansi, jabatan, nomor} ; cfg: APP_CONFIG */
  async function render(data, cfg) {
    await ensureFonts();
    const A = cfg.acara, S = cfg.sertifikat;
    const tengahSrc = S.logoTengah || [];
    const [logoL, logoR, ...rest] = await Promise.all([
      loadImg(S.logoKiri), loadImg(S.logoKanan), ...tengahSrc.map(loadImg), ...S.penandatangan.map((p) => loadImg(p.ttd))
    ]);
    const logoMid = rest.slice(0, tengahSrc.length).filter(Boolean);
    const ttds = rest.slice(tengahSrc.length);

    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";

    // latar & bingkai
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);
    const seg = W / 6;
    STAND.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(i * seg, 0, seg + 1, 22); ctx.fillRect(i * seg, H - 22, seg + 1, 22); });
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(70, 70, W - 140, H - 140);
    ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.strokeRect(88, 88, W - 176, H - 176);

    // logo + lambang
    drawLogo(ctx, logoL, 150, 205, S.logoKiriTinggi || 100, 640, "left");
    drawLogo(ctx, logoR, W - 150, 205, S.logoKananTinggi || 80, 640, "right");
    if (logoMid.length) {
      const h = S.logoTengahTinggi || 130, gap = 36;
      const ws = logoMid.map((im) => im.width * (h / im.height));
      let x = W / 2 - (ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)) / 2;
      logoMid.forEach((im, i) => { ctx.drawImage(im, x, 205 - h / 2, ws[i], h); x += ws[i] + gap; });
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
    const top = 1072;
    S.penandatangan.forEach((p, i) => {
      const cx = n === 1 ? W / 2 : 520 + i * ((W - 1040) / (n - 1));
      ctx.fillStyle = INK; ctx.font = `400 28px ${SANS}`;
      ctx.fillText(p.keterangan || "", cx, top);
      ctx.fillText(p.jabatan || "", cx, top + 40);
      if (ttds[i]) {
        const h = 100, w = ttds[i].width * (h / ttds[i].height);
        ctx.drawImage(ttds[i], cx - w / 2, top + 56, w, h);
      }
      ctx.font = `700 30px ${SANS}`;
      ctx.fillText(p.nama || "", cx, top + 196);
      const nw = ctx.measureText(p.nama || "").width;
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - nw / 2, top + 206); ctx.lineTo(cx + nw / 2, top + 206); ctx.stroke();
      if (p.nip) { ctx.font = `400 26px ${SANS}`; ctx.fillText(p.nip, cx, top + 240); }
    });

    return c;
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
