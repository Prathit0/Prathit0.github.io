import Image from 'next/image';
import { ThemeName } from '../../lib/types';

type Props = {
  src: string;
  caption: string;
  meta?: string;
  theme: ThemeName;
  reduced: boolean;
};

const tape: React.CSSProperties = {
  position: 'absolute',
  top: '-13px',
  width: '78px',
  height: '26px',
  background: 'var(--tape)',
  borderLeft: '1px solid rgba(255,255,255,.5)',
  borderRight: '1px solid rgba(255,255,255,.5)'
};

export default function PolaroidScreen({ src, caption, meta, theme, reduced }: Props) {
  return (
    <div className="flex flex-col items-center gap-[22px]">
      <div
        className="relative w-[min(304px,80vw)] px-[14px] pb-[22px] pt-[14px] shadow-object"
        style={{ background: 'var(--paper-photo)', border: '1px solid var(--edge)', transform: 'rotate(-2.5deg)' }}
      >
        {theme === 'polaroid' ? (
          <>
            <i aria-hidden="true" style={{ ...tape, left: '-16px', transform: 'rotate(-24deg)' }} />
            <i aria-hidden="true" style={{ ...tape, right: '-16px', transform: 'rotate(24deg)' }} />
          </>
        ) : null}

        <div className={reduced ? '' : 'develop'}>
          <div className="relative aspect-square w-full overflow-hidden" style={{ background: '#CFCAC1' }}>
            <Image
              src={src}
              alt={caption}
              width={1400}
              height={1400}
              priority
              sizes="(max-width: 430px) 100vw, 430px"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <p className="mx-[2px] mb-1 mt-4 font-hand text-[25px] leading-[1.25] text-ink" style={{ textWrap: 'pretty' }}>
          {caption}
        </p>
        {meta ? <div className="label mx-[2px] text-muted">{meta}</div> : null}
      </div>
      <div className="label text-ground-muted" style={{ animation: 'dearly-fade-in 900ms 2800ms both' }}>
        Tap to continue
      </div>
    </div>
  );
}
