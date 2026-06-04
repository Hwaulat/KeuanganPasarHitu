/* ============================================================
   PASAR HITU — Lapak / Kios, Vendor, Setoran
   ============================================================ */
const { useState: useSm } = React;

/* ====================== LAPAK ====================== */
function Lapak() {
  const toast = useToast();
  const store = useStore();
  const [q, setQ] = useSm('');
  const [blokF, setBlokF] = useSm('');
  const [statusF, setStatusF] = useSm('');
  const [form, setForm] = useSm(false);

  const list = DB.lapaks.filter(l => {
    if (q && !l.nomor.toLowerCase().includes(q.toLowerCase()) && !(l.penyewa || '').toLowerCase().includes(q.toLowerCase())) return false;
    if (blokF && l.blokId !== blokF) return false;
    if (statusF && l.status !== statusF) return false;
    return true;
  });
  const terisi = DB.lapaks.filter(l => l.status === 'terisi').length;
  const kosong = DB.lapaks.filter(l => l.status === 'kosong').length;
  const renov = DB.lapaks.filter(l => l.status === 'direnovasi').length;
  const statusBadge = { terisi: ['Terisi', 'var(--income)', 'var(--income-soft)'], kosong: ['Kosong', 'var(--text-muted)', 'var(--surface-3)'], direnovasi: ['Renovasi', 'var(--amber)', 'var(--amber-soft)'] };

  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px,1fr))', gap: 14 }}>
        <MiniKPI label="Total Lapak" value={DB.lapaks.length} icon="Store" color="var(--brand)" />
        <MiniKPI label="Terisi" value={terisi} icon="CircleCheck" color="var(--income)" />
        <MiniKPI label="Kosong" value={kosong} icon="CircleDashed" color="var(--text-muted)" />
        <MiniKPI label="Direnovasi" value={renov} icon="Hammer" color="var(--amber)" />
      </div>

      <div className="card" style={{ padding: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 170 }}>
          <Icon name="Search" size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="field" style={{ paddingLeft: 38 }} placeholder="Cari nomor lapak atau penyewa…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <select className="field" style={{ flex: '0 1 170px' }} value={blokF} onChange={e => setBlokF(e.target.value)}><option value="">Semua Blok</option>{DB.bloks.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}</select>
        <select className="field" style={{ flex: '0 1 150px' }} value={statusF} onChange={e => setStatusF(e.target.value)}><option value="">Semua Status</option>{['terisi', 'kosong', 'direnovasi'].map(s => <option key={s} value={s}>{s}</option>)}</select>
        <button className="btn btn-primary" onClick={() => setForm(true)}><Icon name="Plus" size={17} />Tambah Lapak</button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl">
            <thead><tr><th>Nomor</th><th>Blok</th><th>Jenis</th><th style={{ textAlign: 'right' }}>Luas</th><th style={{ textAlign: 'right' }}>Tarif Sewa</th><th>Penyewa</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.slice(0, 40).map(l => {
                const [lbl, col, soft] = statusBadge[l.status];
                return (
                  <tr key={l.id} style={{ cursor: 'default' }}>
                    <td style={{ fontWeight: 700 }}>{l.nomor}</td>
                    <td>{l.blokNama}</td>
                    <td>{l.jenis}</td>
                    <td style={{ textAlign: 'right' }}>{l.luas} m²</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{l.tarifSewa ? DB.formatRupiah(l.tarifSewa) : '—'}</td>
                    <td>{l.penyewa || <span className="text-muted">—</span>}</td>
                    <td><Badge color={col} soft={soft} dot>{lbl}</Badge></td>
                    <td>
                      <select className="field" style={{ padding: '5px 8px', fontSize: '.8em', width: 'auto' }} value={l.status} onChange={e => { const x = DB.lapaks.find(i => i.id === l.id); x.status = e.target.value; if (e.target.value !== 'terisi') { x.penyewa = null; } store.emit(); toast.success('Status lapak diperbarui', l.nomor + ' → ' + e.target.value); }}>
                        {['terisi', 'kosong', 'direnovasi'].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <EmptyState icon="Store" title="Tidak ada lapak" />}
      </div>

      {form && <LapakForm onClose={() => setForm(false)} />}
    </div>
  );
}
function LapakForm({ onClose }) {
  const toast = useToast(); const store = useStore();
  const [f, setF] = useSm({ nomor: '', blokId: 'A', jenis: 'Los Pasar', luas: 6, tarifSewa: 0, status: 'kosong' });
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  return (
    <Modal open onClose={onClose} width={480}>
      <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--brand-soft)', color: 'var(--brand)', display: 'grid', placeItems: 'center' }}><Icon name="Store" size={22} /></div>
        <div style={{ flex: 1, fontWeight: 800, fontSize: '1.05em' }}>Tambah Lapak</div>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Tutup"><Icon name="X" size={20} /></button>
      </div>
      <div style={{ padding: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Field label="Nomor Lapak" req><input className="field" value={f.nomor} onChange={e => set('nomor', e.target.value)} placeholder="A-29" /></Field>
        <Field label="Blok"><select className="field" value={f.blokId} onChange={e => set('blokId', e.target.value)}>{DB.bloks.map(b => <option key={b.id} value={b.id}>{b.nama}</option>)}</select></Field>
        <Field label="Jenis"><select className="field" value={f.jenis} onChange={e => set('jenis', e.target.value)}>{['Kios Permanen', 'Los Pasar', 'Pelataran'].map(j => <option key={j}>{j}</option>)}</select></Field>
        <Field label="Luas (m²)"><input className="field" type="number" value={f.luas} onChange={e => set('luas', +e.target.value)} /></Field>
        <Field label="Tarif Sewa Bulanan" full><RupiahInput value={f.tarifSewa} onChange={v => set('tarifSewa', v)} /></Field>
      </div>
      <div style={{ padding: '16px 22px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Batal</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { if (!f.nomor.trim()) { toast.error('Nomor wajib diisi'); return; } store.addMaster('lapaks', { ...f, blokNama: (DB.bloks.find(b => b.id === f.blokId) || {}).nama, penyewa: null }); toast.success('Lapak ditambahkan', f.nomor); onClose(); }}><Icon name="Check" size={17} />Simpan</button>
      </div>
    </Modal>
  );
}

/* ====================== VENDOR ====================== */
function Vendor() {
  const toast = useToast(); const store = useStore();
  const [q, setQ] = useSm('');
  const [form, setForm] = useSm(false);
  const list = DB.vendors.filter(v => !q || v.nama.toLowerCase().includes(q.toLowerCase()));
  const katColor = { Material: 'var(--blue)', Jasa: 'var(--purple)', Utilitas: 'var(--amber)' };
  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180 }}>
          <Icon name="Search" size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="field" style={{ paddingLeft: 38 }} placeholder="Cari vendor / pemasok…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={() => setForm(true)}><Icon name="Plus" size={17} />Tambah Vendor</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))', gap: 14 }}>
        {list.map(v => (
          <div key={v.id} className="card" style={{ padding: 16, opacity: v.is_active ? 1 : 0.6 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: (katColor[v.kategori] || 'var(--brand)') + '22', color: katColor[v.kategori] || 'var(--brand)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="Building2" size={22} /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700 }}>{v.nama}</div>
                <Badge color={katColor[v.kategori]} style={{ background: (katColor[v.kategori] || '') + '22', marginTop: 3 }}>{v.kategori}</Badge>
              </div>
              <Switch checked={v.is_active} onChange={() => { store.toggleActive('vendors', v.id); toast.info(v.is_active ? 'Vendor dinonaktifkan' : 'Vendor diaktifkan', v.nama); }} label="Aktif" />
            </div>
            <div className="surface-2 bordered" style={{ borderRadius: 11, padding: '4px 13px', fontSize: '.84em' }}>
              <DRow label="Kontak" value={v.kontak} />
              <DRow label="Telepon" value={v.telepon} />
              <DRow label="NPWP" value={v.npwp} last />
            </div>
          </div>
        ))}
      </div>
      {form && <VendorForm onClose={() => setForm(false)} />}
    </div>
  );
}
function VendorForm({ onClose }) {
  const toast = useToast(); const store = useStore();
  const [f, setF] = useSm({ nama: '', kategori: 'Material', kontak: '', telepon: '', npwp: '' });
  const set = (k, v) => setF(s => ({ ...s, [k]: v }));
  return (
    <Modal open onClose={onClose} width={460}>
      <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'grid', placeItems: 'center' }}><Icon name="Building2" size={22} /></div>
        <div style={{ flex: 1, fontWeight: 800, fontSize: '1.05em' }}>Tambah Vendor</div>
        <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Tutup"><Icon name="X" size={20} /></button>
      </div>
      <div style={{ padding: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Field label="Nama Vendor" req full><input className="field" value={f.nama} onChange={e => set('nama', e.target.value)} /></Field>
        <Field label="Kategori"><select className="field" value={f.kategori} onChange={e => set('kategori', e.target.value)}>{['Material', 'Jasa', 'Utilitas'].map(k => <option key={k}>{k}</option>)}</select></Field>
        <Field label="Kontak Person"><input className="field" value={f.kontak} onChange={e => set('kontak', e.target.value)} /></Field>
        <Field label="Telepon"><input className="field" value={f.telepon} onChange={e => set('telepon', e.target.value)} /></Field>
        <Field label="NPWP (opsional)"><input className="field" value={f.npwp} onChange={e => set('npwp', e.target.value)} /></Field>
      </div>
      <div style={{ padding: '16px 22px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
        <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Batal</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { if (!f.nama.trim()) { toast.error('Nama wajib diisi'); return; } store.addMaster('vendors', { ...f, npwp: f.npwp || '—' }); toast.success('Vendor ditambahkan', f.nama); onClose(); }}><Icon name="Check" size={17} />Simpan</button>
      </div>
    </Modal>
  );
}

/* ====================== SETORAN ====================== */
function Setoran() {
  const toast = useToast(); const store = useStore();
  const [tab, setTab] = useSm('semua');
  const list = DB.setoran.filter(s => tab === 'semua' ? true : s.status === tab);
  const menunggu = DB.setoran.filter(s => s.status === 'menunggu');
  const statusBadge = { menunggu: ['Menunggu', 'var(--amber)', 'var(--amber-soft)'], diterima: ['Diterima', 'var(--income)', 'var(--income-soft)'], bermasalah: ['Bermasalah', 'var(--expense)', 'var(--expense-soft)'] };
  return (
    <div className="anim-page" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px,1fr))', gap: 14 }}>
        <MiniKPI label="Menunggu Konfirmasi" value={menunggu.length} icon="Clock" color="var(--amber)" />
        <MiniKPI label="Total Menunggu" value={DB.formatRupiahShort(menunggu.reduce((a, s) => a + s.total, 0))} icon="Wallet" color="var(--brand)" />
        <MiniKPI label="Diterima Hari Ini" value={DB.setoran.filter(s => s.status === 'diterima').length} icon="CircleCheck" color="var(--income)" />
        <MiniKPI label="Total Setoran" value={DB.formatRupiahShort(DB.setoran.reduce((a, s) => a + s.total, 0))} icon="Landmark" color="var(--blue)" />
      </div>
      <div className="seg" style={{ alignSelf: 'flex-start' }}>
        {[['semua', 'Semua'], ['menunggu', 'Menunggu'], ['diterima', 'Diterima'], ['bermasalah', 'Bermasalah']].map(([v, l]) => <button key={v} className={tab === v ? 'active' : ''} onClick={() => setTab(v)}>{l}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px,1fr))', gap: 14 }}>
        {list.map(s => {
          const [lbl, col, soft] = statusBadge[s.status];
          return (
            <div key={s.id} className="card" style={{ padding: 17 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 }}>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '.86em' }}>{s.no}</span>
                <Badge color={col} soft={soft} dot>{lbl}</Badge>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 13 }}>
                <Avatar user={s.petugas} size={38} />
                <div><div style={{ fontWeight: 700, fontSize: '.9em' }}>{s.petugas.nama}</div><div className="text-muted" style={{ fontSize: '.78em' }}>{DB.fmtTanggalSingkat(s.tanggal)} · {s.jumlahTransaksi} transaksi</div></div>
              </div>
              <div className="surface-2 bordered" style={{ borderRadius: 11, padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: s.status === 'menunggu' ? 12 : 0 }}>
                <span className="text-muted" style={{ fontSize: '.8em', fontWeight: 600 }}>Total Setoran</span>
                <span style={{ fontWeight: 800, fontSize: '1.1em', color: 'var(--brand)' }}>{DB.formatRupiah(s.total)}</span>
              </div>
              {s.catatan && <div style={{ marginTop: 10, fontSize: '.8em', color: 'var(--amber)', display: 'flex', gap: 6 }}><Icon name="Info" size={14} />{s.catatan}</div>}
              {s.status === 'menunggu' && (
                <div style={{ display: 'flex', gap: 9, marginTop: 12 }}>
                  <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => { const x = DB.setoran.find(i => i.id === s.id); x.status = 'bermasalah'; x.catatan = 'Ditandai bermasalah oleh bendahara'; store.emit(); toast.warning('Ditandai bermasalah', s.no); }}><Icon name="Flag" size={15} />Tandai</button>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { store.receiveSetoran(s.id); toast.success('Setoran diterima', s.no + ' · ' + DB.formatRupiah(s.total)); }}><Icon name="Check" size={15} />Terima</button>
                </div>
              )}
              {s.status === 'diterima' && s.diterimaOleh && <div className="text-muted" style={{ fontSize: '.78em', marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="CircleCheck" size={14} style={{ color: 'var(--income)' }} />Diterima oleh {s.diterimaOleh.nama}</div>}
            </div>
          );
        })}
      </div>
      {list.length === 0 && <div className="card"><EmptyState icon="Landmark" title="Tidak ada setoran" /></div>}
    </div>
  );
}

Object.assign(window, { Lapak, Vendor, Setoran });
