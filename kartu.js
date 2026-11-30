/* ===== kartu.js — kartu hasil untuk status WA / Story ===== */
function bintangJalan(g, cx, cy, R, r, isi, garis) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r : R; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) } g.closePath(); g.fillStyle = isi; g.fill(); if (garis) { g.lineWidth = 6; g.strokeStyle = garis; g.stroke() } }
function khatam(g, cx, cy, R, warna, lw = 3) { g.strokeStyle = warna; g.lineWidth = lw; for (const rot of [0, Math.PI / 4]) { g.beginPath(); for (let k = 0; k < 4; k++) { const a = rot + k * Math.PI / 2 + Math.PI / 4; g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R) } g.closePath(); g.stroke() } }
function siluetMasjid(g, cx, by, sk, warna, aksen) {
  g.save(); g.translate(cx, by); g.scale(sk, sk); g.fillStyle = warna;
  g.fillRect(-150, -60, 300, 60); g.fillRect(150, -190, 34, 190); g.beginPath(); g.moveTo(140, -190); g.lineTo(167, -240); g.lineTo(194, -190); g.fill();
  const atap = (y, w, h) => { g.beginPath(); g.moveTo(-w, y); g.lineTo(0, y - h); g.lineTo(w, y); g.closePath(); g.fill() };
  atap(-56, 175, 56); g.fillRect(-110, -122, 220, 14); atap(-108, 125, 44); g.fillRect(-70, -164, 140, 12); atap(-152, 82, 58);
  g.fillStyle = aksen; g.beginPath(); g.arc(0, -214, 9, 0, 7); g.fill(); g.fillRect(-3, -240, 6, 22);
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 50 - 12, 0); g.lineTo(k * 50 - 12, -30); g.quadraticCurveTo(k * 50, -46, k * 50 + 12, -30); g.lineTo(k * 50 + 12, 0); g.fill() }
  g.restore();
}
async function lukisKartu() {
  try { await Promise.all(["800 80px 'Baloo 2'", "700 40px Nunito", "60px 'Amiri Quran'"].map(f => document.fonts.load(f))) } catch (e) {}
  const W = 1080, H = KT.ukuran === 'story' ? 1920 : 1080, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), sq = KT.ukuran !== 'story';
  const B = KT.bingkai, ink = B === 'kawung' ? '#4a2a1c' : '#fff8ea', emas = B === 'kawung' ? '#a0682a' : '#f6d06a', sub = B === 'kawung' ? '#7a5a40' : 'rgba(255,240,220,.85)';
  // latar
  if (B === 'fajar') { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a0f1a'); gr.addColorStop(.55, '#8a2e40'); gr.addColorStop(1, '#b8543c'); g.fillStyle = gr; g.fillRect(0, 0, W, H); const sg = g.createRadialGradient(W / 2, H * 1.04, 20, W / 2, H * 1.04, W * .8); sg.addColorStop(0, 'rgba(255,200,120,.55)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H); for (let x = 60; x < W; x += 120) for (let y = 60; y < H * .5; y += 120) khatam(g, x, y, 30, 'rgba(246,208,106,.13)', 2) }
  else if (B === 'malam') { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#2c2a6a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); const r = mulb(7); for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(255,255,240,${.3 + r() * .7})`; const s = r() * 3 + 1; g.fillRect(r() * W, r() * H * .75, s, s) } g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(W * .8, H * .1, 70, 0, 7); g.fill(); g.fillStyle = '#121640'; g.beginPath(); g.arc(W * .8 + 28, H * .1 - 16, 64, 0, 7); g.fill(); for (const [x, l] of [[160, 140], [300, 220], [W - 220, 180]]) { g.strokeStyle = 'rgba(246,208,106,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, l); g.stroke(); g.fillStyle = '#e2a93a'; g.beginPath(); g.moveTo(x - 22, l); g.lineTo(x, l - 30); g.lineTo(x + 22, l); g.lineTo(x + 16, l + 46); g.lineTo(x - 16, l + 46); g.closePath(); g.fill(); const lg = g.createRadialGradient(x, l + 20, 4, x, l + 20, 90); lg.addColorStop(0, 'rgba(255,220,130,.55)'); lg.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = lg; g.beginPath(); g.arc(x, l + 20, 90, 0, 7); g.fill() } }
  else { g.fillStyle = '#f4e6c8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6a4a30'; g.lineWidth = 3; for (let x = 0; x <= W; x += 72) for (let y = 0; y <= H; y += 72) { const tepi = x < 140 || x > W - 140 || y < 140 || y > H - 140; if (!tepi) continue; g.fillStyle = (x / 72 + y / 72) % 2 ? '#8a5a38' : '#6a4a30'; for (const [dx, dy, rx, ry] of [[0, -18, 11, 17], [0, 18, 11, 17], [-18, 0, 17, 11], [18, 0, 17, 11]]) { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7); g.fill() } g.fillStyle = '#f4e6c8'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill() } g.fillStyle = '#fbf3e4'; g.beginPath(); g.roundRect(150, 150, W - 300, H - 300, 40); g.fill(); g.strokeStyle = '#a0682a'; g.lineWidth = 6; g.stroke() }
  // bingkai emas
  if (B !== 'kawung') { g.strokeStyle = emas; g.lineWidth = 6; g.beginPath(); g.roundRect(46, 46, W - 92, H - 92, 48); g.stroke(); g.lineWidth = 2; g.beginPath(); g.roundRect(66, 66, W - 132, H - 132, 36); g.stroke(); for (const [x, y] of [[66, 66], [W - 66, 66], [66, H - 66], [W - 66, H - 66]]) { g.fillStyle = B === 'fajar' ? '#5a1d2c' : '#121640'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); khatam(g, x, y, 20, emas, 3) } }
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const Y = sq ? [200, 330, 500, 0, 600, 0, 0, 0] : [220, 340, 960, 1050, 1150, 1330, 1640, 1800];
  g.fillStyle = emas; g.font = "800 40px 'Baloo 2'"; g.fillText('BENTENG HUFFAZH', W / 2, Y[0]);
  if (!sq) { g.fillStyle = sub; g.font = "700 34px Nunito"; g.fillText(KT.nama ? `${KT.namaP}${KT.halaqah ? ' · Halaqah ' + KT.halaqah : ''}` : (KT.halaqah ? `Halaqah ${KT.halaqah}` : 'Benteng Huffazh'), W / 2, Y[0] + 56) }
  // ilustrasi masjid tumpang & menara
  if (!sq) { const gl = g.createRadialGradient(W / 2, 720, 40, W / 2, 720, 380); gl.addColorStop(0, B === 'kawung' ? 'rgba(226,169,58,.35)' : 'rgba(255,230,160,.45)'); gl.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = gl; g.beginPath(); g.arc(W / 2, 720, 380, 0, 7); g.fill(); siluetMasjid(g, W / 2 - 20, 830, 1.55, B === 'kawung' ? '#6a4a30' : B === 'malam' ? '#f4ead6' : '#fff4dc', emas) }
  g.fillStyle = ink; g.font = `800 ${sq ? 92 : 104}px 'Baloo 2'`; let t = 'Desa ' + KT.desa; while (g.measureText(t).width > W - (B === 'kawung' ? 380 : 220)) { const f = parseInt(g.font.match(/(\d+)px/)[1]) - 4; g.font = `800 ${f}px 'Baloo 2'` } g.fillText(t, W / 2, sq ? Y[1] : Y[2]);
  g.fillStyle = sub; g.font = "700 38px Nunito"; g.fillText(`Lv ${KT.lv} · ${KT.runtun} hari beruntun`, W / 2, sq ? Y[1] + 64 : Y[3]);
  const by = sq ? Y[2] : Y[4] + 40; for (let k = 0; k < 3; k++) bintangJalan(g, W / 2 + (k - 1) * 150, by + (k === 1 ? -14 : 0), k === 1 ? 70 : 58, k === 1 ? 30 : 25, k < KT.bintang ? '#f6d06a' : 'rgba(255,255,255,.18)', k < KT.bintang ? '#b9802a' : null);
  const sy = sq ? Y[4] : Y[5]; g.fillStyle = B === 'kawung' ? 'rgba(160,104,42,.12)' : 'rgba(0,0,0,.22)'; g.beginPath(); g.roundRect(B === 'kawung' ? 210 : 170, sy - 10, W - (B === 'kawung' ? 420 : 340), sq ? 200 : 210, 36); g.fill();
  g.fillStyle = emas; g.font = `800 ${sq ? 120 : 132}px 'Baloo 2'`; g.fillText(`${KT.juz} juz`, W / 2, sy + (sq ? 110 : 120)); g.fillStyle = ink; g.font = "700 38px Nunito"; g.fillText('murajaah pekan ini', W / 2, sy + (sq ? 170 : 180));
  if (!sq) { g.fillStyle = ink; g.font = "62px 'Amiri Quran'"; g.direction = 'rtl'; g.fillText('وَرَتِّلِ ٱلۡقُرۡءَانَ تَرۡتِيلًا', W / 2, Y[6]); g.direction = 'ltr'; g.fillStyle = sub; g.font = "700 30px Nunito"; g.fillText('QS Al-Muzzammil: 4', W / 2, Y[6] + 76) }
  g.fillStyle = sub; g.font = "800 32px 'Baloo 2'"; g.font = `800 ${B === 'kawung' ? 28 : 32}px 'Baloo 2'`; g.fillText('game.tahfidzalazzaam.com · PPTQ Al Azzaam', W / 2, sq ? (B === 'kawung' ? H - 190 : H - 112) : (B === 'kawung' ? H - 190 : Y[7]));
  return c;
}

/* ---------- kartu hasil di game: data dari progres, bagikan lewat Web Share ---------- */
const BINGKAI = { fajar: 'Fajar Emas', malam: 'Malam Seribu Bulan', kawung: 'Batik Kawung' };
const KT = { bingkai: 'fajar', ukuran: 'story', nama: false, desa: '', juz: 0, bintang: 0, runtun: 0, lv: 1, namaP: '', halaqah: '' };
try { Object.assign(KT, JSON.parse(localStorage.getItem('bh-kartu') || '{}')) } catch (e) { }
function isiKartu() {
  const pk = (window.pekanIni && pekanIni()) || { j: [], b: 0 };
  Object.assign(KT, { desa: S.namaDesa || 'Desaku', juz: pk.j.length, bintang: pk.b || 0, runtun: (S.runtun && S.runtun.n) || 0, lv: window.levelSaya ? levelSaya() : 1, namaP: (NET.P && NET.P.nama) || 'Santri', halaqah: (window.DUNIA_L && DUNIA_L.data && DUNIA_L.data.halaqah) || S.halaqahNama || '' });
  if (KT.bingkai === 'kawung' && !(S.koleksi || []).includes('kawung')) KT.bingkai = 'fajar';
}
function bukaKartu() {
  isiKartu(); const punya = k => k !== 'kawung' || (S.koleksi || []).includes('kawung');
  sheet(head('Kartu hasil', 'Bagikan ke status WA atau Story') + `<div class="sb"><div class="ktP" id="ktP">Melukis kartu…</div>
    <div class="ktBk">${Object.entries(BINGKAI).map(([k, n]) => `<button data-kb="${k}" class="${KT.bingkai === k ? 'on' : ''}"${punya(k) ? '' : ' disabled'}><i class="b-${k}"></i>${n}${punya(k) ? '' : '<small>5 Keping Bintang</small>'}</button>`).join('')}</div>
    <div class="row" style="margin:10px 0"><button class="btn ${KT.ukuran === 'story' ? 'b-maroon' : 'b-soft'}" data-ku="story">Story 9:16</button><button class="btn ${KT.ukuran !== 'story' ? 'b-maroon' : 'b-soft'}" data-ku="kotak">Kotak 1:1</button></div>
    <label class="ktN"><input type="checkbox" id="ktN"${KT.nama ? ' checked' : ''}> Tampilkan namaku di kartu</label>
    <button class="btn b-gold" id="ktBagi" style="width:100%;margin-top:10px">Bagikan</button>
    <p class="note">Isi kartu diambil dari permainanmu: ${KT.juz} juz dimurajaah pekan ini${KT.bintang ? `, serangan terbaik ${KT.bintang}★` : ''}, ${KT.runtun} hari beruntun. Nama disembunyikan kecuali kamu memilih menampilkannya.</p></div>`);
  let kanvas = null, n = 0; const segar = async () => { const k = ++n, c = await lukisKartu(); if (k !== n || !$('ktP')) return; kanvas = c; $('ktP').innerHTML = `<img alt="Kartu Desa ${esc(KT.desa)}" src="${c.toDataURL('image/png')}">` };
  const simpanKT = () => { try { localStorage.setItem('bh-kartu', JSON.stringify({ bingkai: KT.bingkai, ukuran: KT.ukuran, nama: KT.nama })) } catch (e) { } };
  const sh = $('sheet');
  sh.querySelectorAll('[data-kb]').forEach(b => b.onclick = () => { KT.bingkai = b.dataset.kb; sh.querySelectorAll('[data-kb]').forEach(x => x.classList.toggle('on', x === b)); simpanKT(); segar() });
  sh.querySelectorAll('[data-ku]').forEach(b => b.onclick = () => { KT.ukuran = b.dataset.ku; sh.querySelectorAll('[data-ku]').forEach(x => x.className = 'btn ' + (x === b ? 'b-maroon' : 'b-soft')); simpanKT(); segar() });
  $('ktN').onchange = () => { KT.nama = $('ktN').checked; simpanKT(); segar() };
  $('ktBagi').onclick = async () => {
    if (!kanvas) return; const blob = await new Promise(r => kanvas.toBlob(r, 'image/png')), nama = `kartu-desa-${(KT.desa || 'desaku').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, f = new File([blob], nama, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Benteng Huffazh', text: `Desa ${KT.desa} · ${KT.juz} juz murajaah pekan ini #BentengHuffazh` }); return } catch (e) { if (e && e.name === 'AbortError') return } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 3000); toast('Gambar kartu disimpan. Unggah ke status WA atau Story.');
  };
  segar();
}
(() => { const st = document.createElement('style'); st.textContent = `.ktP{display:grid;place-items:center;background:#2a1418;border-radius:18px;padding:12px;min-height:220px;color:#fff;font:800 15px 'Baloo 2',sans-serif}.ktP img{max-width:100%;max-height:46dvh;border-radius:12px;box-shadow:0 10px 26px rgba(0,0,0,.4);display:block}
  .ktBk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}.ktBk button{border:2px solid #eadfcd;border-radius:14px;padding:6px;background:#fff;cursor:pointer;font:800 12px/1.2 'Baloo 2',sans-serif;display:flex;flex-direction:column;align-items:center;gap:4px;color:#3a1f24}.ktBk button.on{border-color:#a03c4c;box-shadow:0 0 0 2px #f6d7dc}.ktBk button:disabled{opacity:.55}.ktBk small{font:700 10px Nunito,sans-serif;color:#8a6f66}
  .ktBk i{display:block;width:100%;height:30px;border-radius:8px}.ktBk .b-fajar{background:linear-gradient(#5a1d2c,#e8924a)}.ktBk .b-malam{background:linear-gradient(#0b1030,#2c2a6a)}.ktBk .b-kawung{background:repeating-radial-gradient(circle at 50% 50%,#c9a35a 0 4px,#f4e6c8 4px 9px)}
  .ktN{display:flex;align-items:center;gap:8px;font:700 14px Nunito,sans-serif;color:#3a1f24}.ktN input{width:20px;height:20px}`; document.head.appendChild(st) })();
