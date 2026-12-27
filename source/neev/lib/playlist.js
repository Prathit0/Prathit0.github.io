// Everything in the Play room. kind: quick = a one-minute workout, one = alone, two = two people, many = a group.
export const KINDS = [['quick', 'Quick workouts'], ['one', 'On your own'], ['two', 'Two people, one phone'], ['many', 'A group, one phone']]
const n = (k, unit) => (b) => (b[k] ? `Best ${b[k]}${unit}` : '')
export const PLAY = [
  { id: 'math', kind: 'quick', name: 'Math Sprint', about: 'Sixty seconds of sums. Streaks count for more.' },
  { id: 'memory', kind: 'quick', name: 'Colour Memory', about: 'Watch six colours, then repeat them.' },
  { id: 'recall', kind: 'quick', name: 'Digit Vault', about: 'Hold longer and longer numbers in your head.' },
  { id: 'focus', kind: 'quick', name: 'Focus Lock', about: 'Name the colour, not the word. Harder than it sounds.' },
  { id: 'pattern', kind: 'quick', name: 'Pattern Hunt', about: 'Find the rule behind each series.' },
  { id: 'word', kind: 'quick', name: 'Word Forge', about: 'Unscramble words from science.' },
  { id: 'logic', kind: 'quick', name: 'Logic Grid', about: 'Eight short deductions and famous puzzles.' },
  { id: 'geo', kind: 'quick', name: 'GeoMind', about: 'Eight questions on the map of the world.' },
  { id: 'gk', kind: 'quick', name: 'Knowledge Pulse', about: 'Eight questions on science, tech and thinking.' },
  { id: 'crusher', kind: 'quick', name: 'Brain Crusher', about: 'One hard puzzle, with a hint if you need it.' },
  { id: 'wordle', kind: 'one', name: 'Word Guess', about: 'Five letters, six tries, colour clues.', best: (b) => (b.wordleWon ? `Won ${b.wordleWon}` : '') },
  { id: 'bloom', kind: 'one', name: 'Word Bloom', about: 'Six letters, 75 seconds. Make every word you can.', best: n('bloomBest', ' points') },
  { id: 'g2048', kind: 'one', name: '2048', about: 'Slide and merge the tiles.', best: n('g2048Best', ' points') },
  { id: 'trivia', kind: 'one', name: 'Trivia Trek', about: 'Nine worlds, from animals to the economy.' },
  { id: 'emoji', kind: 'one', name: 'Emoji Riddles', about: 'Guess the film from emojis alone.', best: n('emojiBest', ' points') },
  { id: 'numguess', kind: 'one', name: 'Number Hunt', about: 'Find a number from 1 to 100 in seven guesses.', best: n('numBest', ' guesses') },
  { id: 'schulte', kind: 'one', name: 'Number Rush', about: 'Tap 1 to 25 in order, against the clock.', best: n('schulteBest', ' s') },
  { id: 'pairs', kind: 'one', name: 'Memory Pairs', about: 'Match eight pairs in as few moves as you can.', best: n('pairsBest', ' moves') },
  { id: 'reaction', kind: 'one', name: 'Reaction Flash', about: 'Wait for green, then tap.', best: n('reactionBest', ' ms') },
  { id: 'mathduel', kind: 'two', name: 'Math Duel', about: 'Face to face. The first right answer takes the point.' },
  { id: 'tapduel', kind: 'two', name: 'Tap Duel', about: 'First to tap on GO wins. Best of five.' },
  { id: 'ttt', kind: 'two', name: 'Tic-Tac-Toe', about: 'With a running score.' },
  { id: 'party', kind: 'many', name: 'Quiz Party', about: 'Pass the phone. Two to eight players.' },
]
