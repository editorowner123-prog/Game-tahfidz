/* ===== halaqah.js — Halaqah klan: Menara Halaqah, anggota, Serbu Bersama (dengan teman bayangan), bala bantuan =====
   Data dari server (game_halaqah); mode coba memakai halaqah contoh. Laga model ML/Futsal belum dipasang. */
const HQ = { data: null, t: 0, raid: null };
const hqOnline = () => typeof NET !== 'undefined' && !NET.demo && NET.P && NET.sb;
function ghaflahSVG(t) {
  // Ghaflah Raksasa: makhluk berjubah bertopi tidur, berjalan sambil tidur (lambang lalai), bermahkota senja
  return `<svg viewBox="0 0 200 170" height="${t}" aria-hidden="true"><defs><radialGradient id="ghq2" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#8a76c4"/><stop offset="1" stop-color="#3e3062"/></radialGradient></defs><ellipse cx="104" cy="160" rx="60" ry="7" fill="rgba(30,20,40,.22)"/><ellipse cx="86" cy="154" rx="13" ry="7" fill="#251c3a"/><ellipse cx="118" cy="155" rx="13" ry="7" fill="#251c3a"/><path d="M100 84L152 95L150 106L100 99Z" fill="#4a3a72"/><circle cx="155" cy="101" r="7" fill="#b8aadc"/><path d="M76 66Q64 104 48 150L58 142L68 152L80 142L92 153L104 142L116 153L128 142L140 152L150 142L160 150Q146 104 134 66Z" fill="url(#ghq2)"/><path d="M78 64Q100 56 132 64" stroke="#3b2f5c" stroke-width="3" fill="none" opacity=".5"/><path d="M86 40Q60 12 30 44Q58 32 94 52Z" fill="#5c4a8e"/><circle cx="31" cy="48" r="9" fill="#ece4ff"/><circle cx="105" cy="58" r="31" fill="url(#ghq2)"/><ellipse cx="113" cy="63" rx="21" ry="19" fill="#1e1636"/><path d="M97 60Q104 67 111 60Z" fill="#ffe27a"/><path d="M116 60Q123 67 130 60Z" fill="#ffe27a"/><path d="M96 59Q104 55 112 59M115 59Q123 55 131 59" stroke="#8a78c0" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="114" cy="73" rx="4.5" ry="5.5" fill="#7a2448"/><path d="M108 80L163 86L162 98L106 95Z" fill="#7462b0"/><circle cx="168" cy="92" r="8" fill="#dcd2f4"/><text x="148" y="40" font-family="Baloo 2,sans-serif" font-weight="800" font-size="17" fill="#efe6ff" stroke="#5a4a8a" stroke-width="1.2">z</text><text x="160" y="24" font-family="Baloo 2,sans-serif" font-weight="800" font-size="24" fill="#efe6ff" stroke="#5a4a8a" stroke-width="1.4">Z</text><path d="M76 42Q104 30 134 42" stroke="#f0c040" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="105" cy="35" r="4" fill="#ffe27a"/></svg>`;
}
function halaqahDemo() {
  const pk = window.pekanIni ? pekanIni() : { j: [] }, akr = S.akr && S.akr.t ? Math.round(S.akr.b / S.akr.t * 100) / 100 : .8, r = HQ.raidDemo || (HQ.raidDemo = { hp_maks: 3600, hp: 2650, saya: 0, selesai: false, klaim: false, main: 0, batas: 3 });
  return { ada: true, id: 'h1', nama: 'Al-Fatih', jk: 'L', ustadz: 'Ust. Ahmad Zaki', pekan: '', jumlah: 5, peringkat: 3, dari: 12, raid: r,
    anggota: [{ gid: 'saya', saya: true, nama: (NET.P && NET.P.nama) || 'Kamu', desa: S.namaDesa || 'Desaku', gaya: gayaSaya(), juz: pk.j.length, akr, aktif: true },
      { gid: 'demo0', nama: 'Umar F.', desa: 'Al-Falah', gaya: 'utsmani', juz: 4, akr: .86, aktif: true }, { gid: 'demo1', nama: 'Bilal H.', desa: 'Nurul Huda', gaya: 'minang', juz: 2, akr: .74, aktif: false },
      { gid: 'demo2', nama: 'Hamzah A.', desa: 'Ar-Rahmah', gaya: 'andalusia', juz: 3, akr: .8, aktif: true }, { gid: 'demo3', nama: 'Yusuf M.', desa: 'Baitul Hikmah', gaya: 'jawa', juz: 1, akr: .66, aktif: false }] };
}
async function muatHalaqah(paksa) {
  if (HQ.data && !paksa && Date.now() - HQ.t < 60e3) return HQ.data;
  HQ.data = hqOnline() ? await netRpc('game_halaqah', { p_tipe: NET.P.tipe, p_id: NET.P.id }) : halaqahDemo(); HQ.t = Date.now();
  if (HQ.data && HQ.data.nama) S.halaqahNama = HQ.data.nama; return HQ.data;
}
function menaraSVG(juz, target) {
  const lantai = 5, isi = Math.min(lantai, Math.floor(juz / Math.max(1, target) * lantai + .0001)), lengkap = juz >= target;
  let s = `<svg viewBox="0 0 90 150" width="78" height="130" aria-hidden="true"><ellipse cx="45" cy="144" rx="38" ry="5" fill="rgba(0,0,0,.15)"/>`;
  for (let k = 0; k < lantai; k++) { const y = 132 - k * 22, w = 56 - k * 6, on = k < isi; s += `<rect x="${45 - w / 2}" y="${y - 20}" width="${w}" height="20" rx="3" fill="${on ? '#f2e3c6' : '#e6dccb'}" stroke="${on ? '#c9a35a' : '#cfc4b0'}"/><rect x="${45 - 5}" y="${y - 15}" width="10" height="12" rx="5" fill="${on ? '#a0482a' : '#cfc4b0'}"/>` }
  s += `<path d="M27 22q18-26 36 0z" fill="${lengkap ? '#e2a93a' : '#cfc4b0'}"/><rect x="44" y="0" width="2" height="10" fill="${lengkap ? '#e2a93a' : '#bdb2a0'}"/></svg>`; return s;
}
async function bukaHalaqah() {
  if (window.ATUR && ATUR.on) return;
  sheet(head('Halaqah', 'Memuat…') + '<div class="sb"><p class="note">Memuat halaqah…</p></div>');
  let d; try { d = await muatHalaqah(true) } catch (e) { sheet(head('Halaqah', 'Belum bisa dimuat') + `<div class="sb"><p class="note">${esc(window.netErr ? netErr(e) : 'Coba lagi nanti.')}</p></div>`); return }
  if (!d || !d.ada) { sheet(head('Halaqah', 'Belum tercatat') + `<div class="sb"><p class="note">Kamu belum tercatat di halaqah mana pun di Al-Hafizh. Minta ustadz atau admin memasukkanmu ke halaqah, lalu buka lagi.</p></div>`); return }
  const L = d.anggota || [], juz = L.reduce((n, a) => n + (a.juz || 0), 0), target = Math.max(5, (d.jumlah || L.length) * 3), R = d.raid, pct = R.hp_maks ? R.hp / R.hp_maks : 0, nm = d.jk === 'P' ? 'santriwati' : 'santri';
  sheet(head(`Halaqah ${d.nama}`, `${d.ustadz ? d.ustadz + ' · ' : ''}${d.jumlah || L.length} ${nm}${d.peringkat ? ` · peringkat ${d.peringkat} dari ${d.dari} pekan ini` : ''}`) + `<div class="sb">
    <div class="hqMenara">${menaraSVG(juz, target)}<div><b>${juz}<small>/${target} juz</small></b><p>Juz yang dimurajaah bersama pekan ini. Tiap lantai menyala saat halaqah menambah juz; kubah emas menyala di puncak bila target tercapai.</p></div></div>
    <div class="hqRaid"><div class="hqG">${ghaflahSVG(92)}</div><div class="sp"><b>Serbu Bersama</b><small>Ghaflah Raksasa pekan ini · nyawa ${Math.max(0, R.hp)}/${R.hp_maks}</small><div class="hqBar"><i style="width:${Math.round(pct * 100)}%"></i></div><small>Seranganmu pekan ini: ${R.saya} · main hari ini ${R.main}/${R.batas}</small></div></div>
    ${R.selesai ? (R.klaim ? '<p class="note">Ghaflah Raksasa sudah dikalahkan. Hadiah pekan ini sudah kamu ambil.</p>' : '<button class="btn b-gold" id="hqHadiah" style="width:100%">Ghaflah kalah! Ambil hadiah (+100 emas, +2 Keping)</button>') : `<button class="btn b-maroon" id="hqSerbu" style="width:100%"${R.main >= R.batas ? ' disabled' : ''}>${R.main >= R.batas ? 'Sudah 3 kali hari ini' : 'Serbu bersama (6 soal)'}</button><p class="note">Teman yang sedang tidak bermain ikut sebagai <b>bayangan</b>: mereka menyerang memakai ketepatan murajaahnya. Kalahkan bersama sebelum pekan berganti.</p>`}
    ${window.bukaPerang ? '<button class="btn b-gold" id="hqPerang" style="width:100%;margin:2px 0 6px">Perang halaqah pekan ini</button>' : ''}
    <h4 class="jlH">Anggota</h4><div class="list">${L.map(a => `<div class="li"><div><b>${esc(a.nama)}${a.saya ? ' (kamu)' : ''}</b><small>Desa ${esc(a.desa || '-')} · ${a.juz || 0} juz pekan ini · ketepatan ${Math.round((a.akr || 0) * 100)}%</small></div>${a.saya ? '<span class="tag ok">kamu</span>' : `<span class="tag${a.aktif ? ' ok' : ''}">${a.aktif ? 'aktif' : 'bayangan'}</span>${NET.P || NET.demo ? `<button class="btn b-soft hqBnt" data-bn="${esc(String(a.gid))}" aria-label="Kirim bantuan ke ${esc(a.nama)}">+10</button>` : ''}`}</div>`).join('')}</div>
    <p class="note">Tombol +10 mengirim 10 pasukan ke desa teman sehalaqah (maks. 20 per hari). Perang halaqah berlangsung tiap pekan: 2 serangan per santri melawan halaqah lain.</p></div>`);
  if ($('hqPerang')) $('hqPerang').onclick = () => bukaPerang();
  if ($('hqSerbu')) $('hqSerbu').onclick = () => mulaiSerbu(d);
  if ($('hqHadiah')) $('hqHadiah').onclick = async () => { try { const h = hqOnline() ? await netRpc('game_raid_hadiah', { p_tipe: NET.P.tipe, p_id: NET.P.id }) : (R.klaim = true, { emas: 100, keping: 2 }); S.gold += h.emas; S.keping = (S.keping || 0) + h.keping; save(); hud('goldP'); if (window.sfx) sfx('koin'); toast(`+${h.emas} emas, +${h.keping} Keping Bintang dari Serbu Bersama.`); bukaHalaqah() } catch (e) { toast(netErr(e)) } };
  $('sheet').querySelectorAll('[data-bn]').forEach(b => b.onclick = async () => {
    if ((S.pas || 0) < 10) return toast('Pasukanmu kurang dari 10.');
    try { if (hqOnline()) await netRpc('game_bantuan_kirim', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_gid: +b.dataset.bn, p_jumlah: 10 }); S.pas -= 10; if (window.capCatat) capCatat('bantu', 1); save(); hud('pasP'); b.disabled = true; b.textContent = '✓'; toast('10 pasukan berangkat sebagai bala bantuan.') } catch (e) { toast(netErr(e).replace(/^BATAS: ?/, '')) }
  });
}
async function mulaiSerbu(d) {
  const own = ORDER.filter(owned); if (!own.length) return toast('Kuasai wilayah dulu supaya ada soal untuk Serbu Bersama.');
  closeSheet(); $('loadS').textContent = 'Menyiapkan Serbu Bersama…'; $('load').hidden = false;
  try { await Promise.all(own.map(loadJuz)) } catch (e) { $('load').hidden = true; return toast('Data juz belum termuat. Coba lagi.') }
  $('load').hidden = true;
  const qs = []; for (let k = 0; k < 12 && qs.length < 6; k++) { const j = own[Math.floor(rnd0() * own.length)], q = rnd0() * 4 | 0, t = ['sambung', 'lengkapi', 'susun'][k % 3], x = ask(t, segPool(j, q), juzPool(j), j); if (x) { x.juzR = j; qs.push(x) } }
  if (!qs.length) return toast('Soal belum bisa dibuat.');
  const kawan = (d.anggota || []).filter(a => !a.saya).sort((a, b) => (b.akr || 0) - (a.akr || 0)).slice(0, 3);
  HQ.raid = { d, qs, i: 0, ok: 0, n: 0, dmg: 0, runtun: 0, kawan, log: [] };
  dock(false); tampilRaidBanner(); soalSerbu();
}
function tampilRaidBanner() {
  let b = $('raidB'); if (!b) { b = document.createElement('div'); b.id = 'raidB'; document.body.appendChild(b) }
  const R = HQ.raid, sisa = Math.max(0, R.d.raid.hp - R.dmg), pct = R.d.raid.hp_maks ? sisa / R.d.raid.hp_maks : 0;
  b.hidden = false; b.innerHTML = `<div class="rbG">${ghaflahSVG(70)}</div><div class="sp"><b>Ghaflah Raksasa</b><div class="hqBar"><i style="width:${Math.round(pct * 100)}%"></i></div><small>${sisa}/${R.d.raid.hp_maks} · seranganmu ${R.dmg}</small><div class="rbTim">${['Kamu', ...R.kawan.map(a => a.nama.split(' ')[0])].map((n, k) => `<span class="${k ? 'by' : ''}">${esc(n)}</span>`).join('')}</div></div>`;
}
function soalSerbu() {
  const R = HQ.raid, q = R.qs[R.i], last = R.i === R.qs.length - 1;
  openQ(q, { title: 'Serbu Bersama', sub: `Soal ${R.i + 1} dari ${R.qs.length} · Juz ${q.juzR}`, dots: dotsOf(R.qs, R.i), nextLabel: last ? 'Lihat hasil' : 'Lanjut',
    onClose: () => { selesaiSerbu(true) },
    onAnswer(ok) {
      S.akr = S.akr || { b: 0, t: 0 }; S.akr.t++; if (ok) S.akr.b++; R.n++;
      let dmg = 0, info = []; if (ok) { R.ok++; R.runtun++; dmg = 30 + (R.runtun >= 3 ? 10 : 0) } else R.runtun = 0;
      for (const a of R.kawan) if (rnd0() < (a.akr || .6)) { dmg += 18; info.push(a.nama.split(' ')[0]) }
      R.dmg += dmg; tampilRaidBanner(); if (window.sfx) sfx(ok ? 'benar' : 'salah'); $('qD').innerHTML = dotsOf(R.qs, R.i);
      return `−${dmg} nyawa Ghaflah${info.length ? ` · bayangan ${info.join(', ')} ikut menyerang` : ''}`;
    },
    onNext() { if (last) selesaiSerbu(false); else { R.i++; soalSerbu() } } });
}
async function selesaiSerbu(batal, diam) {
  closeQ(); const b = $('raidB'); if (b) b.hidden = true; const R = HQ.raid; HQ.raid = null; if (!R) return;
  if (!R.n) { dock(true); return }
  let hasil; try { hasil = hqOnline() ? await netRpc('game_raid_kirim', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_dmg: R.dmg, p_benar: R.ok, p_total: R.n }) : (() => { const r = HQ.raidDemo; r.hp = Math.max(0, r.hp - R.dmg); r.saya += R.dmg; r.main++; r.selesai = r.hp <= 0; return { ...r } })() } catch (e) { dock(true); toast(netErr(e).replace(/^BATAS: ?/, '')); return }
  if (window.tambahMusim) tambahMusim(R.ok * 4 + 5); if (window.capCatat) capCatat('raid', 1); save(); HQ.t = 0;
  if (diam) { dock(true); toast(`Serbu Bersama tersimpan: −${R.dmg} nyawa Ghaflah.`); return }
  modal(`<header>${hasil.selesai ? 'Ghaflah Raksasa kalah!' : 'Serangan berjamaah selesai'}</header><div class="raidHasil">${ghaflahSVG(80)}</div><div class="big">−${R.dmg}</div><p>Kamu benar ${R.ok} dari ${R.n} soal${R.n < R.qs.length ? ' (berhenti di tengah)' : ''}. Sisa nyawa Ghaflah: <b>${hasil.hp}/${hasil.hp_maks}</b>.${hasil.selesai ? ' Semua anggota halaqah bisa mengambil hadiah pekan ini.' : ''}</p>`, [{ t: 'Kembali ke halaqah', f: () => { dock(true); bukaHalaqah() } }]);
}
async function cekBantuanMasuk() {
  if (window.TAMU) return;
  if (!hqOnline() || typeof S === 'undefined' || CUR !== 'hub') return;
  try { const L = await netRpc('game_bantuan_masuk', { p_tipe: NET.P.tipe, p_id: NET.P.id }); if (!L || !L.length) return; const n = L.reduce((s, x) => s + (x.jumlah || 0), 0); S.pas = (S.pas || 0) + n; save(); hud('pasP'); toast(`Bala bantuan tiba: +${n} pasukan dari ${[...new Set(L.map(x => x.nama))].join(', ')}.`) } catch (e) { }
}
function pasangTombolKomunitas() {
  const hub = $('hub'); if (!hub || $('halaqahB')) return;
  const b1 = document.createElement('button'); b1.className = 'putar halaqahb'; b1.id = 'halaqahB'; b1.setAttribute('aria-label', 'Halaqah klan'); b1.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 4h10l-2.5 3.5L16 11H6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="17.5" cy="17" r="3" fill="currentColor"/><circle cx="11.5" cy="18.5" r="2.4" fill="currentColor"/></svg>'; b1.onclick = () => { if (window.sfx) sfx('ketuk'); bukaHalaqah() };
  hub.appendChild(b1);
}
(() => {
  const st = document.createElement('style');
  st.textContent = `.halaqahb{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 216px)}.obrolb{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 272px)}
  .hqMenara{display:flex;gap:12px;align-items:flex-end;background:#fffaf2;border:1.5px solid #eadfcd;border-radius:18px;padding:10px 12px;margin-bottom:10px}.hqMenara svg{width:78px;height:130px;flex:none}
.hqMenara b{font:800 30px/1 'Baloo 2',sans-serif;color:#74283a;display:block}.hqMenara b small{font-size:16px;color:#8a6f66}.hqMenara p{margin:4px 0 0;font:700 12.5px/1.4 Nunito,sans-serif;color:#8a6f66}
  .hqRaid{display:flex;gap:10px;align-items:center;background:linear-gradient(135deg,#2b1f4a,#4a2f6e);color:#fff;border-radius:18px;padding:10px 12px;margin-bottom:10px}.hqRaid b{font:800 17px 'Baloo 2',sans-serif;display:block}.hqRaid small{display:block;font:700 12px Nunito,sans-serif;opacity:.9}
  .hqBar{height:9px;background:rgba(255,255,255,.22);border-radius:6px;margin:6px 0}.hqBar i{display:block;height:100%;background:linear-gradient(90deg,#ff7a65,#e2483c);border-radius:6px}
  .hqBnt{min-height:34px;padding:4px 10px;margin-left:6px}
  #raidB{position:fixed;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 6px);width:min(540px,calc(100% - 20px));z-index:58;display:flex;gap:10px;align-items:center;background:linear-gradient(135deg,#2b1f4a,#4a2f6e);color:#fff;border-radius:18px;padding:8px 12px;box-shadow:0 8px 24px rgba(20,10,40,.4)}
  #raidB b{font:800 15px 'Baloo 2',sans-serif}#raidB small{display:block;font:700 11.5px Nunito,sans-serif;opacity:.9}.rbTim{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px}.rbTim span{font:800 11px 'Baloo 2',sans-serif;background:#e2a93a;color:#3a1f24;border-radius:999px;padding:1px 8px}.rbTim span.by{background:rgba(255,255,255,.25);color:#fff}
  .raidHasil{display:flex;justify-content:center;margin:4px 0}`;
  document.head.appendChild(st);
  setTimeout(pasangTombolKomunitas, 300);
  setInterval(cekBantuanMasuk, 5 * 60e3); setTimeout(cekBantuanMasuk, 8000);
})();
