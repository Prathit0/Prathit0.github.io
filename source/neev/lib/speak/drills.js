// ─────────────────────────────────────────────────────────────
// PRACTICE MATERIAL
//
// Minimal pairs, tongue twisters, stress drills and sentences — the actual
// exercises. Each minimal-pair set is tied to the phoneme contrast it
// trains, so the trainer can route you to the drill for whatever you keep
// getting wrong.
// ─────────────────────────────────────────────────────────────

export const MINIMAL_PAIRS = [
  {
    id: 'v-w', a: 'v', b: 'w', title: '/v/ vs /w/',
    subtitle: 'Teeth on lip, or lips rounded',
    priority: 1,
    pairs: [
      ['vest', 'west'], ['vine', 'wine'], ['very', 'wary'], ['verse', 'worse'],
      ['vet', 'wet'], ['vail', 'wail'], ['viper', 'wiper'], ['vow', 'wow'],
      ['vent', 'went'], ['V', 'we'],
    ],
  },
  {
    id: 'th-t', a: 'θ', b: 't', title: '/θ/ vs /t/',
    subtitle: 'Tongue between the teeth, or behind them',
    priority: 2,
    pairs: [
      ['think', 'tink'], ['thin', 'tin'], ['thought', 'taught'], ['three', 'tree'],
      ['thank', 'tank'], ['both', 'boat'], ['path', 'part'], ['math', 'mat'],
    ],
  },
  {
    id: 'th-s', a: 'θ', b: 's', title: '/θ/ vs /s/',
    subtitle: 'The classic think/sink confusion',
    priority: 2,
    pairs: [
      ['think', 'sink'], ['thick', 'sick'], ['thing', 'sing'], ['mouth', 'mouse'],
      ['path', 'pass'], ['worth', 'worse'], ['tenth', 'tense'],
    ],
  },
  {
    id: 'dh-d', a: 'ð', b: 'd', title: '/ð/ vs /d/',
    subtitle: 'This or dis',
    priority: 2,
    pairs: [
      ['they', 'day'], ['then', 'den'], ['there', 'dare'], ['other', 'udder'],
      ['breathe', 'breed'], ['loathe', 'load'], ['worthy', 'wordy'],
    ],
  },
  {
    id: 'i-ii', a: 'ɪ', b: 'i', title: '/ɪ/ vs /iː/',
    subtitle: 'Ship or sheep — short and lax vs long and tense',
    priority: 1,
    pairs: [
      ['ship', 'sheep'], ['sit', 'seat'], ['bit', 'beat'], ['fit', 'feet'],
      ['live', 'leave'], ['fill', 'feel'], ['bin', 'bean'], ['chip', 'cheap'],
      ['hit', 'heat'], ['slip', 'sleep'],
    ],
  },
  {
    id: 'e-ae', a: 'ɛ', b: 'æ', title: '/e/ vs /æ/',
    subtitle: 'Bed or bad — how far the jaw drops',
    priority: 2,
    pairs: [
      ['bed', 'bad'], ['men', 'man'], ['pen', 'pan'], ['said', 'sad'],
      ['left', 'laughed'], ['bet', 'bat'], ['send', 'sand'], ['head', 'had'],
    ],
  },
  {
    id: 'ae-a', a: 'æ', b: 'ɑ', title: '/æ/ vs /ɑː/',
    subtitle: 'Cat or cot — tongue forward or back',
    priority: 2,
    pairs: [
      ['cat', 'cot'], ['hat', 'hot'], ['bat', 'bought'], ['pat', 'pot'],
      ['cap', 'cop'], ['lack', 'lock'], ['sack', 'sock'],
    ],
  },
  {
    id: 'u-uu', a: 'ʊ', b: 'u', title: '/ʊ/ vs /uː/',
    subtitle: 'Full or fool',
    priority: 3,
    pairs: [
      ['full', 'fool'], ['pull', 'pool'], ['look', 'Luke'], ['foot', 'food'],
      ['should', 'shooed'], ['could', 'cooed'],
    ],
  },
  {
    id: 'a-o', a: 'ʌ', b: 'ɑ', title: '/ʌ/ vs /ɑː/',
    subtitle: 'Cup or cop — lips must stay unrounded',
    priority: 2,
    pairs: [
      ['cup', 'cop'], ['luck', 'lock'], ['hut', 'hot'], ['but', 'bought'],
      ['nut', 'not'], ['duck', 'dock'], ['come', 'calm'],
    ],
  },
  {
    id: 'o-ou', a: 'ɔ', b: 'oʊ', title: '/ɔː/ vs /oʊ/',
    subtitle: 'Law or low — steady or gliding',
    priority: 3,
    pairs: [
      ['law', 'low'], ['caught', 'coat'], ['ball', 'bowl'], ['bought', 'boat'],
      ['saw', 'so'], ['called', 'cold'], ['walk', 'woke'],
    ],
  },
  {
    id: 'r-l', a: 'r', b: 'l', title: '/r/ vs /l/',
    subtitle: 'Tongue floating, or tongue touching',
    priority: 3,
    pairs: [
      ['right', 'light'], ['red', 'led'], ['rice', 'lice'], ['pray', 'play'],
      ['correct', 'collect'], ['grass', 'glass'], ['fry', 'fly'], ['road', 'load'],
    ],
  },
  {
    id: 's-sh', a: 's', b: 'ʃ', title: '/s/ vs /ʃ/',
    subtitle: 'Flat lips or rounded lips',
    priority: 4,
    pairs: [
      ['sip', 'ship'], ['see', 'she'], ['sell', 'shell'], ['save', 'shave'],
      ['sort', 'short'], ['mass', 'mash'],
    ],
  },
  {
    id: 'z-j', a: 'z', b: 'dʒ', title: '/z/ vs /dʒ/',
    subtitle: 'Continuous buzz, or a stop then a buzz',
    priority: 3,
    pairs: [
      ['zone', 'Joan'], ['zoo', 'Jew'], ['maze', 'made'], ['rise', 'ridge'],
      ['peas', 'page'],
    ],
  },
  {
    id: 'f-p', a: 'f', b: 'p', title: '/f/ vs /p/',
    subtitle: 'Teeth on lip, or lips together',
    priority: 3,
    pairs: [
      ['fan', 'pan'], ['fine', 'pine'], ['fool', 'pool'], ['coffee', 'copy'],
      ['leaf', 'leap'],
    ],
  },
  {
    id: 'n-ng', a: 'n', b: 'ŋ', title: '/n/ vs /ŋ/',
    subtitle: 'Tongue tip forward, or tongue back raised',
    priority: 4,
    pairs: [
      ['sin', 'sing'], ['thin', 'thing'], ['ban', 'bang'], ['ran', 'rang'],
      ['win', 'wing'], ['ton', 'tongue'],
    ],
  },
];

export const TONGUE_TWISTERS = [
  { text: 'The thirty-three thieves thought that they thrilled the throne throughout Thursday.', focus: 'θ', level: 'hard' },
  { text: 'This, that, these and those are the ones they chose.', focus: 'ð', level: 'medium' },
  { text: 'Very well, we will visit the west wing on Wednesday.', focus: 'v', level: 'medium' },
  { text: 'Which witch wished which wicked wish?', focus: 'w', level: 'medium' },
  { text: 'Vivian valued the vivid view of the wide valley.', focus: 'v', level: 'hard' },
  { text: 'She sells sea shells by the sea shore.', focus: 'ʃ', level: 'easy' },
  { text: 'Six sick sheep sit still.', focus: 'ɪ', level: 'medium' },
  { text: 'Red lorry, yellow lorry.', focus: 'r', level: 'hard' },
  { text: 'Really rural roads run round.', focus: 'r', level: 'hard' },
  { text: 'Peter Piper picked a peck of pickled peppers.', focus: 'p', level: 'easy' },
  { text: 'The zebra zigzagged past the busy buzzing bees.', focus: 'z', level: 'medium' },
  { text: 'A proper cup of coffee from a proper copper coffee pot.', focus: 'f', level: 'hard' },
  { text: 'The singer is singing a song about a strong king.', focus: 'ŋ', level: 'medium' },
  { text: 'Students study statistics at the state stadium in the stormy street.', focus: 's', level: 'hard' },
  { text: 'I thought a thought, but the thought I thought was not the thought I thought I thought.', focus: 'θ', level: 'hard' },
];

// Sentences that force the rhythm rules into use.
export const RHYTHM_SENTENCES = [
  { text: 'The cats have eaten all of the fish.', beats: ['CATS', 'EAT', 'FISH'], note: 'Three beats, seven syllables. Squeeze everything between the capitals.' },
  { text: 'I would have gone if I had known.', beats: ['GONE', 'KNOWN'], note: '"would have" becomes "wouldəv", "if I had" becomes "ifI\'d".' },
  { text: 'A cup of tea and a piece of cake.', beats: ['CUP', 'TEA', 'PIECE', 'CAKE'], note: '"of" is /ə/ both times. "and" is /ən/.' },
  { text: 'What do you want to do about it?', beats: ['WANT', 'DO', 'BOUT'], note: 'Reduces to "whaddya wanna do aboudit" in fast speech.' },
  { text: 'She can speak English better than I can.', beats: ['SPEAK', 'ENG', 'BET', 'CAN'], note: 'The first "can" is weak /kən/; the final one is strong /kæn/.' },
  { text: 'There are a lot of things to think about.', beats: ['LOT', 'THINGS', 'THINK', 'BOUT'], note: '"There are a" collapses to "ðərərə".' },
  { text: 'I have been waiting for an hour and a half.', beats: ['WAIT', 'HOUR', 'HALF'], note: '"for an" links into "fərən"; "hour" starts with a vowel — the h is silent.' },
];

// Words chosen because they are hard for the specific reasons above.
export const CHALLENGE_WORDS = [
  { word: 'comfortable', why: 'Three syllables, not four: KUMF-tər-bəl' },
  { word: 'vegetable', why: 'Three syllables: VEJ-tə-bəl' },
  { word: 'temperature', why: 'TEM-pər-ə-chər — the -ture is /tʃɚ/' },
  { word: 'February', why: 'FEB-yoo-er-ee — the first r is usually dropped' },
  { word: 'Wednesday', why: 'WENZ-day — two syllables' },
  { word: 'colonel', why: 'KER-nəl — identical to "kernel"' },
  { word: 'entrepreneur', why: 'on-trə-prə-NUR — stress right at the end' },
  { word: 'pronunciation', why: 'prə-nun-see-AY-shən — note: NOT "pronounce-iation"' },
  { word: 'jewellery', why: 'JOO-əl-ree' },
  { word: 'squirrel', why: 'SKWUR-əl' },
  { word: 'rural', why: 'ROOR-əl — two r sounds with a vowel between' },
  { word: 'sixth', why: '/sɪksθ/ — three consonants at the end' },
  { word: 'strengths', why: '/strɛŋkθs/ — the hardest cluster in English' },
  { word: 'clothes', why: '/kloʊðz/ — often said identically to "close"' },
  { word: 'months', why: '/mʌnθs/' },
  { word: 'world', why: '/wɝld/ — one syllable, not "wor-uld"' },
  { word: 'film', why: '/fɪlm/ — one syllable, not "fil-um"' },
  { word: 'schedule', why: 'SKED-jool (US) or SHED-yool (UK)' },
  { word: 'determine', why: 'di-TER-min — the last syllable is NOT "mine"' },
  { word: 'suite', why: '/swit/ — identical to "sweet"' },
];

/** Pick the drills that target a learner's weakest phonemes. */
export function drillsForWeaknesses(weakPhonemes = []) {
  if (!weakPhonemes.length) {
    return MINIMAL_PAIRS.slice().sort((a, b) => a.priority - b.priority);
  }
  const set = new Set(weakPhonemes);
  const scored = MINIMAL_PAIRS.map(d => ({
    d,
    hit: (set.has(d.a) ? 2 : 0) + (set.has(d.b) ? 1 : 0),
  }));
  return scored
    .sort((x, y) => y.hit - x.hit || x.d.priority - y.d.priority)
    .map(x => x.d);
}
