import Link from 'next/link';

export default function OutroScreen() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="relative flex h-[min(520px,62dvh)] w-[min(340px,84vw)] flex-col items-center justify-center gap-[14px] overflow-hidden px-[30px] py-9 text-center shadow-object"
        style={{ background: 'var(--paper)', border: '1px solid var(--edge)', transform: 'rotate(-1.3deg)' }}
      >
        <h2 className="m-0 font-display text-2xl tracking-display text-ink">Keep this one.</h2>
        <div
          className="max-w-[230px] font-mono text-xs uppercase leading-[1.75] text-muted"
          style={{ letterSpacing: '0.12em', textWrap: 'balance' }}
        >
          Made for you / not for everyone
        </div>
        <Link
          href="/"
          className="mt-9 font-body text-sm"
          style={{ color: 'var(--accent-text)', borderBottom: '1px solid var(--edge)', paddingBottom: '4px' }}
        >
          Make something for someone
        </Link>
      </div>
    </div>
  );
}
