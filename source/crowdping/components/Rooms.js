// The same bar sits on top of CrowdPing's own page (public/index.html), so change both together.
export default function Rooms({ at }) {
  return <header className="bar"><a className="logo" href="/"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="4.5" fill="#ff4f8b" /><circle cx="16" cy="16" r="9.5" fill="none" stroke="#ff4f8b" strokeWidth="2" opacity=".6" /><circle cx="16" cy="16" r="14.5" fill="none" stroke="#ff4f8b" strokeWidth="2" opacity=".3" /></svg>CrowdPing</a>
    <nav aria-label="Rooms">{[['/', 'Find', 'find'], ['/play/', 'Play', 'play'], ['/split/', 'Split', 'split']].map(([h, n, k]) => <a key={k} href={h} aria-current={at === k ? 'page' : undefined}>{n}</a>)}</nav></header>;
}
