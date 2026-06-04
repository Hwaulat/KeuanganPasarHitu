/* ============================================================
   PASAR HITU — Pungut Retribusi (mobile-first)
   ============================================================ */
const { useState: useSpu, useMemo: useMpu, useEffect: useEpu } = React;

function PhoneFrame({ children }) {
  const isMobile = window.innerWidth < 768;
  if (isMobile) return <div style={{ minHeight: '100%' }}>{children}</div>;
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4px 0 20px' }}>
      <div style={{ width: 390, height: 800, maxHeight: 'calc(100vh - 140px)', borderRadius: 44, background: 'var(--surface)', border: '10px solid #1a1814', boxShadow: 'var(--shadow-lg), 0 0 0 2px var(--border-2)', overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>
        <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 130, height: 26, background: '#1a1814', borderRadius: '0 0 18px 18px', zIndex: 30 }}></div>
        {children}
      </div>
    </div>
  );
}

function Pungut({ online }) {
  const toast = useToast();
  const store = useStore();
  const petugas = DB.users[2];
  const [q, setQ] = useSpu('');
  const [blok, setBlok] = useSpu('A');
  const [pay, setPay] = useSpu(null);
  const [scan, setScan] = useSpu(false);
  const [shift, setShift] = useSpu(false);
  const [paid, setPaid] = useSpu({});
  const [totalPungut, setTotalPungut] = useSpu(3_840_000);
  const [count, setCount] = useSpu(42);

  const list = useMpu(() => DB.pedagang.filter(p => p.blokId === blok && (!q || p.nama.toLowerCase().includes(q.toLowerCase()) || p.lapak.toLowerCase().includes(q.toLowerCase()))), [blok, q]);

  function confirmPay(p, metode) {
    store.catatPembayaran(p, p.tarif, metode);
    setPaid(s => ({ ...s, [p.id]: true }));
    setTotalPungut(t => t + p.tarif);
    setCount(c => c + 1);
    setPay(null);
    toast.success('Pembayaran tercatat', p.nama + ' · ' + DB.formatRupiah(p.tarif) + (online ? '' : ' (offline — menunggu sinkronisasi)'));
  }

  function doSetor(total, count) {
    store.addSetoran({ total, jumlahTransaksi: count });
  }

  function doScan() {
    setScan(true);
    setTimeout(() => {
      setScan(false);
      const p = DB.pedagang.find(x => x.blokId === blok && !paid[x.id] && !x.bayarHariIni) || DB.pedagang[3];
      setPay(p);
    }, 1800);
  }

  return (
    <div className="anim-page">
      <PhoneFrame>
        {/* status bar */}
        <div style={{ height: 30, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 24px 3px', fontSize: 12, fontWeight: 700, flex: 'none' }}>
          <span>07:42</span>
          <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}><Icon name="Signal" size={13} /><Icon name={online ? 'Wifi' : 'WifiOff'} size={13} /><Icon name="BatteryFull" size={15} /></span>
        </div>

        {/* header */}
        <div style={{ padding: '10px 18px 16px', background: 'linear-gradient(160deg, var(--brand), var(--brand-700))', color: '#fff', flex: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, background: 'rgba(255,255,255,.22)', display: 'grid', placeItems: 'center' }}><Icon name="HandCoins" size={20} /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>Pungut Retribusi</div>
              <div style={{ fontSize: 11.5, opacity: .85 }}>{petugas.nama} · {DB.fmtTanggalSingkat(DB.TODAY)}</div>
            </div>
            {!online && <span style={{ fontSize: 10, fontWeight: 800, background: 'rgba(255,255,255,.2)', padding: '4px 8px', borderRadius: 99, display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="CloudOff" size={12} />Offline</span>}
          </div>
          <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 14, padding: '13px 15px', backdropFilter: 'blur(4px)' }}>
            <div style={{ fontSize: 11.5, opacity: .85, fontWeight: 600 }}>Total dipungut hari ini</div>
            <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-.02em' }}>{DB.formatRupiah(totalPungut)}</div>
            <div style={{ fontSize: 11.5, opacity: .85, marginTop: 2 }}>{count} pedagang · shift pagi</div>
          </div>
        </div>

        {/* scroll body */}
        <div className="hide-scroll" style={{ flex: 1, overflowY: 'auto', background: 'var(--bg)' }}>
          {/* offline banner */}
          {!online && (
            <div style={{ margin: '12px 14px 0', padding: '10px 12px', borderRadius: 11, background: 'var(--amber-soft)', display: 'flex', alignItems: 'center', gap: 9 }}>
              <Icon name="RefreshCw" size={15} style={{ color: 'var(--amber)' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', flex: 1 }}>Mode offline — 3 transaksi menunggu sinkronisasi</span>
            </div>
          )}

          {/* search + scan */}
          <div style={{ padding: '12px 14px', display: 'flex', gap: 9 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Icon name="Search" size={16} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="field" style={{ paddingLeft: 35, padding: '10px 10px 10px 35px' }} placeholder="Cari pedagang…" value={q} onChange={e => setQ(e.target.value)} />
            </div>
            <button onClick={doScan} className="btn btn-primary" style={{ padding: '0 15px', borderRadius: 12 }} aria-label="Scan QR"><Icon name="QrCode" size={20} /></button>
          </div>

          {/* blok tabs */}
          <div className="hide-scroll" style={{ display: 'flex', gap: 7, padding: '0 14px 10px', overflowX: 'auto' }}>
            {DB.bloks.map(b => (
              <button key={b.id} onClick={() => setBlok(b.id)} style={{ flex: 'none', padding: '7px 13px', borderRadius: 99, border: '1px solid ' + (blok === b.id ? 'var(--brand)' : 'var(--border-2)'), background: blok === b.id ? 'var(--brand-soft)' : 'var(--surface)', color: blok === b.id ? 'var(--brand-700)' : 'var(--text-2)', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>Blok {b.kode}</button>
            ))}
          </div>

          {/* list */}
          <div style={{ padding: '0 14px 90px', display: 'flex', flexDirection: 'column', gap: 9 }}>
            {list.map(p => {
              const done = paid[p.id] || p.bayarHariIni;
              return (
                <div key={p.id} className="card" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 11, opacity: done ? 0.72 : 1 }}>
                  <Avatar user={p} size={42} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.nama}</div>
                    <div className="text-muted" style={{ fontSize: 11.5 }}>Lapak {p.lapak} · {DB.formatRupiah(p.tarif)}/hari</div>
                    {p.tunggakan > 0 && !done && <div style={{ fontSize: 11, color: 'var(--amber)', fontWeight: 700, marginTop: 2 }}>Tunggakan {DB.formatRupiahShort(p.tunggakan)}</div>}
                  </div>
                  {done ? (
                    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'var(--income)', flex: 'none' }}><Icon name="CircleCheck" size={26} /><span style={{ fontSize: 9.5, fontWeight: 700 }}>Lunas</span></span>
                  ) : (
                    <button onClick={() => setPay(p)} className="btn btn-primary" style={{ flex: 'none', padding: '10px 14px', fontSize: 12.5 }}>Bayar</button>
                  )}
                </div>
              );
            })}
            {list.length === 0 && <EmptyState icon="SearchX" title="Tidak ada pedagang" />}
          </div>
        </div>

        {/* bottom bar */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px 16px 16px', background: 'color-mix(in srgb, var(--surface) 88%, transparent)', backdropFilter: 'blur(10px)', borderTop: '1px solid var(--border)', flex: 'none' }}>
          <button onClick={() => setShift(true)} className="btn btn-outline" style={{ width: '100%', padding: '13px' }}><Icon name="CircleCheckBig" size={18} />Selesai Tugas &amp; Setor</button>
        </div>

        {/* scan overlay */}
        {scan && (
          <div className="anim-fade" style={{ position: 'absolute', inset: 0, background: 'rgba(10,8,4,.92)', zIndex: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <button onClick={() => setScan(false)} style={{ position: 'absolute', top: 40, right: 20, background: 'rgba(255,255,255,.15)', border: 'none', color: '#fff', borderRadius: 10, padding: 8, cursor: 'pointer' }}><Icon name="X" size={22} /></button>
            <div style={{ width: 210, height: 210, position: 'relative', borderRadius: 18 }}>
              {[[0, 0, 'TopLeft'], [1, 0, 'TopRight'], [0, 1, 'BottomLeft'], [1, 1, 'BottomRight']].map(([x, y], i) => (
                <span key={i} style={{ position: 'absolute', [x ? 'right' : 'left']: 0, [y ? 'bottom' : 'top']: 0, width: 38, height: 38, border: '4px solid var(--brand)', borderRadius: 6, borderRight: x ? '4px solid var(--brand)' : 'none', borderLeft: x ? 'none' : '4px solid var(--brand)', borderBottom: y ? '4px solid var(--brand)' : 'none', borderTop: y ? 'none' : '4px solid var(--brand)' }}></span>
              ))}
              <div style={{ position: 'absolute', left: 6, right: 6, height: 3, background: 'var(--brand)', borderRadius: 2, boxShadow: '0 0 12px var(--brand)', animation: 'scanline 1.4s ease-in-out infinite', top: 10 }}></div>
            </div>
            <div style={{ marginTop: 26, fontWeight: 700 }}>Memindai QR kartu pedagang…</div>
            <div style={{ fontSize: 12.5, opacity: .7, marginTop: 4 }}>Arahkan kamera ke kode QR</div>
          </div>
        )}
      </PhoneFrame>

      {/* payment dialog */}
      {pay && <PayDialog p={pay} online={online} onClose={() => setPay(null)} onConfirm={confirmPay} />}
      {/* shift summary */}
      {shift && <ShiftSummary total={totalPungut} count={count} onClose={() => setShift(false)} onSetor={doSetor} />}

      <style>{`@keyframes scanline { 0%,100% { top: 10px } 50% { top: 188px } }`}</style>
    </div>
  );
}

function PayDialog({ p, online, onClose, onConfirm }) {
  const [metode, setMetode] = useSpu('Tunai');
  const [amount, setAmount] = useSpu(p.tarif);
  return (
    <Modal open onClose={onClose} width={380}>
      <div style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Avatar user={p} size={48} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800 }}>{p.nama}</div>
            <div className="text-muted" style={{ fontSize: '.82em' }}>Lapak {p.lapak} · {p.dagangan}</div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Tutup"><Icon name="X" size={20} /></button>
        </div>

        <div className="surface-2 bordered" style={{ borderRadius: 13, padding: 14, textAlign: 'center', marginBottom: 14 }}>
          <div className="text-muted" style={{ fontSize: '.76em', fontWeight: 600 }}>Tarif Retribusi Harian</div>
          <div style={{ fontSize: '1.8em', fontWeight: 800, color: 'var(--brand)' }}>{DB.formatRupiah(amount)}</div>
          {p.tunggakan > 0 && <div style={{ fontSize: '.78em', color: 'var(--amber)', fontWeight: 700, marginTop: 3 }}>+ Tunggakan {DB.formatRupiah(p.tunggakan)} belum termasuk</div>}
        </div>

        <label className="label">Metode Pembayaran</label>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {['Tunai', 'QRIS'].map(m => (
            <button key={m} onClick={() => setMetode(m)} className="btn" style={{ flex: 1, padding: '13px', border: '1px solid ' + (metode === m ? 'var(--brand)' : 'var(--border-2)'), background: metode === m ? 'var(--brand-soft)' : 'var(--surface)', color: metode === m ? 'var(--brand-700)' : 'var(--text-2)', fontWeight: 700 }}>
              <Icon name={m === 'Tunai' ? 'Banknote' : 'QrCode'} size={18} />{m}
            </button>
          ))}
        </div>

        {metode === 'QRIS' && (
          <div className="anim-fade" style={{ textAlign: 'center', marginBottom: 16, padding: 14, background: 'var(--surface-2)', borderRadius: 13 }}>
            <div style={{ width: 130, height: 130, margin: '0 auto', background: '#fff', borderRadius: 12, padding: 10, display: 'grid', placeItems: 'center' }}>
              <QRPlaceholder />
            </div>
            <div className="text-muted" style={{ fontSize: '.78em', marginTop: 8 }}>Minta pedagang memindai kode QRIS</div>
          </div>
        )}

        <button onClick={() => onConfirm(p, metode)} className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1em' }}>
          <Icon name="Check" size={19} />Konfirmasi Pembayaran
        </button>
      </div>
    </Modal>
  );
}

function QRPlaceholder() {
  const cells = [];
  const seed = 7;
  for (let i = 0; i < 121; i++) { const on = ((i * seed + (i % 11) * 3) % 5) < 2 || i % 13 === 0; cells.push(on); }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(11, 1fr)', gap: 1, width: '100%', height: '100%' }}>
      {cells.map((c, i) => <div key={i} style={{ background: c ? '#111' : 'transparent', borderRadius: 1 }}></div>)}
    </div>
  );
}

function ShiftSummary({ total, count, onClose, onSetor }) {
  const toast = useToast();
  return (
    <Modal open onClose={onClose} width={400}>
      <div style={{ padding: 22 }}>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--brand-soft)', color: 'var(--brand)', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}><Icon name="ClipboardCheck" size={28} /></div>
          <div style={{ fontWeight: 800, fontSize: '1.15em' }}>Ringkasan Akhir Shift</div>
          <div className="text-muted" style={{ fontSize: '.84em' }}>{DB.fmtHariTanggal(DB.TODAY)} · Shift Pagi</div>
        </div>
        <div className="surface-2 bordered" style={{ borderRadius: 14, padding: '6px 16px', marginBottom: 16 }}>
          <DRow label="Total Dipungut" value={DB.formatRupiah(total)} />
          <DRow label="Jumlah Pedagang" value={count + ' pedagang'} />
          <DRow label="Tunai" value={DB.formatRupiah(Math.round(total * 0.7))} />
          <DRow label="QRIS" value={DB.formatRupiah(Math.round(total * 0.3))} last />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => toast.success('Rekap dicetak', 'Struk shift ke printer')}><Icon name="Printer" size={16} />Cetak Rekap</button>
          <button className="btn btn-primary" onClick={() => { onSetor && onSetor(total, count); toast.success('Setoran terkirim', 'Menunggu konfirmasi bendahara'); onClose(); }}><Icon name="Landmark" size={16} />Setor</button>
        </div>
      </div>
    </Modal>
  );
}

Object.assign(window, { Pungut });
