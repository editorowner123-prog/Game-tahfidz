/* ===== tanah.js — Tanah garapan: beli petak tanah di sisi utara/selatan desa, jadikan sawah (sayur),
   kebun (buah) atau taman, panen, simpan di gudang, lalu jual di pasar. Butuh luas.js, hub.js.
   Data di progres pemain: S.lahan = { l: { <id>: { j:'sawah'|'kebun'|'taman', c:<tanaman|hiasan>, t:<waktu tanam> } }, hasil: { <tanaman>: jumlah } }
   Harga beli: Keping Bintang (dari Jalur Hafizh / misi) ATAU emas (lebih mahal). ===== */
const LAHAN_CAP = [4, 6, 8, 10, 12, 14];                       // batas jumlah tanah per tingkat
const HARGA_KEPING = [2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24];
const KURS_EMAS = 120;                                          // 1 Keping Bintang = 120 emas (beli pakai emas lebih mahal)
const GUDANG_MAKS = 60;
const TANAM = {
  kangkung: { nm: 'Kangkung', jenis: 'sawah', menit: 30, bibit: 5, unit: 3, n: 6, tier: 0, w: '#4fae4a' },
  terong: { nm: 'Terong', jenis: 'sawah', menit: 120, bibit: 12, unit: 7, n: 6, tier: 0, w: '#7a4aa8' },
  cabai: { nm: 'Cabai', jenis: 'sawah', menit: 240, bibit: 25, unit: 12, n: 6, tier: 1, w: '#d8402e' },
  pepaya: { nm: 'Pepaya', jenis: 'kebun', menit: 480, bibit: 40, unit: 33, n: 4, tier: 0, w: '#f08a2a' },
  pisang: { nm: 'Pisang', jenis: 'kebun', menit: 720, bibit: 60, unit: 48, n: 4, tier: 1, w: '#f2c93a' },
  mangga: { nm: 'Mangga', jenis: 'kebun', menit: 1440, bibit: 90, unit: 72, n: 4, tier: 2, w: '#f0a52e' }
};
const TAMAN = { bunga: { nm: 'Taman bunga', harga: 60 }, rindang: { nm: 'Taman pohon rindang', harga: 80 }, kolam: { nm: 'Kolam teratai', harga: 120 } };
const JENIS_LAHAN = { sawah: 'Sawah sayur', kebun: 'Kebun buah', taman: 'Taman' };

const LH = { k: '', a: [], o: [] };                              // slot, benda di peta
const lahanData = () => { if (!S.lahan || typeof S.lahan !== 'object') S.lahan = {}; if (!S.lahan.l || typeof S.lahan.l !== 'object') S.lahan.l = {}; if (!S.lahan.hasil || typeof S.lahan.hasil !== 'object') S.lahan.hasil = {}; return S.lahan };
const lahanJumlah = () => Object.keys(lahanData().l).length;
const lahanCap = () => LAHAN_CAP[Math.min(LAHAN_CAP.length - 1, Math.max(0, S.tier | 0))];
const lahanHarga = n => { const k = HARGA_KEPING[Math.min(HARGA_KEPING.length - 1, n)]; return { keping: k, emas: k * KURS_EMAS } };
const gudangTotal = () => Object.values(lahanData().hasil).reduce((a, b) => a + (b | 0), 0);

/* ---------- letak petak: dua baris di utara dan selatan desa, dihitung dari jalan agar tidak menabrak sungai, jalan, danau ---------- */
function lahanSlot() {
  const key = MM + '|' + NB; if (LH.k === key) return LH.a;
  const c = (NB - 1) / 2, iB = BB + c * BS + 6, v1 = MM - BB, iMax = v1 + 3, kol = [], out = [];
  for (let k = 0; ; k++) { const i0 = iB + 4 + 6 * k; if (i0 + 5 > iMax) break; kol.push(['r' + k, i0, k + .5]) }
  for (let k = 0; ; k++) { const i0 = iB - 9 - 6 * k; if (i0 < 0) break; kol.push(['l' + k, i0, k + 1]) }
  for (let row = 0; row < 2; row++) for (const [side, j0] of [['U', BB - 1 - 5 - 6 * row], ['S', v1 + 1 + 6 * row]]) for (const [cid, i0, jr] of kol) out.push({ id: side + row + cid, i0, j0, ord: row * 10 + jr + (side === 'S' ? .1 : 0) });
  out.sort((a, b) => a.ord - b.ord); LH.k = key; LH.a = out; return out;
}
// dipakai alamBangun supaya bukit, pohon, dan ladang tidak menutupi petak
function lahanZona(i, j, m) { return lahanSlot().some(s => i > s.i0 - 1 - m && i < s.i0 + 6 + m && j > s.j0 - 1 - m && j < s.j0 + 6 + m) }
function lahanKena(ti, tj) {
  const [oi, oj] = selAsal(Math.floor(ti), Math.floor(tj));
  const s = lahanSlot().find(x => oi >= x.i0 && oi < x.i0 + 5 && oj >= x.j0 && oj < x.j0 + 5);
  return s && lahanTampil(s) ? s : null;
}
function lahanTampil(s) { const d = lahanData(); return !!d.l[s.id] || (!window.TAMU && lahanJumlah() < lahanCap()) }

/* ---------- tahap tumbuh ---------- */
function lahanTahap(d) {
  if (!d || !d.c || !TANAM[d.c] || !d.t) return { st: 0, sisa: 0, siap: false, frac: 0 };
  const tot = TANAM[d.c].menit * 60e3, w = Date.now() - d.t, frac = Math.max(0, Math.min(1, w / tot));
  return { st: frac >= 1 ? 3 : Math.min(2, Math.floor(frac * 3)), sisa: Math.max(0, tot - w), siap: frac >= 1, frac };
}
function fmtSisaL(ms) { const m = Math.ceil(ms / 60e3); return m >= 60 ? `${Math.floor(m / 60)} j ${m % 60} m` : `${m} menit` }
function hargaPasar(c) { const t = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); let h = 0; for (const ch of t + c) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return .8 + (h % 46) / 100 }   // 0,80–1,25 tiap hari
const hargaJual = c => Math.max(1, Math.round(TANAM[c].unit * hargaPasar(c)));

/* ---------- gambar ---------- */
function sprPapanJual() {
  return spr('lh|papan', 340, 300, 170, 120, g => {
    for (const [a, b] of [[.5, .5], [4.5, .5], [.5, 4.5], [4.5, 4.5]]) { const [x, y] = P(a, b); line(g, [[x, y], [x, y - 20]], '#8a5a3a', 3.2); line(g, [[x, y - 20], [x + 1, y - 22]], '#c9a070', 4) }
    const [x, y] = P(4.1, 4.1); shadowE(g, x, y + 2, 14, 6, .22); line(g, [[x, y], [x, y - 52]], '#8a5a3a', 5);
    g.fillStyle = '#d8b274'; g.strokeStyle = '#8a5a3a'; g.lineWidth = 2.2; g.fillRect(x - 27, y - 74, 54, 28); g.strokeRect(x - 27, y - 74, 54, 28);
    g.fillStyle = '#5a3a22'; g.font = "800 14px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.fillText('DIJUAL', x, y - 54);
  });
}
function gambarTanamanSawah(g, c, x, y, st, rr) {
  const s = [.3, .55, .85, 1][st], col = TANAM[c].w;
  g.fillStyle = 'rgba(40,25,10,.18)'; g.beginPath(); g.ellipse(x, y + 1, 11 * s, 4 * s, 0, 0, 7); g.fill();
  if (st === 0) { g.fillStyle = '#6cc058'; g.beginPath(); g.arc(x, y - 2, 2.6, 0, 7); g.fill(); return }
  const n = c === 'kangkung' ? 6 : 5;
  for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + (k - (n - 1) / 2) * .5 + (rr() - .5) * .2, L = (c === 'kangkung' ? 22 : 17) * s; g.strokeStyle = c === 'kangkung' ? '#5cbc52' : '#4a9a46'; g.lineWidth = c === 'kangkung' ? 3.2 : 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke() }
  if (c !== 'kangkung') { g.fillStyle = '#4fa24a'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + (k - 1.5) * 6 * s, y - 12 * s - (k % 2) * 4, 6 * s, 4 * s, 0, 0, 7); g.fill() } }
  if (st === 3 && c !== 'kangkung') for (let k = 0; k < 3; k++) { g.fillStyle = col; g.beginPath(); if (c === 'terong') g.ellipse(x + (k - 1) * 8, y - 8 + (k % 2) * 3, 4, 7, .2 * (k - 1), 0, 7); else g.ellipse(x + (k - 1) * 8, y - 9 + (k % 2) * 3, 2.6, 6.5, .35 * (k - 1), 0, 7); g.fill() }
  if (st === 3 && c === 'kangkung') { g.fillStyle = '#7fd46c'; g.beginPath(); g.arc(x, y - 22, 4, 0, 7); g.fill() }
}
function gambarPohonBuah(g, c, x, y, st, rr) {
  const s = [.3, .55, .8, 1][st], col = TANAM[c].w; shadowE(g, x, y + 2, 26 * s, 9 * s, .22);
  if (c === 'pepaya') { const h = 56 * s; line(g, [[x, y], [x, y - h]], '#a98a5a', 6 * s + 1); g.fillStyle = '#4fa24a'; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .5; g.strokeStyle = '#4fa24a'; g.lineWidth = 6 * s + 1; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + Math.cos(a) * 18 * s, y - h + Math.sin(a) * 18 * s - 6, x + Math.cos(a) * 32 * s, y - h + Math.sin(a) * 26 * s + 8); g.stroke() }
    if (st === 3) for (let k = 0; k < 3; k++) { g.fillStyle = col; g.beginPath(); g.ellipse(x + (k - 1) * 8, y - h + 6 + (k % 2) * 3, 5, 8, 0, 0, 7); g.fill() } }
  else if (c === 'pisang') { const h = 42 * s; line(g, [[x, y], [x, y - h]], '#8aa860', 7 * s + 1); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .55; g.fillStyle = '#5cb04e'; g.beginPath(); g.ellipse(x + Math.cos(a) * 20 * s, y - h + Math.sin(a) * 14 * s, 17 * s, 6 * s, a + Math.PI / 2 * .2, 0, 7); g.fill() }
    if (st === 3) { g.fillStyle = col; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + 8 + k * 2, y - h + 10 + k * 4, 3, 7, -.4, 0, 7); g.fill() } } }
  else { const h = 34 * s; line(g, [[x, y], [x, y - h]], '#7a5a3a', 8 * s + 1); for (const [dx, dy, r] of [[0, -h - 14, 24], [-16, -h - 4, 17], [16, -h - 6, 18], [0, -h + 2, 17]]) { g.fillStyle = (dy % 2 ? '#4a8a42' : '#3f7a3c'); g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill() }
    if (st === 3) for (const [dx, dy] of [[-10, -h - 8], [10, -h - 14], [2, -h - 2], [-16, -h + 4]]) { g.fillStyle = col; g.beginPath(); g.ellipse(x + dx, y + dy, 4.5, 6, .3, 0, 7); g.fill() } }
}
function sprLahan(d, gy) {
  const j = d && d.j, c = d && d.c, tp = lahanTahap(d), st = tp.st, key = `lh|${j || 'kosong'}|${c || '-'}|${j === 'taman' ? 0 : st}`;
  return spr(key, 340, 300, 170, 120, g => {
    const rr = mulb(61 + (c ? c.length : 0) * 7);
    if (j === 'sawah' && c && TANAM[c]) { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const [x, y] = P(1 + a * 1.5, 1 + b * 1.5); gambarTanamanSawah(g, c, x, y, st, rr) } }
    else if (j === 'kebun' && c && TANAM[c]) { for (const [a, b] of [[1.3, 1.3], [3.7, 1.3], [1.3, 3.7], [3.7, 3.7]]) { const [x, y] = P(a, b); gambarPohonBuah(g, c, x, y, st, rr) } }
    else if (j === 'taman') {
      if (c === 'bunga') { const cols = ['#ff7a8a', '#ffd24a', '#fff', '#c58aff', '#ff9a4a']; for (let k = 0; k < 34; k++) { const [x, y] = P(.6 + rr() * 3.8, .6 + rr() * 3.8); g.strokeStyle = '#4a9a46'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 7); g.stroke(); g.fillStyle = cols[k % 5]; g.beginPath(); g.arc(x, y - 9, 3.6, 0, 7); g.fill(); g.fillStyle = '#ffe89a'; g.beginPath(); g.arc(x, y - 9, 1.3, 0, 7); g.fill() } }
      else if (c === 'rindang') { for (const [a, b, r] of [[1.1, 1.2, 1], [3.8, 1.5, .9], [2.3, 3.7, 1.1]]) { const [x, y] = P(a, b); shadowE(g, x, y + 2, 28 * r, 10 * r, .22); line(g, [[x, y], [x, y - 36 * r]], '#7a5a3a', 8 * r); for (const [dx, dy, rad] of [[0, -50, 22], [-14, -40, 16], [14, -42, 17]]) { g.fillStyle = dy === -50 ? '#4f9a4a' : '#468a42'; g.beginPath(); g.arc(x + dx * r, y + dy * r, rad * r, 0, 7); g.fill() } }
        const [bx, by] = P(3.6, 3.4); box(g, 3.3, 3.2, .8, .35, 0, 8, '#a8784a') }
      else { const [x, y] = P(2.5, 2.5); g.fillStyle = '#e8d7a8'; g.beginPath(); g.ellipse(x, y, 80, 40, 0, 0, 7); g.fill(); g.fillStyle = '#6cc0e0'; g.beginPath(); g.ellipse(x, y, 68, 33, 0, 0, 7); g.fill(); for (const [dx, dy] of [[-24, -4], [18, 8], [-4, 12], [30, -8]]) { g.fillStyle = '#4fae5a'; g.beginPath(); g.ellipse(x + dx, y + dy, 11, 5, 0, 0, 7); g.fill(); g.fillStyle = '#ff9ab8'; g.beginPath(); g.arc(x + dx, y + dy - 3, 3.4, 0, 7); g.fill() } }
    }
    if (tp.siap) { const [x, y] = P(2.5, 2.5, 78); g.fillStyle = '#ffd84a'; g.strokeStyle = '#b8801a'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#7a4a10'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x - 1.5, y + 5); g.lineTo(x + 7, y - 5); g.stroke() }
  });
}
function gambarTanahLahan(g, s, d) {
  const i0 = s.i0, j0 = s.j0, rect = (a, b, w, h) => [Q(i0 + a, j0 + b), Q(i0 + a + w, j0 + b), Q(i0 + a + w, j0 + b + h), Q(i0 + a, j0 + b + h)];
  if (!d) { poly(g, rect(.2, .2, 4.6, 4.6), 'rgba(222,208,150,.55)'); g.setLineDash([6, 6]); const r = rect(.2, .2, 4.6, 4.6); line(g, [...r, r[0]], 'rgba(150,120,60,.55)', 2); g.setLineDash([]); return }
  const j = d.j, dasar = j === 'sawah' ? '#8d6238' : j === 'kebun' ? '#a6c46a' : j === 'taman' ? '#8fd070' : '#b8935f';
  poly(g, rect(.1, .1, 4.8, 4.8), '#9a7448'); poly(g, rect(.3, .3, 4.4, 4.4), dasar);
  if (j === 'sawah') for (let a = 0; a < 3; a++) { const p = Q(i0 + 1 + a * 1.5 - .5, j0 + .5), q = Q(i0 + 1 + a * 1.5 - .5, j0 + 4.5); line(g, [p, q], '#6f4a28', 3.4) }
  if (j === 'kebun') for (const [a, b] of [[1.3, 1.3], [3.7, 1.3], [1.3, 3.7], [3.7, 3.7]]) { const [x, y] = Q(i0 + a, j0 + b); g.fillStyle = 'rgba(100,70,30,.35)'; g.beginPath(); g.ellipse(x, y, 30, 15, 0, 0, 7); g.fill() }
  if (j === 'taman') { const p = Q(i0 + .3, j0 + 2.5), q = Q(i0 + 4.7, j0 + 2.5); line(g, [p, q], '#efe2c4', 12) }
  const r = rect(.1, .1, 4.8, 4.8); line(g, [...r, r[0]], '#a8784a', 4.2); line(g, [...r, r[0]], '#c9a070', 1.8);
  for (const p of r) { g.fillStyle = '#8a5a3a'; g.beginPath(); g.arc(p[0], p[1], 3.6, 0, 7); g.fill() }
}
function lahanBangun(gy) {
  LH.o = [];
  const d = lahanData();
  for (const s of lahanSlot()) {
    if (!lahanTampil(s)) continue; const rec = d.l[s.id];
    itemTanah(s.i0, s.j0, 5, 5, g => gambarTanahLahan(g, s, rec));
    const o = { i: s.i0, j: s.j0, n: 5, d: 0, s: () => { const r = lahanData().l[s.id]; return r ? sprLahan(r, gy) : sprPapanJual() } };
    BENDA.push(o); LH.o.push({ s, o });
  }
}
function lahanLabel() {
  if (cam.z < .6 || !LH.o.length) return;
  for (const { s, o } of LH.o) {
    const rec = lahanData().l[s.id], [sx, sy] = w2s(...P(o.i + 2.5, o.j + 2.5, 110)); if (sx < -80 || sx > W + 80 || sy < -40 || sy > H + 40) continue;
    if (!rec) { const h = lahanHarga(lahanJumlah()); pill(sx, sy, 'Tanah dijual', `${h.keping} keping / ${h.emas} emas`, 'rgba(255,250,242,.92)', '#4a2a2a', '#c9a070'); continue }
    if (rec.j === 'taman') { pill(sx, sy, TAMAN[rec.c] ? TAMAN[rec.c].nm : 'Taman', 'milik desa', 'rgba(255,250,242,.9)', '#4a2a2a', '#8fd070'); continue }
    if (!rec.c || !TANAM[rec.c]) { pill(sx, sy, JENIS_LAHAN[rec.j] || 'Tanah', 'siap ditanami', 'rgba(255,250,242,.9)', '#4a2a2a', '#b8935f'); continue }
    const tp = lahanTahap(rec); pill(sx, sy, TANAM[rec.c].nm, tp.siap ? 'Siap dipanen!' : 'sisa ' + fmtSisaL(tp.sisa), tp.siap ? '#ffe9a0' : 'rgba(255,250,242,.9)', '#4a2a2a', TANAM[rec.c].w);
  }
}

/* ---------- lembar tanah ---------- */
const naikLahan = () => { save(); hud(); if (typeof layoutHub === 'function') layoutHub() };
function bukaLahan(s) {
  const d = lahanData(), rec = d.l[s.id];
  if (window.TAMU) { toast(rec ? (rec.j === 'taman' ? `${(TAMAN[rec.c] || {}).nm || 'Taman'} milik ${TAMU.v.nama || 'pemilik desa'}.` : rec.c && TANAM[rec.c] ? `${JENIS_LAHAN[rec.j]}: ${TANAM[rec.c].nm}.` : `${JENIS_LAHAN[rec.j] || 'Tanah'} milik ${TAMU.v.nama || 'pemilik desa'}.`) : 'Tanah kosong.'); return }
  const [bi, bj] = [s.i0 + 2.5, s.j0 + 2.5], fokus = () => { try { const o = LH.o.find(x => x.s.id === s.id); if (o) focusAt(...P(o.o.i + 2.5, o.o.j + 2.5, 30), .32, Math.max(cam.z, .8)) } catch (e) { } };
  let html;
  if (!rec) {
    const n = lahanJumlah(), cap = lahanCap(), h = lahanHarga(n), kp = (S.keping || 0) >= h.keping, em = S.gold >= h.emas;
    html = head('Tanah dijual', `Tanah milikmu ${n}/${cap}`) + `<div class="sb"><p class="p">Petak tanah kosong di dekat desamu. Bisa dijadikan sawah sayur, kebun buah, atau taman.</p>
      <div class="list"><div class="li"><div><b>Harga petak ke-${n + 1}</b><small>Keping Bintang dari misi dan Jalur Hafizh. Kalau pakai emas, harganya lebih tinggi.</small></div></div></div>
      <div class="row"><button class="btn b-gold" id="lhK" ${kp ? '' : 'disabled'}>${h.keping} Keping Bintang</button><button class="btn b-soft" id="lhE" ${em ? '' : 'disabled'}>${h.emas} emas</button></div>
      <p class="note">Kamu punya ${S.keping || 0} keping dan ${S.gold} emas. Batas tanah naik saat desa naik tingkat (sekarang ${cap}).</p></div>`;
  } else if (!rec.j) {
    html = head('Tanah milikmu', 'Pilih mau dijadikan apa') + `<div class="sb"><div class="list">
      <div class="li"><div><b>Sawah sayur</b><small>Kangkung, terong, cabai. Cepat panen.</small></div><button class="btn b-green" data-jn="sawah">Pilih</button></div>
      <div class="li"><div><b>Kebun buah</b><small>Pepaya, pisang, mangga. Lama tumbuh, hasil lebih mahal.</small></div><button class="btn b-green" data-jn="kebun">Pilih</button></div>
      <div class="li"><div><b>Taman</b><small>Hiasan desa: bunga, pohon rindang, kolam teratai. Tidak menghasilkan.</small></div><button class="btn b-green" data-jn="taman">Pilih</button></div></div></div>`;
  } else if (rec.j === 'taman') {
    const pil = Object.entries(TAMAN).map(([k, v]) => `<div class="li"><div><b>${v.nm}</b><small>${rec.c === k ? 'Terpasang' : v.harga + ' emas'}</small></div>${rec.c === k ? '<span class="tag">Terpasang</span>' : `<button class="btn b-soft" data-tm="${k}" ${S.gold >= v.harga ? '' : 'disabled'}>Pasang</button>`}</div>`).join('');
    html = head('Taman', rec.c && TAMAN[rec.c] ? TAMAN[rec.c].nm : 'Belum ditata') + `<div class="sb"><div class="list">${pil}</div><div class="row"><button class="btn b-soft" id="lhKosong">Jadikan tanah kosong lagi</button></div></div>`;
  } else if (rec.c && TANAM[rec.c]) {
    const T = TANAM[rec.c], tp = lahanTahap(rec), penuh = gudangTotal() + T.n > GUDANG_MAKS;
    html = head(T.nm, JENIS_LAHAN[rec.j]) + `<div class="sb"><div class="list"><div class="li"><div><b>${tp.siap ? 'Siap dipanen!' : 'Sedang tumbuh'}</b><small>${tp.siap ? `Hasil ${T.n} ${T.nm.toLowerCase()}, sekitar ${T.n * T.unit} emas di pasar.` : `Sisa ${fmtSisaL(tp.sisa)} · ${Math.round(tp.frac * 100)}%`}</small></div></div></div>
      <div class="row">${tp.siap ? `<button class="btn b-gold" id="lhPanen" ${penuh ? 'disabled' : ''}>Panen</button>` : ''}<button class="btn b-soft" id="lhCabut">${tp.siap ? 'Buang hasil' : 'Cabut tanaman'}</button></div>
      ${penuh && tp.siap ? '<p class="note">Gudang penuh. Jual hasil panen di pasar dulu.</p>' : ''}</div>`;
  } else {
    const pil = Object.entries(TANAM).filter(([, v]) => v.jenis === rec.j).map(([k, v]) => { const ok = (S.tier | 0) >= v.tier, cukup = S.gold >= v.bibit; return `<div class="li"><div><b>${v.nm}</b><small>${ok ? `Tumbuh ${v.menit >= 60 ? v.menit / 60 + ' jam' : v.menit + ' menit'} · hasil ${v.n} (±${v.n * v.unit} emas) · bibit ${v.bibit} emas` : 'Terbuka di tingkat ' + TIERS[v.tier].nm}</small></div>${ok ? `<button class="btn b-green" data-tn="${k}" ${cukup ? '' : 'disabled'}>Tanam</button>` : '<span class="tag">Terkunci</span>'}</div>` }).join('');
    html = head(JENIS_LAHAN[rec.j], 'Pilih tanaman') + `<div class="sb"><div class="list">${pil}</div><div class="row"><button class="btn b-soft" id="lhKosong">Ganti jenis tanah</button></div></div>`;
  }
  sheet(html); fokus(); const sh = $('sheet');
  const beli = jenis => { const n = lahanJumlah(), h = lahanHarga(n); if (n >= lahanCap() || d.l[s.id]) return; if (jenis === 'k') { if ((S.keping || 0) < h.keping) return; S.keping -= h.keping } else { if (S.gold < h.emas) return; S.gold -= h.emas } d.l[s.id] = { j: null, c: null, t: 0 }; if (window.sfx) sfx('koin'); naikLahan(); toast('Tanah dibeli. Pilih mau dijadikan apa.'); bukaLahan(s) };
  if ($('lhK')) $('lhK').onclick = () => beli('k'); if ($('lhE')) $('lhE').onclick = () => beli('e');
  sh.querySelectorAll('[data-jn]').forEach(b => b.onclick = () => { rec.j = b.dataset.jn; rec.c = null; rec.t = 0; naikLahan(); bukaLahan(s) });
  sh.querySelectorAll('[data-tm]').forEach(b => b.onclick = () => { const v = TAMAN[b.dataset.tm]; if (S.gold < v.harga) return; S.gold -= v.harga; rec.c = b.dataset.tm; if (window.sfx) sfx('bangun'); naikLahan(); bukaLahan(s) });
  sh.querySelectorAll('[data-tn]').forEach(b => b.onclick = () => { const v = TANAM[b.dataset.tn]; if (S.gold < v.bibit || (S.tier | 0) < v.tier) return; S.gold -= v.bibit; rec.c = b.dataset.tn; rec.t = Date.now(); lahanSiapCatat(); if (window.sfx) sfx('ketuk'); save(); hud(); toast(`${v.nm} ditanam. Panen dalam ${v.menit >= 60 ? v.menit / 60 + ' jam' : v.menit + ' menit'}.`); closeSheet() });
  if ($('lhKosong')) $('lhKosong').onclick = () => { rec.j = null; rec.c = null; rec.t = 0; naikLahan(); bukaLahan(s) };
  if ($('lhCabut')) $('lhCabut').onclick = () => { rec.c = null; rec.t = 0; lahanSiapCatat(); save(); closeSheet(); toast('Tanaman dicabut.') };
  if ($('lhPanen')) $('lhPanen').onclick = () => { const r = panenSatu(s.id); if (r) { closeSheet(); toast(`Panen ${r.n} ${r.nm}. Jual di pasar untuk jadi emas.`) } };
}
// waktu panen terdekat, dibaca server untuk notifikasi "Panen siap"
function lahanSiapCatat() { const d = lahanData(); let m = 0; for (const r of Object.values(d.l)) if (r && r.c && TANAM[r.c] && r.t) { const s = r.t + TANAM[r.c].menit * 60e3; if (s > Date.now() && (!m || s < m)) m = s } if (m) d.siap = m; else delete d.siap }
function panenSatu(id) {
  const d = lahanData(), rec = d.l[id]; if (!rec || !rec.c || !TANAM[rec.c]) return null; const T = TANAM[rec.c];
  if (!lahanTahap(rec).siap) return null; if (gudangTotal() + T.n > GUDANG_MAKS) return null;
  d.hasil[rec.c] = (d.hasil[rec.c] | 0) + T.n; rec.c = null; rec.t = 0; lahanSiapCatat(); if (window.capCatat) capCatat('panen', 1); if (window.sfx) sfx('koin'); save(); return { n: T.n, nm: T.nm.toLowerCase() };
}

/* ---------- gudang & pasar ---------- */
function bukaPasar() {
  if (window.TAMU) return; const d = lahanData();
  const ada = Object.entries(d.hasil).filter(([k, v]) => v > 0 && TANAM[k]), siap = Object.entries(d.l).filter(([, r]) => r.c && TANAM[r.c] && lahanTahap(r).siap).length;
  const baris = ada.map(([k, v]) => { const p = hargaJual(k), m = hargaPasar(k); return `<div class="li"><div><b>${TANAM[k].nm} × ${v}</b><small>${p} emas per buah · harga hari ini ${m >= 1.05 ? 'naik' : m <= .95 ? 'turun' : 'biasa'}</small></div><div class="row" style="margin:0"><button class="btn b-soft" data-j1="${k}">Jual 1</button><button class="btn b-gold" data-jall="${k}">Jual semua (${p * v})</button></div></div>` }).join('') || '<p class="note">Gudang kosong. Tanam dan panen dulu di tanah milikmu.</p>';
  const total = ada.reduce((a, [k, v]) => a + hargaJual(k) * v, 0);
  sheet(head('Gudang dan pasar', `Gudang ${gudangTotal()}/${GUDANG_MAKS} · tanah ${lahanJumlah()}/${lahanCap()}`) + `<div class="sb"><div class="list">${baris}</div>
    <div class="row">${siap ? `<button class="btn b-green" id="psPanen">Panen semua yang siap (${siap})</button>` : ''}${ada.length ? `<button class="btn b-gold" id="psAll">Jual semua (${total} emas)</button>` : ''}</div>
    <p class="note">Harga pasar berubah tiap hari. Emas bisa dipakai untuk meningkatkan bangunan. Tanah baru dibeli dengan Keping Bintang atau emas lewat papan "Dijual" di sisi utara dan selatan desa.</p></div>`);
  const sh = $('sheet'), jual = (k, n) => { const m = Math.min(n, d.hasil[k] | 0); if (m <= 0) return; S.gold += hargaJual(k) * m; d.hasil[k] -= m; if (!d.hasil[k]) delete d.hasil[k]; if (window.sfx) sfx('koin'); save(); hud(); bukaPasar() };
  sh.querySelectorAll('[data-j1]').forEach(b => b.onclick = () => jual(b.dataset.j1, 1));
  sh.querySelectorAll('[data-jall]').forEach(b => b.onclick = () => jual(b.dataset.jall, 1e9));
  if ($('psAll')) $('psAll').onclick = () => { let t = 0; for (const [k, v] of ada) { t += hargaJual(k) * v; delete d.hasil[k] } S.gold += t; if (window.sfx) sfx('koin'); save(); hud(); toast(`Terjual ${t} emas.`); bukaPasar() };
  if ($('psPanen')) $('psPanen').onclick = () => { let n = 0; for (const id of Object.keys(d.l)) if (panenSatu(id)) n++; if (!n) toast('Gudang penuh. Jual dulu.'); bukaPasar() };
}

/* ---------- koreksi dari admin (diambil dari server, diterapkan di sini) ---------- */
async function lahanKoreksi() {
  if (window.TAMU || typeof NET === 'undefined' || NET.demo || !NET.P || !NET.sb || typeof S === 'undefined') return;
  try {
    const r = await netRpc('game_koreksi_ambil', { p_tipe: NET.P.tipe, p_id: NET.P.id }); const k = (r && r.koreksi) || []; if (!k.length) return;
    const ket = [];
    for (const x of k) {
      if (x.jenis === 'emas') { S.gold = Math.max(0, S.gold + x.nilai); ket.push((x.nilai > 0 ? '+' : '') + x.nilai + ' emas') }
      else if (x.jenis === 'keping') { S.keping = Math.max(0, (S.keping || 0) + x.nilai); ket.push((x.nilai > 0 ? '+' : '') + x.nilai + ' keping') }
      else if (x.jenis === 'pasukan') { S.pas = Math.max(0, (S.pas || 0) + x.nilai); ket.push((x.nilai > 0 ? '+' : '') + x.nilai + ' pasukan') }
      else if (x.jenis === 'reset_lahan') { S.lahan = { l: {}, hasil: {} }; ket.push('tanah diatur ulang') }
    }
    save(); hud(); if (typeof layoutHub === 'function' && CUR === 'hub') layoutHub(); const lain = k.filter(x => x.oleh === 'liga').map(x => x.catatan + ': +' + x.nilai + ' Keping Bintang'); toast(k.every(x => x.oleh === 'liga') ? lain.join('. ') + '.' : 'Admin menyesuaikan progresmu: ' + ket.join(', ') + '.');
    try { if (typeof netSimpanSekarang === 'function') netSimpanSekarang() } catch (e) { }
  } catch (e) { }
}
setInterval(() => { if (typeof CUR !== 'undefined' && CUR === 'hub' && !document.hidden) lahanKoreksi() }, 5 * 60e3);
