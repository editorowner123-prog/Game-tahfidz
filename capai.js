/* ===== capai.js — pencapaian: target permanen bertingkat (perunggu, perak, emas) dengan hadiah sekali ambil.
   Hitungan disimpan di S.cap, tingkat yang sudah diambil di S.capK. ===== */
const CAPAI = [
  { k: 'khatam', nm: 'Khatam', d: 'Khatam tilawah', t: [1, 3, 10], ukur: () => (S.tilawah || {}).kh | 0 },
  { k: 'tilawah', nm: 'Pembaca setia', d: 'Juz tilawah selesai', t: [10, 60, 300] },
  { k: 'runtunMaks', nm: 'Istiqamah', d: 'Hari tilawah beruntun', t: [7, 30, 100] },
  { k: 'juz', nm: 'Penjaga wilayah', d: 'Juz dikuasai', t: [5, 15, 30], ukur: () => juzDikuasai() },
  { k: 'bangun', nm: 'Arsitek desa', d: 'Bangunan Lv 3', t: [4, 20, 60], ukur: () => Object.values(S.b || {}).filter(b => b && b.lv >= 3).length },
  { k: 'menang', nm: 'Penakluk', d: 'Kemenangan menyerang', t: [5, 25, 100] },
  { k: 'bintang3', nm: 'Tiga bintang', d: 'Serangan tiga bintang', t: [1, 10, 40] },
  { k: 'bertahan', nm: 'Benteng kokoh', d: 'Pertahanan berhasil', t: [3, 15, 50] },
  { k: 'perang', nm: 'Pejuang halaqah', d: 'Bintang perang halaqah', t: [3, 20, 80] },
  { k: 'liga', nm: 'Naik liga', d: 'Liga tertinggi yang dicapai', t: [1, 2, 4], label: n => LIGA[Math.min(4, n)].nm },
  { k: 'raid', nm: 'Serbu bersama', d: 'Ikut Serbu Bersama', t: [3, 20, 80] },
  { k: 'bantu', nm: 'Dermawan', d: 'Bala bantuan dikirim', t: [3, 20, 60] },
  { k: 'panen', nm: 'Petani rajin', d: 'Kali panen', t: [5, 50, 200] },
  { k: 'kebaikan', nm: 'Ringan tangan', d: 'Swafoto kebaikan', t: [5, 30, 100] },
  { k: 'kajian', nm: 'Penuntut ilmu', d: 'Catatan kajian', t: [5, 30, 100] },
];
const CAPAI_HADIAH = [{ emas: 50, keping: 0 }, { emas: 150, keping: 1 }, { emas: 400, keping: 3 }], CAPAI_NM = ['Perunggu', 'Perak', 'Emas'], CAPAI_W = ['#c08a5a', '#aab4c0', '#e8b830'];
function capS() { if (!S.cap || typeof S.cap !== 'object') S.cap = {}; if (!S.capK || typeof S.capK !== 'object') S.capK = {}; return S.cap }
const capNilai = c => c.ukur ? c.ukur() : capS()[c.k] | 0;
function capCatat(k, n, maks) {
  const c = capS();
  if (k === 'misi') {
    if (n === 'tilawah') {
      c.tilawah = (c.tilawah | 0) + 1; const t = typeof tglHariIni === 'function' ? tglHariIni() : new Date().toISOString().slice(0, 10), kmr = new Date(Date.parse(t) - 864e5).toISOString().slice(0, 10);
      if (c.tilT !== t) { c.runtun = c.tilT === kmr ? (c.runtun | 0) + 1 : 1; c.tilT = t; c.runtunMaks = Math.max(c.runtunMaks | 0, c.runtun) }
    } else if (n === 'swafoto') c.kebaikan = (c.kebaikan | 0) + 1; else if (n === 'kajian') c.kajian = (c.kajian | 0) + 1;
  } else if (maks) c[k] = Math.max(c[k] | 0, n | 0); else c[k] = (c[k] | 0) + (n | 0);
  capCek();
}
function capSiap() { capS(); return CAPAI.filter(c => { const d = S.capK[c.k] | 0; return d < 3 && capNilai(c) >= c.t[d] }) }
function capCek() {
  const siap = capSiap(); const dot = $('capDot'); if (dot) dot.hidden = !siap.length;
  if (!S.capT || typeof S.capT !== 'object') S.capT = {};
  for (const c of siap) { const d = S.capK[c.k] | 0; if ((S.capT[c.k] | 0) <= d) { S.capT[c.k] = d + 1; setTimeout(() => toast(`Pencapaian baru: ${c.nm} (${CAPAI_NM[d]}). Ambil hadiahnya di menu Peta.`), 800); break } }
}
function bukaCapai() {
  capS(); const siap = capSiap().length;
  const baris = CAPAI.map(c => {
    const d = S.capK[c.k] | 0, v = capNilai(c), tgt = c.t[Math.min(2, d)], selesai = d >= 3, bisa = !selesai && v >= tgt, lbl = x => c.label ? c.label(x) : x;
    const pct = selesai ? 100 : Math.min(100, Math.round(v / tgt * 100)), H = CAPAI_HADIAH[Math.min(2, d)];
    return `<div class="li capLi"><i class="capB" style="background:${selesai ? CAPAI_W[2] : d ? CAPAI_W[d - 1] : '#e6dccb'}">${d}</i><div><b>${c.nm}${d ? ' · ' + CAPAI_NM[d - 1] : ''}</b><small>${c.d}: ${lbl(v)}${selesai ? ' · selesai semua' : ` / ${lbl(tgt)} · hadiah ${H.emas} emas${H.keping ? ` + ${H.keping} keping` : ''}`}</small><span class="capBar"><i style="width:${pct}%"></i></span></div>${bisa ? `<button class="btn b-gold" data-ca="${c.k}">Ambil</button>` : ''}</div>`;
  }).join('');
  sheet(head('Pencapaian', siap ? `${siap} hadiah siap diambil` : 'Target jangka panjang') + `<div class="sb"><div class="list">${baris}</div><p class="note">Tiap pencapaian punya 3 tingkat: Perunggu, Perak, dan Emas.</p></div>`);
  $('sheet').querySelectorAll('[data-ca]').forEach(b => b.onclick = () => {
    const c = CAPAI.find(x => x.k === b.dataset.ca), d = S.capK[c.k] | 0; if (d >= 3 || capNilai(c) < c.t[d]) return;
    const H = CAPAI_HADIAH[d]; S.capK[c.k] = d + 1; S.gold += H.emas; S.keping = (S.keping || 0) + H.keping; save(); hud(); if (window.sfx) sfx('naik');
    toast(`${c.nm} ${CAPAI_NM[d]}: +${H.emas} emas${H.keping ? `, +${H.keping} Keping Bintang` : ''}.`); capCek(); bukaCapai();
  });
}
