/* ===== tata.js — Desaku di peta desa: gaya bangunan, pagar & papan juz, atur tata letak, animasi tukang =====
   Butuh gaya.js (GAYA, TIPE, alatGambar, NP, ikonGaya) dan hub.js. Disimpan di progres: S.gaya, S.tata[tingkat]. */
const SPRG = new Map(), ANIM = new Map();
let PAPAN_R = [], ANIM_PIL = [];
const ATUR = { on: false, seret: null }; window.ANIM = ANIM; window.ATUR = ATUR;
function GAYA_ADA(k) { return !!GAYA[k] }
window.URUT_GAYA_G = URUT_GAYA;
const gayaSaya = () => (S.gaya && GAYA[S.gaya]) ? S.gaya : 'jawa';
const DINDING_G = { jawa: '#c99a5e', minang: '#6a3a26', utsmani: '#efe6d6', andalusia: '#f4eee2' };
const PAGAR_G = { jawa: { c: '#c9a866', t: '#8a6a3e', h: 10 }, minang: { c: '#6a3a26', t: '#3e2416', h: 10 }, utsmani: { c: '#d9d2c4', t: '#b9b0a0', h: 8 }, andalusia: { c: '#f4eee2', t: '#c0643e', h: 9 } };
const PAPAN_G = { jawa: { isi: '#5a3a26', tepi: '#c9a35a', teks: '#f6d06a', sub: '#ecd8b0', tiang: '#4a2e1e' }, minang: { isi: '#8a2a22', tepi: '#e2a93a', teks: '#fff2d0', sub: '#f6d06a', tiang: '#3a2416' }, utsmani: { isi: '#f6f2ea', tepi: '#2f7a5a', teks: '#1f5a42', sub: '#5a6a60', tiang: '#8a939e' }, andalusia: { isi: '#fbf8f0', tepi: '#2f5a9a', teks: '#2f5a9a', sub: '#7a6a50', tiang: '#c0643e' } };
const TATA_DEF = { k0: [2, 2], k1: [2, 1], k2: [2, 0], k3: [1, 0], k4: [0, 0], kolam: [0, 1], lapangan: [0, 2], kebun: [1, 2], masjid: [1, 1] };
const NAMA_BLOK = { kolam: 'Kolam', lapangan: 'Lapangan latihan', kebun: 'Kebun', masjid: 'Alun-alun masjid' };

/* ---------- tata letak per tingkat: blok (3×3) dan urutan petak di tiap wilayah ---------- */
/* format lama 3×3 (desa inti; juga dipakai medan serangan untuk tingkat mana pun) */
function tataTier3(t, src) {
  const d = ((src === undefined ? S.tata : src) || {})[t] || {};
  let b = Object.assign({}, TATA_DEF, d.b || {}); const kunci = Object.values(b).map(v => Array.isArray(v) ? v.join(',') : '');
  if (new Set(kunci).size !== 9 || kunci.some(k => !/^[0-2],[0-2]$/.test(k))) b = { ...TATA_DEF };
  return { b, lay: { m: b.masjid, d: ['kolam', 'lapangan', 'kebun'].map(k => [b[k][0], b[k][1], k]) }, urut: j => { const u = d.p && d.p[j]; return Array.isArray(u) && u.length === 4 && new Set(u).size === 4 && u.every(x => x >= 0 && x < 4) ? u.slice() : [0, 1, 2, 3] } };
}
/* tingkat 0 = desa inti 3×3 di tengah; tingkat ≥ 1 = satu lingkar di sekelilingnya (luas.js) */
function tataTier(t, src) {
  if (t > 0 && window.tataRing) return tataRing(t, src);
  const TL = tataTier3(t, src); TL.t = t;
  TL.glob = (k, c) => [c - 1 + TL.b[k][0], c - 1 + TL.b[k][1]];
  TL.lokal = (bx, by, c) => { const x = bx - c + 1, y = by - c + 1; return x >= 0 && x <= 2 && y >= 0 && y <= 2 ? [x, y] : null };
  TL.jenis = Object.fromEntries(Object.keys(TL.b).map(k => [k, /^k\d$/.test(k) ? 'juz' : k]));
  return TL;
}
function ubahTata(f, t = S.view) { S.tata = S.tata || {}; S.tata[t] = S.tata[t] || {}; f(S.tata[t], tataTier(t)); save() }

/* ---------- gambar bangunan dari gaya ---------- */
function spriteGaya(gaya, t, seed = 1) {
  const k = `${gaya}|${t}|${t === 'pohon' ? seed : 0}`; if (SPRG.has(k)) return SPRG.get(k);
  const T = TIPE[t], m = 40, ax = T.d * NT + m, ay = T.h + m, lebar = (T.w + T.d) * NT + 2 * m, tinggi = T.h + (T.w + T.d) * NT / 2 + 2 * m, s = 1.6;
  const c = document.createElement('canvas'); c.width = Math.ceil(lebar * s); c.height = Math.ceil(tinggi * s); const g = c.getContext('2d'); g.scale(s, s); g.translate(ax, ay);
  const bay = document.createElement('canvas'); bay.width = bay.height = 1;
  GAYA[gaya][t](alatGambar(g, bay.getContext('2d'), [], 'pagi', seed * 97 + 3));
  const o = { c, ax, ay, lebar, tinggi, T }; SPRG.set(k, o); return o;
}
const UKURAN_G = { rumah: .94, menara: .8, asrama: .94, benteng: .94 }, LV_G = [0, .8, .9, 1];
function gambarBangunanGaya(g, kind, lv, zb, gaya, seed) {
  const o = spriteGaya(gaya, kind, seed), T = TIPE[kind], f = Math.min(2 / T.w, 2 / T.d) * (UKURAN_G[kind] || .94) * LV_G[clamp(lv | 0, 1, 3)], oi = (2 - T.w * f) / 2, oj = (2 - T.d * f) / 2, [x, y] = P(oi, oj, zb);
  g.save(); g.translate(x, y); g.scale(.8 * f, .8 * f); g.drawImage(o.c, -o.ax, -o.ay, o.lebar, o.tinggi); g.restore();
}
function kotorGaya(g, db, seed) {
  if (!db) return; g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(100,80,60,${[0, .14, .26, .38][db]})`; g.fillRect(-90, -200, 180, 290);
  if (db >= 2) { const r = mulb(seed); g.strokeStyle = 'rgba(50,35,25,.7)'; g.lineWidth = 1.4; for (let k = 0; k < 4; k++) { let x = -36 + r() * 72, y = -90 + r() * 70; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 4; q++) { x += (r() - .5) * 12; y += 6 + r() * 6; g.lineTo(x, y) } g.stroke() } }
  g.restore();
}
function bMasjidGaya(g, lv, gaya) {
  const L4 = lv > 3, [sx, sy] = P(2.2, 2.4); shadowE(g, sx + 10, sy, 150 + (L4 ? 14 : 0), 70 + (L4 ? 6 : 0), .3);
  box(g, .06, .06, 3.88, 3.88, 0, 5, L4 ? '#f8f1e2' : lv > 2 ? '#efe3c8' : '#e2d2b0');
  if (lv > 2) line(g, [P(.06, 3.94, 5), P(3.94, 3.94, 5), P(3.94, .06, 5)], EMAS, 2);
  const o = spriteGaya(gaya, 'masjid', 1), f = .8 * [.84, .9, .95, 1][clamp(lv, 1, 4) - 1], a = (4 - 5 * f) / 2, [x, y] = P(a, a, 5);
  g.save(); g.translate(x, y); g.scale(.8 * f, .8 * f); g.drawImage(o.c, -o.ax, -o.ay, o.lebar, o.tinggi); g.restore();
  if (lv > 2) for (const [i, j] of [[.2, 3.8], [3.8, 3.8]]) { const [ux, uy] = P(i, j, 5); umbul(g, ux, uy, '#2f8a4a') }
  if (L4) { const r = mulb(44); for (let k = 0; k < 6; k++) { const [ex, ey] = P(.3 + r() * 3.4, 3.9, 5 + r() * 3); emas(g, ex, ey, 2.6) } const [lx, ly] = P(3.95, 3.95, 5); lentera(g, lx, ly) }
}

/* ---------- pagar & papan nama tiap wilayah juz ---------- */
function pagarKeDaftar(L, lihat) {
  for (const tr of terr) {
    if (tstate(tr) === 'lock' || (lihat && !lihat(tr))) continue; const i0 = tr.i0, j0 = tr.j0;
    for (let k = 0; k < 5; k++) {
      if (k === 2) continue;
      L.push([i0 + j0 + k + .5, 7, { a: [i0 + k, j0], b: [i0 + k + 1, j0] }]); L.push([i0 + j0 + k + .5, 7, { a: [i0, j0 + k], b: [i0, j0 + k + 1] }]);
      L.push([i0 + j0 + 5 + k + .5, 7, { a: [i0 + 5, j0 + k], b: [i0 + 5, j0 + k + 1] }]); L.push([i0 + j0 + 5 + k + .5, 7, { a: [i0 + k, j0 + 5], b: [i0 + k + 1, j0 + 5] }]);
    }
  }
}
/* pagar digambar sekali per gaya & arah lalu ditempel (jauh lebih ringan daripada menggambar ulang tiap bingkai) */
function gambarPagar(o) {
  const [a1, b1] = o.a, sepI = b1 === o.b[1], gy = gayaSaya(), [x, y] = P(a1, b1);
  blit(spr(`pagar|${gy}|${sepI ? 1 : 0}`, 100, 70, 50, 40, g => gambarPagarAsli(g, sepI, gy)), x, y);
}
function gambarPagarAsli(ctx, sepI, gy) {
  const a1 = 0, b1 = 0, o = { b: sepI ? [1, 0] : [0, 1] }, G = PAGAR_G[gy];
  if (gy === 'jawa' || gy === 'minang') {
    const tb = gy === 'jawa' ? 1.4 : 2.6; for (const z of gy === 'jawa' ? [3, 7.5] : [2.5, 6]) { if (sepI) box(ctx, a1, b1 - .03, 1, .06, z, tb, G.c); else box(ctx, a1 - .03, b1, .06, 1, z, tb, G.c) }
    box(ctx, a1 - .05, b1 - .05, .1, .1, 0, G.h + 3, G.t); box(ctx, (a1 + o.b[0]) / 2 - .04, (b1 + o.b[1]) / 2 - .04, .08, .08, 0, G.h, G.t);
  } else if (sepI) { box(ctx, a1, b1 - .06, 1, .12, 0, G.h, G.c); box(ctx, a1 - .02, b1 - .09, 1.04, .18, G.h, 2, G.t) }
  else { box(ctx, a1 - .06, b1, .12, 1, 0, G.h, G.c); box(ctx, a1 - .09, b1 - .02, .18, 1.04, G.h, 2, G.t) }
}
function papanJuz(tr, st, x, y) {
  if (cam.z < .42) { if (cam.z < .26 && !ATUR.on) return; const g = ctx, t = `Juz ${tr.j}`; g.font = "800 11px 'Baloo 2',sans-serif"; const w = g.measureText(t).width + 14, PG = PAPAN_G[gayaSaya()] || PAPAN_G.jawa, rv = st === 'rival';
    g.fillStyle = rv ? '#2f5a9a' : PG.isi; g.strokeStyle = rv ? '#5a8ad0' : PG.tepi; g.lineWidth = 2; g.beginPath(); g.roundRect(x - w / 2, y - 22, w, 18, 9); g.fill(); g.stroke(); g.fillStyle = rv ? '#fff' : PG.teks; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y - 12.5); PAPAN_R.push({ tr, x0: x - w / 2 - 4, y0: y - 26, x1: x + w / 2 + 4, y1: y }); return }
  const gy = gayaSaya(), rival = st === 'rival', s = clamp(cam.z * 1.3, .72, 1.12), n = tr.plots.filter(p => bget(p.j, p.q) && bget(p.j, p.q).lv).length;
  const c = rival ? { isi: '#e2eefc', tepi: '#5a8ad0', teks: '#2f5a9a', sub: '#2f5a9a', tiang: '#5a5048' } : PAPAN_G[gy], w = 96 * s, h = 42 * s, angkat = ATUR.seret && ATUR.seret.jenis === 'blok' && ATUR.seret.kunci === 'k' + tr.k && (ATUR.seret.t || 0) === (tr.t || 0), ty = y - 16 * s - h - (angkat ? 8 : 0), g = ctx;
  g.fillStyle = 'rgba(40,30,20,.25)'; g.beginPath(); g.ellipse(x, y, 34 * s, 6 * s, 0, 0, 7); g.fill();
  g.fillStyle = c.tiang; for (const dx of [-30, 30]) g.fillRect(x + dx * s - 2.5 * s, ty + h - 4 * s, 5 * s, y - ty - h + 4 * s);
  if (!rival && gy === 'minang') { g.fillStyle = c.isi; for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(x + sg * (w / 2 - 10 * s), ty + 2 * s); g.quadraticCurveTo(x + sg * (w / 2 + 2 * s), ty - 2 * s, x + sg * (w / 2 + 8 * s), ty - 12 * s); g.lineTo(x + sg * (w / 2 - 2 * s), ty + 6 * s); g.fill() } }
  if (!rival && gy === 'utsmani') { g.fillStyle = c.tepi; g.beginPath(); g.arc(x, ty + 2 * s, 12 * s, Math.PI, 0); g.fill(); g.fillStyle = '#e2a93a'; g.fillRect(x - 1 * s, ty - 16 * s, 2 * s, 8 * s) }
  if (!rival && gy === 'jawa') { g.fillStyle = c.isi; g.beginPath(); g.moveTo(x - 26 * s, ty + 2 * s); g.quadraticCurveTo(x, ty - 14 * s, x + 26 * s, ty + 2 * s); g.fill(); g.fillStyle = c.tepi; g.beginPath(); g.arc(x, ty - 5 * s, 3 * s, 0, 7); g.fill() }
  g.fillStyle = c.isi; g.strokeStyle = c.tepi; g.lineWidth = 3 * s; g.beginPath(); g.roundRect(x - w / 2, ty, w, h, 7 * s); g.fill(); g.stroke();
  if (!rival && gy === 'andalusia') { g.fillStyle = c.tepi; for (let k = 0; k < 12; k++) { g.fillRect(x - w / 2 + 5 * s + k * 7.4 * s, ty + 4 * s, 3.4 * s, 3.4 * s); g.fillRect(x - w / 2 + 5 * s + k * 7.4 * s, ty + h - 7.4 * s, 3.4 * s, 3.4 * s) } }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c.teks; g.font = `800 ${19 * s}px 'Baloo 2',sans-serif`; g.fillText(`Juz ${tr.j}`, x, ty + h * .42);
  g.fillStyle = c.sub; g.font = `800 ${10 * s}px Nunito,sans-serif`; g.fillText(rival ? (window.TAMU ? 'Belum dikuasai' : 'Rebut lewat Duel') : n < 4 ? `${n}/4 berdiri` : 'Lengkap', x, ty + h * .78);
  PAPAN_R.push({ tr, x0: x - w / 2 - 6, y0: ty - 14 * s, x1: x + w / 2 + 6, y1: y + 4 });
}
function kenaPapan(sx, sy) { for (let k = PAPAN_R.length - 1; k >= 0; k--) { const p = PAPAN_R[k]; if (sx >= p.x0 && sx <= p.x1 && sy >= p.y0 && sy <= p.y1) return p.tr } return null }

/* ---------- animasi tukang: membangun, naik level, membangun ulang ---------- */
function mulaiAnimBangun(p, jenis) { ANIM.set(p.j + '|' + p.q, { t0: performance.now(), dur: jenis === 'bangun' ? 8000 : jenis === 'naik' ? 6000 : 5000, jenis }) }
function tukangBangun(g, x, y, ph, arah, jenis, sk = 1) {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(40,30,20,.25)'; g.beginPath(); g.ellipse(0, 0, 7 * sk, 3 * sk, 0, 0, 7); g.fill(); g.scale(arah * sk, sk);
  const jl = jenis === 'pikul', s = jl ? Math.sin(ph) * 3 : 0, baju = jl ? '#3d6fb6' : '#c99a5e';
  g.strokeStyle = '#4a3e34'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-1.3, -8); g.lineTo(-1.3 - s, 0); g.moveTo(1.3, -8); g.lineTo(1.3 + s, 0); g.stroke();
  g.fillStyle = baju; g.beginPath(); g.moveTo(-4, -17); g.lineTo(4, -17); g.lineTo(5, -6); g.lineTo(-5, -6); g.closePath(); g.fill(); g.fillStyle = '#7a4e2a'; g.fillRect(-5, -9, 10, 1.6);
  g.fillStyle = '#e8b88e'; g.beginPath(); g.arc(0, -21, 4.4, 0, 7); g.fill(); g.fillStyle = '#2a2026'; g.beginPath(); g.arc(2, -21.2, .7, 0, 7); g.fill();
  g.fillStyle = '#e2c27a'; g.beginPath(); g.moveTo(-8, -23); g.lineTo(0, -29.5); g.lineTo(8, -23); g.quadraticCurveTo(0, -21.5, -8, -23); g.fill();
  if (jenis === 'palu') { const k = (Math.sin(ph) + 1) / 2, a = -.5 - k * 1.6, hx = 4, hy = -14, ex = hx + Math.cos(a) * 9, ey = hy + Math.sin(a) * 9; g.strokeStyle = baju; g.lineWidth = 2.6; g.beginPath(); g.moveTo(1.5, -15); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = '#8a6a4a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(hx, hy); g.lineTo(ex, ey); g.stroke(); g.save(); g.translate(ex, ey); g.rotate(a); g.fillStyle = '#7a8090'; g.fillRect(-1.5, -3, 3.2, 6); g.restore() }
  else { g.fillStyle = '#8a6a48'; g.fillRect(-6, -27, 12, 3); g.fillStyle = '#b5553c'; for (let k = 0; k < 3; k++) g.fillRect(-5 + k * 3.5, -31, 3, 4); g.strokeStyle = baju; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-2, -16); g.lineTo(-3, -25); g.stroke() }
  g.restore();
}
function animBangun(p, s, x, y) {
  const kunci = p.j + '|' + p.q, a = ANIM.get(kunci); if (!a) return false;
  const e = (performance.now() - a.t0) / a.dur, tz = topZ(p);
  if (e >= 1 || !bget(p.j, p.q)) { ANIM.delete(kunci); const [bx, by] = P(p.gi + 1, p.gj + 1, tz * .5); burst(bx, by, 30, ['#ffe07a', '#fff7d0', '#f6d06a'], 110, 90, 1.1, 3); burst(bx, by + tz * .4, 14, ['#efe3c8', '#d9c4a0'], 90, 30, .8, 4); p.pop = T; if (window.sfx) sfx('naik'); return false }
  const t = performance.now() / 1000, ph = t * 6 + p.q * 1.7, A = alatGambar(ctx, ctx, [], 'pagi', 5), dd = DINDING_G[gayaSaya()], bangun = a.jenis === 'bangun';
  const tD = (p.kind === 'menara' ? 110 : 46), qD = bangun ? clamp((e - .1) / .45, 0, 1) : 1, qA = bangun ? clamp((e - .55) / .25, 0, 1) : 0, qF = bangun ? clamp((e - .8) / .2, 0, 1) : 1;
  const Hs = bangun ? tD * qD + (tz / .8 - tD) * .5 * qA + 8 : tz / .8 * .85;
  if (!bangun || qF > 0) { ctx.save(); ctx.globalAlpha = bangun ? qF : 1; blit(s, x, y); ctx.restore() }
  ctx.save(); ctx.translate(x, y); ctx.scale(.8, .8);
  if (bangun) {
    A.kotak(.15, .15, 1.7, 1.7, 0, 2 + 3 * clamp(e / .1, 0, 1), '#b8a88a');
    for (const [i, j] of [[.28, .28], [1.72, .28], [.28, 1.72]]) A.tiang(i, j, 0, Hs + 12, '#b08350', .06);
    if (qF < 1) { ctx.globalAlpha = 1 - qF; if (tD * qD > 1) { A.kotak(.45, .45, 1.1, 1.1, 5, tD * qD, dd, { atas: nWarna(dd, -.42) }); for (let z = 14; z < tD * qD; z += 9) A.garis([NP(.45, 1.55, 5 + z), NP(1.55, 1.55, 5 + z), NP(1.55, .45, 5 + z)], .8, 'rgba(0,0,0,.14)') }
      if (qA > 0) { const zt = 5 + tD, rh = (tz / .8 - tD) * .55 * qA, ap = NP(1, 1, zt + rh), sd = [[.38, .38], [1.62, .38], [1.62, 1.62], [.38, 1.62]]; A.garis([...sd.map(q => NP(...q, zt)), NP(...sd[0], zt)], 2.2, '#8a6a48'); for (const q of sd) A.garis([NP(...q, zt), ap], 2, '#9a7850') }
      ctx.globalAlpha = 1 }
  }
  for (let z = 20; z < Hs + 4; z += 24) A.garis([NP(.28, 1.72, z), NP(1.72, 1.72, z), NP(1.72, .28, z)], 2.2, '#c89a62');
  A.tiang(1.72, 1.72, 0, Hs + 12, '#b08350', .06);
  for (let z = 6; z < Hs; z += 9) A.garis([NP(1.74, 1.3, z), NP(1.74, 1.5, z)], 1.1, '#8a6a48'); A.garis([NP(1.74, 1.3, 0), NP(1.74, 1.3, Hs)], 1.3, '#8a6a48'); A.garis([NP(1.74, 1.5, 0), NP(1.74, 1.5, Hs)], 1.3, '#8a6a48');
  const [mx, my] = NP(2.5, 2.3); ctx.fillStyle = '#b5553c'; for (let k = 0; k < 6; k++) ctx.fillRect(mx - 9 + (k % 3) * 6, my - 4 - Math.floor(k / 3) * 4, 5.5, 3.5); ctx.fillStyle = '#c99a5e'; ctx.fillRect(mx + 6, my - 3, 16, 3);
  const t1 = NP(2.15, 1.05), t2 = NP(.95, 2.15); tukangBangun(ctx, t1[0], t1[1], ph, -1, 'palu'); tukangBangun(ctx, t2[0], t2[1], ph + 1.7, 1, 'palu');
  if (Hs > 40) { const zp = Math.floor((Hs * .7 - 20) / 24) * 24 + 20, [x3, y3] = NP(1.72, .7, zp); tukangBangun(ctx, x3, y3, ph + .9, -1, 'palu', .9) }
  const u = (Math.sin(t * 1.2 + p.q) + 1) / 2, [cx, cy] = NP(2.5 - .6 * u, 2.3 - .5 * u); tukangBangun(ctx, cx, cy, t * 9, Math.cos(t * 1.2 + p.q) > 0 ? -1 : 1, 'pikul');
  ctx.restore();
  for (const [hx, hy, f] of [[t1[0] * .8 + x - 8, t1[1] * .8 + y - 11, ph], [t2[0] * .8 + x + 8, t2[1] * .8 + y - 11, ph + 1.7]]) if (Math.sin(f) > .97 && rnd0() < .4) burst(hx, hy, 2, ['#e8dcc4', '#d9c4a0'], 30, 20, .7, 3);
  ANIM_PIL.push([P(p.gi + 1, p.gj + 1, Math.max(40, Hs * .8) + 34), e, a.jenis === 'bangun' ? `Membangun ${KNM[p.kind].toLowerCase()}` : a.jenis === 'naik' ? `Naik ke Lv ${(bget(p.j, p.q) || {}).lv || 2}` : 'Dibangun kembali']);
  return true;
}

/* ---------- lapisan layar & dunia (dipanggil dari frameHub) ---------- */
const kotakBlok = (bx, by) => rotKotak(BB + bx * BS, BB + by * BS, 5);
const pusatBlok = () => (NB - 1) / 2;
const tierDariBlok = (bx, by) => { const c = pusatBlok(), d = Math.max(Math.abs(bx - c), Math.abs(by - c)); return d <= 1 ? 0 : d - 1 };
/* blok global (0..NB-1) di bawah titik layar, atau null bila di jalan / luar desa */
function slotDariLayar(sx, sy) {
  const [wx, wy] = s2w(sx, sy), ti = Math.floor((wx / 32 + wy / 16) / 2), tj = Math.floor((wy / 16 - wx / 32) / 2), [oi, oj] = selAsal(ti, tj), li = oi - BB, lj = oj - BB;
  if (li < 0 || lj < 0) return null; const bx = Math.floor(li / BS), by = Math.floor(lj / BS); if (bx >= NB || by >= NB || li % BS >= 5 || lj % BS >= 5) return null; return [bx, by];
}
function kunciDiSlot(TL, bx, by) { return Object.keys(TL.b).find(k => TL.b[k][0] === bx && TL.b[k][1] === by) }
function kunciDiBlok(t, g) { if (!g) return null; const TL = tataTier(t), l = TL.lokal(g[0], g[1], pusatBlok()); return l ? kunciDiSlot(TL, ...l) : null }
function namaKunci(k, t = S.view) {
  if (/^k\d$/.test(k)) return `Juz ${tierJuz(t)[+k.slice(1)]}`;
  if (NAMA_BLOK[k]) return NAMA_BLOK[k];
  const TL = tataTier(t), jn = TL.jenis && TL.jenis[k], m = typeof lmInfo === 'function' && lmInfo(jn);
  return m ? m.nm : (typeof NAMA_SCEN !== 'undefined' && NAMA_SCEN[jn]) || k;
}
function tataDunia() {
  const sr = ATUR.seret; if (!ATUR.on || !sr) return;
  const dia = (i, j, n, f, s) => { poly(ctx, [P(i, j), P(i + n, j), P(i + n, j + n), P(i, j + n)], f); ctx.strokeStyle = s; ctx.lineWidth = 3 / cam.z; ctx.stroke() };
  if (sr.jenis === 'blok') { const [ai, aj] = kotakBlok(...sr.asal); dia(ai - .2, aj - .2, 5.4, 'rgba(255,255,255,.2)', 'rgba(255,255,255,.9)'); if (sr.tuju && (sr.tuju[0] !== sr.asal[0] || sr.tuju[1] !== sr.asal[1])) { const [ti, tj] = kotakBlok(...sr.tuju), ok = tierDariBlok(...sr.tuju) === sr.t; dia(ti - .2, tj - .2, 5.4, ok ? 'rgba(90,200,90,.32)' : 'rgba(220,80,80,.3)', ok ? '#4fd06a' : '#e05a5a') } }
  else { const p = sr.p, q = sr.tujuP; if (q && q !== p) dia(q.gi - .1, q.gj - .1, 2.2, 'rgba(90,200,90,.35)', '#4fd06a'); dia(p.gi - .1, p.gj - .1, 2.2, 'rgba(255,255,255,.2)', 'rgba(255,255,255,.9)');
    const [wx, wy] = s2w(sr.x, sr.y), s = plotSprite(p, 'own'); ctx.globalAlpha = .82; blit(s, wx - sr.dx, wy - sr.dy - 8); ctx.globalAlpha = 1 }
}
function tataLayar() {
  PAPAN_R = [];
  for (const [[wx, wy], e, teks] of ANIM_PIL) { const [x, y] = w2s(wx, wy); ctx.font = "800 13px 'Baloo 2',sans-serif"; const w = Math.max(ctx.measureText(teks).width, 110) + 24, xc = clamp(x, w / 2 + 6, W - w / 2 - 6); ctx.fillStyle = 'rgba(255,250,242,.96)'; ctx.beginPath(); ctx.roundRect(xc - w / 2, y - 24, w, 40, 13); ctx.fill(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#3a1f24'; ctx.fillText(teks, xc, y - 13); ctx.fillStyle = '#efe3cb'; ctx.beginPath(); ctx.roundRect(xc - w / 2 + 12, y - 2, w - 24, 7, 3.5); ctx.fill(); ctx.fillStyle = '#e2a93a'; ctx.beginPath(); ctx.roundRect(xc - w / 2 + 12, y - 2, Math.max(7, (w - 24) * e), 7, 3.5); ctx.fill() }
  ANIM_PIL = [];
  const sr = ATUR.seret; if (!ATUR.on || !sr) return;
  let teks = null, ok = true;
  if (sr.jenis === 'blok' && sr.tuju && (sr.tuju[0] !== sr.asal[0] || sr.tuju[1] !== sr.asal[1])) { if (tierDariBlok(...sr.tuju) !== sr.t) { teks = `Hanya di lingkar ${TIERS[sr.t].nm.toLowerCase()}`; ok = false } else { const k2 = kunciDiBlok(sr.t, sr.tuju); teks = k2 ? `Tukar dengan ${namaKunci(k2, sr.t)}` : null } }
  else if (sr.jenis === 'plot' && sr.tujuP && sr.tujuP !== sr.p) teks = 'Tukar tempat bangunan';
  else if (sr.jenis === 'plot' && sr.keluar) { teks = 'Tetap di dalam komplek juz ini'; ok = false }
  if (!teks) return; ctx.font = "800 14px 'Baloo 2',sans-serif"; const w = ctx.measureText(teks).width + 28, x = clamp(sr.x, w / 2 + 6, W - w / 2 - 6), y = sr.y - 70;
  ctx.fillStyle = ok ? '#2f8f53' : '#c84a4a'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 15, w, 30, 15); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(teks, x, y + 1);
}

/* ---------- mode atur tata letak ---------- */
function aturMulai() {
  if (CUR !== 'hub' || window.TAMU) return; closeSheet(); ATUR.on = true; dock(false);
  let bar = $('aturBar'); if (!bar) { bar = document.createElement('div'); bar.id = 'aturBar'; document.body.appendChild(bar) }
  bar.innerHTML = `<p><b>Atur tata letak</b>Seret bangunan untuk bertukar tempat di dalam kompleknya. Seret papan nama juz, masjid, kolam, bangunan khas, sawah, atau kampung untuk menukar letaknya di lingkar yang sama.</p><div class="row"><button class="btn b-maroon" id="atSel">Selesai</button><button class="btn b-soft" id="atAwal">Tata letak awal</button></div>`;
  bar.hidden = false; $('atSel').onclick = aturSelesai; $('atAwal').onclick = () => { delete S.tata; save(); layoutHub(); toast('Kembali ke tata letak awal.') };
  const [cx, cy] = P(MM / 2, MM / 2, 30); camT = { x: cx, y: cy, z: clamp(Math.min(W / (MM * 64 + 160), (H - 170) / (MM * 32 + 260)), typeof ZMIN !== 'undefined' ? ZMIN : .4, .8) };
}
function aturSelesai() { ATUR.on = false; ATUR.seret = null; const bar = $('aturBar'); if (bar) bar.hidden = true; if (CUR === 'hub') { dock(true); toast('Tata letak disimpan.') } }
function aturPilih(sx, sy) {
  const tr = kenaPapan(sx, sy); if (tr) return { jenis: 'blok', t: tr.t || 0, asal: [tr.bx, tr.by], kunci: 'k' + tr.k };
  const [wx, wy] = s2w(sx, sy), cand = [];
  for (const p of plots) if (owned(p.j)) cand.push([p.gi + p.gj + 2, p, plotSprite(p, 'own'), P(p.gi, p.gj)]);
  cand.push([masjid.gi + masjid.gj + 4, 'masjid', sprMasjid(mLv()), P(masjid.gi, masjid.gj)]);
  cand.sort((a, b) => b[0] - a[0]);
  for (const [, o, s, [x, y]] of cand) if (kenaPiksel(s, x, y, wx, wy)) { if (o === 'masjid') return { jenis: 'blok', t: 0, asal: [LAY.m[0], LAY.m[1]], kunci: 'masjid' }; return { jenis: 'plot', p: o, dx: wx - x, dy: wy - y } }
  const sl = slotDariLayar(sx, sy); if (sl) { const t = tierDariBlok(...sl), k = kunciDiBlok(t, sl); if (k && !/^k\d$/.test(k)) return { jenis: 'blok', t, asal: sl, kunci: k } }
  return null;
}
function aturGerak() {
  const sr = ATUR.seret;
  if (sr.jenis === 'blok') { sr.tuju = slotDariLayar(sr.x, sr.y) || sr.tuju; return }
  const [wx, wy] = s2w(sr.x, sr.y), ti = (wx / 32 + wy / 16) / 2, tj = (wy / 16 - wx / 32) / 2, tr = terr.find(t => t.j === sr.p.j);
  sr.tujuP = tr.plots.find(q => ti >= q.gi - .3 && ti <= q.gi + 2.3 && tj >= q.gj - .3 && tj <= q.gj + 2.3) || null;
  sr.keluar = !sr.tujuP && !(ti >= tr.i0 - .5 && ti <= tr.i0 + 5.5 && tj >= tr.j0 - .5 && tj <= tr.j0 + 5.5);
}
function aturLepas() {
  const sr = ATUR.seret; ATUR.seret = null; if (!sr) return;
  if (sr.jenis === 'blok') { if (!sr.tuju || (sr.tuju[0] === sr.asal[0] && sr.tuju[1] === sr.asal[1])) return; if (tierDariBlok(...sr.tuju) !== sr.t) { toast(`Hanya bisa ditukar di lingkar ${TIERS[sr.t].nm.toLowerCase()}.`); return }
    const TL = tataTier(sr.t), k2 = kunciDiBlok(sr.t, sr.tuju); if (!k2) return;
    ubahTata(d => { const b = Object.assign({}, TL.b); [b[sr.kunci], b[k2]] = [b[k2], b[sr.kunci]]; d.b = b }, sr.t); layoutHub(); toast(`${namaKunci(sr.kunci, sr.t)} bertukar tempat dengan ${namaKunci(k2, sr.t)}.`); if (window.sfx) sfx('bangun'); return }
  const p = sr.p, q = sr.tujuP; if (!q || q === p) { if (sr.keluar) toast('Bangunan juz tetap di dalam kompleknya.'); return }
  ubahTata((d, TL) => { const u = TL.urut(p.j); [u[p.q], u[q.q]] = [u[q.q], u[p.q]]; d.p = d.p || {}; d.p[p.j] = u }, p.t || 0); layoutHub(); if (window.sfx) sfx('ketuk');
  const np = plots.find(x => x.j === p.j && x.q === p.q); if (np) { np.pop = T; const [bx, by] = P(np.gi + 1, np.gj + 2); burst(bx, by, 10, ['#e8dcc4', '#d9c4a0'], 60, 30, .8, 4) }
}
addEventListener('pointerdown', e => {
  if (!ATUR.on || CUR !== 'hub' || e.target !== cv || ATUR.seret || window.TAMU) return; const h = aturPilih(e.clientX, e.clientY); if (!h) return;
  e.stopImmediatePropagation(); try { cv.setPointerCapture(e.pointerId) } catch (er) { } ATUR.seret = { ...h, id: e.pointerId, x: e.clientX, y: e.clientY }; aturGerak();
}, true);
addEventListener('pointermove', e => { const sr = ATUR.seret; if (!sr || e.pointerId !== sr.id) return; e.stopImmediatePropagation(); sr.x = e.clientX; sr.y = e.clientY; aturGerak() }, true);
addEventListener('pointerup', e => { const sr = ATUR.seret; if (!sr || e.pointerId !== sr.id) return; e.stopImmediatePropagation(); aturLepas() }, true);
addEventListener('pointercancel', e => { const sr = ATUR.seret; if (sr && e.pointerId === sr.id) ATUR.seret = null }, true);

/* ---------- pilihan gaya di menu Peta ---------- */
function htmlGayaPeta() {
  const g = gayaSaya();
  return `<div class="gyBox"><b>Gaya desa</b><small>Berlaku di semua tingkat dan terlihat saat desamu diserang.</small><div class="gayaG">${URUT_GAYA.map(k => `<button class="gayaK${k === g ? ' on' : ''}" data-gy="${k}">${ikonGaya(k)}<b>${GAYA[k].nama}</b></button>`).join('')}</div><button class="btn b-soft" id="pAtur" style="width:100%;margin-top:8px">Atur tata letak</button></div>`;
}
function ikatGayaPeta() {
  const sh = $('sheet'); sh.querySelectorAll('[data-gy]').forEach(b => b.onclick = () => { S.gaya = b.dataset.gy; save(); SPR.clear(); if (CUR === 'hub') layoutHub(); sh.querySelectorAll('[data-gy]').forEach(x => x.classList.toggle('on', x === b)); toast(`Gaya ${GAYA[S.gaya].nama}: ${GAYA[S.gaya].sub.toLowerCase()}.`); if (window.sfx) sfx('ketuk') });
  if ($('pAtur')) $('pAtur').onclick = aturMulai;
}
(() => {
  const st = document.createElement('style');
  st.textContent = `.gyBox{background:#fffaf2;border:1.5px solid var(--line,#eadfcd);border-radius:16px;padding:10px 12px;margin-bottom:12px}.gyBox>b{font:800 15px 'Baloo 2',sans-serif;display:block}.gyBox>small{display:block;font:700 12px Nunito,sans-serif;color:#8a6f66;margin-bottom:8px}
  .gayaG{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.gayaK{border:2px solid #eadfcd;background:linear-gradient(#e8f3f6,#fffaf2 70%);border-radius:14px;padding:4px 4px 6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:0;min-width:0;font:inherit;color:#3a1f24}
  .gayaK svg{height:40px}.gayaK b{font:800 12px/1.1 'Baloo 2',sans-serif;text-align:center}.gayaK.on{border-color:#e2a93a;box-shadow:0 0 0 3px rgba(226,169,58,.25)}
  #aturBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 12px);width:min(560px,calc(100% - 24px));z-index:30;background:#fffaf2;border-radius:18px;box-shadow:0 8px 28px rgba(40,20,20,.28);padding:12px 14px}
  #aturBar p{margin:0 0 10px;font:700 13px/1.4 Nunito,sans-serif;color:#3a1f24}#aturBar p b{display:block;font:800 16px 'Baloo 2',sans-serif;color:#74283a}#aturBar .row{display:flex;gap:8px}#aturBar .btn{flex:1;min-height:44px}`;
  document.head.appendChild(st);
})();
