/* SIGAP Ibu Wonosobo · skrip antarmuka */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function fmt(v, d) { if (d === undefined) d = 1; if (v === null || v === undefined || isNaN(v)) return '–'; return Number(v).toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }); }
function fmt0(v) { return Math.round(v).toLocaleString('id-ID'); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var PLOT_CFG = { displayModeBar: false, responsive: true };
var FONT = { family: 'Public Sans, Arial, sans-serif', size: 11.5, color: '#414c5d' };
var NAVY = '#0f2b52', MERAH = '#c0392b', EMAS = '#c9a227';

/* ------------------------------------------------------------------ data */
var DESA = json_Prioritasdesa_2.features;
var FAS = json_PuskesmasPONEDdanRSPONEK_4.features;
var N = DESA.length;
var SKOR = ['sw_mean', 'sp_mean', 'sl_mean', 'sj_mean'];
var NAMA_SKOR = ['Waktu tempuh', 'Kepadatan WUS', 'Bahaya longsor', 'Kerapatan jalan'];
var WARNA_W = ['#0f2b52', '#2f6fb7', '#c0392b', '#c9a227'];
var SKEMA = { ahp: [0.483, 0.272, 0.157, 0.088], sama: [0.25, 0.25, 0.25, 0.25], ang: [0.329, 0.139, 0.368, 0.164] };
var NAMA_SKEMA = { ahp: 'AHP penelitian', sama: 'Sama rata', ang: 'Adaptasi Anggraini & Pratama (2025)' };
var WARNA5 = ['#1a9850', '#91cf60', '#fee08b', '#fc8d59', '#d73027'];
var NAMA_KELAS = ['Sangat rendah', 'Rendah', 'Sedang', 'Tinggi', 'Sangat tinggi'];
var BATAS = [[-7.639886636521676, 109.70302843513488], [-7.159023332843003, 110.10224782908797]];
var FOTO = { 'Puskesmas Kaliwiro': 'kaliwiro', 'Puskesmas Kejajar I': 'kejajar-1', 'Puskesmas Kepil II': 'kepil-2', 'Puskesmas Sapuran': 'sapuran', 'Puskesmas Selomerto': 'selomerto', 'Puskesmas Sukoharjo I': 'sukoharjo-1', 'Puskesmas Wadaslintang I': 'wadaslintang-1', 'Puskesmas Watumalang': 'watumalang', 'RS Umum Setjonegoro Wonosobo': 'rsud-setjonegoro', 'RS Umum AISs Wonosobo': 'rs-aiss' };
var NAMA_TAMPIL = { 'RS Umum Setjonegoro Wonosobo': 'RSUD KRT Setjonegoro', 'RS Umum AISs Wonosobo': 'RS AISs Wonosobo' };
function namaFas(p) { return NAMA_TAMPIL[p.nama] || p.nama; }
function alamatFas(p) {
  var a = String(p.alamat || '').replace(/RaYa/g, 'Raya').replace(/Wandaslintang/g, 'Wadaslintang');
  return a + (/Wonosobo/.test(a) ? '' : ', Kabupaten Wonosobo');
}
function kecFas(p) { var m = /Kec\.\s*([A-Za-z ]+)/.exec(String(p.alamat).replace('Wandaslintang', 'Wadaslintang')); return m ? 'Kecamatan ' + m[1].trim() : 'Kecamatan Wonosobo'; }

/* median skor kabupaten untuk profil desa */
var MEDIAN = SKOR.map(function (k) { var v = DESA.map(function (f) { return f.properties[k]; }).sort(function (a, b) { return a - b; }); return (v[(N - 1) >> 1] + v[N >> 1]) / 2; });

/* --------------------------------------------------------------- indeks */
var bobot = SKEMA.ahp.map(function (w) { return w * 100; }), skemaAktif = 'ahp';
var HASIL = [], BREAKS = [], RANK_AHP = [];
function hitung(w) {
  var s = w[0] + w[1] + w[2] + w[3] || 1;
  var idx = DESA.map(function (f) { var p = f.properties; return (w[0] * p.sw_mean + w[1] * p.sp_mean + w[2] * p.sl_mean + w[3] * p.sj_mean) / s; });
  var urut = idx.map(function (v, i) { return i; }).sort(function (a, b) { return idx[b] - idx[a]; });
  var rank = new Array(N); urut.forEach(function (i, r) { rank[i] = r + 1; });
  var sorted = idx.slice().sort(function (a, b) { return a - b; });
  var br = [0.2, 0.4, 0.6, 0.8].map(function (q) { return sorted[Math.round(q * N) - 1]; });
  var kelas = idx.map(function (v) { var k = 0; br.forEach(function (b) { if (v > b) k++; }); return k; });
  return { idx: idx, rank: rank, urut: urut, kelas: kelas, breaks: br, min: sorted[0], max: sorted[N - 1] };
}
var H = hitung(bobot); RANK_AHP = H.rank.slice(); var URUT_AHP = H.urut.slice();

/* ------------------------------------------------------------- router */
var HALAMAN = ['beranda', 'peta', 'tentang', 'metodologi', 'panduan'];
var petaSiap = false, turTertunda = false;
function rute() {
  var h = (location.hash || '#beranda').slice(1);
  if (HALAMAN.indexOf(h) < 0) h = 'beranda';
  HALAMAN.forEach(function (p) { $('#hal-' + p).style.display = (p === h) ? 'block' : 'none'; });
  $$('#navigasi a').forEach(function (a) { a.classList.toggle('aktif', a.getAttribute('data-h') === h); });
  $('#navigasi').classList.remove('buka');
  document.title = (h === 'beranda' ? '' : ({ peta: 'Peta Interaktif', tentang: 'Tentang', metodologi: 'Metodologi', panduan: 'Panduan & FAQ' }[h] + ' · ')) + 'SIGAP Ibu Wonosobo';
  if (h === 'peta') {
    if (!petaSiap) initPeta(); else setTimeout(function () { map.invalidateSize(); }, 30);
    var sudah = false; try { sudah = localStorage.getItem('sigap_tur_v2') === '1'; } catch (e) { sudah = true; }
    if (turTertunda || !sudah) { turTertunda = false; setTimeout(mulaiTur, 650); }
  } else { tutupTur(); }
  if (h === 'beranda') setTimeout(function () { var g = $('#grafik-kurva'); if (g && g.data) Plotly.Plots.resize(g); }, 30);
}
window.addEventListener('hashchange', rute);
$('#menu-hp').addEventListener('click', function () { $('#navigasi').classList.toggle('buka'); });

/* daftar isi artikel */
$$('nav.toc').forEach(function (nav) {
  var art = document.getElementById(nav.getAttribute('data-isi'));
  var wadah = art.closest('.halaman');
  nav.innerHTML = '<div class="lbl">Daftar isi</div>';
  var hs = $$('h2', art);
  hs.forEach(function (h) {
    var a = document.createElement('a');
    a.textContent = h.textContent.replace(/^\d+/, '').trim();
    a.addEventListener('click', function () { wadah.scrollTo({ top: h.offsetTop + art.offsetTop - 20, behavior: 'smooth' }); });
    nav.appendChild(a);
  });
  var as = $$('a', nav);
  wadah.addEventListener('scroll', function () {
    var y = wadah.scrollTop + 120, on = 0;
    hs.forEach(function (h, i) { if (h.offsetTop + art.offsetTop <= y) on = i; });
    as.forEach(function (a, i) { a.classList.toggle('on', i === on); });
  }, { passive: true });
});

/* ------------------------------------------------------------ beranda */
function grafikKurva(jenis) {
  var K = STAT.kurva, n = jenis === 'w' ? K.wn : K.kn, l = jenis === 'w' ? K.wl : K.kl;
  var shapes = [30, 60, 120].map(function (x) { return { type: 'line', x0: x, x1: x, y0: 0, y1: 100, line: { color: '#9aa6b8', width: 1, dash: 'dot' } }; });
  Plotly.react('grafik-kurva', [
    { x: K.menit, y: n, name: 'Kondisi normal', mode: 'lines', line: { color: NAVY, width: 2.6 }, hovertemplate: '%{x} menit: %{y:.1f}%<extra>Normal</extra>' },
    { x: K.menit, y: l, name: 'Skenario longsor', mode: 'lines', line: { color: MERAH, width: 2.6, dash: 'dash' }, fill: 'tonexty', fillcolor: 'rgba(192,57,43,.08)', hovertemplate: '%{x} menit: %{y:.1f}%<extra>Longsor</extra>' }
  ], {
    margin: { l: 46, r: 12, t: 10, b: 74 }, font: FONT, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', shapes: shapes,
    xaxis: { title: { text: 'Waktu tempuh (menit)', font: { size: 12 } }, range: [0, 180], dtick: 30, gridcolor: '#eef1f5', zeroline: false, linecolor: '#c9d1dc', ticks: 'outside', tickcolor: '#c9d1dc' },
    yaxis: { title: { text: 'WUS terjangkau (%)', font: { size: 12 } }, range: [0, 101], dtick: 20, gridcolor: '#eef1f5', zeroline: false, linecolor: '#c9d1dc', ticks: 'outside', tickcolor: '#c9d1dc' },
    legend: { orientation: 'h', x: 0, xanchor: 'left', y: -0.2, yanchor: 'top', font: { size: 12 } },
    hovermode: 'x unified', separators: ',.'
  }, PLOT_CFG);
}
grafikKurva('w');
$$('#seg-kurva button').forEach(function (b) { b.addEventListener('click', function () { $$('#seg-kurva button').forEach(function (x) { x.classList.toggle('on', x === b); }); grafikKurva(b.getAttribute('data-k')); }); });

(function tabelCakupan() {
  var tb = $('#tabel-cakupan tbody');
  ['30', '60', '90', '120'].forEach(function (a) {
    var c = STAT.cakupan[a], k = STAT.cakupan_ponek[a];
    tb.insertAdjacentHTML('beforeend', '<tr><td>≤ ' + a + ' menit</td><td class="r num">' + fmt(c.n) + '</td><td class="r num">' + fmt(c.l) + '</td><td class="r num">' + fmt(k.n) + '</td><td class="r num">' + fmt(k.l) + '</td></tr>');
  });
})();

(function galeri() {
  var g = $('#galeri');
  var urut = FAS.slice().sort(function (a, b) { var ra = a.properties.jenis === 'PONEK', rb = b.properties.jenis === 'PONEK'; return ra === rb ? namaFas(a.properties).localeCompare(namaFas(b.properties)) : (ra ? 1 : -1); });
  urut.forEach(function (f) {
    var p = f.properties, s = STAT.fasilitas[p.nama] || {}, rs = p.jenis === 'PONEK';
    var a = document.createElement('a'); a.className = 'kf'; a.href = '#peta';
    a.innerHTML = '<div class="fo" style="background-image:url(foto/' + FOTO[p.nama] + '.jpg)"><span class="bd' + (rs ? ' rs' : '') + '">' + p.jenis + '</span></div>' +
      '<div class="tx"><div class="nm">' + esc(namaFas(p)) + '</div><div class="kc">' + esc(rs ? 'Rumah sakit rujukan' : kecFas(p)) + '</div>' +
      '<div class="st"><span>WUS terdekat</span><span class="num">' + fmt0(s.wus || 0) + '</span></div></div>';
    a.addEventListener('click', function () { fasTertunda = p.nama; });
    g.appendChild(a);
  });
})();

$('#salin-kutip').addEventListener('click', function () {
  var t = $('#teks-kutip').innerText, b = this;
  function ok() { b.lastChild.textContent = 'Tersalin'; setTimeout(function () { b.lastChild.textContent = 'Salin'; }, 1800); }
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, ok); else ok();
});
$('#mulai-tur-panduan').addEventListener('click', function () { turTertunda = true; });

/* =============================================================== PETA */
var map, lapDesa, lapFas, lapKec, lapJalan, lapKab, lapKabHalo, lapLabelKec, dasar = {}, citra = {}, mFas = {};
var tema = 'indeks', skenario = 'n', banding = false, opasitas = 0.8, desaPilih = -1, fasTertunda = null, swX = null;
var TEMA = [
  { id: 'indeks', nama: 'Indeks prioritas desa', ket: 'Vektor desa, mengikuti bobot aktif', sw: 'linear-gradient(90deg,#1a9850,#91cf60,#fee08b,#fc8d59,#d73027)' },
  { id: 'kelas', nama: 'Kelas indeks prioritas', ket: 'Raster 30 m, bobot AHP', sw: 'linear-gradient(90deg,#1a9850,#91cf60,#fee08b,#fc8d59,#d73027)' },
  { id: 'waktu', nama: 'Waktu tempuh ke fasilitas terdekat', ket: 'Raster 30 m, mengikuti skenario aktif', sw: 'linear-gradient(90deg,#fff7bc,#fec44f,#d95f0e,#8c2d04)' },
  { id: 'tambah', nama: 'Tambahan waktu tempuh', ket: 'Selisih skenario longsor dan normal', sw: 'linear-gradient(90deg,#dadaeb,#9e9ac8,#54278f)' },
  { id: 'bahaya', nama: 'Bahaya longsor', ket: 'InaRISK, kelas sedang dan tinggi', sw: 'linear-gradient(90deg,#fdae61,#d7191c)' }
];
var LEGENDA = {
  waktu: { j: 'Waktu tempuh (menit)', b: [['#fff7bc', '≤ 15'], ['#fee391', '15–30'], ['#fec44f', '30–60'], ['#fe9929', '60–90'], ['#d95f0e', '90–120'], ['#8c2d04', '> 120']] },
  tambah: { j: 'Tambahan waktu (menit)', b: [['#dadaeb', '1–5'], ['#bcbddc', '5–15'], ['#9e9ac8', '15–30'], ['#756bb1', '30–60'], ['#54278f', '> 60']], k: 'Sel dengan tambahan kurang dari 1 menit dibiarkan hampir transparan.' },
  bahaya: { j: 'Bahaya longsor (InaRISK)', b: [['#fdae61', 'Sedang (0,333–0,666)'], ['#d7191c', 'Tinggi (> 0,666)']], k: 'Kelas rendah tidak ditampilkan.' },
  kelas: { j: 'Kelas indeks prioritas', b: WARNA5.map(function (c, i) { return [c, NAMA_KELAS[i]]; }), k: 'Interval sama dari nilai minimum hingga maksimum indeks (1,00–4,18).' }
};
var DASAR = [
  { id: 'citra', nama: 'Citra satelit', ket: 'Esri World Imagery', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', atr: 'Citra © Esri, Maxar, Earthstar Geographics' },
  { id: 'abu', nama: 'Peta abu-abu', ket: 'Esri World Light Gray Canvas', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', atr: 'Peta dasar © Esri, HERE, Garmin, © OpenStreetMap contributors', maxNative: 16 },
  { id: 'osm', nama: 'OpenStreetMap', ket: 'Peta jalan standar', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', atr: '© OpenStreetMap contributors' }
];
var dasarAktif = 'citra';

function warnaDesa(i) { return WARNA5[H.kelas[i]]; }
function gayaDesa(f) {
  var i = f.properties._i, pilih = i === desaPilih;
  if (tema === 'indeks' && !banding) return { color: pilih ? '#061327' : 'rgba(255,255,255,.85)', weight: pilih ? 3 : 0.7, fillColor: warnaDesa(i), fillOpacity: opasitas * 0.9 };
  return { color: pilih ? '#061327' : 'rgba(255,255,255,.75)', weight: pilih ? 3 : 0.6, fillColor: '#000', fillOpacity: 0 };
}

function initPeta() {
  petaSiap = true;
  map = L.map('peta', { zoomControl: false, minZoom: 9, maxZoom: 17, attributionControl: true, preferCanvas: false }).fitBounds([[-7.58, 109.74], [-7.17, 110.07]]);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a> · qgis2web');
  L.control.zoom({ position: 'topleft', zoomInTitle: 'Perbesar', zoomOutTitle: 'Perkecil' }).addTo(map);
  [['tema', 350], ['kiri', 351], ['kanan', 352], ['desa', 400], ['batas', 430], ['jalan', 440], ['fas', 620]].forEach(function (p) { map.createPane(p[0]).style.zIndex = p[1]; });
  map.getPane('kiri').style.pointerEvents = 'none'; map.getPane('kanan').style.pointerEvents = 'none'; map.getPane('tema').style.pointerEvents = 'none';

  DASAR.forEach(function (d) { dasar[d.id] = L.tileLayer(d.url, { attribution: d.atr, maxZoom: 19, maxNativeZoom: d.maxNative || 19, crossOrigin: true }); });
  dasar[dasarAktif].addTo(map);

  var R = { waktu_n: 'waktu_normal', waktu_l: 'waktu_longsor', tambah: 'tambahan_waktu', bahaya: 'bahaya_longsor', kelas: 'kelas_prioritas' };
  Object.keys(R).forEach(function (k) { citra[k] = L.imageOverlay('data/' + R[k] + '.png', BATAS, { pane: 'tema', opacity: opasitas, className: 'raster-30m', interactive: false }); });
  citra.kiri = L.imageOverlay('data/waktu_normal.png', BATAS, { pane: 'kiri', opacity: 0.9, interactive: false });
  citra.kanan = L.imageOverlay('data/waktu_longsor.png', BATAS, { pane: 'kanan', opacity: 0.9, interactive: false });

  DESA.forEach(function (f, i) { f.properties._i = i; });
  lapDesa = L.geoJSON(json_Prioritasdesa_2, {
    pane: 'desa', style: gayaDesa,
    onEachFeature: function (f, l) {
      l.on('mouseover', function () { if (f.properties._i !== desaPilih) l.setStyle({ weight: 2, color: '#061327' }); });
      l.on('mouseout', function () { l.setStyle(gayaDesa(f)); });
      l.on('click', function () { pilihDesa(f.properties._i, false); });
      l.bindTooltip(function () { var i = f.properties._i; return '<b>' + esc(f.properties.NAMOBJ) + '</b><br>Kec. ' + esc(f.properties.WADMKC) + '<br>Indeks ' + fmt(H.idx[i], 2) + ' · peringkat ' + H.rank[i] + '/265'; }, { sticky: true, className: 'tt', direction: 'top', offset: [0, -8] });
    }
  }).addTo(map);

  lapKabHalo = L.geoJSON(json_BatasKabupatenWonosobo_3, { pane: 'batas', interactive: false, style: { color: '#061327', weight: 5, opacity: 0.55, fill: false } }).addTo(map);
  lapKab = L.geoJSON(json_BatasKabupatenWonosobo_3, { pane: 'batas', interactive: false, style: { color: '#e3c160', weight: 2.4, fill: false } }).addTo(map);
  lapKec = L.geoJSON(json_kecamatan, { pane: 'batas', interactive: false, style: { color: '#ffffff', weight: 1.6, dashArray: '5 4', fill: false, opacity: 0.95 } });
  lapLabelKec = L.layerGroup(json_kecamatan.features.map(function (f) {
    var c = L.geoJSON(f).getBounds().getCenter(); var p = pusatKec(f.properties.WADMKC) || c;
    return L.tooltip({ permanent: true, direction: 'center', className: 'lbl-kec', interactive: false }).setLatLng(p).setContent(f.properties.WADMKC);
  }));
  lapJalan = L.geoJSON(json_jalan_rawan, {
    pane: 'jalan',
    style: function (f) { var k = f.properties.kec_kmj; return { color: '#b2182b', weight: k >= 40 ? 3.6 : (k >= 20 ? 2.6 : 1.6), opacity: 0.95 }; },
    onEachFeature: function (f, l) { var k = f.properties.kec_kmj, n = k >= 40 ? 'kolektor' : (k >= 20 ? 'lokal' : 'lingkungan'), s = STAT.jalan_rawan[String(k)]; l.bindTooltip('<b>Jalan ' + n + ' di zona bahaya tinggi</b><br>Kec. ' + esc(f.properties.WADMKC || '') + (s ? '<br>Kabupaten: ' + fmt(s.rawan) + ' km (' + fmt(s.persen) + '% kelas ini)' : ''), { sticky: true, className: 'tt' }); }
  });

  lapFas = L.layerGroup().addTo(map);
  FAS.forEach(function (f) {
    var p = f.properties, rs = p.jenis === 'PONEK';
    var m = L.marker([f.geometry.coordinates[1], f.geometry.coordinates[0]], { pane: 'fas', riseOnHover: true, icon: L.icon({ iconUrl: rs ? 'markers/sym_rs.svg' : 'markers/sym_pkm.svg', iconSize: rs ? [24, 24] : [20, 20], iconAnchor: rs ? [12, 12] : [10, 10], popupAnchor: [0, -10] }) });
    m.bindTooltip(esc(namaFas(p)), { direction: 'top', offset: [0, -10], className: 'tt' });
    var lp = Math.min(340, window.innerWidth - 40); m.bindPopup(popupFas(p), { className: 'pf', maxWidth: lp, minWidth: lp, autoPanPaddingTopLeft: [20, 20], autoPanPaddingBottomRight: [20, 20] });
    m.addTo(lapFas); mFas[p.nama] = m;
  });

  L.control.scale({ imperial: false, position: 'bottomright', maxWidth: 130 }).addTo(map);
  var Koord = L.Control.extend({ options: { position: 'bottomright' }, onAdd: function () { var d = L.DomUtil.create('div'); d.id = 'koordinat'; d.textContent = 'Arahkan kursor ke peta'; return d; } });
  new Koord().addTo(map);
  map.on('mousemove', function (e) { var u = keUTM(e.latlng.lat, e.latlng.lng); $('#koordinat').textContent = fmt(e.latlng.lat, 5) + '°, ' + fmt(e.latlng.lng, 5) + '° · UTM 49S ' + fmt0(u[0]) + ' mT ' + fmt0(u[1]) + ' mU'; });

  var Kontrol = L.Control.extend({ options: { position: 'topleft' }, onAdd: function () {
    var d = L.DomUtil.create('div', 'kontrol-peta');
    d.innerHTML = '<button id="k-home" title="Tampilkan seluruh kabupaten"><svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg></button>' +
      '<button id="k-panel" title="Sembunyikan atau tampilkan panel"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg></button>' +
      '<button id="k-tur" title="Tur fitur"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/></svg></button>';
    L.DomEvent.disableClickPropagation(d); return d;
  } });
  new Kontrol().addTo(map);
  var Leg = L.Control.extend({ options: { position: 'bottomleft' }, onAdd: function () { var d = L.DomUtil.create('div'); d.id = 'legenda'; L.DomEvent.disableClickPropagation(d); L.DomEvent.disableScrollPropagation(d); return d; } });
  new Leg().addTo(map);
  if (window.innerWidth < 900) $('#legenda').classList.add('tutup');

  $('#k-home').addEventListener('click', function () { map.flyToBounds(lapKab.getBounds(), { padding: [20, 20], duration: 0.8 }); });
  $('#k-tur').addEventListener('click', mulaiTur);
  $('#k-panel').addEventListener('click', function () {
    var p = $('#panel'), t = p.style.display === 'none';
    p.style.display = t ? 'flex' : 'none'; $('#peta').style.right = t ? '' : '0'; $('#peta').style.bottom = t ? '' : '0'; this.classList.toggle('on', !t);
    setTimeout(function () { map.invalidateSize(); if (banding) aturPemisah(); }, 60);
  });
  map.on('move zoom resize', function () { if (banding) klip(); });

  bangunPanel();
  terapkanTema();
  if (fasTertunda) { bukaFasilitas(fasTertunda); fasTertunda = null; }
}

function pusatKec(n) {
  var t = DESA.filter(function (f) { return f.properties.WADMKC === n; });
  if (!t.length) return null;
  var b = L.geoJSON({ type: 'FeatureCollection', features: t }).getBounds(); return b.getCenter();
}

/* proyeksi UTM zona 49S (WGS 84) untuk pembacaan koordinat */
function keUTM(lat, lon) {
  var a = 6378137, f = 1 / 298.257223563, k0 = 0.9996, e2 = f * (2 - f), ep2 = e2 / (1 - e2);
  var lon0 = (49 * 6 - 183) * Math.PI / 180, ph = lat * Math.PI / 180, la = lon * Math.PI / 180;
  var Nn = a / Math.sqrt(1 - e2 * Math.sin(ph) * Math.sin(ph)), T = Math.tan(ph) * Math.tan(ph), C = ep2 * Math.cos(ph) * Math.cos(ph), A = Math.cos(ph) * (la - lon0);
  var M = a * ((1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256) * ph - (3 * e2 / 8 + 3 * e2 * e2 / 32 + 45 * e2 * e2 * e2 / 1024) * Math.sin(2 * ph) + (15 * e2 * e2 / 256 + 45 * e2 * e2 * e2 / 1024) * Math.sin(4 * ph) - (35 * e2 * e2 * e2 / 3072) * Math.sin(6 * ph));
  var x = k0 * Nn * (A + (1 - T + C) * Math.pow(A, 3) / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * Math.pow(A, 5) / 120) + 500000;
  var y = k0 * (M + Nn * Math.tan(ph) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * Math.pow(A, 4) / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * Math.pow(A, 6) / 720)) + 10000000;
  return [x, y];
}

/* ------------------------------------------------------- pop-up fasilitas */
function popupFas(p) {
  var s = STAT.fasilitas[p.nama] || {}, rs = p.jenis === 'PONEK';
  var tt = Number(p.tempat_tidur);
  return '<div class="pf-foto" style="background-image:url(foto/' + FOTO[p.nama] + '.jpg)"><div class="jl"><span class="bd' + (rs ? ' rs' : '') + '">' + (rs ? 'RS PONEK' : 'PUSKESMAS PONED') + '</span><div class="nm">' + esc(namaFas(p)) + '</div></div></div>' +
    '<div class="pf-isi"><div class="almt">' + esc(alamatFas(p)) + '</div>' +
    '<div class="pf-sub">Atribut fasilitas</div><table class="pf-tab">' +
    '<tr><th>Kode fasilitas</th><td>' + esc(p.kode) + '</td></tr>' +
    '<tr><th>Kategori layanan</th><td class="t">' + (rs ? 'Rumah sakit PONEK' : 'Puskesmas mampu PONED') + '</td></tr>' +
    '<tr><th>Dasar penetapan</th><td class="t">' + esc(p.dasar_status) + '</td></tr>' +
    '<tr><th>Tempat tidur</th><td>' + (tt > 0 ? fmt0(tt) : '–') + '</td></tr>' +
    '<tr><th>Koordinat</th><td>' + fmt(Number(p.lintang), 5) + '°, ' + fmt(Number(p.bujur), 5) + '°</td></tr></table>' +
    '<div class="pf-sub">Kinerja model, kondisi normal</div><div class="pf-kinerja">' +
    '<div><div class="v">' + fmt0(s.wus || 0) + '</div><div class="k">WUS dengan fasilitas ini sebagai terdekat</div></div>' +
    '<div><div class="v">' + fmt(s.waktu) + '<small style="font-size:11px;color:#677386"> mnt</small></div><div class="k">Rerata waktu tempuh berbobot WUS</div></div>' +
    '<div><div class="v">' + fmt(s.pangsa) + '%</div><div class="k">Pangsa dari 229.114 WUS</div></div></div>' +
    '<div class="pf-sumber">Atribut: Dinas Kesehatan Provinsi Jawa Tengah (2026); koordinat diverifikasi peneliti. Kinerja: wilayah layanan dari <i>cost allocation map</i> <i>r.cost</i>.' + (tt > 0 ? '' : ' Jumlah tempat tidur tidak tercatat pada sumber.') + '</div></div>';
}
function bukaFasilitas(nama) {
  var m = mFas[nama]; if (!m) return;
  map.flyTo(m.getLatLng(), 13, { duration: 0.9 });
  map.once('moveend', function () { m.openPopup(); });
}

/* ------------------------------------------------------------- panel */
function bangunPanel() {
  $$('.tab button').forEach(function (b) { b.addEventListener('click', function () { bukaTab(b.getAttribute('data-t')); }); });
  $$('#skenario button').forEach(function (b) { b.addEventListener('click', function () { skenario = b.getAttribute('data-s'); $$('#skenario button').forEach(function (x) { x.classList.toggle('on', x === b); }); isiKPI(); if (tema === 'waktu') terapkanTema(); }); });
  isiKPI(); grafikKec();

  var dl = $('#daftar-desa');
  DESA.map(function (f) { return f.properties.NAMOBJ + ' (' + f.properties.WADMKC + ')'; }).sort().forEach(function (n) { var o = document.createElement('option'); o.value = n; dl.appendChild(o); });
  function cari() {
    var q = $('#cari-desa').value.trim().toLowerCase(); if (!q) return;
    var i = DESA.findIndex(function (f) { return (f.properties.NAMOBJ + ' (' + f.properties.WADMKC + ')').toLowerCase() === q; });
    if (i < 0) i = DESA.findIndex(function (f) { return f.properties.NAMOBJ.toLowerCase().indexOf(q.replace(/\s*\(.*$/, '')) === 0; });
    if (i >= 0) pilihDesa(i, true); else $('#profil').innerHTML = '<div class="profil-kosong">Desa “' + esc($('#cari-desa').value) + '” tidak ditemukan. Periksa ejaan atau pilih dari daftar.</div>';
  }
  $('#tbl-cari').addEventListener('click', cari);
  $('#cari-desa').addEventListener('keydown', function (e) { if (e.key === 'Enter') cari(); });
  $('#cari-desa').addEventListener('change', cari);

  var sl = $('#slider');
  sl.insertAdjacentHTML('beforeend', '<div class="komposisi" id="komposisi"></div><div class="komp-leg" id="komp-leg"></div>');
  NAMA_SKOR.forEach(function (n, k) {
    sl.insertAdjacentHTML('beforeend', '<div class="bobot-b"><div class="bar1"><span><i class="tt-w" style="background:' + WARNA_W[k] + '"></i>' + n + '</span>' +
      '<span class="isi-w"><input type="number" min="0" max="100" step="0.1" data-k="' + k + '" aria-label="Nilai kepentingan ' + n + '"></span></div>' +
      '<input type="range" min="0" max="100" step="0.1" data-k="' + k + '" aria-label="' + n + '">' +
      '<div class="efektif" id="w' + k + '"></div></div>');
  });
  function ubah(k, v, sumber) {
    v = Math.max(0, Math.min(100, +v || 0)); bobot[k] = v;
    $$('#slider input[data-k="' + k + '"]').forEach(function (el) { if (el !== sumber) el.value = v; });
    skemaAktif = null; $$('#preset button').forEach(function (b) { b.classList.remove('on'); }); perbarui();
  }
  $$('#slider input[type=range]').forEach(function (inp) { inp.addEventListener('input', function () { ubah(+inp.getAttribute('data-k'), inp.value, inp); }); });
  $$('#slider input[type=number]').forEach(function (inp) { inp.addEventListener('change', function () { ubah(+inp.getAttribute('data-k'), inp.value, null); }); });
  $$('#preset button').forEach(function (b) { b.addEventListener('click', function () { setSkema(b.getAttribute('data-p')); }); });
  $('#unduh-csv').addEventListener('click', unduhCSV);

  var tm = $('#tema');
  TEMA.forEach(function (t) { tm.insertAdjacentHTML('beforeend', '<label data-t="' + t.id + '"><input type="radio" name="tema" value="' + t.id + '"' + (t.id === tema ? ' checked' : '') + '><span class="sw" style="background:' + t.sw + '"></span><span>' + t.nama + '<span class="ket">' + t.ket + '</span></span></label>'); });
  $$('#tema input').forEach(function (r) { r.addEventListener('change', function () { tema = r.value; if (banding) setBanding(false); terapkanTema(); }); });
  $('#op').addEventListener('input', function () { opasitas = this.value / 100; $('#nilai-op').textContent = this.value + '%'; terapkanTema(true); });
  $('#tbl-banding').addEventListener('click', function () { setBanding(!banding); });

  var TAMB = [
    { id: 'fas', nama: 'Puskesmas PONED dan RS PONEK', ket: 'Klik simbol untuk kartu fasilitas', sw: '#fff', on: true, lap: lapFas },
    { id: 'kab', nama: 'Batas kabupaten', ket: 'RBI 1:25.000', sw: '#e3c160', on: true, lap: L.layerGroup([lapKabHalo, lapKab]) },
    { id: 'kec', nama: 'Batas dan nama kecamatan', ket: '15 kecamatan', sw: 'repeating-linear-gradient(90deg,#16396b 0 5px,transparent 5px 9px)', on: false, lap: L.layerGroup([lapKec, lapLabelKec]) },
    { id: 'jalan', nama: 'Ruas jalan di zona bahaya tinggi', ket: 'Hasil Intersection, kolektor/lokal/lingkungan', sw: '#b2182b', on: false, lap: lapJalan }
  ];
  var tb = $('#tambahan');
  TAMB.forEach(function (t) {
    tb.insertAdjacentHTML('beforeend', '<label class="' + (t.on ? 'on' : '') + '"><input type="checkbox" data-id="' + t.id + '"' + (t.on ? ' checked' : '') + '><span class="sw" style="background:' + t.sw + ';' + (t.id === 'fas' ? 'background:url(markers/sym_pkm.svg) center/12px no-repeat,#fff' : '') + '"></span><span>' + t.nama + '<span class="ket">' + t.ket + '</span></span></label>');
    if (t.id === 'kab') { map.removeLayer(lapKab); map.removeLayer(lapKabHalo); t.lap.addTo(map); }
  });
  $$('#tambahan input').forEach(function (c) { c.addEventListener('change', function () { var t = TAMB.filter(function (x) { return x.id === c.getAttribute('data-id'); })[0]; if (c.checked) t.lap.addTo(map); else map.removeLayer(t.lap); c.closest('label').classList.toggle('on', c.checked); legenda(); }); });
  window._lapJalan = lapJalan;

  var ds = $('#dasar');
  DASAR.forEach(function (d) { ds.insertAdjacentHTML('beforeend', '<label class="' + (d.id === dasarAktif ? 'on' : '') + '"><input type="radio" name="dasar" value="' + d.id + '"' + (d.id === dasarAktif ? ' checked' : '') + '><span>' + d.nama + '<span class="ket">' + d.ket + '</span></span></label>'); });
  $$('#dasar input').forEach(function (r) { r.addEventListener('change', function () { map.removeLayer(dasar[dasarAktif]); dasarAktif = r.value; dasar[dasarAktif].addTo(map); $$('#dasar label').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); }); }); });

  setSkema('ahp');
  pemisahDrag();
}

function bukaTab(t) {
  $$('.tab button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t); });
  $$('.isi-tab').forEach(function (s) { s.classList.toggle('on', s.id === 't-' + t); });
  setTimeout(function () { $$('#t-' + t + ' .js-plotly-plot').forEach(function (g) { Plotly.Plots.resize(g); }); }, 20);
}

function isiKPI() {
  var s = skenario, C = STAT.cakupan, K = STAT.cakupan_ponek;
  var rr = { n: 37.0, l: 47.2 };
  var item = [
    [C['30'][s], '%', 'WUS ≤ 30 menit ke PONED/PONEK terdekat', C['30'].n],
    [C['60'][s], '%', 'WUS ≤ 60 menit ke PONED/PONEK terdekat', C['60'].n],
    [K['60'][s], '%', 'WUS ≤ 60 menit ke RS PONEK', K['60'].n],
    [rr[s], ' mnt', 'Rerata waktu tempuh berbobot WUS ke RS PONEK', rr.n]
  ];
  $('#kpi').innerHTML = item.map(function (x) {
    var d = s === 'l' ? '<div class="d ' + (x[0] === x[3] ? 'tetap' : 'turun') + '">normal ' + fmt(x[3]) + x[1].trim().replace('mnt', ' mnt') + '</div>' : '<div class="d tetap">&nbsp;</div>';
    return '<div><div class="v">' + fmt(x[0]) + '<small>' + x[1] + '</small></div>' + d + '<div class="k">' + x[2] + '</div></div>';
  }).join('');
}

function grafikKec() {
  var K = STAT.kecamatan, nm = Object.keys(K).sort(function (a, b) { return K[a].kn - K[b].kn; });
  Plotly.newPlot('grafik-kec', [
    { y: nm, x: nm.map(function (n) { return K[n].kn; }), name: 'Normal', type: 'bar', orientation: 'h', marker: { color: '#7d93b5' }, hovertemplate: '%{y}: %{x:.1f} menit<extra>Normal</extra>' },
    { y: nm, x: nm.map(function (n) { return K[n].kl; }), name: 'Longsor', type: 'bar', orientation: 'h', marker: { color: MERAH }, hovertemplate: '%{y}: %{x:.1f} menit<extra>Longsor</extra>' }
  ], {
    barmode: 'group', bargap: 0.28, bargroupgap: 0.05, margin: { l: 92, r: 10, t: 6, b: 36 }, font: FONT, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', separators: ',.',
    xaxis: { title: { text: 'Menit', font: { size: 11 } }, gridcolor: '#eef1f5', zeroline: false, ticks: 'outside', tickcolor: '#c9d1dc' },
    yaxis: { automargin: true, tickfont: { size: 11 } },
    legend: { orientation: 'h', x: 1, xanchor: 'right', y: 0.02, bgcolor: 'rgba(255,255,255,.9)' },
    shapes: [{ type: 'line', x0: 60, x1: 60, yref: 'paper', y0: 0, y1: 1, line: { color: '#9aa6b8', width: 1, dash: 'dot' } }]
  }, PLOT_CFG);
  $('#grafik-kec').on('plotly_click', function (e) { var n = e.points[0].y; bukaKec(n); });
}
function bukaKec(n) {
  var t = DESA.filter(function (f) { return f.properties.WADMKC === n; }); if (!t.length) return;
  var b = L.geoJSON({ type: 'FeatureCollection', features: t }).getBounds(), s = STAT.kecamatan[n];
  map.flyToBounds(b, { padding: [30, 30], duration: 0.8 });
  var isi = '<div class="nm">Kecamatan ' + esc(n) + '</div><table class="pf-tab">' +
    '<tr><th>WUS</th><td>' + fmt0(s.wus) + '</td></tr>' +
    '<tr><th>Ke fasilitas terdekat, normal</th><td>' + fmt(s.wn) + ' mnt</td></tr>' +
    '<tr><th>Ke fasilitas terdekat, longsor</th><td>' + fmt(s.wl) + ' mnt</td></tr>' +
    '<tr><th>Ke RS PONEK, normal</th><td>' + fmt(s.kn) + ' mnt</td></tr>' +
    '<tr><th>Ke RS PONEK, longsor</th><td>' + fmt(s.kl) + ' mnt</td></tr>' +
    '<tr><th>≤ 60 mnt ke RS PONEK</th><td>' + fmt(s.p60n) + '% → ' + fmt(s.p60l) + '%</td></tr></table>' +
    '<div class="pf-sumber">Rerata berbobot WUS; penelitian ini.</div>';
  map.once('moveend', function () { L.popup({ className: 'pk', maxWidth: 290 }).setLatLng(b.getCenter()).setContent(isi).openOn(map); });
}

/* ------------------------------------------------------------- bobot */
function setSkema(k) {
  skemaAktif = k; bobot = SKEMA[k].map(function (w) { return Math.round(w * 1000) / 10; });
  $$('#slider input').forEach(function (el) { el.value = bobot[+el.getAttribute('data-k')]; });
  $$('#preset button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-p') === k); });
  perbarui();
}
var tunda = null;
function perbarui() {
  var s = bobot.reduce(function (a, b) { return a + b; }, 0) || 1;
  NAMA_SKOR.forEach(function (n, k) { $('#w' + k).innerHTML = 'Bobot ternormalisasi <b class="num">' + fmt(bobot[k] / s, 3) + '</b> (' + fmt(bobot[k] / s * 100, 1) + '%)'; });
  $('#komposisi').innerHTML = bobot.map(function (w, k) { return '<span style="width:' + (w / s * 100) + '%;background:' + WARNA_W[k] + '" title="' + NAMA_SKOR[k] + ' ' + fmt(w / s, 3) + '"></span>'; }).join('');
  var jml = bobot.reduce(function (a, b) { return a + b; }, 0);
  $('#komp-leg').innerHTML = jml > 0 ? 'Jumlah nilai kepentingan <span class="num">' + fmt(jml, 1) + '</span>; bobot = nilai ÷ jumlah.' : '<span style="color:#c0392b">Semua nilai nol: isi minimal satu parameter.</span>';
  H = hitung(bobot);
  if (lapDesa) lapDesa.setStyle(gayaDesa);
  legenda(); tabelBanding();
  clearTimeout(tunda); tunda = setTimeout(function () { grafikTop(); if (desaPilih >= 0) profil(desaPilih); }, 60);
}
function tabelBanding() {
  var d2 = 0; for (var i = 0; i < N; i++) { var d = H.rank[i] - RANK_AHP[i]; d2 += d * d; }
  var rho = 1 - 6 * d2 / (N * (N * N - 1));
  var a20 = URUT_AHP.slice(0, 20), b20 = H.urut.slice(0, 20), sama = a20.filter(function (i) { return b20.indexOf(i) >= 0; }).length;
  var wusTop = 0, nTop = 0; for (var j = 0; j < N; j++) if (H.kelas[j] === 4) { wusTop += DESA[j].properties.pop; nTop++; }
  $('#tabel-banding').innerHTML =
    '<tr><td>Skema aktif</td><td class="r">' + (skemaAktif ? NAMA_SKEMA[skemaAktif] : 'Bobot kustom') + '</td></tr>' +
    '<tr><td>Korelasi peringkat Spearman ρ</td><td class="r num">' + fmt(rho, 3) + '</td></tr>' +
    '<tr><td>Desa tetap di 20 besar AHP</td><td class="r num">' + sama + ' dari 20</td></tr>' +
    '<tr><td>WUS di kelas tertinggi (' + nTop + ' desa)</td><td class="r num">' + fmt0(wusTop) + '</td></tr>';
}
function grafikTop() {
  var g = $('#grafik-top'); if (!g) return;
  var t = H.urut.slice(0, 10).reverse();
  Plotly.react(g, [{ type: 'bar', orientation: 'h', y: t.map(function (i) { return DESA[i].properties.NAMOBJ + ' '; }), x: t.map(function (i) { return H.idx[i]; }), customdata: t, marker: { color: t.map(function (i) { return warnaDesa(i); }), line: { color: 'rgba(6,19,39,.25)', width: 0.6 } }, text: t.map(function (i) { return fmt(H.idx[i], 2); }), textposition: 'outside', cliponaxis: false, textfont: { family: 'IBM Plex Mono, monospace', size: 10.5, color: NAVY }, hovertemplate: '%{y}<br>Kec. %{meta}<br>Indeks %{x:.2f}<extra></extra>', meta: t.map(function (i) { return DESA[i].properties.WADMKC; }) }], {
    margin: { l: 100, r: 34, t: 4, b: 30 }, font: FONT, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', separators: ',.',
    xaxis: { range: [Math.floor(H.min * 2) / 2, Math.ceil(H.max * 10) / 10 + 0.15], gridcolor: '#eef1f5', zeroline: false, title: { text: 'Indeks prioritas', font: { size: 11 } } }, yaxis: { automargin: true, tickfont: { size: 11 } }, showlegend: false
  }, PLOT_CFG);
  if (!g._klik) { g.on('plotly_click', function (e) { pilihDesa(e.points[0].customdata, true); }); g._klik = true; }
}

/* -------------------------------------------------------------- desa */
function pilihDesa(i, zoom) {
  var lama = desaPilih; desaPilih = i;
  lapDesa.eachLayer(function (l) { var k = l.feature.properties._i; if (k === i || k === lama) l.setStyle(gayaDesa(l.feature)); if (k === i) { l.bringToFront(); if (zoom) map.flyToBounds(l.getBounds(), { padding: [60, 60], maxZoom: 13, duration: 0.8 }); } });
  bukaTab('desa'); profil(i);
  $('#cari-desa').value = DESA[i].properties.NAMOBJ + ' (' + DESA[i].properties.WADMKC + ')';
}
function profil(i) {
  var p = DESA[i].properties, k = H.kelas[i];
  var teks = k >= 3 ? '#fff' : '#18212f';
  var html = '<div class="profil"><div class="atas"><div class="rk">Peringkat<span class="num">' + H.rank[i] + '</span>dari 265</div>' +
    '<div class="nm">' + esc(p.NAMOBJ) + '</div><div class="kc">Kecamatan ' + esc(p.WADMKC) + '</div>' +
    '<span class="lencana" style="background:' + WARNA5[k] + ';color:' + teks + '"><i style="background:' + teks + ';opacity:.7"></i>Prioritas ' + NAMA_KELAS[k].toLowerCase() + ' · indeks ' + fmt(H.idx[i], 2) + '</span></div>' +
    '<div class="dl">' +
    '<div>WUS (estimasi WorldPop 2023)</div><div>' + fmt0(p.pop) + '</div>' +
    '<div>Waktu tempuh normal</div><div>' + fmt(p.waktu_n) + ' mnt</div>' +
    '<div>Waktu tempuh skenario longsor</div><div>' + fmt(p.waktu_l) + ' mnt</div>' +
    '<div class="' + (p.tambah_menit > 15 ? 'naik' : '') + '">Tambahan waktu</div><div' + (p.tambah_menit > 15 ? ' style="color:#c0392b"' : '') + '>+' + fmt(p.tambah_menit) + ' mnt</div>' +
    '<div>WUS &gt; 2 jam (normal → longsor)</div><div>' + fmt(p.persen_n120) + '% → ' + fmt(p.persen_l120) + '%</div>' +
    '<div class="ket">Waktu tempuh adalah rerata berbobot WUS ke PONED/PONEK terdekat.</div></div>' +
    '<div class="graf" id="grafik-profil" style="height:190px"></div></div>';
  $('#profil').innerHTML = html;
  Plotly.newPlot('grafik-profil', [
    { type: 'bar', orientation: 'h', y: NAMA_SKOR, x: SKOR.map(function (s) { return p[s]; }), name: esc(p.NAMOBJ), marker: { color: NAVY }, hovertemplate: '%{y}: %{x:.2f}<extra>' + esc(p.NAMOBJ) + '</extra>' },
    { type: 'bar', orientation: 'h', y: NAMA_SKOR, x: MEDIAN, name: 'Median kabupaten', marker: { color: '#cfd8e5' }, hovertemplate: '%{y}: %{x:.2f}<extra>Median kabupaten</extra>' }
  ], { barmode: 'group', bargap: 0.3, margin: { l: 104, r: 10, t: 4, b: 40 }, font: FONT, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', separators: ',.', xaxis: { range: [0, 5.2], dtick: 1, title: { text: 'Rerata skor (1–5)', font: { size: 11 } }, gridcolor: '#eef1f5' }, yaxis: { autorange: 'reversed', tickfont: { size: 11 } }, legend: { orientation: 'h', y: -0.42, x: 0, font: { size: 11 } } }, PLOT_CFG);
}

function unduhCSV() {
  var b = '﻿' + ['desa', 'kecamatan', 'indeks', 'peringkat', 'kelas_kuintil', 'wus', 'waktu_normal_mnt', 'waktu_longsor_mnt', 'tambahan_mnt', 'persen_wus_gt120_normal', 'persen_wus_gt120_longsor', 'skor_waktu', 'skor_kepadatan_wus', 'skor_bahaya_longsor', 'skor_kerapatan_jalan'].join(',') + '\n';
  H.urut.forEach(function (i) {
    var p = DESA[i].properties;
    b += ['"' + p.NAMOBJ + '"', '"' + p.WADMKC + '"', H.idx[i].toFixed(4), H.rank[i], '"' + NAMA_KELAS[H.kelas[i]] + '"', Math.round(p.pop), p.waktu_n.toFixed(2), p.waktu_l.toFixed(2), p.tambah_menit.toFixed(2), p.persen_n120.toFixed(2), p.persen_l120.toFixed(2), p.sw_mean.toFixed(4), p.sp_mean.toFixed(4), p.sl_mean.toFixed(4), p.sj_mean.toFixed(4)].join(',') + '\n';
  });
  var s = bobot.reduce(function (a, c) { return a + c; }, 0) || 1;
  b += '\n"Bobot (waktu; kepadatan WUS; bahaya longsor; kerapatan jalan)","' + bobot.map(function (w) { return (w / s).toFixed(3); }).join('; ') + '"\n';
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'text/csv;charset=utf-8' }));
  a.download = 'sigap_ibu_wonosobo_desa_' + (skemaAktif || 'kustom') + '.csv'; document.body.appendChild(a); a.click(); a.remove();
}

/* ------------------------------------------------------------- tema */
function terapkanTema(hanyaOpasitas) {
  ['waktu_n', 'waktu_l', 'tambah', 'bahaya', 'kelas'].forEach(function (k) { citra[k].setOpacity(opasitas); });
  if (hanyaOpasitas !== true) {
    ['waktu_n', 'waktu_l', 'tambah', 'bahaya', 'kelas'].forEach(function (k) { if (map.hasLayer(citra[k])) map.removeLayer(citra[k]); });
    if (!banding) {
      var c = tema === 'waktu' ? citra[skenario === 'n' ? 'waktu_n' : 'waktu_l'] : citra[tema];
      if (c) c.addTo(map);
    }
    $$('#tema label').forEach(function (l) { l.classList.toggle('on', l.getAttribute('data-t') === tema); });
  }
  lapDesa.setStyle(gayaDesa);
  legenda();
}
function legenda() {
  var el = $('#legenda'); if (!el) return;
  var h = '', judul = '';
  if (banding) {
    h += '<div class="lj">Waktu tempuh (menit)</div>' + LEGENDA.waktu.b.map(function (x) { return '<div class="lb"><i style="background:' + x[0] + '"></i>' + x[1] + '</div>'; }).join('') + '<div class="lk">Kiri: kondisi normal. Kanan: skenario longsor.</div>';
  } else if (tema === 'indeks') {
    var br = [H.min].concat(H.breaks).concat([H.max]);
    h += '<div class="lj">Indeks prioritas desa</div>' + WARNA5.map(function (c, i) { return '<div class="lb"><i style="background:' + c + '"></i><span>' + NAMA_KELAS[i] + ' <span class="num" style="color:#677386;font-size:11px">' + fmt(br[i], 2) + '–' + fmt(br[i + 1], 2) + '</span></span></div>'; }).join('') +
      '<div class="lk">Kuintil, ' + (skemaAktif ? NAMA_SKEMA[skemaAktif] : 'bobot kustom') + '.</div>';
  } else {
    var L0 = LEGENDA[tema];
    h += '<div class="lj">' + L0.j + (tema === 'waktu' ? ' · ' + (skenario === 'n' ? 'normal' : 'longsor') : '') + '</div>' + L0.b.map(function (x) { return '<div class="lb"><i style="background:' + x[0] + '"></i>' + x[1] + '</div>'; }).join('') + (L0.k ? '<div class="lk">' + L0.k + '</div>' : '');
  }
  h += '<hr><div class="lb"><img src="markers/sym_pkm.svg" alt="">Puskesmas PONED</div><div class="lb"><img src="markers/sym_rs.svg" alt="">RS PONEK</div><div class="lb"><i style="background:none;border:0;border-top:3px solid #e3c160;height:0;border-radius:0"></i>Batas kabupaten</div>';
  if (window._lapJalan && map.hasLayer(window._lapJalan)) h += '<div class="lb"><i style="background:none;border:0;border-top:3px solid #b2182b;height:0;border-radius:0"></i>Jalan di zona bahaya tinggi</div>';
  var m = /^<div class="lj">([\s\S]*?)<\/div>/.exec(h); judul = m ? m[1] : 'Legenda'; h = h.replace(/^<div class="lj">[\s\S]*?<\/div>/, '');
  el.innerHTML = '<div class="lj">' + judul + '<span id="lipat-leg" title="Lipat atau buka legenda">' + (el.classList.contains('tutup') ? '+' : '−') + '</span></div><div class="lbody">' + h + '</div>';
  $('#lipat-leg').onclick = function () { el.classList.toggle('tutup'); legenda(); };
}

/* --------------------------------------------------- pembanding geser */
function setBanding(on) {
  banding = on; $('#tbl-banding').classList.toggle('on', on);
  $('#tbl-banding').lastChild.textContent = on ? 'Tutup perbandingan' : 'Bandingkan normal dan longsor';
  ['#pemisah', '#lb-kiri', '#lb-kanan'].forEach(function (s) { $(s).style.display = on ? 'block' : 'none'; });
  if (on) { citra.kiri.addTo(map); citra.kanan.addTo(map); aturPemisah(); }
  else { map.removeLayer(citra.kiri); map.removeLayer(citra.kanan); map.getPane('kiri').style.clip = ''; map.getPane('kanan').style.clip = ''; }
  terapkanTema();
}
function aturPemisah() { var w = $('#peta').clientWidth; if (swX === null || swX > w - 20) swX = Math.round(w / 2); $('#pemisah').style.left = swX + 'px'; $('#lb-kanan').style.right = ($('#hal-peta').clientWidth - w + 14) + 'px'; klip(); }
function klip() {
  if (!banding) return;
  var nw = map.containerPointToLayerPoint([0, 0]), se = map.containerPointToLayerPoint(map.getSize()), x = map.containerPointToLayerPoint([swX, 0]).x;
  map.getPane('kiri').style.clip = 'rect(' + nw.y + 'px,' + x + 'px,' + se.y + 'px,' + nw.x + 'px)';
  map.getPane('kanan').style.clip = 'rect(' + nw.y + 'px,' + se.x + 'px,' + se.y + 'px,' + x + 'px)';
}
function pemisahDrag() {
  var h = $('#pemisah .pegangan'), aktif = false;
  h.addEventListener('pointerdown', function (e) { aktif = true; h.setPointerCapture(e.pointerId); map.dragging.disable(); e.preventDefault(); });
  h.addEventListener('pointermove', function (e) { if (!aktif) return; var r = $('#peta').getBoundingClientRect(); swX = Math.max(20, Math.min(r.width - 20, e.clientX - r.left)); $('#pemisah').style.left = swX + 'px'; klip(); });
  function lepas() { aktif = false; map.dragging.enable(); }
  h.addEventListener('pointerup', lepas); h.addEventListener('pointercancel', lepas);
  window.addEventListener('resize', function () { if (banding) aturPemisah(); });
}

/* =============================================================== TUR */
var TUR = [
  { j: 'Selamat datang di peta interaktif', t: 'Tur singkat ini memperkenalkan fitur utama peta. Gunakan tombol Selanjutnya atau tombol panah pada papan ketik; tekan Esc untuk keluar kapan saja.' },
  { s: '#peta', j: 'Peta tematik', t: 'Secara bawaan, warna desa menunjukkan kelas indeks prioritas dengan bobot AHP. Arahkan kursor (atau ketuk di ponsel) ke desa untuk melihat indeks dan peringkatnya, lalu klik untuk membuka profil desa.', pos: 'dalam' },
  { s: '#legenda', j: 'Legenda', t: 'Legenda menyesuaikan tema yang aktif, termasuk rentang indeks setiap kelas yang dihitung ulang ketika bobot berubah.' },
  { s: '#skenario', tab: 'ikhtisar', j: 'Skenario normal dan longsor', t: 'Beralih ke skenario longsor untuk melihat dampak penutupan ruas jalan di zona bahaya tinggi terhadap cakupan WUS.' },
  { s: '#kpi', tab: 'ikhtisar', j: 'Indikator cakupan', t: 'Empat indikator utama mengikuti skenario yang dipilih. Pada skenario longsor, nilai kondisi normal ditampilkan sebagai pembanding.' },
  { s: '#grafik-kec', tab: 'ikhtisar', j: 'Perbandingan antarkecamatan', t: 'Rerata waktu tempuh ke RS PONEK per kecamatan. Klik batang untuk memperbesar peta ke kecamatan tersebut dan membuka ringkasannya.' },
  { s: '.tab button[data-t="desa"]', j: 'Profil desa', t: 'Tab Desa memuat pencarian, profil akses, komposisi skor terhadap median kabupaten, dan sepuluh desa dengan indeks tertinggi.' },
  { s: '#slider', tab: 'bobot', j: 'Bobot parameter', t: 'Atur nilai kepentingan setiap parameter dengan penggeser atau kotak angka; hanya parameter yang diubah yang bergerak. Bobot ternormalisasi, warna desa, peringkat, dan korelasi Spearman terhadap skema AHP diperbarui seketika.' },
  { s: '#tema', tab: 'lapisan', j: 'Tema raster 30 m', t: 'Tampilkan permukaan waktu tempuh, tambahan waktu, bahaya longsor, atau kelas indeks hasil pemodelan di QGIS.' },
  { s: '#tbl-banding', tab: 'lapisan', j: 'Pembanding geser', t: 'Belah peta menjadi kondisi normal dan skenario longsor, lalu geser pegangan di tengah untuk membandingkan keduanya pada lokasi yang sama.' },
  { s: '.leaflet-marker-icon', j: 'Kartu fasilitas', t: 'Klik simbol puskesmas atau rumah sakit untuk membuka kartu fasilitas berisi foto, atribut, dan kinerja model.' },
  { s: '.kontrol-peta', j: 'Kontrol peta', t: 'Tombol di sini mengembalikan tampilan seluruh kabupaten, menyembunyikan panel, dan memulai ulang tur ini.' }
];
var turI = 0, turOn = false;
function mulaiTur() { if (!petaSiap) return; turOn = true; turI = 0; $('#tur-blok').style.display = 'block'; $('#tur-kartu').style.display = 'block'; langkahTur(); }
function tutupTur() {
  if (!turOn) return; turOn = false;
  ['#tur-blok', '#tur-lubang', '#tur-kartu'].forEach(function (s) { $(s).style.display = 'none'; });
  try { localStorage.setItem('sigap_tur_v2', '1'); } catch (e) {}
  bukaTab('ikhtisar');
}
function langkahTur() {
  var s = TUR[turI];
  if (s.tab) bukaTab(s.tab);
  $('#tur-no').textContent = 'Langkah ' + (turI + 1) + ' dari ' + TUR.length;
  $('#tur-judul').textContent = s.j; $('#tur-teks').textContent = s.t;
  $('#tur-sp').style.width = ((turI + 1) / TUR.length * 100) + '%';
  $('#tur-mundur').disabled = turI === 0;
  $('#tur-maju').textContent = turI === TUR.length - 1 ? 'Selesai' : 'Selanjutnya';
  setTimeout(posisiTur, s.tab ? 60 : 0);
}
function posisiTur() {
  if (!turOn) return;
  var s = TUR[turI], lub = $('#tur-lubang'), k = $('#tur-kartu'), el = s.s ? $(s.s) : null;
  var vw = window.innerWidth, vh = window.innerHeight, kw = Math.min(340, vw - 24), kh = k.offsetHeight;
  if (!el || !el.getBoundingClientRect().width) { lub.style.display = 'none'; $('#tur-blok').style.background = 'rgba(6,19,39,.66)'; k.style.left = (vw - kw) / 2 + 'px'; k.style.top = Math.max(80, (vh - kh) / 2) + 'px'; return; }
  $('#tur-blok').style.background = 'transparent';
  if (el.closest('#panel') && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  var r = el.getBoundingClientRect(), p = s.pos === 'dalam' ? -3 : 6;
  lub.style.display = 'block'; lub.style.left = (r.left - p) + 'px'; lub.style.top = (r.top - p) + 'px'; lub.style.width = (r.width + 2 * p) + 'px'; lub.style.height = (r.height + 2 * p) + 'px';
  var x, y;
  if (s.pos === 'dalam') { x = r.left + 18; y = r.top + 18; if (vw < 700) { x = (vw - kw) / 2; y = r.top + r.height - kh - 14; } }
  else if (r.left - kw - 22 > 8) { x = r.left - kw - 22; y = r.top; }
  else if (r.left + r.width + kw + 22 < vw - 8) { x = r.left + r.width + 22; y = r.top; }
  else { x = r.left + r.width / 2 - kw / 2; y = r.top + r.height + 18; if (y + kh > vh - 8) y = r.top - kh - 18; }
  x = Math.max(8, Math.min(vw - kw - 8, x)); y = Math.max(70, Math.min(vh - kh - 8, y));
  k.style.left = x + 'px'; k.style.top = y + 'px';
}
$('#tur-maju').addEventListener('click', function () { if (turI < TUR.length - 1) { turI++; langkahTur(); } else tutupTur(); });
$('#tur-mundur').addEventListener('click', function () { if (turI > 0) { turI--; langkahTur(); } });
$('#tur-lewati').addEventListener('click', tutupTur);
$('#tur-blok').addEventListener('click', function () {});
document.addEventListener('keydown', function (e) { if (!turOn) return; if (e.key === 'Escape') tutupTur(); else if (e.key === 'ArrowRight') $('#tur-maju').click(); else if (e.key === 'ArrowLeft') $('#tur-mundur').click(); });
window.addEventListener('resize', function () { if (turOn) posisiTur(); });

rute();
})();
