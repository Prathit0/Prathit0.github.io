import { AnimatePresence, motion } from 'framer-motion';
import { Block, Card } from '../lib/types';
import CoverScreen from './blocks/CoverScreen';
import EnvelopeScreen from './blocks/EnvelopeScreen';
import MessageScreen from './blocks/MessageScreen';
import OutroScreen from './blocks/OutroScreen';
import PolaroidScreen from './blocks/PolaroidScreen';
import ScratchScreen from './blocks/ScratchScreen';

type Props = {
  card: Card;
  index: number;
  reduced: boolean;
  onAdvance: () => void;
  onRevealed: () => void;
  registerSkip: (fn: (() => boolean) | null) => void;
};

const variants = {
  enter: { y: '110%', rotate: 5, scale: 0.95, opacity: 0 },
  center: { y: 0, rotate: 0, scale: 1, opacity: 1 },
  exit: { x: '-14%', y: '-130%', rotate: -8, scale: 0.93, opacity: 0 }
};

export default function CardRenderer({ card, index, reduced, onAdvance, onRevealed, registerSkip }: Props) {
  const block: Block = card.pages[index];

  const screen = (() => {
    switch (block.type) {
      case 'envelope':
        return <EnvelopeScreen teaser={block.props.teaser} onOpen={onAdvance} reduced={reduced} />;
      case 'cover':
        return <CoverScreen title={block.props.title} subtitle={block.props.subtitle} />;
      case 'message':
        return (
          <MessageScreen
            text={block.props.text}
            animation={block.props.animation}
            reduced={reduced}
            registerSkip={registerSkip}
          />
        );
      case 'polaroid':
        return (
          <PolaroidScreen
            src={block.props.src}
            caption={block.props.caption}
            meta={block.props.meta}
            theme={card.theme}
            reduced={reduced}
          />
        );
      case 'scratch':
        return (
          <ScratchScreen
            prompt={block.props.prompt}
            hidden={block.props.hidden}
            reduced={reduced}
            onRevealed={onRevealed}
          />
        );
      case 'outro':
        return <OutroScreen />;
      default:
        return null;
    }
  })();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={index}
        variants={reduced ? undefined : variants}
        initial={reduced ? false : 'enter'}
        animate={reduced ? undefined : 'center'}
        exit={reduced ? undefined : 'exit'}
        transition={{
          y: { type: 'spring', stiffness: 260, damping: 26 },
          rotate: { type: 'spring', stiffness: 260, damping: 26 },
          scale: { type: 'spring', stiffness: 260, damping: 26 },
          default: { duration: 0.42, ease: [0.4, 0, 0.7, 0.35] }
        }}
      >
        {screen}
      </motion.div>
    </AnimatePresence>
  );
}
