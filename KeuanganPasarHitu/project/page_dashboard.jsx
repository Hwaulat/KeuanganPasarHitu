/* ============================================================
   PASAR HITU — Dashboard page
   ============================================================ */
const { useState: useSd, useMemo: useMd } = React;

/* Shared: section card */
function SectionCard({ title, subtitle, icon, action, children, pad = 20, style = {} }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', ...style }}>
      {(title || action) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: `16px ${pad}px 0` }}>
          {icon && <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--surface-3)', display: 'grid', placeItems: 'center', color: 'var(--brand)', flex: 'none' }}><Icon name={icon} size={18} /></div>}
          <div style={{ flex: 1, minWidth: 0 }}>
            {title && <div style={{ fontWeight: 700, fontSize: '.98em' }}>{title}</div>}
            {subtitle && <div className="text-muted" style={{ fontSize: '.8em', marginTop: 1 }}>{subtitle}</div>}
          </div>
          {action}
        </div>
      )}
      <div style={{ padding: pad }}>{children}</div>
    </div>
  );
}
window.SectionCard = SectionCard;

function KPICard({ label, value, icon, color, soft, delta, deltaLabel, big, prefix }) {
  const up = delta >= 0;
  return (
    <div className="card" style={{ padding: big ? 20 : 16, display: 'flex', flexDirection: 'column', gap: big ? 12 : 8, position: 'relative', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span className="text-muted" style={{ fontSize: big ? '.82em' : '.78em', fontWeight: 600 }}>{label}</span>
        <div style={{ width: big ? 38 : 32, height: big ? 38 : 32, borderRadius: 10, background: soft, color, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={icon} size={big ? 20 : 17} /></div>
      </div>
      <div style={{ fontSize: big ? '1.7em' : '1.25em', fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1 }}>
        {prefix}<AnimatedNumber value={value} format={v => DB.formatRupiah(v)} />
      </div>
      {delta != null && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '.78em' }}>
          <span className="badge" style={{ background: up ? 'var(--income-soft)' : 'var(--expense-soft)', color: up ? 'var(--income)' : 'var(--expense)', padding: '3px 7px' }}>
            <Icon name={up ? 'ArrowUp' : 'ArrowDown'} size={12} stroke={2.6} />{Math.abs(delta)}{typeof delta === 'number' && !Number.isInteger(delta) ? '%' : ''}
          </span>
          <span className="text-muted">{deltaLabel}</span>
        </div>
      )}
    </div>
  );
}

function MiniKPI({ label, value, icon, color, sub, highlight }) {
  return (
    <div className="card" style={{ padding: 15, display: 'flex', alignItems: 'center', gap: 12, border: highlight ? '1px solid var(--expense)' : '1px solid var(--border)', background: highlight ? 'var(--expense-soft)' : 'var(--surface)' }}>
      <div style={{ width: 40, height: 40, borderRadius: 11, background: highlight ? 'var(--surface)' : 'var(--surface-3)', color, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={icon} size={19} /></div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '1.15em', fontWeight: 800, lineHeight: 1.1 }}>{value}</div>
        <div className="text-muted" style={{ fontSize: '.76em', fontWeight: 600 }}>{label}</div>
      </div>
    </div>
  );
}

function Dashboard({ go, openTambah, openPedagang }) {
  useStore();
  const [periode, setPeriode] = useSd('7 hari');
  const [tampilan, setTampilan] = useSd('combo');
  const [feedFilter, setFeedFilter] = useSd('Semua');
  const k = DB.kpi;

  const serie = periode === '7 hari' ? DB.serial7 : periode === '30 hari' ? DB.serial30 : DB.serial12;

  const feed = DB.aktivitas.filter(t => feedFilter === 'Semua' ? true : feedFilter === 'Pemasukan' ? t.jenis === 'pemasukan' : feedFilter === 'Pengeluaran' ? t.jenis === 'pengeluaran' : new Date(t.tanggal).toDateString() === DB.TODAY.toDateString());

  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Greeting */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5em', fontWeight: 800, letterSpacing: '-.02em' }}>Selamat siang, {DB.currentUser.nama.split(' ')[0]} 👋</h1>
          <p className="text-muted" style={{ margin: '4px 0 0', fontSize: '.92em' }}>{DB.fmtHariTanggal(DB.TODAY)} · Ringkasan keuangan Pasar Hitu hari ini.</p>
        </div>
        <div style={{ display: 'flex', gap: 9 }}>
          <button className="btn btn-outline" onClick={() => go('laporan')}><Icon name="FileDown" size={17} />Export Laporan</button>
          <button className="btn btn-primary" onClick={() => openTambah('pemasukan')}><Icon name="Plus" size={17} />Catat Transaksi</button>
        </div>
      </div>

      {/* KPI besar */}
      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <KPICard big label="Saldo Kas Hari Ini" value={k.saldoKas} icon="Wallet" color="var(--brand)" soft="var(--brand-soft)" delta={4} deltaLabel="Rp 4,2 jt dari kemarin" />
        <KPICard big label="Pemasukan Bulan Ini" value={k.pemasukanBulan} icon="TrendingUp" color="var(--income)" soft="var(--income-soft)" delta={12.4} deltaLabel="dari bulan lalu" />
        <KPICard big label="Pengeluaran Bulan Ini" value={k.pengeluaranBulan} icon="TrendingDown" color="var(--expense)" soft="var(--expense-soft)" delta={-3.1} deltaLabel="dari bulan lalu" />
        <KPICard big label="Selisih Bulan Ini" value={k.selisihBulan} icon="Calculator" color="var(--brand)" soft="var(--brand-soft)" delta={18} deltaLabel="surplus sehat" />
      </div>

      {/* Mini KPI */}
      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
        <MiniKPI label="Pedagang Aktif" value={k.pedagangAktif + ' / ' + k.pedagangTotal} icon="Users" color="var(--blue)" />
        <MiniKPI label="Total Retribusi Hari Ini" value={DB.formatRupiahShort(k.retribusiHariIni)} icon="HandCoins" color="var(--income)" />
        <MiniKPI label="Belum Bayar Hari Ini" value={k.belumBayar + ' pedagang'} icon="CircleAlert" color="var(--expense)" highlight />
        <div className="card" style={{ padding: 15, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Gauge value={k.targetTercapai} size={92} label="Target Bulan" />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '.76em', fontWeight: 700, color: 'var(--text-2)' }}>Pencapaian Target</div>
            <div className="text-muted" style={{ fontSize: '.74em', marginTop: 2 }}>{DB.formatRupiahShort(k.pemasukanBulan)} dari {DB.formatRupiahShort(k.targetBulan)}</div>
          </div>
        </div>
      </div>

      {/* Grafik utama */}
      <SectionCard title="Pemasukan vs Pengeluaran" subtitle="Bar hijau pemasukan · merah pengeluaran · garis emerald saldo akumulatif" icon="ChartColumnBig"
        action={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <div className="seg">{['7 hari', '30 hari', '1 tahun'].map(p => <button key={p} className={periode === p ? 'active' : ''} onClick={() => setPeriode(p)}>{p}</button>)}</div>
            <div className="seg">{[['combo', 'Combo'], ['bar', 'Bar'], ['line', 'Saldo']].map(([v, l]) => <button key={v} className={tampilan === v ? 'active' : ''} onClick={() => setTampilan(v)}>{l}</button>)}</div>
          </div>
        }>
        <div style={{ display: 'flex', gap: 18, marginBottom: 6, flexWrap: 'wrap' }}>
          <Legend c="var(--income)" l="Pemasukan" />
          <Legend c="var(--expense)" l="Pengeluaran" />
          <Legend c="var(--brand)" l="Saldo akumulatif" line />
        </div>
        <ComboChart data={serie} mode={tampilan} key={periode + tampilan} />
      </SectionCard>

      {/* Grafik sekunder grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 18 }}>
        <SectionCard title="Distribusi Pemasukan" subtitle="Bulan Mei 2026" icon="ChartPie">
          <DonutChart data={DB.distMasuk} centerLabel="Total Pemasukan" centerValue={DB.formatRupiahShort(DB.distMasuk.reduce((a, d) => a + d.nilai, 0))} />
        </SectionCard>
        <SectionCard title="Distribusi Pengeluaran" subtitle="Bulan Mei 2026" icon="ChartPie">
          <DonutChart data={DB.distKeluar} centerLabel="Total Pengeluaran" centerValue={DB.formatRupiahShort(DB.distKeluar.reduce((a, d) => a + d.nilai, 0))} />
        </SectionCard>
        <SectionCard title="Top Pedagang Penyetor" subtitle="Setoran tertinggi bulan ini · klik untuk detail" icon="Trophy"
          action={<button className="btn btn-ghost" style={{ fontSize: '.8em', color: 'var(--brand)' }} onClick={() => go('pedagang')}>Semua</button>}>
          <HBarChart data={DB.topPedagang.map(p => ({ nama: p.nama, nilai: p.setoranBulanIni, warna: p.warna, ref: p }))} onItem={d => openPedagang(d.ref)} />
        </SectionCard>
        <SectionCard title="Kategori Pengeluaran Terbesar" subtitle="Identifikasi pengeluaran dominan" icon="ChartNoAxesColumn">
          <HBarChart data={DB.distKeluar.map(d => ({ nama: d.nama, nilai: d.nilai, warna: d.warna }))} />
        </SectionCard>
      </div>

      {/* Aktivitas */}
      <SectionCard title="Aktivitas Terbaru" subtitle="Transaksi terkini dari seluruh petugas" icon="Activity" pad={0}
        action={<div className="seg" style={{ marginRight: 20, marginTop: 0 }}>{['Semua', 'Pemasukan', 'Pengeluaran', 'Hari Ini'].map(f => <button key={f} className={feedFilter === f ? 'active' : ''} onClick={() => setFeedFilter(f)}>{f}</button>)}</div>}>
        <div style={{ maxHeight: 420, overflowY: 'auto' }} className="hide-scroll">
          {feed.slice(0, 16).map((t, i) => (
            <div key={t.id} className="clickable" style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '12px 20px', borderTop: i === 0 ? 'none' : '1px solid var(--border)', transition: 'background .12s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <div style={{ width: 38, height: 38, borderRadius: 11, background: t.jenis === 'pemasukan' ? 'var(--income-soft)' : 'var(--expense-soft)', color: t.jenis === 'pemasukan' ? 'var(--income)' : 'var(--expense)', display: 'grid', placeItems: 'center', flex: 'none' }}>
                <Icon name={t.jenis === 'pemasukan' ? 'ArrowDownLeft' : 'ArrowUpRight'} size={18} stroke={2.4} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '.9em', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.deskripsi}</div>
                <div className="text-muted" style={{ fontSize: '.76em', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span>{t.kategori.nama}</span><span>·</span><span>{t.pedagang ? t.pedagang.nama : (t.vendor || 'Operasional')}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right', flex: 'none' }}>
                <div style={{ fontSize: '.92em', fontWeight: 800, color: t.jenis === 'pemasukan' ? 'var(--income)' : 'var(--expense)' }}>{t.jenis === 'pemasukan' ? '+' : '−'}{DB.formatRupiah(t.jumlah)}</div>
                <div className="text-muted" style={{ fontSize: '.72em' }}>{DB.fmtJam(t.tanggal)} · {t.petugas.nama.split(' ')[0]}</div>
              </div>
            </div>
          ))}
          {feed.length === 0 && <EmptyState title="Belum ada aktivitas" desc="Coba ubah filter di atas" />}
        </div>
      </SectionCard>
    </div>
  );
}

function Legend({ c, l, line }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '.82em', color: 'var(--text-2)', fontWeight: 600 }}>
      {line ? <span style={{ width: 16, height: 3, borderRadius: 2, background: c }}></span> : <span style={{ width: 11, height: 11, borderRadius: 3, background: c }}></span>}
      {l}
    </div>
  );
}

window.Dashboard = Dashboard;
window.MiniKPI = MiniKPI;
window.KPICard = KPICard;
window.Legend = Legend;
