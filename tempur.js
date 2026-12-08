/* ===== tempur.js — data & persiapan perang ala COC: jenis pasukan, alat bantu, komandan, pertahanan
   (pos panah, pelontar, menara nur, tembok, jebakan), barak bertab, penyusun pertahanan, liga, catatan pertempuran.
   Medan & simulasinya ada di serang.js. ===== */
const JP = {
  prajurit: { nm: 'Prajurit pedang', pendek: 'Pedang', rum: 1, hp: 1, dps: 1, v: 1.5, jng: .38, syarat: 0, biaya: 0, d: 'Serba bisa, menyerang bangunan terdekat. Diisi otomatis dari jumlah pasukanmu.' },
  pemanah: { nm: 'Pemanah', pendek: 'Panah', rum: 1, hp: .55, dps: .8, v: 1.5, jng: 3.2, syarat: 5, biaya: 3, d: 'Menembak dari jauh, bisa melewati tembok.' },
  pemecah: { nm: 'Pemecah tembok', pendek: 'Pemecah', rum: 2, hp: .9, dps: .6, v: 1.9, jng: .38, syarat: 8, biaya: 6, tembok: 12, d: 'Mencari tembok terdekat. Pukulannya 12× lebih kuat ke tembok.' },
  pendobrak: { nm: 'Pendobrak', pendek: 'Pendobrak', rum: 5, hp: 6, dps: .7, v: 1.05, jng: .45, syarat: 10, biaya: 20, d: 'Berbadan besar dan tahan pukulan. Mengincar menara dan pertahanan dulu.' },
  tabib: { nm: 'Tabib', pendek: 'Tabib', rum: 6, hp: 2, dps: 0, v: 1.3, jng: 2.2, syarat: 15, biaya: 30, d: 'Tidak menyerang. Menyembuhkan pasukan di sekitarnya.' },
};
const JP_URUT = ['prajurit', 'pemanah', 'pemecah', 'pendobrak', 'tabib'];
const AB = {
  obat: { nm: 'Kotak obat', pendek: 'Obat', r: 2.6, dur: 5, biaya: 60, syarat: 3, d: 'Menyembuhkan pasukan di area selama 5 detik.' },
  panji: { nm: 'Panji semangat', pendek: 'Panji', r: 2.6, dur: 6, biaya: 90, syarat: 7, d: 'Pasukan di area lebih cepat dan lebih kuat selama 6 detik.' },
  kabut: { nm: 'Tirai kabut', pendek: 'Kabut', r: 3, dur: 4, biaya: 120, syarat: 12, d: 'Pertahanan di area berhenti menembak selama 4 detik.' },
};
const BM = {
  panah: { nm: 'Pos panah', pendek: 'Pos panah', hp: 380, dmg: 7, cd: .9, jng: 5, peluru: 'panah', z: 78, biaya: [120, 250, 500, 900, 1500], maks: [1, 2, 2, 3, 3, 4], d: 'Memanah pasukan lawan dari atas menara kayu.' },
  pelontar: { nm: 'Pelontar batu', pendek: 'Pelontar', hp: 460, dmg: 16, cd: 2.6, jng: 5.5, min: 1.8, pc: 1.1, peluru: 'batuB', z: 40, biaya: [200, 400, 750, 1200, 2000], maks: [0, 1, 1, 2, 2, 3], d: 'Melontar batu besar ke kerumunan, tapi tidak bisa mengenai yang terlalu dekat.' },
  nur: { nm: 'Menara nur', pendek: 'Menara nur', hp: 420, dmg: 3.2, cd: .32, jng: 3.8, peluru: 'nurC', z: 100, biaya: [300, 550, 950, 1500, 2400], maks: [0, 0, 1, 1, 2, 2], d: 'Menembakkan cahaya dengan sangat cepat ke pasukan terdekat.' },
};
const BM_LVMAKS = [2, 2, 3, 3, 4, 5];
const TEMBOK_MAKS = [20, 30, 40, 50, 60, 70], TEMBOK_HP = [0, 150, 260, 400, 600, 850], TEMBOK_BIAYA = 10, TEMBOK_NAIK = [0, 0, 15, 30, 50, 80], TEMBOK_LVMAKS = [1, 2, 3, 3, 4, 5];
const TEMBOK_NM = ['', 'pagar kayu', 'tembok batu', 'tembok bata', 'tembok marmer', 'tembok berhias emas'];
const BJ = {
  duri: { nm: 'Jebakan duri', pendek: 'Duri', r: 1.4, dmg: 70, biaya: 40, maks: [2, 3, 4, 5, 6, 7], d: 'Melukai pasukan di sekitarnya saat diinjak.' },
  jaring: { nm: 'Jaring', pendek: 'Jaring', dur: 4, biaya: 50, maks: [1, 2, 2, 3, 3, 4], d: 'Menjerat sampai 3 pasukan selama 4 detik.' },
  lumpur: { nm: 'Kubangan lumpur', pendek: 'Lumpur', r: 1.8, dur: 6, biaya: 60, maks: [0, 1, 1, 2, 2, 3], d: 'Memperlambat pasukan yang lewat selama 6 detik.' },
};
const LIGA = [{ nm: 'Perunggu', min: 0, w: '#c08a5a' }, { nm: 'Perak', min: 400, w: '#aab4c0' }, { nm: 'Emas', min: 800, w: '#e8b830' }, { nm: 'Kristal', min: 1200, w: '#9a7ae8' }, { nm: 'Juara', min: 1600, w: '#d84a5a' }];
const LIGA_BONUS = [0, 10, 20, 35, 50], LIGA_HADIAH = [1, 2, 3, 4, 6];
const ligaDari = p => p >= 1600 ? 4 : p >= 1200 ? 3 : p >= 800 ? 2 : p >= 400 ? 1 : 0;
const ligaNama = p => LIGA[ligaDari(p || 0)].nm;
const ligaLencana = p => `<i class="lgb" style="background:${LIGA[ligaDari(p || 0)].w}" title="Liga ${LIGA[ligaDari(p || 0)].nm}"></i>`;
const tierSaya = () => Math.max(0, Math.min(5, S.tier | 0));
function juzDikuasai() { return Object.values(S.t || {}).filter(x => x && x.own).length }
function kapBarak() { return 40 + 8 * tierSaya() }
function kapAlat() { return 2 + Math.floor(tierSaya() / 2) }
function komLv(k) { const x = k || S.tilawah || {}; return clamp(1 + 5 * (x.kh | 0) + Math.floor(((x.j || 1) - 1) / 6), 1, 30) }
function regData() { if (!S.reg || typeof S.reg !== 'object') S.reg = {}; return S.reg }
function alatData() { if (!S.alat || typeof S.alat !== 'object') S.alat = {}; return S.alat }
function belaData() { if (!S.bela || typeof S.bela !== 'object') S.bela = {}; const b = S.bela; if (!Array.isArray(b.m)) b.m = []; if (!Array.isArray(b.w)) b.w = []; if (!Array.isArray(b.j)) b.j = []; b.wl = clamp(b.wl | 0 || 1, 1, 5); return b }
const rumSpesial = () => { const r = regData(); let n = 0; for (const k of JP_URUT.slice(1)) n += (r[k] | 0) * JP[k].rum; return n };
function pasukanSiap() {
  const cap = Math.min(S.pas || 0, kapBarak()), r = regData(), out = {}; let sisa = cap;
  for (const k of JP_URUT.slice(1)) { const n = Math.min(r[k] | 0, Math.floor(sisa / JP[k].rum)); if (n > 0) out[k] = n; sisa -= n * JP[k].rum }
  return { prajurit: sisa, ...out };
}
function alatDibawa() { const a = alatData(), out = {}; let sisa = kapAlat(); for (const k in AB) { const n = Math.min(a[k] | 0, sisa); if (n > 0) { out[k] = n; sisa -= n } } return out }

/* ---------- ikon kecil ---------- */
const IKON_T = {};
function ikonTempur(k) {
  if (IKON_T[k]) return IKON_T[k];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  try {
    if (JP[k] || k === 'kom') {
      const o = { x: 1, y: 1, arah: 1, ph: 0, pose: 'diri' };
      if (k === 'kom') { g.fillStyle = '#2f6a4a'; g.beginPath(); g.moveTo(24, 22); g.quadraticCurveTo(14, 40, 16, 60); g.lineTo(36, 58); g.lineTo(38, 24); g.fill(); orang(g, 32, 60, { ...o, sk: 1.95, jenis: 'prajurit', alat: 'pedang', perisai: true, baju: '#2f6a4a' }); g.fillStyle = '#ffd84a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 6, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(48 + Math.cos(a) * r, 10 + Math.sin(a) * r) } g.fill() }
      else if (k === 'pemanah') orang(g, 32, 60, { ...o, sk: 2.2, jenis: 'pemanah', alat: 'busur', pose: 'tarik', tarik: .7, baju: '#4f8f52' });
      else if (k === 'pemecah') orang(g, 32, 60, { ...o, sk: 2.2, jenis: 'tukang', alat: 'palu', pose: 'ayun', ph: 1, baju: '#d98a3a' });
      else if (k === 'pendobrak') orang(g, 32, 62, { ...o, sk: 2.3, jenis: 'prajurit', alat: 'palu', perisai: true, baju: '#8a5a3a' });
      else if (k === 'tabib') { orang(g, 30, 60, { ...o, sk: 2.2, jenis: 'lk', baju: '#f4f0e0', peci: '#3f8a4e' }); g.fillStyle = '#6ab84a'; g.beginPath(); g.ellipse(46, 36, 6, 8, .3, 0, 7); g.fill() }
      else orang(g, 32, 60, { ...o, sk: 2.2, jenis: 'prajurit', alat: 'pedang', perisai: true, baju: '#4f78b4' });
    } else if (k === 'obat') { g.fillStyle = '#f6f0e0'; g.strokeStyle = '#8a6a44'; g.lineWidth = 3; g.beginPath(); g.roundRect(12, 22, 40, 30, 6); g.fill(); g.stroke(); g.fillStyle = '#6ab84a'; g.beginPath(); g.ellipse(32, 37, 7, 11, .5, 0, 7); g.fill(); g.strokeStyle = '#e8ffe0'; g.lineWidth = 2; g.beginPath(); g.moveTo(27, 44); g.lineTo(37, 30); g.stroke(); g.strokeStyle = '#8a6a44'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 22); g.lineTo(26, 15); g.lineTo(38, 15); g.lineTo(40, 22); g.stroke() }
    else if (k === 'panji') { line(g, [[20, 58], [20, 8]], '#7a5a3a', 4); g.fillStyle = '#d8402e'; g.beginPath(); g.moveTo(22, 10); g.quadraticCurveTo(38, 6, 52, 14); g.lineTo(44, 22); g.lineTo(52, 32); g.quadraticCurveTo(38, 26, 22, 30); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(34, 20, 4, 0, 7); g.fill() }
    else if (k === 'kabut') { g.fillStyle = '#c8c4d4'; for (const [x, y, r] of [[22, 38, 12], [36, 32, 15], [48, 40, 10], [32, 44, 12]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } g.fillStyle = '#f2f0f6'; for (const [x, y, r] of [[22, 36, 9], [36, 30, 11], [47, 38, 7]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } }
    else if (BM[k]) { const s = sprBela(k, 1, gayaSayaAman()); const sc = Math.min(64 / s.w, 64 / s.h) * 1.15; g.drawImage(s.c, 32 - s.w * sc / 2, 64 - s.h * sc + 4, s.w * sc, s.h * sc) }
    else if (k === 'tembok') { g.fillStyle = '#bfb39c'; g.fillRect(8, 24, 48, 28); g.strokeStyle = '#8a7e68'; g.lineWidth = 2; for (let r = 0; r < 3; r++) { g.beginPath(); g.moveTo(8, 24 + r * 9.3); g.lineTo(56, 24 + r * 9.3); g.stroke(); for (let c = 0; c < 4; c++) { const x = 8 + c * 14 + (r % 2) * 7; g.beginPath(); g.moveTo(x, 24 + r * 9.3); g.lineTo(x, 33 + r * 9.3); g.stroke() } } for (let c = 0; c < 4; c++) g.fillRect(8 + c * 14, 17, 8, 8) }
    else if (k === 'duri') { g.fillStyle = '#7a7268'; g.beginPath(); g.ellipse(32, 48, 24, 10, 0, 0, 7); g.fill(); g.fillStyle = '#c9ccd4'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(14 + i * 9, 48); g.lineTo(18 + i * 9, 28 + (i % 2) * 6); g.lineTo(22 + i * 9, 48); g.fill() } }
    else if (k === 'jaring') { g.strokeStyle = '#a07a4a'; g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(10 + i * 11, 12); g.lineTo(10 + i * 11, 54); g.stroke(); g.beginPath(); g.moveTo(8, 14 + i * 10); g.lineTo(56, 14 + i * 10); g.stroke() } }
    else if (k === 'lumpur') { g.fillStyle = '#8a6a44'; g.beginPath(); g.ellipse(32, 42, 26, 13, 0, 0, 7); g.fill(); g.fillStyle = '#a8865a'; g.beginPath(); g.ellipse(26, 38, 9, 4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(40, 44, 5, 2, 0, 0, 7); g.fill() }
  } catch (e) { }
  return IKON_T[k] = c.toDataURL();
}
const gayaSayaAman = () => window.gayaSaya ? gayaSaya() : 'jawa';

/* ---------- gambar bangunan pertahanan (2×2 petak) ---------- */
function sprBela(k, lv, gy) {
  return spr(`bm|${k}|${lv}`, 170, 290, 85, 216, g => {
    const emas = '#e6c66a';
    if (k === 'panah') {
      box(g, .15, .15, 1.7, 1.7, 0, 12, lv >= 3 ? '#d8cbb0' : '#c9b89a');
      for (const [a, b] of [[.35, .35], [1.65, .35], [.35, 1.65], [1.65, 1.65]]) line(g, [P(a, b, 12), P(a, b, 64)], '#7a4e2e', 4.4);
      line(g, [P(.35, 1.65, 16), P(1.65, 1.65, 58)], '#9a6a44', 2.2); line(g, [P(1.65, .35, 16), P(1.65, 1.65, 58)], '#9a6a44', 2.2);
      box(g, .2, .2, 1.6, 1.6, 62, 6, '#a8784a');
      orang(g, ...P(1, 1, 68), { x: 1, y: 1, arah: -1, ph: 0, pose: 'diri', jenis: 'pemanah', alat: 'busur', sk: 1.25 });
      const A = P(.1, .1, 88), Bq = P(1.9, .1, 88), Cq = P(1.9, 1.9, 88), D = P(.1, 1.9, 88), X = P(1, 1, 122), atap = lv >= 4 ? '#3f8a4e' : '#c0504a';
      for (const [a, b] of [[P(.25, 1.75, 68), P(.25, 1.75, 88)], [P(1.75, 1.75, 68), P(1.75, 1.75, 88)], [P(1.75, .25, 68), P(1.75, .25, 88)]]) line(g, [a, b], '#7a4e2e', 3);
      poly(g, [Bq, Cq, X], C(atap, -.12)); poly(g, [Cq, D, X], atap); line(g, [A, Bq, Cq, D], C(atap, -.3), 1.5);
      if (lv >= 3) { g.fillStyle = emas; g.beginPath(); g.arc(X[0], X[1] - 3, 4, 0, 7); g.fill() }
      line(g, [[X[0], X[1]], [X[0], X[1] - 22]], '#7a5a3a', 1.6); poly(g, [[X[0], X[1] - 22], [X[0] + 14, X[1] - 18], [X[0], X[1] - 13]], lv >= 5 ? emas : '#3f8a4e');
    } else if (k === 'pelontar') {
      box(g, .1, .1, 1.8, 1.8, 0, 16, lv >= 3 ? '#d8cbb0' : '#bfae92');
      for (const b of [.55, 1.45]) { line(g, [P(.45, b, 16), P(1, b, 54), P(1.55, b, 16)], '#7a4e2e', 4) }
      line(g, [P(1, .55, 52), P(1, 1.45, 52)], '#5a3a22', 3.4);
      box(g, 1.1, .75, .45, .5, 18, 16, '#6a6058');
      line(g, [P(1, 1, 52), P(.35, 1.7, 84)], '#8a5a3a', 4.6);
      const [bx, by] = P(.35, 1.7, 86); g.fillStyle = '#6a4a2a'; g.beginPath(); g.ellipse(bx, by, 9, 5, 0, 0, 7); g.fill(); g.fillStyle = '#8a7a64'; g.beginPath(); g.arc(bx, by - 4, 6, 0, 7); g.fill(); g.fillStyle = '#b8a88a'; g.beginPath(); g.arc(bx - 2, by - 6, 2.4, 0, 7); g.fill();
      if (lv >= 2) line(g, [P(.45, .55, 30), P(1.55, .55, 30)], lv >= 4 ? emas : '#9aa4b4', 2);
    } else {
      box(g, .25, .25, 1.5, 1.5, 0, 10, '#e8e0cc');
      box(g, .6, .6, .8, .8, 10, 64, '#f3ecdd');
      for (const z of [30, 56]) box(g, .56, .56, .88, .88, z, 4, lv >= 2 ? emas : '#d8cbb0');
      box(g, .45, .45, 1.1, 1.1, 74, 6, emas);
      const [x, y] = P(1, 1, 96), gr = g.createRadialGradient(x, y, 2, x, y, 26); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(.35, 'rgba(255,226,120,.7)'); gr.addColorStop(1, 'rgba(255,226,120,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
      g.fillStyle = lv >= 4 ? emas : '#e8e0cc'; g.beginPath(); g.arc(x, y - 10, 9, Math.PI, 0); g.fill(); line(g, [[x, y - 19], [x, y - 28]], emas, 2);
    }
    for (let q = 1; q <= lv; q++) { const [x, y] = P(1.8, .2 + q * .3, 2); g.fillStyle = emas; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 3, y); g.lineTo(x, y + 3); g.lineTo(x - 3, y); g.fill() }
  });
}

/* ---------- barak bertab ---------- */
let BARAK_TAB = 'pasukan';
function bukaBarak(tab) {
  if (tab) BARAK_TAB = tab; sel = null; const SR_ = window.SERANG || {};
  const tabs = `<div class="ndchips" style="margin-bottom:10px">${[['pasukan', 'Pasukan'], ['bela', 'Pertahanan'], ['liga', 'Liga'], ['catatan', 'Catatan']].map(([k, n]) => `<button class="chip${BARAK_TAB === k ? ' on' : ''}" data-bt="${k}">${n}</button>`).join('')}</div>`;
  const sub = `${SR_.sisa == null ? 2 : SR_.sisa}/2 serangan · ${SR_.piala || S.piala || 0} piala · Liga ${ligaNama(SR_.piala || S.piala || 0)}`;
  const isi = BARAK_TAB === 'bela' ? barakBela() : BARAK_TAB === 'liga' ? '<p class="note">Memuat liga…</p>' : BARAK_TAB === 'catatan' ? '<p class="note">Memuat catatan…</p>' : barakPasukan();
  sheet(head('Barak pasukan', sub) + `<div class="sb">${tabs}<div id="barakIsi">${isi}</div></div>`);
  if (window.WARGA && WARGA.lap) { const [x, y] = P(...WARGA.lap.c, 20); focusAt(x, y, .3) }
  $('sheet').querySelectorAll('[data-bt]').forEach(b => b.onclick = () => bukaBarak(b.dataset.bt));
  if (BARAK_TAB === 'pasukan') ikatPasukan(); else if (BARAK_TAB === 'bela') ikatBela(); else if (BARAK_TAB === 'liga') muatLiga(); else muatCatatan();
}
function barakPasukan() {
  const L = S.latih || 0, c = biayaLatih(), bisa = L < LATIH_MAX && S.gold >= c && S.pas >= 10, cap = kapBarak(), siap = pasukanSiap(), jz = juzDikuasai(), r = regData(), a = alatData(), kom = komLv();
  const alasan = L >= LATIH_MAX ? 'Latihan sudah di tingkat tertinggi.' : S.pas < 10 ? 'Butuh minimal 10 pasukan untuk berlatih.' : S.gold < c ? `Butuh ${c} emas untuk latihan berikutnya.` : 'Latihan menaikkan kekuatan semua pasukan 10%.';
  const ruang = Math.min(S.pas || 0, cap) - rumSpesial();
  const baris = JP_URUT.map(k => { const J = JP[k], buka = jz >= J.syarat, n = k === 'prajurit' ? siap.prajurit : (r[k] | 0);
    return `<div class="li"><img class="tki" alt="" src="${ikonTempur(k)}"><div><b>${J.nm} · ${n}</b><small>${buka ? `${J.d}${k === 'prajurit' ? '' : ` Latih ${J.biaya} emas, ${J.rum} tempat.`}` : `Terbuka setelah ${J.syarat} juz dikuasai (sekarang ${jz}).`}</small></div>${k === 'prajurit' ? '' : buka ? `<div class="row" style="flex:none;gap:6px;margin:0"><button class="btn b-soft" data-km="${k}" ${n ? '' : 'disabled'}>−</button><button class="btn b-gold" data-kp="${k}" ${S.gold >= J.biaya && ruang >= J.rum ? '' : 'disabled'}>+</button></div>` : '<span class="tag">Terkunci</span>'}</div>` }).join('');
  const alat = Object.entries(AB).map(([k, D]) => { const buka = jz >= D.syarat, n = a[k] | 0;
    return `<div class="li"><img class="tki" alt="" src="${ikonTempur(k)}"><div><b>${D.nm} · ${n}</b><small>${buka ? D.d : `Terbuka setelah ${D.syarat} juz dikuasai.`}</small></div>${buka ? `<button class="btn b-gold" data-ab="${k}" ${S.gold >= D.biaya && n < 5 ? '' : 'disabled'}>${D.biaya} emas</button>` : '<span class="tag">Terkunci</span>'}</div>` }).join('');
  return `<div class="grid2"><div class="stat"><b>${S.pas || 0}</b>jumlah pasukan</div><div class="stat"><b>${Math.min(S.pas || 0, cap)}/${cap}</b>dibawa menyerang</div>
    <div class="stat"><b>${kuatPer().toFixed(1).replace('.0', '')}</b>kekuatan per prajurit</div><div class="stat"><b>Lv ${L}/${LATIH_MAX}</b>latihan</div></div>
    <div class="row" style="margin-top:10px"><button class="btn b-gold nowrap" id="bLatih" ${bisa ? '' : 'disabled'}>${COIN}Latih Lv ${Math.min(LATIH_MAX, L + 1)} · ${c}</button><button class="btn b-maroon" id="bSerang">Serang desa lain</button></div>
    <p class="note">${alasan} Pasukan bertambah lewat Garda Hafizh (1 Ghaflah = 1 pasukan).</p>
    <h4 class="jlH">Susun pasukan</h4><div class="list">${baris}</div>
    <p class="note">Pasukan khusus memakai tempat di barak. Yang gugur dalam serangan perlu dilatih lagi. Sisa tempat diisi prajurit pedang.</p>
    <h4 class="jlH">Alat bantu tempur</h4><div class="list">${alat}</div><p class="note">Dibawa paling banyak ${kapAlat()} alat per serangan. Alat habis setelah dipakai.</p>
    <h4 class="jlH">Komandan</h4><div class="list"><div class="li"><img class="tki" alt="" src="${ikonTempur('kom')}"><div><b>${esc(S.komNama || 'Komandan desa')} · Lv ${kom}</b><small>Turun sekali tiap serangan dan punya Seruan semangat. Ikut menjaga masjid saat desamu diserang. Naik level dari tilawah: tiap 6 juz +1 level, tiap khatam +5 level.</small></div><button class="btn b-soft" id="bKomNama">Ganti nama</button></div></div>`;
}
function ikatPasukan() {
  const sh = $('sheet');
  $('bLatih').onclick = () => { const c = biayaLatih(); if (S.gold < c || (S.latih || 0) >= LATIH_MAX) return; S.gold -= c; S.latih = (S.latih || 0) + 1; save(); hud('pasP'); if (window.sfx) sfx('naik'); toast(`Pasukan berlatih. Kekuatan per prajurit kini ${kuatPer().toFixed(1).replace('.0', '')}.`); if (window.WARGA) WARGA.tanda = ''; bukaBarak() };
  $('bSerang').onclick = () => { if (window.bukaDaftarSerang) bukaDaftarSerang() };
  sh.querySelectorAll('[data-kp]').forEach(b => b.onclick = () => { const k = b.dataset.kp, J = JP[k], ruang = Math.min(S.pas || 0, kapBarak()) - rumSpesial(); if (S.gold < J.biaya || ruang < J.rum) return; S.gold -= J.biaya; regData()[k] = (regData()[k] | 0) + 1; save(); hud(); if (window.sfx) sfx('ketuk'); bukaBarak() });
  sh.querySelectorAll('[data-km]').forEach(b => b.onclick = () => { const k = b.dataset.km, r = regData(); if (r[k] > 0) { r[k]--; save(); bukaBarak() } });
  sh.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => { const k = b.dataset.ab, D = AB[k], a = alatData(); if (S.gold < D.biaya || (a[k] | 0) >= 5) return; S.gold -= D.biaya; a[k] = (a[k] | 0) + 1; save(); hud(); if (window.sfx) sfx('koin'); bukaBarak() });
  $('bKomNama').onclick = () => { const n = prompt('Nama komandan (maks. 24 huruf):', S.komNama || ''); if (n == null) return; const v = n.replace(/[<>]/g, '').trim().slice(0, 24); S.komNama = v; save(); bukaBarak() };
}
function barakBela() {
  const t = tierSaya(), b = belaData(), hit = k => b.m.filter(m => m.k === k).length, jh = k => b.j.filter(x => x.k === k).length;
  const baris = Object.entries(BM).map(([k, D]) => `<div class="li"><img class="tki" alt="" src="${ikonTempur(k)}"><div><b>${D.nm} · ${hit(k)}/${D.maks[t]}</b><small>${D.maks[t] ? D.d : `Terbuka di tingkat ${TIERS[D.maks.findIndex(x => x > 0)].nm}.`}</small></div></div>`).join('')
    + `<div class="li"><img class="tki" alt="" src="${ikonTempur('tembok')}"><div><b>Tembok · ${b.w.length}/${TEMBOK_MAKS[t]} · Lv ${b.wl}</b><small>${TEMBOK_NM[b.wl]}. Menahan pasukan yang lewat. Pemanah bisa menembak dari balik tembok.</small></div></div>`
    + Object.entries(BJ).map(([k, D]) => `<div class="li"><img class="tki" alt="" src="${ikonTempur(k)}"><div><b>${D.nm} · ${jh(k)}/${D.maks[t]}</b><small>${D.maks[t] ? D.d : 'Terbuka di tingkat Kecamatan.'}</small></div></div>`).join('');
  return `<p class="p">Susun menara, tembok, dan jebakan di medan desamu. Menara Jaga, Benteng, masjid (mulai Lv 3), penjaga, dan komandan ikut bertahan seperti biasa.</p>
    <div class="row" style="margin-bottom:10px"><button class="btn b-gold" id="bSusun">Susun pertahanan</button><button class="btn b-soft" id="bUji">Uji serang desaku</button></div>
    <div class="list">${baris}</div><p class="note">Jebakan tidak terlihat oleh penyerang sampai terinjak. Batas jumlah naik saat desa naik tingkat.</p>`;
}
function ikatBela() { $('bSusun').onclick = () => { closeSheet(); bukaSusun() }; $('bUji').onclick = () => { closeSheet(); mulaiLatihan() } }

/* ---------- liga ---------- */
async function muatLiga() {
  const box_ = $('barakIsi'); if (!box_) return;
  let d;
  try { d = sgOnline() ? await netRpc('game_liga', { p_tipe: NET.P.tipe, p_id: NET.P.id }) : ligaDemo() } catch (e) { box_.innerHTML = `<p class="note">Liga belum bisa dimuat: ${esc(netErr(e))}</p>`; return }
  if (BARAK_TAB !== 'liga' || !$('barakIsi')) return;
  SERANG.piala = d.piala; SERANG.liga = d.liga; S.piala = d.piala; if (window.capCatat) capCatat('liga', d.liga, true);
  const lg = d.liga, nx = LIGA[lg + 1];
  box_.innerHTML = `<div class="ligaKartu" style="--lw:${LIGA[lg].w}"><i class="lgb besar" style="background:${LIGA[lg].w}"></i><div><b>Liga ${LIGA[lg].nm}</b><small>${d.piala} piala${nx ? ` · ${nx.min - d.piala} lagi ke ${nx.nm}` : ' · liga tertinggi'}</small></div></div>
    <p class="note">Musim liga berakhir ${esc(d.berakhir || '')}. Di awal musim baru, piala di atas 400 dipangkas separuh dan kamu mendapat Keping Bintang sesuai liga: ${LIGA.map((l, i) => `${l.nm} ${LIGA_HADIAH[i]}`).join(', ')}.</p>
    <p class="note">Bonus emas tiap kemenangan: ${LIGA.map((l, i) => `${l.nm} +${LIGA_BONUS[i]}`).join(', ')}.</p>
    <h4 class="jlH">Peringkat piala di duniamu</h4>
    <div class="list">${(d.peringkat || []).map((p, i) => `<div class="li${p.saya ? ' namad' : ''}"><div><b>${i + 1}. ${esc(p.nama)}${p.saya ? ' (kamu)' : ''}</b><small>${esc(p.desa || '')}</small></div><span class="tag">${ligaLencana(p.piala)} ${p.piala}</span></div>`).join('') || '<p class="note">Belum ada pemain.</p>'}</div>`;
}
function ligaDemo() {
  const p = S.piala || SERANG.piala || 0, L = ((window.TET && TET.list) || []).map(n => ({ nama: n.nama, desa: n.desa, piala: n.piala || 0 }));
  L.push({ nama: (NET.P && NET.P.nama) || 'Kamu', desa: S.namaDesa || '', piala: p, saya: true }); L.sort((a, b) => b.piala - a.piala);
  const d = new Date(Date.now() + 7 * 3600e3); d.setUTCMonth(d.getUTCMonth() + 1, 1);
  return { piala: p, liga: ligaDari(p), berakhir: d.toISOString().slice(0, 10), peringkat: L };
}

/* ---------- catatan pertempuran ---------- */
async function muatCatatan() {
  const box_ = $('barakIsi'); if (!box_) return;
  let d;
  try { d = sgOnline() ? await netRpc('game_catatan_serang', { p_tipe: NET.P.tipe, p_id: NET.P.id }) : { bertahan: [], menyerang: window.CATATAN_DEMO || [] } } catch (e) { box_.innerHTML = `<p class="note">Catatan belum bisa dimuat: ${esc(netErr(e))}</p>`; return }
  if (BARAK_TAB !== 'catatan' || !$('barakIsi')) return;
  const baris = (x, sisi) => `<div class="li"><div><b>${esc(x.nama || 'Desa lain')}${x.jenis === 'perang' ? ' · perang' : x.jenis === 'balas' ? ' · balas' : ''}</b><small>${x.waktu} · ${x.menang ? (sisi === 'b' ? 'kalah ' : 'menang ') + '★'.repeat(x.bintang) : sisi === 'b' ? 'bertahan' : 'gagal'} · ${x.persen}%${x.piala ? ` · ${x.piala > 0 ? '+' : ''}${x.piala} piala` : ''}${x.emas ? ` · ${x.emas > 0 ? '+' : ''}${x.emas} emas` : ''}</small></div>
    <div class="row" style="flex:none;gap:6px;margin:0">${x.ulang ? `<button class="btn b-soft" data-tu="${x.id}">Tonton</button>` : ''}${sisi === 'b' && x.balas && x.gid ? `<button class="btn b-maroon" data-bd="${x.id}">Balas</button>` : ''}</div></div>`;
  box_.innerHTML = `<h4 class="jlH">Pertahanan</h4><div class="list">${d.bertahan.map(x => baris(x, 'b')).join('') || '<p class="note">Belum pernah diserang.</p>'}</div>
    <h4 class="jlH">Serangan</h4><div class="list">${d.menyerang.map(x => baris(x, 's')).join('') || '<p class="note">Belum pernah menyerang.</p>'}</div>
    <p class="note">Tayangan ulang disimpan 21 hari. Balas dendam bisa dalam 24 jam dan memakai jatah serangan harian.</p>`;
  box_.querySelectorAll('[data-tu]').forEach(b => b.onclick = () => tontonUlang(b.dataset.tu === 'demo' ? 'demo' : +b.dataset.tu));
  box_.querySelectorAll('[data-bd]').forEach(b => b.onclick = () => { const x = d.bertahan.find(y => String(y.id) === b.dataset.bd); if (x) balasDendam(x) });
}

/* ---------- penyusun pertahanan (mode susun di medan) ---------- */
function bukaSusun() { belaData(); sgMulaiMedan({ ...medanSaya(), bela: JSON.parse(JSON.stringify(S.bela)) }, { mode: 'susun' }); susunSegarkan() }
function susunTulis() { const b = SG.bela; S.bela = { t: SG.t, m: b.m.map(m => ({ k: m.k, lv: m.lv, i: m.i, j: m.j })), w: b.w.map(w => [w[0], w[1]]), j: b.j.map(x => ({ k: x.k, i: x.i, j: x.j })), wl: b.wl }; save(); hud() }
function susunOcc(kecuali) {
  const occ = SG.occDasar.slice(), b = SG.bela;
  b.m.forEach((m, x) => { if (m.i != null && !(kecuali && kecuali.jenis === 'm' && kecuali.idx === x)) tandaiOcc(occ, m.i, m.j, 2, 2) });
  b.w.forEach((w, x) => { if (!(kecuali && kecuali.jenis === 'w' && kecuali.idx === x)) occ[petakIdx(w[0], w[1])] = 3 });
  b.j.forEach((t, x) => { if (t.i != null && !(kecuali && kecuali.jenis === 'j' && kecuali.idx === x)) occ[petakIdx(t.i, t.j)] = 4 });
  return occ;
}
function susunSegarkan() {
  const b = SG.bela; SG.B = SG.B.filter(o => !o.bela);
  b.m.forEach((m, x) => { if (m.i == null) return; const hp = BM[m.k].hp * (1 + .3 * (m.lv - 1)); SG.B.push({ key: 'm' + x, idx: x, kind: m.k, bela: true, lv: m.lv, gi: m.i, gj: m.j, n: 2, hp, max: hp, hidup: true }) });
  SG.TB = new Map(); for (const [i, j] of b.w) SG.TB.set(i * 64 + j, { kind: 'tembok', gi: i, gj: j, n: 1, hp: 1, max: 1, hidup: true });
  SG.J = b.j.filter(x => x.i != null).map(x => ({ ...x, aktif: true, terlihat: true }));
  susunPanel();
}
const susunHitung = k => BM[k] ? SG.bela.m.filter(m => m.k === k).length : BJ[k] ? SG.bela.j.filter(x => x.k === k).length : SG.bela.w.length;
const susunMaks = k => BM[k] ? BM[k].maks[SG.t] : BJ[k] ? BJ[k].maks[SG.t] : TEMBOK_MAKS[SG.t];
function susunPanel() {
  const pal = $('sgPal'), aksi = $('sgAksi'), tip = $('sgTip'), E = SG.ed; pal.hidden = false; tip.hidden = false;
  const alat = [...Object.keys(BM), 'tembok', ...Object.keys(BJ)].filter(k => susunMaks(k) > 0);
  pal.innerHTML = `<button class="sgchip${!E.alat ? ' on' : ''}" data-sa=""><span><b>Pilih</b><small>ketuk benda</small></span></button>` + alat.map(k => { const n = susunHitung(k), mx = susunMaks(k), gud = BM[k] ? SG.bela.m.some(m => m.k === k && m.i == null) : BJ[k] ? SG.bela.j.some(x => x.k === k && x.i == null) : false, nm = BM[k] ? BM[k].pendek : BJ[k] ? BJ[k].pendek : 'Tembok';
    return `<button class="sgchip${E.alat === k ? ' on' : ''}${n >= mx && !gud ? ' habis' : ''}" data-sa="${k}"><img alt="" src="${ikonTempur(k)}"><span><b>${n}/${mx}</b><small>${nm}</small></span></button>` }).join('');
  pal.querySelectorAll('[data-sa]').forEach(b => b.onclick = () => { E.alat = b.dataset.sa || null; E.pilih = null; E.pindah = false; E.garisA = null; susunPanel() });
  aksi.hidden = true; aksi.innerHTML = '';
  if (E.alat) {
    const k = E.alat, gud = BM[k] ? SG.bela.m.find(m => m.k === k && m.i == null) : BJ[k] ? SG.bela.j.find(x => x.k === k && x.i == null) : null, harga = BM[k] ? BM[k].biaya[0] : BJ[k] ? BJ[k].biaya : TEMBOK_BIAYA;
    tip.textContent = k === 'tembok' ? `Ketuk tanah untuk memasang tembok (${TEMBOK_BIAYA} emas per petak). Ketuk dua titik segaris untuk tembok lurus. Ketuk tembok untuk membongkar.` : `Ketuk tanah kosong untuk memasang ${(BM[k] || BJ[k]).nm.toLowerCase()}${gud ? ' dari gudang (gratis)' : ` (${harga} emas)`}.${BM[k] ? ' Menara memakai 2×2 petak.' : ''}`;
  } else if (E.pilih) {
    const p = E.pilih; aksi.hidden = false;
    if (p.jenis === 'm') { const m = SG.bela.m[p.idx], D = BM[m.k], lvMaks = BM_LVMAKS[SG.t], hn = D.biaya[m.lv];
      tip.textContent = `${D.nm} Lv ${m.lv}. ${D.d}`;
      aksi.innerHTML = `${m.lv < 5 ? `<button class="btn b-gold" data-sk="naik" ${m.lv < lvMaks && S.gold >= hn ? '' : 'disabled'}>${m.lv < lvMaks ? `Naik Lv ${m.lv + 1} · ${hn}` : `Lv maks. tingkat ini`}</button>` : ''}<button class="btn b-soft" data-sk="pindah">${E.pindah ? 'Ketuk tujuan…' : 'Pindah'}</button><button class="btn b-soft" data-sk="simpan">Ke gudang</button>` }
    else if (p.jenis === 'w') { const wl = SG.bela.wl, n = SG.bela.w.length, hn = (TEMBOK_NAIK[wl + 1] || 0) * n;
      tip.textContent = `Tembok Lv ${wl} (${TEMBOK_NM[wl]}), ${n} petak. Naik level berlaku untuk semua tembok.`;
      aksi.innerHTML = `${wl < 5 ? `<button class="btn b-gold" data-sk="naikw" ${wl < TEMBOK_LVMAKS[SG.t] && S.gold >= hn ? '' : 'disabled'}>${wl < TEMBOK_LVMAKS[SG.t] ? `Semua ke Lv ${wl + 1} · ${hn}` : 'Lv maks. tingkat ini'}</button>` : ''}<button class="btn b-soft" data-sk="bongkar">Bongkar</button>` }
    else { const x = SG.bela.j[p.idx], D = BJ[x.k]; tip.textContent = `${D.nm}. ${D.d}`; aksi.innerHTML = `<button class="btn b-soft" data-sk="pindah">${E.pindah ? 'Ketuk tujuan…' : 'Pindah'}</button><button class="btn b-soft" data-sk="simpan">Ke gudang</button>` }
    aksi.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => susunAksi(b.dataset.sk));
  } else tip.textContent = `Emas ${S.gold}. Pilih alat di bawah untuk memasang, atau ketuk menara, tembok, atau jebakan untuk mengatur. Geser dengan satu jari, cubit untuk zoom.`;
}
function susunAksi(k) {
  const E = SG.ed, p = E.pilih, b = SG.bela; if (!p) return;
  if (k === 'naik') { const m = b.m[p.idx], hn = BM[m.k].biaya[m.lv]; if (m.lv >= BM_LVMAKS[SG.t] || S.gold < hn) return; S.gold -= hn; m.lv++; if (window.sfx) sfx('naik'); toast(`${BM[m.k].nm} naik ke Lv ${m.lv}.`) }
  else if (k === 'naikw') { const hn = (TEMBOK_NAIK[b.wl + 1] || 0) * b.w.length; if (b.wl >= TEMBOK_LVMAKS[SG.t] || S.gold < hn) return; S.gold -= hn; b.wl++; if (window.sfx) sfx('naik'); toast(`Semua tembok kini ${TEMBOK_NM[b.wl]}.`) }
  else if (k === 'pindah') { E.pindah = !E.pindah; susunPanel(); return }
  else if (k === 'simpan') { const it = p.jenis === 'm' ? b.m[p.idx] : b.j[p.idx]; it.i = it.j = null; E.pilih = null; toast('Disimpan ke gudang. Pasang lagi lewat alatnya, gratis.') }
  else if (k === 'bongkar') { b.w.splice(p.idx, 1); E.pilih = null; toast('Tembok dibongkar.') }
  susunTulis(); susunSegarkan();
}
function susunCari(i, j) {
  const b = SG.bela;
  for (let x = 0; x < b.m.length; x++) { const m = b.m[x]; if (m.i != null && i >= m.i && i < m.i + 2 && j >= m.j && j < m.j + 2) return { jenis: 'm', idx: x } }
  for (let x = 0; x < b.w.length; x++) if (b.w[x][0] === i && b.w[x][1] === j) return { jenis: 'w', idx: x };
  for (let x = 0; x < b.j.length; x++) if (b.j[x].i === i && b.j[x].j === j) return { jenis: 'j', idx: x };
  return null;
}
function susunKetuk(sx, sy) {
  const [fi, fj] = layarKePetak(sx, sy), i = Math.floor(fi), j = Math.floor(fj), E = SG.ed, b = SG.bela, t = SG.t;
  const gagal = m => { SG.merah = .8; if (window.sfx) sfx('salah'); if (m) toast(m) };
  if (E.pindah && E.pilih) {
    const p = E.pilih, n = p.jenis === 'm' ? 2 : 1, ti = p.jenis === 'm' ? clamp(i, 1, M3 - 3) : i, tj = p.jenis === 'm' ? clamp(j, 1, M3 - 3) : j;
    if (!petakBebas(susunOcc(p), ti, tj, n)) return gagal('Tidak bisa ke sana: ada bangunan, air, atau di luar medan.');
    const it = p.jenis === 'm' ? b.m[p.idx] : b.j[p.idx]; it.i = ti; it.j = tj; E.pindah = false; if (window.sfx) sfx('ketuk'); susunTulis(); susunSegarkan(); return;
  }
  if (E.alat === 'tembok') {
    const ada = b.w.findIndex(w => w[0] === i && w[1] === j);
    if (ada >= 0) { b.w.splice(ada, 1); E.garisA = null; susunTulis(); susunSegarkan(); return }
    const titik = [];
    if (E.garisA && (E.garisA[0] === i || E.garisA[1] === j) && !(E.garisA[0] === i && E.garisA[1] === j)) { const [a0, b0] = E.garisA, di = Math.sign(i - a0), dj = Math.sign(j - b0); for (let x = a0 + di, y = b0 + dj; ; x += di, y += dj) { titik.push([x, y]); if (x === i && y === j) break } }
    else titik.push([i, j]);
    const occ = susunOcc(); let n = 0;
    for (const [x, y] of titik) { if (b.w.length >= TEMBOK_MAKS[t]) { toast(`Batas tembok di tingkat ini ${TEMBOK_MAKS[t]} petak.`); break } if (S.gold < TEMBOK_BIAYA) { toast('Emas tidak cukup.'); break } if (!petakBebas(occ, x, y, 1)) continue; occ[petakIdx(x, y)] = 3; b.w.push([x, y]); S.gold -= TEMBOK_BIAYA; n++ }
    if (!n && titik.length === 1) return gagal('Tembok tidak bisa dipasang di situ.');
    E.garisA = [i, j]; if (window.sfx) sfx('bangun'); susunTulis(); susunSegarkan(); return;
  }
  if (E.alat) {
    const k = E.alat, tower = !!BM[k], n = tower ? 2 : 1, ti = tower ? clamp(i, 1, M3 - 3) : i, tj = tower ? clamp(j, 1, M3 - 3) : j, list = tower ? b.m : b.j;
    if (!petakBebas(susunOcc(), ti, tj, n)) return gagal('Tidak bisa dipasang di situ: ada bangunan, tembok, air, atau di luar medan.');
    const gud = list.find(x => x.k === k && x.i == null);
    if (gud) { gud.i = ti; gud.j = tj }
    else {
      if (susunHitung(k) >= susunMaks(k)) return gagal(`Batas ${(BM[k] || BJ[k]).nm.toLowerCase()} di tingkat ini ${susunMaks(k)}. Naik tingkat untuk menambah.`);
      const harga = tower ? BM[k].biaya[0] : BJ[k].biaya; if (S.gold < harga) return gagal(`Butuh ${harga} emas.`);
      S.gold -= harga; list.push(tower ? { k, lv: 1, i: ti, j: tj } : { k, i: ti, j: tj });
    }
    if (window.sfx) sfx('bangun'); if (tower) E.alat = null; susunTulis(); susunSegarkan(); return;
  }
  E.pilih = susunCari(i, j); E.pindah = false; if (E.pilih && window.sfx) sfx('ketuk'); susunPanel();
}
function susunSorot(o) { const p = SG.ed && SG.ed.pilih; return p && p.jenis === 'm' && o.bela && o.idx === p.idx }
function susunGambarDasar(g, t) {
  const E = SG.ed; if (!E) return;
  if (E.alat || E.pindah) { const occ = susunOcc(E.pindah ? E.pilih : null); g.globalAlpha = .22 + .06 * Math.sin(t * 3); for (let i = 1; i < M3 - 1; i++) for (let j = 1; j < M3 - 1; j++) if (!occ[petakIdx(i, j)]) poly(g, [P(i + .08, j + .08), P(i + .92, j + .08), P(i + .92, j + .92), P(i + .08, j + .92)], '#ffffff'); g.globalAlpha = 1 }
  if (E.garisA && E.alat === 'tembok') { const [a, b] = E.garisA; poly(g, [P(a, b), P(a + 1, b), P(a + 1, b + 1), P(a, b + 1)], 'rgba(255,224,122,.6)') }
  const p = E.pilih;
  if (p && p.jenis === 'w') { const w = SG.bela.w[p.idx]; if (w) { g.globalAlpha = .5; poly(g, [P(w[0], w[1]), P(w[0] + 1, w[1]), P(w[0] + 1, w[1] + 1), P(w[0], w[1] + 1)], '#ffe07a'); g.globalAlpha = 1 } }
  if (p && p.jenis === 'j') { const x = SG.bela.j[p.idx]; if (x && x.i != null) { g.globalAlpha = .5; poly(g, [P(x.i, x.j), P(x.i + 1, x.j), P(x.i + 1, x.j + 1), P(x.i, x.j + 1)], '#ffe07a'); g.globalAlpha = 1 } }
}
function susunSelesai(diam) { susunTulis(); SG.on = false; hubReturn(null); if (!diam) setTimeout(() => bukaBarak('bela'), 150) }
