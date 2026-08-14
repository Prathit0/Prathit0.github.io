"use client";

// Shared design primitives: palette, icons and small building blocks.

export const C = {
  bg: '#0d0f16',
  surface: '#141722',
  card: '#191d2b',
  cardHi: '#212636',
  border: '#2a3042',
  borderHi: '#3a4258',
  accent: '#7c6cf7',
  accentSoft: 'rgba(124,108,247,0.14)',
  accentLine: 'rgba(124,108,247,0.35)',
  accentText: '#a99cff',
  text: '#e9e8f2',
  dim: '#9694a8',
  muted: '#63617a',
  good: '#22c98f',
  goodSoft: 'rgba(34,201,143,0.13)',
  warn: '#f5b544',
  warnSoft: 'rgba(245,181,68,0.13)',
  bad: '#f4707f',
  badSoft: 'rgba(244,112,127,0.13)',
  hindi: '#ff8fbf',
  ipa: '#63d2ff',
};

export const SEVERITY = {
  high: { color: C.bad, bg: C.badSoft, label: 'Major' },
  medium: { color: C.warn, bg: C.warnSoft, label: 'Minor' },
  low: { color: C.dim, bg: 'rgba(150,148,168,0.12)', label: 'Polish' },
};

export const Icon = {
  Search: (p) => <svg width={p?.s || 20} height={p?.s || 20} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>,
  Play: (p) => <svg width={p?.s || 18} height={p?.s || 18} fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>,
  Slow: (p) => <svg width={p?.s || 18} height={p?.s || 18} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  Layers: (p) => <svg width={p?.s || 18} height={p?.s || 18} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m12 2 9 5-9 5-9-5z" /><path d="m3 12 9 5 9-5M3 17l9 5 9-5" /></svg>,
  Mic: (p) => <svg width={p?.s || 20} height={p?.s || 20} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="11" rx="3" /><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8" /></svg>,
  Stop: (p) => <svg width={p?.s || 18} height={p?.s || 18} fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>,
  Star: (p) => <svg width={p?.s || 18} height={p?.s || 18} fill={p?.on ? C.warn : 'none'} stroke={p?.on ? C.warn : 'currentColor'} strokeWidth="2" viewBox="0 0 24 24"><path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z" /></svg>,
  Book: (p) => <svg width={p?.s || 20} height={p?.s || 20} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z" /><path d="M4 17h16" /></svg>,
  Target: (p) => <svg width={p?.s || 20} height={p?.s || 20} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>,
  Chart: (p) => <svg width={p?.s || 20} height={p?.s || 20} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 21h18M7 21V10M12 21V4M17 21v-7" /></svg>,
  Gear: (p) => <svg width={p?.s || 20} height={p?.s || 20} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>,
  Copy: (p) => <svg width={p?.s || 16} height={p?.s || 16} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>,
  X: (p) => <svg width={p?.s || 16} height={p?.s || 16} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12" /></svg>,
  Check: (p) => <svg width={p?.s || 16} height={p?.s || 16} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="m20 6-11 11-5-5" /></svg>,
  Chevron: (p) => <svg width={p?.s || 16} height={p?.s || 16} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ transform: p?.open ? 'rotate(90deg)' : 'none', transition: 'transform .2s' }}><path d="m9 18 6-6-6-6" /></svg>,
  Back: (p) => <svg width={p?.s || 18} height={p?.s || 18} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>,
  Volume: (p) => <svg width={p?.s || 18} height={p?.s || 18} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4z" /><path d="M19.1 4.9a10 10 0 0 1 0 14.2M15.5 8.5a5 5 0 0 1 0 7" /></svg>,
  Flame: (p) => <svg width={p?.s || 18} height={p?.s || 18} fill="currentColor" viewBox="0 0 24 24"><path d="M12 2c1 3-1 4-1 6a3 3 0 0 0 5 2c1 2 2 3 2 6a6 6 0 0 1-12 0c0-4 3-6 4-9 .5-1.5 1.5-3 2-5z" /></svg>,
  Trash: (p) => <svg width={p?.s || 16} height={p?.s || 16} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6" /></svg>,
  Down: (p) => <svg width={p?.s || 16} height={p?.s || 16} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>,
  Up: (p) => <svg width={p?.s || 16} height={p?.s || 16} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>,
  Refresh: (p) => <svg width={p?.s || 16} height={p?.s || 16} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>,
  Info: (p) => <svg width={p?.s || 18} height={p?.s || 18} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 16v-4M12 8h.01" /></svg>,
  Spark: (p) => <svg width={p?.s || 16} height={p?.s || 16} fill="currentColor" viewBox="0 0 24 24"><path d="m12 2 2.2 6.6L21 11l-6.8 2.4L12 20l-2.2-6.6L3 11l6.8-2.4z" /></svg>,
  Game: (p) => <svg width={p?.s || 20} height={p?.s || 20} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 11h4M8 9v4M15 12h.01M18 10h.01" /><rect x="2" y="6" width="20" height="12" rx="5" /></svg>,
  HomeIcon: (p) => <svg width={p?.s || 20} height={p?.s || 20} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V13h6v9" /></svg>,
};

export function Card({ children, style, onClick, hover }) {
  return (
    <div
      onClick={onClick}
      className={hover ? 'uh-card uh-card-hover' : 'uh-card'}
      style={style}
    >
      {children}
    </div>
  );
}

export function Tag({ children, color = C.dim, bg }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 9px', borderRadius: 7, fontSize: 11, fontWeight: 700,
      letterSpacing: '.4px', textTransform: 'uppercase',
      color, background: bg || `${color}1f`,
    }}>{children}</span>
  );
}

export function Btn({ children, onClick, kind = 'ghost', style, disabled, title, full }) {
  const kinds = {
    primary: { background: `linear-gradient(135deg, ${C.accent}, #9a7cff)`, color: '#fff', border: '1px solid transparent' },
    ghost: { background: C.accentSoft, color: C.accentText, border: `1px solid ${C.accentLine}` },
    plain: { background: C.surface, color: C.dim, border: `1px solid ${C.border}` },
    danger: { background: C.badSoft, color: C.bad, border: `1px solid ${C.bad}44` },
    good: { background: C.goodSoft, color: C.good, border: `1px solid ${C.good}44` },
  };
  return (
    <button
      className="uh-btn" onClick={onClick} disabled={disabled} title={title}
      style={{
        ...kinds[kind], padding: '9px 15px', borderRadius: 11, fontSize: 13.5,
        fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1, display: 'inline-flex', alignItems: 'center',
        justifyContent: 'center', gap: 7, fontFamily: 'inherit',
        width: full ? '100%' : undefined, transition: 'all .17s', ...style,
      }}
    >{children}</button>
  );
}

export function IconBtn({ children, onClick, size = 40, active, title, style }) {
  return (
    <button
      className="uh-btn" onClick={onClick} title={title}
      style={{
        width: size, height: size, borderRadius: size / 2.8, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: active ? C.accent : C.accentSoft,
        color: active ? '#fff' : C.accentText,
        border: `1px solid ${active ? 'transparent' : C.accentLine}`,
        transition: 'all .17s', flexShrink: 0, ...style,
      }}
    >{children}</button>
  );
}

export function SectionTitle({ children, sub, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 12, gap: 12 }}>
      <div>
        <h2 style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-.2px' }}>{children}</h2>
        {sub && <p style={{ fontSize: 12.5, color: C.dim, marginTop: 3, lineHeight: 1.45 }}>{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Collapse({ title, subtitle, children, defaultOpen = false, badge }) {
  return (
    <details className="uh-collapse" open={defaultOpen}>
      <summary>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 14.5, fontWeight: 650, display: 'block' }}>{title}</span>
          {subtitle && <span style={{ fontSize: 12, color: C.dim, display: 'block', marginTop: 2, lineHeight: 1.4 }}>{subtitle}</span>}
        </span>
        {badge}
        <span className="uh-chev"><Icon.Chevron /></span>
      </summary>
      <div style={{ padding: '0 16px 16px' }}>{children}</div>
    </details>
  );
}

export function ScoreRing({ score, size = 96, label }) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score ?? 0));
  const col = pct >= 88 ? C.good : pct >= 65 ? C.warn : C.bad;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.border} strokeWidth="7" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth="7"
          strokeLinecap="round" strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct / 100)}
          style={{ transition: 'stroke-dashoffset .7s cubic-bezier(.2,.8,.2,1)' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: size * 0.29, fontWeight: 750, color: col, lineHeight: 1 }}>
          {score == null ? '–' : pct}
        </span>
        {label && <span style={{ fontSize: 9.5, color: C.muted, marginTop: 2, textTransform: 'uppercase', letterSpacing: '.6px' }}>{label}</span>}
      </div>
    </div>
  );
}

export function Empty({ icon, title, body }) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px', color: C.muted }}>
      <div style={{ opacity: .5, display: 'flex', justifyContent: 'center', marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 15, fontWeight: 600, color: C.dim, marginBottom: 6 }}>{title}</div>
      {body && <div style={{ fontSize: 13, lineHeight: 1.55, maxWidth: 300, margin: '0 auto' }}>{body}</div>}
    </div>
  );
}

/** Renders a syllable strip with the stressed syllable highlighted. */
export function SyllableStrip({ syllables, render, onClick, size = 'md' }) {
  const big = size === 'lg';
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'stretch' }}>
      {syllables.map((s, i) => {
        const stressed = (s.stress ?? 0) === 1;
        const secondary = (s.stress ?? 0) === 2;
        return (
          <div key={i} onClick={onClick ? () => onClick(i) : undefined}
            style={{
              padding: big ? '10px 14px' : '7px 11px',
              borderRadius: 10,
              background: stressed ? C.accentSoft : C.surface,
              border: `1px solid ${stressed ? C.accentLine : C.border}`,
              cursor: onClick ? 'pointer' : 'default',
              textAlign: 'center', minWidth: big ? 56 : 42,
            }}>
            <div style={{
              fontSize: big ? 22 : 17,
              fontWeight: stressed ? 700 : 500,
              color: stressed ? C.accentText : C.text,
              lineHeight: 1.3,
            }}>{render(s, i)}</div>
            <div style={{ fontSize: 9, marginTop: 3, letterSpacing: '.8px', fontWeight: 700, color: stressed ? C.accent : C.muted }}>
              {stressed ? 'DA' : secondary ? 'Da' : 'da'}
            </div>
          </div>
        );
      })}
    </div>
  );
}
