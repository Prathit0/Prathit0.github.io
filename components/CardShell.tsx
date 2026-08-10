import { useCallback, useEffect, useRef, useState } from 'react';
import { Card, ThemeName } from '../lib/types';
import Ambience from './Ambience';
import CardRenderer from './CardRenderer';
import Grain from './Grain';

type Props = { card: Card; theme: ThemeName };

export default function CardShell({ card, theme }: Props) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const skipRef = useRef<(() => boolean) | null>(null);
  const touchY = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    if (mq.addEventListener) mq.addEventListener('change', sync);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', sync);
    };
  }, []);

  const advance = useCallback(() => {
    setIndex((i) => (i < card.pages.length - 1 ? i + 1 : i));
    setRevealed(false);
  }, [card.pages.length]);

  const registerSkip = useCallback((fn: (() => boolean) | null) => {
    skipRef.current = fn;
  }, []);

  const tap = useCallback(() => {
    const type = card.pages[index].type;
    if (type === 'envelope') return;
    if (skipRef.current && skipRef.current()) return;
    if (type === 'scratch' && !revealed) return;
    if (type === 'outro') return;
    advance();
  }, [card.pages, index, revealed, advance]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    e.preventDefault();
    tap();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (theme !== 'midnight' || reduced) return;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    setPointer({ x: (e.clientX / w - 0.5) * -16, y: (e.clientY / h - 0.5) * -10 });
  };

  return (
    <div
      data-theme={theme}
      onPointerMove={onPointerMove}
      className="relative flex h-[100dvh] w-full justify-center overflow-hidden font-body"
      style={{ background: 'var(--ground)', color: 'var(--ground-ink)' }}
    >
      <Ambience theme={theme} pointer={pointer} />

      <div className="relative z-[2] flex h-[100dvh] w-full max-w-[430px] flex-col">
        <div className="flex gap-[6px] px-[26px] pt-5" aria-hidden="true">
          {card.pages.map((_, n) => (
            <i
              key={n}
              className="h-[2px] flex-1 rounded-[1px]"
              style={{
                background: n === index ? 'var(--accent-text)' : 'var(--ground-muted)',
                opacity: n === index ? 1 : 0.32,
                transition: 'opacity 300ms ease'
              }}
            />
          ))}
        </div>

        <div
          role="button"
          tabIndex={0}
          aria-label="Continue to the next screen"
          onClick={tap}
          onKeyDown={onKeyDown}
          onTouchStart={(e) => {
            touchY.current = e.touches[0] ? e.touches[0].clientY : null;
          }}
          onTouchEnd={(e) => {
            const end = e.changedTouches[0] ? e.changedTouches[0].clientY : null;
            if (touchY.current !== null && end !== null && touchY.current - end > 46) tap();
            touchY.current = null;
          }}
          className="relative flex flex-1 items-center justify-center px-[22px] pb-[34px] pt-3"
          style={{ outlineOffset: '-4px' }}
        >
          <CardRenderer
            card={card}
            index={index}
            reduced={reduced}
            onAdvance={advance}
            onRevealed={() => setRevealed(true)}
            registerSkip={registerSkip}
          />
        </div>
      </div>

      <Grain />
    </div>
  );
}
