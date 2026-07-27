// Sticky themed header for each mode. Solid mode colour, app name small,
// mode name big, tagline under it. `right` renders an optional slot.

const THEMES = {
  mall: 'bg-gradient-to-br from-mall-deep to-mall text-white',
  eats: 'bg-gradient-to-br from-eats-deep to-eats text-white',
  instant: 'bg-gradient-to-br from-instant-deep to-instant text-white',
};

export default function ModeHeader({ mode, name, emoji, tagline, right, children }) {
  return (
    <header className={'sticky top-0 z-40 px-4 pb-4 pt-5 ' + (THEMES[mode] || THEMES.mall)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
            MayaBazaar
          </p>
          <h1 className="font-display text-2xl font-800 font-extrabold leading-tight">
            {emoji} {name}
          </h1>
          <p className="mt-0.5 text-xs text-white/75">{tagline}</p>
        </div>
        {right}
      </div>
      {children}
    </header>
  );
}
