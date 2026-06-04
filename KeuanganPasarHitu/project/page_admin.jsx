/* ============================================================
   PASAR HITU — Master Data, User Management, Audit Log, Pengaturan, Profil
   ============================================================ */
const { useState: useSx } = React;

/* ====================== MASTER DATA ====================== */
const MASTER_MENU = [
  { id: 'lapak', nama: 'Lapak / Kios', icon: 'Store', warna: '#059669' },
  { id: 'tarif', nama: 'Tarif Retribusi', icon: 'Coins', warna: '#d97706' },
  { id: 'kat_masuk', nama: 'Kategori Pemasukan', icon: 'ArrowDownToLine', warna: '#16a34a' },
  { id: 'kat_keluar', nama: 'Kategori Pengeluaran', icon: 'ArrowUpFromLine', warna: '#dc2626' },
  { id: 'vendor', nama: 'Vendor / Pemasok', icon: 'Building2', warna: '#2563eb' },
  { id: 'metode', nama: 'Metode Pembayaran', icon: 'CreditCard', warna: '#7c3aed' },
  { id: 'bank', nama: 'Bank / Rekening', icon: 'Landmark', warna: '#0891b2' },
  { id: 'blok', nama: 'Lokasi Blok', icon: 'MapPin', warna: '#e11d48' },
];

function MasterData() {
  const [active, setActive] = useSx(null);
  if (active === 'lapak') return <MasterWrap title="Master Lapak / Kios" onBack={() => setActive(null)}><Lapak /></MasterWrap>;
  if (active === 'vendor') return <MasterWrap title="Master Vendor / Pemasok" onBack={() => setActive(null)}><Vendor /></MasterWrap>;
  if (active) { const m = MASTER_MENU.find(x => x.id === active); return <MasterWrap title={'Master ' + m.nama} onBack={() => setActive(null)}><MasterTable kind={active} /></MasterWrap>; }
  return (
    <div className="anim-page">
      <p className="text-muted" style={{ margin: '0 0 16px', fontSize: '.92em' }}>Kelola data acuan sistem. Record yang sudah dipakai pada transaksi hanya dapat dinonaktifkan, tidak dihapus permanen.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px,1fr))', gap: 14 }}>
        {MASTER_MENU.map(m => {
          const count = { lapak: DB.lapaks.length, tarif: DB.tarifRetribusi.length, kat_masuk: DB.katMasuk.length, kat_keluar: DB.katKeluar.length, vendor: DB.vendors.length, metode: DB.metodeMaster.length, bank: DB.bankAccounts.length, blok: DB.bloks.length }[m.id];
          return (
            <button key={m.id} className="card clickable" onClick={() => setActive(m.id)} style={{ padding: 18, textAlign: 'left', font: 'inherit', cursor: 'pointer', transition: 'transform .15s, box-shadow .15s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: m.warna + '22', color: m.warna, display: 'grid', placeItems: 'center' }}><Icon name={m.icon} size={22} /></div>
                <Icon name="ArrowRight" size={18} style={{ color: 'var(--text-muted)' }} />
              </div>
              <div style={{ fontWeight: 700, fontSize: '.96em' }}>{m.nama}</div>
              <div className="text-muted" style={{ fontSize: '.8em', marginTop: 2 }}>{count} data</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
function MasterWrap({ title, onBack, children }) {
  return (
    <div className="anim-page">
      <button className="btn btn-ghost" onClick={onBack} style={{ marginBottom: 14, paddingLeft: 6 }}><Icon name="ArrowLeft" size={18} />Kembali ke Master Data</button>
      {children}
    </div>
  );
}

function MasterTable({ kind }) {
  const toast = useToast(); const store = useStore();
  const [form, setForm] = useSx(false);
  const cfg = {
    tarif: { list: 'tarifRetribusi', cols: [['nama', 'Nama Tarif'], ['jenis', 'Jenis Dagangan'], ['harian', 'Harian', 'rp'], ['total', 'Total/Hari', 'rp']] },
    kat_masuk: { list: 'katMasuk', cols: [['nama', 'Nama Kategori'], ['warna', 'Warna', 'color']] },
    kat_keluar: { list: 'katKeluar', cols: [['nama', 'Nama Kategori'], ['warna', 'Warna', 'color']] },
    metode: { list: 'metodeMaster', cols: [['nama', 'Nama Metode'], ['is_default', 'Default', 'bool']] },
    bank: { list: 'bankAccounts', cols: [['bank', 'Bank'], ['rekening', 'No. Rekening'], ['atasNama', 'Atas Nama'], ['saldoAwal', 'Saldo Awal', 'rp']] },
    blok: { list: 'bloks', cols: [['kode', 'Kode'], ['nama', 'Nama Blok'], ['lapak', 'Jumlah Lapak']] },
  }[kind];
  const items = DB[cfg.list];
  const hasActive = items[0] && 'is_active' in items[0];
  function cell(it, c) {
    const v = it[c[0]];
    if (c[2] === 'rp') return DB.formatRupiah(v || 0);
    if (c[2] === 'color') return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><span style={{ width: 16, height: 16, borderRadius: 5, background: v, border: '1px solid var(--border-2)' }}></span><span style={{ fontFamily: 'monospace', fontSize: '.85em' }}>{v}</span></span>;
    if (c[2] === 'bool') return v ? <Badge color="var(--brand)" soft="var(--brand-soft)">Ya</Badge> : <span className="text-muted">—</span>;
    return v;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button className="btn btn-primary" onClick={() => setForm(true)}><Icon name="Plus" size={17} />Tambah Data</button></div>
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl">
            <thead><tr>{cfg.cols.map(c => <th key={c[0]} style={{ textAlign: c[2] === 'rp' ? 'right' : 'left' }}>{c[1]}</th>)}{hasActive && <th>Status</th>}<th></th></tr></thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id} style={{ cursor: 'default', opacity: hasActive && !it.is_active ? 0.5 : 1 }}>
                  {cfg.cols.map(c => <td key={c[0]} style={{ textAlign: c[2] === 'rp' ? 'right' : 'left', fontWeight: c[0] === 'nama' || c[0] === 'bank' ? 600 : 400 }}>{cell(it, c)}</td>)}
                  {hasActive && <td><Badge color={it.is_active ? 'var(--income)' : 'var(--text-muted)'} soft={it.is_active ? 'var(--income-soft)' : 'var(--surface-3)'} dot>{it.is_active ? 'Aktif' : 'Nonaktif'}</Badge></td>}
                  <td style={{ textAlign: 'right' }}>{hasActive ? <Switch checked={it.is_active} onChange={() => { store.toggleActive(cfg.list, it.id); toast.info(it.is_active ? 'Dinonaktifkan' : 'Diaktifkan', it.nama || it.bank); }} label="Aktif" /> : <button className="btn btn-ghost btn-icon" onClick={() => toast.info('Edit', 'Edit data master')}><Icon name="Pencil" size={15} /></button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {form && <MasterAddForm kind={kind} cfg={cfg} onClose={() => setForm(false)} />}
    </div>
  );
}
function MasterAddForm({ kind, cfg, onClose }) {
  const toast = useToast(); const store = useStore();
  const [f, setF] = useSx({});
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const fields = cfg.cols.filter(c => c[0] !== 'total');
  return (
    <Modal open onClose={onClose} width={440}>
      <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', fontWeight: 800, display: 'flex', justifyContent: 'space-between' }}>Tambah Data<button className="btn btn-ghost btn-icon" onClick={onClose} style={{ padding: 2 }}><Icon name="X" size={20} /></button></div>
      <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 13 }}>
        {fields.map(c => (
          <Field key={c[0]} label={c[1]}>
            {c[2] === 'rp' ? <RupiahInput value={f[c[0]] || 0} onChange={v => set(c[0], v)} />
              : c[2] === 'color' ? <input className="field" type="text" value={f[c[0]] || '#059669'} onChange={e => set(c[0], e.target.value)} placeholder="#059669" />
                : c[2] === 'bool' ? <Switch checked={!!f[c[0]]} onChange={v => set(c[0], v)} label={c[1]} />
                  : <input className="field" value={f[c[0]] || ''} onChange={e => set(c[0], e.target.value)} />}
          </Field>
        ))}
      </div>
      <div style={{ padding: '16px 22px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Batal</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { const nameKey = cfg.cols[0][0]; if (!f[nameKey]) { toast.error(cfg.cols[0][1] + ' wajib diisi'); return; } if (kind === 'tarif') f.total = (f.harian || 0); store.addMaster(cfg.list, f); toast.success('Data ditambahkan'); onClose(); }}><Icon name="Check" size={17} />Simpan</button>
      </div>
    </Modal>
  );
}

/* ====================== USER MANAGEMENT ====================== */
function UserManagement() {
  const toast = useToast(); const store = useStore();
  const [tab, setTab] = useSx('akun');
  const [q, setQ] = useSx('');
  const [form, setForm] = useSx(false);
  const list = DB.usersFull.filter(u => !q || u.nama.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div className="seg"><button className={tab === 'akun' ? 'active' : ''} onClick={() => setTab('akun')}>Akun Pengguna</button><button className={tab === 'akses' ? 'active' : ''} onClick={() => setTab('akses')}>Role &amp; Hak Akses</button></div>
        {tab === 'akun' && <button className="btn btn-primary" onClick={() => setForm(true)}><Icon name="UserPlus" size={17} />Tambah Pengguna</button>}
      </div>

      {tab === 'akun' ? (
        <React.Fragment>
          <div className="card" style={{ padding: 12 }}>
            <div style={{ position: 'relative', maxWidth: 320 }}>
              <Icon name="Search" size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="field" style={{ paddingLeft: 38 }} placeholder="Cari nama atau email…" value={q} onChange={e => setQ(e.target.value)} />
            </div>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table className="tbl">
                <thead><tr><th>Pengguna</th><th>Username</th><th>Role</th><th>Blok</th><th>Terakhir Login</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {list.map(u => (
                    <tr key={u.id} style={{ cursor: 'default', opacity: u.is_active ? 1 : 0.55 }}>
                      <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Avatar user={u} size={32} /><span><div style={{ fontWeight: 600 }}>{u.nama}</div><div className="text-muted" style={{ fontSize: '.78em' }}>{u.email}</div></span></span></td>
                      <td style={{ fontFamily: 'monospace', fontSize: '.86em' }}>{u.username}</td>
                      <td><Badge color={DB.roleColors[u.role]} style={{ background: DB.roleColors[u.role] + '22' }}>{u.roleLabel}</Badge></td>
                      <td>{u.bloks && u.bloks.length ? u.bloks.join(', ') : <span className="text-muted">—</span>}</td>
                      <td className="text-muted" style={{ fontSize: '.84em' }}>{u.lastLogin ? DB.timeAgo(u.lastLogin) : 'Belum pernah'}</td>
                      <td><Badge color={u.is_active ? 'var(--income)' : 'var(--text-muted)'} soft={u.is_active ? 'var(--income-soft)' : 'var(--surface-3)'} dot>{u.is_active ? 'Aktif' : 'Nonaktif'}</Badge></td>
                      <td style={{ textAlign: 'right' }}><Switch checked={u.is_active} onChange={() => { store.toggleUser(u.id); toast.info(u.is_active ? 'Akun dinonaktifkan' : 'Akun diaktifkan', u.nama); }} label="Aktif" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </React.Fragment>
      ) : <PermMatrix />}

      {form && <UserForm onClose={() => setForm(false)} />}
    </div>
  );
}
function PermMatrix() {
  const store = useStore(); const toast = useToast();
  const [role, setRole] = useSx('bendahara');
  const r = DB.roles.find(x => x.key === role);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card" style={{ padding: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="text-muted" style={{ fontSize: '.84em', fontWeight: 600, marginRight: 4 }}>Pilih role:</span>
        {DB.roles.map(rr => (
          <button key={rr.key} onClick={() => setRole(rr.key)} className="badge" style={{ cursor: 'pointer', padding: '8px 13px', fontSize: '.82em', border: '1px solid ' + (role === rr.key ? rr.color : 'var(--border-2)'), background: role === rr.key ? rr.color + '22' : 'var(--surface)', color: role === rr.key ? rr.color : 'var(--text-2)' }}>{rr.label}</button>
        ))}
      </div>
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl">
            <thead><tr><th>Modul</th>{DB.actions.map(a => <th key={a} style={{ textAlign: 'center' }}>{a}</th>)}</tr></thead>
            <tbody>
              {DB.modules.map(m => (
                <tr key={m} style={{ cursor: 'default' }}>
                  <td style={{ fontWeight: 600 }}>{m}</td>
                  {DB.actions.map(a => {
                    const on = DB.permMatrix[role][m][a];
                    const locked = role === 'super_admin';
                    return (
                      <td key={a} style={{ textAlign: 'center' }}>
                        <button onClick={() => { if (locked) { toast.info('Super Admin', 'Akses penuh tidak dapat diubah'); return; } store.setPerm(role, m, a, !on); }} aria-label={a + ' ' + m}
                          style={{ width: 26, height: 26, borderRadius: 8, border: '1px solid ' + (on ? r.color : 'var(--border-2)'), background: on ? r.color : 'var(--surface)', color: '#fff', cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                          {on && <Icon name="Check" size={15} stroke={3} />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
function UserForm({ onClose }) {
  const toast = useToast(); const store = useStore();
  const [f, setF] = useSx({ nama: '', username: '', email: '', role: 'bendahara' });
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  return (
    <Modal open onClose={onClose} width={460}>
      <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', fontWeight: 800, display: 'flex', justifyContent: 'space-between' }}>Tambah Pengguna<button className="btn btn-ghost btn-icon" onClick={onClose} style={{ padding: 2 }}><Icon name="X" size={20} /></button></div>
      <div style={{ padding: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Field label="Nama Lengkap" req full><input className="field" value={f.nama} onChange={e => set('nama', e.target.value)} /></Field>
        <Field label="Username"><input className="field" value={f.username} onChange={e => set('username', e.target.value)} /></Field>
        <Field label="Email"><input className="field" value={f.email} onChange={e => set('email', e.target.value)} /></Field>
        <Field label="Role" full><select className="field" value={f.role} onChange={e => set('role', e.target.value)}>{DB.roles.map(r => <option key={r.key} value={r.key}>{r.label}</option>)}</select></Field>
      </div>
      <div style={{ padding: '0 22px 16px' }}><div style={{ padding: 12, borderRadius: 11, background: 'var(--brand-soft)', fontSize: '.82em', color: 'var(--text-2)', display: 'flex', gap: 9 }}><Icon name="KeyRound" size={16} style={{ color: 'var(--brand)', flex: 'none' }} />Password sementara akan dibuat otomatis & dikirim via WhatsApp/email.</div></div>
      <div style={{ padding: '0 22px 20px', display: 'flex', gap: 10 }}>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Batal</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { if (!f.nama.trim()) { toast.error('Nama wajib diisi'); return; } const r = DB.roles.find(x => x.key === f.role); store.addUser({ ...f, roleLabel: r.label }); toast.success('Pengguna ditambahkan', f.nama + ' · password terkirim'); onClose(); }}><Icon name="Check" size={17} />Simpan</button>
      </div>
    </Modal>
  );
}

/* ====================== AUDIT LOG ====================== */
function AuditLog() {
  const [filter, setFilter] = useSx('');
  const [expand, setExpand] = useSx(null);
  const list = DB.auditLog.filter(a => !filter || a.action === filter);
  const actColor = { create: 'var(--income)', update: 'var(--amber)', delete: 'var(--expense)', verify: 'var(--brand)', login: 'var(--text-muted)' };
  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <Icon name="Info" size={16} style={{ color: 'var(--text-muted)' }} />
        <span className="text-muted" style={{ fontSize: '.84em', flex: 1, minWidth: 200 }}>Semua perubahan tercatat permanen. Tidak ada hard delete — hanya soft delete dengan jejak audit.</span>
        <div className="seg">{[['', 'Semua'], ['create', 'Buat'], ['update', 'Ubah'], ['verify', 'Verifikasi'], ['delete', 'Hapus'], ['login', 'Login']].map(([v, l]) => <button key={v} className={filter === v ? 'active' : ''} onClick={() => setFilter(v)}>{l}</button>)}</div>
      </div>
      <div className="card" style={{ overflow: 'hidden' }}>
        {list.map((a, i) => (
          <div key={a.id} style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border)' }}>
            <div className="clickable" onClick={() => setExpand(expand === a.id ? null : a.id)} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '13px 18px', transition: 'background .12s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: a.warna + '22', color: a.warna, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={a.icon} size={18} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '.9em' }}><b>{a.user.nama}</b> · {a.desc}</div>
                <div className="text-muted" style={{ fontSize: '.78em' }}>{a.entityId} · {DB.fmtTanggalSingkat(a.time)} {DB.fmtJam(a.time)}</div>
              </div>
              <Badge color={actColor[a.action] || 'var(--text-muted)'} style={{ background: (actColor[a.action] || 'var(--text-muted)') + '22' }}>{a.action}</Badge>
              {a.old && <Icon name={expand === a.id ? 'ChevronUp' : 'ChevronDown'} size={16} style={{ color: 'var(--text-muted)' }} />}
            </div>
            {expand === a.id && a.old && (
              <div className="anim-fade surface-2" style={{ padding: '12px 18px 14px 67px', display: 'flex', gap: 20, fontSize: '.84em' }}>
                <div><div className="text-muted" style={{ fontSize: '.82em', marginBottom: 3 }}>Sebelum</div><span className="badge" style={{ background: 'var(--expense-soft)', color: 'var(--expense)' }}>{a.old}</span></div>
                <Icon name="ArrowRight" size={16} style={{ color: 'var(--text-muted)', alignSelf: 'center' }} />
                <div><div className="text-muted" style={{ fontSize: '.82em', marginBottom: 3 }}>Sesudah</div><span className="badge" style={{ background: 'var(--income-soft)', color: 'var(--income)' }}>{a.neu}</span></div>
                <div style={{ marginLeft: 'auto', alignSelf: 'center' }} className="text-muted">IP: {a.ip}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ====================== PENGATURAN ====================== */
function Pengaturan({ theme, setTheme, simple, setSimple }) {
  const toast = useToast();
  const [notif, setNotif] = useSx(true);
  const [wa, setWa] = useSx(true);
  const [backup, setBackup] = useSx(true);
  const [thermal, setThermal] = useSx(false);
  const [bahasa, setBahasa] = useSx('Indonesia');
  const [tmpl, setTmpl] = useSx('Halo {nama}, retribusi lapak {lapak} hari ini Rp {jumlah} sudah kami terima. Terima kasih. — Pasar Hitu');
  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 760 }}>
      <SetSection title="Tampilan" icon="Palette">
        <SetRow label="Mode Gelap" desc="Nyaman untuk operator yang bekerja malam" ><Switch checked={theme === 'dark'} onChange={v => setTheme(v ? 'dark' : 'light')} label="Mode gelap" /></SetRow>
        <SetRow label="Mode Sederhana" desc="Font & tombol lebih besar untuk pengguna lansia"><Switch checked={simple} onChange={setSimple} label="Mode sederhana" /></SetRow>
        <SetRow label="Bahasa" desc="Bahasa antarmuka aplikasi">
          <select className="field" style={{ width: 160 }} value={bahasa} onChange={e => { setBahasa(e.target.value); toast.info('Bahasa diubah', e.target.value); }}><option>Indonesia</option><option>Ambon / Melayu Maluku</option></select>
        </SetRow>
      </SetSection>
      <SetSection title="Notifikasi" icon="Bell">
        <SetRow label="Notifikasi Aplikasi" desc="Approval, anggaran, setoran"><Switch checked={notif} onChange={setNotif} label="Notifikasi" /></SetRow>
        <SetRow label="Notifikasi WhatsApp" desc="Konfirmasi & pengingat ke pedagang"><Switch checked={wa} onChange={setWa} label="WhatsApp" /></SetRow>
        {wa && (
          <div style={{ paddingTop: 6 }}>
            <label className="label">Template Pesan Konfirmasi</label>
            <textarea className="field" rows={3} style={{ resize: 'vertical' }} value={tmpl} onChange={e => setTmpl(e.target.value)}></textarea>
            <div className="text-muted" style={{ fontSize: '.74em', marginTop: 5 }}>Variabel: {'{nama}'}, {'{lapak}'}, {'{jumlah}'}</div>
          </div>
        )}
      </SetSection>
      <SetSection title="Sistem" icon="Server">
        <SetRow label="Backup Otomatis Harian" desc="Cadangkan ke cloud setiap hari, retensi 30 hari"><Switch checked={backup} onChange={setBackup} label="Backup" /></SetRow>
        <SetRow label="Printer Thermal (ESC/POS)" desc="Cetak struk via Bluetooth/USB"><Switch checked={thermal} onChange={v => { setThermal(v); toast.info(v ? 'Mencari printer…' : 'Printer dinonaktifkan', v ? 'Pastikan Bluetooth aktif' : ''); }} label="Printer" /></SetRow>
        <SetRow label="Download Backup Manual" desc="Simpan salinan data ke perangkat ini"><button className="btn btn-outline" onClick={() => toast.success('Backup diunduh', 'pasar-hitu-backup-20260604.zip')}><Icon name="Download" size={16} />Unduh</button></SetRow>
      </SetSection>
    </div>
  );
}
function SetSection({ title, icon, children }) {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '15px 18px', borderBottom: '1px solid var(--border)' }}><div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--surface-3)', color: 'var(--brand)', display: 'grid', placeItems: 'center' }}><Icon name={icon} size={17} /></div><span style={{ fontWeight: 700 }}>{title}</span></div>
      <div style={{ padding: '6px 18px 14px', display: 'flex', flexDirection: 'column' }}>{children}</div>
    </div>
  );
}
function SetRow({ label, desc, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 600, fontSize: '.92em' }}>{label}</div>{desc && <div className="text-muted" style={{ fontSize: '.8em', marginTop: 1 }}>{desc}</div>}</div>
      <div style={{ flex: 'none' }}>{children}</div>
    </div>
  );
}

/* ====================== PROFIL ====================== */
function Profil() {
  const toast = useToast();
  const u = DB.currentUser;
  const [f, setF] = useSx({ nama: u.nama, email: 'hasan.wattimena@pasarhitu.id', hp: '081340099001' });
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  const myTx = DB.transaksi.filter(t => t.petugas.id === u.id).length;
  return (
    <div className="anim-page" style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 300px) 1fr', gap: 16, alignItems: 'start', maxWidth: 860 }}>
      <div className="card" style={{ padding: 22, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', position: 'relative' }}>
          <Avatar user={u} size={92} ring />
          <button className="btn btn-primary btn-icon" style={{ position: 'absolute', bottom: 0, right: 0, borderRadius: 99, padding: 7 }} onClick={() => toast.info('Ubah foto', 'Pilih foto profil')} aria-label="Ubah foto"><Icon name="Camera" size={15} /></button>
        </div>
        <div style={{ fontWeight: 800, fontSize: '1.1em', marginTop: 12 }}>{u.nama}</div>
        <Badge color="var(--brand)" soft="var(--brand-soft)" style={{ marginTop: 6 }}>{u.roleLabel}</Badge>
        <div className="hairline" style={{ margin: '16px 0' }}></div>
        <div style={{ display: 'flex', justifyContent: 'space-around' }}>
          <div><div style={{ fontWeight: 800, fontSize: '1.3em' }}>{myTx}</div><div className="text-muted" style={{ fontSize: '.74em' }}>Transaksi</div></div>
          <div><div style={{ fontWeight: 800, fontSize: '1.3em', color: 'var(--brand)' }}>8</div><div className="text-muted" style={{ fontSize: '.74em' }}>Bln Aktif</div></div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>Informasi Akun</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Nama Lengkap" full><input className="field" value={f.nama} onChange={e => set('nama', e.target.value)} /></Field>
            <Field label="Email"><input className="field" value={f.email} onChange={e => set('email', e.target.value)} /></Field>
            <Field label="No. HP / WhatsApp"><input className="field" value={f.hp} onChange={e => set('hp', e.target.value)} /></Field>
          </div>
          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}><button className="btn btn-primary" onClick={() => toast.success('Profil disimpan', 'Perubahan berhasil disimpan')}><Icon name="Check" size={17} />Simpan Perubahan</button></div>
        </div>
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>Keamanan</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={() => toast.info('Ubah password', 'Form ganti password')}><Icon name="KeyRound" size={16} />Ubah Password</button>
            <button className="btn btn-outline" onClick={() => toast.info('2FA WhatsApp', 'Aktifkan verifikasi 2 langkah')}><Icon name="Smartphone" size={16} />Aktifkan 2FA</button>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MasterData, UserManagement, AuditLog, Pengaturan, Profil });
