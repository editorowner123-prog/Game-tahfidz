/* ===== admin.js — Panel admin Benteng Huffazh (hanya akun berperan Admin; semua dijaga di server, SQL 11)
   Tab: Rekap aktivitas · Obrolan (moderasi) · Riwayat tindakan. Dari satu pemain: koreksi emas/keping/pasukan,
   atur ulang tanah, bisukan di obrolan, dan Kunjungi desanya. ===== */
const ADM = { tab: 'rekap', dunia: '', cari: '', ruang: '', lapor: false, rek: null };
const DUNIA_AD = { SL: 'Santri putra', SP: 'Santri putri', AL: 'Ustadz', AP: 'Ustadzah' };
const RUANG_AD = { 'u:L': 'Umum putra', 'u:P': 'Umum putri', 'a:L': 'Ustadz', 'a:P': 'Ustadzah' };
const adAgo = m => m < 2 ? 'baru saja' : m < 60 ? m + ' menit lalu' : m < 1440 ? Math.floor(m / 60) + ' jam lalu' : Math.floor(m / 1440) + ' hari lalu';
const adRpc = (fn, a) => netRpc(fn, a || {});
function adTab() { return `<div class="ndchips" style="margin-bottom:10px">${[['rekap', 'Rekap'], ['obrolan', 'Obrolan'], ['riwayat', 'Riwayat']].map(([k, n]) => `<button class="chip${ADM.tab === k ? ' on' : ''}" data-adt="${k}">${n}</button>`).join('')}</div>` }
function adIkatTab() { $('sheet').querySelectorAll('[data-adt]').forEach(b => b.onclick = () => { ADM.tab = b.dataset.adt; bukaAdmin() }) }

async function bukaAdmin() {
  if (!NET.P || NET.demo || !NET.me || NET.me.peran !== 'admin') { toast('Panel admin hanya untuk akun Admin yang sedang masuk.'); return }
  sheet(head('Panel admin', 'Memuat…') + '<div class="sb"><p class="note">Sebentar…</p></div>');
  try { if (ADM.tab === 'obrolan') await adObrolan(); else if (ADM.tab === 'riwayat') await adRiwayat(); else await adRekap() }
  catch (e) { sheet(head('Panel admin', 'Gagal') + `<div class="sb"><p class="note">${esc(netErr(e))}</p><div class="row"><button class="btn b-soft" id="adUlang">Coba lagi</button></div></div>`); $('adUlang').onclick = bukaAdmin }
}

/* ---------- rekap ---------- */
async function adRekap() {
  const r = await adRpc('game_admin_rekap', { p_dunia: ADM.dunia || null }); ADM.rek = r; const k = r.ringkas || {};
  const q = ADM.cari.trim().toLowerCase(), daftar = r.pemain.filter(p => !q || (p.nama + ' ' + p.halaqah).toLowerCase().includes(q)).slice(0, 80);
  const baris = daftar.map(p => `<div class="li" data-pm="${r.pemain.indexOf(p)}" style="cursor:pointer"><div><b>${esc(p.nama)}${p.bisu ? ' · dibisukan' : ''}</b><small>${esc(DUNIA_AD[p.dunia] || 'Tanpa dunia')}${p.halaqah ? ' · ' + esc(p.halaqah) : ''} · ${esc(TIERS[Math.min(5, p.tier)].nm)} · ${p.emas} emas · ${p.keping} keping · tanah ${p.lahan} · ${adAgo(p.menit)}</small></div><span class="tag">Atur</span></div>`).join('') || '<p class="note">Tidak ada pemain yang cocok.</p>';
  sheet(head('Panel admin', `${k.total || 0} pemain`) + `<div class="sb">${adTab()}
    <div class="list"><div class="li"><div><b>Aktif 24 jam: ${k.aktif24 || 0}</b><small>7 hari: ${k.aktif7 || 0} · lebih dari 7 hari tidak main: ${k.senyap || 0}</small></div></div></div>
    <div class="ndchips" style="margin:10px 0">${[['', 'Semua']].concat(Object.entries(DUNIA_AD)).map(([k2, n]) => `<button class="chip${ADM.dunia === k2 ? ' on' : ''}" data-add="${k2}">${n}</button>`).join('')}</div>
    <div class="sf"><input id="adCari" type="search" placeholder="Cari nama atau halaqah" value="${esc(ADM.cari)}"></div>
    <div class="list" style="margin-top:10px">${baris}</div>${r.pemain.length >= 500 ? '<p class="note">Menampilkan 500 pemain yang paling baru bermain.</p>' : ''}</div>`);
  adIkatTab(); const sh = $('sheet');
  sh.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { ADM.dunia = b.dataset.add; bukaAdmin() });
  $('adCari').oninput = e => { ADM.cari = e.target.value; clearTimeout(adRekap.h); adRekap.h = setTimeout(() => { if (ADM.tab === 'rekap') { const pos = e.target.selectionStart; bukaAdmin().then(() => { const i = $('adCari'); if (i) { i.focus(); i.setSelectionRange(pos, pos) } }) } }, 350) };
  sh.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => adPemain(r.pemain[+b.dataset.pm]));
}

/* ---------- satu pemain ---------- */
function adPemain(p) {
  sheet(head(p.nama, `${DUNIA_AD[p.dunia] || 'Tanpa dunia'}${p.halaqah ? ' · ' + p.halaqah : ''}`) + `<div class="sb">
    <div class="list"><div class="li"><div><b>${esc(TIERS[Math.min(5, p.tier)].nm)} · skor ${p.skor}</b><small>${p.emas} emas · ${p.keping} keping · tanah ${p.lahan} · main ${adAgo(p.menit)}</small></div></div></div>
    <h4 class="jlH">Koreksi progres</h4><p class="note">Isi angka positif untuk menambah, negatif untuk mengurangi. Berlaku saat pemain membuka game (paling lambat sekitar 5 menit kalau game sedang terbuka).</p>
    ${[['emas', 'Emas'], ['keping', 'Keping'], ['pasukan', 'Pasukan']].map(([k, n]) => `<div style="display:flex;gap:8px;margin-bottom:6px;align-items:center"><div class="sf" style="flex:1;min-width:0"><input type="number" inputmode="numeric" id="adK_${k}" placeholder="${n}"></div><button class="btn b-soft" style="flex:none;min-height:44px" data-adk="${k}">Terapkan</button></div>`).join('')}
    <div class="row"><button class="btn b-soft" id="adReset">Atur ulang semua tanah</button></div>
    <h4 class="jlH">Obrolan</h4>
    <div class="row">${p.bisu ? '<button class="btn b-green" id="adCabut">Cabut bisu</button>' : [1, 7, 30].map(h => `<button class="btn b-soft" data-adb="${h}">Bisukan ${h} hari</button>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn b-gold" id="adKunj">Kunjungi desanya</button><button class="btn b-soft" id="adBack">Kembali</button></div></div>`);
  const sh = $('sheet'), ok = m => { toast(m); adPemain.baru = 1 };
  sh.querySelectorAll('[data-adk]').forEach(b => b.onclick = async () => {
    const j = b.dataset.adk, v = parseInt($('adK_' + j).value, 10); if (!v) { toast('Isi angka yang bukan nol.'); return }
    if (!confirm(`${v > 0 ? 'Tambah' : 'Kurangi'} ${Math.abs(v)} ${j} untuk ${p.nama}?`)) return;
    try { await adRpc('game_admin_koreksi', { p_tipe: p.tipe, p_id: p.id, p_jenis: j, p_nilai: v, p_catatan: 'dari panel admin' }); ok('Koreksi dikirim. Berlaku saat pemain membuka game.'); $('adK_' + j).value = '' } catch (e) { toast(netErr(e)) }
  });
  $('adReset').onclick = async () => { if (!confirm(`Atur ulang semua tanah ${p.nama}? Tanah dan isi gudangnya hilang, dan tidak bisa dikembalikan.`)) return; try { await adRpc('game_admin_koreksi', { p_tipe: p.tipe, p_id: p.id, p_jenis: 'reset_lahan', p_nilai: 0, p_catatan: 'dari panel admin' }); ok('Atur ulang tanah dikirim.') } catch (e) { toast(netErr(e)) } };
  sh.querySelectorAll('[data-adb]').forEach(b => b.onclick = async () => { const h = +b.dataset.adb; if (!confirm(`Bisukan ${p.nama} di obrolan selama ${h} hari?`)) return; try { await adRpc('game_admin_bisu', { p_tipe: p.tipe, p_id: p.id, p_hari: h, p_alasan: 'dari panel admin' }); p.bisu = true; adPemain(p); toast('Pemain dibisukan.') } catch (e) { toast(netErr(e)) } });
  if ($('adCabut')) $('adCabut').onclick = async () => { try { await adRpc('game_admin_bisu', { p_tipe: p.tipe, p_id: p.id, p_hari: 0 }); p.bisu = false; adPemain(p); toast('Bisu dicabut.') } catch (e) { toast(netErr(e)) } };
  $('adKunj').onclick = async () => { try { const v = await adRpc('game_desa_lihat', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_gid: p.gid }); tamuMulai(v, 'admin') } catch (e) { toast(netErr(e)) } };
  $('adBack').onclick = () => bukaAdmin();
}

/* ---------- obrolan ---------- */
async function adObrolan() {
  const r = await adRpc('game_admin_pesan', { p_ruang: ADM.ruang || null, p_hanya_lapor: ADM.lapor });
  const baris = r.pesan.map(m => `<div class="li" style="align-items:flex-start"><div style="min-width:0"><b>${esc(m.nama)}${m.ustadz ? ' (ustadz)' : ''}${m.bisu ? ' · dibisukan' : ''}</b><small>${esc(RUANG_AD[m.ruang] || m.ruang)} · ${m.tgl} ${m.jam}${m.lapor ? ' · dilapor ' + m.lapor + '×' : ''}${m.hapus ? ' · disembunyikan' : ''}</small><p class="p" style="margin:4px 0 0;word-break:break-word${m.hapus ? ';opacity:.55;text-decoration:line-through' : ''}">${esc(m.teks)}</p></div>
      <div style="display:flex;flex-direction:column;gap:6px;flex:none">${m.hapus ? '' : `<button class="btn b-soft" data-adh="${m.id}">Hapus</button>`}${m.bisu ? '' : `<button class="btn b-soft" data-adm="${m.id}">Bisukan 1 hari</button>`}</div></div>`).join('') || '<p class="note">Tidak ada pesan.</p>';
  sheet(head('Panel admin', 'Moderasi obrolan') + `<div class="sb">${adTab()}
    <div class="ndchips" style="margin-bottom:8px">${[['', 'Semua ruang']].concat(Object.entries(RUANG_AD)).map(([k, n]) => `<button class="chip${ADM.ruang === k ? ' on' : ''}" data-adr="${k}">${n}</button>`).join('')}</div>
    <label class="note" style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><input type="checkbox" id="adLapor" ${ADM.lapor ? 'checked' : ''}> Hanya yang dilaporkan</label>
    <div class="list">${baris}</div><p class="note">Menampilkan 60 pesan terbaru. Pesan yang dilapor 3 kali otomatis disembunyikan dari pemain.</p></div>`);
  adIkatTab(); const sh = $('sheet');
  sh.querySelectorAll('[data-adr]').forEach(b => b.onclick = () => { ADM.ruang = b.dataset.adr; bukaAdmin() });
  $('adLapor').onchange = e => { ADM.lapor = e.target.checked; bukaAdmin() };
  sh.querySelectorAll('[data-adh]').forEach(b => b.onclick = async () => { try { await adRpc('game_obrolan_atur', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_pesan: +b.dataset.adh, p_aksi: 'hapus' }); bukaAdmin() } catch (e) { toast(netErr(e)) } });
  sh.querySelectorAll('[data-adm]').forEach(b => b.onclick = async () => { const m = r.pesan.find(x => x.id === +b.dataset.adm); if (!m || !confirm(`Bisukan ${m.nama} selama 1 hari?`)) return; try { await adRpc('game_admin_bisu', { p_tipe: m.tipe, p_id: m.pid, p_hari: 1, p_alasan: 'pesan #' + m.id }); toast('Pemain dibisukan 1 hari.'); bukaAdmin() } catch (e) { toast(netErr(e)) } });
}

/* ---------- riwayat ---------- */
async function adRiwayat() {
  const r = await adRpc('game_admin_riwayat'), NAMA = { koreksi_emas: 'Koreksi emas', koreksi_keping: 'Koreksi keping', koreksi_pasukan: 'Koreksi pasukan', koreksi_reset_lahan: 'Atur ulang tanah', bisu: 'Bisukan', cabut_bisu: 'Cabut bisu' };
  const baris = r.riwayat.map(x => `<div class="li"><div><b>${esc(NAMA[x.aksi] || x.aksi)} · ${esc(x.nama)}</b><small>${x.tgl}${x.detail ? ' · ' + esc(x.detail) : ''}</small></div></div>`).join('') || '<p class="note">Belum ada tindakan.</p>';
  sheet(head('Panel admin', 'Riwayat tindakan') + `<div class="sb">${adTab()}<div class="list"><div class="li"><div><b>Koreksi menunggu pemain membuka game: ${r.menunggu}</b><small>Koreksi diterapkan saat pemain membuka game.</small></div></div></div><div class="list" style="margin-top:10px">${baris}</div><p class="note">40 tindakan terakhir.</p>
    <h4 class="jlH">Notifikasi push</h4><div id="adNotif"><p class="note">Memeriksa…</p></div></div>`);
  adIkatTab(); adNotif();
}

/* ---------- notifikasi push: kunci VAPID dibuat di browser admin, disimpan di server (SQL 12) ---------- */
async function adNotif() {
  const el = $('adNotif'); if (!el) return; let c;
  try { c = await adRpc('game_push_cek') } catch (e) { el.innerHTML = `<p class="note">Belum tersedia: ${esc(netErr(e))}. Jalankan SQL 12 dulu.</p>`; return }
  const akhir = (c.terakhir || []).slice(0, 3).map(x => `${x.status || 'gagal'} ${esc(x.isi || '')}`).join(' · ');
  el.innerHTML = `<div class="list"><div class="li"><div><b>${c.kunci ? 'Kunci notifikasi siap' : 'Kunci notifikasi belum dibuat'}</b><small>${c.langganan} HP berlangganan · kunci layanan ${c.kunci_layanan ? 'tersimpan' : 'belum disimpan (lihat SQL 9)'} · pemeriksa 10 menit ${c.cron ? 'aktif' : 'belum aktif'}${akhir ? ' · respons terakhir: ' + akhir : ''}</small></div></div></div>
    <div class="row"><button class="btn ${c.kunci ? 'b-soft' : 'b-gold'}" id="adKunciNotif">${c.kunci ? 'Buat ulang kunci' : 'Buat kunci notifikasi'}</button></div>
    <p class="note">Kunci dibuat sekali. Membuat ulang membuat semua HP perlu menyalakan notifikasi lagi. Pengiriman memakai Edge Function bh-push di Supabase.</p>`;
  $('adKunciNotif').onclick = async () => {
    if (c.kunci && !confirm('Buat ulang kunci? Semua pemain perlu menyalakan notifikasi lagi.')) return;
    try {
      const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
      const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey), raw = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
      const pub = btoa(String.fromCharCode(...raw)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      await adRpc('game_push_atur_kunci', { p_publik: pub, p_privat: { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d } });
      toast('Kunci notifikasi dibuat.'); adNotif();
    } catch (e) { toast(netErr(e)) }
  };
}
