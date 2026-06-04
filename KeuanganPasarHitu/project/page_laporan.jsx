/* ============================================================
   PASAR HITU — Laporan (report builder) + Anggaran
   ============================================================ */
const { useState: useSl } = React;

const JENIS_LAPORAN = [
  { id: 'harian', nama: 'Laporan Harian Kas', desc: 'Pemasukan, pengeluaran & saldo per hari', icon: 'CalendarDays', warna: '#16a34a' },
  { id: 'bulanan', nama: 'Laporan Bulanan', desc: 'Komprehensif per bulan dengan grafik', icon: 'CalendarRange', warna: '#0891b2' },
  { id: 'tahunan', nama: 'Laporan Tahunan', desc: 'Untuk pertanggungjawaban tahunan', icon: 'CalendarClock', warna: '#7c3aed' },
  { id: 'bku', nama: 'Buku Kas Umum', desc: 'Format debit / kredit / saldo', icon: 'BookOpen', warna: '#d97706' },
  { id: 'kategori', nama: 'Laporan per Kategori', desc: 'Breakdown pemasukan & pengeluaran', icon: 'ChartPie', warna: '#2563eb' },
  { id: 'tunggakan', nama: 'Laporan Tunggakan', desc: 'Daftar pedagang yang menunggak', icon: 'CircleAlert', warna: '#dc2626' },
  { id: 'petugas', nama: 'Laporan Petugas Pungut', desc: 'Performa setiap petugas pungut', icon: 'UserCheck', warna: '#0ea5e9' },
  { id: 'pad', nama: 'Laporan Setoran PAD', desc: 'Setoran ke pemerintah daerah', icon: 'Landmark', warna: '#059669' },
];

function Laporan() {
  const toast = useToast();
  const [sel, setSel] = useSl('bulanan');
  const [grafik, setGrafik] = useSl(true);
  const [detail, setDetail] = useSl(true);
  const [ttd, setTtd] = useSl(true);
  const [periode, setPeriode] = useSl('Mei 2026');
  const jenis = JENIS_LAPORAN.find(j => j.id === sel);

  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* step 1 */}
      <div>
        <SectionLabel n="1" text="Pilih Jenis Laporan" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
          {JENIS_LAPORAN.map(j => (
            <button key={j.id} onClick={() => setSel(j.id)} className="card" style={{ padding: 15, textAlign: 'left', cursor: 'pointer', border: '1.5px solid ' + (sel === j.id ? j.warna : 'var(--border)'), background: sel === j.id ? j.warna + '14' : 'var(--surface)', font: 'inherit', transition: 'all .15s' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                <div style={{ width: 38, height: 38, borderRadius: 11, background: sel === j.id ? j.warna : 'var(--surface-3)', color: sel === j.id ? '#fff' : j.warna, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={j.icon} size={19} /></div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '.9em' }}>{j.nama}</div>
                  <div className="text-muted" style={{ fontSize: '.76em', marginTop: 1 }}>{j.desc}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 320px) 1fr', gap: 16, alignItems: 'start' }} className="laporan-grid">
        {/* step 2 config */}
        <div>
          <SectionLabel n="2" text="Konfigurasi" />
          <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div>
              <label className="label">Periode</label>
              <select className="field" value={periode} onChange={e => setPeriode(e.target.value)}>
                {['Mei 2026', 'April 2026', 'Maret 2026', 'Triwulan II 2026', 'Tahun 2026'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Filter Kategori</label>
              <select className="field"><option>Semua kategori</option>{DB.katMasuk.map(k => <option key={k.id}>{k.nama}</option>)}</select>
            </div>
            <div className="hairline"></div>
            <ToggleRow label="Sertakan grafik" icon="ChartColumnBig" checked={grafik} onChange={setGrafik} />
            <ToggleRow label="Sertakan detail transaksi" icon="Table" checked={detail} onChange={setDetail} />
            <ToggleRow label="Tanda tangan & cap" icon="Stamp" checked={ttd} onChange={setTtd} />
            <div className="hairline"></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button className="btn btn-primary" onClick={() => toast.success('PDF dibuat', jenis.nama + ' · ' + periode)}><Icon name="FileText" size={17} />Export PDF Resmi</button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => toast.success('Excel dibuat', 'Data + pivot')}><Icon name="Sheet" size={16} />Excel</button>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => toast.info('Mencetak', 'Membuka dialog cetak')}><Icon name="Printer" size={16} />Cetak</button>
              </div>
            </div>
          </div>
        </div>

        {/* step 3 preview */}
        <div>
          <SectionLabel n="3" text="Pratinjau" />
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ background: 'var(--surface-3)', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--border)' }}>
              <Icon name="Eye" size={15} style={{ color: 'var(--text-muted)' }} /><span className="text-muted" style={{ fontSize: '.8em', fontWeight: 600 }}>Pratinjau dokumen — {jenis.nama}</span>
            </div>
            <div style={{ padding: 28, background: 'var(--surface)' }}>
              <ReportPreview jenis={jenis} periode={periode} grafik={grafik} detail={detail} ttd={ttd} />
            </div>
          </div>
        </div>
      </div>

      <style>{`@media (max-width: 720px){ .laporan-grid{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}

function ReportPreview({ jenis, periode, grafik, detail, ttd }) {
  const totalIn = DB.distMasuk.reduce((a, d) => a + d.nilai, 0);
  const totalOut = DB.distKeluar.reduce((a, d) => a + d.nilai, 0);
  return (
    <div style={{ maxWidth: 620, margin: '0 auto', fontSize: '.92em' }}>
      {/* kop */}
      <div style={{ textAlign: 'center', borderBottom: '3px double var(--text-2)', paddingBottom: 14, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center' }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, var(--brand), var(--brand-700))', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="Store" size={26} style={{ color: '#fff' }} /></div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.2em', letterSpacing: '.02em' }}>PASAR HITU</div>
          <div className="text-muted" style={{ fontSize: '.8em' }}>Pengelola Pasar Rakyat · Kecamatan Leihitu, Maluku Tengah</div>
        </div>
      </div>
      <div style={{ textAlign: 'center', marginBottom: 18 }}>
        <div style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.03em' }}>{jenis.nama}</div>
        <div className="text-muted" style={{ fontSize: '.84em' }}>Periode: {periode}</div>
      </div>

      {/* ringkasan */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 18 }}>
        <PvKpi label="Total Pemasukan" value={DB.formatRupiahShort(totalIn)} color="var(--income)" />
        <PvKpi label="Total Pengeluaran" value={DB.formatRupiahShort(totalOut)} color="var(--expense)" />
        <PvKpi label="Saldo Bersih" value={DB.formatRupiahShort(totalIn - totalOut)} color="var(--brand)" />
      </div>

      {grafik && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontWeight: 700, fontSize: '.86em', marginBottom: 8 }}>Grafik Pemasukan vs Pengeluaran</div>
          <div className="bordered" style={{ borderRadius: 10, padding: 10 }}><ComboChart data={DB.serial7} mode="combo" height={200} /></div>
        </div>
      )}

      {detail && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontWeight: 700, fontSize: '.86em', marginBottom: 8 }}>Rincian Transaksi (ringkas)</div>
          <table className="tbl" style={{ fontSize: '.84em' }}>
            <thead><tr><th>Tanggal</th><th>Uraian</th><th style={{ textAlign: 'right' }}>Debit</th><th style={{ textAlign: 'right' }}>Kredit</th></tr></thead>
            <tbody>
              {DB.transaksi.slice(0, 6).map(t => (
                <tr key={t.id} style={{ cursor: 'default' }}>
                  <td style={{ whiteSpace: 'nowrap' }}>{DB.fmtTanggalSingkat(t.tanggal)}</td>
                  <td>{t.deskripsi}</td>
                  <td style={{ textAlign: 'right', color: 'var(--income)' }}>{t.jenis === 'pemasukan' ? DB.formatRupiah(t.jumlah) : '—'}</td>
                  <td style={{ textAlign: 'right', color: 'var(--expense)' }}>{t.jenis === 'pengeluaran' ? DB.formatRupiah(t.jumlah) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {ttd && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, fontSize: '.84em' }}>
          {['Bendahara', 'Mengetahui, Kepala Pasar'].map((r, i) => (
            <div key={r} style={{ textAlign: 'center', width: '45%' }}>
              <div className="text-muted">{i === 1 ? 'Hitu, ' + DB.fmtTanggal(DB.TODAY) : ''}</div>
              <div className="text-muted" style={{ marginBottom: 48 }}>{r}</div>
              <div style={{ borderTop: '1px solid var(--text-2)', paddingTop: 4, fontWeight: 700 }}>{i === 0 ? 'Siti Maryam' : 'Hasan Wattimena'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
function PvKpi({ label, value, color }) {
  return (
    <div className="bordered" style={{ borderRadius: 10, padding: '10px 12px', textAlign: 'center' }}>
      <div className="text-muted" style={{ fontSize: '.72em' }}>{label}</div>
      <div style={{ fontWeight: 800, color, fontSize: '1.02em' }}>{value}</div>
    </div>
  );
}
function SectionLabel({ n, text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 11 }}>
      <span style={{ width: 24, height: 24, borderRadius: 8, background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', fontSize: '.78em', fontWeight: 800 }}>{n}</span>
      <span style={{ fontWeight: 700, fontSize: '.98em' }}>{text}</span>
    </div>
  );
}
function ToggleRow({ label, icon, checked, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: '.88em', fontWeight: 600, color: 'var(--text-2)' }}><Icon name={icon} size={17} />{label}</span>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

/* ---------------- Anggaran ---------------- */
function Anggaran() {
  const toast = useToast();
  const [tab, setTab] = useSl('target');
  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div className="seg">
          <button className={tab === 'target' ? 'active' : ''} onClick={() => setTab('target')}>Target Pemasukan</button>
          <button className={tab === 'anggaran' ? 'active' : ''} onClick={() => setTab('anggaran')}>Anggaran Pengeluaran</button>
        </div>
        <button className="btn btn-primary" onClick={() => toast.info('Atur target', 'Form pengaturan target & anggaran bulanan')}><Icon name="Settings2" size={17} />Atur Target</button>
      </div>

      {tab === 'target' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {DB.targetData.map(t => {
            const pct = Math.round((t.aktual / t.target) * 100);
            const status = pct >= 100 ? ['Tercapai', 'var(--income)'] : pct >= 75 ? ['Hampir', 'var(--amber)'] : ['Belum', 'var(--expense)'];
            return (
              <div key={t.nama} className="card" style={{ padding: 17 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}><span style={{ width: 11, height: 11, borderRadius: 4, background: t.warna }}></span><span style={{ fontWeight: 700, fontSize: '.92em' }}>{t.nama}</span></div>
                  <Badge color={status[1]} soft={status[1].replace(')', '-soft)').replace('var(--', 'var(--')} style={{ background: status[1] + '22' }}>{status[0]}</Badge>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 9 }}>
                  <span style={{ fontWeight: 800, fontSize: '1.3em', color: status[1] }}>{pct}%</span>
                  <span className="text-muted" style={{ fontSize: '.82em' }}>{DB.formatRupiahShort(t.aktual)} / {DB.formatRupiahShort(t.target)}</span>
                </div>
                <ProgressBar value={Math.min(pct, 100)} color={status[1]} height={10} />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="tbl">
            <thead><tr><th>Kategori</th><th style={{ textAlign: 'right' }}>Anggaran</th><th style={{ textAlign: 'right' }}>Terpakai</th><th style={{ width: '30%' }}>Progress</th><th style={{ textAlign: 'right' }}>Status</th></tr></thead>
            <tbody>
              {DB.anggaranData.map(a => {
                const pct = Math.round((a.aktual / a.anggaran) * 100);
                const over = pct >= 100, warn = pct >= 80;
                const color = over ? 'var(--expense)' : warn ? 'var(--amber)' : 'var(--income)';
                return (
                  <tr key={a.nama} style={{ cursor: 'default' }}>
                    <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: a.warna }}></span>{a.nama}</span></td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{DB.formatRupiah(a.anggaran)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color }}>{DB.formatRupiah(a.aktual)}</td>
                    <td><ProgressBar value={Math.min(pct, 100)} color={color} height={8} /></td>
                    <td style={{ textAlign: 'right' }}><Badge color={color} style={{ background: color + '22' }}>{over ? 'Terlampaui' : warn ? pct + '%' : pct + '%'}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 9, background: 'var(--amber-soft)' }}>
            <Icon name="TriangleAlert" size={17} style={{ color: 'var(--amber)' }} />
            <span style={{ fontSize: '.84em', color: 'var(--text-2)', fontWeight: 600 }}>Peringatan otomatis dikirim saat kategori mencapai 80% dan saat melebihi anggaran.</span>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { Laporan, Anggaran });
