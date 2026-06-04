/* ============================================================
   PASAR HITU — Sample data + helpers (plain JS, global DB)
   ============================================================ */
(function () {
  // ---------- Formatters ----------
  const rp = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  function formatRupiah(n) { return rp.format(Math.round(n || 0)); }
  function formatRupiahShort(n) {
    const a = Math.abs(n);
    if (a >= 1e9) return 'Rp ' + (n / 1e9).toFixed(a >= 1e10 ? 0 : 1).replace('.', ',') + ' M';
    if (a >= 1e6) return 'Rp ' + (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace('.', ',') + ' jt';
    if (a >= 1e3) return 'Rp ' + Math.round(n / 1e3) + ' rb';
    return 'Rp ' + Math.round(n);
  }
  function formatNum(n) { return new Intl.NumberFormat('id-ID').format(Math.round(n || 0)); }

  const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const BULAN_SINGKAT = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const HARI = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

  function pad(n) { return String(n).padStart(2, '0'); }
  function fmtTanggal(d) { d = new Date(d); return `${pad(d.getDate())} ${BULAN[d.getMonth()]} ${d.getFullYear()}`; }
  function fmtTanggalSingkat(d) { d = new Date(d); return `${pad(d.getDate())} ${BULAN_SINGKAT[d.getMonth()]} ${d.getFullYear()}`; }
  function fmtHariTanggal(d) { d = new Date(d); return `${HARI[d.getDay()]}, ${fmtTanggal(d)}`; }
  function fmtJam(d) { d = new Date(d); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }
  function timeAgo(d) {
    const s = (Date.now() - new Date(d).getTime()) / 1000;
    if (s < 60) return 'baru saja';
    if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
    if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
    if (s < 172800) return 'kemarin';
    return Math.floor(s / 86400) + ' hari lalu';
  }

  const TODAY = new Date('2026-05-18T14:32:00');
  function daysAgo(n, h, m) { const d = new Date(TODAY); d.setDate(d.getDate() - n); if (h != null) d.setHours(h, m || 0, 0, 0); return d; }

  // ---------- Master: kategori ----------
  const katMasuk = [
    { id: 'km1', nama: 'Retribusi Harian', warna: '#16a34a', icon: 'HandCoins' },
    { id: 'km2', nama: 'Sewa Kios / Los', warna: '#0891b2', icon: 'Store' },
    { id: 'km3', nama: 'Iuran Listrik & Air', warna: '#d97706', icon: 'Zap' },
    { id: 'km4', nama: 'Retribusi Parkir', warna: '#7c3aed', icon: 'CircleParking' },
    { id: 'km5', nama: 'Sewa Toilet / MCK', warna: '#0ea5e9', icon: 'Droplets' },
    { id: 'km6', nama: 'Denda Pelanggaran', warna: '#e11d48', icon: 'Gavel' },
    { id: 'km7', nama: 'Pemasukan Lain', warna: '#64748b', icon: 'Plus' },
  ];
  const katKeluar = [
    { id: 'kk1', nama: 'Gaji Pegawai', warna: '#dc2626', icon: 'Users' },
    { id: 'kk2', nama: 'Biaya Kebersihan', warna: '#0891b2', icon: 'Trash2' },
    { id: 'kk3', nama: 'Biaya Listrik', warna: '#d97706', icon: 'Zap' },
    { id: 'kk4', nama: 'Biaya Air', warna: '#0ea5e9', icon: 'Droplets' },
    { id: 'kk5', nama: 'Pemeliharaan', warna: '#7c3aed', icon: 'Wrench' },
    { id: 'kk6', nama: 'Keamanan', warna: '#475569', icon: 'ShieldCheck' },
    { id: 'kk7', nama: 'Setoran PAD', warna: '#059669', icon: 'Landmark' },
    { id: 'kk8', nama: 'Operasional Kantor', warna: '#9333ea', icon: 'Printer' },
  ];

  // ---------- Blok ----------
  const bloks = [
    { id: 'A', kode: 'A', nama: 'Blok Sayur & Bumbu', lapak: 28 },
    { id: 'B', kode: 'B', nama: 'Blok Daging & Ikan', lapak: 22 },
    { id: 'C', kode: 'C', nama: 'Blok Sembako', lapak: 24 },
    { id: 'D', kode: 'D', nama: 'Blok Pakaian & Kelontong', lapak: 18 },
    { id: 'E', kode: 'E', nama: 'Pelataran & Kaki Lima', lapak: 30 },
  ];

  // ---------- Petugas ----------
  const users = [
    { id: 'u1', nama: 'Hasan Wattimena', role: 'kepala_pasar', roleLabel: 'Kepala Pasar', warna: '#059669', inisial: 'HW' },
    { id: 'u2', nama: 'Siti Maryam', role: 'bendahara', roleLabel: 'Bendahara', warna: '#2563eb', inisial: 'SM' },
    { id: 'u3', nama: 'Yusuf Latuconsina', role: 'petugas_pungut', roleLabel: 'Petugas Pungut', warna: '#0891b2', inisial: 'YL' },
    { id: 'u4', nama: 'Rahma Sangadji', role: 'petugas_pungut', roleLabel: 'Petugas Pungut', warna: '#0891b2', inisial: 'RS' },
    { id: 'u5', nama: 'Abdul Rivai', role: 'petugas_operasional', roleLabel: 'Operasional', warna: '#d97706', inisial: 'AR' },
    { id: 'u6', nama: 'Nurlaila Tan', role: 'auditor', roleLabel: 'Auditor', warna: '#64748b', inisial: 'NT' },
  ];
  const currentUser = users[0]; // Kepala Pasar

  // ---------- Pedagang ----------
  const dagangan = ['Sayur Mayur','Bumbu Dapur','Ikan Segar','Daging Sapi','Daging Ayam','Beras & Sembako','Buah-buahan','Pakaian','Kelontong','Jajanan & Kue','Sembako','Ikan Asin','Rempah','Telur','Tahu Tempe'];
  const namaDepan = ['Abdul','Siti','Hadi','Ramli','Wati','Jamal','Nuraini','Salim','Fatma','Umar','Hasni','Rusdi','Maimuna','Idris','Halima','Bakri','Saida','Taufik','Rahmi','Yahya','Karim','Mariam','Sahdan','Lutfi','Aisyah','Hamid','Zubaida','Ridwan','Najwa','Hamzah'];
  const namaBelakang = ['Latuconsina','Wattimena','Sangadji','Tomagola','Rumbouw','Soulisa','Pelupessy','Tehuayo','Mahu','Kaplale','Hatuwe','Lestaluhu','Nukuhaly','Tuasamu','Ohorella'];

  function rng(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
  const rand = rng(42);
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  const pedagang = [];
  for (let i = 0; i < 64; i++) {
    const blok = bloks[Math.floor(i / 13) % bloks.length];
    const tarif = [2000, 3000, 4000, 5000, 6000, 8000][Math.floor(rand() * 6)];
    const r = rand();
    const status = r > 0.88 ? 'bermasalah' : (r > 0.82 ? 'nonaktif' : 'aktif');
    const tunggakan = status === 'bermasalah' ? Math.floor(rand() * 12 + 4) * tarif : (rand() > 0.7 ? Math.floor(rand() * 3 + 1) * tarif : 0);
    const bayarHariIni = status === 'aktif' && rand() > 0.32;
    pedagang.push({
      id: 'P' + String(i + 1).padStart(3, '0'),
      kode: 'PDG-' + String(i + 1).padStart(4, '0'),
      nama: pick(namaDepan) + ' ' + pick(namaBelakang),
      nik: '81710' + Math.floor(rand() * 1e10).toString().padStart(11, '0'),
      hp: '0812' + Math.floor(rand() * 1e8).toString().padStart(8, '0'),
      blokId: blok.id, blokNama: blok.nama,
      lapak: blok.kode + '-' + String((i % 13) + 1).padStart(2, '0'),
      dagangan: pick(dagangan),
      tarif, tunggakan,
      sewaBulanan: blok.kode === 'D' || rand() > 0.6 ? [350000, 500000, 650000, 800000][Math.floor(rand() * 4)] : 0,
      status, bayarHariIni,
      setoranBulanIni: Math.floor(rand() * 18 + 6) * tarif,
      hadirBulanIni: Math.floor(rand() * 8 + 14),
      sejak: 2018 + Math.floor(rand() * 7),
      warna: ['#16a34a','#0891b2','#d97706','#7c3aed','#e11d48','#2563eb'][i % 6],
    });
  }

  // ---------- Transaksi ----------
  // Transaksi sekarang disimpan pada database (Supabase). Hapus data dummy.
  const metode = ['Tunai', 'QRIS', 'Transfer Bank'];
  const transaksi = [];

  function fmtNoDate(d) { d = new Date(d); return '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }

  // ---------- Aggregates ----------
  function sum(arr, f) { return arr.reduce((a, x) => a + f(x), 0); }
  const todayTx = transaksi.filter(t => new Date(t.tanggal).toDateString() === TODAY.toDateString());
  const monthTx = transaksi.filter(t => new Date(t.tanggal).getMonth() === TODAY.getMonth());

  const pemasukanBulan = 248_650_000 + sum(monthTx.filter(t => t.jenis === 'pemasukan'), t => t.jumlah);
  const pengeluaranBulan = 176_240_000 + sum(monthTx.filter(t => t.jenis === 'pengeluaran'), t => t.jumlah);
  const saldoKas = 312_480_000;

  const kpi = {
    saldoKas,
    saldoKasDelta: 4_250_000,
    pemasukanBulan,
    pemasukanDelta: 12.4,
    pengeluaranBulan,
    pengeluaranDelta: -3.1,
    selisihBulan: pemasukanBulan - pengeluaranBulan,
    pedagangAktif: pedagang.filter(p => p.status === 'aktif').length,
    pedagangTotal: pedagang.length,
    retribusiHariIni: sum(todayTx.filter(t => t.jenis === 'pemasukan' && t.kategori.id === 'km1'), t => t.jumlah) + 1_240_000,
    belumBayar: pedagang.filter(p => p.status === 'aktif' && !p.bayarHariIni).length,
    targetBulan: 285_000_000,
    targetTercapai: Math.round((pemasukanBulan / 285_000_000) * 100),
  };

  // ---------- Chart series ----------
  // Combo: 7 hari terakhir
  const serial7 = [];
  let runSaldo = saldoKas - 40_000_000;
  for (let d = 6; d >= 0; d--) {
    const date = daysAgo(d);
    const dayTx = transaksi.filter(t => new Date(t.tanggal).toDateString() === date.toDateString());
    const masuk = sum(dayTx.filter(t => t.jenis === 'pemasukan'), t => t.jumlah) + 6_500_000 + Math.floor(rand() * 3_000_000);
    const keluar = sum(dayTx.filter(t => t.jenis === 'pengeluaran'), t => t.jumlah) + 2_000_000 + Math.floor(rand() * 2_000_000);
    runSaldo += masuk - keluar;
    serial7.push({ label: HARI[date.getDay()].slice(0, 3), tanggal: fmtTanggalSingkat(date), masuk, keluar, saldo: runSaldo });
  }

  // 30 hari (mingguan buckets) and 12 bulan for toggle
  const serial30 = [];
  for (let w = 0; w < 4; w++) {
    serial30.push({ label: 'Mg ' + (w + 1), masuk: 42_000_000 + Math.floor(rand() * 22_000_000), keluar: 30_000_000 + Math.floor(rand() * 14_000_000), saldo: 0 });
  }
  let s30 = saldoKas - 60_000_000; serial30.forEach(x => { s30 += x.masuk - x.keluar; x.saldo = s30; });

  const serial12 = [];
  let s12 = saldoKas - 200_000_000;
  for (let m = 0; m < 12; m++) {
    const masuk = 180_000_000 + Math.floor(rand() * 90_000_000) + m * 4_000_000;
    const keluar = 140_000_000 + Math.floor(rand() * 50_000_000) + m * 2_000_000;
    s12 += masuk - keluar;
    serial12.push({ label: BULAN_SINGKAT[m], masuk, keluar, saldo: s12 });
  }

  // Donut: distribusi pemasukan
  const distMasuk = [
    { nama: 'Retribusi Harian', nilai: 96_500_000, warna: '#16a34a' },
    { nama: 'Sewa Kios / Los', nilai: 78_200_000, warna: '#0891b2' },
    { nama: 'Iuran Listrik & Air', nilai: 34_800_000, warna: '#d97706' },
    { nama: 'Retribusi Parkir', nilai: 21_400_000, warna: '#7c3aed' },
    { nama: 'Lain-lain', nilai: 17_750_000, warna: '#64748b' },
  ];
  const distKeluar = [
    { nama: 'Gaji Pegawai', nilai: 62_500_000, warna: '#dc2626' },
    { nama: 'Setoran PAD', nilai: 45_000_000, warna: '#059669' },
    { nama: 'Listrik & Air', nilai: 28_300_000, warna: '#d97706' },
    { nama: 'Pemeliharaan', nilai: 19_640_000, warna: '#7c3aed' },
    { nama: 'Kebersihan & Lain', nilai: 20_800_000, warna: '#0891b2' },
  ];

  // Top pedagang
  const topPedagang = [...pedagang].sort((a, b) => b.setoranBulanIni - a.setoranBulanIni).slice(0, 8);

  // Aktivitas feed = recent tx
  const aktivitas = transaksi.slice(0, 24);

  // ---------- Anggaran ----------
  const targetData = katMasuk.slice(0, 5).map((k, i) => {
    const target = [55_000_000, 38_000_000, 18_000_000, 12_000_000, 9_000_000][i];
    const aktual = Math.round(target * (0.62 + rand() * 0.55));
    return { nama: k.nama, warna: k.warna, target, aktual };
  });
  const anggaranData = katKeluar.slice(0, 6).map((k, i) => {
    const anggaran = [28_000_000, 12_000_000, 15_000_000, 8_000_000, 10_000_000, 6_000_000][i];
    const aktual = Math.round(anggaran * (0.5 + rand() * 0.7));
    return { nama: k.nama, warna: k.warna, anggaran, aktual };
  });

  // ---------- Notifikasi ----------
  const notifikasi = [
    { id: 'n1', grup: 'Approval', icon: 'ShieldAlert', warna: '#d97706', judul: 'Pengeluaran besar menunggu persetujuan', pesan: 'Pemeliharaan atap Blok B — Rp 8.500.000', waktu: daysAgo(0, 11, 20), unread: true },
    { id: 'n2', grup: 'Sistem', icon: 'TriangleAlert', warna: '#dc2626', judul: 'Anggaran Listrik 86% terpakai', pesan: 'Sisa anggaran bulan ini Rp 2.100.000', waktu: daysAgo(0, 9, 5), unread: true },
    { id: 'n3', grup: 'Saya', icon: 'CircleCheck', warna: '#16a34a', judul: 'Setoran shift diterima', pesan: 'Yusuf menyetor Rp 3.840.000 ke bendahara', waktu: daysAgo(0, 8, 12), unread: true },
    { id: 'n4', grup: 'Sistem', icon: 'CalendarClock', warna: '#2563eb', judul: 'Setoran PAD jatuh tempo H-7', pesan: 'Setoran ke Pemda — estimasi Rp 45.000.000', waktu: daysAgo(1, 16, 0), unread: false },
    { id: 'n5', grup: 'Saya', icon: 'UserPlus', warna: '#7c3aed', judul: 'Pedagang baru terdaftar', pesan: 'Mariam Soulisa — Lapak A-14', waktu: daysAgo(1, 10, 30), unread: false },
  ];

  // ---------- Expose ----------
  window.DB = {
    formatRupiah, formatRupiahShort, formatNum, fmtTanggal, fmtTanggalSingkat, fmtHariTanggal, fmtJam, timeAgo,
    BULAN, BULAN_SINGKAT, HARI, TODAY,
    katMasuk, katKeluar, bloks, users, currentUser, pedagang, transaksi,
    todayTx, kpi, serial7, serial30, serial12, distMasuk, distKeluar, topPedagang, aktivitas,
    targetData, anggaranData, notifikasi, metode,
  };
})();
