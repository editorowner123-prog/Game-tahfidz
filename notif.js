/* ===== notif.js — notifikasi push saat game tertutup: diserang, panen siap, perang halaqah.
   Langganan Web Push disimpan di server (SQL 12); pengiriman lewat Edge Function bh-push. ===== */
const notifDidukung = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const notifOnline = () => typeof NET !== 'undefined' && !NET.demo && NET.P && NET.sb;
function b64uBytes(s) { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)) }
async function notifReg() { const r = await navigator.serviceWorker.getRegistration(); if (r) return r; return Promise.race([navigator.serviceWorker.ready, new Promise(res => setTimeout(() => res(null), 4000))]) }
async function notifLangganan() { if (!notifDidukung()) return null; const reg = await notifReg(); return reg ? reg.pushManager.getSubscription() : null }
async function notifAktifkan(diam) {
  if (!notifDidukung()) throw new Error('HP atau browser ini belum mendukung notifikasi. Di iPhone, pasang game ke Layar Utama dulu lalu buka dari ikonnya.');
  if (!notifOnline()) throw new Error('Masuk dengan akun dulu untuk menyalakan notifikasi.');
  const pub = await netRpc('game_push_publik', {}); if (!pub) throw new Error('Notifikasi belum disiapkan admin.');
  if (!diam) { const izin = await Notification.requestPermission(); if (izin !== 'granted') throw new Error('Izin notifikasi ditolak. Nyalakan lewat pengaturan browser.') }
  else if (Notification.permission !== 'granted') return false;
  const reg = await notifReg(); if (!reg) throw new Error('Layanan latar game belum aktif. Muat ulang game lalu coba lagi.'); let sub = await reg.pushManager.getSubscription();
  if (sub && store.get('bh-push-kunci', '') !== pub) { try { await sub.unsubscribe() } catch (e) { } sub = null }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uBytes(pub) });
  const j = sub.toJSON();
  await netRpc('game_push_daftar', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
  store.set('bh-push-kunci', pub); store.set('bh-push', 1); return true;
}
async function notifMatikan() {
  const sub = await notifLangganan();
  if (sub) { try { if (notifOnline()) await netRpc('game_push_lepas', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_endpoint: sub.endpoint }) } catch (e) { } try { await sub.unsubscribe() } catch (e) { } }
  store.set('bh-push', 0);
}
// dipanggil saat game dibuka: daftarkan ulang langganan ke pemain yang sedang main (endpoint bisa berganti)
async function notifSegarkan() { try { if (store.get('bh-push', 0) && notifOnline()) await notifAktifkan(true) } catch (e) { } }
async function bukaNotif() {
  const ada = notifDidukung(), sub = ada ? await notifLangganan().catch(() => null) : null, aktif = !!(sub && store.get('bh-push', 0));
  sheet(head('Notifikasi', aktif ? 'Menyala di HP ini' : 'Mati di HP ini') + `<div class="sb">
    <p class="p">Dapat kabar walau game sedang tertutup: desamu diserang, sawah dan kebun siap dipanen, dan perang halaqah dimulai atau selesai.</p>
    <div class="row">${aktif ? '<button class="btn b-soft" id="ntMati">Matikan notifikasi</button>' : `<button class="btn b-gold" id="ntNyala" ${ada ? '' : 'disabled'}>Nyalakan notifikasi</button>`}</div>
    <p class="note">${ada ? 'Notifikasi tidak dikirim pukul 21.00–05.00 WIB dan paling banyak 6 kali sehari.' : 'HP atau browser ini belum mendukung notifikasi. Di iPhone, pasang game ke Layar Utama dulu lalu buka dari ikonnya.'} Pengingat waktu sholat tetap muncul selama game terbuka.</p></div>`);
  if ($('ntNyala')) $('ntNyala').onclick = async () => { try { await notifAktifkan(); toast('Notifikasi menyala.'); bukaNotif() } catch (e) { toast(netErr(e)) } };
  if ($('ntMati')) $('ntMati').onclick = async () => { await notifMatikan(); toast('Notifikasi dimatikan.'); bukaNotif() };
}
