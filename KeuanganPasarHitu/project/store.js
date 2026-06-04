/* ============================================================
   PASAR HITU — Reactive store + extra master datasets + mutations
   Loaded after data.js. Augments window.DB and exposes window.Store.
   ============================================================ */
(function () {
  const D = window.DB;
  const pad = (n) => String(n).padStart(2, '0');
  function rng(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
  const rand = rng(99);
  const pick = (a) => a[Math.floor(rand() * a.length)];

  // ---------------- Extra master data ----------------
  // Lapak (derive from pedagang + some empty/renovated)
  const jenisLapak = ['Kios Permanen', 'Los Pasar', 'Pelataran'];
  const lapaks = [];
  D.bloks.forEach(b => {
    for (let i = 1; i <= b.lapak; i++) {
      const nomor = b.kode + '-' + pad(i);
      const occupant = D.pedagang.find(p => p.lapak === nomor);
      const r = rand();
      const status = occupant ? 'terisi' : (r > 0.85 ? 'direnovasi' : 'kosong');
      lapaks.push({
        id: 'L_' + nomor, nomor, blokId: b.id, blokNama: b.nama,
        luas: [4, 6, 9, 12, 16][Math.floor(rand() * 5)],
        jenis: b.kode === 'D' ? 'Kios Permanen' : b.kode === 'E' ? 'Pelataran' : pick(jenisLapak),
        tarifSewa: occupant && occupant.sewaBulanan ? occupant.sewaBulanan : [0, 350000, 500000, 650000, 800000][Math.floor(rand() * 5)],
        status, penyewa: occupant ? occupant.nama : null, penyewaId: occupant ? occupant.id : null,
        is_active: true,
      });
    }
  });

  // Tarif retribusi master
  const tarifRetribusi = [
    { id: 'T1', nama: 'Sayur & Bumbu', jenis: 'Sayur Mayur', harian: 3000, kebersihan: 1000, keamanan: 1000 },
    { id: 'T2', nama: 'Daging & Ikan', jenis: 'Daging/Ikan', harian: 5000, kebersihan: 2000, keamanan: 1000 },
    { id: 'T3', nama: 'Sembako', jenis: 'Sembako', harian: 4000, kebersihan: 1000, keamanan: 1000 },
    { id: 'T4', nama: 'Pakaian & Kelontong', jenis: 'Non-pangan', harian: 6000, kebersihan: 1000, keamanan: 1000 },
    { id: 'T5', nama: 'Kaki Lima / Pelataran', jenis: 'Pelataran', harian: 2000, kebersihan: 1000, keamanan: 0 },
  ].map(t => ({ ...t, total: t.harian + t.kebersihan + t.keamanan, is_active: true }));

  // Vendor
  const vendors = [
    { id: 'V1', nama: 'CV Bersih Jaya', npwp: '01.234.567.8-901.000', kontak: 'Bpk. Latif', telepon: '081340012345', kategori: 'Jasa', is_active: true },
    { id: 'V2', nama: 'Toko Sumber Makmur', npwp: '—', kontak: 'Ibu Sani', telepon: '081298887766', kategori: 'Material', is_active: true },
    { id: 'V3', nama: 'PLN (Persero)', npwp: '01.000.111.2-300.000', kontak: 'Layanan 123', telepon: '123', kategori: 'Utilitas', is_active: true },
    { id: 'V4', nama: 'PDAM Maluku Tengah', npwp: '—', kontak: 'Loket PDAM', telepon: '0911341234', kategori: 'Utilitas', is_active: true },
    { id: 'V5', nama: 'Bengkel Las Amir', npwp: '—', kontak: 'Bpk. Amir', telepon: '082199001122', kategori: 'Jasa', is_active: true },
    { id: 'V6', nama: 'UD Cahaya Listrik', npwp: '02.555.444.3-200.000', kontak: 'Bpk. Yanto', telepon: '081355667788', kategori: 'Material', is_active: false },
  ];

  // Metode pembayaran master
  const metodeMaster = [
    { id: 'M1', nama: 'Tunai', is_default: true, is_active: true },
    { id: 'M2', nama: 'QRIS', is_default: false, is_active: true },
    { id: 'M3', nama: 'Transfer BCA', is_default: false, is_active: true },
    { id: 'M4', nama: 'Transfer Mandiri', is_default: false, is_active: true },
    { id: 'M5', nama: 'Cek', is_default: false, is_active: false },
  ];

  // Rekening bank
  const bankAccounts = [
    { id: 'B1', bank: 'Bank Maluku Malut', rekening: '0123-456-7890', atasNama: 'Pasar Hitu - Operasional', saldoAwal: 150000000, is_active: true },
    { id: 'B2', bank: 'BRI', rekening: '3210-01-009988-50-1', atasNama: 'Pasar Hitu - PAD', saldoAwal: 80000000, is_active: true },
    { id: 'B3', bank: 'BCA', rekening: '7788-990011', atasNama: 'Pasar Hitu - Cadangan', saldoAwal: 50000000, is_active: true },
  ];

  // Users (extend with email, username, lastLogin, blok)
  const usersFull = D.users.map((u, i) => ({
    ...u,
    username: u.nama.toLowerCase().split(' ')[0] + (i + 1),
    email: u.nama.toLowerCase().replace(/\s+/g, '.') + '@pasarhitu.id',
    bloks: u.role === 'petugas_pungut' ? [D.bloks[i % D.bloks.length].kode, D.bloks[(i + 1) % D.bloks.length].kode] : [],
    lastLogin: new Date(D.TODAY.getTime() - (i * 3 + 1) * 3600 * 1000),
    is_active: i !== 5 ? true : true,
  }));
  const roleColors = { super_admin: '#7c3aed', kepala_pasar: '#059669', bendahara: '#2563eb', petugas_pungut: '#0891b2', petugas_operasional: '#d97706', auditor: '#64748b' };
  // add a super admin
  usersFull.unshift({ id: 'u0', nama: 'Admin Sistem', role: 'super_admin', roleLabel: 'Super Admin', warna: '#7c3aed', inisial: 'AS', username: 'admin', email: 'admin@pasarhitu.id', bloks: [], lastLogin: new Date(D.TODAY.getTime() - 1800 * 1000), is_active: true });

  // Permission matrix
  const modules = ['Dashboard', 'Transaksi', 'Pedagang', 'Pungut Retribusi', 'Laporan', 'Anggaran', 'Master Data', 'User Management'];
  const actions = ['Lihat', 'Tambah', 'Edit', 'Hapus', 'Setujui'];
  const roles = [
    { key: 'super_admin', label: 'Super Admin', color: '#7c3aed' },
    { key: 'kepala_pasar', label: 'Kepala Pasar', color: '#059669' },
    { key: 'bendahara', label: 'Bendahara', color: '#2563eb' },
    { key: 'petugas_pungut', label: 'Petugas Pungut', color: '#0891b2' },
    { key: 'petugas_operasional', label: 'Operasional', color: '#d97706' },
    { key: 'auditor', label: 'Auditor', color: '#64748b' },
  ];
  function defaultPerms(roleKey, mod) {
    if (roleKey === 'super_admin') return { Lihat: true, Tambah: true, Edit: true, Hapus: true, Setujui: true };
    if (roleKey === 'auditor') return { Lihat: true, Tambah: false, Edit: false, Hapus: false, Setujui: false };
    if (roleKey === 'kepala_pasar') return { Lihat: true, Tambah: mod !== 'User Management', Edit: mod !== 'User Management', Hapus: false, Setujui: true };
    if (roleKey === 'bendahara') { const fin = ['Dashboard', 'Transaksi', 'Pedagang', 'Laporan', 'Anggaran'].includes(mod); return { Lihat: true, Tambah: fin, Edit: fin, Hapus: false, Setujui: mod === 'Transaksi' }; }
    if (roleKey === 'petugas_pungut') { const ok = ['Dashboard', 'Pedagang', 'Pungut Retribusi'].includes(mod); return { Lihat: ['Dashboard', 'Pedagang', 'Pungut Retribusi', 'Transaksi'].includes(mod), Tambah: ['Pungut Retribusi', 'Transaksi'].includes(mod), Edit: false, Hapus: false, Setujui: false }; }
    if (roleKey === 'petugas_operasional') { const ok = ['Dashboard', 'Transaksi'].includes(mod); return { Lihat: ok, Tambah: mod === 'Transaksi', Edit: false, Hapus: false, Setujui: false }; }
    return { Lihat: false, Tambah: false, Edit: false, Hapus: false, Setujui: false };
  }
  const permMatrix = {};
  roles.forEach(r => { permMatrix[r.key] = {}; modules.forEach(m => { permMatrix[r.key][m] = defaultPerms(r.key, m); }); });

  // Setoran (shift deposits)
  const setoran = [];
  for (let i = 0; i < 10; i++) {
    const date = new Date(D.TODAY); date.setDate(date.getDate() - Math.floor(i / 2));
    const petugas = pick(D.users.filter(u => u.role === 'petugas_pungut'));
    const total = Math.floor(rand() * 30 + 18) * 100000;
    const status = i === 0 ? 'menunggu' : (i === 1 ? 'menunggu' : (rand() > 0.1 ? 'diterima' : 'bermasalah'));
    setoran.push({
      id: 'S' + (i + 1), no: 'STR-20260' + (6 - Math.floor(i / 2)) + '-' + pad(i + 1), tanggal: date, petugas,
      total, jumlahTransaksi: Math.floor(rand() * 25 + 15), status,
      diterimaOleh: status === 'diterima' ? D.users[1] : null, catatan: status === 'bermasalah' ? 'Selisih Rp 50.000 — perlu klarifikasi' : '',
    });
  }

  // Audit log
  const auditActions = [
    { action: 'create', entity: 'transaksi', icon: 'Plus', warna: '#16a34a', desc: 'Membuat transaksi pemasukan' },
    { action: 'update', entity: 'transaksi', icon: 'Pencil', warna: '#d97706', desc: 'Mengubah jumlah transaksi' },
    { action: 'verify', entity: 'transaksi', icon: 'CircleCheck', warna: '#059669', desc: 'Memverifikasi transaksi' },
    { action: 'create', entity: 'pedagang', icon: 'UserPlus', warna: '#2563eb', desc: 'Mendaftarkan pedagang baru' },
    { action: 'delete', entity: 'pedagang', icon: 'UserMinus', warna: '#dc2626', desc: 'Menonaktifkan pedagang' },
    { action: 'login', entity: 'user', icon: 'LogIn', warna: '#64748b', desc: 'Masuk ke sistem' },
    { action: 'update', entity: 'master', icon: 'Database', warna: '#7c3aed', desc: 'Mengubah master tarif' },
  ];
  const auditLog = [];
  for (let i = 0; i < 28; i++) {
    const a = pick(auditActions);
    const t = new Date(D.TODAY.getTime() - i * (rand() * 5400 + 1800) * 1000);
    auditLog.push({
      id: 'AL' + (i + 1), user: pick(usersFull), ...a, time: t,
      entityId: (a.entity === 'transaksi' ? 'IN-2026' : a.entity === 'pedagang' ? 'PDG-' : 'REC-') + Math.floor(rand() * 9000 + 1000),
      old: a.action === 'update' ? (a.entity === 'transaksi' ? 'Rp 25.000' : 'Tarif Rp 3.000') : null,
      neu: a.action === 'update' ? (a.entity === 'transaksi' ? 'Rp 30.000' : 'Tarif Rp 3.500') : null,
      ip: '103.' + Math.floor(rand() * 250) + '.' + Math.floor(rand() * 250) + '.' + Math.floor(rand() * 250),
    });
  }
  auditLog.sort((a, b) => b.time - a.time);

  Object.assign(D, { lapaks, tarifRetribusi, vendors, metodeMaster, bankAccounts, usersFull, permMatrix, roles, modules, actions, setoran, auditLog, roleColors });

  // ---------------- Reactive layer ----------------
  const listeners = new Set();
  let toastFn = null;
  const Store = {
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    emit() { listeners.forEach(fn => fn()); },
    setToast(fn) { toastFn = fn; },
    toast(type, title, msg) { if (toastFn) toastFn(type, title, msg); },

    nextNo(jenis) {
      const d = D.TODAY;
      const stamp = '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
      return (jenis === 'pemasukan' ? 'IN-' : 'OUT-') + stamp + '-' + String(Math.floor(Math.random() * 9000) + 1000);
    },

    addTransaksi(tx) {
      const full = { id: 'tx_' + Date.now(), no: tx.no || Store.nextNo(tx.jenis), tanggal: new Date(), status: tx.status || 'tercatat', petugas: D.currentUser, ...tx };
      D.transaksi.unshift(full);
      D.aktivitas.unshift(full);
      // live KPI
      if (full.jenis === 'pemasukan') { D.kpi.saldoKas += full.jumlah; D.kpi.pemasukanBulan += full.jumlah; if (full.kategori && full.kategori.id === 'km1') D.kpi.retribusiHariIni += full.jumlah; }
      else { D.kpi.saldoKas -= full.jumlah; D.kpi.pengeluaranBulan += full.jumlah; }
      D.kpi.selisihBulan = D.kpi.pemasukanBulan - D.kpi.pengeluaranBulan;
      D.kpi.targetTercapai = Math.round((D.kpi.pemasukanBulan / D.kpi.targetBulan) * 100);
      Store.logAudit('create', full.jenis === 'pemasukan' ? 'transaksi' : 'transaksi', full.no, full.jenis === 'pemasukan' ? 'Plus' : 'Minus', '#16a34a', 'Mencatat ' + full.jenis);
      Store.emit();

      // Persist to Supabase (background). Requires `supabaseClient.insertTransaction`.
      if (window.supabaseClient && supabaseClient.insertTransaction) {
        try {
          const toSave = { ...full, tanggal: (full.tanggal instanceof Date) ? full.tanggal.toISOString() : full.tanggal };
          supabaseClient.insertTransaction(toSave).then(r => {
            if (r && r.id) { full.id = r.id; full.no = r.no || full.no; Store.emit(); }
          }).catch(e => console.warn('Supabase save failed', e));
        } catch (e) { console.warn('Supabase save error', e); }
      }
      return full;
    },
    verifyTransaksi(id) {
      const t = D.transaksi.find(x => x.id === id); if (t) { t.status = 'diverifikasi'; Store.logAudit('verify', 'transaksi', t.no, 'CircleCheck', '#059669', 'Memverifikasi transaksi'); Store.emit(); }
    },
    cancelTransaksi(id) {
      const t = D.transaksi.find(x => x.id === id); if (t) { t.status = 'dibatalkan'; Store.emit(); }
    },
    addPedagang(p) {
      const idx = D.pedagang.length + 1;
      const full = {
        id: 'P' + String(idx).padStart(3, '0'), kode: 'PDG-' + String(idx).padStart(4, '0'),
        tunggakan: 0, setoranBulanIni: 0, hadirBulanIni: 0, bayarHariIni: false, status: 'aktif',
        sejak: 2026, warna: ['#16a34a', '#0891b2', '#d97706', '#7c3aed', '#e11d48', '#2563eb'][idx % 6],
        blokNama: (D.bloks.find(b => b.id === p.blokId) || {}).nama || '', ...p,
      };
      D.pedagang.unshift(full);
      D.kpi.pedagangTotal++; D.kpi.pedagangAktif++;
      Store.logAudit('create', 'pedagang', full.kode, 'UserPlus', '#2563eb', 'Mendaftarkan pedagang baru');
      Store.emit();
      return full;
    },
    updatePedagang(id, patch) {
      const p = D.pedagang.find(x => x.id === id); if (p) { Object.assign(p, patch); Store.logAudit('update', 'pedagang', p.kode, 'Pencil', '#d97706', 'Mengubah data pedagang'); Store.emit(); }
    },
    catatPembayaran(pedagang, jumlah, metode) {
      const kat = D.katMasuk[0];
      const tx = Store.addTransaksi({ jenis: 'pemasukan', kategori: kat, pedagang, deskripsi: 'Retribusi harian lapak ' + pedagang.lapak, jumlah, metode: metode || 'Tunai', status: 'diverifikasi' });
      const p = D.pedagang.find(x => x.id === pedagang.id);
      if (p) { p.bayarHariIni = true; p.setoranBulanIni += jumlah; p.hadirBulanIni++; if (p.tunggakan > 0) p.tunggakan = Math.max(0, p.tunggakan - jumlah); }
      Store.emit();
      return tx;
    },
    receiveSetoran(id) {
      const s = D.setoran.find(x => x.id === id); if (s) { s.status = 'diterima'; s.diterimaOleh = D.currentUser; Store.emit(); }
    },
    addSetoran(s) {
      const full = { id: 'S' + Date.now(), no: 'STR-202606-' + String(D.setoran.length + 1).padStart(2, '0'), tanggal: new Date(), petugas: D.currentUser, status: 'menunggu', diterimaOleh: null, catatan: '', ...s };
      D.setoran.unshift(full); Store.emit(); return full;
    },
    toggleActive(list, id) {
      const x = D[list].find(i => i.id === id); if (x) { x.is_active = !x.is_active; Store.emit(); }
    },
    addMaster(list, item) {
      const full = { id: list[0].toUpperCase() + Date.now(), is_active: true, ...item };
      D[list].unshift(full); Store.emit(); return full;
    },
    setPerm(roleKey, mod, act, val) {
      D.permMatrix[roleKey][mod][act] = val; Store.emit();
    },
    addUser(u) {
      const full = { id: 'u' + Date.now(), warna: D.roleColors[u.role] || '#64748b', inisial: u.nama.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase(), lastLogin: null, is_active: true, bloks: [], ...u };
      D.usersFull.unshift(full); Store.emit(); return full;
    },
    toggleUser(id) {
      const u = D.usersFull.find(x => x.id === id); if (u) { u.is_active = !u.is_active; Store.emit(); }
    },
    logAudit(action, entity, entityId, icon, warna, desc) {
      D.auditLog.unshift({ id: 'AL' + Date.now(), user: D.currentUser, action, entity, entityId, icon, warna, desc, time: new Date(), old: null, neu: null, ip: '103.20.10.5' });
    },
  };
  window.Store = Store;

  // If Supabase client is available, fetch persisted transactions and populate store
  if (window.supabaseClient && supabaseClient.fetchTransactions) {
    supabaseClient.fetchTransactions().then(rows => {
      if (rows && rows.length) {
        D.transaksi = rows.map(r => ({
          id: r.id || ('tx_' + Date.now()),
          no: r.no || r.id || '',
          jenis: r.jenis || 'pemasukan',
          tanggal: r.tanggal ? new Date(r.tanggal) : new Date(),
          kategori: r.kategori || null,
          pedagang: r.pedagang || null,
          deskripsi: r.deskripsi || '',
          jumlah: r.jumlah || 0,
          metode: r.metode || 'Tunai',
          petugas: r.petugas || D.currentUser,
          status: r.status || 'tercatat',
          vendor: r.vendor || null,
        }));
        D.aktivitas = D.transaksi.slice(0, 24);
        Store.emit();
      }
    }).catch(err => console.warn('Supabase fetch failed', err));
  }
})();
