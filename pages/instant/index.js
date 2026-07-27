import { useEffect, useState } from 'react';
import Link from 'next/link';
import ModeHeader from '../../components/ModeHeader';
import InstantCard from '../../components/InstantCard';
import CartBar from '../../components/CartBar';
import { AISLES, instantPicks } from '../../lib/catalog';
import { setLastMode } from '../../lib/store';
import { MODES, INSTANT_LINES } from '../../lib/copy';

export default function InstantHome() {
  const [visible, setVisible] = useState(12);

  useEffect(function () { setLastMode('instant'); }, []);

  const popular = instantPicks('popular', 24);

  return (
    <div>
      <ModeHeader
        mode="instant"
        name={MODES.instant.name}
        emoji={MODES.instant.emoji}
        tagline={MODES.instant.tagline}
        right={
          <span className="rounded-xl bg-instant-acid px-3 py-2 font-display text-sm font-extrabold text-instant-deep">
            11:00
          </span>
        }
      >
        <p className="mt-3 rounded-xl bg-white/15 px-3 py-2 text-[11px] text-white/85">
          {INSTANT_LINES.strip}
        </p>
        <Link href="/search" className="mt-2 block rounded-xl bg-white/15 px-3 py-2.5 text-sm text-white/70">
          🔍 Doodh? Chips? Zindagi ke jawab?
        </Link>
      </ModeHeader>

      <p className="mx-3 mt-3 rounded-xl bg-instant-acid/40 px-3 py-2 text-center text-[11px] font-semibold text-instant-deep">
        {INSTANT_LINES.promise}
      </p>

      {/* Aisles */}
      <section className="mt-5 px-3">
        <h2 className="font-display text-base font-extrabold">Shop by Aisle</h2>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {AISLES.map(function (a) {
            return (
              <Link
                key={a.slug}
                href={'/instant/aisle/' + a.slug}
                className="flex flex-col items-center gap-1 rounded-xl bg-white p-2.5 text-center shadow-sm"
              >
                <span className="text-2xl">{a.emoji}</span>
                <span className="text-[9px] font-semibold leading-tight text-gray-600">{a.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular grid */}
      <section className="mt-6 px-3">
        <h2 className="font-display text-base font-extrabold">Sabse zyada "khareede" gaye</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {popular.slice(0, visible).map(function (it) {
            return <InstantCard key={it.id} item={it} />;
          })}
        </div>
        {visible < popular.length && (
          <button
            onClick={function () { setVisible(visible + 12); }}
            className="mt-4 w-full rounded-xl border border-instant py-2.5 text-sm font-bold text-instant"
          >
            Aur dikhao
          </button>
        )}
        <p className="mt-4 text-center text-[11px] text-gray-400">
          1,000+ items · {MODES.instant.delivery} (*kabhi nahi)
        </p>
      </section>

      <CartBar mode="instant" />
    </div>
  );
}
