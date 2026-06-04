/* ============================================================
   PASAR HITU — App root: routing, theme, modals
   ============================================================ */
const { useState: useSa, useEffect: useEa, useCallback: useCa } = React;

function App() {
  const [page, setPage] = useSa(() => localStorage.getItem('ph_page') || 'dashboard');
  const [theme, setTheme] = useSa(() => localStorage.getItem('ph_theme') || 'light');
  const [simple, setSimple] = useSa(() => localStorage.getItem('ph_simple') === '1');
  const [online, setOnline] = useSa(true);
  const [collapsed, setCollapsed] = useSa(false);
  const [mobileOpen, setMobileOpen] = useSa(false);
  const [cmdOpen, setCmdOpen] = useSa(false);
  const [notifOpen, setNotifOpen] = useSa(false);
  const [profileOpen, setProfileOpen] = useSa(false);
  const [tambah, setTambah] = useSa(null);          // 'pemasukan' | 'pengeluaran'
  const [transInitTab, setTransInitTab] = useSa(null);
  const [pedagangDetail, setPedagangDetail] = useSa(null);

  // theme + simple persist
  useEa(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); localStorage.setItem('ph_theme', theme); }, [theme]);
  useEa(() => { document.documentElement.classList.toggle('simple', simple); localStorage.setItem('ph_simple', simple ? '1' : '0'); }, [simple]);
  useEa(() => { localStorage.setItem('ph_page', page); }, [page]);

  // Cmd+K
  useEa(() => {
    function key(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmdOpen(o => !o); }
    }
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  const go = useCa((p) => { setPage(p); setMobileOpen(false); window.scrollTo({ top: 0 }); }, []);
  const openTambah = useCa((j) => setTambah(j), []);
  const openPedagang = useCa((p) => { setPage('pedagang'); setTimeout(() => setPedagangDetail(p), 50); }, []);

  let content;
  if (page === 'dashboard') content = <Dashboard go={go} openTambah={openTambah} openPedagang={openPedagang} />;
  else if (page === 'transaksi') content = <Transaksi openTambah={openTambah} initialTab={transInitTab} key={transInitTab} />;
  else if (page === 'pedagang') content = <Pedagang detail={pedagangDetail} setDetail={setPedagangDetail} openPedagang={openPedagang} />;
  else if (page === 'pungut') content = <Pungut online={online} />;
  else if (page === 'laporan') content = <Laporan />;
  else if (page === 'anggaran') content = <Anggaran />;
  else if (page === 'lapak') content = <Lapak />;
  else if (page === 'vendor') content = <Vendor />;
  else if (page === 'setoran') content = <Setoran />;
  else if (page === 'master') content = <MasterData />;
  else if (page === 'users') content = <UserManagement />;
  else if (page === 'audit') content = <AuditLog />;
  else if (page === 'pengaturan') content = <Pengaturan theme={theme} setTheme={setTheme} simple={simple} setSimple={setSimple} />;
  else if (page === 'profil') content = <Profil />;
  else content = <Dashboard go={go} openTambah={openTambah} openPedagang={openPedagang} />;

  const isPungut = page === 'pungut';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar page={page} go={go} collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Topbar page={page} theme={theme} setTheme={setTheme} simple={simple} setSimple={setSimple} online={online} setOnline={setOnline}
          openCmd={() => setCmdOpen(true)} openMobileNav={() => setMobileOpen(true)}
          notifOpen={notifOpen} setNotifOpen={setNotifOpen} profileOpen={profileOpen} setProfileOpen={setProfileOpen} go={go} />
        <main key={page} style={{ flex: 1, padding: isPungut ? '16px 16px 40px' : 'clamp(16px, 3vw, 28px)', maxWidth: isPungut ? 'none' : 1320, width: '100%', margin: '0 auto' }}>
          {content}
        </main>
      </div>

      <FAB go={go} openTambah={openTambah} />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} go={go} openTambah={openTambah} />
      {tambah && <TambahTransaksi jenis={tambah} onClose={() => setTambah(null)} onSaved={() => {}} />}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<ToastProvider><App /></ToastProvider>);
