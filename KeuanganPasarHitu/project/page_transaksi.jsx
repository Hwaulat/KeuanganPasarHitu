/* ============================================================
   PASAR HITU — Transaksi page + Tambah form + detail sheet
   ============================================================ */
const { useState: useSt, useMemo: useMt } = React;

function TxDetailSheet({ tx, onClose }) {
  const toast = useToast();
  const store = useStore();
  if (!tx) return null;
  const inc = tx.jenis === 'pemasukan';
  return (
    <Sheet open={!!tx} onClose={onClose} title={tx.no} subtitle={DB.fmtHariTanggal(tx.tanggal) + ' · ' + DB.fmtJam(tx.tanggal)} width={440}>
      <div style={{ padding: 22 }}>
        <div style={{ textAlign: 'center', padding: '14px 0 22px' }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, margin: '0 auto 12px', background: inc ? 'var(--income-soft)' : 'var(--expense-soft)', color: inc ? 'var(--income)' : 'var(--expense)', display: 'grid', placeItems: 'center' }}>
            <Icon name={inc ? 'ArrowDownLeft' : 'ArrowUpRight'} size={28} stroke={2.4} />
          </div>
          <div style={{ fontSize: '1.9em', fontWeight: 800, color: inc ? 'var(--income)' : 'var(--expense)', letterSpacing: '-.02em' }}>{inc ? '+' : '−'}{DB.formatRupiah(tx.jumlah)}</div>
          <div style={{ marginTop: 8 }}><StatusBadge status={tx.status} /></div>
        </div>
        <div className="surface-2 bordered" style={{ borderRadius: 14, padding: '4px 16px' }}>
          <DRow label="Jenis" value={<Badge color={inc ? 'var(--income)' : 'var(--expense)'} soft={inc ? 'var(--income-soft)' : 'var(--expense-soft)'}>{inc ? 'Pemasukan' : 'Pengeluaran'}</Badge>} />
          <DRow label="Kategori" value={tx.kategori.nama} />
          <DRow label="Deskripsi" value={tx.deskripsi} />
          {tx.pedagang && <DRow label="Pedagang" value={tx.pedagang.nama + ' · ' + tx.pedagang.lapak} />}
          {tx.vendor && <DRow label="Vendor" value={tx.vendor} />}
          <DRow label="Metode Bayar" value={tx.metode} />
          <DRow label="Petugas" value={tx.petugas.nama} last />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 16 }}>
          <button className="btn btn-outline" onClick={() => toast.success('Bukti dicetak', 'Struk dikirim ke printer thermal')}><Icon name="Printer" size={17} />Cetak Bukti</button>
          {tx.status === 'tercatat' || tx.status === 'menunggu_approval' ? (
            <button className="btn btn-primary" onClick={() => { store.verifyTransaksi(tx.id); toast.success('Transaksi diverifikasi', tx.no); onClose(); }}><Icon name="CircleCheck" size={17} />Verifikasi</button>
          ) : (
            <button className="btn btn-outline" onClick={() => { store.cancelTransaksi(tx.id); toast.info('Transaksi dibatalkan', tx.no); onClose(); }}><Icon name="Ban" size={17} />Batalkan</button>
          )}
        </div>
        {tx.jumlah > 500000 && tx.jenis === 'pengeluaran' && (
          <div style={{ marginTop: 14, padding: 13, borderRadius: 12, background: 'var(--amber-soft)', display: 'flex', gap: 10 }}>
            <Icon name="ShieldAlert" size={18} style={{ color: 'var(--amber)', flex: 'none', marginTop: 1 }} />
            <div style={{ fontSize: '.82em', color: 'var(--text-2)' }}>Pengeluaran &gt; Rp 500.000 memerlukan persetujuan {tx.jumlah > 1000000 ? 'Kepala Pasar' : 'Bendahara'}.</div>
          </div>
        )}
      </div>
    </Sheet>
  );
}
function DRow({ label, value, last }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderBottom: last ? 'none' : '1px solid var(--border)' }}>
      <span className="text-muted" style={{ fontSize: '.82em', width: 110, flex: 'none' }}>{label}</span>
      <span style={{ fontSize: '.88em', fontWeight: 600, textAlign: 'right', flex: 1 }}>{value}</span>
    </div>
  );
}

function Transaksi({ openTambah, initialTab }) {
  useStore();
  const [tab, setTab] = useSt(initialTab || 'semua');
  const [q, setQ] = useSt('');
  const [katFilter, setKatFilter] = useSt('');
  const [metodeFilter, setMetodeFilter] = useSt('');
  const [statusFilter, setStatusFilter] = useSt('');
  const [detail, setDetail] = useSt(null);
  const [page, setPage] = useSt(1);
  const perPage = 12;

  const filtered = DB.transaksi.filter(t => {
    if (tab !== 'semua' && t.jenis !== tab) return false;
    if (q && !(t.no.toLowerCase().includes(q.toLowerCase()) || t.deskripsi.toLowerCase().includes(q.toLowerCase()) || (t.pedagang && t.pedagang.nama.toLowerCase().includes(q.toLowerCase())))) return false;
    if (katFilter && t.kategori.nama !== katFilter) return false;
    if (metodeFilter && t.metode !== metodeFilter) return false;
    if (statusFilter && t.status !== statusFilter) return false;
    return true;
  });

  const totalIn = filtered.filter(t => t.jenis === 'pemasukan').reduce((a, t) => a + t.jumlah, 0);
  const totalOut = filtered.filter(t => t.jenis === 'pengeluaran').reduce((a, t) => a + t.jumlah, 0);
  const pages = Math.ceil(filtered.length / perPage);
  const shown = filtered.slice((page - 1) * perPage, page * perPage);
  const allKat = [...DB.katMasuk, ...DB.katKeluar].map(k => k.nama);

  React.useEffect(() => setPage(1), [tab, q, katFilter, metodeFilter, statusFilter]);

  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div className="seg" role="tablist">
          {[['semua', 'Semua'], ['pemasukan', 'Pemasukan'], ['pengeluaran', 'Pengeluaran']].map(([v, l]) => (
            <button key={v} role="tab" aria-selected={tab === v} className={tab === v ? 'active' : ''} onClick={() => setTab(v)}>{l}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 9 }}>
          <button className="btn btn-income" onClick={() => openTambah('pemasukan')}><Icon name="Plus" size={17} />Pemasukan</button>
          <button className="btn btn-expense" onClick={() => openTambah('pengeluaran')}><Icon name="Plus" size={17} />Pengeluaran</button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="card" style={{ padding: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180 }}>
          <Icon name="Search" size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="field" style={{ paddingLeft: 38 }} placeholder="Cari nomor, deskripsi, pedagang…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <select className="field" style={{ flex: '0 1 180px' }} value={katFilter} onChange={e => setKatFilter(e.target.value)}>
          <option value="">Semua Kategori</option>
          {allKat.map(k => <option key={k} value={k}>{k}</option>)}
        </select>
        <select className="field" style={{ flex: '0 1 150px' }} value={metodeFilter} onChange={e => setMetodeFilter(e.target.value)}>
          <option value="">Semua Metode</option>
          {DB.metode.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <select className="field" style={{ flex: '0 1 160px' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">Semua Status</option>
          {['tercatat', 'diverifikasi', 'menunggu_approval'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <DateRangeFilter />
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl">
            <thead>
              <tr>
                <th>No. Transaksi</th><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Deskripsi</th>
                <th style={{ textAlign: 'right' }}>Jumlah</th><th>Petugas</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {shown.map(t => {
                const inc = t.jenis === 'pemasukan';
                return (
                  <tr key={t.id} onClick={() => setDetail(t)}>
                    <td style={{ fontFamily: 'monospace', fontSize: '.86em', fontWeight: 600, whiteSpace: 'nowrap' }}>{t.no}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 600 }}>{DB.fmtTanggalSingkat(t.tanggal)}</div>
                      <div className="text-muted" style={{ fontSize: '.82em' }}>{DB.fmtJam(t.tanggal)}</div>
                    </td>
                    <td><Badge color={inc ? 'var(--income)' : 'var(--expense)'} soft={inc ? 'var(--income-soft)' : 'var(--expense-soft)'} dot>{inc ? 'Masuk' : 'Keluar'}</Badge></td>
                    <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: 3, background: t.kategori.warna }}></span>{t.kategori.nama}</span></td>
                    <td style={{ maxWidth: 200 }}>
                      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.deskripsi}</div>
                      {t.pedagang && <div className="text-muted" style={{ fontSize: '.8em' }}>{t.pedagang.nama}</div>}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 800, whiteSpace: 'nowrap', color: inc ? 'var(--income)' : 'var(--expense)' }}>{inc ? '+' : '−'}{DB.formatRupiah(t.jumlah)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}><Avatar user={t.petugas} size={24} /><span style={{ fontSize: '.84em' }}>{t.petugas.nama.split(' ')[0]}</span></span></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td><button className="btn btn-ghost btn-icon" onClick={e => { e.stopPropagation(); setDetail(t); }} aria-label="Lihat detail"><Icon name="ChevronRight" size={16} /></button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && <EmptyState icon="SearchX" title="Tidak ada transaksi" desc="Coba sesuaikan filter pencarian" />}
        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
            <FootStat label="Total Pemasukan" value={DB.formatRupiah(totalIn)} color="var(--income)" />
            <FootStat label="Total Pengeluaran" value={DB.formatRupiah(totalOut)} color="var(--expense)" />
            <FootStat label="Saldo Bersih" value={DB.formatRupiah(totalIn - totalOut)} color="var(--brand)" />
          </div>
          {pages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="text-muted" style={{ fontSize: '.82em' }}>Hal {page} / {pages} · {filtered.length} transaksi</span>
              <button className="btn btn-outline btn-icon" disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ opacity: page === 1 ? 0.4 : 1 }}><Icon name="ChevronLeft" size={16} /></button>
              <button className="btn btn-outline btn-icon" disabled={page === pages} onClick={() => setPage(p => p + 1)} style={{ opacity: page === pages ? 0.4 : 1 }}><Icon name="ChevronRight" size={16} /></button>
            </div>
          )}
        </div>
      </div>

      <TxDetailSheet tx={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
function DateRangeFilter() {
  const [open, setOpen] = useSt(false);
  const [range, setRange] = useSt('30 hari terakhir');
  return (
    <div style={{ position: 'relative' }}>
      <button className="btn btn-outline" onClick={() => setOpen(o => !o)}><Icon name="Calendar" size={16} />{range}</button>
      {open && (
        <div className="card anim-pop" style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 30, padding: 8, width: 200, boxShadow: 'var(--shadow-lg)' }}>
          {['Hari ini', '7 hari terakhir', '30 hari terakhir', 'Bulan ini', 'Tahun ini'].map(r => (
            <button key={r} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', fontSize: '.86em', background: range === r ? 'var(--surface-3)' : 'transparent' }} onClick={() => { setRange(r); setOpen(false); }}>
              {range === r && <Icon name="Check" size={15} style={{ color: 'var(--brand)' }} />}{range !== r && <span style={{ width: 15 }}></span>}{r}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function FootStat({ label, value, color }) {
  return (
    <div>
      <div className="text-muted" style={{ fontSize: '.72em', fontWeight: 600 }}>{label}</div>
      <div style={{ fontWeight: 800, color, fontSize: '.98em' }}>{value}</div>
    </div>
  );
}

/* ---------------- Tambah Transaksi form (modal) ---------------- */
function TambahTransaksi({ jenis, onClose, onSaved }) {
  const toast = useToast();
  const store = useStore();
  const inc = jenis === 'pemasukan';
  const kats = inc ? DB.katMasuk : DB.katKeluar;
  const [kat, setKat] = useSt(kats[0].id);
  const [jumlah, setJumlah] = useSt('');
  const [pedagang, setPedagang] = useSt('');
  const [metode, setMetode] = useSt('Tunai');
  const [desk, setDesk] = useSt('');
  const [recording, setRecording] = useSt(false);

  const pedagangObj = DB.pedagang.find(p => p.id === pedagang);
  const katObj = kats.find(k => k.id === kat);
  const needsPedagang = inc && (kat === 'km1' || kat === 'km2');
  const numAmount = parseInt(jumlah.replace(/\D/g, '') || '0', 10);
  const needsApproval = !inc && numAmount > 500000;

  function fmtInput(v) { const n = v.replace(/\D/g, ''); return n ? new Intl.NumberFormat('id-ID').format(parseInt(n, 10)) : ''; }

  React.useEffect(() => { if (needsPedagang && pedagangObj && inc && kat === 'km1') setJumlah(new Intl.NumberFormat('id-ID').format(pedagangObj.tarif)); }, [pedagang, kat]);

  function submit(mode) {
    if (!numAmount) { toast.error('Jumlah wajib diisi', 'Masukkan nominal lebih dari nol'); return; }
    if (needsPedagang && kat === 'km1' && !pedagangObj) { toast.error('Pedagang wajib dipilih', 'Retribusi harian harus terkait pedagang'); return; }
    if (!inc && !desk.trim()) { toast.error('Deskripsi wajib diisi', 'Jelaskan keperluan pengeluaran'); return; }
    const tx = store.addTransaksi({
      jenis, kategori: katObj, pedagang: inc ? pedagangObj : null, vendor: inc ? null : 'Operasional',
      deskripsi: desk.trim() || katObj.nama + (pedagangObj ? ' · ' + pedagangObj.lapak : ''),
      jumlah: numAmount, metode, status: needsApproval ? 'menunggu_approval' : 'tercatat',
    });
    if (mode === 'lagi') {
      toast.success('Tersimpan — tambah lagi', tx.no);
      setJumlah(''); setDesk(''); setPedagang('');
    } else if (mode === 'cetak') {
      toast.success('Tersimpan & dicetak', tx.no + ' · struk ke printer thermal');
      onSaved && onSaved(); onClose();
    } else {
      toast.success(needsApproval ? 'Tersimpan — menunggu persetujuan' : 'Transaksi tersimpan', tx.no);
      onSaved && onSaved(); onClose();
    }
  }

  return (
    <Modal open onClose={onClose} width={520}>
      <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: inc ? 'var(--income-soft)' : 'var(--expense-soft)', color: inc ? 'var(--income)' : 'var(--expense)', display: 'grid', placeItems: 'center' }}>
          <Icon name={inc ? 'TrendingUp' : 'TrendingDown'} size={22} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: '1.05em' }}>Tambah {inc ? 'Pemasukan' : 'Pengeluaran'}</div>
          <div className="text-muted" style={{ fontSize: '.82em' }}>{DB.fmtHariTanggal(DB.TODAY)}</div>
        </div>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Tutup"><Icon name="X" size={20} /></button>
      </div>

      <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 15, maxHeight: '64vh', overflowY: 'auto' }} className="hide-scroll">
        {/* Kategori chips */}
        <div>
          <label className="label">Kategori <span className="req">*</span></label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {kats.map(kk => (
              <button key={kk.id} onClick={() => setKat(kk.id)} className="badge" style={{
                cursor: 'pointer', padding: '8px 12px', fontSize: '.82em', border: '1px solid ' + (kat === kk.id ? kk.warna : 'var(--border-2)'),
                background: kat === kk.id ? kk.warna + '22' : 'var(--surface)', color: kat === kk.id ? kk.warna : 'var(--text-2)',
              }}><Icon name={kk.icon} size={14} />{kk.nama}</button>
            ))}
          </div>
        </div>

        {needsPedagang && (
          <div>
            <label className="label">Pedagang {kat === 'km1' && <span className="req">*</span>}</label>
            <select className="field" value={pedagang} onChange={e => setPedagang(e.target.value)}>
              <option value="">Pilih pedagang…</option>
              {DB.pedagang.slice(0, 30).map(p => <option key={p.id} value={p.id}>{p.nama} — Lapak {p.lapak}</option>)}
            </select>
            {pedagangObj && (
              <div className="surface-2 bordered" style={{ marginTop: 8, borderRadius: 11, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar user={pedagangObj} size={32} />
                <div style={{ flex: 1, fontSize: '.84em' }}>
                  <div style={{ fontWeight: 700 }}>{pedagangObj.nama}</div>
                  <div className="text-muted">{pedagangObj.dagangan} · Tarif {DB.formatRupiah(pedagangObj.tarif)}/hari</div>
                </div>
                {pedagangObj.tunggakan > 0 && <Badge color="var(--amber)" soft="var(--amber-soft)">Tunggak {DB.formatRupiahShort(pedagangObj.tunggakan)}</Badge>}
              </div>
            )}
          </div>
        )}

        <div>
          <label className="label">Jumlah <span className="req">*</span></label>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--text-muted)' }}>Rp</span>
            <input className="field" inputMode="numeric" style={{ paddingLeft: 40, fontSize: '1.2em', fontWeight: 800 }} placeholder="0" value={jumlah} onChange={e => setJumlah(fmtInput(e.target.value))} />
          </div>
          {inc && kat === 'km1' && katObj && <div className="text-muted" style={{ fontSize: '.76em', marginTop: 5 }}><Icon name="Sparkles" size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> Tarif standar otomatis dari master tarif pedagang.</div>}
        </div>

        <div>
          <label className="label">Metode Pembayaran <span className="req">*</span></label>
          <div style={{ display: 'flex', gap: 8 }}>
            {(inc ? ['Tunai', 'QRIS', 'Transfer Bank'] : ['Tunai', 'Transfer Bank', 'Cek']).map(m => (
              <button key={m} onClick={() => setMetode(m)} className="btn" style={{ flex: 1, border: '1px solid ' + (metode === m ? 'var(--brand)' : 'var(--border-2)'), background: metode === m ? 'var(--brand-soft)' : 'var(--surface)', color: metode === m ? 'var(--brand-700)' : 'var(--text-2)', fontWeight: 600 }}>{m}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Deskripsi {!inc && <span className="req">*</span>}</label>
          <div style={{ position: 'relative' }}>
            <textarea className="field" rows={2} style={{ resize: 'none', paddingRight: 42 }} placeholder="Catatan tambahan…" value={desk} onChange={e => setDesk(e.target.value)}></textarea>
            <Tip text="Rekam catatan suara">
              <button onClick={() => { setRecording(r => !r); if (!recording) { toast.info('Merekam…', 'Web Speech API mensimulasikan transkrip'); setTimeout(() => { setDesk(d => (d ? d + ' ' : '') + 'Pembayaran retribusi diterima tunai.'); setRecording(false); }, 1400); } }}
                className="btn-icon" aria-label="Voice note" style={{ position: 'absolute', right: 8, top: 8, border: 'none', background: recording ? 'var(--expense-soft)' : 'var(--surface-3)', color: recording ? 'var(--expense)' : 'var(--text-muted)', cursor: 'pointer', borderRadius: 9 }}>
                <Icon name="Mic" size={16} className={recording ? 'spin' : ''} />
              </button>
            </Tip>
          </div>
        </div>

        <div>
          <label className="label">Bukti {inc ? 'Pembayaran' : 'Pengeluaran (wajib)'}</label>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-outline" style={{ flex: 1, borderStyle: 'dashed', padding: '16px' }} onClick={() => toast.info('Unggah berkas', 'Pemilih file (PNG, JPG, PDF)')}><Icon name="Upload" size={18} />Unggah</button>
            <button className="btn btn-outline" style={{ flex: 1, borderStyle: 'dashed', padding: '16px' }} onClick={() => toast.info('Kamera', 'Membuka kamera HP + watermark otomatis')}><Icon name="Camera" size={18} />Ambil Foto</button>
          </div>
        </div>

        {needsApproval && (
          <div style={{ padding: 13, borderRadius: 12, background: 'var(--amber-soft)', display: 'flex', gap: 10 }}>
            <Icon name="ShieldAlert" size={18} style={{ color: 'var(--amber)', flex: 'none', marginTop: 1 }} />
            <div style={{ fontSize: '.82em', color: 'var(--text-2)' }}>Pengeluaran <b>{DB.formatRupiah(numAmount)}</b> memerlukan persetujuan {numAmount > 1000000 ? 'Kepala Pasar' : 'Bendahara'} sebelum tercatat.</div>
          </div>
        )}
      </div>

      <div style={{ padding: '16px 22px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="btn btn-ghost" style={{ flex: '1 1 100%', order: 3, fontSize: '.84em' }} onClick={() => submit('lagi')}><Icon name="Repeat" size={15} />Simpan &amp; Tambah Lagi</button>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => submit('cetak')}><Icon name="Printer" size={16} />Simpan &amp; Cetak</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => submit('selesai')}><Icon name="Check" size={16} />Simpan</button>
      </div>
    </Modal>
  );
}

Object.assign(window, { Transaksi, TambahTransaksi, TxDetailSheet, DRow });
