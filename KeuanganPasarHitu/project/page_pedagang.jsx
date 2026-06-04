/* ============================================================
   PASAR HITU — Pedagang page + detail sheet
   ============================================================ */
const { useState: useSp, useMemo: useMp } = React;

function PedagangDetail({ p, onClose, onEdit, onPay }) {
  const toast = useToast();
  const store = useStore();
  if (!p) return null;
  const riwayat = DB.transaksi.filter(t => t.pedagang && t.pedagang.id === p.id).slice(0, 6);
  return (
    <Sheet open={!!p} onClose={onClose} width={460} title={null}>
      <div>
        {/* header */}
        <div style={{ padding: '22px 22px 18px', background: 'linear-gradient(160deg, ' + p.warna + '22, transparent)', borderBottom: '1px solid var(--border)', position: 'relative' }}>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Tutup" style={{ position: 'absolute', top: 14, right: 14 }}><Icon name="X" size={20} /></button>
          <div style={{ display: 'flex', gap: 15, alignItems: 'center' }}>
            <Avatar user={p} size={64} ring />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: '1.2em' }}>{p.nama}</div>
              <div className="text-muted" style={{ fontSize: '.84em', marginTop: 2 }}>{p.kode} · {p.dagangan}</div>
              <div style={{ marginTop: 7 }}><StatusBadge status={p.status} /></div>
            </div>
          </div>
        </div>

        <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 11 }}>
            <StatBox label="Setoran Bulan Ini" value={DB.formatRupiahShort(p.setoranBulanIni)} color="var(--income)" icon="TrendingUp" />
            <StatBox label="Tunggakan" value={p.tunggakan > 0 ? DB.formatRupiahShort(p.tunggakan) : 'Lunas'} color={p.tunggakan > 0 ? 'var(--expense)' : 'var(--income)'} icon={p.tunggakan > 0 ? 'CircleAlert' : 'CircleCheck'} />
            <StatBox label="Hari Hadir (Bulan)" value={p.hadirBulanIni + ' hari'} color="var(--brand)" icon="CalendarCheck" />
            <StatBox label="Tarif Harian" value={DB.formatRupiah(p.tarif)} color="var(--blue)" icon="Coins" />
          </div>

          {/* info */}
          <div className="surface-2 bordered" style={{ borderRadius: 14, padding: '4px 16px' }}>
            <DRow label="NIK" value={p.nik} />
            <DRow label="No. HP" value={p.hp} />
            <DRow label="Lokasi" value={'Lapak ' + p.lapak + ' · ' + p.blokNama} />
            {p.sewaBulanan > 0 && <DRow label="Sewa Bulanan" value={DB.formatRupiah(p.sewaBulanan)} />}
            <DRow label="Berdagang Sejak" value={p.sejak} last />
          </div>

          {/* riwayat */}
          <div>
            <div style={{ fontWeight: 700, fontSize: '.92em', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 7 }}><Icon name="History" size={16} />Riwayat Pembayaran</div>
            {riwayat.length ? (
              <div style={{ position: 'relative', paddingLeft: 18 }}>
                <div style={{ position: 'absolute', left: 5, top: 6, bottom: 6, width: 2, background: 'var(--border)' }}></div>
                {riwayat.map(t => (
                  <div key={t.id} style={{ position: 'relative', paddingBottom: 13 }}>
                    <span style={{ position: 'absolute', left: -17, top: 4, width: 10, height: 10, borderRadius: 99, background: 'var(--income)', border: '2px solid var(--surface)' }}></span>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                      <div>
                        <div style={{ fontSize: '.86em', fontWeight: 600 }}>{t.kategori.nama}</div>
                        <div className="text-muted" style={{ fontSize: '.76em' }}>{DB.fmtTanggalSingkat(t.tanggal)} · {t.metode}</div>
                      </div>
                      <div style={{ fontWeight: 800, color: 'var(--income)', fontSize: '.88em', whiteSpace: 'nowrap' }}>+{DB.formatRupiah(t.jumlah)}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : <div className="text-muted" style={{ fontSize: '.84em' }}>Belum ada riwayat pembayaran tercatat.</div>}
          </div>

          {/* actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button className="btn btn-primary" onClick={() => onPay(p)}><Icon name="HandCoins" size={16} />Catat Bayar</button>
            <button className="btn btn-outline" onClick={() => toast.success('Pengingat terkirim', 'Pesan WhatsApp ke ' + p.hp)}><Icon name="MessageCircle" size={16} />Ingatkan WA</button>
            <button className="btn btn-outline" onClick={() => toast.info('Kartu pedagang', 'Mencetak ID card + QR')}><Icon name="IdCard" size={16} />Cetak Kartu</button>
            <button className="btn btn-outline" onClick={() => onEdit(p)}><Icon name="Pencil" size={16} />Edit Data</button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
function StatBox({ label, value, color, icon }) {
  return (
    <div className="bordered" style={{ borderRadius: 13, padding: 13, background: 'var(--surface)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, color, marginBottom: 6 }}><Icon name={icon} size={15} /><span className="text-muted" style={{ fontSize: '.72em', fontWeight: 600 }}>{label}</span></div>
      <div style={{ fontWeight: 800, fontSize: '1.05em' }}>{value}</div>
    </div>
  );
}

function Pedagang({ openPedagang, detail, setDetail }) {
  const toast = useToast();
  const store = useStore();
  const [q, setQ] = useSp('');
  const [statusF, setStatusF] = useSp('');
  const [blokF, setBlokF] = useSp('');
  const [view, setView] = useSp('grid');
  const [form, setForm] = useSp(null);    // null | 'tambah' | pedagangObj (edit)
  const [payFor, setPayFor] = useSp(null);

  const filtered = DB.pedagang.filter(p => {
    if (q && !(p.nama.toLowerCase().includes(q.toLowerCase()) || p.lapak.toLowerCase().includes(q.toLowerCase()))) return false;
    if (statusF && p.status !== statusF) return false;
    if (blokF && p.blokId !== blokF) return false;
    return true;
  });

  const aktif = DB.pedagang.filter(p => p.status === 'aktif').length;
  const menunggak = DB.pedagang.filter(p => p.tunggakan > 0).length;

  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 14 }}>
        <MiniKPI label="Total Pedagang" value={DB.pedagang.length} icon="Users" color="var(--brand)" />
        <MiniKPI label="Aktif" value={aktif} icon="UserCheck" color="var(--income)" />
        <MiniKPI label="Menunggak" value={menunggak} icon="CircleAlert" color="var(--amber)" />
        <MiniKPI label="Setoran Bulan Ini" value={DB.formatRupiahShort(DB.pedagang.reduce((a, p) => a + p.setoranBulanIni, 0))} icon="HandCoins" color="var(--blue)" />
      </div>

      {/* toolbar */}
      <div className="card" style={{ padding: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180 }}>
          <Icon name="Search" size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="field" style={{ paddingLeft: 38 }} placeholder="Cari nama atau nomor lapak…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <select className="field" style={{ flex: '0 1 170px' }} value={blokF} onChange={e => setBlokF(e.target.value)}>
          <option value="">Semua Blok</option>
          {DB.bloks.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}
        </select>
        <select className="field" style={{ flex: '0 1 150px' }} value={statusF} onChange={e => setStatusF(e.target.value)}>
          <option value="">Semua Status</option>
          {['aktif', 'nonaktif', 'bermasalah'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="seg">
          <button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="Tampilan kartu"><Icon name="LayoutGrid" size={16} /></button>
          <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="Tampilan tabel"><Icon name="List" size={16} /></button>
        </div>
        <button className="btn btn-primary" onClick={() => setForm('tambah')}><Icon name="UserPlus" size={17} />Tambah</button>
      </div>

      {filtered.length === 0 && <div className="card"><EmptyState icon="UserX" title="Pedagang tidak ditemukan" desc="Coba sesuaikan pencarian atau filter" /></div>}

      {view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {filtered.slice(0, 24).map(p => (
            <button key={p.id} className="card clickable" onClick={() => setDetail(p)} style={{ padding: 16, textAlign: 'left', border: '1px solid var(--border)', cursor: 'pointer', font: 'inherit', transition: 'transform .15s, box-shadow .15s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 13 }}>
                <Avatar user={p} size={46} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '.94em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.nama}</div>
                  <div className="text-muted" style={{ fontSize: '.78em' }}>Lapak {p.lapak} · {p.dagangan}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="text-muted" style={{ fontSize: '.72em' }}>Setoran bulan ini</div>
                  <div style={{ fontWeight: 800, color: 'var(--income)', fontSize: '.96em' }}>{DB.formatRupiahShort(p.setoranBulanIni)}</div>
                </div>
                {p.bayarHariIni ? <Badge color="var(--income)" soft="var(--income-soft)" dot>Bayar hari ini</Badge>
                  : p.tunggakan > 0 ? <Badge color="var(--amber)" soft="var(--amber-soft)" dot>Tunggak</Badge>
                    : <StatusBadge status={p.status} />}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="tbl">
              <thead><tr><th>Pedagang</th><th>No. Lapak</th><th>Dagangan</th><th>Status</th><th style={{ textAlign: 'right' }}>Tunggakan</th><th style={{ textAlign: 'right' }}>Setoran Bulan Ini</th><th></th></tr></thead>
              <tbody>
                {filtered.slice(0, 30).map(p => (
                  <tr key={p.id} onClick={() => setDetail(p)}>
                    <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Avatar user={p} size={30} /><span style={{ fontWeight: 600 }}>{p.nama}</span></span></td>
                    <td style={{ fontWeight: 600 }}>{p.lapak}</td>
                    <td>{p.dagangan}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: p.tunggakan > 0 ? 'var(--expense)' : 'var(--text-muted)' }}>{p.tunggakan > 0 ? DB.formatRupiah(p.tunggakan) : '—'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--income)' }}>{DB.formatRupiah(p.setoranBulanIni)}</td>
                    <td><Icon name="ChevronRight" size={16} style={{ color: 'var(--text-muted)' }} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PedagangDetail p={detail} onClose={() => setDetail(null)} onEdit={(p) => { setDetail(null); setForm(p); }} onPay={(p) => { setDetail(null); setPayFor(p); }} />
      {form && <PedagangForm edit={form === 'tambah' ? null : form} onClose={() => setForm(null)} />}
      {payFor && <CatatBayarDialog p={payFor} onClose={() => setPayFor(null)} />}
    </div>
  );
}

/* ---------------- Form Tambah/Edit Pedagang ---------------- */
function PedagangForm({ edit, onClose }) {
  const toast = useToast();
  const store = useStore();
  const [f, setF] = useSp(edit ? { ...edit } : { nama: '', nik: '', hp: '', blokId: 'A', lapak: '', dagangan: '', tarif: 3000, sewaBulanan: 0 });
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  function save() {
    if (!f.nama.trim()) { toast.error('Nama wajib diisi'); return; }
    if (!f.lapak.trim()) { toast.error('Nomor lapak wajib diisi'); return; }
    if (edit) { store.updatePedagang(edit.id, f); toast.success('Data pedagang diperbarui', f.nama); }
    else { store.addPedagang(f); toast.success('Pedagang terdaftar', f.nama + ' · Lapak ' + f.lapak); }
    onClose();
  }
  return (
    <Modal open onClose={onClose} width={520}>
      <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--brand-soft)', color: 'var(--brand)', display: 'grid', placeItems: 'center' }}><Icon name={edit ? 'UserPen' : 'UserPlus'} size={22} /></div>
        <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: '1.05em' }}>{edit ? 'Edit Pedagang' : 'Tambah Pedagang'}</div><div className="text-muted" style={{ fontSize: '.82em' }}>{edit ? edit.kode : 'Registrasi pedagang baru'}</div></div>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Tutup"><Icon name="X" size={20} /></button>
      </div>
      <div style={{ padding: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, maxHeight: '64vh', overflowY: 'auto' }} className="hide-scroll">
        <Field label="Nama Lengkap" req full><input className="field" value={f.nama} onChange={e => set('nama', e.target.value)} placeholder="Nama pedagang" /></Field>
        <Field label="NIK / KTP"><input className="field" value={f.nik} onChange={e => set('nik', e.target.value)} placeholder="16 digit" /></Field>
        <Field label="No. HP / WhatsApp"><input className="field" value={f.hp} onChange={e => set('hp', e.target.value)} placeholder="08xx" /></Field>
        <Field label="Blok / Lokasi"><select className="field" value={f.blokId} onChange={e => set('blokId', e.target.value)}>{DB.bloks.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}</select></Field>
        <Field label="Nomor Lapak" req><input className="field" value={f.lapak} onChange={e => set('lapak', e.target.value)} placeholder="A-01" /></Field>
        <Field label="Jenis Dagangan" full><input className="field" value={f.dagangan} onChange={e => set('dagangan', e.target.value)} placeholder="Sayur Mayur" /></Field>
        <Field label="Tarif Retribusi Harian"><RupiahInput value={f.tarif} onChange={v => set('tarif', v)} /></Field>
        <Field label="Sewa Bulanan (opsional)"><RupiahInput value={f.sewaBulanan} onChange={v => set('sewaBulanan', v)} /></Field>
      </div>
      <div style={{ padding: '16px 22px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Batal</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={save}><Icon name="Check" size={17} />{edit ? 'Simpan Perubahan' : 'Daftarkan Pedagang'}</button>
      </div>
    </Modal>
  );
}

/* ---------------- Catat Bayar Dialog ---------------- */
function CatatBayarDialog({ p, onClose }) {
  const toast = useToast();
  const store = useStore();
  const [jumlah, setJumlah] = useSp(p.tarif);
  const [metode, setMetode] = useSp('Tunai');
  return (
    <Modal open onClose={onClose} width={380}>
      <div style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Avatar user={p} size={46} />
          <div style={{ flex: 1 }}><div style={{ fontWeight: 800 }}>{p.nama}</div><div className="text-muted" style={{ fontSize: '.82em' }}>Lapak {p.lapak} · {p.dagangan}</div></div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Tutup"><Icon name="X" size={20} /></button>
        </div>
        <Field label="Jumlah Pembayaran" req><RupiahInput value={jumlah} onChange={setJumlah} big /></Field>
        <div style={{ marginTop: 14 }}>
          <label className="label">Metode</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {['Tunai', 'QRIS', 'Transfer Bank'].map(m => (
              <button key={m} onClick={() => setMetode(m)} className="btn" style={{ flex: 1, border: '1px solid ' + (metode === m ? 'var(--brand)' : 'var(--border-2)'), background: metode === m ? 'var(--brand-soft)' : 'var(--surface)', color: metode === m ? 'var(--brand-700)' : 'var(--text-2)', fontSize: '.82em', fontWeight: 700 }}>{m}</button>
            ))}
          </div>
        </div>
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 18, padding: 14 }} onClick={() => { store.catatPembayaran(p, jumlah, metode); toast.success('Pembayaran tercatat', p.nama + ' · ' + DB.formatRupiah(jumlah)); onClose(); }}><Icon name="Check" size={18} />Konfirmasi Pembayaran</button>
      </div>
    </Modal>
  );
}

Object.assign(window, { Pedagang, PedagangDetail });
