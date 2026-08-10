import { useEffect, useRef, useState } from 'react';

type Props = {
  text: string;
  animation: 'typewriter' | 'fade';
  reduced: boolean;
  registerSkip: (fn: (() => boolean) | null) => void;
};

export default function MessageScreen({ text, animation, reduced, registerSkip }: Props) {
  const instant = reduced || animation !== 'typewriter';
  const [typed, setTyped] = useState(instant ? text : '');
  const [typing, setTyping] = useState(!instant);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (instant) {
      setTyped(text);
      setTyping(false);
      return;
    }

    let n = 0;
    setTyped('');
    setTyping(true);

    const step = () => {
      n += 1;
      setTyped(text.slice(0, n));
      if (n >= text.length) {
        setTyping(false);
        return;
      }
      const ch = text.charAt(n - 1);
      const next = text.charAt(n);
      const sentenceEnd = (ch === '.' || ch === '!' || ch === '?') && next === ' ';
      timer.current = window.setTimeout(step, sentenceEnd ? 320 : 32);
    };

    timer.current = window.setTimeout(step, 420);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [text, instant]);

  useEffect(() => {
    registerSkip(() => {
      if (!typing) return false;
      if (timer.current) window.clearTimeout(timer.current);
      setTyped(text);
      setTyping(false);
      return true;
    });
    return () => registerSkip(null);
  }, [typing, text, registerSkip]);

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="relative flex h-[min(520px,62dvh)] w-[min(340px,84vw)] flex-col justify-center overflow-hidden px-8 py-[38px] shadow-object"
        style={{ background: 'var(--paper)', border: '1px solid var(--edge)', transform: 'rotate(1.2deg)' }}
      >
        <p className="m-0 font-hand text-[26px] leading-[1.5] text-ink" style={{ textWrap: 'pretty' }}>
          {typed}
          {typing ? (
            <i
              aria-hidden="true"
              className="caret ml-[2px] inline-block h-[22px] w-[2px] align-[-3px]"
              style={{ background: 'var(--accent-text)' }}
            />
          ) : null}
        </p>
      </div>
      <div className="label text-ground-muted">{typing ? 'Tap to skip' : 'Tap to continue'}</div>
    </div>
  );
}
