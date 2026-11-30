/* ===== obrolan.js — obrolan santri: ruang halaqah, umum putra / putri (terpisah), ruang asatidz; moderasi ustadz ===== */
const STIKER = {
  semangat: { t: 'Semangat!', c: '#e2604a', ikon: '<path d="M12 2l2.4 5 5.6.8-4 3.9 1 5.5L12 14.6 7 17.2l1-5.5-4-3.9 5.6-.8z" fill="#fff6c0"/>' },
  murajaah: { t: 'Ayo murajaah', c: '#2f8f83', ikon: '<path d="M4 6c3-1.6 5.4-1.6 8 0v13c-2.6-1.6-5-1.6-8 0zM20 6c-3-1.6-5.4-1.6-8 0v13c2.6-1.6 5-1.6 8 0z" fill="#fff6dc"/>' },
  hamdalah: { t: 'Alhamdulillah', c: '#a03c4c', ikon: '<path d="M12 3a6 6 0 1 0 4.2 10.3A4.6 4.6 0 1 1 12 3z" fill="#f6d06a"/><circle cx="17.5" cy="6.5" r="1.4" fill="#fff6dc"/>' },
  masjid: { t: 'Ke masjid dulu', c: '#3d6fb6', ikon: '<path d="M5 20v-7a7 7 0 0 1 14 0v7z" fill="#fff6dc"/><path d="M12 3v3" stroke="#f6d06a" stroke-width="2"/><rect x="10" y="14" width="4" height="6" rx="2" fill="#3d6fb6"/>' },
  menang: { t: 'Kita menang!', c: '#d98a3a', ikon: '<path d="M7 4h10v4a5 5 0 0 1-10 0zM10 14h4v3h3v3H7v-3h3z" fill="#fff6c0"/>' },
  doa: { t: 'Barakallah', c: '#6f8f4a', ikon: '<path d="M8 20c-2-3-3-6-1-9l2-2 1 4M16 20c2-3 3-6 1-9l-2-2-1 4" stroke="#fff6dc" stroke-width="2" fill="none" stroke-linecap="round"/>' },
};
const stiker = (k, s = 92) => { const x = STIKER[k]; return `<svg width="${s}" height="${s * .78}" viewBox="0 0 120 94" aria-label="Stiker ${x.t}"><rect x="4" y="4" width="112" height="86" rx="22" fill="${x.c}"/><rect x="4" y="4" width="112" height="86" rx="22" fill="none" stroke="#fff" stroke-width="4"/><g transform="translate(40 10) scale(1.65)">${x.ikon}</g><text x="60" y="80" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="15" fill="#fff">${x.t}</text></svg>` };
/* ---------- layar obrolan ---------- */
const OBR = { ruang: [], aktif: null, pesan: {}, akhir: {}, pin: {}, buka: true, jam: '05:00-21:00', ustadz: false, poll: null, t: 0 };
const obOnline = () => typeof NET !== 'undefined' && !NET.demo && NET.P && NET.sb;
const bacaOb = () => { try { return JSON.parse(localStorage.getItem('bh-ob-baca') || '{}') } catch (e) { return {} } };
function tandaiBaca(r, id) { const b = bacaOb(); if ((b[r] || 0) < id) { b[r] = id; try { localStorage.setItem('bh-ob-baca', JSON.stringify(b)) } catch (e) { } } }
function obDemo() { const jk = 'L'; return { ruang: [{ ruang: 'h:h1', nama: 'Halaqah Al-Fatih', terakhir: 2 }, { ruang: 'u:' + jk, nama: 'Umum putra', terakhir: 1 }], ustadz: !!(NET.P && NET.P.tipe === 'asatidz'), jam: '05:00-21:00', buka: true } }
const DEMO_PESAN = { 'h:h1': [{ id: 1, nama: 'Ust. Ahmad Z.', ustadz: true, teks: 'Target pekan ini: Juz 30 lancar semua ya. Semangat!', jam: '06.10' }, { id: 2, nama: 'Umar F.', teks: ':s:semangat:', jam: '06.12' }], 'u:L': [{ id: 1, nama: 'Bilal H.', teks: 'Siapa yang sudah sampai tingkat 5 Jalur Hafizh hari ini?', jam: '07.02' }] };
async function muatRuangOb() {
  const d = obOnline() ? await netRpc('game_obrolan_ruang', { p_tipe: NET.P.tipe, p_id: NET.P.id }) : obDemo();
  Object.assign(OBR, { ruang: d.ruang || [], ustadz: !!d.ustadz, jam: d.jam || OBR.jam, buka: d.buka !== false, t: Date.now() }); titikObrolan(); return OBR.ruang;
}
function titikObrolan() { const b = $('obrolB'); if (!b) return; const baca = bacaOb(); b.querySelector('.dot').hidden = !OBR.ruang.some(r => (r.terakhir || 0) > (baca[r.ruang] || 0)) }
async function bukaObrolan(r) {
  if (window.ATUR && ATUR.on) return; closeSheet(); if (!SCREENS.includes('obrolan')) SCREENS.push('obrolan');
  const sc = $('obrolan'); sc.innerHTML = `<div class="obBar"><button class="back" id="obX" aria-label="Kembali">←</button><div class="obT"><b>Obrolan</b><small id="obSub">Memuat…</small></div></div>
    <div class="obRuang" id="obRuang"></div><div class="obPin" id="obPin" hidden></div><div class="obList" id="obList" aria-live="polite"></div>
    <div class="obStk" id="obStk" hidden>${Object.keys(STIKER).map(k => `<button data-st="${k}" aria-label="Kirim stiker ${STIKER[k].t}">${stiker(k, 74)}</button>`).join('')}</div>
    <form class="obIn" id="obForm"><button type="button" class="obSb" id="obSb" aria-label="Stiker">☺</button><input id="obTeks" maxlength="200" autocomplete="off" placeholder="Tulis pesan yang baik…" aria-label="Tulis pesan"><button class="btn b-maroon" id="obKirim">Kirim</button></form>`;
  go('obrolan'); dock(false); $('obX').onclick = tutupObrolan;
  $('obSb').onclick = () => { $('obStk').hidden = !$('obStk').hidden };
  $('obStk').querySelectorAll('[data-st]').forEach(b => b.onclick = () => { $('obStk').hidden = true; kirimOb(`:s:${b.dataset.st}:`) });
  $('obForm').onsubmit = e => { e.preventDefault(); const t = $('obTeks').value.trim(); if (t) kirimOb(t) };
  try { await muatRuangOb() } catch (e) { $('obSub').textContent = window.netErr ? netErr(e) : 'Belum bisa dimuat'; return }
  if (!OBR.ruang.length) { $('obSub').textContent = 'Belum ada ruang obrolan untukmu'; return }
  pilihRuang(r || OBR.aktif || OBR.ruang[0].ruang);
}
function tutupObrolan() { clearInterval(OBR.poll); OBR.poll = null; hubReturn(null) }
function statusOb() { const [a, b] = OBR.jam.split('-'); $('obSub').textContent = OBR.buka ? `Buka ${a.replace(':', '.')}–${b.replace(':', '.')} · santri putra & putri terpisah` : `Tutup sekarang · buka lagi ${a.replace(':', '.')}`; const tutup = !OBR.buka && !OBR.ustadz; $('obTeks').disabled = tutup; $('obKirim').disabled = tutup; $('obSb').disabled = tutup; $('obTeks').placeholder = tutup ? 'Obrolan sedang tutup' : 'Tulis pesan yang baik…' }
function pilihRuang(r) {
  if (!OBR.ruang.some(x => x.ruang === r)) r = OBR.ruang[0].ruang; OBR.aktif = r;
  $('obRuang').innerHTML = OBR.ruang.map(x => `<button class="${x.ruang === r ? 'on' : ''}" data-r="${esc(x.ruang)}">${esc(x.nama)}</button>`).join('');
  $('obRuang').querySelectorAll('[data-r]').forEach(b => b.onclick = () => pilihRuang(b.dataset.r));
  statusOb(); gambarPesan(); ambilPesan(true); clearInterval(OBR.poll); OBR.poll = setInterval(() => { if (CUR === 'obrolan' && !document.hidden) ambilPesan() }, 6000);
}
async function ambilPesan(awal) {
  const r = OBR.aktif; if (!r) return; const sejak = awal ? 0 : (OBR.akhir[r] || 0);
  let d; try { d = obOnline() ? await netRpc('game_obrolan_ambil', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_ruang: r, p_sejak: sejak }) : { pesan: (DEMO_PESAN[r] || []).filter(m => m.id > sejak), pin: null, buka: true, jam: OBR.jam } } catch (e) { return }
  if (r !== OBR.aktif) return; OBR.buka = d.buka !== false; if (d.jam) OBR.jam = d.jam;
  const L = awal ? [] : (OBR.pesan[r] || []); for (const m of d.pesan || []) { const i = L.findIndex(x => x.id === m.id); if (i >= 0) L[i] = m; else L.push(m) }
  OBR.pesan[r] = L.slice(-120); OBR.akhir[r] = L.reduce((n, m) => Math.max(n, m.id), OBR.akhir[r] || 0); OBR.pin[r] = d.pin;
  tandaiBaca(r, OBR.akhir[r]); const x = OBR.ruang.find(q => q.ruang === r); if (x) x.terakhir = Math.max(x.terakhir || 0, OBR.akhir[r]); titikObrolan(); statusOb(); gambarPesan((d.pesan || []).length > 0);
}
function isiPesan(t) { const m = /^:s:([a-z]+):$/.exec(t); return m && STIKER[m[1]] ? `<div class="obStiker">${stiker(m[1], 96)}</div>` : `<p>${esc(t)}</p>` }
function gambarPesan(gulir) {
  const el = $('obList'); if (!el) return; const r = OBR.aktif, L = OBR.pesan[r] || [], pin = OBR.pin[r], bawah = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  $('obPin').hidden = !pin; if (pin) $('obPin').innerHTML = `<b>Disematkan · ${esc(pin.nama)}</b><span>${/^:s:/.test(pin.teks) ? 'Stiker' : esc(pin.teks)}</span>`;
  el.innerHTML = L.length ? L.map(m => m.hapus ? `<div class="obM hapus"><p>Pesan disembunyikan</p></div>` : `<div class="obM${m.saya ? ' saya' : ''}${m.ustadz ? ' ust' : ''}" data-m="${m.id}"><small>${esc(m.saya ? 'Kamu' : m.nama)}${m.ustadz ? ' · ustadz' : ''} · ${esc(m.jam || '')}</small>${isiPesan(m.teks)}</div>`).join('') : '<p class="note obKosong">Belum ada pesan. Mulai dengan salam!</p>';
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => aksiPesan(+b.dataset.m));
  if (gulir !== false || bawah) el.scrollTop = el.scrollHeight;
}
async function kirimOb(t) {
  if (!OBR.aktif) return; if (window.layarSholatAktif && layarSholatAktif()) return toast('Sedang waktu sholat. Obrolan dilanjut nanti.');
  $('obKirim').disabled = true;
  try {
    if (obOnline()) await netRpc('game_obrolan_kirim', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_ruang: OBR.aktif, p_teks: t });
    else { const L = DEMO_PESAN[OBR.aktif] = DEMO_PESAN[OBR.aktif] || []; if (/\b(goblok|bodoh|anjing|tolol|bego)\b/i.test(t)) throw new Error('Ada kata yang tidak pantas. Ganti dengan kata yang baik, ya.'); if (/https?:\/\/|www\./i.test(t)) throw new Error('Tautan tidak boleh dikirim di obrolan.'); const n = new Date(); L.push({ id: (L.length ? L[L.length - 1].id : 0) + 1, nama: 'Kamu', saya: true, teks: t, jam: `${String(n.getHours()).padStart(2, '0')}.${String(n.getMinutes()).padStart(2, '0')}` }) }
    $('obTeks').value = ''; await ambilPesan(); if (window.sfx) sfx('ketuk');
  } catch (e) { toast((window.netErr ? netErr(e) : e.message).replace(/^TUTUP: ?/, '')) }
  finally { if ($('obKirim')) $('obKirim').disabled = !OBR.buka && !OBR.ustadz }
}
function aksiPesan(id) {
  const m = (OBR.pesan[OBR.aktif] || []).find(x => x.id === id); if (!m) return; const ust = OBR.ustadz, pinId = OBR.pin[OBR.aktif] && OBR.pin[OBR.aktif].id;
  sheet(head(m.saya ? 'Pesanmu' : `Pesan dari ${m.nama}`, m.jam || '') + `<div class="sb"><div class="obM${m.saya ? ' saya' : ''}" style="margin:0 0 12px">${isiPesan(m.teks)}</div><div class="list">
    ${m.saya ? '' : '<button class="btn b-soft" data-a="lapor" style="width:100%;margin-bottom:8px">Laporkan pesan ini</button>'}
    ${ust || m.saya ? '<button class="btn b-soft" data-a="hapus" style="width:100%;margin-bottom:8px">Hapus pesan</button>' : ''}
    ${ust ? `<button class="btn b-soft" data-a="${pinId === id ? 'lepas' : 'sematkan'}" style="width:100%">${pinId === id ? 'Lepas sematan' : 'Sematkan di atas'}</button>` : ''}</div><p class="note">Laporan dibaca ustadz. Pesan yang dilaporkan 3 orang otomatis disembunyikan.</p></div>`);
  $('sheet').querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
    try { if (obOnline()) await netRpc('game_obrolan_atur', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_pesan: id, p_aksi: b.dataset.a }); else if (b.dataset.a === 'hapus') m.hapus = true; closeSheet(); dock(false); toast(b.dataset.a === 'lapor' ? 'Terima kasih, laporan dikirim ke ustadz.' : 'Selesai.'); await ambilPesan(true) } catch (e) { toast(window.netErr ? netErr(e) : e.message) }
  });
}
function pasangTombolObrolan() {
  const hub = $('hub'); if (!hub || $('obrolB')) return;
  const b = document.createElement('button'); b.className = 'putar obrolb'; b.id = 'obrolB'; b.setAttribute('aria-label', 'Obrolan'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><i class="dot" hidden></i>'; b.onclick = () => { if (window.sfx) sfx('ketuk'); bukaObrolan() };
  hub.appendChild(b);
}
(() => {
  const st = document.createElement('style');
  st.textContent = `#obrolan{background:#f6efe2;z-index:4;display:flex;flex-direction:column}#obrolan[hidden]{display:none}
  .obBar{display:flex;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) 12px 10px;background:linear-gradient(135deg,#74283a,#a03c4c);color:#fff}.obBar .back{width:42px;height:42px;border-radius:14px;border:0;background:rgba(255,250,242,.95);font:800 20px 'Baloo 2',sans-serif;color:#74283a;cursor:pointer}
  .obT{flex:1;min-width:0}.obT b{display:block;font:800 18px/1.1 'Baloo 2',sans-serif}.obT small{display:block;font:700 12px Nunito,sans-serif;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .obRuang{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;scrollbar-width:none;flex:none}.obRuang button{flex:none;border:1.5px solid #eadfcd;background:#fffaf2;border-radius:999px;padding:6px 12px;font:800 13px 'Baloo 2',sans-serif;color:#74283a;cursor:pointer}.obRuang button.on{background:#74283a;color:#fff;border-color:#74283a}
  .obPin{margin:0 12px 6px;background:#fff1c4;border-radius:12px;padding:6px 10px;font:700 13px Nunito,sans-serif;color:#5a3a10;flex:none}.obPin b{display:block;font:800 12px 'Baloo 2',sans-serif}
  .obList{flex:1;overflow-y:auto;padding:6px 12px 12px;display:flex;flex-direction:column;gap:8px;max-width:760px;width:100%;margin:0 auto}
  .obM{align-self:flex-start;max-width:82%;background:#fff;border:1px solid #eadfcd;border-radius:16px 16px 16px 4px;padding:6px 10px;cursor:pointer}.obM small{display:block;font:800 11.5px 'Baloo 2',sans-serif;color:#8a6f66}.obM p{margin:2px 0 0;font:600 15px/1.4 Nunito,sans-serif;color:#3a1f24;word-wrap:break-word;overflow-wrap:anywhere}
  .obM.saya{align-self:flex-end;background:#fbe8ec;border-color:#f2c8d0;border-radius:16px 16px 4px 16px}.obM.ust{border-color:#e2a93a;box-shadow:0 0 0 2px #fff1c4}.obM.hapus{opacity:.6;font-style:italic;cursor:default}.obStiker{margin-top:4px}
@media(min-width:800px){#obrolan .obRuang,#obrolan .obStk,#obrolan .obIn{padding-left:calc(50% - 368px);padding-right:calc(50% - 368px)}#obrolan .obPin{margin-left:calc(50% - 368px);margin-right:calc(50% - 368px)}}.obKosong{text-align:center;margin-top:30px}
  .obStk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px 12px;background:#fffaf2;border-top:1px solid #eadfcd}.obStk button{border:0;background:none;cursor:pointer;padding:0}
  .obIn{display:flex;gap:8px;padding:8px 12px max(10px,env(safe-area-inset-bottom));background:#fffaf2;border-top:1px solid #eadfcd;flex:none}.obIn input{flex:1;min-width:0;font:16px Nunito,sans-serif;border:1.5px solid #eadfcd;border-radius:14px;padding:9px 12px;min-height:46px;background:#fff}
  .obSb{width:46px;border:0;border-radius:14px;background:#efe3cb;font-size:22px;cursor:pointer}.obIn .btn{min-height:46px;padding:0 16px}
  .obrolb .dot{position:absolute;top:6px;right:6px;width:11px;height:11px;border-radius:50%;background:#e2483c;border:2px solid #fff}`;
  document.head.appendChild(st);
  setTimeout(pasangTombolObrolan, 320);
  const cek = () => { if ((obOnline() || NET.demo) && typeof S !== 'undefined' && CUR === 'hub' && !document.hidden) muatRuangOb().catch(() => { }) };
  setInterval(cek, 90e3); setTimeout(cek, 6000);
})();
