/* ============================================================
   PASAR HITU — App shell: Sidebar, Topbar, FAB, Command Palette
   ============================================================ */
const { useState: useS, useEffect: useE, useRef: useR, useCallback: useCb } = React;

const NAV = [
  { grup: 'Utama', items: [
    { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
    { id: 'transaksi', label: 'Transaksi', icon: 'ArrowLeftRight' },
    { id: 'pungut', label: 'Pungut Retribusi', icon: 'HandCoins', tag: 'Mobile' },
  ]},
  { grup: 'Manajemen', items: [
    { id: 'pedagang', label: 'Pedagang', icon: 'Users' },
    { id: 'lapak', label: 'Lapak / Kios', icon: 'Store' },
    { id: 'vendor', label: 'Vendor', icon: 'Building2' },
  ]},
  { grup: 'Keuangan', items: [
    { id: 'laporan', label: 'Laporan', icon: 'FileText' },
    { id: 'anggaran', label: 'Target & Anggaran', icon: 'Target' },
    { id: 'setoran', label: 'Setoran', icon: 'Landmark' },
  ]},
  { grup: 'Admin', items: [
    { id: 'master', label: 'Master Data', icon: 'Database' },
    { id: 'users', label: 'User Management', icon: 'UsersRound' },
    { id: 'audit', label: 'Audit Log', icon: 'ScrollText' },
    { id: 'pengaturan', label: 'Pengaturan', icon: 'Settings' },
  ]},
];

/* ---------------- Sidebar ---------------- */
function Sidebar({ page, go, collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const toast = useToast();
  const isMobile = window.innerWidth < 1024;
  const content = (
    <aside className="hide-scroll" style={{
      width: collapsed && !isMobile ? 'var(--sb-w-collapsed)' : 'var(--sb-w)',
      background: 'var(--surface)', borderRight: '1px solid var(--border)',
      height: '100vh', position: isMobile ? 'fixed' : 'sticky', top: 0, left: 0, zIndex: 70,
      display: 'flex', flexDirection: 'column', transition: 'width .22s cubic-bezier(.2,.8,.2,1)', overflowY: 'auto', flex: 'none',
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '18px 18px 16px', minHeight: 'var(--tb-h)' }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: 'linear-gradient(135deg, var(--brand), var(--brand-700))', display: 'grid', placeItems: 'center', flex: 'none', boxShadow: '0 4px 12px -3px rgba(5,150,105,.5)' }}>
          <Icon name="Store" size={21} style={{ color: '#fff' }} />
        </div>
        {(!collapsed || isMobile) && (
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '1.02em', letterSpacing: '-.01em', whiteSpace: 'nowrap' }}>Pasar Hitu</div>
            <div className="text-muted" style={{ fontSize: '.72em', fontWeight: 600, whiteSpace: 'nowrap' }}>Keuangan Pasar Rakyat</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '4px 12px' }}>
        {NAV.map(sec => (
          <div key={sec.grup} style={{ marginBottom: 14 }}>
            {(!collapsed || isMobile) && <div className="text-muted" style={{ fontSize: '.68em', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.07em', padding: '6px 10px 5px' }}>{sec.grup}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {sec.items.map(it => {
                const active = page === it.id;
                return (
                  <button key={it.id} onClick={() => { it.soon ? toast.info('Segera hadir', it.label + ' belum tersedia di prototipe ini') : go(it.id); if (isMobile) setMobileOpen(false); }}
                    title={collapsed ? it.label : ''} aria-current={active ? 'page' : undefined}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 11, padding: collapsed && !isMobile ? '11px' : '10px 11px',
                      justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
                      borderRadius: 11, border: 'none', cursor: 'pointer', font: 'inherit', fontSize: '.9em', fontWeight: active ? 700 : 600,
                      background: active ? 'var(--brand-soft)' : 'transparent', color: active ? 'var(--brand-700)' : 'var(--text-2)',
                      position: 'relative', transition: 'background .15s, color .15s', opacity: it.soon ? 0.6 : 1, textAlign: 'left', width: '100%',
                    }}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--surface-3)'; }}
                    onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}>
                    {active && <span style={{ position: 'absolute', left: 0, top: '22%', bottom: '22%', width: 3, borderRadius: 99, background: 'var(--brand)' }}></span>}
                    <Icon name={it.icon} size={19} stroke={active ? 2.3 : 2} />
                    {(!collapsed || isMobile) && <span style={{ flex: 1, whiteSpace: 'nowrap' }}>{it.label}</span>}
                    {(!collapsed || isMobile) && it.tag && <span className="badge" style={{ background: 'var(--blue-soft)', color: 'var(--blue)', fontSize: '.62em', padding: '3px 6px' }}>{it.tag}</span>}
                    {(!collapsed || isMobile) && it.soon && <Icon name="Lock" size={13} style={{ color: 'var(--text-muted)' }} />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Quick stats (expandable) */}
      {(!collapsed || isMobile) && (
        <div style={{ margin: '0 12px 10px', padding: '12px 13px', borderRadius: 14, background: 'linear-gradient(135deg, var(--brand-soft), transparent)', border: '1px solid var(--border)' }}>
          <div className="text-muted" style={{ fontSize: '.7em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 8 }}>Ringkasan Hari Ini</div>
          <QuickStat label="Pemasukan" value={DB.formatRupiahShort(DB.kpi.retribusiHariIni + 8_400_000)} color="var(--income)" icon="TrendingUp" />
          <QuickStat label="Pengeluaran" value={DB.formatRupiahShort(6_200_000)} color="var(--expense)" icon="TrendingDown" />
          <div className="hairline" style={{ margin: '8px 0' }}></div>
          <QuickStat label="Selisih" value={DB.formatRupiahShort(DB.kpi.retribusiHariIni + 8_400_000 - 6_200_000)} color="var(--brand)" icon="Wallet" bold />
        </div>
      )}

      {/* Collapse toggle */}
      {!isMobile && (
        <button onClick={() => setCollapsed(c => !c)} className="btn btn-ghost" style={{ margin: '0 12px 14px', justifyContent: collapsed ? 'center' : 'flex-start' }}>
          <Icon name={collapsed ? 'ChevronsRight' : 'ChevronsLeft'} size={18} />
          {!collapsed && <span style={{ fontSize: '.85em' }}>Ciutkan</span>}
        </button>
      )}
    </aside>
  );

  if (isMobile) {
    return (
      <React.Fragment>
        {mobileOpen && <div className="backdrop" onClick={() => setMobileOpen(false)} style={{ zIndex: 69 }}></div>}
        <div style={{ transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform .25s cubic-bezier(.2,.8,.2,1)' }}>{content}</div>
      </React.Fragment>
    );
  }
  return content;
}

function QuickStat({ label, value, color, icon, bold }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '3px 0' }}>
      <div style={{ width: 22, height: 22, borderRadius: 7, background: 'var(--surface)', display: 'grid', placeItems: 'center', color, flex: 'none' }}><Icon name={icon} size={13} /></div>
      <span className="text-2" style={{ fontSize: '.78em', flex: 1 }}>{label}</span>
      <span style={{ fontSize: '.82em', fontWeight: bold ? 800 : 700, color: bold ? color : 'var(--text)' }}>{value}</span>
    </div>
  );
}

/* ---------------- Topbar ---------------- */
function Topbar({ page, theme, setTheme, simple, setSimple, online, setOnline, openCmd, openMobileNav, notifOpen, setNotifOpen, profileOpen, setProfileOpen, go }) {
  const titles = {
    dashboard: 'Dashboard', transaksi: 'Transaksi', pungut: 'Pungut Retribusi', pedagang: 'Pedagang',
    laporan: 'Laporan Keuangan', anggaran: 'Target & Anggaran', lapak: 'Lapak / Kios', vendor: 'Vendor',
    setoran: 'Setoran', master: 'Master Data', users: 'User Management', audit: 'Audit Log',
    pengaturan: 'Pengaturan', profil: 'Profil Saya',
  };
  const isMobile = window.innerWidth < 1024;
  return (
    <header style={{
      height: 'var(--tb-h)', position: 'sticky', top: 0, zIndex: 50, background: 'color-mix(in srgb, var(--surface) 82%, transparent)',
      backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px',
    }}>
      {isMobile && <button className="btn btn-ghost btn-icon" onClick={openMobileNav} aria-label="Buka menu"><Icon name="Menu" size={22} /></button>}
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '.74em', fontWeight: 600 }} className="text-muted">
          <Icon name="Store" size={13} /><span>Pasar Hitu</span><Icon name="ChevronRight" size={12} /><span style={{ color: 'var(--text-2)' }}>{titles[page] || page}</span>
        </div>
        <div style={{ fontWeight: 800, fontSize: '1.18em', letterSpacing: '-.02em', lineHeight: 1.1 }}>{titles[page] || page}</div>
      </div>

      <div style={{ flex: 1 }}></div>

      {/* Saldo live widget */}
      {!isMobile && (
        <button onClick={() => openCmd()} className="bordered" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 13px', borderRadius: 12, background: 'var(--surface-2)', cursor: 'pointer', border: '1px solid var(--border)' }}>
          <div style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--brand-soft)', color: 'var(--brand)', display: 'grid', placeItems: 'center' }}><Icon name="Wallet" size={16} /></div>
          <div style={{ textAlign: 'left' }}>
            <div className="text-muted" style={{ fontSize: '.64em', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em' }}>Saldo Kas</div>
            <div style={{ fontWeight: 800, fontSize: '.86em' }}>{DB.formatRupiah(DB.kpi.saldoKas)}</div>
          </div>
        </button>
      )}

      {/* Search / Cmd+K */}
      <button onClick={openCmd} aria-label="Cari cepat" style={{ display: 'flex', alignItems: 'center', gap: 9, padding: isMobile ? '9px' : '9px 12px', borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text-muted)' }}>
        <Icon name="Search" size={18} />
        {!isMobile && <React.Fragment><span style={{ fontSize: '.82em', fontWeight: 500 }}>Cari…</span><kbd style={{ fontSize: '.66em', fontWeight: 700, padding: '2px 6px', borderRadius: 6, background: 'var(--surface-3)', border: '1px solid var(--border-2)' }}>⌘K</kbd></React.Fragment>}
      </button>

      {/* Offline indicator */}
      <Tip text={online ? 'Klik untuk simulasikan mode offline' : 'Mode offline — 3 transaksi menunggu sinkronisasi'}>
        <button onClick={() => setOnline(o => !o)} className="btn-icon" aria-label="Status koneksi" style={{
          border: '1px solid ' + (online ? 'var(--border)' : 'var(--amber)'), background: online ? 'var(--surface-2)' : 'var(--amber-soft)',
          color: online ? 'var(--text-muted)' : 'var(--amber)', borderRadius: 11, cursor: 'pointer', position: 'relative',
        }}>
          <Icon name={online ? 'Wifi' : 'WifiOff'} size={18} />
          {!online && <span style={{ position: 'absolute', top: -3, right: -3, width: 16, height: 16, borderRadius: 99, background: 'var(--amber)', color: '#fff', fontSize: 9, fontWeight: 800, display: 'grid', placeItems: 'center' }}>3</span>}
        </button>
      </Tip>

      {/* === Order: theme → notif → profile (profile paling kanan) === */}
      <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="btn btn-ghost btn-icon" aria-label="Ganti tema terang/gelap"
        style={{ border: '1px solid var(--border)', background: 'var(--surface-2)' }}>
        <Icon name={theme === 'dark' ? 'Sun' : 'Moon'} size={18} />
      </button>

      <div style={{ position: 'relative' }}>
        <button onClick={() => { setNotifOpen(o => !o); setProfileOpen(false); }} className="btn btn-ghost btn-icon" aria-label="Notifikasi"
          style={{ border: '1px solid var(--border)', background: 'var(--surface-2)', position: 'relative' }}>
          <Icon name="Bell" size={18} />
          <span style={{ position: 'absolute', top: 5, right: 6, width: 8, height: 8, borderRadius: 99, background: 'var(--expense)', border: '2px solid var(--surface)' }}></span>
        </button>
        {notifOpen && <NotifPopover onClose={() => setNotifOpen(false)} />}
      </div>

      <div style={{ position: 'relative' }}>
        <button onClick={() => { setProfileOpen(o => !o); setNotifOpen(false); }} aria-label="Profil pengguna" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 6px 4px 4px', borderRadius: 99, background: 'var(--surface-2)', border: '1px solid var(--border)', cursor: 'pointer' }}>
          <Avatar user={DB.currentUser} size={32} />
          {!isMobile && <div style={{ textAlign: 'left', paddingRight: 4 }}>
            <div style={{ fontSize: '.78em', fontWeight: 700, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{DB.currentUser.nama.split(' ')[0]}</div>
            <div className="text-muted" style={{ fontSize: '.66em', fontWeight: 600 }}>{DB.currentUser.roleLabel}</div>
          </div>}
          {!isMobile && <Icon name="ChevronDown" size={15} style={{ color: 'var(--text-muted)' }} />}
        </button>
        {profileOpen && <ProfilePopover onClose={() => setProfileOpen(false)} simple={simple} setSimple={setSimple} theme={theme} setTheme={setTheme} go={go} />}
      </div>
    </header>
  );
}

/* ---------------- Notif popover ---------------- */
function NotifPopover({ onClose }) {
  useE(() => { function h(e) { if (!e.target.closest('.notif-pop')) onClose(); } setTimeout(() => document.addEventListener('click', h), 0); return () => document.removeEventListener('click', h); }, []);
  const grups = ['Saya', 'Approval', 'Sistem'];
  return (
    <div className="notif-pop card anim-pop" style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, width: 'min(360px, 90vw)', zIndex: 80, boxShadow: 'var(--shadow-lg)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontWeight: 800 }}>Notifikasi</div>
        <button className="btn btn-ghost" style={{ fontSize: '.78em', padding: '5px 9px', color: 'var(--brand)' }}>Tandai dibaca</button>
      </div>
      <div className="hide-scroll" style={{ maxHeight: 400, overflowY: 'auto' }}>
        {grups.map(g => {
          const items = DB.notifikasi.filter(n => n.grup === g);
          if (!items.length) return null;
          return (
            <div key={g}>
              <div className="text-muted surface-2" style={{ fontSize: '.68em', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.05em', padding: '7px 16px' }}>{g}</div>
              {items.map(n => (
                <div key={n.id} className="clickable" style={{ display: 'flex', gap: 11, padding: '12px 16px', borderBottom: '1px solid var(--border)', background: n.unread ? 'var(--brand-soft)' : 'transparent', transition: 'background .15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'} onMouseLeave={e => e.currentTarget.style.background = n.unread ? 'var(--brand-soft)' : 'transparent'}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--surface)', display: 'grid', placeItems: 'center', color: n.warna, flex: 'none' }}><Icon name={n.icon} size={18} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '.84em', fontWeight: 700 }}>{n.judul}</div>
                    <div className="text-muted" style={{ fontSize: '.78em', marginTop: 1 }}>{n.pesan}</div>
                    <div className="text-muted" style={{ fontSize: '.72em', marginTop: 3 }}>{DB.timeAgo(n.waktu)}</div>
                  </div>
                  {n.unread && <span style={{ width: 8, height: 8, borderRadius: 99, background: 'var(--brand)', flex: 'none', marginTop: 6 }}></span>}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Profile popover ---------------- */
function ProfilePopover({ onClose, simple, setSimple, theme, setTheme, go }) {
  useE(() => { function h(e) { if (!e.target.closest('.prof-pop')) onClose(); } setTimeout(() => document.addEventListener('click', h), 0); return () => document.removeEventListener('click', h); }, []);
  const toast = useToast();
  const nav = [['User', 'Profil Saya', 'profil'], ['Settings', 'Pengaturan', 'pengaturan']];
  return (
    <div className="prof-pop card anim-pop" style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, width: 264, zIndex: 80, boxShadow: 'var(--shadow-lg)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '16px', borderBottom: '1px solid var(--border)' }}>
        <Avatar user={DB.currentUser} size={44} ring />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '.92em' }}>{DB.currentUser.nama}</div>
          <Badge color="var(--brand)" soft="var(--brand-soft)" style={{ marginTop: 3, fontSize: '.68em' }}>{DB.currentUser.roleLabel}</Badge>
        </div>
      </div>
      <div style={{ padding: 6 }}>
        {nav.map(([ic, l, p]) => (
          <button key={l} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', fontSize: '.86em' }} onClick={() => { go && go(p); onClose(); }}>
            <Icon name={ic} size={17} />{l}
          </button>
        ))}
        <div className="hairline" style={{ margin: '6px 8px' }}></div>
        <div className="btn btn-ghost" style={{ width: '100%', justifyContent: 'space-between', cursor: 'default' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '.86em' }}><Icon name="Accessibility" size={17} />Mode Sederhana</span>
          <Switch checked={simple} onChange={setSimple} label="Mode Sederhana" />
        </div>
        <div className="btn btn-ghost" style={{ width: '100%', justifyContent: 'space-between', cursor: 'default' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '.86em' }}><Icon name={theme === 'dark' ? 'Moon' : 'Sun'} size={17} />Mode Gelap</span>
          <Switch checked={theme === 'dark'} onChange={v => setTheme(v ? 'dark' : 'light')} label="Mode gelap" />
        </div>
        <div className="hairline" style={{ margin: '6px 8px' }}></div>
        <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', fontSize: '.86em', color: 'var(--expense)' }} onClick={() => { toast.info('Keluar', 'Ini hanya prototipe — sesi tidak benar-benar diakhiri'); onClose(); }}>
          <Icon name="LogOut" size={17} />Keluar
        </button>
      </div>
    </div>
  );
}

/* ---------------- FAB ---------------- */
function FAB({ go, openTambah }) {
  const [open, setOpen] = useS(false);
  const items = [
    { icon: 'TrendingUp', label: 'Pemasukan Cepat', color: 'var(--income)', act: () => openTambah('pemasukan') },
    { icon: 'TrendingDown', label: 'Pengeluaran Cepat', color: 'var(--expense)', act: () => openTambah('pengeluaran') },
    { icon: 'QrCode', label: 'Scan QR Pedagang', color: 'var(--blue)', act: () => go('pungut') },
    { icon: 'HandCoins', label: 'Pungut Retribusi', color: 'var(--brand)', act: () => go('pungut') },
  ];
  return (
    <div style={{ position: 'fixed', right: 22, bottom: 22, zIndex: 55, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
      {open && items.map((it, i) => (
        <div key={it.label} className="anim-pop" style={{ display: 'flex', alignItems: 'center', gap: 11, animationDelay: i * 0.04 + 's' }}>
          <span className="card" style={{ padding: '7px 12px', fontSize: '.82em', fontWeight: 700, boxShadow: 'var(--shadow-md)' }}>{it.label}</span>
          <button onClick={() => { it.act(); setOpen(false); }} aria-label={it.label} style={{ width: 46, height: 46, borderRadius: 14, border: 'none', background: 'var(--surface)', color: it.color, boxShadow: 'var(--shadow-lg)', cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
            <Icon name={it.icon} size={21} />
          </button>
        </div>
      ))}
      <button onClick={() => setOpen(o => !o)} aria-label="Aksi cepat" aria-expanded={open} style={{
        width: 58, height: 58, borderRadius: 18, border: 'none', cursor: 'pointer',
        background: 'linear-gradient(135deg, var(--brand), var(--brand-700))', color: '#fff',
        boxShadow: '0 10px 28px -6px rgba(5,150,105,.6)', display: 'grid', placeItems: 'center',
        transition: 'transform .2s', transform: open ? 'rotate(135deg)' : 'rotate(0)',
      }}>
        <Icon name="Plus" size={26} />
      </button>
    </div>
  );
}

/* ---------------- Command Palette ---------------- */
function CommandPalette({ open, onClose, go, openTambah }) {
  const [q, setQ] = useS('');
  const inputRef = useR();
  useE(() => { if (open) { setQ(''); setTimeout(() => inputRef.current && inputRef.current.focus(), 50); } }, [open]);
  if (!open) return null;
  const cmds = [
    { grup: 'Navigasi', icon: 'LayoutDashboard', label: 'Buka Dashboard', act: () => go('dashboard') },
    { grup: 'Navigasi', icon: 'ArrowLeftRight', label: 'Buka Transaksi', act: () => go('transaksi') },
    { grup: 'Navigasi', icon: 'Users', label: 'Buka Pedagang', act: () => go('pedagang') },
    { grup: 'Navigasi', icon: 'HandCoins', label: 'Pungut Retribusi', act: () => go('pungut') },
    { grup: 'Navigasi', icon: 'FileText', label: 'Laporan Keuangan', act: () => go('laporan') },
    { grup: 'Navigasi', icon: 'Target', label: 'Target & Anggaran', act: () => go('anggaran') },
    { grup: 'Aksi', icon: 'TrendingUp', label: 'Tambah Pemasukan', act: () => openTambah('pemasukan') },
    { grup: 'Aksi', icon: 'TrendingDown', label: 'Tambah Pengeluaran', act: () => openTambah('pengeluaran') },
    { grup: 'Aksi', icon: 'FileDown', label: 'Export Laporan Bulan Ini', act: () => go('laporan') },
  ];
  const pedagangMatches = q.length > 1 ? DB.pedagang.filter(p => p.nama.toLowerCase().includes(q.toLowerCase()) || p.lapak.toLowerCase().includes(q.toLowerCase())).slice(0, 4) : [];
  const filtered = cmds.filter(c => c.label.toLowerCase().includes(q.toLowerCase()));
  const grups = ['Navigasi', 'Aksi'];
  return ReactDOM.createPortal(
    <div className="backdrop" onClick={onClose} style={{ alignItems: 'flex-start', justifyContent: 'center', display: 'flex', paddingTop: '12vh' }}>
      <div className="card anim-pop" onClick={e => e.stopPropagation()} style={{ width: 'min(580px, 94vw)', boxShadow: 'var(--shadow-lg)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '15px 18px', borderBottom: '1px solid var(--border)' }}>
          <Icon name="Search" size={20} style={{ color: 'var(--text-muted)' }} />
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Cari pedagang, transaksi, atau perintah…"
            style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', font: 'inherit', fontSize: '1.02em', color: 'var(--text)' }} />
          <kbd style={{ fontSize: '.66em', fontWeight: 700, padding: '3px 7px', borderRadius: 6, background: 'var(--surface-3)', border: '1px solid var(--border-2)', color: 'var(--text-muted)' }}>ESC</kbd>
        </div>
        <div className="hide-scroll" style={{ maxHeight: 380, overflowY: 'auto', padding: 8 }}>
          {pedagangMatches.length > 0 && (
            <div>
              <div className="text-muted" style={{ fontSize: '.68em', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.05em', padding: '8px 10px 5px' }}>Pedagang</div>
              {pedagangMatches.map(p => (
                <button key={p.id} onClick={() => { go('pedagang'); onClose(); }} className="cmd-item" style={cmdItemStyle}>
                  <Avatar user={p} size={28} /><span style={{ flex: 1, textAlign: 'left', fontSize: '.9em', fontWeight: 600 }}>{p.nama}</span>
                  <span className="text-muted" style={{ fontSize: '.78em' }}>Lapak {p.lapak}</span>
                </button>
              ))}
            </div>
          )}
          {grups.map(g => {
            const items = filtered.filter(c => c.grup === g);
            if (!items.length) return null;
            return (
              <div key={g}>
                <div className="text-muted" style={{ fontSize: '.68em', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.05em', padding: '8px 10px 5px' }}>{g}</div>
                {items.map(c => (
                  <button key={c.label} onClick={() => { c.act(); onClose(); }} className="cmd-item" style={cmdItemStyle}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--surface-3)', display: 'grid', placeItems: 'center', color: 'var(--text-2)' }}><Icon name={c.icon} size={16} /></div>
                    <span style={{ flex: 1, textAlign: 'left', fontSize: '.9em', fontWeight: 600 }}>{c.label}</span>
                    <Icon name="CornerDownLeft" size={14} style={{ color: 'var(--text-muted)' }} />
                  </button>
                ))}
              </div>
            );
          })}
          {filtered.length === 0 && pedagangMatches.length === 0 && <EmptyState icon="SearchX" title="Tidak ditemukan" desc={'Tidak ada hasil untuk "' + q + '"'} />}
        </div>
      </div>
    </div>, document.body
  );
}
const cmdItemStyle = { display: 'flex', alignItems: 'center', gap: 11, width: '100%', padding: '9px 10px', borderRadius: 10, border: 'none', background: 'transparent', cursor: 'pointer', font: 'inherit', transition: 'background .12s' };

Object.assign(window, { Sidebar, Topbar, FAB, CommandPalette });
