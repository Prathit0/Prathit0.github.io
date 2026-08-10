import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

type Props = {
  teaser: string;
  onOpen: () => void;
  reduced: boolean;
};

export default function EnvelopeScreen({ teaser, onOpen, reduced }: Props) {
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!opening) return;
    const id = window.setTimeout(onOpen, reduced ? 0 : 1100);
    return () => window.clearTimeout(id);
  }, [opening, onOpen, reduced]);

  const open = () => {
    if (opening) return;
    setOpening(true);
  };

  return (
    <motion.div
      className="flex flex-col items-center gap-[26px] text-center"
      animate={opening && !reduced ? { opacity: 0, transition: { duration: 0.32, delay: 0.78 } } : { opacity: 1 }}
    >
      <div className="label text-ground-muted">Something arrived</div>

      {/* No ancestor between the perspective wrapper and the 3D flap clips overflow.
          iOS Safari flattens preserve-3d when an ancestor inside the 3D subtree hides overflow. */}
      <motion.div
        animate={
          opening && !reduced
            ? { y: 26, scale: 0.97, opacity: 0, transition: { duration: 0.62, delay: 0.42, ease: [0.4, 0, 0.6, 1] } }
            : { y: 0, scale: 1, opacity: 1 }
        }
      >
        <div className="relative h-[176px] w-[268px]" style={{ perspective: '900px' }}>
          <div className="absolute left-0 top-0 h-full w-full" style={{ transformStyle: 'preserve-3d' }}>
            <div
              className="absolute left-0 top-0 h-full w-full shadow-envelope"
              style={{ background: 'var(--env)', border: '1px solid var(--edge)' }}
            />

            <motion.div
              className="absolute left-0 top-0 h-full w-full"
              animate={
                opening && !reduced
                  ? { y: -118, rotate: 1.4, transition: { duration: 0.62, delay: 0.38, ease: [0.25, 0.9, 0.3, 1] } }
                  : { y: 0, rotate: 0 }
              }
            >
              <div
                className="absolute left-4 top-[14px] h-[148px] w-[236px]"
                style={{
                  background: 'var(--paper)',
                  border: '1px solid var(--edge)',
                  boxShadow: '0 8px 16px -10px var(--shadow)'
                }}
              />
            </motion.div>

            <div
              className="absolute left-0 top-0 h-full w-full"
              style={{
                background: 'var(--env-front)',
                clipPath: 'polygon(0 0, 50% 47%, 100% 0, 100% 100%, 0 100%)',
                borderLeft: '1px solid var(--edge)',
                borderRight: '1px solid var(--edge)',
                borderBottom: '1px solid var(--edge)'
              }}
            />

            <motion.div
              className="absolute left-0 top-0 h-[88px] w-full"
              style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
              animate={
                opening && !reduced
                  ? { rotateX: -172, transition: { duration: 0.46, ease: [0.3, 0, 0.2, 1] } }
                  : { rotateX: 0 }
              }
            >
              <div
                className="absolute left-0 top-0 h-full w-full"
                style={{
                  background: 'var(--env-flap)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  borderTop: '1px solid var(--edge)'
                }}
              />
            </motion.div>
          </div>
        </div>
      </motion.div>

      <p className="m-0 max-w-[298px] font-display text-lg tracking-display text-ground-ink" style={{ textWrap: 'pretty' }}>
        {teaser}
      </p>

      <button
        type="button"
        onClick={open}
        className="cursor-pointer rounded-full border-none px-[30px] py-[13px] font-body text-sm font-medium"
        style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
      >
        Open it
      </button>
    </motion.div>
  );
}
