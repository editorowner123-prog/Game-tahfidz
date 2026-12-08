/* ===== serang.js — medan pertempuran ala COC
   Mode: serang (biasa), balas (balas dendam), perang (perang halaqah), latih (uji desa sendiri), ulang (tayangan ulang),
   susun (menyusun pertahanan; tombol & panel ada di tempur.js), lihat (lama).
   Simulasi berjalan dengan langkah tetap 1/30 detik dan acak berbenih, sehingga serangan bisa ditayangkan ulang
   dari daftar pasukan yang diturunkan. Data pasukan, pertahanan, dan alat ada di tempur.js. ===== */
const M3 = BB * 2 + BS * 3 - 1; // medan serangan selalu 3×3 blok (tingkat lawan saat ini)
const SERANG = window.SERANG = { sisa: 2, lindung: false, ts: 0, piala: 0, liga: 0 };
const SG_WAKTU = 90, SG_MIN = 10, RUNTUH_MENIT = 30, KALAH_PAS = 25, LK = 1 / 30;
const SG = { on: false };
const scv = $('scv'), sctx = scv ? scv.getContext('2d') : null;
const sgOnline = () => typeof NET !== 'undefined' && !NET.demo && NET.P && NET.sb;
const HP_DASAR = { rumah: 240, menara: 300, asrama: 280, benteng: 420, masjid: 700 };
// keseimbangan: nyawa & serangan prajurit, lalu [kerusakan per level, jeda, jangkauan, percikan] pertahanan
const SGK = { hp: 80, hpK: 3, dpsK: 1, menara: [6, 1, 4.5], benteng: [10, 2.2, 3.6, .7], masjid: [9, 1.2, 5.5], jagaPer: 8 };
const jarak2 = (ax, ay, bx, by) => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
const q2 = v => Math.round(v * 100) / 100;
const BERSENJATA = { menara: 1, benteng: 1, panah: 1, pelontar: 1, nur: 1 };
const bersenjata = b => BERSENJATA[b.kind] || (b.kind === 'masjid' && b.lv >= 3);

/* ---------- jatah & mode coba ---------- */
function demoJatah() { const t = typeof tglHariIni === 'function' ? tglHariIni() : new Date().toISOString().slice(0, 10), d = store.get('bh-serang-demo', {}); return d.tgl === t ? d : { tgl: t, n: 0 } }
function demoPakai() { const d = demoJatah(); d.n++; store.set('bh-serang-demo', d); SERANG.sisa = Math.max(0, 2 - d.n) }
function belaDemo(r, t) {
  const m = [], w = [], j = [], titik = [[8, 8], [15, 15], [8, 15], [15, 8]];
  ['panah', 'pelontar', 'nur'].forEach(k => { const n = BM[k].maks[t]; for (let q = 0; q < n && titik.length; q++) if (r() < .8) { const [a, b] = titik.shift(); m.push({ k, lv: 1 + Math.floor(r() * BM_LVMAKS[t]), i: a, j: b }) } });
  const nw = Math.floor(TEMBOK_MAKS[t] * (.4 + r() * .5)); for (let q = 0; q < nw; q++) { const s = q % 4, p = 3 + Math.floor(q / 4) * 1; if (p > 22) break; w.push(s === 0 ? [2, p] : s === 1 ? [p, 2] : s === 2 ? [23, p] : [p, 23]) }
  ['duri', 'jaring', 'lumpur'].forEach(k => { for (let q = 0; q < BJ[k].maks[t]; q++) if (r() < .7) j.push({ k, i: 8 + Math.floor(r() * 2) + (r() < .5 ? 7 : 0), j: 3 + Math.floor(r() * 18) }) });
  return { m, w, j, wl: 1 + Math.floor(r() * TEMBOK_LVMAKS[t]) };
}
function lawanDemo(n) {
  const r = mulb(97 + n.k * 13 + n.tingkat), t = Math.max(0, Math.min(5, n.tingkat | 0)), js = tierJuz(t), nOwn = Math.max(1, Math.min(5, 1 + Math.floor(n.lv / 3)));
  const st = { tier: t, t: {}, b: {}, pas: Math.min(80, Math.round(n.skor / 25)), latih: Math.min(10, Math.floor(n.lv / 3)) };
  js.slice(0, nOwn).forEach(j => { st.t[j] = { open: 1, own: 1 }; for (let q = 0; q < 4; q++) if (r() < .85) st.b[j + '-' + q] = { lv: 1 + (r() < .45) + (r() < .2), s: 55 + r() * 45, t: Date.now() } });
  const gy = window.URUT_GAYA_G ? URUT_GAYA_G[n.k % 4] : 'jawa', tata = {}; if (r() < .6) tata[t] = { b: { k0: [1, 0], k3: [2, 2], masjid: [1, 1], k1: [2, 1], k2: [2, 0], k4: [0, 0], kolam: [0, 1], lapangan: [0, 2], kebun: [1, 2] } };
  return { ...st, gaya: gy, tata, bela: belaDemo(r, t), kom: { kh: Math.floor(n.lv / 6), j: 1 + n.k * 3 }, rampas: { emas: 40 + Math.round(r() * 160) * (t + 1), hasil: r() < .6 ? { kangkung: 2 + Math.floor(r() * 4), pepaya: Math.floor(r() * 3) } : {} },
    piala: n.piala || 0, gid: 'demo' + n.k, nama: n.nama, desa: n.desa, lindung: !!n.lindung, now: Date.now() };
}

/* ---------- daftar desa yang bisa diserang ---------- */
function bukaDaftarSerang() {
  sel = null; const L = (window.TET && TET.list) || [];
  const rows = L.map((n, k) => `<div class="li"><div><b>${esc(TIERS[n.tingkat].nm + ' ' + (n.desa || 'tanpa nama'))}</b><small>${esc(n.nama)} · Lv ${n.lv} · ${ligaLencana(n.piala || 0)} ${n.piala || 0} piala</small></div><div class="row" style="flex:none;gap:6px"><button class="btn b-soft" data-lk="${k}">Kunjungi</button>${n.lindung ? '<span class="tag">Dilindungi</span>' : `<button class="btn b-maroon" data-sk="${k}">Serang</button>`}</div></div>`).join('');
  sheet(head('Serang desa lain', `Jatah hari ini ${SERANG.sisa}/2 · ${SERANG.piala} piala · Liga ${ligaNama(SERANG.piala)}`) + `<div class="sb">
    <p class="p">Lawan dicari dari piala yang paling dekat dengan pialamu. Hancurkan minimal <b>50%</b> bangunan atau <b>masjid</b> untuk menang. Rampasan emas dan hasil panen diambil sesuai persen kehancuran. Menang menambah piala, kalah mengurangi piala dan <b>${KALAH_PAS}</b> pasukan.</p>
    <div class="row" style="margin-bottom:10px"><button class="btn b-soft" id="sgLatih">Uji serang desaku</button>${window.bukaPerang ? '<button class="btn b-gold" id="sgPerang">Perang halaqah</button>' : ''}</div>
    <div class="list">${rows || '<p class="note">Belum ada desa lain di sekitarmu.</p>'}</div>
    <p class="note">Desa yang baru kalah diserang dilindungi 24 jam. Lawan selalu dari kelompokmu sendiri: santri putra, santri putri, ustadz, atau ustadzah.</p></div>`);
  $('sheet').querySelectorAll('[data-sk]').forEach(b => b.onclick = () => mulaiIntai(L[+b.dataset.sk]));
  $('sheet').querySelectorAll('[data-lk]').forEach(b => b.onclick = () => { closeSheet(); if (window.kunjungiDesaLain) kunjungiDesaLain({ ...L[+b.dataset.lk], asal: 'hub' }) });
  $('sgLatih').onclick = () => { closeSheet(); mulaiLatihan() };
  if ($('sgPerang')) $('sgPerang').onclick = () => bukaPerang();
}
function cekBolehSerang(perang) {
  if (!perang && SERANG.sisa <= 0) { toast('Jatah serangan hari ini sudah habis (2 kali). Besok lagi, ya.'); return false }
  if ((S.pas || 0) < SG_MIN) { toast(`Butuh minimal ${SG_MIN} pasukan untuk menyerang. Tambah pasukan lewat Garda.`); return false }
  if (window.statusSholat) { const st = statusSholat(); if (st.mode === 'kunci' || (st.mode === 'ingat' && st.t - kini() < 3 * 60e3)) { toast('Sebentar lagi waktu sholat. Serang setelah sholat, ya.'); return false } }
  return true;
}
async function mulaiIntai(n, opsi = {}) {
  if (!n) return;
  if (!cekBolehSerang(opsi.mode === 'perang')) return;
  if (n.lindung && opsi.mode !== 'perang') { toast('Desa ini sedang dilindungi setelah diserang. Pilih desa lain.'); return }
  if (sgOnline() && !n.gid) { toast('Fitur serangan belum aktif di server. Minta admin menjalankan SQL tahap 4.'); return }
  closeSheet(); $('loadS').textContent = 'Mengintai desa lawan…'; $('load').hidden = false;
  try {
    const d = sgOnline() ? await netRpc('game_desa_lawan', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_gid: n.gid }) : lawanDemo(n);
    if (opsi.mode !== 'perang') {
      if (d.sisa != null) SERANG.sisa = d.sisa;
      if (d.lindung) { n.lindung = true; throw new Error('LINDUNG: Desa ini sedang dilindungi.') }
      if (SERANG.sisa <= 0) throw new Error('BATAS: Jatah serangan hari ini sudah habis.');
    }
    if (!d.now) d.now = Date.now();
    sgMulaiMedan({ ...d, nama: d.nama || n.nama, desa: d.desa || n.desa, n }, { mode: opsi.mode || (opsi.balas ? 'balas' : 'serang'), balas: opsi.balas || null });
  } catch (e) { $('load').hidden = true; toast(netErr(e).replace(/^(BATAS|LINDUNG): ?/, '')) }
}
function medanSaya() { return { tier: S.tier | 0, t: S.t, b: S.b, tata: S.tata || {}, gaya: window.gayaSaya ? gayaSaya() : 'jawa', bela: S.bela || {}, kom: S.tilawah || {}, pas: S.pas || 0, latih: S.latih || 0, nama: (NET.P && NET.P.nama) || 'Kamu', desa: S.namaDesa || 'Desaku', now: Date.now(), rampas: { emas: 0, hasil: {} } } }
function mulaiLatihan() { if ((S.pas || 0) < SG_MIN) { toast(`Butuh minimal ${SG_MIN} pasukan untuk latihan.`); return } sgMulaiMedan(medanSaya(), { mode: 'latih' }) }
// siapkanMedan dipakai dunia.js (mode lihat lama)
function siapkanMedan(d) { sgMulaiMedan({ ...d, now: d.now || Date.now() }, { mode: d.lihat ? 'lihat' : 'serang', asal: d.asal }) }

/* ---------- medan ---------- */
function strDari(b, now) { return b && b.lv ? clamp(b.s - RATE[b.lv] * ((now || Date.now()) - b.t) / 864e5, 0, 100) : 0 }
function kuatLawan(d) {
  let lv = 0; const now = d.now || Date.now();
  for (const key in d.b || {}) { const b = d.b[key]; if (!b || !b.lv || (b.rt && b.rt > now)) continue; const [j, q] = key.split('-').map(Number), kd = jenisPlot(j, q); if ((kd === 'benteng' || kd === 'asrama') && strDari(b, now) > 0) lv += b.lv }
  return 10 * (1 + .1 * Math.min(LATIH_MAX, d.latih || 0)) * (1 + Math.min(1, lv * .02));
}
const petakIdx = (i, j) => i * M3 + j;
function tandaiOcc(occ, i, j, n, v) { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < M3 && y < M3) occ[petakIdx(x, y)] = v } }
function petakBebas(occ, i, j, n) { if (i == null || j == null) return false; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const x = i + a, y = j + b; if (x < 1 || y < 1 || x > M3 - 2 || y > M3 - 2 || occ[petakIdx(x, y)]) return false } return true }
function belaRapikan(src, occ, t) {
  const s = src && typeof src === 'object' ? src : {}, out = { m: [], w: [], j: [], wl: clamp(s.wl | 0 || 1, 1, 5) }, hit = {};
  for (const m of Array.isArray(s.m) ? s.m : []) { if (!m || !BM[m.k]) continue; hit[m.k] = (hit[m.k] || 0) + 1; if (t != null && hit[m.k] > BM[m.k].maks[t]) continue; const it = { k: m.k, lv: clamp(m.lv | 0 || 1, 1, 5), i: m.i, j: m.j }; if (petakBebas(occ, it.i, it.j, 2)) tandaiOcc(occ, it.i, it.j, 2, 2); else it.i = it.j = null; out.m.push(it) }
  for (const w of Array.isArray(s.w) ? s.w : []) { if (t != null && out.w.length >= TEMBOK_MAKS[t]) break; const [i, j] = Array.isArray(w) ? w : String(w).split(',').map(Number); if (petakBebas(occ, i, j, 1)) { occ[petakIdx(i, j)] = 3; out.w.push([i, j]) } }
  for (const x of Array.isArray(s.j) ? s.j : []) { if (!x || !BJ[x.k]) continue; hit['j' + x.k] = (hit['j' + x.k] || 0) + 1; if (t != null && hit['j' + x.k] > BJ[x.k].maks[t]) continue; const it = { k: x.k, i: x.i, j: x.j }; if (petakBebas(occ, it.i, it.j, 1)) occ[petakIdx(it.i, it.j)] = 4; else it.i = it.j = null; out.j.push(it) }
  return out;
}
function medanBangun(d, susun) {
  const t = Math.max(0, Math.min(5, d.tier | 0)), js = tierJuz(t), now = d.now || Date.now(), B = [];
  let berdiri = 0;
  const TD = window.tataTier3 ? tataTier3(t, d.tata || {}) : null, LD = TD ? TD.lay : LAY0;
  js.forEach((j, k) => {
    if (!(d.t && d.t[j] && d.t[j].own)) return;
    const [bx, by] = TD ? TD.b['k' + k] : TBLK[k], i0 = BB + bx * BS, j0 = BB + by * BS, u = TD ? TD.urut(j) : [0, 1, 2, 3];
    PLOT.forEach((_, q) => { const [px, py] = PLOT[u[q]];
      const key = j + '-' + q, b = d.b && d.b[key]; if (!b || !b.lv) return; berdiri++;
      if (b.rt && b.rt > now) return; const s = strDari(b, now); if (s <= 0) return;
      const kind = KINDS[(q + k) % 4], hp = HP_DASAR[kind] * (1 + .45 * (b.lv - 1)) * (.55 + .45 * s / 100);
      B.push({ key, kind, lv: b.lv, s, db: s >= 70 ? 0 : s >= 50 ? 1 : s >= 30 ? 2 : 3, gi: i0 + px * 3, gj: j0 + py * 3, n: 2, hp, max: hp, cd: 0, hidup: true });
    });
  });
  const ml = 1 + (berdiri >= 6) + (berdiri >= 14) + (berdiri >= 20), mhp = HP_DASAR.masjid * (1 + .3 * (ml - 1));
  B.push({ key: 'masjid', kind: 'masjid', lv: ml, gi: BB + LD.m[0] * BS + 1, gj: BB + LD.m[1] * BS + 1, n: 4, hp: mhp, max: mhp, cd: 0, hidup: true });
  const occ = new Uint8Array(M3 * M3);
  for (const b of B) tandaiOcc(occ, b.gi, b.gj, b.n, 1);
  for (const [bx, by, ty] of LD.d) if (ty === 'kolam') tandaiOcc(occ, BB + bx * BS, BB + by * BS, 5, 1);
  const occDasar = occ.slice(), bela = belaRapikan(d.bela, occ, t);
  bela.m.forEach((m, x) => { if (m.i == null) return; const D = BM[m.k], hp = D.hp * (1 + .3 * (m.lv - 1)); B.push({ key: 'm' + x, kind: m.k, bela: true, lv: m.lv, gi: m.i, gj: m.j, n: 2, hp, max: hp, cd: .4 + x * .13, hidup: true }) });
  const W = new Map(), whp = TEMBOK_HP[bela.wl];
  for (const [i, j] of bela.w) W.set(i * 64 + j, { kind: 'tembok', gi: i, gj: j, n: 1, hp: whp, max: whp, hidup: true });
  const J = bela.j.filter(x => x.i != null).map(x => ({ ...x, aktif: true, terlihat: !!susun }));
  return { t, LD, B, W, J, ml, berdiri, bela, occ, occDasar };
}

let SG_SEED = 1;
function sgMulaiMedan(d, opsi = {}) {
  const mode = opsi.mode || 'serang', rek = opsi.rekam || null, M = medanBangun(d, mode === 'susun');
  const komD = d.kom ? komLv(d.kom) : 0, seed = rek ? rek.seed : (Date.now() ^ (SG_SEED++ * 7919)) >>> 0;
  const kp = rek ? rek.kp : kuatPer(), stok = rek ? JSON.parse(JSON.stringify(rek.stok || {})) : mode === 'susun' || mode === 'lihat' ? {} : pasukanSiap();
  const alat = rek ? JSON.parse(JSON.stringify(rek.alat || {})) : mode === 'susun' || mode === 'lihat' ? {} : alatDibawa();
  for (const k in SG) if (k !== 'loop' && k !== 'W' && k !== 'H' && k !== 'dpr') delete SG[k];
  Object.assign(SG, {
    on: true, mode, d, t: M.t, lay: M.LD, gaya: (d.gaya && window.GAYA_ADA && GAYA_ADA(d.gaya)) ? d.gaya : 'jawa', B: M.B, TB: M.W, J: M.J, bela: M.bela, occ: M.occ, occDasar: M.occDasar, ml: M.ml,
    U: [], Y: [], E: [], fx: [], tx: [], jadwal: [], mulai: false, selesai: false, sid: null, waktu: SG_WAKTU, tick: 0, acc: 0, uid: 1,
    rng: mulb(seed % 2147483647 || 1), seed, kp, kd: kuatLawan(d), komD, komA: rek ? rek.kom || 0 : (mode === 'susun' || mode === 'lihat' ? 0 : komLv()), komTurun: false, seru: false,
    stok, alat, stok0: JSON.parse(JSON.stringify(stok)), alat0: JSON.parse(JSON.stringify(alat)), pilih: null, ev: [], turun: 0, penjaga: Math.min(8, Math.floor((d.pas || 0) / SGK.jagaPer)), jagaKeluar: false,
    zona: M.B.map(b => [b.gi - 1, b.gj - 1, b.n + 2]), merah: 0, cam: { x: 0, y: 0, z: .8 }, tanah: null, pohon: [], hancur: 0, total: M.B.length, akhirT: 0,
    lihat: mode === 'lihat', asal: opsi.asal || 'hub', balas: opsi.balas || null, rekam: rek, jeda: false, cepat: 1, ed: { alat: null, pilih: null, pindah: false, garisA: null }, info: opsi.info || null,
  });
  SG.pilih = Object.keys(stok).find(k => stok[k] > 0) || (SG.komA ? 'kom' : null);
  const r = mulb(7 + M.t); for (let i = -5; i < M3 + 5; i++) for (let j = -5; j < M3 + 5; j++) if (tileKind(i, j, SG.lay) === 'out' && r() < .45) SG.pohon.push({ i: i + .2 + r() * .6, j: j + .2 + r() * .6, v: Math.floor(r() * 4) });
  SG.pohon = SG.pohon.filter(p => !(p.i > -1 && p.i < M3 + 1 && p.j > -1 && p.j < M3 + 1));
  SG.tanah = tanahSerang(M.t);
  let x1 = 1e9, x2 = -1e9, y1 = 1e9, y2 = -1e9;
  for (const [i, j] of [[0, 0], [M3, 0], [0, M3], [M3, M3]]) { const [x, y] = P(i, j); x1 = Math.min(x1, x); x2 = Math.max(x2, x); y1 = Math.min(y1, y - 120); y2 = Math.max(y2, y) }
  resizeSerang(); SG.cam.x = (x1 + x2) / 2; SG.cam.y = (y1 + y2) / 2 + 20; SG.cam.z = clamp(Math.min((SG.W - 16) / (x2 - x1 + 20), (SG.H - 250) / (y2 - y1 + 40)), .35, 1.05);
  sgJudul(); sgPanel(); perbaruiSG();
  $('load').hidden = true; go('serang'); dock(false); if (window.sfx) sfx('ketuk');
  if (!SG.loop) { SG.loop = 1; requestAnimationFrame(frameSerang) }
}
function sgJudul() {
  const d = SG.d, t = SG.t, m = SG.mode;
  $('sgNama').textContent = m === 'susun' ? 'Susun pertahanan' : m === 'ulang' ? 'Tayangan ulang' : `${TIERS[t].nm} ${d.desa || 'tanpa nama'}`;
  $('sgSub').textContent = m === 'susun' ? `${TIERS[t].nm} ${d.desa || ''} · ketuk alat lalu ketuk tanah` : m === 'ulang' ? (SG.info || '') : m === 'latih' ? 'Uji serang desamu sendiri · tanpa hadiah dan tanpa kerugian'
    : m === 'lihat' ? `milik ${d.nama}${d.halaqah ? ' · Halaqah ' + d.halaqah : ''} · berkunjung`
    : `milik ${d.nama} · ${d.piala || 0} piala · Liga ${ligaNama(d.piala || 0)}${m === 'perang' ? ' · perang halaqah' : m === 'balas' ? ' · balas dendam' : ''}`;
}
function resizeSerang() { if (!scv) return; const d = Math.min(2, devicePixelRatio || 1); SG.dpr = d; SG.W = innerWidth; SG.H = innerHeight; scv.width = SG.W * d; scv.height = SG.H * d; scv.style.width = SG.W + 'px'; scv.style.height = SG.H + 'px' }
addEventListener('resize', () => { if (CUR === 'serang') resizeSerang() });

function tanahSerang(t) {
  const pad = 300, w = M3 * 64 + pad * 2, h = M3 * 32 + pad * 2, gs = Math.min(1.5, Math.sqrt(8e6 / (w * h))), c = document.createElement('canvas');
  c.width = Math.ceil(w * gs); c.height = Math.ceil(h * gs); const g = c.getContext('2d'), ox = M3 * 32 + pad, oy = pad, [g1, g2] = TIERS[t].g, r = mulb(11);
  g.fillStyle = C(g2, -.1); g.fillRect(0, 0, c.width, c.height); g.setTransform(gs, 0, 0, gs, ox * gs, oy * gs);
  const dia = (i, j, w, d) => { const a = P(i, j), b = P(i + w, j), e = P(i + w, j + d), f = P(i, j + d); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...e); g.lineTo(...f); g.closePath() };
  const COL = { out: [C(g2, -.08), C(g2, -.11)], grass: [g1, g2], deco: [g1, g2], road: ['#f2e0b8', '#eedaae'], path: ['#f5e7c8', '#f1e1bf'], plaza: ['#f7efe0', '#f2e8d6'] };
  for (let i = -9; i < M3 + 9; i++) for (let j = -9; j < M3 + 9; j++) { const col = COL[tileKind(i, j, SG.lay)][(i + j) & 1]; dia(i, j, 1, 1); g.fillStyle = col; g.fill(); g.strokeStyle = col; g.lineWidth = .8; g.stroke() }
  for (const [bx, by, ty] of SG.lay.d) {
    const i0 = BB + bx * BS, j0 = BB + by * BS;
    if (ty === 'kolam') { const [cx, cy] = P(i0 + 2.5, j0 + 2.5); g.fillStyle = '#f3e4c0'; g.beginPath(); g.ellipse(cx, cy, 2.35 * 45, 2.35 * 22.6, 0, 0, 7); g.fill(); g.fillStyle = '#86c8e2'; g.beginPath(); g.ellipse(cx, cy, 2.05 * 45, 2.05 * 22.6, 0, 0, 7); g.fill() }
    if (ty === 'kebun') for (let a = 0; a < 4; a++) { dia(i0 + .4 + a * 1.2, j0 + .5, .85, 4.3); g.fillStyle = '#c9a072'; g.fill(); for (let b = 0; b < 6; b++) { const [x, y] = P(i0 + .82 + a * 1.2, j0 + .85 + b * .7); g.fillStyle = '#6ab84a'; g.beginPath(); g.arc(x, y - 3, 5, 0, 7); g.fill() } }
    if (ty === 'lapangan') { dia(i0 + .22, j0 + .22, 4.56, 4.56); g.fillStyle = '#e2cb98'; g.fill() }
  }
  for (let q = 0; q < 90; q++) { const [x, y] = P(r() * M3, r() * M3); g.fillStyle = 'rgba(160,120,70,.12)'; g.beginPath(); g.ellipse(x, y, 2, 1, 0, 0, 7); g.fill() }
  return { c, ox, oy, gs };
}

/* ---------- pasukan ---------- */
function unitBaru(sisi, x, y, jenis, lv) {
  const k = sisi ? SG.kd : SG.kp, J = JP[jenis] || JP.prajurit, H0 = SGK.hp + k * SGK.hpK, D0 = k * SGK.dpsK;
  let hp = H0 * J.hp, dps = D0 * J.dps, v = sisi ? 1.35 : J.v;
  if (jenis === 'kom') { hp = H0 * 8 * (1 + .06 * lv); dps = D0 * 3 * (1 + .05 * lv); v = 1.4 }
  return { id: SG.uid++, sisi, jenis, lv: lv || 0, x, y, hp, max: hp, dps, v, jng: jenis === 'kom' ? .45 : J.jng, sembuh: jenis === 'tabib' ? H0 * .07 : 0,
    cd: .3 + SG.rng() * .5, tgt: null, ph: SG.rng() * 6, arah: 1, bk: 0, pose: 'jalan', cari: 0, hidup: true, kena: 0, lambat: 0, tangkap: 0, buff: 0 };
}
function dalamZona(i, j) { return SG.zona.some(([a, b, n]) => i > a && i < a + n && j > b && j < b + n) }
function layarKePetak(sx, sy) { const wx = (sx - SG.W / 2) / SG.cam.z + SG.cam.x, wy = (sy - SG.H / 2) / SG.cam.z + SG.cam.y; return [(wx / 32 + wy / 16) / 2, (wy / 16 - wx / 32) / 2] }
function sisaStok() { let n = 0; for (const k in SG.stok) n += SG.stok[k] | 0; return n + (SG.komA && !SG.komTurun ? 1 : 0) }
function turunkan(sx, sy) {
  if (SG.mode === 'ulang' || SG.mode === 'lihat' || SG.mode === 'susun' || SG.selesai) return false;
  const [i, j] = layarKePetak(sx, sy), k = SG.pilih;
  if (i < -4 || j < -4 || i > M3 + 4 || j > M3 + 4 || !k) return false;
  if (AB[k]) { if (!(SG.alat[k] > 0)) return false; catatEv(k, i, j); return true }
  if (k === 'kom' ? (!SG.komA || SG.komTurun) : !(SG.stok[k] > 0)) { const lain = Object.keys(SG.stok).find(x => SG.stok[x] > 0); if (lain) { SG.pilih = lain; sgPalet() } return false }
  if (dalamZona(i, j) || temboKena(i, j)) { SG.merah = 1.2; if (window.sfx) sfx('salah'); return false }
  catatEv(k, i, j); return true;
}
function catatEv(k, i, j) {
  const awal = !SG.mulai, e = [SG.tick, k, q2(i), q2(j)]; SG.ev.push(e); terapkanEv(e);
  if (awal) mulaiSerang();
}
function terapkanEv([, k, i, j]) {
  if (k === 'akhir') { sgSelesai('mundur'); return }
  SG.mulai = true;
  if (k === 'seru') { komSeru(); return }
  if (AB[k]) {
    if (!(SG.alat[k] > 0)) return; SG.alat[k]--; const D = AB[k]; SG.E.push({ k, x: i, y: j, r: D.r, t: D.dur, m: D.dur });
    const [x, y] = P(i, j, 4); sgBurst(x, y, 14, k === 'obat' ? ['#bff0a0', '#ffffff'] : k === 'panji' ? ['#ffe07a', '#fff4c4'] : ['#d8d4e0', '#ffffff'], 70, 40, .7, 3); if (window.sfx) sfx(k === 'kabut' ? 'nur' : 'naik'); sgPalet(); return;
  }
  if (!SG.mulai) SG.mulai = true;
  if (k === 'kom') { if (SG.komTurun || !SG.komA) return; SG.komTurun = true; const u = unitBaru(0, i, j, 'kom', SG.komA); SG.U.push(u); SG.kom = u; SG.turun++; SG.tx.push({ x: P(i, j)[0], y: P(i, j)[1] - 70, t: 'Komandan turun!', l: 1.4 }); sgPalet(); perbaruiSG(); return }
  if (!(SG.stok[k] > 0)) return;
  const u = unitBaru(0, i + (SG.rng() - .5) * .3, j + (SG.rng() - .5) * .3, k); SG.U.push(u); SG.stok[k]--; SG.turun++;
  sgBurst(...P(u.x, u.y, 4), 8, ['#ffffff', '#cfe6ff'], 50, 30, .5, 2.5); if (window.sfx) sfx('turun');
  if (!(SG.stok[k] > 0)) sgPalet(); perbaruiSG();
}
function komSeru() {
  const u = SG.kom; if (!u || !u.hidup || SG.seru) return; SG.seru = true; u.hp = Math.min(u.max, u.hp + u.max * .3);
  SG.E.push({ k: 'seru', x: u.x, y: u.y, r: 3.5, t: 6, m: 6, ikut: u }); const [x, y] = P(u.x, u.y, 30); SG.tx.push({ x, y: y - 40, t: 'Seruan semangat!', l: 1.6 }); sgBurst(x, y, 24, ['#ffe07a', '#ffffff'], 110, 60, .9, 3.4); if (window.sfx) sfx('naik'); sgPalet();
}
async function mulaiSerang() {
  SG.mulai = true; $('sgAkhir').textContent = SG.mode === 'latih' ? 'Selesai' : 'Akhiri'; $('sgTip').hidden = true; if (window.sfx) sfx('serang');
  if (SG.mode === 'latih') return;
  const d = SG.d;
  try {
    if (SG.mode === 'perang') { if (sgOnline()) { const r = await netRpc('game_perang_mulai', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_gid: d.gid, p_now: d.now }); SG.sid = r.id } else { SG.sid = 'demo'; if (window.perangDemoPakai) perangDemoPakai(d.gid) } }
    else if (sgOnline()) { const r = await netRpc('game_serang_mulai', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_gid: d.gid, p_balas: SG.balas, p_now: d.now }); SG.sid = r.id; SERANG.sisa = r.sisa }
    else { demoPakai(); SG.sid = 'demo' }
    if (SG.mode !== 'perang') { S.serangJalan = { sid: SG.sid, nama: d.nama, desa: d.desa, t: Date.now() }; save() }
  } catch (e) {
    const m = netErr(e).replace(/^(BATAS|LINDUNG): ?/, ''); SG.selesai = true; SG.batal = true;
    modal(`<header>Serangan tidak bisa dimulai</header><p>${esc(/fetch|network|Failed/i.test(m) ? 'Tidak tersambung ke server. Periksa internet, lalu coba lagi.' : m)}</p>`, [{ t: 'Kembali ke desa', f: keluarSerang }]);
  }
}

/* ---------- gerak & sasaran ---------- */
function jarakKotak(u, b) { const dx = Math.max(b.gi - u.x, 0, u.x - (b.gi + b.n)), dy = Math.max(b.gj - u.y, 0, u.y - (b.gj + b.n)); return Math.sqrt(dx * dx + dy * dy) }
function titikKotak(u, b) { return [clamp(u.x, b.gi + .15, b.gi + b.n - .15), clamp(u.y, b.gj + .15, b.gj + b.n - .15)] }
function hadap(u, tx, ty) { const sx = ((tx - u.x) - (ty - u.y)) * 32, sy = ((tx - u.x) + (ty - u.y)) * 16; if (Math.abs(sx) > .01) u.arah = sx > 0 ? 1 : -1; u.bk = sy < -.01 ? 1 : 0 }
function temboKena(x, y) { if (!SG.TB || !SG.TB.size) return null; const w = SG.TB.get(Math.floor(x) * 64 + Math.floor(y)); return w && w.hidup ? w : null }
function gerak(u, tx, ty, s) {
  const dx = tx - u.x, dy = ty - u.y, d = Math.sqrt(dx * dx + dy * dy); if (d < 1e-4) return; const st = Math.min(d, s);
  let nx = u.x + dx / d * st, ny = u.y + dy / d * st;
  if (u.sisi === 0) {
    const w = temboKena(nx, ny);
    if (w) {
      const ax = u.x + Math.sign(dx) * st, ay = u.y + Math.sign(dy) * st;
      if (Math.abs(dx) > .05 && !temboKena(ax, u.y) && Math.abs(tx - ax) < Math.abs(dx) && (u.geser || 0) < 2.5) { nx = ax; ny = u.y; u.geser = (u.geser || 0) + st }
      else if (Math.abs(dy) > .05 && !temboKena(u.x, ay) && Math.abs(ty - ay) < Math.abs(dy) && (u.geser || 0) < 2.5) { nx = u.x; ny = ay; u.geser = (u.geser || 0) + st }
      else { u.tgt = w; u.cari = .8; u.geser = 0; return }
    } else u.geser = 0;
  }
  u.x = nx; u.y = ny; hadap(u, tx, ty); u.pose = 'jalan'; u.ph += st * 6.7;
}
function cariSasaran(u) {
  let best = null, bd = 1e9;
  if (u.sisi === 1) { for (const o of SG.U) if (o.hidup && o.sisi === 0) { const d = jarak2(o.x, o.y, u.x, u.y); if (d < bd) { bd = d; best = o } } return best }
  for (const o of SG.U) if (o.hidup && o.sisi === 1) { const d = jarak2(o.x, o.y, u.x, u.y); if (d < 1.7 && d < bd) { bd = d; best = o } }
  if (best) return best;
  if (u.tgt && u.tgt.hidup && u.tgt.kind === 'tembok') return u.tgt;
  if (u.jenis === 'pemecah') for (const w of SG.TB.values()) if (w.hidup) { const d = jarakKotak(u, w); if (d < bd) { bd = d; best = w } }
  if (best) return best;
  if (u.jenis === 'pendobrak') for (const b of SG.B) if (b.hidup && bersenjata(b)) { const d = jarakKotak(u, b); if (d < bd) { bd = d; best = b } }
  if (best) return best;
  for (const b of SG.B) if (b.hidup) { const d = jarakKotak(u, b); if (d < bd) { bd = d; best = b } }
  return best;
}
function kenai(t, dmg) {
  if (!t || !t.hidup) return; t.hp -= dmg; t.kena = .15;
  if (t.hp <= 0) { if (t.gi == null) gugur(t); else if (t.kind === 'tembok') robohTembok(t); else hancurkan(t) }
}
function updateUnit(u, dt) {
  if (u.tangkap > 0) { u.tangkap -= dt; u.pose = 'diri'; return }
  const lb = u.lambat > 0; if (lb) u.lambat -= dt; const bf = u.buff > 0; if (bf) u.buff -= dt;
  const spd = u.v * (lb ? .45 : 1) * (bf ? 1.3 : 1), dps = u.dps * (bf ? 1.6 : 1);
  u.cari -= dt;
  if (u.jenis === 'tabib') {
    if (u.cari <= 0 || !u.tgt || !u.tgt.hidup) { u.cari = .4; let best = null, bd = 1e9; for (const o of SG.U) if (o !== u && o.hidup && o.sisi === 0 && o.jenis !== 'tabib') { const d = jarak2(o.x, o.y, u.x, u.y) - (o.hp < o.max ? 2 : 0); if (d < bd) { bd = d; best = o } } u.tgt = best }
    const t = u.tgt; if (!t) { u.pose = 'diri'; return }
    if (jarak2(t.x, t.y, u.x, u.y) > 1.3) gerak(u, t.x, t.y, spd * dt); else { u.pose = 'diri'; hadap(u, t.x, t.y) }
    u.cd -= dt; if (u.cd <= 0) { u.cd = .5; let n = 0; for (const o of SG.U) if (o.hidup && o.sisi === 0 && o.hp < o.max && jarak2(o.x, o.y, u.x, u.y) < JP.tabib.jng) { o.hp = Math.min(o.max, o.hp + u.sembuh); n++; if (n <= 2) { const [x, y] = P(o.x, o.y, 22); sgBurst(x, y, 2, ['#bff0a0', '#ffffff'], 20, 30, .5, 1.8) } } }
    return;
  }
  if (u.cari <= 0 || !u.tgt || !u.tgt.hidup) { u.cari = .3; u.tgt = cariSasaran(u) }
  const t = u.tgt; if (!t) { u.pose = 'diri'; return }
  const bang = t.gi != null, d = bang ? jarakKotak(u, t) : jarak2(t.x, t.y, u.x, u.y), jangkau = Math.max(bang ? .38 : .55, u.jng);
  if (d > jangkau) { const [tx, ty] = bang ? titikKotak(u, t) : [t.x, t.y]; gerak(u, tx, ty, spd * dt); return }
  if (bang) { const [tx, ty] = titikKotak(u, t); hadap(u, tx, ty) } else hadap(u, t.x, t.y);
  const jauh = u.jng > 1; u.pose = jauh ? 'tarik' : u.jenis === 'pemecah' || u.jenis === 'pendobrak' ? 'ayun' : 'tanding'; u.ph += dt * 7; u.cd -= dt; u.tarik = jauh ? clamp(1 - u.cd, 0, 1) : 0;
  if (u.cd <= 0) {
    u.cd = 1;
    if (jauh) { const [tx, ty] = bang ? titikKotak(u, t) : [t.x, t.y]; SG.Y.push({ jenis: 'panahU', x0: u.x, y0: u.y, z0: 16, tgt: t, lx: tx, ly: ty, u: 0, dur: .35, dmg: dps }); if (window.sfx) sfx('panah') }
    else {
      kenai(t, dps * (t.kind === 'tembok' ? (JP[u.jenis] && JP[u.jenis].tembok || 1) : 1));
      const [x, y] = bang ? P(...titikKotak(u, t), 14) : P(t.x, t.y, 12); sgBurst(x, y, 3, ['#fff4c4', '#ffffff'], 40, 30, .3, 1.6); if (window.sfx) sfx(bang ? 'pukul' : 'tebas');
    }
  }
}
function gugur(u) { u.hidup = false; const [x, y] = P(u.x, u.y, 8); sgBurst(x, y, 10, u.sisi ? ['#e7a0a8', '#fff'] : ['#cfe6ff', '#fff'], 60, 50, .7, 2.6); SG.fx.push({ x: u.x, y: u.y, t: 0, jenis: 'roh' }); if (u === SG.kom) sgPalet() }
function hancurkan(b) {
  if (!b.hidup) return; b.hidup = false; b.hp = 0; SG.hancur++;
  const [x, y] = P(b.gi + b.n / 2, b.gj + b.n / 2, 10); sgBurst(x, y, 30, ['#efe3c8', '#d9c4a0', '#9a948c'], 130, 70, 1.1, 4.5);
  for (let k = 0; k < 6; k++) SG.Y.push({ asap: 1, x: x + (rnd0() - .5) * 50, y: y - rnd0() * 30, l: 1.6 + rnd0(), m: 2.4 });
  SG.tx.push({ x, y: y - 50, t: b.kind === 'masjid' ? 'Masjid runtuh!' : `${Math.floor(SG.hancur / SG.total * 100)}%`, l: 1.4 });
  if (window.sfx) sfx('runtuh'); perbaruiSG();
}
function robohTembok(w) { w.hidup = false; w.hp = 0; const [x, y] = P(w.gi + .5, w.gj + .5, 8); sgBurst(x, y, 12, ['#d9c4a0', '#9a948c', '#efe3c8'], 70, 40, .7, 3); if (window.sfx) sfx('pukul') }

/* ---------- jebakan & efek area ---------- */
function jebakan() {
  for (const t of SG.J) {
    if (!t.aktif) continue; const cx = t.i + .5, cy = t.j + .5;
    if (!SG.U.some(u => u.hidup && u.sisi === 0 && jarak2(u.x, u.y, cx, cy) < .6)) continue;
    t.aktif = false; t.terlihat = true; t.picu = 1; const D = BJ[t.k], [x, y] = P(cx, cy, 4);
    if (t.k === 'duri') { for (const u of SG.U) if (u.hidup && u.sisi === 0 && jarak2(u.x, u.y, cx, cy) < D.r) kenai(u, D.dmg * (1 + .15 * SG.t)); sgBurst(x, y, 16, ['#c9ccd4', '#8a8f9a'], 90, 50, .6, 2.6); if (window.sfx) sfx('tebas') }
    else if (t.k === 'jaring') { const L = SG.U.filter(u => u.hidup && u.sisi === 0 && jarak2(u.x, u.y, cx, cy) < 1.2).sort((a, b) => jarak2(a.x, a.y, cx, cy) - jarak2(b.x, b.y, cx, cy) || a.id - b.id).slice(0, 3); for (const u of L) u.tangkap = D.dur; if (window.sfx) sfx('salah') }
    else { SG.E.push({ k: 'lumpur', x: cx, y: cy, r: D.r, t: D.dur, m: D.dur }); if (window.sfx) sfx('batu') }
    SG.tx.push({ x, y: y - 40, t: D.nm + '!', l: 1.2 });
  }
}
function efekArea(dt) {
  for (const e of SG.E) {
    e.t -= dt; if (e.ikut && e.ikut.hidup) { e.x = e.ikut.x; e.y = e.ikut.y }
    if (e.k === 'kabut') continue;
    for (const u of SG.U) {
      if (!u.hidup || u.sisi !== 0 || jarak2(u.x, u.y, e.x, e.y) > e.r) continue;
      if (e.k === 'obat') u.hp = Math.min(u.max, u.hp + (25 + .15 * u.max) * dt);
      else if (e.k === 'panji' || e.k === 'seru') u.buff = Math.max(u.buff, .3);
      else if (e.k === 'lumpur') u.lambat = Math.max(u.lambat, .3);
    }
  }
  SG.E = SG.E.filter(e => e.t > 0);
}
const dalamKabut = (x, y) => SG.E.some(e => e.k === 'kabut' && jarak2(e.x, e.y, x, y) < e.r);

/* ---------- pertahanan ---------- */
function senjata(b) {
  if (b.kind === 'menara') { const [d, c, j] = SGK.menara; return { dmg: d * b.lv, cd: c, jng: j, jenis: 'panah', z: [0, 56, 74, 92][b.lv] + 22 } }
  if (b.kind === 'benteng') { const [d, c, j, p] = SGK.benteng; return { dmg: d * b.lv, cd: c, jng: j, pc: p, jenis: 'batu', z: 44 } }
  if (b.kind === 'masjid' && b.lv >= 3) { const [d, c, j] = SGK.masjid; return { dmg: d * (b.lv - 1), cd: c, jng: j, jenis: 'nur', z: 118 } }
  if (b.bela) { const D = BM[b.kind], f = 1 + .35 * (b.lv - 1); return { dmg: D.dmg * f, cd: D.cd, jng: D.jng, min: D.min || 0, pc: D.pc || 0, jenis: D.peluru, z: D.z } }
  return null;
}
function pertahanan(dt) {
  const att = SG.U.filter(u => u.hidup && u.sisi === 0); if (!att.length) return;
  for (const b of SG.B) {
    if (!b.hidup) continue; const s = senjata(b); if (!s) continue;
    b.cd -= dt; if (b.cd > 0) continue;
    const cx = b.gi + b.n / 2, cy = b.gj + b.n / 2; if (dalamKabut(cx, cy)) continue;
    let best = null, bd = s.jng; for (const u of att) { const d = jarak2(u.x, u.y, cx, cy); if (d < bd && d >= (s.min || 0)) { bd = d; best = u } }
    if (!best) continue; b.cd = s.cd;
    SG.Y.push({ jenis: s.jenis, x0: cx, y0: cy, z0: s.z, tgt: best, lx: best.x, ly: best.y, u: 0, dur: s.jenis === 'batu' || s.jenis === 'batuB' ? .85 : s.jenis === 'nur' ? .6 : s.jenis === 'nurC' ? .22 : .38, dmg: s.dmg, pc: s.pc || 0 });
    if (window.sfx) sfx(s.jenis === 'batuB' ? 'batu' : s.jenis === 'nurC' ? 'nur' : s.jenis);
  }
  if (!SG.jagaKeluar) {
    const m = SG.B.find(b => b.kind === 'masjid'), cx = m.gi + 2, cy = m.gj + 2;
    if ((SG.penjaga > 0 || SG.komD) && att.some(u => jarak2(u.x, u.y, cx, cy) < 6.5)) {
      SG.jagaKeluar = true; const [x, y] = P(cx, cy, 160); SG.tx.push({ x, y, t: SG.komD ? 'Komandan & penjaga keluar!' : 'Penjaga keluar!', l: 1.6 });
      const n = SG.penjaga;
      if (SG.komD) SG.jadwal.push({ tick: SG.tick + 1, f: () => { const u = unitBaru(1, cx + 2.6, cy, 'kom', SG.komD); SG.U.push(u); const [px, py] = P(u.x, u.y, 4); sgBurst(px, py, 14, ['#f4c6cc', '#fff'], 60, 40, .6, 3) } });
      for (let k = 0; k < n; k++) SG.jadwal.push({ tick: SG.tick + 2 + k * 5, f: () => { const a = k / n * Math.PI * 2, u = unitBaru(1, q2(cx + Math.cos(a) * 2.4), q2(cy + Math.sin(a) * 2.4), 'prajurit'); SG.U.push(u); const [px, py] = P(u.x, u.y, 4); sgBurst(px, py, 8, ['#f4c6cc', '#fff'], 50, 30, .5, 2.5) } });
    }
  }
}
function updateProyektil(dt) {
  for (const p of SG.Y) {
    if (p.asap) continue;
    const ikut = p.jenis !== 'batu' && p.jenis !== 'batuB';
    if (ikut && p.tgt && p.tgt.hidup) { if (p.tgt.gi != null) { const [a, b] = [p.tgt.gi + p.tgt.n / 2, p.tgt.gj + p.tgt.n / 2]; p.lx = a; p.ly = b } else { p.lx = p.tgt.x; p.ly = p.tgt.y } }
    p.u += dt / p.dur;
    if (p.u >= 1) {
      p.l = 0;
      if (p.pc) { for (const u of SG.U) if (u.hidup && u.sisi === 0 && jarak2(u.x, u.y, p.lx, p.ly) < p.pc) kenai(u, p.dmg); const [x, y] = P(p.lx, p.ly, 2); sgBurst(x, y, 12, ['#b8a88a', '#8a7a64', '#e8dcc4'], 80, 40, .6, 3) }
      else if (p.tgt && p.tgt.hidup) { kenai(p.tgt, p.dmg); const [x, y] = P(p.lx, p.ly, 10); sgBurst(x, y, p.jenis === 'nur' ? 10 : 4, p.jenis === 'nur' || p.jenis === 'nurC' ? ['#fff4b0', '#ffe07a', '#ffffff'] : ['#e8d39a'], 50, 30, .4, 2.2) }
    } else p.l = 1;
  }
}
function sgBurst(x, y, n, cols, sp = 70, up = 60, life = .9, size = 3) { for (let k = 0; k < n; k++) SG.fx.push({ x, y, vx: (rnd0() - .5) * sp * 2, vy: -rnd0() * up - 10, l: life, m: life, c: pick(cols), s: size * (.6 + rnd0() * .6), p: 1 }) }
function pisahkan() {
  const A = SG.U.filter(u => u.hidup);
  for (let a = 0; a < A.length; a++) for (let b = a + 1; b < A.length; b++) { const p = A[a], q = A[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy), r = (p.jenis === 'pendobrak' || q.jenis === 'pendobrak' || p.jenis === 'kom' || q.jenis === 'kom') ? .5 : .32; if (d < r && d > 1e-4) { const m = (r - d) * .5; p.x -= dx / d * m; p.y -= dy / d * m; q.x += dx / d * m; q.y += dy / d * m } }
}

/* ---------- langkah simulasi ---------- */
function sgLangkah() {
  if (SG.mulai) { SG.waktu -= LK; if (SG.waktu <= 0) { SG.waktu = 0; sgSelesai('waktu'); return } }
  for (const j of SG.jadwal) if (j.tick === SG.tick) j.f();
  SG.jadwal = SG.jadwal.filter(j => j.tick > SG.tick);
  for (const u of SG.U) if (u.hidup) updateUnit(u, LK);
  pisahkan(); jebakan(); efekArea(LK); pertahanan(LK); updateProyektil(LK);
  SG.Y = SG.Y.filter(p => p.asap || p.l > 0);
  const hidupA = SG.U.some(u => u.hidup && u.sisi === 0);
  if (SG.mulai && (persenSG() >= 100 || (sisaStok() <= 0 && !hidupA && !SG.jadwal.length))) { SG.akhirT += LK; if (SG.akhirT > .8) { sgSelesai(persenSG() >= 100 ? 'habis' : 'gugur'); return } }
  SG.tick++;
}
function sgSelesai(alasan) {
  if (SG.selesai) return;
  if (SG.mode === 'ulang') { SG.selesai = true; ulangSelesai(); return }
  akhiriSerang(alasan);
}

/* ---------- hasil ---------- */
const persenSG = () => SG.total ? Math.floor(SG.hancur / SG.total * 100) : 0;
function bintangSG() { const p = persenSG(), m = SG.B.find(b => b.kind === 'masjid'); return (p >= 50 ? 1 : 0) + (m && !m.hidup ? 1 : 0) + (p >= 100 ? 1 : 0) }
function perbaruiSG() {
  const b = bintangSG(); $('sgBin').innerHTML = [0, 1, 2].map(i => STAR(i < b)).join(''); $('sgPct').textContent = persenSG() + '%';
  $('sgSisa').textContent = sisaStok(); const w = Math.max(0, Math.ceil(SG.waktu)); $('sgWaktu').textContent = `${Math.floor(w / 60)}:${String(w % 60).padStart(2, '0')}`;
  $('sgWaktu').classList.toggle('mepet', SG.mulai && w <= 15);
}
function rekamSG(alasan) { return { v: 2, seed: SG.seed, kp: q2(SG.kp), kom: SG.komA, stok: SG.stok0, alat: SG.alat0, ev: SG.ev, akhir: SG.tick, alasan } }
async function akhiriSerang(alasan) {
  if (!SG.on || SG.selesai) return;
  if (alasan === 'mundur' || alasan === 'sholat') { const e = [SG.tick, 'akhir', 0, 0]; SG.ev.push(e) }
  SG.selesai = true; SG.akhirT = 0;
  const bin = bintangSG(), pct = persenSG(), menang = bin >= 1, d = SG.d, mode = SG.mode;
  const runtuh = SG.B.filter(b => !b.hidup && !b.bela && b.kind !== 'masjid').sort((a, b) => b.lv - a.lv).slice(0, 3).map(b => b.key);
  const gugurJ = {}; for (const u of SG.U) if (u.sisi === 0 && !u.hidup && JP[u.jenis] && u.jenis !== 'prajurit') gugurJ[u.jenis] = (gugurJ[u.jenis] || 0) + 1;
  const pakaiAlat = {}; for (const k in AB) { const n = (SG.alat0[k] || 0) - (SG.alat[k] || 0); if (n > 0) pakaiAlat[k] = n }
  const gugurA = SG.U.filter(u => u.sisi === 0 && !u.hidup).length, gugurB = SG.U.filter(u => u.sisi === 1 && !u.hidup).length;
  if (window.sfx) sfx(menang ? 'menang' : 'kalah');
  if (mode === 'latih') {
    setTimeout(() => modal(`<header>Latihan selesai<small>Uji serang desamu sendiri</small></header><div class="stars">${[0, 1, 2].map(i => STAR(i < bin)).join('')}</div><div class="big">${pct}%</div>
      <p>${SG.hancur} dari ${SG.total} bangunan hancur, ${gugurA} pasukan gugur${gugurB ? `, ${gugurB} penjaga dikalahkan` : ''}. Latihan tidak memakai jatah, pasukan, maupun alat.</p>
      <p class="note">${pct >= 50 ? 'Pertahananmu masih bisa ditembus. Coba geser menara, tambah tembok, atau pasang jebakan di jalur masuk.' : 'Pertahananmu cukup kuat menahan pasukanmu sendiri.'}</p>`, [{ t: 'Susun pertahanan', f: () => { keluarSerang(); setTimeout(() => window.bukaSusun && bukaSusun(), 120) } }, { t: 'Kembali ke desa', c: 'b-soft', f: keluarSerang }]), 700);
    return;
  }
  // pasukan khusus yang gugur dan alat yang dipakai habis
  const reg = regData(); for (const k in gugurJ) reg[k] = Math.max(0, (reg[k] | 0) - gugurJ[k]);
  const al = alatData(); for (const k in pakaiAlat) al[k] = Math.max(0, (al[k] | 0) - pakaiAlat[k]);
  let emas = 0, hasil = {}, piala = null, bonus = 0;
  if (mode !== 'perang' && !menang) S.pas = Math.max(0, (S.pas || 0) - KALAH_PAS);
  if (window.tambahMusim) tambahMusim(menang ? 4 + bin * 4 : 2, { bintang: bin });
  if (window.capCatat) { if (menang) capCatat('menang', 1); if (bin === 3) capCatat('bintang3', 1); if (mode === 'perang') capCatat('perang', bin) }
  delete S.serangJalan; save(); hud();
  if (menang && d.n) d.n.lindung = true;
  modal(`<header>${menang ? 'Kemenangan!' : 'Serangan selesai'}<small>Menghitung hasil…</small></header><div class="stars">${[0, 1, 2].map(i => STAR(i < bin)).join('')}</div><div class="big">${pct}%</div>`, []);
  let gagal = '';
  if (SG.sid && SG.sid !== 'demo') {
    try {
      const r = await netRpc('game_serang_kirim', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_sid: SG.sid, p_bintang: bin, p_persen: pct, p_runtuh: runtuh, p_data: { pasukan: SG.turun, alasan, rekam: rekamSG(alasan) } });
      if (r && r.sisa != null) SERANG.sisa = r.sisa;
      if (r && r.rampas) { emas = r.rampas.emas | 0; hasil = r.rampas.hasil || {} } bonus = (r && r.bonus) | 0;
      if (r && r.piala != null) { piala = r.piala_ubah | 0; SERANG.piala = r.piala; SERANG.liga = r.liga | 0; S.piala = r.piala; if (window.capCatat) capCatat('liga', SERANG.liga, true) }
    } catch (e) { gagal = netErr(e) }
  } else if (SG.sid === 'demo' && mode !== 'perang') {
    const rp = d.rampas || {}; emas = Math.floor((rp.emas || 0) * pct / 100); for (const k in rp.hasil || {}) { const n = Math.floor(rp.hasil[k] * pct / 100); if (n) hasil[k] = n }
    bonus = menang ? bin * 10 : 0; piala = menang ? Math.round(16 * [0, .6, .8, 1][bin]) : -10; SERANG.piala = Math.max(0, SERANG.piala + piala); S.piala = SERANG.piala;
  }
  if (SG.sid === 'demo') { const rk = rekamSG(alasan), md = { ...d }; delete md.n; window.SG_DEMO_ULANG = { medan: md, rekam: rk, penyerang: 'Kamu', sasaran: d.nama || '', waktu: 'baru saja', bintang: bin, persen: pct }; (window.CATATAN_DEMO = window.CATATAN_DEMO || []).unshift({ id: 'demo', nama: d.nama || '', menang, bintang: bin, persen: pct, piala: piala || 0, emas: emas + bonus, ulang: true, waktu: 'baru saja', jenis: mode }) }
  S.gold += emas + bonus; if (window.lahanData) { const L = lahanData(); for (const k in hasil) L.hasil[k] = (L.hasil[k] | 0) + hasil[k] }
  save(); hud();
  const hasilTeks = Object.entries(hasil).map(([k, v]) => `${v} ${(window.TANAM && TANAM[k] ? TANAM[k].nm : k).toLowerCase()}`).join(', ');
  const isi = mode === 'perang'
    ? `<p>${menang ? `Kamu menyumbang <b>${bin} bintang</b> untuk halaqahmu.` : 'Belum dapat bintang. Kawan sehalaqah masih bisa menyerang desa ini.'}</p><p class="note">Serangan perang tidak mengurangi pasukan dan tidak memberi rampasan. Hadiah dibagikan setelah perang selesai.</p>`
    : `<p>${SG.hancur} dari ${SG.total} bangunan hancur. ${SG.turun} pasukan diturunkan${gugurB ? `, ${gugurB} penjaga dikalahkan` : ''}.</p>
      <div class="list" style="text-align:left">${emas || hasilTeks ? `<div class="li"><div><b>Rampasan: ${emas} emas${hasilTeks ? ' + ' + esc(hasilTeks) : ''}</b><small>Diambil dari gudang desa lawan sesuai persen kehancuran.</small></div></div>` : ''}
      ${bonus ? `<div class="li"><div><b>Bonus kemenangan: ${bonus} emas</b><small>${bin} bintang${SERANG.liga ? ' + bonus liga ' + LIGA[SERANG.liga].nm : ''}</small></div></div>` : ''}
      ${piala != null ? `<div class="li"><div><b>${piala >= 0 ? '+' : ''}${piala} piala</b><small>Sekarang ${SERANG.piala} piala · Liga ${LIGA[ligaDari(SERANG.piala)].nm}</small></div></div>` : ''}</div>
      ${menang ? (runtuh.length ? `<p class="note">${runtuh.length} bangunan lawan runtuh sementara.</p>` : '') : `<p><b>Pasukan berkurang ${KALAH_PAS}</b> (sekarang ${S.pas}).</p>`}`;
  const gj = Object.entries(gugurJ).map(([k, n]) => `${n} ${JP[k].nm.toLowerCase()}`).join(', ');
  modal(`<header>${menang ? 'Kemenangan!' : 'Serangan gagal'}<small>${esc(TIERS[SG.t].nm + ' ' + (d.desa || ''))} · ${esc(d.nama || '')}</small></header>
    <div class="stars">${[0, 1, 2].map(i => STAR(i < bin)).join('')}</div><div class="big">${pct}%</div>${isi}
    ${gj ? `<p class="note">Gugur dan perlu dilatih lagi di barak: ${esc(gj)}.</p>` : ''}
    ${gagal ? `<p class="note">Hasil belum terkirim ke server: ${esc(gagal)}</p>` : mode !== 'perang' ? `<p class="note">Sisa jatah serangan hari ini: ${SERANG.sisa}/2</p>` : ''}`,
    [mode === 'perang' && window.bukaPerang ? { t: 'Kembali ke perang', f: () => { keluarSerang(); setTimeout(bukaPerang, 150) } } : { t: 'Kembali ke desa', f: keluarSerang }]);
}
function keluarSerang() { SG.on = false; SG.selesai = true; hubReturn(null); if (window.WARGA) WARGA.tanda = ''; if (window.muatTetangga) setTimeout(() => muatTetangga(true), 1500) }
function serangKeluar() { if (CUR !== 'serang') return; if (SG.mode === 'susun') { if (window.susunSelesai) susunSelesai(true); return } if (SG.mode === 'ulang' || SG.mode === 'latih' || SG.mode === 'lihat') { keluarSerang(); return } if (SG.mulai && !SG.selesai) akhiriSerang('sholat'); else if (!SG.mulai) keluarSerang() }

/* ---------- tayangan ulang ---------- */
async function tontonUlang(sid, info) {
  $('loadS').textContent = 'Memuat tayangan ulang…'; $('load').hidden = false;
  try {
    const r = sgOnline() ? await netRpc('game_tayangan', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_sid: sid }) : (window.SG_DEMO_ULANG || null);
    if (!r || !r.rekam || !r.medan) throw new Error('Tayangan ulang tidak tersedia.');
    closeSheet(); $('modal').classList.remove('on');
    sgMulaiMedan(r.medan, { mode: 'ulang', rekam: r.rekam, info: info || `${r.penyerang} menyerang ${r.sasaran} · ${r.waktu || ''}` });
  } catch (e) { $('load').hidden = true; toast(netErr(e)) }
}
function ulangEv() { while (SG.evI < SG.rekam.ev.length && SG.rekam.ev[SG.evI][0] <= SG.tick) { terapkanEv(SG.rekam.ev[SG.evI]); SG.evI++; if (SG.selesai) return } if (!SG.mulai && SG.evI >= SG.rekam.ev.length) ulangSelesai() }
function ulangSelesai() {
  SG.selesai = true; perbaruiSG(); sgPanel();
  $('sgTip').hidden = false; $('sgTip').textContent = `Tayangan selesai: ${bintangSG()} bintang, ${persenSG()}% hancur.`;
}

/* ---------- putaran ---------- */
function frameSerang(ms) {
  requestAnimationFrame(frameSerang);
  if (CUR !== 'serang' || !SG.on || !sctx) { frameSerang.t = null; return }
  const t = ms / 1000, dt = Math.min(.1, t - (frameSerang.t || t)); frameSerang.t = t;
  if (SG.mode !== 'susun' && SG.mode !== 'lihat' && !SG.selesai && !SG.jeda) {
    if (SG.mode === 'ulang') { if (SG.evI == null) SG.evI = 0; ulangEv() }
    if (SG.mulai) {
      SG.acc += dt * (SG.cepat || 1); let n = 0;
      while (SG.acc >= LK && n < 14 && !SG.selesai) { SG.acc -= LK; n++; if (SG.mode === 'ulang') { ulangEv(); if (SG.selesai) break } sgLangkah() }
    }
    if (tahan.on && !tahan.gerak && t - tahan.t0 > .28 && t - tahan.last > .11) { tahan.last = t; turunkan(tahan.x, tahan.y) }
    if (Math.floor(SG.waktu * 4) !== SG.wT) { SG.wT = Math.floor(SG.waktu * 4); perbaruiSG(); sgSeruTombol() }
  }
  for (const u of SG.U) { if (u.kena > 0) u.kena -= dt; if (!u.hidup) u.mati = (u.mati || 0) + dt }
  for (const b of SG.B) if (b.kena > 0) b.kena -= dt;
  for (const w of SG.TB.values()) if (w.kena > 0) w.kena -= dt;
  SG.U = SG.U.filter(u => u.hidup || u.mati < .1);
  for (const p of SG.Y) if (p.asap) p.l -= dt;
  for (const q of SG.fx) { q.l = (q.l == null ? 1 : q.l) - dt; if (q.p) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 160 * dt } else q.t += dt }
  SG.fx = SG.fx.filter(q => q.p ? q.l > 0 : q.t < 1.2);
  for (const q of SG.tx) q.l -= dt; SG.tx = SG.tx.filter(q => q.l > 0);
  for (const x of SG.J) if (x.picu > 0) x.picu -= dt;
  if (SG.merah > 0) SG.merah -= dt;
  gambarSerang(t);
}

/* ---------- gambar ---------- */
const WARNA_TEMBOK = ['', '#b88a58', '#bfb39c', '#c8714e', '#ece2cc', '#e6c66a'];
function gambarTembok(g, w, lv) {
  const i = w.gi, j = w.gj, col = WARNA_TEMBOK[lv] || WARNA_TEMBOK[1];
  if (!w.hidup) { for (let k = 0; k < 3; k++) { const [x, y] = P(i + .3 + k * .2, j + .4 + (k % 2) * .2, 2); g.fillStyle = C(col, -.2); g.beginPath(); g.ellipse(x, y, 4, 2.4, 0, 0, 7); g.fill() } return }
  const h = lv === 1 ? 15 : 17;
  box(g, i + .22, j + .22, .56, .56, 0, h, col);
  if (SG.TB.has((i + 1) * 64 + j)) box(g, i + .74, j + .3, .52, .4, 0, h - 3, col);
  if (SG.TB.has(i * 64 + j + 1)) box(g, i + .3, j + .74, .4, .52, 0, h - 3, col);
  if (lv === 1) { const [x, y] = P(i + .5, j + .5, h + 4); g.fillStyle = C(col, -.25); g.beginPath(); g.moveTo(x - 3, y + 4); g.lineTo(x, y - 2); g.lineTo(x + 3, y + 4); g.fill() }
  if (lv >= 5) { const [x, y] = P(i + .5, j + .5, h + 1); g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill() }
}
function gambarJebakan(g, x) {
  const [cx, cy] = P(x.i + .5, x.j + .5, 1), a = x.aktif ? .9 : .55;
  g.globalAlpha = a;
  if (x.k === 'duri') { g.fillStyle = '#7a7268'; g.beginPath(); g.ellipse(cx, cy, 14, 7, 0, 0, 7); g.fill(); g.fillStyle = '#c9ccd4'; for (let k = 0; k < 5; k++) { const dx = (k - 2) * 5, dy = (k % 2) * 3 - 1, hh = x.aktif ? 5 : 10; g.beginPath(); g.moveTo(cx + dx - 2.4, cy + dy); g.lineTo(cx + dx, cy + dy - hh); g.lineTo(cx + dx + 2.4, cy + dy); g.fill() } }
  else if (x.k === 'jaring') { g.strokeStyle = '#a07a4a'; g.lineWidth = 1.4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx - 14 + k * 3, cy - 7 + k * 3 * .5 + 0); g.lineTo(cx + 14 + k * 3 - 6, cy + 7 + k * 1.5 - 3); g.stroke(); g.beginPath(); g.moveTo(cx + 14 - k * 3 - 2, cy - 7 + k * 1.5); g.lineTo(cx - 14 - k * 3 + 6, cy + 7 + k * 1.5 - 3); g.stroke() } }
  else { g.fillStyle = '#8a6a44'; g.beginPath(); g.ellipse(cx, cy, 15, 7.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(cx - 4, cy - 2, 5, 2, 0, 0, 7); g.fill() }
  g.globalAlpha = 1;
}
function gambarEfek(g, e, t) {
  const [x, y] = P(e.x, e.y, 0), rx = e.r * 45, ry = e.r * 22.6, a = Math.min(1, e.t / .5, (e.m - e.t) / .3 + .2);
  g.save(); g.globalAlpha = Math.max(0, a) * .5;
  const warna = { obat: '#9ae07a', panji: '#ffd860', kabut: '#e4e0ec', lumpur: '#8a6a44', seru: '#ffe07a' }[e.k];
  g.fillStyle = warna; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.globalAlpha = Math.max(0, a) * .9; g.strokeStyle = C(warna, -.25); g.lineWidth = 2; g.stroke();
  if (e.k === 'kabut') { g.globalAlpha = Math.max(0, a) * .6; g.fillStyle = '#f4f2f8'; for (let k = 0; k < 7; k++) { const an = k / 7 * 6.28 + t * .4; g.beginPath(); g.arc(x + Math.cos(an) * rx * .55, y + Math.sin(an) * ry * .55 - 20, 18, 0, 7); g.fill() } }
  if (e.k === 'panji' || e.k === 'seru') { const [px, py] = P(e.x, e.y, 0); line(g, [[px, py], [px, py - 46]], '#7a5a3a', 2); poly(g, [[px, py - 46], [px + 20, py - 40], [px, py - 33]], e.k === 'seru' ? '#3f8a4e' : '#d8402e') }
  if (e.k === 'obat') { g.globalAlpha = Math.max(0, a); g.fillStyle = '#e8ffe0'; for (let k = 0; k < 6; k++) { const an = k + t * 2; g.beginPath(); g.ellipse(x + Math.cos(an) * rx * .6, y + Math.sin(an) * ry * .6 - 10 - (t * 20 + k * 7) % 24, 2.4, 4, .6, 0, 7); g.fill() } }
  g.restore();
}
function gambarUnit(g, o, t) {
  const [x, y] = P(o.x, o.y); g.globalAlpha = o.hidup ? 1 : Math.max(0, 1 - o.mati * 10);
  const bend = o.sisi ? TIERS[SG.t].flag : TIERS[S.view].flag, baju0 = o.sisi ? '#b0505a' : '#4f78b4';
  if (o.jenis === 'kom') {
    const cape = o.sisi ? '#8a2a3a' : '#2f6a4a'; g.save(); g.translate(x, y); g.scale((o.arah < 0 ? -1 : 1) * 2.1, 2.1); g.fillStyle = cape; g.beginPath(); g.moveTo(-3.6, -17); g.quadraticCurveTo(-7, -9, -6.5, -1); g.lineTo(2, -2); g.lineTo(3.2, -16); g.closePath(); g.fill(); g.restore();
    orang(g, x, y, { ...o, sk: 2.1, jenis: 'prajurit', alat: 'pedang', perisai: true, baju: o.sisi ? '#8a3a44' : '#2f6a4a', bendera: bend });
    const [sx, sy] = [x, y - 58]; g.fillStyle = '#ffd84a'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.6 : 6, an = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r) } g.closePath(); g.fill();
  } else if (o.jenis === 'pemanah') orang(g, x, y, { ...o, sk: 1.5, jenis: 'pemanah', alat: 'busur', pose: o.pose === 'tarik' ? 'tarik' : o.pose, tarik: o.tarik || 0, baju: o.sisi ? baju0 : '#4f8f52' });
  else if (o.jenis === 'pemecah') orang(g, x, y, { ...o, sk: 1.7, jenis: 'tukang', alat: 'palu', baju: '#d98a3a' });
  else if (o.jenis === 'pendobrak') { orang(g, x, y, { ...o, sk: 2.5, jenis: 'prajurit', alat: 'palu', perisai: true, baju: '#8a5a3a', bendera: bend }) }
  else if (o.jenis === 'tabib') { orang(g, x, y, { ...o, sk: 1.6, jenis: 'lk', baju: '#f4f0e0', peci: '#3f8a4e' }); g.fillStyle = '#6ab84a'; g.beginPath(); g.ellipse(x + 8, y - 16, 4, 5, .3, 0, 7); g.fill(); g.fillStyle = '#e8ffe0'; g.beginPath(); g.ellipse(x + 8, y - 16, 1.4, 3, .3, 0, 7); g.fill() }
  else orang(g, x, y, { ...o, sk: 1.55, jenis: 'prajurit', alat: 'pedang', perisai: true, baju: baju0, bendera: bend });
  if (o.tangkap > 0) { g.strokeStyle = 'rgba(160,122,74,.9)'; g.lineWidth = 1.2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x - 10 + k * 4, y - 34); g.lineTo(x - 4 + k * 4, y); g.stroke(); g.beginPath(); g.moveTo(x - 12, y - 30 + k * 6 + 12); g.lineTo(x + 12, y - 30 + k * 6 + 12); g.stroke() } }
  if (o.kena > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.fillStyle = '#ff8070'; g.beginPath(); g.arc(x, y - 22, 13, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over' }
  g.globalAlpha = 1;
  const tg = o.jenis === 'pendobrak' ? 70 : o.jenis === 'kom' ? 74 : 52;
  if (o.hidup && o.hp < o.max) { g.fillStyle = 'rgba(40,20,20,.55)'; g.fillRect(x - 11, y - tg, 22, 4.4); g.fillStyle = o.sisi ? '#ff7a65' : '#7cd05a'; g.fillRect(x - 10.4, y - tg + .6, 20.8 * Math.max(0, o.hp / o.max), 3.2) }
}
function gambarSerang(t) {
  const g = sctx, d = SG.dpr, z = SG.cam.z * d; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C(TIERS[SG.t].g[1], -.1); g.fillRect(0, 0, scv.width, scv.height);
  g.setTransform(z, 0, 0, z, scv.width / 2 - SG.cam.x * z, scv.height / 2 - SG.cam.y * z);
  const tn = SG.tanah; g.drawImage(tn.c, -tn.ox, -tn.oy, tn.c.width / tn.gs, tn.c.height / tn.gs);
  if (SG.mode === 'susun' && window.susunGambarDasar) susunGambarDasar(g, t);
  const zm = SG.mulai ? Math.max(0, SG.merah) : .35 + .15 * Math.sin(t * 3) + Math.max(0, SG.merah);
  if (zm > 0 && !SG.lihat && SG.mode !== 'susun' && SG.mode !== 'ulang') { g.globalAlpha = Math.min(.5, zm * .4); for (const [a, b, n] of SG.zona) poly(g, [P(a, b), P(a + n, b), P(a + n, b + n), P(a, b + n)], '#ff5a4a'); g.globalAlpha = 1 }
  for (const x of SG.J) if (x.terlihat) gambarJebakan(g, x);
  for (const e of SG.E) gambarEfek(g, e, t);
  const L = [];
  for (const b of SG.B) L.push([b.gi + b.gj + b.n, 0, b]);
  for (const u of SG.U) L.push([u.x + u.y, 1, u]);
  for (const p of SG.pohon) L.push([p.i + p.j, 2, p]);
  for (const w of SG.TB.values()) L.push([w.gi + w.gj + 1, 3, w]);
  L.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of L) {
    if (k === 0) {
      const [x, y] = P(o.gi, o.gj); let s;
      if (!o.hidup) s = spr('ruin', 180, 290, 90, 200, bRuin);
      else if (o.bela) s = sprBela(o.kind, o.lv, SG.gaya);
      else if (o.kind === 'masjid') { s = window.bMasjidGaya ? spr('masjid' + o.lv + '|' + SG.gaya, 300, 320, 150, 176, gg => bMasjidGaya(gg, o.lv, SG.gaya)) : spr('masjid' + o.lv, 300, 320, 150, 176, gg => bMasjid(gg, o.lv)) }
      else if (window.gambarBangunanGaya) s = spr(`${o.kind}|${o.lv}|${SG.t}|${o.db}|${SG.gaya}`, 180, 290, 90, 200, gg => { DK = [0, .3, .55, .8][o.db]; const zb = bBase(gg, o.lv); gambarBangunanGaya(gg, o.kind, o.lv, zb, SG.gaya, (+o.key.split('-')[1] || 0) + 1); hiasDepan(gg, o.lv, zb); kotorGaya(gg, o.db, 3) });
      else s = spr(`${o.kind}|${o.lv}|${SG.t}|${o.db}`, 180, 290, 90, 200, gg => { DK = [0, .3, .55, .8][o.db]; const zb = bBase(gg, o.lv); FN[o.kind](gg, o.lv, SG.t, zb); hiasDepan(gg, o.lv, zb) });
      g.save(); if (o.kena > 0) g.translate(Math.sin(t * 80) * 2, 0);
      if (SG.mode === 'susun' && window.susunSorot && susunSorot(o)) { g.shadowColor = '#ffe07a'; g.shadowBlur = 18 }
      if (!o.hidup && o.kind === 'masjid') { const [cx, cy] = P(o.gi + 1, o.gj + 1); g.drawImage(s.c, cx - s.ax, cy - s.ay, s.w, s.h); const [ex, ey] = P(o.gi + 2, o.gj + 2); g.drawImage(s.c, ex - s.ax, ey - s.ay, s.w, s.h) }
      else g.drawImage(s.c, x - s.ax, y - s.ay, s.w, s.h);
      g.restore();
    } else if (k === 1) gambarUnit(g, o, t);
    else if (k === 3) { g.save(); if (o.kena > 0) g.translate(Math.sin(t * 80) * 1.5, 0); gambarTembok(g, o, SG.bela.wl); g.restore() }
    else { const [x, y] = P(o.i, o.j), s = spr('tree' + o.v, 110, 130, 55, 104, gg => bTree(gg, o.v)); g.drawImage(s.c, x - s.ax, y - s.ay, s.w, s.h) }
  }
  if (SG.mode === 'susun' && window.susunGambarAtas) susunGambarAtas(g, t);
  for (const p of SG.Y) {
    if (p.asap) { const a = Math.max(0, p.l / p.m); g.globalAlpha = a * .45; g.fillStyle = '#9a948c'; g.beginPath(); g.arc(p.x, p.y - (1 - a) * 40, 10 + (1 - a) * 18, 0, 7); g.fill(); g.globalAlpha = 1; continue }
    const u = Math.min(1, p.u), batu = p.jenis === 'batu' || p.jenis === 'batuB', tz = batu ? 2 : 10, lengk = batu ? Math.sin(u * Math.PI) * (p.jenis === 'batuB' ? 90 : 60) : p.jenis === 'panah' || p.jenis === 'panahU' ? Math.sin(u * Math.PI) * 14 : 0;
    const ix = p.x0 + (p.lx - p.x0) * u, iy = p.y0 + (p.ly - p.y0) * u, iz = p.z0 + (tz - p.z0) * u + lengk, [x, y] = P(ix, iy, iz);
    if (p.jenis === 'panah' || p.jenis === 'panahU') { const u2 = u + .04, [x2, y2] = P(p.x0 + (p.lx - p.x0) * u2, p.y0 + (p.ly - p.y0) * u2, p.z0 + (tz - p.z0) * u2 + Math.sin(u2 * Math.PI) * 14), a = Math.atan2(y2 - y, x2 - x); g.save(); g.translate(x, y); g.rotate(a); line(g, [[-7, 0], [5, 0]], '#6a4a2a', 1.4); poly(g, [[5, -1.7], [9, 0], [5, 1.7]], '#9aa4b4'); g.restore() }
    else if (batu) { const rr = p.jenis === 'batuB' ? 6.4 : 4.6; g.fillStyle = 'rgba(40,40,30,.2)'; const [sx, sy] = P(ix, iy, 0); g.beginPath(); g.ellipse(sx, sy, rr + 1, 2.4, 0, 0, 7); g.fill(); g.fillStyle = '#8a7a64'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.fillStyle = '#b8a88a'; g.beginPath(); g.arc(x - 1.4, y - 1.4, rr * .45, 0, 7); g.fill() }
    else { const r = p.jenis === 'nurC' ? 7 : 12, gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(.4, 'rgba(255,226,120,.8)'); gr.addColorStop(1, 'rgba(255,226,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
  }
  for (const q of SG.fx) {
    if (q.p) { g.globalAlpha = Math.max(0, q.l / q.m); g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.s, 0, 7); g.fill(); g.globalAlpha = 1 }
    else if (q.jenis === 'roh') { const [x, y] = P(q.x, q.y, 10 + q.t * 30); g.globalAlpha = Math.max(0, 1 - q.t / 1.2) * .6; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 3 + q.t * 3, 0, 7); g.fill(); g.globalAlpha = 1 }
  }
  for (const b of SG.B) if (b.hidup && b.hp < b.max) { const [x, y] = P(b.gi + b.n / 2, b.gj + b.n / 2, b.kind === 'masjid' ? 175 : b.kind === 'menara' ? 130 : b.bela ? 120 : 90); g.fillStyle = 'rgba(255,250,242,.95)'; g.beginPath(); g.roundRect(x - 26, y - 6, 52, 12, 6); g.fill(); g.fillStyle = b.hp / b.max > .5 ? '#7cd05a' : b.hp / b.max > .25 ? '#f5c542' : '#ff7a65'; g.beginPath(); g.roundRect(x - 23.5, y - 3.5, Math.max(4, 47 * b.hp / b.max), 7, 3.5); g.fill() }
  for (const q of SG.tx) { const a = Math.min(1, q.l); g.font = `800 ${20 / SG.cam.z}px 'Baloo 2',sans-serif`; g.textAlign = 'center'; g.lineWidth = 4 / SG.cam.z; g.strokeStyle = `rgba(255,255,255,${a})`; g.globalAlpha = a; g.strokeText(q.t, q.x, q.y - (1.4 - q.l) * 30); g.fillStyle = '#a03c4c'; g.fillText(q.t, q.x, q.y - (1.4 - q.l) * 30); g.globalAlpha = 1 }
}

/* ---------- panel bawah: palet pasukan, seruan, tombol tayangan ---------- */
function sgPanel() {
  const m = SG.mode, pal = $('sgPal'), aksi = $('sgAksi');
  $('sgTip').hidden = !(m === 'serang' || m === 'balas' || m === 'perang' || m === 'latih') || SG.mulai;
  if (!SG.mulai) $('sgTip').textContent = m === 'latih' ? 'Pilih pasukan di bawah, lalu ketuk tanah di luar zona merah. Latihan tidak memakai apa pun.' : `Pilih pasukan di bawah, lalu ketuk tanah di luar zona merah. Tahan untuk menurunkan beruntun.${SG.d.rampas && (SG.d.rampas.emas || Object.keys(SG.d.rampas.hasil || {}).length) && m !== 'perang' ? ` Rampasan tersedia: ${SG.d.rampas.emas} emas${Object.keys(SG.d.rampas.hasil || {}).length ? ' + hasil panen' : ''}.` : ''}`;
  $('sgWaktu').hidden = m === 'susun' || m === 'lihat'; const sk = document.querySelector('#serang .sgskor'); if (sk) sk.hidden = m === 'susun' || m === 'lihat';
  document.querySelector('#serang .sgpas').style.display = m === 'serang' || m === 'balas' || m === 'perang' || m === 'latih' ? '' : 'none';
  $('sgAkhir').textContent = m === 'susun' ? 'Selesai' : m === 'ulang' || m === 'lihat' ? 'Tutup' : SG.mulai ? 'Akhiri' : 'Batal';
  aksi.innerHTML = ''; aksi.hidden = true;
  if (m === 'ulang') {
    aksi.hidden = false;
    aksi.innerHTML = SG.selesai ? `<button class="btn b-gold" data-ul="lagi">Putar lagi</button>` : `<button class="btn b-soft" data-ul="jeda">${SG.jeda ? 'Lanjut' : 'Jeda'}</button><button class="btn b-soft" data-ul="cepat">${SG.cepat > 1 ? 'Kecepatan 1×' : 'Kecepatan 2×'}</button>`;
    aksi.querySelectorAll('[data-ul]').forEach(b => b.onclick = () => { const k = b.dataset.ul; if (k === 'jeda') SG.jeda = !SG.jeda; else if (k === 'cepat') SG.cepat = SG.cepat > 1 ? 1 : 2; else sgMulaiMedan(SG.d, { mode: 'ulang', rekam: SG.rekam, info: SG.info }); sgPanel() });
  }
  if (m === 'susun') { if (window.susunPanel) susunPanel(); return }
  sgPalet();
}
function sgPalet() {
  const pal = $('sgPal'), m = SG.mode; if (!pal) return;
  if (!(m === 'serang' || m === 'balas' || m === 'perang' || m === 'latih') || SG.selesai) { pal.innerHTML = ''; pal.hidden = true; sgSeruTombol(); return }
  pal.hidden = false; const chip = (k, nm, n, dis) => `<button class="sgchip${SG.pilih === k ? ' on' : ''}${dis ? ' habis' : ''}" data-pk="${k}"><img alt="" src="${ikonTempur(k)}"><span><b>${n}</b><small>${nm}</small></span></button>`;
  let h = '';
  for (const k of JP_URUT) if (SG.stok[k] != null && (SG.stok[k] > 0 || SG.ev.some(e => e[1] === k))) h += chip(k, JP[k].pendek, SG.stok[k], !(SG.stok[k] > 0));
  if (SG.komA) h += chip('kom', 'Komandan', SG.komTurun ? (SG.kom && SG.kom.hidup ? 'Lv ' + SG.komA : '—') : 'Lv ' + SG.komA, SG.komTurun);
  for (const k in AB) if (SG.alat[k] > 0 || (SG.alat0 && SG.alat0[k] > 0)) h += chip(k, AB[k].pendek, SG.alat[k] | 0, !(SG.alat[k] > 0));
  pal.innerHTML = h || '<p class="note" style="margin:0">Tidak ada pasukan yang siap.</p>';
  pal.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { SG.pilih = b.dataset.pk; sgPalet() });
  sgSeruTombol();
}
function sgSeruTombol() { const b = $('sgSeru'); if (!b) return; b.hidden = !(SG.kom && SG.kom.hidup && !SG.seru && !SG.selesai && SG.mode !== 'ulang') }
if ($('sgSeru')) $('sgSeru').onclick = () => { if (SG.kom && SG.kom.hidup && !SG.seru) { const e = [SG.tick, 'seru', 0, 0]; SG.ev.push(e); terapkanEv(e) } };

/* ---------- sentuhan: geser, cubit, ketuk/tahan ---------- */
const tahan = { on: false, gerak: false, x: 0, y: 0, t0: 0, last: 0 };
if (scv) {
  const pt = new Map(); let geser = null, cubit = null;
  scv.addEventListener('pointerdown', e => { scv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) { geser = { x: e.clientX, y: e.clientY, cx: SG.cam.x, cy: SG.cam.y }; Object.assign(tahan, { on: true, gerak: false, x: e.clientX, y: e.clientY, t0: performance.now() / 1000, last: performance.now() / 1000 }) } else if (pt.size === 2) { const [a, b] = [...pt.values()]; cubit = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: SG.cam.z }; tahan.gerak = true; geser = null } });
  scv.addEventListener('pointermove', e => { if (!pt.has(e.pointerId)) return; pt.set(e.pointerId, [e.clientX, e.clientY]); if (cubit && pt.size === 2) { const [a, b] = [...pt.values()]; SG.cam.z = clamp(cubit.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / cubit.d, .3, 1.6) } else if (geser) { const dx = e.clientX - geser.x, dy = e.clientY - geser.y; if (Math.abs(dx) + Math.abs(dy) > 9) tahan.gerak = true; if (tahan.gerak) { SG.cam.x = geser.cx - dx / SG.cam.z; SG.cam.y = geser.cy - dy / SG.cam.z } else { tahan.x = e.clientX; tahan.y = e.clientY } } });
  const lepas = e => { if (!pt.has(e.pointerId)) return; if (pt.size === 1 && !tahan.gerak && performance.now() / 1000 - tahan.t0 < .28) { if (SG.mode === 'susun') { if (window.susunKetuk) susunKetuk(e.clientX, e.clientY) } else turunkan(e.clientX, e.clientY) } pt.delete(e.pointerId); if (pt.size < 2) cubit = null; if (!pt.size) { geser = null; tahan.on = false } };
  scv.addEventListener('pointerup', lepas); scv.addEventListener('pointercancel', e => { pt.delete(e.pointerId); cubit = null; geser = null; tahan.on = false });
  scv.addEventListener('wheel', e => { e.preventDefault(); SG.cam.z = clamp(SG.cam.z * (e.deltaY < 0 ? 1.1 : .9), .3, 1.6) }, { passive: false });
}
if ($('sgBack')) $('sgBack').onclick = () => {
  const m = SG.mode;
  if (m === 'susun') { if (window.susunSelesai) susunSelesai(); return }
  if (m === 'lihat') { SG.on = false; SG.selesai = true; SG.lihat = false; hubReturn(null); if (window.bukaDunia && SG.asal !== 'hub') setTimeout(() => bukaDunia(), 60); return }
  if (m === 'ulang') { SG.on = false; hubReturn(null); return }
  if (!SG.mulai || SG.selesai) return keluarSerang();
  if (m === 'latih') { akhiriSerang('mundur'); return }
  modal('<header>Akhiri serangan?</header><p>Hasil dihitung dari bangunan yang sudah hancur.</p>', [{ t: 'Akhiri sekarang', c: 'b-maroon', f: () => akhiriSerang('mundur') }, { t: 'Lanjut menyerang', c: 'b-soft' }]);
};
if ($('sgAkhir')) $('sgAkhir').onclick = () => $('sgBack').onclick();

/* ---------- serangan masuk ke desaku ---------- */
function terapkanMasuk(list) {
  if (!list || !list.length) return;
  let kalah = 0, bertahan = 0, runtuhN = 0, emasHilang = 0; const hasilHilang = {};
  for (const a of list) {
    const rp = a.rampas || {}, e = Math.min(S.gold, rp.emas | 0); S.gold -= e; emasHilang += e;
    if (window.lahanData && rp.hasil) { const L = lahanData(); for (const k in rp.hasil) { const n = Math.min(L.hasil[k] | 0, rp.hasil[k] | 0); if (n > 0) { L.hasil[k] -= n; if (!L.hasil[k]) delete L.hasil[k]; hasilHilang[k] = (hasilHilang[k] || 0) + n } } }
    if (a.menang) {
      kalah++; S.pas = Math.max(0, (S.pas || 0) - KALAH_PAS);
      for (const key of (a.runtuh || []).slice(0, 3)) { const b = S.b[key]; if (b && b.lv) { b.rt = Date.now() + RUNTUH_MENIT * 60e3 * b.lv; b.oleh = a.nama || 'desa lain'; runtuhN++ } }
    } else { bertahan++; S.gold += 20 }
  }
  if (window.capCatat && bertahan) capCatat('bertahan', bertahan);
  save(); if (typeof hud === 'function') hud(); if (window.WARGA) WARGA.tanda = '';
  const rows = list.map((a, i) => `<div class="li"><div><b>${esc(a.nama || 'Desa lain')}${a.desa ? ' · ' + esc(a.desa) : ''}</b><small>${a.menang ? `Menang ${'★'.repeat(a.bintang)} · ${a.persen}% hancur` : `Gagal · ${a.persen}% hancur`}${a.rampas && a.rampas.emas ? ` · −${a.rampas.emas} emas` : ''}${a.piala ? ` · ${a.piala > 0 ? '+' : ''}${a.piala} piala` : ''}</small></div><div class="row" style="flex:none;gap:6px;margin:0">${a.ulang ? `<button class="btn b-soft" data-ul="${i}">Tonton</button>` : ''}${a.balas && a.gid ? `<button class="btn b-maroon" data-bl="${i}">Balas</button>` : `<span class="tag ${a.menang ? 'red' : 'ok'}">${a.menang ? `−${KALAH_PAS} pasukan` : '+20 emas'}</span>`}</div></div>`).join('');
  if (window.sfx) sfx(kalah ? 'kalah' : 'menang');
  const hilangTeks = Object.entries(hasilHilang).map(([k, v]) => `${v} ${(window.TANAM && TANAM[k] ? TANAM[k].nm : k).toLowerCase()}`).join(', ');
  modal(`<header>${kalah ? 'Desamu diserang!' : 'Pertahanan berhasil!'}<small>${list.length} serangan sejak terakhir bermain</small></header><div class="list" style="text-align:left">${rows}</div>
    <p>${kalah ? `${runtuhN ? `${runtuhN} bangunan runtuh dan sedang dibangun ulang (30 menit per level). ` : ''}Desamu dilindungi 24 jam dari serangan berikutnya.` : 'Menara, tembok, jebakan, dan penjagamu berhasil menahan serangan.'}${emasHilang || hilangTeks ? ` Rampasan yang diambil: ${emasHilang} emas${hilangTeks ? ' dan ' + esc(hilangTeks) : ''}.` : ''}</p>
    <p class="note">Tonton tayangan ulang untuk melihat celah pertahananmu. Balas dendam bisa dalam 24 jam.</p>`, [{ t: 'Lihat desa' }]);
  const mc = $('mc') || document; mc.querySelectorAll('[data-ul]').forEach(b => b.onclick = () => tontonUlang(list[+b.dataset.ul].id));
  mc.querySelectorAll('[data-bl]').forEach(b => b.onclick = () => { const a = list[+b.dataset.bl]; $('modal').classList.remove('on'); balasDendam(a) });
}
function balasDendam(a) { mulaiIntai({ gid: a.gid, nama: a.nama, desa: a.desa, k: 0, tingkat: 0, lv: 1, skor: 0 }, { balas: a.id }) }
async function seranganMasuk() {
  if (S.serangJalan) { const j = S.serangJalan; delete S.serangJalan; S.pas = Math.max(0, (S.pas || 0) - KALAH_PAS); save(); if (typeof hud === 'function') hud(); setTimeout(() => toast(`Serangan ke ${j.desa || j.nama || 'desa lain'} terputus dan dihitung kalah. Pasukan berkurang ${KALAH_PAS}.`), 1500) }
  if (!sgOnline()) { SERANG.sisa = Math.max(0, 2 - demoJatah().n); SERANG.piala = S.piala || 0; return }
  try {
    const r = await netRpc('game_serangan_masuk', { p_tipe: NET.P.tipe, p_id: NET.P.id }); SERANG.ts = Date.now();
    if (!r) return; SERANG.sisa = r.sisa; SERANG.lindung = !!r.lindung;
    if (r.piala != null) { SERANG.piala = r.piala; SERANG.liga = r.liga | 0; if (S.piala !== r.piala) { S.piala = r.piala; save() } if (window.capCatat) capCatat('liga', SERANG.liga, true) }
    if (r.masuk && r.masuk.length) { const tunda = () => { if (CUR === 'hub' && !$('modal').classList.contains('on') && $('kunci').hidden) terapkanMasuk(r.masuk); else setTimeout(tunda, 1500) }; setTimeout(tunda, 2500) }
  } catch (e) { /* SQL belum dijalankan atau sedang luring */ }
}
function seranganUji() {
  const bs = Object.keys(S.b).filter(k => S.b[k] && S.b[k].lv && !S.b[k].rt), pilih = shuf(bs).slice(0, 2);
  terapkanMasuk([{ nama: 'Umar F.', desa: 'Al-Falah', menang: true, bintang: 2, persen: 62, runtuh: pilih, rampas: { emas: Math.min(60, S.gold), hasil: {} }, piala: -14 }, { nama: 'Bilal H.', desa: 'Nurul Huda', menang: false, bintang: 0, persen: 18, runtuh: [], piala: 8 }]);
}
setInterval(() => { if (sgOnline() && CUR === 'hub' && !window.TAMU && !document.hidden && Date.now() - SERANG.ts > 5 * 60e3) seranganMasuk() }, 60e3);
