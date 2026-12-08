/* ===== perang.js — perang halaqah pekanan: halaqah lawan halaqah di dunia yang sama.
   Tiap santri 2 serangan; bintang terbaik per desa lawan dijumlahkan. Tidak memakai jatah harian,
   tidak mengurangi pasukan, tanpa rampasan. Hadiah diambil setelah Ahad pukul 20.00 WIB (SQL 12). ===== */
const PR = { data: null, demo: null };
function perangDemo() {
  if (!PR.demo) {
    const L = ((window.TET && TET.list) || []).slice(0, 5);
    PR.demo = { ada: true, id: 'demo', akhir: 'Ahad 20.00', selesai: false, sisa: 2, boleh: true, klaim: false,
      kami: { nama: (window.HQ && HQ.data && HQ.data.nama) || 'Al-Fatih', bintang: 4, persen: 130 }, lawan: { nama: 'Al-Furqan', bintang: 3, persen: 150 },
      target: L.map((n, i) => ({ gid: n.gid || 'demo' + i, nama: n.nama, desa: n.desa, tier: n.tingkat | 0, bintang: i === 0 ? 2 : 0, persen: i === 0 ? 65 : 0, n })),
      anggota: [{ nama: (NET.P && NET.P.nama) || 'Kamu', saya: true, serang: 0, bintang: 0 }, { nama: 'Umar F.', serang: 2, bintang: 4 }, { nama: 'Bilal H.', serang: 0, bintang: 0 }] };
  }
  return PR.demo;
}
function perangDemoPakai() { const d = perangDemo(); d.sisa = Math.max(0, d.sisa - 1); const me = d.anggota.find(a => a.saya); if (me) me.serang++ }
const bintangTeks = n => '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n));
async function bukaPerang() {
  sheet(head('Perang halaqah', 'Memuat…') + '<div class="sb"><p class="note">Sebentar…</p></div>');
  let d;
  try { d = sgOnline() ? await netRpc('game_perang_info', { p_tipe: NET.P.tipe, p_id: NET.P.id }) : perangDemo() }
  catch (e) { sheet(head('Perang halaqah', 'Belum tersedia') + `<div class="sb"><p class="note">${esc(netErr(e))}</p></div>`); return }
  PR.data = d;
  const aturan = '<p class="note">Perang berlangsung Senin sampai Ahad pukul 20.00 WIB. Tiap santri punya 2 serangan perang. Bintang terbaik untuk tiap desa lawan dijumlahkan; kalau seri, persen kehancuran yang menentukan. Serangan perang tidak memakai jatah harian, tidak mengurangi pasukan, dan tanpa rampasan. Hadiah untuk yang ikut menyerang: menang 150 emas + 3 Keping Bintang, seri 80 emas + 1 Keping, kalah 40 emas.</p>';
  if (!d.ada) { sheet(head('Perang halaqah', 'Pekan ini') + `<div class="sb"><p class="p">${esc(d.alasan || 'Belum ada perang.')}</p>${aturan}</div>`); return }
  const k = d.kami, l = d.lawan, unggul = k.bintang > l.bintang || (k.bintang === l.bintang && k.persen > l.persen), seri = k.bintang === l.bintang && k.persen === l.persen;
  const skor = `<div class="prSkor"><div><b>${esc(k.nama)}</b><span>★ ${k.bintang}</span><small>${k.persen}%</small></div><i>lawan</i><div><b>${esc(l.nama)}</b><span>★ ${l.bintang}</span><small>${l.persen}%</small></div></div>`;
  const target = d.target.map((t, i) => `<div class="li"><div><b>${i + 1}. ${esc(t.nama)}</b><small>${esc(TIERS[Math.min(5, t.tier | 0)].nm + ' ' + (t.desa || ''))} · terbaik ${bintangTeks(t.bintang)} ${t.persen}%</small></div>${d.boleh && d.sisa > 0 && !d.selesai ? `<button class="btn b-maroon" data-pt="${i}">Serang</button>` : ''}</div>`).join('') || '<p class="note">Halaqah lawan belum punya desa.</p>';
  const anggota = d.anggota.map(a => `<div class="li"><div><b>${esc(a.nama)}${a.saya ? ' (kamu)' : ''}</b><small>${a.serang}/2 serangan · ${a.bintang} bintang</small></div></div>`).join('');
  const hadiah = d.selesai ? (d.klaim ? '<p class="note">Hadiah perang pekan ini sudah kamu ambil.</p>' : d.boleh ? '<button class="btn b-gold" id="prHadiah" style="width:100%">Ambil hadiah perang</button>' : '') : '';
  sheet(head('Perang halaqah', d.selesai ? `Selesai · ${seri ? 'seri' : unggul ? 'halaqahmu menang' : 'halaqahmu kalah'}` : `Berakhir ${d.akhir} WIB · sisa seranganmu ${d.sisa}/2`) + `<div class="sb">${skor}${hadiah}
    <h4 class="jlH">Desa halaqah lawan</h4><div class="list">${target}</div>
    <h4 class="jlH">Anggota halaqahmu</h4><div class="list">${anggota}</div>${!d.boleh ? '<p class="note">Ustadz dan ustadzah bisa memantau perang. Yang menyerang adalah santri.</p>' : ''}${aturan}</div>`);
  $('sheet').querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { const t = d.target[+b.dataset.pt]; mulaiIntai(t.n || { gid: t.gid, nama: t.nama, desa: t.desa, k: +b.dataset.pt, tingkat: t.tier | 0, lv: 1, skor: 0 }, { mode: 'perang' }) });
  if ($('prHadiah')) $('prHadiah').onclick = async () => {
    try {
      const h = sgOnline() ? await netRpc('game_perang_hadiah', { p_tipe: NET.P.tipe, p_id: NET.P.id }) : (d.klaim = true, { hasil: 'menang', emas: 150, keping: 3 });
      S.gold += h.emas | 0; S.keping = (S.keping || 0) + (h.keping | 0); save(); hud(); if (window.sfx) sfx('koin');
      toast(`Perang ${h.hasil === 'menang' ? 'dimenangkan' : h.hasil === 'seri' ? 'berakhir seri' : 'selesai'}: +${h.emas} emas${h.keping ? `, +${h.keping} Keping Bintang` : ''}.`); bukaPerang();
    } catch (e) { toast(netErr(e)) }
  };
}
