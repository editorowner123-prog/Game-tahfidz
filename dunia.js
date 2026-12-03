/* ===== dunia.js — peta dunia: pulau ilustrasi berisi desa para pemain (dilukis per petak sesuai zoom) ===== */
const DUNIA = { WW: 3600, WH: 2600 };
const WD = { laut: '#2b6b96', cincin: ['#3176a2', '#3a86b0', '#4597bc', '#55acc8', '#72c4d2'], pasir: '#efdcaa', rumput: '#94c862', jalan: '#ecd7a2', jalanT: '#c39f64', sungai: '#62b3d8' };
function jalurHalus(pts) { const p = new Path2D(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...mid(pts[n - 1], pts[0])); for (let k = 0; k < n; k++) { const a = pts[k], m = mid(a, pts[(k + 1) % n]); p.quadraticCurveTo(a[0], a[1], m[0], m[1]) } p.closePath(); return p }
function catmull(cp, per = 12) { const o = []; for (let i = 0; i < cp.length - 1; i++) { const p0 = cp[Math.max(0, i - 1)], p1 = cp[i], p2 = cp[i + 1], p3 = cp[Math.min(cp.length - 1, i + 2)]; for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t, f = q => .5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3); o.push([f(0), f(1)]) } } o.push(cp[cp.length - 1]); return o }
function bangunDuniaG(kunci, daftar) {
  const kc = kunci + '|' + daftar.map(d => d.gid).join(','); if (DUNIA[kc]) return DUNIA[kc];
  const { WW, WH } = DUNIA, r = mulb(kunci === 'P' ? 1207 : kunci === 'U' ? 733 : kunci === 'Z' ? 557 : 311), cx = WW / 2, cy = WH / 2 + 20, rx = 1430, ry = 1000;
  const fs = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28], tTeluk = r() * 6.28, tR = r() * 6.28;
  const Rf = t => { const d = Math.atan2(Math.sin(t - tTeluk), Math.cos(t - tTeluk)); return 1 + .07 * Math.sin(2 * t + fs[0]) + .055 * Math.sin(3 * t + fs[1]) + .03 * Math.sin(5 * t + fs[2]) + .014 * Math.sin(9 * t + fs[3]) - .13 * Math.exp(-((d / .2) ** 2)) };
  const polar = (x, y) => { const u = (x - cx) / rx, v = (y - cy) / ry; return [Math.atan2(v, u), Math.hypot(u, v)] };
  const titik = (t, rho) => [cx + rx * rho * Math.cos(t), cy + ry * rho * Math.sin(t)];
  const dalam = (x, y, m = 0) => { const [t, p] = polar(x, y); return p < Rf(t) * (1 - m) };
  const garisPulau = (k, n = 280) => Array.from({ length: n }, (_, q) => { const t = q / n * Math.PI * 2; return titik(t, Rf(t) * k) });
  const P = { pantai: jalurHalus(garisPulau(1)), rumput: jalurHalus(garisPulau(.972)), buih1: jalurHalus(garisPulau(1.03)), buih2: jalurHalus(garisPulau(1.065)) };
  // pulau-pulau kecil
  const pulau = []; for (let q = 0; q < 5 && pulau.length < 4; q++) for (let c = 0; c < 60; c++) { const t = r() * 6.28, rr = 55 + r() * 85, [x, y] = titik(t, Rf(t) * (1.17 + r() * .1)); if (x < 160 || y < 160 || x > WW - 160 || y > WH - 160 || pulau.some(p => Math.hypot(p.x - x, p.y - y) < p.r + rr + 220)) continue; const f = [r() * 6.28, r() * 6.28], pts = Array.from({ length: 48 }, (_, k) => { const a = k / 48 * 6.28, m = 1 + .16 * Math.sin(2 * a + f[0]) + .08 * Math.sin(3 * a + f[1]); return [x + Math.cos(a) * rr * m, y + Math.sin(a) * rr * m * .78] }); pulau.push({ x, y, r: rr, pantai: jalurHalus(pts), rumput: jalurHalus(pts.map(([a, b]) => [x + (a - x) * .8, y + (b - y) * .8])) }); break }
  // pegunungan
  const ridge = u => { const t = tR + (u - .5) * 1.45; return titik(t, (.56 + .07 * Math.sin(u * 5 + fs[1])) * Rf(t)) };
  const obj = [], gunung = [];
  for (let q = 0; q < 11; q++) { const u = q / 10, [x, y] = ridge(u), b = 1 - Math.abs(u - .5) * 1.2; gunung.push({ k: 'gunung', x: x + (r() - .5) * 70, y: y + (r() - .5) * 50, w: 200 + b * 120 + r() * 40, h: 170 + b * 170 + r() * 40, v: r() }) }
  for (let q = 0; q < 18; q++) { const [x, y] = ridge(r()); gunung.push({ k: 'gunung', x: x + (r() - .5) * 380, y: y + (r() - .2) * 250, w: 110 + r() * 80, h: 80 + r() * 80, v: r() }) }
  for (let q = 0; q < 5; q++) { const t = tR + Math.PI + (r() - .5) * .7, [x, y] = titik(t, (.5 + r() * .15) * Rf(t)); gunung.push({ k: 'gunung', x, y, w: 120 + r() * 70, h: 90 + r() * 70, v: r() }) }
  const gn = gunung.filter(G => dalam(G.x, G.y, .16)); obj.push(...gn);
  const dataran = gn.map(G => [G.x, G.y - G.h * .2, G.w * .9]);
  const dekatGunung = (x, y, m) => gn.some(G => Math.abs(x - G.x) < G.w * .55 + m && y < G.y + 30 + m && y > G.y - G.h * .55 - m);
  // danau
  const [lx, ly] = titik(tR + .25, .3 * Rf(tR + .25)), danau = { x: lx, y: ly, r: 105 }; const dp = Array.from({ length: 20 }, (_, k) => { const a = k / 20 * 6.28, m = 1 + .14 * Math.sin(2 * a + 1) + .07 * Math.sin(3 * a + 2); return [lx + Math.cos(a) * 125 * m, ly + Math.sin(a) * 78 * m] }); danau.jalur = jalurHalus(dp); danau.tepi = jalurHalus(dp.map(([a, b]) => [lx + (a - lx) * 1.16, ly + (b - ly) * 1.2]));
  // sungai
  const sungai = [];
  for (const u of [.18, .5, .84]) { const [sx, sy] = ridge(u), [t0, p0] = polar(sx, sy), cp = [[sx, sy + 20]]; for (let k = 1; k <= 6; k++) { const t = t0 + Math.sin(k * 1.4 + u * 9) * .06, ro = p0 + (Rf(t) * 1.07 - p0) * k / 6; cp.push(titik(t, ro)) } sungai.push(catmull(cp)) }
  { const cp = [[lx, ly], titik(tR + .9, .24), titik(tR + 1.5, .4), titik(tR + 1.95, .62), titik(tR + 2.1, .84)], [t] = polar(...cp[4]); cp.push(titik(tR + 2.15, Rf(t) * 1.08)); sungai.push(catmull(cp)) }
  const titikSungai = sungai.flat();
  const dekatSungai = (x, y, m) => titikSungai.some(([a, b]) => Math.abs(a - x) < m && Math.abs(b - y) < m && Math.hypot(a - x, b - y) < m);
  // desa: slot berjauhan, jumlahnya mengikuti banyak pemain
  const N = Math.max(15, daftar.length); let calon = [];
  for (const jarak of [500, 460, 420, 380, 340, 300, 270, 240, 210]) { calon = []; const rr = mulb(kunci === 'P' ? 77 : kunci === 'Z' ? 63 : 41); for (let k = 0; k < 14000 && calon.length < N; k++) { const x = rr() * WW, y = rr() * WH; if (!dalam(x, y, .12) || dekatGunung(x, y, 95) || dekatSungai(x, y, 60) || Math.hypot(x - lx, y - ly) < 240) continue; if (calon.every(p => Math.hypot(p.x - x, p.y - y) > jarak)) calon.push({ x, y }) } if (calon.length >= N) break }
  calon.forEach(p => p.a = Math.atan2((p.y - cy) / ry, (p.x - cx) / rx)); calon.sort((p, q) => p.a - q.a);
  const urutD = daftar.slice().sort((p, q) => String(p.hid || '~').localeCompare(String(q.hid || '~')) || (+p.gid || 0) - (+q.gid || 0) || String(p.gid).localeCompare(String(q.gid)));
  const langkah = calon.length / Math.max(1, urutD.length), desa = urutD.map((d, k) => ({ ...d, ...calon[Math.floor(k * langkah) % calon.length] }));
  // jalan: pohon rentang minimum + beberapa putaran
  const sisi = [], masuk = new Set(desa.length ? [0] : []);
  while (masuk.size < desa.length) { let best = null; for (const a of masuk) for (let b = 0; b < desa.length; b++) if (!masuk.has(b)) { const d = Math.hypot(desa[a].x - desa[b].x, desa[a].y - desa[b].y); if (!best || d < best[2]) best = [a, b, d] } sisi.push(best); masuk.add(best[1]) }
  const lain = []; for (let a = 0; a < desa.length; a++) for (let b = a + 1; b < desa.length; b++) if (!sisi.some(([p, q]) => (p === a && q === b) || (p === b && q === a))) lain.push([a, b, Math.hypot(desa[a].x - desa[b].x, desa[a].y - desa[b].y)]);
  lain.sort((a, b) => a[2] - b[2]); sisi.push(...lain.slice(0, 3).filter(e => e[2] < 950));
  const jalan = sisi.map(([a, b], k) => { const A = desa[a], B = desa[b], L = Math.hypot(B.x - A.x, B.y - A.y), nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, o = (k % 2 ? 1 : -1) * L * (.1 + r() * .08), c = [(A.x + B.x) / 2 + nx * o, (A.y + B.y) / 2 + ny * o], pts = []; for (let q = 0; q <= 40; q++) { const t = q / 40; pts.push([(1 - t) ** 2 * A.x + 2 * (1 - t) * t * c[0] + t * t * B.x, (1 - t) ** 2 * A.y + 2 * (1 - t) * t * c[1] + t * t * B.y]) } return { A, B, c, pts } });
  const titikJalan = jalan.flatMap(j => j.pts), dekatJalan = (x, y, m) => titikJalan.some(([a, b]) => Math.abs(a - x) < m && Math.abs(b - y) < m && Math.hypot(a - x, b - y) < m);
  const jembatan = []; for (const j of jalan) for (let q = 1; q < j.pts.length - 1; q++) { const [x, y] = j.pts[q]; if (dekatSungai(x, y, 14) && !jembatan.some(b => Math.hypot(b.x - x, b.y - y) < 80)) jembatan.push({ x, y, a: Math.atan2(j.pts[q + 1][1] - j.pts[q - 1][1], j.pts[q + 1][0] - j.pts[q - 1][0]) }) }
  // sawah dekat desa
  const sawah = []; for (const d of desa) for (let q = 0; q < 3; q++) { const a = r() * 6.28, dd = 150 + r() * 70, x = d.x + Math.cos(a) * dd, y = d.y + Math.sin(a) * dd * .75; if (!dalam(x, y, .06) || dekatJalan(x, y, 42) || dekatSungai(x, y, 40) || dekatGunung(x, y, 30)) continue; sawah.push({ x, y, a: (r() - .5) * .5, w: 70 + r() * 40, h: 46 + r() * 22 }) }
  const dekatDesa = (x, y, m) => desa.some(d => Math.hypot(d.x - x, (d.y - y) * 1.25) < m), diSawah = (x, y) => sawah.some(s => Math.hypot(s.x - x, s.y - y) < s.w * .75);
  const bolehPohon = (x, y, m = 0) => dalam(x, y, .04) && !dekatDesa(x, y, 175 + m) && !dekatJalan(x, y, 24) && !dekatSungai(x, y, 22) && Math.hypot(x - lx, (y - ly) * 1.4) > 175 && !dekatGunung(x, y, -10) && !diSawah(x, y);
  // hutan, pohon tersebar, cemara pegunungan, kelapa pantai, bukit, batu
  for (let q = 0; q < 14; q++) { let fx = 0, fy = 0, ok = false; for (let c = 0; c < 60 && !ok; c++) { fx = r() * WW; fy = r() * WH; ok = dalam(fx, fy, .14) && !dekatDesa(fx, fy, 320) } if (!ok) continue; const R = 140 + r() * 140; for (let k = 0; k < R * R / 650; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * R, x = fx + Math.cos(a) * d, y = fy + Math.sin(a) * d * .75; if (bolehPohon(x, y)) obj.push({ k: 'pohon', x, y, s: .85 + r() * .5, v: Math.floor(r() * 3) }) } }
  for (let q = 0; q < 420; q++) { const x = r() * WW, y = r() * WH; if (bolehPohon(x, y, 20)) obj.push({ k: 'pohon', x, y, s: .75 + r() * .45, v: Math.floor(r() * 3) }) }
  for (const G of gn) for (let q = 0; q < 9; q++) { const a = r() * 6.28, x = G.x + Math.cos(a) * G.w * (.5 + r() * .5), y = G.y + 10 + Math.abs(Math.sin(a)) * 50 * r(); if (bolehPohon(x, y, -60) && !gn.some(H2 => H2 !== G && Math.abs(x - H2.x) < H2.w * .45 && y < H2.y && y > H2.y - H2.h * .5)) obj.push({ k: 'cemara', x, y, s: .8 + r() * .5 }) }
  for (let q = 0; q < 200; q++) { if (r() < .42) continue; const t = q / 200 * Math.PI * 2 + r() * .01, [x, y] = titik(t, Rf(t) * (.986 - r() * .008)); if (dekatSungai(x, y, 50) || dekatDesa(x, y, 120)) continue; obj.push({ k: 'kelapa', x, y, s: .8 + r() * .35, m: r() < .5 ? 1 : -1 }) }
  for (const p of pulau) for (let q = 0; q < 3; q++) { const a = r() * 6.28; obj.push({ k: 'kelapa', x: p.x + Math.cos(a) * p.r * .45, y: p.y + Math.sin(a) * p.r * .3, s: .8 + r() * .3, m: r() < .5 ? 1 : -1 }) }
  for (let q = 0; q < 26; q++) { const x = r() * WW, y = r() * WH; if (!bolehPohon(x, y, 40) || dekatJalan(x, y, 60)) continue; obj.push({ k: 'bukit', x, y, w: 120 + r() * 90, h: 34 + r() * 30 }) }
  for (let q = 0; q < 60; q++) { const G = gn[Math.floor(r() * gn.length)], x = G.x + (r() - .5) * G.w * 1.6, y = G.y + r() * 50; if (dalam(x, y, .03) && !dekatJalan(x, y, 20) && !dekatDesa(x, y, 150)) obj.push({ k: 'batu', x, y, s: .6 + r() * .7 }) }
  for (const o of obj) { const w = o.k === 'gunung' ? o.w * .6 : o.k === 'bukit' ? o.w * .6 : 40 * (o.s || 1), h = o.k === 'gunung' ? o.h + 20 : o.k === 'bukit' ? o.h + 10 : 70 * (o.s || 1); o.bb = [o.x - w - 30, o.y - h - 10, o.x + w + 60, o.y + 30] }
  obj.sort((a, b) => a.y - b.y);
  // ombak kecil di laut
  const ombak = []; for (let q = 0; q < 380; q++) { const x = r() * WW, y = r() * WH, [t, p] = polar(x, y); if (p < Rf(t) * 1.12 || pulau.some(s => Math.hypot(s.x - x, s.y - y) < s.r + 70)) continue; ombak.push([x, y, 10 + r() * 10]) }
  const meadow = Array.from({ length: 34 }, () => { const t = r() * 6.28, [x, y] = titik(t, r() * .85 * Rf(t)); return [x, y, 160 + r() * 260, r() < .5] });
  DUNIA[kc] = { kunci, desa, jalan, jembatan, sungai, danau, sawah, obj, ombak, meadow, dataran, pulau, P, Rf, titik, cx, cy, rx, ry, petak: new Map() };
  return DUNIA[kc];
}
/* ---- pelukis dunia (dipakai untuk petak, gambaran utuh, dan peta kecil) ---- */
function lukisDunia(D, g, x0, y0, x1, y1, s) {
  const { WW, WH } = DUNIA, dalamKotak = bb => !(bb[2] < x0 || bb[0] > x1 || bb[3] < y0 || bb[1] > y1);
  g.fillStyle = WD.laut; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = 'rgba(255,255,255,.22)'; g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2.2;
  if (s > .3) for (const [x, y, w] of D.ombak) { if (x < x0 - 30 || x > x1 + 30 || y < y0 - 20 || y > y1 + 20) continue; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w / 2, y - 5, x, y); g.quadraticCurveTo(x + w / 2, y - 5, x + w, y); g.stroke() }
  const W5 = [340, 230, 150, 90, 44];
  for (const [k, w] of W5.entries()) { g.strokeStyle = WD.cincin[k]; g.lineWidth = w; g.stroke(D.P.pantai); for (const p of D.pulau) { g.lineWidth = w * .55; g.stroke(p.pantai) } }
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.setLineDash([26, 18]); g.stroke(D.P.buih1); g.globalAlpha = .55; g.setLineDash([14, 26]); g.stroke(D.P.buih2); g.globalAlpha = 1; g.setLineDash([]);
  g.fillStyle = WD.pasir; g.fill(D.P.pantai); for (const p of D.pulau) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.stroke(p.pantai); g.fill(p.pantai) }
  g.strokeStyle = 'rgba(190,160,100,.35)'; g.lineWidth = 6; g.stroke(D.P.rumput);
  const gr = g.createRadialGradient(D.cx - 200, D.cy - 160, 100, D.cx, D.cy, 1500); gr.addColorStop(0, '#a8d672'); gr.addColorStop(.7, '#93c760'); gr.addColorStop(1, '#7fb954'); g.fillStyle = gr; g.fill(D.P.rumput); for (const p of D.pulau) g.fill(p.rumput);
  g.save(); g.clip(D.P.rumput);
  for (const [x, y, rr, terang] of D.meadow) { if (x + rr < x0 || x - rr > x1 || y + rr < y0 || y - rr > y1) continue; const m = g.createRadialGradient(x, y, 0, x, y, rr); m.addColorStop(0, terang ? 'rgba(200,235,140,.32)' : 'rgba(60,110,40,.22)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.beginPath(); g.ellipse(x, y, rr, rr * .75, 0, 0, 7); g.fill() }
  for (const [x, y, rr] of D.dataran) { if (x + rr < x0 || x - rr > x1 || y + rr < y0 || y - rr > y1) continue; const m = g.createRadialGradient(x, y, 0, x, y, rr); m.addColorStop(0, 'rgba(120,130,70,.38)'); m.addColorStop(1, 'rgba(120,130,70,0)'); g.fillStyle = m; g.beginPath(); g.ellipse(x, y, rr, rr * .7, 0, 0, 7); g.fill() }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke(D.P.rumput);
  // danau
  const L = D.danau; g.fillStyle = '#d9cf9a'; g.fill(L.tepi); const lg = g.createRadialGradient(L.x - 30, L.y - 20, 10, L.x, L.y, 150); lg.addColorStop(0, '#8fd6e2'); lg.addColorStop(1, '#3f94bc'); g.fillStyle = lg; g.fill(L.jalur); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.5; g.stroke(L.jalur);
  // sungai (melebar ke laut)
  for (const pts of D.sungai) { const n = pts.length; for (const [tambah, warna] of [[9, '#7fb860'], [0, WD.sungai]]) { g.strokeStyle = warna; for (let q = 1; q < n; q++) { const [a, b] = pts[q - 1], [c, d] = pts[q]; if (Math.max(a, c) < x0 - 40 || Math.min(a, c) > x1 + 40 || Math.max(b, d) < y0 - 40 || Math.min(b, d) > y1 + 40) continue; g.lineWidth = 9 + 22 * q / n + tambah; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke() } } g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); pts.forEach(([a, b], q) => q ? g.lineTo(a - 2, b - 2) : g.moveTo(a, b)); g.stroke() }
  // sawah
  for (const f of D.sawah) { if (f.x + 90 < x0 || f.x - 90 > x1 || f.y + 70 < y0 || f.y - 70 > y1) continue; g.save(); g.translate(f.x, f.y); g.rotate(f.a); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const w = f.w / 2 - 3, h = f.h / 2 - 3, x = -f.w / 2 + a * (w + 6), y = -f.h / 2 + b * (h + 6); g.fillStyle = (a + b) % 2 ? '#c4dc6c' : '#b0d160'; g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill(); g.strokeStyle = 'rgba(90,130,40,.35)'; g.lineWidth = 1.2; for (let k = 5; k < w; k += 7) { g.beginPath(); g.moveTo(x + k, y + 3); g.lineTo(x + k, y + h - 3); g.stroke() } } g.strokeStyle = 'rgba(230,215,150,.9)'; g.lineWidth = 2; g.strokeRect(-f.w / 2 - 1, -f.h / 2 - 1, f.w + 2, f.h + 2); g.restore() }
  // jalan + jembatan
  for (const [w, c, ds] of [[19, WD.jalanT, null], [13, WD.jalan, null], [1.6, 'rgba(180,140,80,.6)', [9, 11]]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(ds || []); for (const j of D.jalan) { const bb = [Math.min(j.A.x, j.B.x, j.c[0]) - 20, Math.min(j.A.y, j.B.y, j.c[1]) - 20, Math.max(j.A.x, j.B.x, j.c[0]) + 20, Math.max(j.A.y, j.B.y, j.c[1]) + 20]; if (!dalamKotak(bb)) continue; g.beginPath(); g.moveTo(j.A.x, j.A.y); g.quadraticCurveTo(j.c[0], j.c[1], j.B.x, j.B.y); g.stroke() } } g.setLineDash([]);
  for (const b of D.jembatan) { if (b.x < x0 - 40 || b.x > x1 + 40 || b.y < y0 - 40 || b.y > y1 + 40) continue; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = 'rgba(40,40,30,.25)'; g.fillRect(-20, -8, 44, 20); g.fillStyle = '#a5784a'; g.fillRect(-22, -10, 44, 20); g.fillStyle = '#7a5532'; for (let k = -18; k < 22; k += 6) g.fillRect(k, -10, 1.5, 20); g.fillStyle = '#6a4a2c'; g.fillRect(-23, -12, 46, 3); g.fillRect(-23, 9, 46, 3); g.restore() }
  // lapangan desa
  for (const d of D.desa) { if (d.x + 160 < x0 || d.x - 160 > x1 || d.y + 110 < y0 || d.y - 110 > y1) continue; const m = g.createRadialGradient(d.x, d.y, 30, d.x, d.y, 150); m.addColorStop(0, 'rgba(230,214,160,.9)'); m.addColorStop(.6, 'rgba(220,206,150,.5)'); m.addColorStop(1, 'rgba(220,206,150,0)'); g.fillStyle = m; g.beginPath(); g.ellipse(d.x, d.y, 150, 100, 0, 0, 7); g.fill() }
  // bayangan lalu benda (urut y)
  const vis = D.obj.filter(o => dalamKotak(o.bb));
  g.fillStyle = 'rgba(30,60,30,.22)';
  for (const o of vis) { const s2 = o.s || 1; if (o.k === 'pohon') { g.beginPath(); g.ellipse(o.x + 9 * s2, o.y + 3, 17 * s2, 7 * s2, 0, 0, 7); g.fill() } else if (o.k === 'cemara') { g.beginPath(); g.ellipse(o.x + 8 * s2, o.y + 2, 11 * s2, 5 * s2, 0, 0, 7); g.fill() } else if (o.k === 'kelapa') { g.beginPath(); g.ellipse(o.x + 22 * s2, o.y + 2, 20 * s2, 6 * s2, 0, 0, 7); g.fill() } else if (o.k === 'gunung') { g.save(); g.fillStyle = 'rgba(30,50,30,.16)'; g.beginPath(); g.ellipse(o.x + o.w * .25, o.y + 6, o.w * .62, o.w * .12, 0, 0, 7); g.fill(); g.restore() } }
  for (const o of vis) lukisBenda(g, o);
}
function lukisBenda(g, o) {
  const s = o.s || 1, x = o.x, y = o.y;
  if (o.k === 'pohon') { const c = [['#4f9a48', '#2f6b34'], ['#5aa850', '#3a7a3a'], ['#3f8a3e', '#285a2e']][o.v]; g.fillStyle = '#6a4a30'; g.fillRect(x - 2 * s, y - 12 * s, 4 * s, 12 * s); for (const [dx, dy, rr] of [[-8, -18, 11], [8, -19, 11], [0, -28, 13]]) { g.fillStyle = c[1]; g.beginPath(); g.arc(x + dx * s, y + dy * s, rr * s, 0, 7); g.fill() } for (const [dx, dy, rr] of [[-9, -20, 8], [6, -21, 8], [-2, -31, 9.5]]) { g.fillStyle = c[0]; g.beginPath(); g.arc(x + dx * s, y + dy * s, rr * s, 0, 7); g.fill() } g.fillStyle = 'rgba(210,245,160,.35)'; g.beginPath(); g.arc(x - 5 * s, y - 33 * s, 5 * s, 0, 7); g.fill(); return }
  if (o.k === 'cemara') { g.fillStyle = '#5a4a30'; g.fillRect(x - 1.5 * s, y - 8 * s, 3 * s, 8 * s); for (let k = 0; k < 3; k++) { const yy = y - 8 * s - k * 11 * s, w = (13 - k * 3) * s; g.fillStyle = '#2f6a3e'; g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x, yy - 18 * s); g.lineTo(x + w, yy); g.fill(); g.fillStyle = '#3f8050'; g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x, yy - 18 * s); g.lineTo(x, yy); g.fill() } return }
  if (o.k === 'kelapa') { const m = o.m, tx = x + 10 * s * m, ty = y - 44 * s; g.strokeStyle = '#8a6a48'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12 * s * m, y - 24 * s, tx, ty); g.stroke(); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .5, L = 19 * s, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .55 + Math.abs(k - 3) * 3.4 * s; g.strokeStyle = k % 2 ? '#3f8a3e' : '#56a24a'; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo((tx + ex) / 2, ey - 8 * s, ex, ey); g.stroke() } return }
  if (o.k === 'batu') { g.fillStyle = '#8a8478'; g.beginPath(); g.ellipse(x, y - 4 * s, 9 * s, 6 * s, 0, 0, 7); g.fill(); g.fillStyle = '#aaa396'; g.beginPath(); g.ellipse(x - 2 * s, y - 6 * s, 5 * s, 3.4 * s, 0, 0, 7); g.fill(); return }
  if (o.k === 'bukit') { const w = o.w / 2, h = o.h, gr = g.createLinearGradient(x - w, y - h, x + w, y); gr.addColorStop(0, '#b0dc7a'); gr.addColorStop(.55, '#8cc25c'); gr.addColorStop(1, '#6aa548'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * .7, y - h * 1.1, x + w * .6, y - h * 1.15, x + w, y); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w * .7, y - h * .55); g.quadraticCurveTo(x - w * .3, y - h * .95, x + w * .1, y - h * .85); g.stroke(); return }
  if (o.k === 'gunung') {
    const w = o.w / 2, h = o.h, px = x + (o.v - .5) * w * .3, py = y - h, kiri = [[x - w, y], [x - w * .62, y - h * .34], [x - w * .34, y - h * .52], [px - w * .14, py + h * .14], [px, py]], kanan = [[px, py], [px + w * .2, py + h * .2], [x + w * .38, y - h * .46], [x + w * .66, y - h * .26], [x + w, y]], bawah = [x + w * .08, y];
    const poly = (pts, f) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = f; g.fill() };
    const gl = g.createLinearGradient(0, py, 0, y); gl.addColorStop(0, '#c9bba4'); gl.addColorStop(.6, '#ab9c84'); gl.addColorStop(1, '#8e9a6a'); poly([...kiri, [px + w * .05, py + h * .45], bawah], gl);
    const gk = g.createLinearGradient(0, py, 0, y); gk.addColorStop(0, '#8f8070'); gk.addColorStop(.6, '#776a5a'); gk.addColorStop(1, '#5f7048'); poly([[px, py], ...kanan.slice(1), bawah, [px + w * .05, py + h * .45]], gk);
    g.strokeStyle = 'rgba(80,66,50,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px, py); g.lineTo(px + w * .05, py + h * .45); g.lineTo(x - w * .1, y - h * .12); g.stroke();
    if (h > 150) { const sn = h * .26; poly([[px, py], [px - w * .14, py + sn * .55], [px - w * .07, py + sn * .45], [px - w * .02, py + sn * .8], [px + w * .06, py + sn * .5], [px + w * .2, py + sn * .7], [px + w * .2, py + h * .2]], '#fbfaf4'); poly([[px, py], [px + w * .06, py + sn * .5], [px + w * .2, py + sn * .7], [px + w * .2, py + h * .2]], '#d6e0ea') }
    const gs = g.createLinearGradient(0, y - h * .3, 0, y); gs.addColorStop(0, 'rgba(140,190,90,0)'); gs.addColorStop(1, 'rgba(130,185,85,.85)'); g.save(); g.beginPath(); g.moveTo(...kiri[0]); for (const p of [...kiri.slice(1), ...kanan.slice(1)]) g.lineTo(...p); g.closePath(); g.clip(); g.fillStyle = gs; g.fillRect(x - w, y - h * .3, w * 2, h * .3); g.restore();
  }
}
/* ---- ikon desa per gaya: masjid + bangunan juz, dari gambar Desaku ---- */
const IKON_DUNIA = {};
function ikonDesaGaya(gaya) {
  if (IKON_DUNIA[gaya]) return IKON_DUNIA[gaya];
  const k = .5, X0 = -470, Y0 = -290, Wc = 940, Hc = 700, c = document.createElement('canvas'); c.width = Wc * k; c.height = Hc * k; const g = c.getContext('2d'); g.scale(k, k); g.translate(-X0, -Y0);
  const [ex, ey] = NP(4, 4); g.fillStyle = 'rgba(40,40,20,.25)'; g.beginPath(); g.ellipse(ex + 16, ey + 18, 430, 220, 0, 0, 7); g.fill();
  g.fillStyle = '#d9c99a'; g.beginPath(); g.ellipse(ex, ey, 420, 210, 0, 0, 7); g.fill(); g.fillStyle = GAYA[gaya].alun; g.beginPath(); g.moveTo(...NP(-.5, -.5)); g.lineTo(...NP(6, -.5)); g.lineTo(...NP(6, 6)); g.lineTo(...NP(-.5, 6)); g.closePath(); g.fill();
  const tata = [['pohon', -1.5, 2.5], ['pohon', 2.5, -1.5], ['menara', 6.5, 0], ['masjid', .5, .5], ['benteng', 6.5, 3], ['rumah', 1, 6.5], ['asrama', 5, 6.5], ['pohon', 8.6, 7.2], ['pohon', -1, 7.4]].sort((a, b) => (a[1] + a[2] + TIPE[a[0]].w / 2 + TIPE[a[0]].d / 2) - (b[1] + b[2] + TIPE[b[0]].w / 2 + TIPE[b[0]].d / 2));
  g.fillStyle = 'rgba(40,40,20,.16)'; for (const [t, i, j] of tata) { const T = TIPE[t], [x, y] = NP(i + T.w / 2 + .5, j + T.d / 2 + .3); g.beginPath(); g.ellipse(x, y, (T.w + T.d) * 16, (T.w + T.d) * 7, 0, 0, 7); g.fill() }
  for (const [t, i, j] of tata) { const S = spriteGaya(gaya, t, (i * 7 + j) % 6 + 1), [x, y] = NP(i, j); g.drawImage(S.c, x - S.ax, y - S.ay, S.lebar, S.tinggi) }
  return IKON_DUNIA[gaya] = { c, ax: -X0, ay: -Y0, w: Wc, h: Hc, alasY: ey - Y0 };
}
function awanSprite(v) {
  const c = document.createElement('canvas'), s = 1.2; c.width = 320 * s; c.height = 190 * s; const g = c.getContext('2d'), r = mulb(500 + v); g.scale(s, s);
  const bulat = []; for (let k = 0; k < 6; k++) bulat.push([75 + r() * 170, 100 + (r() - .5) * 30, 44 + r() * 26]); bulat.push([160, 78, 60]);
  g.fillStyle = 'rgba(170,188,210,.45)'; for (const [x, y, rr] of bulat) { g.beginPath(); g.arc(x + 4, y + 10, rr, 0, 7); g.fill() }
  g.fillStyle = '#f2f5f9'; for (const [x, y, rr] of bulat) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill() }
  for (const [x, y, rr] of bulat) { const gr = g.createRadialGradient(x - rr * .3, y - rr * .4, rr * .1, x - rr * .1, y - rr * .15, rr * .95); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill() }
  return c;
}
/* ---------- layar peta dunia ---------- */
const DUNIA_L = { kunci: null, data: null, waktu: 0 };
const NAMA_DEMO = ['Al-Falah', 'Nurul Huda', 'Ar-Rahmah', 'Baitul Hikmah', 'Al-Amin', 'Darul Quran', 'Babussalam', 'Al-Furqan', 'An-Nur', 'Al-Hidayah', 'Raudhatul Jannah', 'Al-Ikhlas', 'Sabilul Huda', 'Al-Barokah'];
const PEMILIK_DEMO = ['Umar F.', 'Bilal H.', 'Hamzah A.', 'Yusuf M.', 'Ali R.', 'Salman K.', 'Zaid A.', 'Hasan B.', 'Husain N.', 'Ammar Y.', 'Khalid W.', 'Thariq Z.', 'Usman H.', 'Mush\'ab U.'];
function duniaDemo() {
  const r = mulb(91), saya = { gid: 'saya', saya: true, kawan: true, nama: (NET.P && NET.P.nama) || 'Kamu', desa: S.namaDesa || 'Desaku', skor: typeof skorGame === 'function' ? skorGame() : 0, tingkat: S.tier || 0, gaya: gayaSaya(), hid: 'h1', halaqah: 'Al-Fatih' };
  return { lihat: false, hid: 'h1', halaqah: 'Al-Fatih', desa: [saya, ...NAMA_DEMO.map((n, k) => ({ gid: 'demo' + k, k, saya: false, kawan: k < 3, nama: PEMILIK_DEMO[k], desa: n, skor: Math.round(200 + r() * 4000), tingkat: Math.floor(r() * 4), gaya: URUT_GAYA[Math.floor(r() * 4)], hid: k < 3 ? 'h1' : 'h' + (2 + k % 3), halaqah: k < 3 ? 'Al-Fatih' : ['Khalid', 'Salahuddin', 'Al-Ayyubi'][k % 3], lindung: k === 7 }))] };
}
async function muatDunia(pilih) {
  const k = pilih || 'saya'; if (DUNIA_L.data && DUNIA_L.kunci === k && Date.now() - DUNIA_L.waktu < 10 * 60e3) return DUNIA_L.data;
  let d; if (NET.demo || !NET.P) d = duniaDemo(); else d = await netRpc('game_dunia', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_dunia: k === 'saya' ? null : k });
  (d.desa || []).forEach(x => { x.lv = window.lvDari ? lvDari(x.skor) : 1; if (x.saya) { x.gaya = gayaSaya(); x.desa = S.namaDesa || x.desa } });
  Object.assign(DUNIA_L, { kunci: k, data: d, waktu: Date.now() }); return d;
}
function bukaDunia(pilih) {
  if (CUR === 'serang' || (window.ATUR && ATUR.on)) return; closeSheet();
  if (!SCREENS.includes('dunia')) SCREENS.push('dunia');
  const sc = $('dunia'), pl = pilih || DUNIA_L.pilih || 'saya'; DUNIA_L.pilih = pl;
  sc.innerHTML = `<div class="dnBar"><button class="back" id="dnX" aria-label="Kembali">←</button><div class="dnT"><b>Peta dunia</b><small id="dnSub">Memuat…</small></div><div class="dnSeg" id="dnSeg" hidden></div></div>
    <canvas id="dnCv"></canvas><div class="dnInfo"><span id="dnKabut"></span><span id="dnSkala"></span></div>
    <div class="dnKtl"><button id="dnPlus" aria-label="Perbesar">+</button><button id="dnMin" aria-label="Perkecil">−</button><button id="dnSaya" aria-label="Ke desaku" class="kecil">Desa<br>ku</button></div><canvas class="dnMini" id="dnMini" aria-label="Peta kecil"></canvas>
    <div class="dnTunggu" id="dnTunggu">Melukis pulau…</div>`;
  go('dunia'); dock(false);
  $('dnX').onclick = () => { DUNIA_L.henti && DUNIA_L.henti(); hubReturn(null) };
  muatDunia(pl).then(d => { tabDunia(d, pl); jalankanDunia(d, pl) }).catch(e => { $('dnTunggu').textContent = 'Peta dunia belum bisa dimuat. ' + (window.netErr ? netErr(e) : '') });
}
/* tab dunia dari server (dipisah: santri putra / santri putri / ustadz / ustadzah) */
const KUNCI_DUNIA = { SL: 'L', SP: 'P', AL: 'U', AP: 'Z' }, LABEL_DUNIA = { SL: 'Putra', SP: 'Putri', AL: 'Ustadz', AP: 'Ustadzah' };
function tabDunia(d, pl) {
  const seg = $('dnSeg'); if (!seg) return; let P = d.pilihan;
  if (!P && NET.P && NET.P.tipe === 'asatidz') P = [{ w: 'saya', nama: 'Asatidz' }, { w: 'L', nama: 'Putra' }, { w: 'P', nama: 'Putri' }]; // server lama
  if (!P || P.length < 2) { seg.hidden = true; return }
  const aktif = d.dunia || pl;
  seg.innerHTML = P.map((x, i) => `<button data-dn="${i === 0 && x.sendiri !== false && d.pilihan ? 'saya' : x.w}" class="${(x.w === aktif || (pl === 'saya' && i === 0)) ? 'on' : ''}">${LABEL_DUNIA[x.w] || x.nama}</button>`).join('');
  seg.hidden = false;
  seg.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { DUNIA_L.henti && DUNIA_L.henti(); bukaDunia(b.dataset.dn) });
}
function jalankanDunia(data, pl) {
  const cv = $('dnCv'), g = cv.getContext('2d'), mini = $('dnMini'), mg = mini.getContext('2d'), { WW, WH } = DUNIA, lihat = !!data.lihat, kunci = KUNCI_DUNIA[data.dunia] || (pl === 'saya' ? (NET.P && NET.P.tipe === 'asatidz' ? 'U' : 'L') : pl);
  const D = bangunDuniaG(kunci, data.desa || []); let ov = D.ov, awan = [], AW = [0, 1, 2].map(awanSprite), cam = { x: WW / 2, y: WH / 2, z: .4 }, W = 0, Hh = 0, dpr = 1, raf = 0, mati = false, nF = 0;
  const saya = D.desa.find(d => d.saya) || D.desa[0];
  if (!ov) { ov = document.createElement('canvas'); ov.width = WW * .25; ov.height = WH * .25; const og = ov.getContext('2d'); og.scale(.25, .25); lukisDunia(D, og, 0, 0, WW, WH, .25); D.ov = ov }
  // 30 Nov: semua desa di dunia yang sama langsung terlihat (tanpa awan & pengintai).
  const tahu = () => true, kabut = false, buka = [];
  const SNG = ['Desa', 'Kec.', 'Kab.', 'Prov.', 'Negara', 'Benua'], tk = d => clamp(d.tingkat | 0, 0, 5), namaT = d => `${SNG[tk(d)]} ${d.desa || 'tanpa nama'}`;
  if (kabut) { const rr = mulb(9); for (let y = -80; y < WH + 140; y += 150) for (let x = -100; x < WW + 140; x += 190) { const jx = x + (rr() - .5) * 90, jy = y + (rr() - .5) * 70, t = buka.length ? Math.min(...buka.map(([a, b, R]) => Math.hypot(a - jx, (b - jy) * 1.15) - R)) : 999; if (t < -70) continue; awan.push({ x: jx, y: jy, s: .95 + rr() * .6, v: Math.floor(rr() * 3), f: rr() * 6.28, a: clamp((t + 70) / 170, .2, 1) }) } }
  const km = document.createElement('canvas'); km.width = 180; km.height = 130; { const kg = km.getContext('2d'); if (kabut) { kg.fillStyle = 'rgba(244,246,250,.9)'; kg.fillRect(0, 0, 180, 130); kg.globalCompositeOperation = 'destination-out'; for (const [a, b, R] of buka) { const x = a / WW * 180, y = b / WH * 130, r2 = R / WW * 180, gr = kg.createRadialGradient(x, y, r2 * .6, x, y, r2); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); kg.fillStyle = gr; kg.beginPath(); kg.arc(x, y, r2, 0, 7); kg.fill() } } }
  $('dnTunggu').remove(); $('dnSub').textContent = lihat ? `Dunia ${(data.nama_dunia || ('santri ' + (pl === 'P' ? 'putri' : 'putra'))).toLowerCase()} · hanya melihat` : `${data.nama_dunia ? data.nama_dunia + ' · ' : ''}${D.desa.length} pemain${data.halaqah ? ' · Halaqah ' + data.halaqah : ''}`; if (data.pesan) toast(data.pesan);
  { const n = [0, 0, 0, 0, 0, 0]; for (const d of D.desa) n[tk(d)]++; $('dnKabut').textContent = n.map((v, i) => v ? `${SNG[i]} ${v}` : '').filter(Boolean).join(' · ') }
  const LV = [.25, .5, 1, 2], TILE = 512;
  const ukur = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; Hh = r.height; cv.width = W * dpr; cv.height = Hh * dpr; const mr = mini.getBoundingClientRect(); mini.width = mr.width * dpr; mini.height = mr.height * dpr };
  const batas = () => { cam.z = clamp(cam.z, Math.max(W / WW, Hh / WH) * .95, 1.1); const hw = W / 2 / cam.z, hh = Hh / 2 / cam.z; cam.x = clamp(cam.x, Math.min(hw, WW / 2), Math.max(WW - hw, WW / 2)); cam.y = clamp(cam.y, Math.min(hh, WH / 2), Math.max(WH - hh, WH / 2)) };
  const keLayar = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + Hh / 2];
  function ambil(lv, tx, ty, boleh) { const k = `${lv}|${tx}|${ty}`, P2 = D.petak; if (P2.has(k)) { const c = P2.get(k); P2.delete(k); P2.set(k, c); return c } if (!boleh) return null; const s = LV[lv], ws = TILE / s, c = document.createElement('canvas'); c.width = c.height = TILE; const pg = c.getContext('2d'); pg.scale(s, s); pg.translate(-tx * ws, -ty * ws); lukisDunia(D, pg, tx * ws, ty * ws, (tx + 1) * ws, (ty + 1) * ws, s); P2.set(k, c); while (P2.size > 36) P2.delete(P2.keys().next().value); return c }
  function gambar(ts) {
    if (mati) return; raf = requestAnimationFrame(gambar); if (document.hidden || CUR !== 'dunia') return; nF++;
    const z = cam.z * dpr, s = ts / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = WD.laut; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(z, 0, 0, z, (W / 2 - cam.x * cam.z) * dpr, (Hh / 2 - cam.y * cam.z) * dpr); g.imageSmoothingQuality = 'high'; g.drawImage(ov, 0, 0, WW, WH);
    const vx0 = cam.x - W / 2 / cam.z, vy0 = cam.y - Hh / 2 / cam.z, vx1 = cam.x + W / 2 / cam.z, vy1 = cam.y + Hh / 2 / cam.z;
    let lv = LV.findIndex(q => q >= z * .85); if (lv < 0) lv = LV.length - 1;
    if (lv > 0) { const ws = TILE / LV[lv], daf = []; for (let ty = Math.floor(Math.max(0, vy0) / ws); ty <= Math.floor(Math.min(WH - 1, vy1) / ws); ty++) for (let tx = Math.floor(Math.max(0, vx0) / ws); tx <= Math.floor(Math.min(WW - 1, vx1) / ws); tx++) daf.push([tx, ty, Math.hypot((tx + .5) * ws - cam.x, (ty + .5) * ws - cam.y)]); daf.sort((a, b) => a[2] - b[2]);
      const t0 = performance.now(); for (const [tx, ty] of daf) { const c = ambil(lv, tx, ty, performance.now() - t0 < 14); if (c) { g.drawImage(c, tx * ws, ty * ws, ws + 1 / LV[lv], ws + 1 / LV[lv]); continue } for (let l2 = lv - 1; l2 > 0; l2--) { const w2 = TILE / LV[l2], a = Math.floor(tx * ws / w2), b = Math.floor(ty * ws / w2), c2 = ambil(l2, a, b, false); if (c2) { g.drawImage(c2, (tx * ws - a * w2) * LV[l2], (ty * ws - b * w2) * LV[l2], ws * LV[l2], ws * LV[l2], tx * ws, ty * ws, ws, ws); break } } } }
    for (let k = 0; k < 4; k++) { const t = s * (.012 + k * .003) * (k % 2 ? 1 : -1) + k * 1.7, [bx, by] = D.titik(t, (1.13 + k * .03) * D.Rf(t)); if (bx < vx0 - 60 || bx > vx1 + 60 || by < vy0 - 60 || by > vy1 + 60) continue; const arah = ((k % 2 ? 1 : -1) * Math.sign(-Math.sin(t))) || 1; g.save(); g.translate(bx, by + Math.sin(s * 2 + k) * 1.5); g.scale(arah, 1); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, 4); g.quadraticCurveTo(-40, 6, -60, 2); g.stroke(); g.fillStyle = '#7a4a2a'; g.beginPath(); g.moveTo(-16, 0); g.lineTo(16, 0); g.lineTo(11, 7); g.lineTo(-12, 7); g.closePath(); g.fill(); g.fillStyle = '#5a3420'; g.fillRect(-1, -26, 2.4, 26); g.fillStyle = ['#f4ead6', '#e2a93a', '#c84a4a', '#fbf6ec'][k]; g.beginPath(); g.moveTo(1.5, -25); g.quadraticCurveTo(17, -14, 14, -3); g.lineTo(1.5, -3); g.fill(); g.restore() }
    const iw = clamp(240 * cam.z, 88, 230) / cam.z;
    for (const d of D.desa) { if (!tahu(d) || d.x < vx0 - iw || d.x > vx1 + iw || d.y < vy0 - iw || d.y > vy1 + iw) continue; const I = ikonDesaGaya(GAYA[d.gaya] ? d.gaya : 'jawa'), k = iw / I.w * 1.05 * (1 + tk(d) * .09); if (d.saya) { const pl2 = .5 + .5 * Math.sin(s * 3); g.strokeStyle = `rgba(246,208,106,${.55 + .35 * pl2})`; g.lineWidth = (3 + pl2 * 2) / cam.z; g.beginPath(); g.ellipse(d.x, d.y + 4, iw * .52, iw * .26, 0, 0, 7); g.stroke() } g.drawImage(I.c, d.x - I.ax * k, d.y - I.alasY * k, I.w * k, I.h * k) }
    if (kabut) { for (const a of awan) { const x = a.x + Math.sin(s * .12 + a.f) * 14, y = a.y + Math.cos(s * .09 + a.f) * 6; if (x + 300 * a.s < vx0 || x - 300 * a.s > vx1 || y + 200 * a.s < vy0 || y - 200 * a.s > vy1) continue; g.globalAlpha = a.a; g.drawImage(AW[a.v], x - 160 * a.s, y - 95 * a.s, 320 * a.s, 190 * a.s) } g.globalAlpha = 1 }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.textBaseline = 'middle';
    for (const d of D.desa) {
      const [x, y] = keLayar(d.x, d.y); if (x < -120 || x > W + 120 || y < -120 || y > Hh + 120) continue;
      const t = namaT(d); g.font = "800 13px 'Baloo 2',sans-serif"; const tw = g.measureText(t).width + 40, ly = y + clamp(240 * cam.z, 88, 230) * .2 + 6, x0 = x - tw / 2;
      g.fillStyle = 'rgba(40,20,20,.25)'; g.beginPath(); g.roundRect(x0 + 2, ly + 3, tw, 24, 12); g.fill();
      g.fillStyle = d.saya ? '#74283a' : 'rgba(255,250,242,.97)'; g.beginPath(); g.roundRect(x0, ly, tw, 24, 12); g.fill(); if (d.saya) { g.strokeStyle = '#e2a93a'; g.lineWidth = 2; g.stroke() }
      g.fillStyle = d.kawan ? '#2f8f83' : d.lindung ? '#5a8ad0' : '#a03c4c'; g.beginPath(); g.arc(x0 + 13, ly + 12, 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = "800 10px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.fillText(d.lv, x0 + 13, ly + 12.5);
      g.fillStyle = d.saya ? '#fff' : '#3a1f24'; g.font = "800 13px 'Baloo 2',sans-serif"; g.textAlign = 'left'; g.fillText(t, x0 + 28, ly + 12.5);
    }
    { const kx = 34, ky = Hh - 34; g.fillStyle = 'rgba(255,250,242,.92)'; g.beginPath(); g.arc(kx, ky, 22, 0, 7); g.fill(); g.fillStyle = '#c84a4a'; g.beginPath(); g.moveTo(kx, ky - 16); g.lineTo(kx + 5, ky); g.lineTo(kx - 5, ky); g.fill(); g.fillStyle = '#8a7a6a'; g.beginPath(); g.moveTo(kx, ky + 16); g.lineTo(kx + 5, ky); g.lineTo(kx - 5, ky); g.fill(); g.fillStyle = '#74283a'; g.font = "800 10px 'Baloo 2',sans-serif"; g.textAlign = 'center'; g.fillText('U', kx, ky - 22) }
    if (nF % 3 === 1) { $('dnSkala').textContent = `Lebar layar ±${(W / cam.z / 1000 * 2.5).toFixed(1).replace('.', ',')} km`; mg.setTransform(1, 0, 0, 1, 0, 0); mg.drawImage(ov, 0, 0, mini.width, mini.height); if (kabut) mg.drawImage(km, 0, 0, mini.width, mini.height); const sx = mini.width / WW, sy = mini.height / WH; for (const d of D.desa) { if (!tahu(d)) continue; mg.fillStyle = d.saya ? '#ffe46a' : d.kawan ? '#fff' : '#74283a'; mg.beginPath(); mg.arc(d.x * sx, d.y * sy, (d.saya ? 3.6 : 2.4) * dpr, 0, 7); mg.fill() } mg.strokeStyle = '#fff'; mg.lineWidth = 1.5 * dpr; mg.strokeRect(vx0 * sx, vy0 * sy, (vx1 - vx0) * sx, (vy1 - vy0) * sy) }
  }
  const keSaya = () => { if (saya) { cam.x = saya.x; cam.y = saya.y + 40 } cam.z = .55; batas() };
  const ro = new ResizeObserver(() => { ukur(); batas() }); ro.observe(cv); ukur(); keSaya(); raf = requestAnimationFrame(gambar);
  if (location.hash.indexOf('uji') >= 0) window.DUNIA_UJI = { cam, keLayar, D, batas };
  DUNIA_L.henti = () => { mati = true; cancelAnimationFrame(raf); ro.disconnect(); DUNIA_L.henti = null };
  const pt = new Map(); let geser = null, cubit = null, gerak = false;
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) { geser = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; gerak = false } else if (pt.size === 2) { const [a, b] = [...pt.values()]; cubit = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z }; geser = null; gerak = true } };
  cv.onpointermove = e => { if (!pt.has(e.pointerId)) return; pt.set(e.pointerId, [e.clientX, e.clientY]); if (cubit && pt.size === 2) { const [a, b] = [...pt.values()]; cam.z = cubit.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / cubit.d; batas() } else if (geser) { const dx = e.clientX - geser.x, dy = e.clientY - geser.y; if (Math.abs(dx) + Math.abs(dy) > 6) gerak = true; cam.x = geser.cx - dx / cam.z; cam.y = geser.cy - dy / cam.z; batas() } };
  cv.onpointerup = e => { if (!pt.has(e.pointerId)) return; pt.delete(e.pointerId); if (!pt.size) { if (!gerak) ketuk(e); geser = null; cubit = null } };
  cv.onpointercancel = e => { pt.delete(e.pointerId); geser = null; cubit = null };
  cv.onwheel = e => { e.preventDefault(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, wx = (mx - W / 2) / cam.z + cam.x, wy = (my - Hh / 2) / cam.z + cam.y; cam.z *= e.deltaY < 0 ? 1.12 : .89; batas(); cam.x = wx - (mx - W / 2) / cam.z; cam.y = wy - (my - Hh / 2) / cam.z; batas() };
  $('dnPlus').onclick = () => { cam.z *= 1.3; batas() }; $('dnMin').onclick = () => { cam.z /= 1.3; batas() }; $('dnSaya').onclick = keSaya;
  mini.onclick = e => { const r = mini.getBoundingClientRect(); cam.x = (e.clientX - r.left) / r.width * WW; cam.y = (e.clientY - r.top) / r.height * WH; batas() };
  function ketuk(e) {
    const r = cv.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top; let best = null, bd = Math.max(46, clamp(240 * cam.z, 88, 230) * .45);
    for (const d of D.desa) { const [x, y] = keLayar(d.x, d.y), dd = Math.hypot(x - sx, (y - sy) * 1.2); if (dd < bd) { bd = dd; best = d } }
    if (!best) return; if (window.sfx) sfx('ketuk');
    const jarak = saya ? Math.hypot(best.x - saya.x, best.y - saya.y) / 1000 * 2.5 : 0, kenal = true, gy = GAYA[best.gaya] ? best.gaya : 'jawa', bisaSerang = !lihat && !best.saya && !best.kawan;
    sheet(head(`${TIERS[tk(best)].nm} ${best.desa || 'tanpa nama'}`, kenal ? `Milik ${best.saya ? 'kamu' : best.nama}${best.halaqah ? ' · Halaqah ' + best.halaqah : ''} · Lv ${best.lv} · gaya ${GAYA[gy].nama}` : 'Kirim pengintai untuk menyibak awan') + `<div class="sb">
      <div class="li" style="margin-bottom:10px"><div><b>${best.saya ? 'Desamu' : jarak.toFixed(1).replace('.', ',') + ' km dari desamu'}</b><small>${kenal ? `${TIERS[clamp(best.tingkat | 0, 0, 5)].nm} · skor ${best.skor}${best.lindung ? ' · sedang dilindungi' : ''}` : 'Isi desa belum terlihat'}</small></div></div>
      ${best.saya ? '<button class="btn b-gold" id="dkMasuk" style="width:100%">Masuk ke desaku</button>' : `<div class="row"><button class="btn b-soft" id="dkLihat">Kunjungi</button>${bisaSerang ? `<button class="btn b-maroon" id="dkSerang"${best.lindung ? ' disabled' : ''}>Serang</button>` : ''}</div>${best.kawan && !lihat ? '<p class="note">Teman sehalaqah tidak bisa diserang.</p>' : ''}`}</div>`);
    if ($('dkMasuk')) $('dkMasuk').onclick = () => { closeSheet(); DUNIA_L.henti && DUNIA_L.henti(); hubReturn(null) };
    if ($('dkLihat')) $('dkLihat').onclick = () => { closeSheet(); kunjungiDesaLain(best) };
    if ($('dkSerang')) $('dkSerang').onclick = () => { closeSheet(); DUNIA_L.henti && DUNIA_L.henti(); go('hub'); mulaiIntai({ gid: best.gid, k: +String(best.gid).replace(/\D/g, '') || 0, nama: best.nama, desa: best.desa, tingkat: best.tingkat | 0, lv: best.lv, skor: best.skor, lindung: best.lindung }) };
  }
}
async function kunjungiDesaLain(d) {
  $('loadS').textContent = 'Berjalan ke desa ' + (d.desa || '') + '…'; $('load').hidden = false;
  try {
    const x = (NET.demo || !NET.P || String(d.gid).startsWith('demo')) ? lawanDemo({ k: +String(d.gid).replace(/\D/g, '') || 0, tingkat: d.tingkat | 0, lv: d.lv, skor: d.skor, nama: d.nama, desa: d.desa }) : await netRpc('game_desa_lihat', { p_tipe: NET.P.tipe, p_id: NET.P.id, p_gid: d.gid });
    DUNIA_L.henti && DUNIA_L.henti(); $('load').hidden = true; const v = { ...x, gaya: x.gaya || d.gaya, nama: x.nama || d.nama, desa: x.desa || d.desa, halaqah: x.halaqah || d.halaqah };
    if (String(d.gid).startsWith('demo') || NET.demo) lengkapiTamuDemo(v);
    if (window.tamuMulai) tamuMulai(v, d.asal || 'dunia'); else siapkanMedan({ ...v, lihat: true, asal: d.asal, n: d });
  } catch (e) { $('load').hidden = true; toast(window.netErr ? netErr(e) : 'Desa belum bisa dikunjungi.') }
}
(() => {
  const st = document.createElement('style');
  st.textContent = `#dunia{background:#2b6b96;z-index:4}#dnCv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
  .dnBar{position:absolute;left:0;right:0;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) 12px 10px;background:linear-gradient(rgba(43,20,24,.78),rgba(43,20,24,0))}
  .dnBar .back{width:42px;height:42px;border-radius:14px;border:0;background:rgba(255,250,242,.95);font:800 20px 'Baloo 2',sans-serif;color:#74283a;cursor:pointer}
  .dnT{flex:1;min-width:0;color:#fff}.dnT b{display:block;font:800 18px/1.1 'Baloo 2',sans-serif}.dnT small{display:block;font:700 12px Nunito,sans-serif;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .dnSeg{display:flex;background:rgba(255,250,242,.92);border-radius:999px;padding:3px}.dnSeg button{border:0;background:none;font:800 12px 'Baloo 2',sans-serif;padding:6px 10px;border-radius:999px;color:#74283a;cursor:pointer}.dnSeg button.on{background:#74283a;color:#fff}
  .dnInfo{position:absolute;left:10px;right:76px;top:calc(max(10px,env(safe-area-inset-top)) + 58px);display:flex;gap:8px;flex-wrap:wrap;z-index:2;pointer-events:none}.dnInfo span{background:rgba(255,250,242,.95);border-radius:999px;padding:5px 12px;font:800 13px 'Baloo 2',sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.15)}.dnInfo span:empty{display:none}
  .dnKtl{position:absolute;right:10px;top:calc(max(10px,env(safe-area-inset-top)) + 58px);display:flex;flex-direction:column;gap:8px;z-index:2}.dnKtl button{width:46px;height:46px;border-radius:14px;border:0;background:rgba(255,250,242,.95);box-shadow:0 3px 10px rgba(0,0,0,.2);font:800 22px 'Baloo 2',sans-serif;color:#74283a;cursor:pointer}.dnKtl .kecil{font-size:13px;line-height:1}
  .dnMini{position:absolute;right:10px;bottom:calc(env(safe-area-inset-bottom) + 12px);width:150px;height:108px;border-radius:12px;border:2px solid #fff6dc;box-shadow:0 4px 14px rgba(0,0,0,.3);z-index:2;background:#2b6b96}
  .dnTunggu{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font:800 18px 'Baloo 2',sans-serif;text-align:center;padding:20px}
  @media (max-width:420px){.dnMini{width:112px;height:81px}}`;
  document.head.appendChild(st);
})();
