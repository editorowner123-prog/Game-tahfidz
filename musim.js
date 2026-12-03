/* ===== musim.js — Musim "Jalur Hafizh": 10 tingkat gratis per musim, Keping Bintang, peringkat musim, panel super admin =====
   Poin musim disimpan di progres: S.mp = {id, p, k:[tingkat yang sudah diambil]}. Jam & panjang musim dari server (settings). */
const HADIAH_M = [['30 emas', 'emas', 30], ['1 Keping Bintang', 'keping', 1], ['5 pasukan', 'pasukan', 5], ['50 emas', 'emas', 50], ['2 Keping Bintang', 'keping', 2], ['60 emas', 'emas', 60], ['8 pasukan', 'pasukan', 8], ['2 Keping Bintang', 'keping', 2], ['80 emas', 'emas', 80], ['3 Keping + gelar "Hafizh Hari Ini"', 'gelar', 3]];
const KOLEKSI_M = [['kawung', 'Bingkai kartu Batik Kawung', 5, 'Untuk kartu hasil'], ['hijau', 'Seragam pasukan hijau', 10, 'Prajurit desamu berseragam hijau'], ['subuh', 'Gelar "Penjaga Subuh"', 15, 'Tampil di samping namamu']];
const CARA_POIN = [['Murajaah di peta', '3 per jawaban benar, +5 bila sempurna'], ['Tilawah harian', '30 per juz'], ['Rihlah', '5 per bintang'], ['Duel Ayat', 'menang 12, seri 6, kalah 3'], ['Garda Hafizh', '1 per pasukan yang didapat'], ['Membangun / naik level', '10 / 8'], ['Swafoto & catatan kajian', '4 / 10']];
const MUSIM = { info: null, t: 0 };
const tglLokal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function musimLokal() { const n = new Date(), m = new Date(n); m.setHours(4, 30, 0, 0); if (m > n) m.setDate(m.getDate() - 1); const a = new Date(m); a.setDate(a.getDate() + 1); return { id: tglLokal(m), jam: '04:30', lama: 1, perT: 25, mulai: m.toISOString(), akhir: a.toISOString(), super: !!NET.demo, admin: !!NET.demo, asatidz: [], superAdmin: '' } }
async function muatMusim(paksa) {
  if (window.TAMU) return MUSIM.info;
  if (MUSIM.info && !paksa && Date.now() - MUSIM.t < 10 * 60e3 && Date.now() < Date.parse(MUSIM.info.akhir)) return MUSIM.info;
  try { MUSIM.info = (NET.demo || !NET.P) ? musimLokal() : await netRpc('game_musim_info', { p_tipe: NET.P.tipe, p_id: NET.P.id }); MUSIM.t = Date.now() } catch (e) { if (!MUSIM.info) { MUSIM.info = musimLokal(); MUSIM.t = Date.now() - 9 * 60e3 } }
  cekMusim(); hudJalur(); return MUSIM.info;
}
function cekMusim() { const i = MUSIM.info; if (!i || typeof S === 'undefined') return; if (!S.mp || S.mp.id !== i.id) { const lama = S.mp && S.mp.id !== '?' ? null : S.mp; S.mp = { id: i.id, p: lama ? lama.p : 0, k: [] }; save() } }
const perT = () => (MUSIM.info && MUSIM.info.perT) || 25;
const tingkatJalur = () => S.mp ? Math.min(10, Math.floor((S.mp.p || 0) / perT())) : 0;
function runtunHari() { const h = tglLokal(new Date()), k = new Date(); k.setDate(k.getDate() - 1); const r = S.runtun || {}; if (r.d === h) return; S.runtun = { d: h, n: r.d === tglLokal(k) ? (r.n || 0) + 1 : 1 } }
function kunciPekan() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return tglLokal(d) }
function pekanIni() { const w = kunciPekan(); if (!S.pk || S.pk.w !== w) S.pk = { w, j: [], b: 0 }; return S.pk }
function catatPekan(o) { const pk = pekanIni(); if (o.juz && !pk.j.includes(o.juz)) pk.j.push(o.juz); if (o.bintang) pk.b = Math.max(pk.b || 0, o.bintang) }
function tambahMusim(n, o) {
  if (!(n > 0) || typeof S === 'undefined') return;
  if (MUSIM.info && Date.now() >= Date.parse(MUSIM.info.akhir)) muatMusim(true);
  cekMusim(); if (!S.mp) S.mp = { id: '?', p: 0, k: [] };
  const t0 = tingkatJalur(); S.mp.p = (S.mp.p || 0) + Math.round(n); runtunHari(); if (o) catatPekan(o); save();
  const t1 = tingkatJalur(); hudJalur(); if (t1 > t0) setTimeout(() => toast(`Jalur Hafizh tingkat ${t1} terbuka! Ambil hadiahnya lewat tombol Jalur.`), 900);
}
function gelarSaya() { if (S.gelar && S.mp && S.gelar.id === S.mp.id) return S.gelar.t; return (S.koleksi || []).includes('subuh') ? 'Penjaga Subuh' : '' }
function hudJalur() {
  const res = document.querySelector('#hub .res'); if (!res || typeof S === 'undefined') return; let b = $('jalurP');
  if (!b) { b = document.createElement('button'); b.className = 'pill jalurp'; b.id = 'jalurP'; b.setAttribute('aria-label', 'Jalur Hafizh, musim harian'); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg><span><span id="jalurT">0/10</span><small>Jalur</small></span><i class="dot" hidden></i>'; b.onclick = bukaJalur; res.appendChild(b) }
  const t = tingkatJalur(), belum = HADIAH_M.some((_, i) => i < t && !(S.mp && S.mp.k || []).includes(i)); $('jalurT').textContent = `${t}/10`; b.querySelector('.dot').hidden = !belum;
}
function fmtSisaM(ms) { const m = Math.max(0, Math.round(ms / 60e3)), j = Math.floor(m / 60); return j ? `${j} jam ${m % 60} menit` : `${m} menit` }
function klaimJalur(i) {
  if (!S.mp || tingkatJalur() <= i || (S.mp.k || []).includes(i)) return; const [n, jenis, v] = HADIAH_M[i]; S.mp.k = (S.mp.k || []).concat(i);
  if (jenis === 'emas') S.gold += v; else if (jenis === 'pasukan') S.pas = (S.pas || 0) + v; else S.keping = (S.keping || 0) + v;
  if (jenis === 'gelar') S.gelar = { t: 'Hafizh Hari Ini', id: S.mp.id };
  save(); hud(); hudJalur(); if (window.sfx) sfx('koin'); toast(`Hadiah diambil: ${n}.`); bukaJalur();
}
async function bukaJalur() {
  const i = MUSIM.info || await muatMusim(); cekMusim(); const t = tingkatJalur(), p = S.mp ? S.mp.p : 0, pt = perT(), sisa = Date.parse(i.akhir) - Date.now(), k = S.mp ? S.mp.k || [] : [];
  const nmL = { 1: 'harian', 7: 'pekanan', 30: 'bulanan' }[i.lama] || 'harian', maju = t >= 10 ? 1 : (p % pt) / pt;
  const baris = HADIAH_M.map(([n], x) => { const buka = t > x, ambil = k.includes(x); return `<div class="li jl${buka ? ' buka' : ''}"><b class="jn">${x + 1}</b><div><b>${esc(n)}</b><small>${(x + 1) * pt} poin</small></div>${ambil ? '<span class="tag ok">Diambil</span>' : buka ? `<button class="btn b-gold" data-kl="${x}">Ambil</button>` : '<span class="tag">Terkunci</span>'}</div>` }).join('');
  const kol = KOLEKSI_M.map(([kk, n, c, ket]) => { const ada = (S.koleksi || []).includes(kk); return `<div class="li"><div><b>${esc(n)}</b><small>${esc(ket)}</small></div>${ada ? '<span class="tag ok">Dimiliki</span>' : `<button class="btn b-soft" data-kol="${kk}"${(S.keping || 0) >= c ? '' : ' disabled'}>${c} keping</button>`}</div>` }).join('');
  sheet(head('Jalur Hafizh', `Musim ${nmL} · gratis untuk semua`) + `<div class="sb">
    <div class="jlAtas"><div><b>Tingkat ${t}/10</b><small>${p} poin · ${t >= 10 ? 'semua tingkat terbuka' : `${pt - p % pt} poin lagi ke tingkat ${t + 1}`}</small></div><div class="jlBar"><i style="width:${Math.round(maju * 100)}%"></i></div>
    <small class="jlSisa">Musim berganti dalam ${fmtSisaM(sisa)} (pukul ${i.jam.replace(':', '.')}). Peringkat dimulai ulang, jadi semua punya peluang menang.</small></div>
    <div class="row" style="margin:10px 0"><button class="btn b-maroon" id="jlRank">Peringkat musim</button><button class="btn b-soft" id="jlKartu">Kartu hasil</button></div>
    <div class="list">${baris}</div>
    <h4 class="jlH">Koleksi Keping Bintang <span>${S.keping || 0} keping</span></h4><div class="list">${kol}</div>
    <h4 class="jlH">Cara dapat poin</h4><div class="list">${CARA_POIN.map(([a, b]) => `<div class="li"><div><b>${a}</b><small>${b}</small></div></div>`).join('')}</div>
    ${i.super ? `<h4 class="jlH">Pengaturan musim (super admin)</h4><div class="jlSup"><label>Jam ganti musim<input type="time" id="jlJam" value="${i.jam}"></label><label>Panjang musim<select id="jlLama">${[[1, 'Harian'], [7, 'Pekanan'], [30, 'Bulanan']].map(([v, n]) => `<option value="${v}"${i.lama === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      ${i.admin && i.asatidz && i.asatidz.length ? `<div class="jlUst"><b>Ustadz/ustadzah super admin</b>${i.asatidz.map(u => `<label><input type="checkbox" data-su="${esc(u.id)}"${(i.superAdmin || '').split(',').includes(u.id) ? ' checked' : ''}> ${esc(u.nama)}</label>`).join('')}</div>` : ''}
      <button class="btn b-maroon" id="jlSimpan" style="width:100%">Simpan pengaturan</button><p class="note">Perubahan berlaku untuk semua pemain mulai musim berikutnya. Saran: selepas Subuh, misalnya 04.30.</p></div>` : ''}</div>`);
  const sh = $('sheet');
  sh.querySelectorAll('[data-kl]').forEach(b => b.onclick = () => klaimJalur(+b.dataset.kl));
  sh.querySelectorAll('[data-kol]').forEach(b => b.onclick = () => { const it = KOLEKSI_M.find(x => x[0] === b.dataset.kol); if (!it || (S.keping || 0) < it[2]) return; S.keping -= it[2]; S.koleksi = (S.koleksi || []).concat(it[0]); save(); toast(`${it[1]} sudah jadi milikmu.`); if (window.sfx) sfx('naik'); bukaJalur() });
  $('jlRank').onclick = bukaPeringkatMusim; $('jlKartu').onclick = () => bukaKartu();
  if ($('jlSimpan')) $('jlSimpan').onclick = async () => {
    const jam = $('jlJam').value, lama = +$('jlLama').value, su = i.admin ? [...sh.querySelectorAll('[data-su]')].filter(x => x.checked).map(x => x.dataset.su).join(',') : null;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(jam)) return toast('Jam belum benar, contoh 04:30.');
    try { if (NET.demo || !NET.P) { Object.assign(MUSIM.info, { jam, lama }) } else { await netRpc('game_musim_atur', { p_jam: jam, p_lama: lama, p_super: su }); await muatMusim(true) } toast('Pengaturan musim disimpan.'); bukaJalur() } catch (e) { toast(window.netErr ? netErr(e) : 'Gagal menyimpan.') }
  };
}
async function bukaPeringkatMusim() {
  sheet(head('Peringkat musim', 'Dimulai ulang tiap musim') + `<div class="sb"><div class="list" id="pmList"><p class="note">Memuat…</p></div><button class="btn b-soft" id="pmBalik" style="width:100%;margin-top:10px">Kembali ke Jalur Hafizh</button></div>`);
  $('pmBalik').onclick = bukaJalur;
  let d; try { d = (NET.demo || !NET.P) ? { atas: [{ no: 1, nama: 'Umar F.', desa: 'Al-Falah', poin: 180 }, { no: 2, nama: 'Bilal H.', desa: 'Nurul Huda', poin: 140 }, { no: 3, nama: 'Kamu', desa: S.namaDesa || 'Desaku', poin: S.mp ? S.mp.p : 0, saya: true }], saya: { no: 3, poin: S.mp ? S.mp.p : 0 } } : await netRpc('game_musim_peringkat', { p_tipe: NET.P.tipe, p_id: NET.P.id }) } catch (e) { $('pmList').innerHTML = `<p class="note">${esc(window.netErr ? netErr(e) : 'Belum bisa memuat.')}</p>`; return }
  const L = d.atas || []; $('pmList').innerHTML = (L.length ? L.map(r => `<div class="li${r.saya ? ' saya' : ''}"><b style="width:26px">${r.no}</b><div><b>${esc(r.nama)}</b><small>${esc(r.desa ? 'Desa ' + r.desa : '')}</small></div><span class="tag ok">${r.poin}</span></div>`).join('') : '<p class="note">Belum ada yang mengumpulkan poin musim ini. Jadilah yang pertama!</p>') + (d.saya && !L.some(r => r.saya) ? `<div class="li saya"><b style="width:26px">${d.saya.no}</b><div><b>Kamu</b></div><span class="tag ok">${d.saya.poin}</span></div>` : '');
}
(() => {
  const st = document.createElement('style');
  st.textContent = `.jalurp{position:relative}.jalurp svg{color:#a03c4c}.jalurp .dot{position:absolute;top:-2px;right:-2px;width:11px;height:11px;border-radius:50%;background:#e2483c;border:2px solid #fff}
  .jlAtas{background:linear-gradient(135deg,#74283a,#a03c4c);color:#fff;border-radius:18px;padding:12px 14px}.jlAtas b{font:800 20px 'Baloo 2',sans-serif;display:block}.jlAtas small{display:block;font:700 12.5px Nunito,sans-serif;opacity:.92}
  .jlBar{height:10px;background:rgba(255,255,255,.25);border-radius:6px;margin:8px 0}.jlBar i{display:block;height:100%;background:#f6d06a;border-radius:6px}.jlSisa{margin-top:2px}
  .jl .jn{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#efe3cb;color:#8a6f66;font:800 14px 'Baloo 2',sans-serif;flex:none}.jl.buka .jn{background:#e2a93a;color:#fff}
  .jlH{display:flex;justify-content:space-between;align-items:center;margin:16px 2px 6px;font:800 16px 'Baloo 2',sans-serif;color:#74283a}.jlH span{font:800 13px 'Baloo 2',sans-serif;background:#fff1c4;color:#8a5a10;border-radius:999px;padding:3px 10px}
  .jlSup{background:#fffaf2;border:1.5px solid #eadfcd;border-radius:16px;padding:12px}.jlSup label{display:block;font:800 13px 'Baloo 2',sans-serif;margin-bottom:8px}.jlSup input[type=time],.jlSup select{display:block;width:100%;margin-top:4px;font:16px Nunito,sans-serif;border:1.5px solid #eadfcd;border-radius:12px;padding:8px 10px;min-height:44px;background:#fff}
  .jlUst{margin:4px 0 10px}.jlUst b{display:block;font:800 13px 'Baloo 2',sans-serif;margin-bottom:4px}.jlUst label{display:flex;align-items:center;gap:8px;font:700 14px Nunito,sans-serif;margin:4px 0}.jlUst input{width:20px;height:20px}
  .li.saya{background:#fff1c4}`;
  document.head.appendChild(st);
  setInterval(() => { if ((NET.P || NET.demo) && typeof S !== 'undefined' && (!MUSIM.info || Date.now() >= Date.parse(MUSIM.info.akhir))) muatMusim(true); else hudJalur() }, 60e3);
  setTimeout(() => { if (NET.P || NET.demo) muatMusim() }, 2500);
})();
