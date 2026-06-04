/* ============================================================
   PASAR HITU — UI primitives & Icon
   ============================================================ */
const { useState, useEffect, useRef, useCallback, createContext, useContext, useMemo } = React;

/* ---------------- Icon (lucide) ---------------- */
function Icon({ name, size = 20, stroke = 2, className = '', style = {}, ...rest }) {
  const data = (window.lucide && window.lucide.icons && window.lucide.icons[name]) || null;
  const kids = data ? data[2] : [];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      className={className} style={{ flex: 'none', ...style }} aria-hidden="true" {...rest}>
      {kids.map((c, i) => React.createElement(c[0], { key: i, ...c[1] }))}
    </svg>
  );
}

/* ---------------- Avatar ---------------- */
function Avatar({ user, size = 36, ring = false }) {
  const s = { width: size, height: size, background: user.warna, fontSize: size * 0.38 };
  return (
    <div className="avatar" style={{
      ...s, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: 700, flex: 'none', letterSpacing: '.02em',
      boxShadow: ring ? '0 0 0 3px var(--surface), 0 0 0 5px ' + user.warna + '55' : 'none',
    }} title={user.nama}>{user.inisial || user.nama.split(' ').map(w => w[0]).slice(0, 2).join('')}</div>
  );
}

/* ---------------- Badge ---------------- */
function Badge({ children, color = 'var(--text-muted)', soft, dot, style = {} }) {
  const bg = soft || 'transparent';
  return (
    <span className="badge" style={{ background: bg, color, border: soft ? 'none' : '1px solid ' + 'var(--border-2)', ...style }}>
      {dot && <span className="dot" style={{ background: color }}></span>}
      {children}
    </span>
  );
}

function StatusBadge({ status }) {
  const map = {
    aktif: ['Aktif', 'var(--income)', 'var(--income-soft)'],
    nonaktif: ['Tidak Aktif', 'var(--text-muted)', 'var(--surface-3)'],
    bermasalah: ['Bermasalah', 'var(--amber)', 'var(--amber-soft)'],
    tercatat: ['Tercatat', 'var(--text-2)', 'var(--surface-3)'],
    diverifikasi: ['Diverifikasi', 'var(--brand)', 'var(--brand-soft)'],
    menunggu_approval: ['Menunggu', 'var(--amber)', 'var(--amber-soft)'],
    dibatalkan: ['Dibatalkan', 'var(--expense)', 'var(--expense-soft)'],
  };
  const [label, color, soft] = map[status] || [status, 'var(--text-muted)', 'var(--surface-3)'];
  return <Badge color={color} soft={soft} dot>{label}</Badge>;
}

/* ---------------- Switch ---------------- */
function Switch({ checked, onChange, label }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      style={{
        width: 44, height: 26, borderRadius: 99, border: 'none', cursor: 'pointer', position: 'relative',
        background: checked ? 'var(--brand)' : 'var(--border-2)', transition: 'background .2s', flex: 'none', padding: 0,
      }}>
      <span style={{
        position: 'absolute', top: 3, left: checked ? 21 : 3, width: 20, height: 20, borderRadius: '50%',
        background: '#fff', transition: 'left .2s cubic-bezier(.2,.8,.2,1)', boxShadow: '0 1px 3px rgba(0,0,0,.3)',
      }}></span>
    </button>
  );
}

/* ---------------- ProgressBar ---------------- */
function ProgressBar({ value, max = 100, color = 'var(--brand)', height = 8, track = 'var(--surface-3)', animate = true }) {
  const pct = Math.min(100, (value / max) * 100);
  const [w, setW] = useState(animate ? 0 : pct);
  useEffect(() => { const t = setTimeout(() => setW(pct), 60); return () => clearTimeout(t); }, [pct]);
  return (
    <div style={{ background: track, borderRadius: 99, height, overflow: 'hidden', width: '100%' }}>
      <div style={{ width: w + '%', height: '100%', background: color, borderRadius: 99, transition: 'width .9s cubic-bezier(.2,.8,.2,1)' }}></div>
    </div>
  );
}

/* ---------------- Sheet (right drawer) ---------------- */
function Sheet({ open, onClose, children, width = 460, title, subtitle }) {
  useEffect(() => {
    function esc(e) { if (e.key === 'Escape') onClose(); }
    if (open) { document.addEventListener('keydown', esc); }
    return () => document.removeEventListener('keydown', esc);
  }, [open, onClose]);
  if (!open) return null;
  return ReactDOM.createPortal(
    <div className="backdrop" onClick={onClose}>
      <div className="anim-sheet" role="dialog" aria-modal="true" aria-label={title || 'Panel'} onClick={e => e.stopPropagation()}
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width: 'min(' + width + 'px, 94vw)',
          background: 'var(--surface)', borderLeft: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)',
          display: 'flex', flexDirection: 'column', zIndex: 61,
        }}>
        {(title || subtitle) && (
          <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1 }}>
              {title && <div style={{ fontWeight: 700, fontSize: '1.05em' }}>{title}</div>}
              {subtitle && <div className="text-muted" style={{ fontSize: '.85em', marginTop: 2 }}>{subtitle}</div>}
            </div>
            <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Tutup"><Icon name="X" size={20} /></button>
          </div>
        )}
        <div className="hide-scroll" style={{ overflowY: 'auto', flex: 1 }}>{children}</div>
      </div>
    </div>, document.body
  );
}

/* ---------------- Modal (center) ---------------- */
function Modal({ open, onClose, children, width = 440 }) {
  useEffect(() => {
    function esc(e) { if (e.key === 'Escape') onClose && onClose(); }
    if (open) document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open, onClose]);
  if (!open) return null;
  return ReactDOM.createPortal(
    <div className="backdrop" onClick={onClose} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="anim-pop" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-lg)', boxShadow: 'var(--shadow-lg)', width: 'min(' + width + 'px, 94vw)', maxHeight: '92vh', overflow: 'auto' }}>
        {children}
      </div>
    </div>, document.body
  );
}

/* ---------------- Toast system ---------------- */
const ToastCtx = createContext(null);
function useToast() { return useContext(ToastCtx); }

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((t) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(ts => [...ts, { id, ...t }]);
    if (!t.persist) setTimeout(() => setToasts(ts => ts.filter(x => x.id !== id)), t.duration || 4000);
  }, []);
  const remove = useCallback((id) => setToasts(ts => ts.filter(x => x.id !== id)), []);
  const api = useMemo(() => ({
    success: (title, msg) => push({ type: 'success', title, msg }),
    error: (title, msg) => push({ type: 'error', title, msg }),
    warning: (title, msg) => push({ type: 'warning', title, msg }),
    info: (title, msg) => push({ type: 'info', title, msg }),
  }), [push]);
  const conf = {
    success: ['CircleCheck', 'var(--income)', 'var(--income-soft)'],
    error: ['CircleX', 'var(--expense)', 'var(--expense-soft)'],
    warning: ['TriangleAlert', 'var(--amber)', 'var(--amber-soft)'],
    info: ['Info', 'var(--blue)', 'var(--blue-soft)'],
  };
  return (
    <ToastCtx.Provider value={api}>
      {children}
      {ReactDOM.createPortal(
        <div style={{ position: 'fixed', top: 18, right: 18, zIndex: 9000, display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 'min(380px, 92vw)' }}>
          {toasts.map(t => {
            const [icon, color, soft] = conf[t.type] || conf.info;
            return (
              <div key={t.id} className="anim-pop card" role="status" style={{ display: 'flex', gap: 12, padding: '13px 15px', alignItems: 'flex-start', boxShadow: 'var(--shadow-lg)' }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: soft, color, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={icon} size={19} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '.92em' }}>{t.title}</div>
                  {t.msg && <div className="text-muted" style={{ fontSize: '.84em', marginTop: 2 }}>{t.msg}</div>}
                </div>
                <button className="btn btn-ghost btn-icon" style={{ padding: 4 }} onClick={() => remove(t.id)} aria-label="Tutup"><Icon name="X" size={16} /></button>
              </div>
            );
          })}
        </div>, document.body
      )}
    </ToastCtx.Provider>
  );
}

/* ---------------- AnimatedNumber ---------------- */
function AnimatedNumber({ value, format = (v) => Math.round(v), duration = 900 }) {
  const [v, setV] = useState(0);
  const ref = useRef();
  useEffect(() => {
    let start = null; const from = 0; const to = value;
    function step(ts) {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(from + (to - from) * eased);
      if (p < 1) ref.current = requestAnimationFrame(step);
    }
    ref.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(ref.current);
  }, [value, duration]);
  return <span>{format(v)}</span>;
}

/* ---------------- Tooltip (simple) ---------------- */
function Tip({ text, children }) {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return (
    <span onMouseEnter={e => { const r = e.currentTarget.getBoundingClientRect(); setPos({ x: r.left + r.width / 2, y: r.top - 8 }); setShow(true); }}
      onMouseLeave={() => setShow(false)} style={{ display: 'inline-flex' }}>
      {children}
      {show && ReactDOM.createPortal(
        <div className="tooltip-bubble" style={{ left: pos.x, top: pos.y, transform: 'translate(-50%,-100%)' }}>{text}</div>, document.body)}
    </span>
  );
}

/* ---------------- EmptyState ---------------- */
function EmptyState({ icon = 'Inbox', title, desc }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--surface-3)', display: 'grid', placeItems: 'center', margin: '0 auto 14px' }}><Icon name={icon} size={26} /></div>
      <div style={{ fontWeight: 700, color: 'var(--text-2)' }}>{title}</div>
      {desc && <div style={{ fontSize: '.88em', marginTop: 4 }}>{desc}</div>}
    </div>
  );
}

/* ---------------- useStore (reactive) ---------------- */
function useStore() {
  const [, force] = useState(0);
  useEffect(() => window.Store ? window.Store.subscribe(() => force(n => n + 1)) : undefined, []);
  return window.Store;
}

/* ---------------- Field (labelled input/select) ---------------- */
function Field({ label, req, children, hint, full }) {
  return (
    <div style={{ gridColumn: full ? '1 / -1' : 'auto' }}>
      {label && <label className="label">{label} {req && <span className="req">*</span>}</label>}
      {children}
      {hint && <div className="text-muted" style={{ fontSize: '.74em', marginTop: 4 }}>{hint}</div>}
    </div>
  );
}

/* ---------------- RupiahInput ---------------- */
function RupiahInput({ value, onChange, placeholder = '0', big }) {
  function fmt(v) { const n = String(v).replace(/\D/g, ''); return n ? new Intl.NumberFormat('id-ID').format(parseInt(n, 10)) : ''; }
  return (
    <div style={{ position: 'relative' }}>
      <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--text-muted)' }}>Rp</span>
      <input className="field" inputMode="numeric" style={{ paddingLeft: 40, fontSize: big ? '1.2em' : '1em', fontWeight: big ? 800 : 600 }} placeholder={placeholder}
        value={fmt(value)} onChange={e => onChange(parseInt(e.target.value.replace(/\D/g, '') || '0', 10))} />
    </div>
  );
}

/* ---------------- ConfirmDialog ---------------- */
function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Ya, lanjutkan', danger }) {
  if (!open) return null;
  return (
    <Modal open onClose={onClose} width={380}>
      <div style={{ padding: 22 }}>
        <div style={{ width: 46, height: 46, borderRadius: 13, background: danger ? 'var(--expense-soft)' : 'var(--brand-soft)', color: danger ? 'var(--expense)' : 'var(--brand)', display: 'grid', placeItems: 'center', marginBottom: 14 }}>
          <Icon name={danger ? 'TriangleAlert' : 'CircleHelp'} size={24} />
        </div>
        <div style={{ fontWeight: 800, fontSize: '1.05em', marginBottom: 6 }}>{title}</div>
        <div className="text-muted" style={{ fontSize: '.9em', marginBottom: 18 }}>{message}</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>Batal</button>
          <button className={'btn ' + (danger ? 'btn-expense' : 'btn-primary')} style={{ flex: 1 }} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
        </div>
      </div>
    </Modal>
  );
}

Object.assign(window, { Icon, Avatar, Badge, StatusBadge, Switch, ProgressBar, Sheet, Modal, ToastProvider, useToast, AnimatedNumber, Tip, EmptyState, useStore, Field, RupiahInput, ConfirmDialog });
