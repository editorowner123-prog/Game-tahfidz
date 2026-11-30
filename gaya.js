/* ================= GAYA DESA: alat gambar + 4 gaya ================= */
const NT = 40, NP = (i, j, z = 0) => [(i - j) * NT, (i + j) * NT / 2 - z];
function nWarna(h, l) { const n = parseInt(h.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; if (l > 0) { r += (255 - r) * l; g += (255 - g) * l; b += (255 - b) * l } else { r *= 1 + l; g *= 1 + l; b *= 1 + l } return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1) }
/* tipe bangunan: tapak (w×d petak) dan tinggi maksimum gambar */
const TIPE = { masjid: { w: 5, d: 5, h: 250 }, asrama: { w: 3, d: 2, h: 160 }, benteng: { w: 3, d: 3, h: 170 }, menara: { w: 2, d: 2, h: 250 }, rumah: { w: 3, d: 2, h: 130 }, lumbung: { w: 2, d: 2, h: 130 }, gapura: { w: 2, d: 1, h: 170 }, pohonBesar: { w: 2, d: 2, h: 190 }, pohon: { w: 1, d: 1, h: 180 }, kolam: { w: 4, d: 3, h: 40, datar: 1 }, ladang: { w: 4, d: 4, h: 50, datar: 1 } };
function alatGambar(g, sg, lampu, mode, seed) {
  const r = mulb(seed), mlm = mode === 'malam';
  const A = { g, r, mode, jd: mlm ? '#ffcf7a' : '#5a3e2a', jd2: mlm ? '#f0b860' : '#4a3222' };
  A.poly = (pts, f, k = g) => { k.beginPath(); k.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) k.lineTo(...pts[i]); k.closePath(); k.fillStyle = f; k.fill() };
  A.garis = (pts, w, c) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); g.lineWidth = w; g.strokeStyle = c; g.stroke() };
  const pj = mode === 'senja' ? 1.25 : .75;
  A.bayang = (i, j, w, d, h) => { const k = h * pj, a = [NP(i, j), NP(i + w, j), NP(i + w, j + d), NP(i, j + d)], b = a.map(([x, y]) => [x + k, y + k * .32]); for (const pts of [a, b, [a[0], b[0], b[1], a[1]], [a[1], b[1], b[2], a[2]], [a[2], b[2], b[3], a[3]], [a[3], b[3], b[0], a[0]]]) A.poly(pts, '#000', sg) };
  A.bayangTitik = (i, j, h, rr = 10) => { const [x, y] = NP(i, j); sg.fillStyle = '#000'; sg.beginPath(); sg.ellipse(x + h * .45 * pj, y + h * .15 * pj, rr + h * .1, rr * .5 + h * .04, 0, 0, 7); sg.fill() };
  A.kotak = (i, j, w, d, z, h, c, o = {}) => {
    A.poly([NP(i, j + d, z), NP(i + w, j + d, z), NP(i + w, j + d, z + h), NP(i, j + d, z + h)], o.kiri || nWarna(c, .06));
    A.poly([NP(i + w, j, z), NP(i + w, j + d, z), NP(i + w, j + d, z + h), NP(i + w, j, z + h)], o.kanan || nWarna(c, -.16));
    if (!o.tanpaAtas) A.poly([NP(i, j, z + h), NP(i + w, j, z + h), NP(i + w, j + d, z + h), NP(i, j + d, z + h)], o.atas || nWarna(c, .16));
  };
  A.limas = (ci, cj, z, hw, hd, h, c, iw = 0, id = 0, garisAtap = true) => {
    const t = z + h, e = [[ci - hw, cj - hd], [ci + hw, cj - hd], [ci + hw, cj + hd], [ci - hw, cj + hd]], u = [[ci - iw, cj - id], [ci + iw, cj - id], [ci + iw, cj + id], [ci - iw, cj + id]];
    for (const [a, b, f] of [[0, 1, nWarna(c, -.24)], [3, 0, nWarna(c, .1)], [1, 2, nWarna(c, -.12)], [2, 3, nWarna(c, .2)]]) {
      A.poly([NP(...e[a], z), NP(...e[b], z), NP(...u[b], t), NP(...u[a], t)], f);
      if (garisAtap) for (let q = 1; q < 5; q++) { const k = q / 5, P1 = [e[a][0] + (u[a][0] - e[a][0]) * k, e[a][1] + (u[a][1] - e[a][1]) * k], P2 = [e[b][0] + (u[b][0] - e[b][0]) * k, e[b][1] + (u[b][1] - e[b][1]) * k]; A.garis([NP(...P1, z + h * k), NP(...P2, z + h * k)], .8, 'rgba(0,0,0,.13)') }
    }
    if (iw > 0 || id > 0) A.poly([NP(...u[0], t), NP(...u[1], t), NP(...u[2], t), NP(...u[3], t)], nWarna(c, .25));
    A.garis([NP(...e[3], z), NP(...e[2], z), NP(...e[1], z)], 1.4, 'rgba(255,240,210,.35)');
  };
  A.tiang = (i, j, z, h, c = '#7a5232', t = .1) => A.kotak(i - t / 2, j - t / 2, t, t, z, h, c);
  A.lengJ = (a, b, j, z, h, c) => { const [x1, y1] = NP(a, j, z), [x2, y2] = NP(b, j, z); A.poly([[x1, y1], [x2, y2], [x2, y2 - h], [(x1 + x2) / 2, (y1 + y2) / 2 - h - Math.abs(x2 - x1) * .45], [x1, y1 - h]], c) };
  A.lengI = (a, b, i, z, h, c) => { const [x1, y1] = NP(i, a, z), [x2, y2] = NP(i, b, z); A.poly([[x1, y1], [x2, y2], [x2, y2 - h], [(x1 + x2) / 2, (y1 + y2) / 2 - h - Math.abs(x2 - x1) * .45], [x1, y1 - h]], c) };
  A.tapalJ = (a, b, j, z, h, c) => { const [x1, y1] = NP(a, j, z), [x2, y2] = NP(b, j, z), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - h, rr = Math.abs(x2 - x1) * .62; g.fillStyle = c; g.beginPath(); g.moveTo(x1 + 2, y1); g.lineTo(x1 + 2, y1 - h + 4); g.arc(cx, cy, rr, Math.PI * .85, Math.PI * 2.15); g.lineTo(x2 - 2, y2 - h + 4); g.lineTo(x2 - 2, y2); g.closePath(); g.fill() };
  A.tapalI = (a, b, i, z, h, c) => { const [x1, y1] = NP(i, a, z), [x2, y2] = NP(i, b, z), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 - h, rr = Math.abs(x2 - x1) * .62; g.fillStyle = c; g.beginPath(); g.moveTo(x1 - 2, y1); g.lineTo(x1 - 2, y1 - h + 4); g.arc(cx, cy, rr, Math.PI * .85, Math.PI * 2.15); g.lineTo(x2 + 2, y2 - h + 4); g.lineTo(x2 + 2, y2); g.closePath(); g.fill() };
  A.silinder = (ci, cj, z, rr, h, c) => { const [x, y] = NP(ci, cj, z), gr = g.createLinearGradient(x - rr, 0, x + rr, 0); gr.addColorStop(0, nWarna(c, .12)); gr.addColorStop(.45, nWarna(c, .04)); gr.addColorStop(1, nWarna(c, -.25)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rr, rr * .5, 0, 0, Math.PI); g.lineTo(x - rr, y - h); g.ellipse(x, y - h, rr, rr * .5, 0, Math.PI, 0, true); g.closePath(); g.fill(); g.fillStyle = nWarna(c, .2); g.beginPath(); g.ellipse(x, y - h, rr, rr * .5, 0, 0, 7); g.fill() };
  A.kubah = (ci, cj, z, rr, c, alem = true) => { const [x, y] = NP(ci, cj, z), gr = g.createRadialGradient(x - rr * .4, y - rr * .7, rr * .1, x, y - rr * .4, rr * 1.2); gr.addColorStop(0, nWarna(c, .35)); gr.addColorStop(.6, c); gr.addColorStop(1, nWarna(c, -.3)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rr, rr * .5, 0, 0, Math.PI); g.ellipse(x, y, rr, rr * 1.08, 0, Math.PI, 0); g.fill(); if (alem) { g.fillStyle = '#e2a93a'; g.fillRect(x - 1.5, y - rr * 1.08 - 14, 3, 14); g.beginPath(); g.arc(x, y - rr * 1.08 - 3, 3, 0, 7); g.fill(); g.strokeStyle = '#e2a93a'; g.lineWidth = 2; g.beginPath(); g.arc(x + 1, y - rr * 1.08 - 18, 4.5, Math.PI * .35, Math.PI * 1.65); g.stroke() } };
  A.kerucut = (ci, cj, z, rr, h, c) => { const [x, y] = NP(ci, cj, z), gr = g.createLinearGradient(x - rr, 0, x + rr, 0); gr.addColorStop(0, nWarna(c, .25)); gr.addColorStop(1, nWarna(c, -.25)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rr, rr * .5, 0, 0, Math.PI); g.lineTo(x, y - h); g.closePath(); g.fill() };
  A.gonjong = (i0, j0, w, d, z, h, tanduk, c) => {
    const jc = j0 + d / 2, N = 18, rid = []; for (let k = 0; k <= N; k++) { const t = k / N, u = 2 * t - 1; rid.push([i0 - .45 + t * (w + .9), jc, z + h + tanduk * Math.pow(Math.abs(u), 3.2)]) }
    const tep = .22, eB = [[i0 - tep, j0 - tep], [i0 + w + tep, j0 - tep]], eF = [[i0 - tep, j0 + d + tep], [i0 + w + tep, j0 + d + tep]];
    A.poly([NP(...eB[0], z), NP(...eB[1], z), ...rid.slice().reverse().map(p => NP(...p))], nWarna(c, -.2));
    A.poly([NP(i0 + w, j0, z), NP(i0 + w, j0 + d, z), NP(i0 + w, jc, z + h * .85)], nWarna('#8a3020', -.1));
    A.poly([NP(...eF[0], z), NP(...eF[1], z), ...rid.slice().reverse().map(p => NP(...p))], nWarna(c, .12));
    for (let q = 1; q < 4; q++) A.garis(rid.map(p => NP(p[0], p[1] + (d / 2 + tep) * q / 4, z + (p[2] - z) * (1 - q / 4))), .9, 'rgba(255,255,255,.12)');
    for (const e of [rid[0], rid[N]]) { const [x, y] = NP(...e); g.fillStyle = '#d8dde6'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill() }
  };
  A.ukiran = (a, b, j, z, h) => { const [x1, y1] = NP(a, j, z), [x2, y2] = NP(b, j, z), n = Math.max(3, Math.round(Math.abs(x2 - x1) / 9)); for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; A.poly([[x - 4, y - h / 2], [x, y - h], [x + 4, y - h / 2], [x, y]], k % 2 ? '#e2a93a' : '#b0302a') } };
  A.ukiranI = (a, b, i, z, h) => { const [x1, y1] = NP(i, a, z), [x2, y2] = NP(i, b, z), n = Math.max(3, Math.round(Math.abs(x2 - x1) / 9)); for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; A.poly([[x - 4, y - h / 2], [x, y - h], [x + 4, y - h / 2], [x, y]], k % 2 ? '#c9902a' : '#8a2a22') } };
  A.jendela = (a, b, j, z, h, c) => A.poly([NP(a, j, z), NP(b, j, z), NP(b, j, z + h), NP(a, j, z + h)], c);
  A.jendelaI = (a, b, i, z, h, c) => A.poly([NP(i, a, z), NP(i, b, z), NP(i, b, z + h), NP(i, a, z + h)], c);
  A.lampu = (i, j, z, rr) => { const [x, y] = NP(i, j, z); lampu.push([x, y, rr]) };
  A.lentera = (i, j) => { const [x, y] = NP(i, j); g.fillStyle = '#4a3a30'; g.fillRect(x - 1.5, y - 34, 3, 34); g.fillStyle = '#f6d06a'; g.fillRect(x - 5, y - 42, 10, 10); A.poly([[x - 7, y - 42], [x, y - 49], [x + 7, y - 42]], '#5a3e36'); lampu.push([x, y - 37, 40]) };
  // pepohonan
  A.kelapa = (i, j, h = 130, mir = 1, lurus = 0) => { const [x, y] = NP(i, j); g.strokeStyle = '#8a6a48'; g.lineWidth = lurus ? 3.5 : 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (lurus ? 2 : 14) * mir, y - h * .55, x + (lurus ? 1 : 6) * mir, y - h); g.stroke(); const tx = x + (lurus ? 1 : 6) * mir, ty = y - h; for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .38, L = (lurus ? 28 : 44) + r() * 10, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .55 + Math.abs(k - 4) * 6; g.strokeStyle = k % 2 ? '#3f8a3e' : '#4f9a48'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo((tx + ex) / 2, ey - 16, ex, ey); g.stroke() } g.fillStyle = '#6a5a2a'; g.beginPath(); g.arc(tx, ty + 4, 5, 0, 7); g.fill(); A.bayangTitik(i, j, 70) };
  A.beringin = (i, j, wd = '#3f8a3e', wg = '#2f6b34') => { const [x, y] = NP(i, j); A.bayangTitik(i, j, 120, 30); g.fillStyle = '#6a4a30'; g.fillRect(x - 6, y - 52, 12, 52); for (let k = 0; k < 5; k++) A.garis([[x - 28 + k * 14, y - 46], [x - 30 + k * 15, y - 3]], 1.3, 'rgba(90,60,40,.7)'); const daun = [[0, -86, 44], [-33, -66, 33], [33, -68, 34], [-16, -102, 31], [20, -103, 30], [0, -58, 36]]; for (const [dx, dy, rr] of daun) { g.fillStyle = wg; g.beginPath(); g.arc(x + dx, y + dy, rr, 0, 7); g.fill() } for (const [dx, dy, rr] of daun) { g.fillStyle = wd; g.beginPath(); g.arc(x + dx - rr * .18, y + dy - rr * .2, rr * .78, 0, 7); g.fill(); g.fillStyle = 'rgba(160,210,110,.4)'; g.beginPath(); g.arc(x + dx - rr * .35, y + dy - rr * .4, rr * .4, 0, 7); g.fill() } };
  A.bulat = (i, j, rr, c1, c2, batang = 40, buah) => { const [x, y] = NP(i, j); A.bayangTitik(i, j, batang + rr, rr * .5); g.fillStyle = '#6a4a30'; g.fillRect(x - 3.5, y - batang, 7, batang); for (const [dx, dy, k] of [[0, 0, 1], [-rr * .5, rr * .3, .7], [rr * .5, rr * .25, .72]]) { g.fillStyle = c2; g.beginPath(); g.arc(x + dx, y - batang - rr * .6 + dy, rr * k, 0, 7); g.fill(); g.fillStyle = c1; g.beginPath(); g.arc(x + dx - rr * .18 * k, y - batang - rr * .6 + dy - rr * .2 * k, rr * k * .74, 0, 7); g.fill() } if (buah) for (let k = 0; k < 9; k++) { const a = r() * 7, d = r() * rr * .9; g.fillStyle = buah; g.beginPath(); g.arc(x + Math.cos(a) * d, y - batang - rr * .55 + Math.sin(a) * d * .8, 3.2, 0, 7); g.fill() } };
  A.cemara = (i, j, h = 150) => { const [x, y] = NP(i, j); A.bayangTitik(i, j, h * .8, 8); g.fillStyle = '#5a4a30'; g.fillRect(x - 2.5, y - 14, 5, 14); const gr = g.createLinearGradient(x - 14, 0, x + 14, 0); gr.addColorStop(0, '#3f7a44'); gr.addColorStop(1, '#1f4a2a'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - h); g.bezierCurveTo(x + 17, y - h * .6, x + 15, y - 30, x + 4, y - 10); g.lineTo(x - 4, y - 10); g.bezierCurveTo(x - 15, y - 30, x - 17, y - h * .6, x, y - h); g.fill() };
  A.kurma = (i, j, h = 140) => { const [x, y] = NP(i, j); g.strokeStyle = '#8a6a48'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - h); g.stroke(); for (let q = 8; q < h; q += 8) A.garis([[x - 3, y - q], [x + 4, y - q - 3]], 1.2, 'rgba(70,50,30,.45)'); for (let k = 0; k < 11; k++) { const a = -Math.PI / 2 + (k - 5) * .34, L = 40 + r() * 8, ex = x + 2 + Math.cos(a) * L, ey = y - h + Math.sin(a) * L * .5 + Math.abs(k - 5) * 7; g.strokeStyle = k % 2 ? '#5a8a3e' : '#6a9a48'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 2, y - h); g.quadraticCurveTo((x + ex) / 2, ey - 18, ex, ey + 6); g.stroke() } g.fillStyle = '#c9782a'; for (const d of [-6, 5]) { g.beginPath(); g.arc(x + d, y - h + 10, 4, 0, 7); g.fill() } A.bayangTitik(i, j, 80) };
  A.pisang = (i, j) => { const [x, y] = NP(i, j); g.strokeStyle = '#7a9a4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 40); g.stroke(); for (let k = 0; k < 5; k++) { const a = -2.6 + k * .55; g.fillStyle = k % 2 ? '#5aa850' : '#6ab858'; g.beginPath(); g.ellipse(x + Math.cos(a) * 18, y - 44 + Math.sin(a) * 14, 22, 7, a, 0, 7); g.fill() } };
  A.semak = (i, j, rr = 9, c = '#4f9a48') => { const [x, y] = NP(i, j); g.fillStyle = nWarna(c, -.2); g.beginPath(); g.arc(x, y - rr * .5, rr, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x - rr * .25, y - rr * .7, rr * .7, 0, 7); g.fill() };
  A.air = (pts, c1 = '#7cc4dc', c2 = '#3f8ab0') => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), gr = g.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); gr.addColorStop(0, c1); gr.addColorStop(1, c2); A.poly(pts, gr) };
  return A;
}

/* ---------- empat gaya ---------- */
const GAYA = {};
GAYA.jawa = {
  nama: 'Jawa', sub: 'Masjid tumpang, menara bata, joglo', rumput: ['#8cc463', '#86bd5e', '#92c869'], alun: '#ead6a6', jalan: '#d9c49a', tanah: ['#9a7448', '#7a5a38'],
  label: { masjid: 'Masjid tumpang tiga', menara: 'Menara jaga · bata', rumah: 'Rumah santri · joglo', asrama: 'Asrama · limasan', benteng: 'Benteng · bata merah', lumbung: 'Lumbung padi', gapura: 'Gapura paduraksa', pohonBesar: 'Beringin', pohon: 'Kelapa', kolam: 'Kolam teratai', ladang: 'Sawah terasering' },
  masjid(A) {
    A.bayang(.3, .3, 4.4, 4.4, 230); A.kotak(.3, .3, 4.4, 4.4, 0, 10, '#c9b896');
    A.kotak(.7, .7, 3.1, 3.1, 10, 46, '#fbf6ec');
    for (let k = 0; k < 3; k++) { const a = 1 + k * .9; A.lengJ(a, a + .45, 3.8, 12, 26, A.jd); A.lampu(a + .22, 3.8, 26, 30); A.lengI(a, a + .45, 3.8, 12, 24, A.jd2) }
    for (const [a, b] of [[.8, 4], [2.25, 4], [3.7, 4], [.8, 4.75], [3.7, 4.75]]) A.tiang(a, b, 10, 34);
    A.limas(2.25, 2.25, 56, 2.45, 2.45, 34, '#5a4038', 1.35, 1.35); A.kotak(.95, .95, 2.6, 2.6, 90, 9, '#efe6d4');
    A.limas(2.25, 2.25, 99, 1.65, 1.65, 30, '#5a4038', .8, .8); A.kotak(1.5, 1.5, 1.5, 1.5, 129, 8, '#efe6d4'); A.limas(2.25, 2.25, 137, 1.05, 1.05, 50, '#5a4038');
    const [mx, my] = NP(2.25, 2.25, 187), g = A.g; g.fillStyle = '#e2a93a'; g.beginPath(); g.ellipse(mx, my, 7, 4, 0, 0, 7); g.fill(); g.fillRect(mx - 3, my - 14, 6, 12); g.beginPath(); g.arc(mx, my - 18, 5, 0, 7); g.fill();
    A.limas(2.25, 4.35, 44, 2.1, .65, 16, '#6a4a3e', 1.3, 0); A.lentera(4.85, 4.85);
  },
  menara(A) { A.bayang(.25, .25, 1.5, 1.5, 230); A.kotak(.1, .1, 1.8, 1.8, 0, 14, '#a8493a'); A.kotak(.25, .25, 1.5, 1.5, 14, 150, '#b5553c'); for (const z of [40, 78, 116, 150]) A.kotak(.2, .2, 1.6, 1.6, z, 6, '#8f3f2c'); for (const z of [52, 90, 126]) { A.lengJ(.6, 1.3, 1.75, z, 18, '#7a3426'); A.lengI(.6, 1.3, 1.75, z, 18, '#6a2e22') } for (const [a, b] of [[.35, .35], [1.65, .35], [.35, 1.65], [1.65, 1.65]]) A.tiang(a, b, 164, 26, '#6a4a30'); A.limas(1, 1, 190, 1.05, 1.05, 30, '#4a3a34'); A.lampu(1, 1, 176, 36); const [x, y] = NP(1, 1, 220); A.g.fillStyle = '#e2a93a'; A.g.beginPath(); A.g.arc(x, y - 4, 4, 0, 7); A.g.fill() },
  rumah(A) { A.bayang(.3, .25, 2.4, 1.5, 80); A.kotak(.2, .15, 2.6, 1.7, 0, 6, '#bba886'); A.kotak(.3, .25, 2.4, 1.5, 6, 30, '#c99a5e', { kiri: '#d6a868', kanan: '#a87a48' }); const [dx, dy] = NP(1.5, 1.75, 6); A.g.fillStyle = A.jd; A.g.fillRect(dx - 7, dy - 26, 14, 24); A.lampu(1.5, 1.75, 18, 26); A.limas(1.5, 1, 36, 1.55, 1.1, 14, '#c0643e', .95, .5); A.limas(1.5, 1, 50, .95, .5, 30, '#a8522e', .35, 0) },
  lumbung(A) { A.bayang(.5, .5, 1, 1, 90); for (const [a, b] of [[.55, .55], [1.4, .55], [.55, 1.4], [1.4, 1.4]]) A.tiang(a, b, 0, 22, '#6a4a30'); A.kotak(.45, .45, 1.1, 1.1, 22, 24, '#b08350'); A.limas(1, 1, 46, .85, .85, 44, '#c9a35a', 0, 0, false); for (let k = 0; k < 6; k++) A.garis([NP(1, 1, 90), NP(.15 + k * .34, 1.85, 46)], 1, 'rgba(120,90,40,.4)') },
  gapura(A) { const i = .3, j = .25; A.bayang(i, j, 1.4, .5, 150); for (const a of [i, i + 1.05]) { A.kotak(a, j, .35, .5, 0, 74, '#b5553c'); A.kotak(a - .05, j - .05, .45, .6, 74, 8, '#8f3f2c') } A.kotak(i, j, 1.4, .5, 82, 26, '#b5553c'); A.kotak(i - .08, j - .06, 1.56, .62, 108, 7, '#8f3f2c'); A.kotak(i + .15, j + .05, 1.1, .4, 115, 16, '#b5553c'); A.kotak(i + .35, j + .1, .7, .3, 131, 14, '#a8493a'); A.kotak(i + .52, j + .14, .36, .22, 145, 14, '#8f3f2c') },
  pohonBesar(A) { A.kotak(.3, .3, 1.4, 1.4, 0, 5, '#b9a888', { tanpaAtas: true }); A.beringin(1, 1) },
  pohon(A) { A.kelapa(.5, .5, 140, A.r() < .5 ? 1 : -1) },
  kolam(A) { const [x, y] = NP(2, 1.5), g = A.g; g.fillStyle = '#d9c49a'; g.beginPath(); g.ellipse(x, y, 118, 58, 0, 0, 7); g.fill(); const gr = g.createRadialGradient(x, y, 10, x, y, 110); gr.addColorStop(0, '#7cc4dc'); gr.addColorStop(1, '#3f8ab0'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 108, 51, 0, 0, 7); g.fill(); for (let k = 0; k < 9; k++) { const lx = x - 70 + A.r() * 140, ly = y - 26 + A.r() * 52; if (((lx - x) / 96) ** 2 + ((ly - y) / 44) ** 2 > 1) continue; g.fillStyle = '#4f9a48'; g.beginPath(); g.ellipse(lx, ly, 11, 5, 0, .4, 6.1); g.lineTo(lx, ly); g.fill(); if (k % 3 === 0) { g.fillStyle = '#f4a6b8'; g.beginPath(); g.arc(lx + 2, ly - 3, 3.4, 0, 7); g.fill() } } },
  ladang(A) { for (let q = 0; q < 4; q++) { const z = 26 - q * 8, j0 = q; A.kotak(.1, j0, 3.8, 1, 0, z, '#8a6a42', { atas: q % 2 ? '#b9cf62' : '#a9c95a' }); for (let k = 0; k < 7; k++) A.garis([NP(.4 + k * .52, j0 + .1, z), NP(.4 + k * .52, j0 + .9, z)], 1.2, 'rgba(80,120,40,.45)'); const [wx, wy] = NP(2, j0 + .5, z); A.g.fillStyle = 'rgba(200,235,255,.35)'; A.g.beginPath(); A.g.ellipse(wx, wy, 40, 6, -.46, 0, 7); A.g.fill() } },
};
GAYA.minang = {
  nama: 'Minangkabau', sub: 'Atap gonjong, rumah gadang, rangkiang', rumput: ['#7fbf5a', '#78b854', '#86c662'], alun: '#a9cf7a', jalan: '#c9b48a', tanah: ['#8a6440', '#6a4a30'],
  label: { masjid: 'Masjid atap gonjong', menara: 'Menara jaga · tabuh', rumah: 'Rumah santri · gadang', asrama: 'Asrama · surau', benteng: 'Benteng · kubu kayu', lumbung: 'Rangkiang', gapura: 'Gerbang gonjong', pohonBesar: 'Beringin', pohon: 'Pinang', kolam: 'Tabek ikan', ladang: 'Sawah lereng' },
  masjid(A) {
    A.bayang(.3, .3, 4.4, 4.4, 220); A.kotak(.3, .3, 4.4, 4.4, 0, 10, '#8a7a62'); A.kotak(.75, .75, 3.5, 3.5, 10, 40, '#6a3a26', { kiri: '#7a4630', kanan: '#552e1e' });
    A.ukiran(.75, 4.25, 4.25, 40, 10); A.ukiranI(.75, 4.25, 4.25, 40, 10);
    for (let k = 0; k < 3; k++) { const a = 1.2 + k * 1; A.lengJ(a, a + .45, 4.25, 14, 20, A.jd); A.lampu(a + .22, 4.25, 24, 28); A.lengI(a, a + .45, 4.25, 14, 20, A.jd2) }
    A.limas(2.5, 2.5, 50, 2.6, 2.6, 30, '#3a2e2a', 1.55, 1.55); A.kotak(1.2, 1.2, 2.6, 2.6, 80, 8, '#6a3a26'); A.ukiran(1.2, 3.8, 3.8, 82, 6);
    A.limas(2.5, 2.5, 88, 1.75, 1.75, 26, '#3a2e2a', 1, 1); A.kotak(1.6, 1.6, 1.8, 1.8, 114, 8, '#6a3a26');
    A.gonjong(1.55, 2.05, 1.9, .9, 122, 30, 40, '#3a2e2a'); const [x, y] = NP(2.5, 2.5, 172); A.g.fillStyle = '#e2a93a'; A.g.beginPath(); A.g.arc(x, y, 4, 0, 7); A.g.fill();
  },
  menara(A) { A.bayang(.4, .4, 1.2, 1.2, 210); A.kotak(.3, .3, 1.4, 1.4, 0, 16, '#8a7a62'); for (const [a, b] of [[.45, .45], [1.55, .45], [.45, 1.55], [1.55, 1.55]]) A.tiang(a, b, 16, 120, '#5a3420', .14); for (const z of [50, 90]) A.kotak(.4, .4, 1.2, 1.2, z, 5, '#6a3a26'); A.kotak(.4, .4, 1.2, 1.2, 136, 22, '#6a3a26'); A.ukiran(.4, 1.6, 1.6, 140, 10); A.ukiranI(.4, 1.6, 1.6, 140, 10); const [x, y] = NP(1, 1, 120), g = A.g; g.fillStyle = '#8a4a2a'; g.beginPath(); g.ellipse(x, y, 13, 9, 0, 0, 7); g.fill(); g.fillStyle = '#e8d2a8'; g.beginPath(); g.ellipse(x - 9, y, 4, 8, 0, 0, 7); g.fill(); A.gonjong(.35, .7, 1.3, .6, 158, 30, 34, '#3a2e2a'); A.lampu(1, 1, 120, 34) },
  rumah(A) { A.bayang(.25, .3, 2.5, 1.4, 100); for (let k = 0; k < 4; k++) for (const b of [.35, 1.6]) A.tiang(.35 + k * .77, b, 0, 20, '#4a2e1e', .12); A.kotak(.25, .3, 2.5, 1.4, 20, 30, '#6a3a26', { kiri: '#7a4630', kanan: '#552e1e' }); A.ukiran(.25, 2.75, 1.7, 22, 9); A.ukiran(.25, 2.75, 1.7, 42, 8); for (let k = 0; k < 4; k++) { const [x, y] = NP(.55 + k * .6, 1.7, 28); A.g.fillStyle = A.jd; A.g.fillRect(x - 5, y - 13, 10, 11); A.lampu(.55 + k * .6, 1.7, 34, 18) } A.ukiranI(.3, 1.7, 2.75, 24, 9); A.gonjong(.25, .3, 1.15, 1.4, 50, 34, 34, '#3a2e2a'); A.gonjong(1.6, .3, 1.15, 1.4, 50, 34, 34, '#3a2e2a') },
  lumbung(A) { A.bayang(.55, .55, .9, .9, 120); for (const [a, b] of [[.6, .6], [1.35, .6], [.6, 1.35], [1.35, 1.35]]) A.tiang(a, b, 0, 26, '#4a2e1e', .1); A.kotak(.5, .5, 1, 1, 26, 34, '#6a3a26', { kiri: '#7a4630', kanan: '#552e1e' }); A.ukiran(.5, 1.5, 1.5, 30, 10); A.ukiranI(.5, 1.5, 1.5, 30, 10); A.gonjong(.5, .5, 1, 1, 60, 36, 30, '#3a2e2a') },
  gapura(A) { A.bayang(.3, .3, 1.4, .4, 120); for (const a of [.3, 1.5]) A.kotak(a, .3, .2, .4, 0, 70, '#5a3420'); A.kotak(.25, .28, 1.5, .44, 70, 14, '#6a3a26'); A.ukiran(.25, 1.75, .72, 72, 10); A.gonjong(.3, .3, 1.4, .4, 84, 26, 34, '#3a2e2a') },
  pohonBesar(A) { A.kotak(.3, .3, 1.4, 1.4, 0, 5, '#9a8a6a', { tanpaAtas: true }); A.beringin(1, 1, '#3a8a40', '#276030') },
  pohon(A) { A.kelapa(.5, .5, 160, 1, 1) },
  kolam(A) { A.kotak(.2, .2, 3.6, 2.6, 0, 6, '#8a6a42', { tanpaAtas: true }); A.air([NP(.3, .3, 4), NP(3.7, .3, 4), NP(3.7, 2.7, 4), NP(.3, 2.7, 4)], '#6fb8c8', '#2f7a90'); for (let k = 0; k < 6; k++) { const [x, y] = NP(.8 + A.r() * 2.4, .7 + A.r() * 1.6, 4); A.g.fillStyle = '#ff8a4a'; A.g.beginPath(); A.g.ellipse(x, y, 5, 2.4, A.r(), 0, 7); A.g.fill() } for (const [a, b] of [[3, 2.2], [3.6, 2.2], [3, 2.8], [3.6, 2.8]]) A.tiang(a, b, 0, 22, '#5a3420'); A.kotak(2.9, 2.1, .8, .8, 22, 4, '#7a4630'); A.limas(3.3, 2.5, 26, .55, .55, 22, '#c9a35a', 0, 0, false) },
  ladang(A) { for (let q = 0; q < 4; q++) { const z = 30 - q * 9; A.kotak(.1, q, 3.8, 1, 0, z, '#7a5a38', { atas: q % 2 ? '#9fcf62' : '#8cc45a' }); for (let k = 0; k < 7; k++) A.garis([NP(.4 + k * .52, q + .15, z), NP(.4 + k * .52, q + .85, z)], 1.2, 'rgba(50,110,40,.5)') } },
};
GAYA.utsmani = {
  nama: 'Turki Utsmani', sub: 'Kubah besar, menara pensil, rumah kayu', rumput: ['#94c46a', '#8dbd64', '#9acb70'], alun: '#cfcac0', jalan: '#bdb6aa', tanah: ['#8a7a68', '#6a5c4e'],
  label: { masjid: 'Masjid kubah', menara: 'Menara jaga · Galata', rumah: 'Rumah santri · kayu', asrama: 'Asrama · medrese', benteng: 'Benteng · hisar batu', lumbung: 'Şadırvan (tempat wudhu)', gapura: 'Gerbang kubah', pohonBesar: 'Pohon platanus', pohon: 'Cemara', kolam: 'Kolam marmer', ladang: 'Kebun tulip' },
  masjid(A) {
    A.bayang(.3, .3, 4.4, 4.4, 220); A.kotak(.2, .2, 4.6, 4.6, 0, 8, '#d9d2c4'); A.kotak(.6, .5, 3.8, 3, 8, 54, '#efe6d6');
    for (let k = 0; k < 4; k++) { const a = .9 + k * .85; A.lengJ(a, a + .4, 3.5, 14, 18, A.jd); A.lengJ(a, a + .4, 3.5, 38, 12, A.jd); A.lampu(a + .2, 3.5, 24, 24); A.lengI(a - .2, a + .2, 4.4, 14, 16, A.jd2) }
    A.silinder(2.5, 2, 62, 34, 14, '#e6dccb'); A.kubah(2.5, 2, 76, 44, '#9aa3ad');
    for (const [a, b] of [[.95, .85], [4.05, .85], [.95, 3.15], [4.05, 3.15]]) { A.silinder(a, b, 62, 9, 8, '#e6dccb'); A.kubah(a, b, 70, 10, '#9aa3ad', false) }
    A.kotak(.6, 3.6, 3.8, 1, 8, 30, '#efe6d6'); for (let k = 0; k < 4; k++) A.lengJ(.75 + k * .92, 1.4 + k * .92, 4.6, 8, 20, nWarna('#efe6d6', -.35)); for (let k = 0; k < 3; k++) A.kubah(1.25 + k * 1.25, 4.1, 38, 12, '#9aa3ad', false);
    for (const [a, b] of [[.35, 4.65], [4.65, 4.65]]) { A.silinder(a, b, 8, 9, 6, '#d9d2c4'); A.silinder(a, b, 14, 6.5, 150, '#f2ebdd'); for (const z of [100, 140]) A.silinder(a, b, z, 9, 4, '#e2dacb'); A.kerucut(a, b, 164, 7, 38, '#8a939e'); const [x, y] = NP(a, b, 202); A.g.fillStyle = '#e2a93a'; A.g.fillRect(x - 1, y - 10, 2, 10); A.lampu(a, b, 142, 22) }
  },
  menara(A) { A.bayang(.4, .4, 1.2, 1.2, 200); A.silinder(1, 1, 0, 32, 20, '#cfc6b4'); A.silinder(1, 1, 20, 28, 120, '#e2d8c4'); for (const z of [52, 92]) { A.silinder(1, 1, z, 29, 4, '#cfc6b4'); for (const dx of [-.3, .05]) { const [x, y] = NP(1 + dx, 1 + .6, z + 12); A.g.fillStyle = A.jd; A.g.beginPath(); A.g.ellipse(x, y, 3, 7, 0, 0, 7); A.g.fill() } } A.silinder(1, 1, 140, 34, 6, '#cfc6b4'); A.silinder(1, 1, 146, 26, 18, '#e2d8c4'); A.kerucut(1, 1, 164, 30, 50, '#8a939e'); A.lampu(1, 1.6, 150, 34) },
  rumah(A) { A.bayang(.3, .3, 2.4, 1.4, 90); A.kotak(.3, .3, 2.4, 1.4, 0, 26, '#c8bca4'); A.kotak(.25, .25, 2.55, 1.6, 26, 32, '#f4efe6'); for (let k = 0; k <= 5; k++) A.garis([NP(.25 + k * .51, 1.85, 26), NP(.25 + k * .51, 1.85, 58)], 2, '#6a4a30'); A.garis([NP(.25, 1.85, 42), NP(2.8, 1.85, 42)], 1.6, '#6a4a30'); for (let k = 0; k < 5; k++) { const [x, y] = NP(.5 + k * .51, 1.85, 30); A.g.fillStyle = A.jd; A.g.fillRect(x - 6, y - 10, 9, 10); A.lampu(.5 + k * .51, 1.85, 36, 16) } const [dx, dy] = NP(1.5, 1.7, 0); A.g.fillStyle = '#5a3a26'; A.g.fillRect(dx - 7, dy - 20, 14, 20); A.limas(1.52, 1.05, 58, 1.6, 1.05, 22, '#b8543c', .9, .3) },
  lumbung(A) { A.bayang(.4, .4, 1.2, 1.2, 70); A.silinder(1, 1, 0, 34, 12, '#e8e2d6'); const g = A.g, [x, y] = NP(1, 1, 12); g.fillStyle = '#6fb8d0'; g.beginPath(); g.ellipse(x, y, 28, 14, 0, 0, 7); g.fill(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, px = x + Math.cos(a) * 30, py = y + Math.sin(a) * 15; g.fillStyle = Math.sin(a) > 0 ? '#e8e2d6' : '#cfc6b4'; g.fillRect(px - 2.5, py - 46, 5, 46) } A.kerucut(1, 1, 58, 42, 12, '#8a939e'); A.kubah(1, 1, 70, 20, '#9aa3ad') },
  gapura(A) { A.bayang(.25, .25, 1.5, .5, 110); A.kotak(.25, .25, 1.5, .5, 0, 82, '#e2d8c4'); A.lengJ(.65, 1.35, .75, 0, 46, nWarna('#e2d8c4', -.45)); for (let k = 0; k < 5; k++) A.kotak(.27 + k * .3, .27, .18, .46, 82, 8, '#cfc6b4'); A.silinder(1, .5, 90, 14, 6, '#e2d8c4'); A.kubah(1, .5, 96, 16, '#9aa3ad') },
  pohonBesar(A) { A.bulat(1, 1, 46, '#7ab05a', '#4f8a40', 46) },
  pohon(A) { A.cemara(.5, .5, 160) },
  kolam(A) { A.kotak(.2, .3, 3.6, 2.4, 0, 8, '#f2ede2'); A.air([NP(.45, .55, 8), NP(3.55, .55, 8), NP(3.55, 2.45, 8), NP(.45, 2.45, 8)], '#8fd0e4', '#4f9ab8'); A.silinder(2, 1.5, 8, 14, 12, '#f2ede2'); const [x, y] = NP(2, 1.5, 20), g = A.g; g.strokeStyle = 'rgba(230,248,255,.9)'; g.lineWidth = 2; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * 10, y - 30, x + d * 18, y - 4); g.stroke() } },
  ladang(A) { A.kotak(0, 0, 4, 4, 0, 4, '#5a4a36'); const cs = ['#e0404a', '#f4c430', '#f6f0e8', '#c8306a']; for (let q = 0; q < 7; q++) for (let k = 0; k < 9; k++) { const [x, y] = NP(.3 + k * .42, .35 + q * .52, 4); A.g.fillStyle = '#4f8a40'; A.g.fillRect(x - .8, y - 8, 1.6, 8); A.g.fillStyle = cs[q % 4]; A.g.beginPath(); A.g.ellipse(x, y - 10, 3, 4, 0, 0, 7); A.g.fill() } for (let k = 0; k < 9; k++) A.semak(.1 + k * .48, 3.95, 6, '#3f7a3e') },
};
GAYA.andalusia = {
  nama: 'Andalusia', sub: 'Atap hijau, menara persegi, rumah putih', rumput: ['#b9b26e', '#b2aa66', '#c0b874'], alun: '#c98a62', jalan: '#dcc79a', tanah: ['#a07a50', '#7a5a38'],
  label: { masjid: 'Masjid Maghribi', menara: 'Menara jaga · torre', rumah: 'Rumah santri · putih', asrama: 'Asrama · berarkade', benteng: 'Benteng · alcazaba', lumbung: 'Kincir air (noria)', gapura: 'Gerbang tapal kuda', pohonBesar: 'Pohon jeruk', pohon: 'Kurma', kolam: 'Kolam taman', ladang: 'Kebun zaitun' },
  masjid(A) {
    A.bayang(.3, .3, 4.4, 4.4, 230); A.bayang(0, 0, .8, .8, 200); A.kotak(.2, .2, 4.6, 4.6, 0, 6, '#d8c8a8');
    A.kotak(0, 0, .8, .8, 0, 192, '#d9a56a'); for (const z of [70, 120, 160]) { A.garis([NP(.1, .8, z), NP(.4, .8, z - 18), NP(.7, .8, z)], 2, 'rgba(120,70,30,.5)'); A.garis([NP(.8, .1, z), NP(.8, .4, z - 18), NP(.8, .7, z)], 2, 'rgba(100,60,20,.5)') } A.tapalJ(.2, .6, .8, 140, 14, A.jd);
    A.kotak(0.15, 0.15, .5, .5, 192, 22, '#d9a56a'); A.limas(.4, .4, 214, .3, .3, 14, '#2f7a5a', 0, 0, false); const [x, y] = NP(.4, .4, 228); A.g.fillStyle = '#e2a93a'; for (const k of [0, 7, 13]) { A.g.beginPath(); A.g.arc(x, y - k, 3.2 - k * .1, 0, 7); A.g.fill() } A.lampu(.4, .8, 150, 30);
    A.kotak(.4, .3, 3.8, 3, 6, 44, '#f2e3c6');
    for (let k = 0; k < 4; k++) { const a = .7 + k * .85; A.tapalJ(a, a + .45, 3.3, 10, 22, A.jd); A.lampu(a + .22, 3.3, 20, 24); A.tapalI(a - .3, a + .1, 4.2, 10, 20, A.jd2) }
    A.limas(2.3, 1.05, 50, 1.95, .8, 22, '#2f7a5a', 1.3, 0); A.limas(2.3, 2.55, 50, 1.95, .8, 22, '#2f7a5a', 1.3, 0);
    A.kotak(.4, 3.4, 3.8, .2, 6, 18, '#f2e3c6'); A.kotak(4.05, 3.4, .15, 1.4, 6, 18, '#f2e3c6'); A.kotak(.4, 4.6, 3.8, .2, 6, 18, '#f2e3c6'); A.silinder(2.2, 4.1, 6, 14, 8, '#e8dcc2'); const [fx, fy] = NP(2.2, 4.1, 14); A.g.fillStyle = '#6fb8d0'; A.g.beginPath(); A.g.ellipse(fx, fy, 11, 5.5, 0, 0, 7); A.g.fill(); A.bulat(1.1, 4.1, 13, '#3f7a3e', '#2a5a2e', 16, '#f08a2a'); A.bulat(3.4, 4.1, 13, '#3f7a3e', '#2a5a2e', 16, '#f08a2a');

  },
  menara(A) { A.bayang(.3, .3, 1.4, 1.4, 200); A.kotak(.3, .3, 1.4, 1.4, 0, 160, '#d4a36c'); for (let k = 0; k < 4; k++) { A.kotak(.3 + k * .38, 1.5, .2, .2, 160, 12, '#d4a36c'); A.kotak(1.5, .3 + k * .38, .2, .2, 160, 12, '#c49360') } for (const z of [50, 100]) { const [x, y] = NP(1, 1.7, z); A.g.fillStyle = A.jd; A.g.fillRect(x - 2, y - 14, 4, 14); A.lampu(1, 1.7, z + 6, 18) } A.tapalJ(.75, 1.25, 1.7, 0, 32, '#5a3a26'); A.garis([NP(.3, 1.7, 130), NP(1.7, 1.7, 130), NP(1.7, .3, 130)], 3, 'rgba(160,90,40,.5)') },
  rumah(A) { A.bayang(.25, .25, 2.5, 1.5, 70); A.kotak(.25, .25, 2.5, 1.5, 0, 30, '#f7f3ea'); A.kotak(.25, .25, 1.4, 1.5, 30, 26, '#f7f3ea'); A.kotak(1.65, .25, 1.1, 1.5, 30, 4, '#f0ebe0'); const g = A.g; for (const [a, z] of [[.6, 10], [2.1, 10], [.8, 38]]) { const [x, y] = NP(a, 1.75, z); g.fillStyle = mlmBiru(A.mode); g.fillRect(x - 6, y - 12, 10, 12); A.lampu(a, 1.75, z + 6, 16) } const [dx, dy] = NP(1.4, 1.75, 0); g.fillStyle = '#2f5a9a'; g.fillRect(dx - 7, dy - 22, 14, 22); A.limas(1.4, 1.85, 24, .45, .15, 6, '#c0643e', .3, 0, false); for (const a of [1.9, 2.4]) { const [x, y] = NP(a, 1.6, 34); g.fillStyle = '#b8543c'; g.fillRect(x - 4, y - 6, 8, 6); g.fillStyle = '#e0404a'; g.beginPath(); g.arc(x, y - 9, 5, 0, 7); g.fill(); g.fillStyle = '#4f8a40'; g.beginPath(); g.arc(x - 3, y - 7, 2.5, 0, 7); g.fill() } },
  lumbung(A) { A.bayang(.2, .9, 1.6, .3, 90); A.kotak(.1, 1.3, 1.8, .5, 0, 10, '#c9a878'); A.air([NP(.15, 1.4, 10), NP(1.85, 1.4, 10), NP(1.85, 1.7, 10), NP(.15, 1.7, 10)]); const g = A.g, R = .8, cx = 1, cj = 1, cz = 70, pts = []; for (let k = 0; k <= 32; k++) { const t = k / 32 * Math.PI * 2; pts.push(NP(cx + Math.cos(t) * R, cj, cz + Math.sin(t) * R * 40 / .8 * .8)) } g.strokeStyle = '#6a4a30'; g.lineWidth = 5; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); const [x0, y0] = NP(cx, cj, cz); for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(...NP(cx + Math.cos(t) * R, cj, cz + Math.sin(t) * 40)); g.stroke(); const [bx, by] = NP(cx + Math.cos(t) * R, cj, cz + Math.sin(t) * 40); g.fillStyle = '#8a6a48'; g.fillRect(bx - 3, by - 3, 6, 6) } A.kotak(.85, .9, .3, .2, 0, 70, '#b08a5a'); A.kotak(.85, 1.1, .3, .2, 0, 70, '#9a7448') },
  gapura(A) { A.bayang(.2, .25, 1.6, .5, 130); A.kotak(.2, .25, 1.6, .5, 0, 100, '#d4a36c'); A.tapalJ(.55, 1.45, .75, 0, 54, '#4a2e1e'); A.garis([NP(.45, .75, 78), NP(1.55, .75, 78)], 3, '#2f7a5a'); for (let k = 0; k < 5; k++) A.kotak(.2 + k * .34, .25, .2, .5, 100, 12, '#d4a36c') },
  pohonBesar(A) { A.kotak(.35, .35, 1.3, 1.3, 0, 6, '#c98a62', { tanpaAtas: true }); A.bulat(1, 1, 40, '#3f7a3e', '#2a5a2e', 34, '#f08a2a') },
  pohon(A) { A.kurma(.5, .5, 150) },
  kolam(A) { A.kotak(.2, .5, 3.6, 2, 0, 6, '#efe6d2'); A.air([NP(.4, 1, 6), NP(3.6, 1, 6), NP(3.6, 2, 6), NP(.4, 2, 6)], '#8fd0e4', '#3f8ab0'); for (let k = 0; k < 8; k++) { A.semak(.35 + k * .46, .7, 7, '#3f7a3e'); A.semak(.35 + k * .46, 2.35, 7, '#3f7a3e') } A.silinder(3.75, 1.5, 6, 10, 10, '#efe6d2') },
  ladang(A) { A.kotak(0, 0, 4, 4, 0, 4, '#b8935a'); for (let q = 0; q < 4; q++) for (let k = 0; k < 4; k++) A.bulat(.5 + k * .95, .5 + q * .95, 11, '#9aaa78', '#6f7f58', 12) },
};

/* ---------- Asrama & Benteng (bangunan komplek juz) ---------- */
GAYA.jawa.asrama = A => {
  A.bayang(.2, .2, 2.6, 1.6, 120); A.kotak(.1, .1, 2.8, 1.8, 0, 8, '#bba886'); A.kotak(.25, .25, 2.5, 1.5, 8, 32, '#f4ead6');
  for (let k = 0; k < 4; k++) { const a = .45 + k * .55; A.jendela(a, a + .28, 1.75, 15, 16, A.jd); A.lampu(a + .14, 1.75, 22, 20) }
  for (let k = 0; k < 2; k++) { const b = .5 + k * .6; A.jendelaI(b, b + .3, 2.75, 15, 16, A.jd2) }
  A.kotak(.12, .12, 2.76, 1.76, 40, 5, '#8a5a36'); A.kotak(.35, .35, 2.3, 1.3, 45, 27, '#e0c494', { kiri: '#e8cc9a', kanan: '#b8925e' });
  for (let k = 0; k < 4; k++) { const a = .55 + k * .5; A.jendela(a, a + .24, 1.65, 51, 13, A.jd); A.lampu(a + .12, 1.65, 57, 16) }
  for (let k = 0; k <= 5; k++) A.tiang(.18 + k * .53, 1.84, 45, 11, '#7a4a2a', .05); A.garis([NP(.15, 1.84, 55), NP(2.84, 1.84, 55), NP(2.84, .15, 55)], 1.8, '#7a4a2a');
  A.limas(1.5, 1, 72, 1.62, 1.08, 38, '#6a4a3e', .8, .25);
};
GAYA.jawa.benteng = A => {
  const c = '#b5553c', tt = '#8f3f2c', dinding = (a, b, w, d) => { A.kotak(a, b, w, d, 6, 34, c); A.kotak(a - .03, b - .03, w + .06, d + .06, 40, 4, tt) };
  const sudut = (a, b) => { A.kotak(a - .26, b - .26, .52, .52, 6, 48, '#a8493a'); A.kotak(a - .31, b - .31, .62, .62, 54, 5, tt); A.limas(a, b, 59, .3, .3, 20, '#5a4038') };
  A.bayang(.15, .15, 2.7, 2.7, 110); A.kotak(.05, .05, 2.9, 2.9, 0, 6, '#a89070');
  dinding(.3, .3, 2.4, .2); dinding(.3, .3, .2, 2.4); sudut(.35, .35);
  A.kotak(1, 1, 1, 1, 6, 50, '#c4664a'); A.lengJ(1.3, 1.7, 2, 10, 22, A.jd); A.lampu(1.5, 2, 20, 24);
  A.limas(1.5, 1.5, 56, .78, .78, 18, '#5a4038', .35, .35); A.kotak(1.2, 1.2, .6, .6, 74, 6, '#efe6d4'); A.limas(1.5, 1.5, 80, .45, .45, 28, '#5a4038');
  sudut(.35, 2.65); sudut(2.65, .35); dinding(2.5, .3, .2, 2.4); dinding(.3, 2.5, 2.4, .2);
  A.lengJ(1.2, 1.8, 2.7, 6, 24, '#3a2a20'); A.kotak(1.05, 2.42, .9, .36, 40, 12, c); A.kotak(1.2, 2.47, .6, .26, 52, 10, tt); A.lentera(1, 2.95); sudut(2.65, 2.65);
};
GAYA.minang.asrama = A => {
  A.bayang(.2, .25, 2.6, 1.5, 110); for (let k = 0; k < 5; k++) for (const b of [.35, 1.65]) A.tiang(.3 + k * .6, b, 0, 22, '#4a2e1e', .11);
  A.kotak(.2, .25, 2.6, 1.5, 22, 34, '#6a3a26', { kiri: '#7a4630', kanan: '#552e1e' }); A.ukiran(.2, 2.8, 1.75, 24, 9); A.ukiran(.2, 2.8, 1.75, 47, 8); A.ukiranI(.25, 1.75, 2.8, 24, 9);
  for (let k = 0; k < 5; k++) { const a = .38 + k * .5; A.jendela(a, a + .22, 1.75, 33, 11, A.jd); A.lampu(a + .11, 1.75, 38, 16) }
  A.kotak(1.3, 1.75, .4, .4, 0, 8, '#5a3420'); A.kotak(1.3, 1.75, .4, .2, 8, 8, '#5a3420');
  A.gonjong(.2, .25, .9, 1.5, 56, 30, 30, '#3a2e2a'); A.gonjong(1.05, .25, .9, 1.5, 56, 38, 38, '#3a2e2a'); A.gonjong(1.9, .25, .9, 1.5, 56, 30, 30, '#3a2e2a');
};
GAYA.minang.benteng = A => {
  const c = '#7a4a2a', pagar = (a, b, w, d) => { A.kotak(a, b, w, d, 4, 30, c, { kiri: '#8a5a34', kanan: '#5a3420', atas: '#6a4028' }); const z = 34; if (w > d) for (let t = a + .06; t < a + w; t += .16) { const [x, y] = NP(t, b + d, z); A.poly([[x - 3, y], [x, y - 8], [x + 3, y]], '#8a5a34') } else for (let t = b + .06; t < b + d; t += .16) { const [x, y] = NP(a + w, t, z); A.poly([[x - 3, y], [x, y - 8], [x + 3, y]], '#5a3420') } };
  A.bayang(.2, .2, 2.6, 2.6, 120); A.kotak(.1, .1, 2.8, 2.8, 0, 4, '#8a7a62');
  pagar(.25, .25, 2.5, .16); pagar(.25, .25, .16, 2.5);
  for (const [a, b] of [[1.05, 1.05], [1.95, 1.05], [1.05, 1.95], [1.95, 1.95]]) A.tiang(a, b, 4, 60, '#4a2e1e', .1);
  A.kotak(.95, .95, 1.1, 1.1, 64, 26, '#6a3a26', { kiri: '#7a4630', kanan: '#552e1e' }); A.ukiran(.95, 2.05, 2.05, 66, 9); A.ukiranI(.95, 2.05, 2.05, 66, 9); A.lampu(1.5, 2.05, 74, 26);
  A.gonjong(.95, .95, 1.1, 1.1, 90, 30, 32, '#3a2e2a');
  pagar(2.59, .25, .16, 2.5); pagar(.25, 2.59, 2.5, .16);
  A.jendela(1.25, 1.75, 2.75, 4, 24, '#3a2416'); A.tiang(1.2, 2.75, 4, 46, '#4a2e1e', .12); A.tiang(1.8, 2.75, 4, 46, '#4a2e1e', .12); A.gonjong(1.12, 2.6, .76, .3, 50, 12, 18, '#3a2e2a');
};
GAYA.utsmani.asrama = A => {
  A.bayang(.2, .2, 2.6, 1.6, 100); A.kotak(.1, .1, 2.8, 1.8, 0, 8, '#d9d2c4'); A.kotak(.25, .25, 2.5, 1.5, 8, 40, '#efe6d6');
  for (const z of [22, 34]) A.garis([NP(.25, 1.75, z), NP(2.75, 1.75, z), NP(2.75, .25, z)], .8, 'rgba(0,0,0,.08)');
  for (let k = 0; k < 5; k++) { const a = .35 + k * .47; A.lengJ(a, a + .3, 1.75, 8, 18, nWarna('#efe6d6', -.42)); A.lampu(a + .15, 1.75, 18, 18) }
  for (let k = 0; k < 2; k++) { const b = .5 + k * .6; A.lengI(b, b + .25, 2.75, 22, 12, A.jd2) }
  for (let k = 0; k < 5; k++) { A.silinder(.5 + k * .5, 1, 48, 9, 5, '#e6dccb'); A.kubah(.5 + k * .5, 1, 53, 10, '#9aa3ad', false) }
  A.kotak(2.45, .35, .15, .15, 48, 24, '#e6dccb'); A.kerucut(2.52, .42, 72, 5, 10, '#8a939e');
};
GAYA.utsmani.benteng = A => {
  const c = '#d6ccb8', dinding = (a, b, w, d, h = 34) => { A.kotak(a, b, w, d, 4, h, c); if (w > d) for (let t = a; t < a + w - .1; t += .3) A.kotak(t, b, .16, d, 4 + h, 7, c); else for (let t = b; t < b + d - .1; t += .3) A.kotak(a, t, w, .16, 4 + h, 7, c) };
  const menara = (a, b, rr, h) => { A.silinder(a, b, 4, rr, h, '#cfc4ae'); A.silinder(a, b, 4 + h, rr + 2, 5, '#bfb49e'); A.kerucut(a, b, 9 + h, rr + 3, rr * 1.7, '#8a939e') };
  A.bayang(.2, .2, 2.6, 2.6, 120); A.kotak(.1, .1, 2.8, 2.8, 0, 4, '#b9b0a0');
  dinding(.4, .3, 2.2, .2); dinding(.3, .4, .2, 2.2); menara(.4, .4, 16, 54);
  menara(1.5, 1.5, 26, 78); const [x, y] = NP(1.5, 1.5, 40); A.g.fillStyle = A.jd; for (const dx of [-10, 9]) { A.g.beginPath(); A.g.ellipse(x + dx, y + 10, 3, 6, 0, 0, 7); A.g.fill() } A.lampu(1.5, 1.95, 46, 26);
  menara(.4, 2.6, 16, 54); menara(2.6, .4, 16, 54); dinding(2.5, .4, .2, 2.2); dinding(.4, 2.5, 2.2, .2);
  A.lengJ(1.2, 1.8, 2.7, 4, 26, '#3a3028'); const [fx, fy] = NP(1.5, 2.6, 45); A.g.fillStyle = '#6a5a4a'; A.g.fillRect(fx - 1, fy - 30, 2, 30); A.poly([[fx + 1, fy - 30], [fx + 20, fy - 26], [fx + 1, fy - 20]], '#c0303a'); A.g.fillStyle = '#fff'; A.g.beginPath(); A.g.arc(fx + 8, fy - 25, 2.6, 0, 7); A.g.fill();
  menara(2.6, 2.6, 18, 58);
};
GAYA.andalusia.asrama = A => {
  A.bayang(.2, .2, 2.6, 1.6, 100); A.kotak(.1, .1, 2.8, 1.8, 0, 6, '#d8c8a8'); A.kotak(.25, .25, 2.5, 1.5, 6, 34, '#f4eee2');
  for (let k = 0; k < 5; k++) { const a = .35 + k * .47; A.tapalJ(a, a + .3, 1.75, 8, 16, '#8a6a4a'); A.lampu(a + .15, 1.75, 16, 16) }
  for (let k = 0; k < 2; k++) { const b = .5 + k * .6; A.jendelaI(b, b + .22, 2.75, 18, 12, mlmBiru(A.mode)) }
  A.kotak(.2, .2, 2.6, 1.6, 40, 4, '#d9a56a'); A.kotak(.3, .3, 2.4, 1.4, 44, 26, '#f7f3ea');
  for (let k = 0; k < 4; k++) { const a = .5 + k * .55; if (k === 1 || k === 2) continue; A.jendela(a, a + .22, 1.7, 50, 13, mlmBiru(A.mode)); A.lampu(a + .11, 1.7, 56, 14) }
  A.kotak(1.15, 1.68, .7, .18, 46, 18, '#7a4a2a'); for (let k = 0; k < 6; k++) A.garis([NP(1.2 + k * .12, 1.86, 48), NP(1.2 + k * .12, 1.86, 62)], 1, 'rgba(255,230,190,.5)');
  A.limas(1.5, 1, 70, 1.35, .85, 26, '#2f7a5a', .6, .15);
};
GAYA.andalusia.benteng = A => {
  const c = '#d4a36c', c2 = '#c99660', dinding = (a, b, w, d, h = 36) => { A.kotak(a, b, w, d, 4, h, c); if (w > d) for (let t = a; t < a + w - .1; t += .3) A.kotak(t, b, .16, d, 4 + h, 8, c); else for (let t = b; t < b + d - .1; t += .3) A.kotak(a, t, w, .16, 4 + h, 8, c) };
  const menara = (a, b, h) => { A.kotak(a - .28, b - .28, .56, .56, 4, h, c2); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) A.kotak(a - .28 + dx * .4, b - .28 + dy * .4, .16, .16, 4 + h, 9, c2); A.garis([NP(a - .28, b + .28, h * .6), NP(a + .28, b + .28, h * .6), NP(a + .28, b - .28, h * .6)], 2, 'rgba(120,70,30,.35)') };
  A.bayang(.2, .2, 2.6, 2.6, 130); A.kotak(.1, .1, 2.8, 2.8, 0, 4, '#c4a478');
  dinding(.4, .3, 2.2, .2); dinding(.3, .4, .2, 2.2); menara(.4, .4, 56);
  A.kotak(1.15, 1.15, .7, .7, 4, 88, '#d9a56a'); A.tapalJ(1.35, 1.65, 1.85, 58, 14, A.jd); A.lampu(1.5, 1.85, 66, 22); A.limas(1.5, 1.5, 92, .42, .42, 18, '#2f7a5a', 0, 0, false);
  menara(.4, 2.6, 56); menara(2.6, .4, 56); dinding(2.5, .4, .2, 2.2); dinding(.4, 2.5, 2.2, .2);
  A.tapalJ(1.2, 1.8, 2.7, 4, 26, '#4a2e1e'); A.garis([NP(1.1, 2.7, 34), NP(1.9, 2.7, 34)], 3, '#2f7a5a'); menara(2.6, 2.6, 60);
};
function mlmBiru(mode) { return mode === 'malam' ? '#ffcf7a' : '#2f5a9a' }
const URUT_GAYA = ['jawa', 'minang', 'utsmani', 'andalusia'];
function ikonGaya(k) {
  const svg = {
    jawa: '<path d="M10 60h80v-8H10z" fill="#c9b896"/><path d="M18 52V36h64v16z" fill="#fbf6ec"/><path d="M6 38l44-12 44 12z" fill="#5a4038"/><path d="M16 28l34-9 34 9z" fill="#5a4038"/><path d="M28 20l22-14 22 14z" fill="#5a4038"/><circle cx="50" cy="5" r="3" fill="#e2a93a"/><rect x="84" y="14" width="10" height="46" fill="#b5553c"/><path d="M82 15l7-8 7 8z" fill="#4a3a34"/>',
    minang: '<path d="M10 60h80v-8H10z" fill="#8a7a62"/><path d="M18 52V36h64v16z" fill="#6a3a26"/><path d="M18 40h64" stroke="#e2a93a" stroke-width="3" stroke-dasharray="4 3"/><path d="M8 38l42-12 42 12z" fill="#3a2e2a"/><path d="M22 28C30 14 40 22 50 20s20-6 28 8z" fill="#3a2e2a"/><path d="M22 28l-4-12M78 28l4-12" stroke="#3a2e2a" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="15" r="2" fill="#d8dde6"/><circle cx="82" cy="15" r="2" fill="#d8dde6"/>',
    utsmani: '<path d="M14 60h72v-6H14z" fill="#d9d2c4"/><path d="M22 54V36h56v18z" fill="#efe6d6"/><path d="M30 36a20 20 0 0 1 40 0z" fill="#9aa3ad"/><rect x="48" y="7" width="3" height="10" fill="#e2a93a"/><rect x="10" y="16" width="5" height="44" fill="#f2ebdd"/><path d="M9 17l3.5-14L16 17z" fill="#8a939e"/><rect x="85" y="16" width="5" height="44" fill="#f2ebdd"/><path d="M84 17l3.5-14L91 17z" fill="#8a939e"/>',
    andalusia: '<path d="M10 60h70v-6H10z" fill="#d8c8a8"/><path d="M14 54V38h56v16z" fill="#f2e3c6"/><path d="M10 40l12-8h40l12 8z" fill="#2f7a5a"/><path d="M28 54v-9a6 6 0 0 1 12 0v9z" fill="#5a3e2a"/><rect x="74" y="12" width="14" height="48" fill="#d9a56a"/><rect x="77" y="4" width="8" height="8" fill="#d9a56a"/><path d="M76 4l5-4 5 4z" fill="#2f7a5a"/><path d="M76 30l5 5 5-5M76 44l5 5 5-5" stroke="#a06a3a" fill="none"/>',
  }[k];
  return `<svg viewBox="0 0 100 62" width="100%" height="64" aria-hidden="true">${svg}</svg>`;
}
