/* ============================================================
   PASAR HITU — Interactive SVG charts
   ============================================================ */
const { useState: useStateC, useRef: useRefC, useEffect: useEffectC, useMemo: useMemoC } = React;

/* ---------------- Combo: bars (masuk/keluar) + saldo line ---------------- */
function ComboChart({ data, mode = 'combo', height = 300 }) {
  const [hover, setHover] = useStateC(null);
  const [mounted, setMounted] = useStateC(false);
  useEffectC(() => { const t = setTimeout(() => setMounted(true), 50); return () => clearTimeout(t); }, []);
  const W = 760, H = height, padL = 16, padR = 16, padT = 20, padB = 34;
  const innerW = W - padL - padR, innerH = H - padT - padB;
  const maxBar = Math.max(...data.map(d => Math.max(d.masuk, d.keluar))) * 1.15;
  const saldoVals = data.map(d => d.saldo);
  const minS = Math.min(...saldoVals), maxS = Math.max(...saldoVals);
  const sRange = maxS - minS || 1;
  const n = data.length;
  const groupW = innerW / n;
  const barW = Math.min(26, groupW * 0.3);
  const x = (i) => padL + groupW * i + groupW / 2;
  const yBar = (v) => padT + innerH - (v / maxBar) * innerH;
  const ySaldo = (v) => padT + innerH - ((v - minS) / sRange) * (innerH * 0.82) - innerH * 0.09;

  const showBars = mode === 'combo' || mode === 'bar';
  const showLine = mode === 'combo' || mode === 'line';

  const linePts = data.map((d, i) => [x(i), ySaldo(d.saldo)]);
  const linePath = linePts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0] + ',' + p[1]).join(' ');
  const areaPath = linePath + ` L${linePts[n - 1][0]},${padT + innerH} L${linePts[0][0]},${padT + innerH} Z`;
  const lineLen = 1400;

  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', overflow: 'visible' }} role="img" aria-label="Grafik pemasukan, pengeluaran, dan saldo">
        <defs>
          <linearGradient id="cc-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {gridLines.map((g, i) => (
          <line key={i} x1={padL} x2={W - padR} y1={padT + innerH * g} y2={padT + innerH * g} stroke="var(--border)" strokeWidth="1" strokeDasharray={i === 4 ? '0' : '3 5'} />
        ))}
        {/* hover column */}
        {hover != null && (
          <rect x={padL + groupW * hover} y={padT} width={groupW} height={innerH} fill="var(--surface-3)" opacity="0.5" rx="8" />
        )}
        {/* bars */}
        {showBars && data.map((d, i) => {
          const hm = innerH * (d.masuk / maxBar), hk = innerH * (d.keluar / maxBar);
          return (
            <g key={i} style={{ transformOrigin: `${x(i)}px ${padT + innerH}px`, transform: mounted ? 'scaleY(1)' : 'scaleY(0)', transition: `transform .7s cubic-bezier(.2,.8,.2,1) ${i * 0.05}s` }}>
              <rect x={x(i) - barW - 2} y={padT + innerH - hm} width={barW} height={hm} rx="5" fill="var(--income)" />
              <rect x={x(i) + 2} y={padT + innerH - hk} width={barW} height={hk} rx="5" fill="var(--expense)" opacity="0.9" />
            </g>
          );
        })}
        {/* saldo area + line */}
        {showLine && (
          <g>
            <path d={areaPath} fill="url(#cc-area)" opacity={mounted ? 1 : 0} style={{ transition: 'opacity .8s ease .3s' }} />
            <path d={linePath} fill="none" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
              style={{ strokeDasharray: lineLen, strokeDashoffset: mounted ? 0 : lineLen, transition: 'stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1)' }} />
            {linePts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r={hover === i ? 6 : 4} fill="var(--surface)" stroke="var(--brand)" strokeWidth="2.5"
                style={{ opacity: mounted ? 1 : 0, transition: `opacity .4s ease ${0.6 + i * 0.05}s, r .15s` }} />
            ))}
          </g>
        )}
        {/* hit areas + labels */}
        {data.map((d, i) => (
          <g key={'h' + i}>
            <rect x={padL + groupW * i} y={padT} width={groupW} height={innerH} fill="transparent"
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }} />
            <text x={x(i)} y={H - 12} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--text-muted)">{d.label}</text>
          </g>
        ))}
      </svg>
      {hover != null && (
        <div className="card anim-fade" style={{ position: 'absolute', left: `${((padL + groupW * hover + groupW / 2) / W) * 100}%`, top: 0, transform: 'translate(-50%, -8px)', padding: '10px 12px', minWidth: 150, pointerEvents: 'none', zIndex: 5 }}>
          <div style={{ fontWeight: 700, fontSize: '.82em', marginBottom: 6 }}>{data[hover].tanggal || data[hover].label}</div>
          <Row c="var(--income)" l="Pemasukan" v={DB.formatRupiahShort(data[hover].masuk)} />
          <Row c="var(--expense)" l="Pengeluaran" v={DB.formatRupiahShort(data[hover].keluar)} />
          <Row c="var(--brand)" l="Saldo" v={DB.formatRupiahShort(data[hover].saldo)} />
        </div>
      )}
    </div>
  );
}
function Row({ c, l, v }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.8em', marginTop: 2 }}>
      <span style={{ width: 8, height: 8, borderRadius: 3, background: c }}></span>
      <span className="text-muted" style={{ flex: 1 }}>{l}</span>
      <span style={{ fontWeight: 700 }}>{v}</span>
    </div>
  );
}

/* ---------------- Donut ---------------- */
function DonutChart({ data, size = 200, thickness = 26, centerLabel, centerValue, onSlice }) {
  const [hover, setHover] = useStateC(null);
  const [mounted, setMounted] = useStateC(false);
  useEffectC(() => { const t = setTimeout(() => setMounted(true), 50); return () => clearTimeout(t); }, []);
  const total = data.reduce((a, d) => a + d.nilai, 0);
  const r = (size - thickness) / 2;
  const cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
          {data.map((d, i) => {
            const frac = d.nilai / total;
            const len = frac * circ;
            const off = acc;
            acc += len;
            const dim = hover != null && hover !== i;
            return (
              <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={d.warna}
                strokeWidth={hover === i ? thickness + 5 : thickness}
                strokeDasharray={`${len} ${circ - len}`}
                strokeDashoffset={mounted ? -off : -circ}
                opacity={dim ? 0.35 : 1}
                style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.3,0,.2,1), opacity .2s, stroke-width .2s', cursor: 'pointer' }}
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                onClick={() => onSlice && onSlice(d, i)} />
            );
          })}
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', pointerEvents: 'none' }}>
          <div className="text-muted" style={{ fontSize: '.72em', fontWeight: 600 }}>{hover != null ? data[hover].nama : centerLabel}</div>
          <div style={{ fontSize: '1.05em', fontWeight: 800, marginTop: 1 }}>{hover != null ? DB.formatRupiahShort(data[hover].nilai) : centerValue}</div>
          {hover != null && <div className="text-muted" style={{ fontSize: '.72em' }}>{Math.round((data[hover].nilai / total) * 100)}%</div>}
        </div>
      </div>
      <div style={{ flex: 1, minWidth: 150, display: 'flex', flexDirection: 'column', gap: 7 }}>
        {data.map((d, i) => (
          <button key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => onSlice && onSlice(d, i)}
            style={{ display: 'flex', alignItems: 'center', gap: 9, background: hover === i ? 'var(--surface-3)' : 'transparent', border: 'none', borderRadius: 8, padding: '5px 7px', cursor: 'pointer', textAlign: 'left', font: 'inherit' }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: d.warna, flex: 'none' }}></span>
            <span style={{ flex: 1, fontSize: '.84em', color: 'var(--text-2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.nama}</span>
            <span style={{ fontSize: '.82em', fontWeight: 700 }}>{Math.round((d.nilai / total) * 100)}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Horizontal bar (top pedagang) ---------------- */
function HBarChart({ data, onItem }) {
  const [mounted, setMounted] = useStateC(false);
  useEffectC(() => { const t = setTimeout(() => setMounted(true), 50); return () => clearTimeout(t); }, []);
  const max = Math.max(...data.map(d => d.nilai));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
      {data.map((d, i) => (
        <button key={i} onClick={() => onItem && onItem(d)} style={{ background: 'transparent', border: 'none', padding: 0, cursor: onItem ? 'pointer' : 'default', font: 'inherit', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '.84em' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '62%' }}>{d.nama}</span>
            <span style={{ fontWeight: 700 }}>{DB.formatRupiahShort(d.nilai)}</span>
          </div>
          <div style={{ height: 9, background: 'var(--surface-3)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ width: mounted ? (d.nilai / max) * 100 + '%' : '0%', height: '100%', borderRadius: 99, background: d.warna || 'var(--brand)', transition: `width .9s cubic-bezier(.2,.8,.2,1) ${i * 0.06}s` }}></div>
          </div>
        </button>
      ))}
    </div>
  );
}

/* ---------------- Gauge (mini) ---------------- */
function Gauge({ value, size = 120, label }) {
  const [mounted, setMounted] = useStateC(false);
  useEffectC(() => { const t = setTimeout(() => setMounted(true), 50); return () => clearTimeout(t); }, []);
  const r = size / 2 - 12;
  const cx = size / 2, cy = size / 2;
  const circ = Math.PI * r; // half
  const pct = Math.min(100, value);
  const color = pct >= 90 ? 'var(--income)' : pct >= 60 ? 'var(--brand)' : pct >= 40 ? 'var(--amber)' : 'var(--expense)';
  return (
    <div style={{ position: 'relative', width: size, height: size / 2 + 18 }}>
      <svg width={size} height={size / 2 + 18} viewBox={`0 0 ${size} ${size / 2 + 18}`}>
        <path d={`M12,${cy} A ${r},${r} 0 0 1 ${size - 12},${cy}`} fill="none" stroke="var(--surface-3)" strokeWidth="11" strokeLinecap="round" />
        <path d={`M12,${cy} A ${r},${r} 0 0 1 ${size - 12},${cy}`} fill="none" stroke={color} strokeWidth="11" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={mounted ? circ - (pct / 100) * circ : circ} style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.3,0,.2,1)' }} />
      </svg>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: '1.3em', fontWeight: 800, color }}>{Math.round(pct)}%</div>
        {label && <div className="text-muted" style={{ fontSize: '.72em' }}>{label}</div>}
      </div>
    </div>
  );
}

/* ---------------- Sparkline ---------------- */
function Sparkline({ data, color = 'var(--brand)', width = 90, height = 30 }) {
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((d, i) => [(i / (data.length - 1)) * width, height - ((d - min) / range) * height]);
  const path = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.5" fill={color} />
    </svg>
  );
}

Object.assign(window, { ComboChart, DonutChart, HBarChart, Gauge, Sparkline });
