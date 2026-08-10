type Props = { title: string; subtitle: string };

export default function CoverScreen({ title, subtitle }: Props) {
  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="relative flex h-[min(520px,62dvh)] w-[min(340px,84vw)] flex-col items-center justify-center gap-4 overflow-hidden px-[30px] py-9 text-center shadow-object"
        style={{ background: 'var(--paper)', border: '1px solid var(--edge)', transform: 'rotate(-1deg)' }}
      >
        <h2 className="m-0 font-display text-2xl tracking-display text-ink" style={{ textWrap: 'balance' }}>
          {title}
        </h2>
        <p className="m-0 max-w-[230px] font-hand text-[24px] leading-[1.34] text-muted" style={{ textWrap: 'pretty' }}>
          {subtitle}
        </p>
        <div className="label absolute inset-x-0 bottom-[26px] text-muted">Made by hand</div>
      </div>
      <div className="label hint text-ground-muted">Tap to continue</div>
    </div>
  );
}
