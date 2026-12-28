// ─────────────────────────────────────────────────────────────
// THE ENGLISH PHONEME INVENTORY
//
// Every sound of English, with the articulation instructions needed to
// actually produce it, the mistake a Hindi/Indian-English speaker most
// often makes, and the fix.
//
// This is the single source of truth for the whole app: the word cards,
// the pronunciation checker's diagnoses, the drills and the Learn hub all
// read from here.
//
// Transcription is General American (GA) first, with Received
// Pronunciation (RP) noted where the two genuinely differ.
// ─────────────────────────────────────────────────────────────

export const CONSONANTS = [
  // ── STOPS / PLOSIVES ────────────────────────────────────────
  {
    id: 'p', arpabet: 'P', type: 'consonant', name: 'p as in pen',
    voice: 'voiceless', place: 'bilabial', manner: 'stop',
    deva: 'प', key: 'pen', examples: ['pen', 'apple', 'stop', 'happy'],
    spellings: ['p', 'pp'],
    how: [
      'Press both lips together and stop the air completely.',
      'Build up a little pressure behind the lips.',
      'Release with a puff of air — at the start of a stressed syllable it should be a strong puff.',
      'The voice box stays OFF. No buzzing in the throat.',
    ],
    feel: 'Hold a hand in front of your mouth. On "pen" you should feel a clear puff of air; on "spin" almost none.',
    trap: {
      substitute: 'unaspirated प',
      why: 'Hindi has both प (unaspirated) and फ (aspirated). Speakers often use unaspirated प everywhere, so "pen" can sound like "Ben" to an English ear.',
      fix: 'At the start of a stressed syllable use a strong puff, closer to Hindi फ but without the friction. After "s" (spin, speak) use the plain unaspirated प.',
    },
    minimalPairs: [['pen', 'Ben'], ['pat', 'bat'], ['cap', 'cab']],
    difficulty: 2,
  },
  {
    id: 'b', arpabet: 'B', type: 'consonant', name: 'b as in bed',
    voice: 'voiced', place: 'bilabial', manner: 'stop',
    deva: 'ब', key: 'bed', examples: ['bed', 'about', 'job', 'rubber'],
    spellings: ['b', 'bb'],
    how: [
      'Press both lips together, stopping the air.',
      'Turn the voice ON while the lips are still closed — you should hear a low hum.',
      'Release the lips gently. Almost no puff of air.',
    ],
    feel: 'Touch your throat. The buzzing must start BEFORE the lips open, not after.',
    trap: {
      substitute: 'प',
      why: 'Word-final /b/ often loses its voicing, so "cab" comes out as "cap".',
      fix: 'Keep the hum going right through the closure at the end of a word, and let the vowel before it run long: "caaab", not "cap".',
    },
    minimalPairs: [['bed', 'bet'], ['cab', 'cap'], ['robe', 'rope']],
    difficulty: 1,
  },
  {
    id: 't', arpabet: 'T', type: 'consonant', name: 't as in tea',
    voice: 'voiceless', place: 'alveolar', manner: 'stop',
    deva: 'ट', devaNote: 'Closest Devanagari letter, but English /t/ is NOT retroflex — see the trap below.',
    key: 'tea', examples: ['tea', 'water', 'sit', 'better'],
    spellings: ['t', 'tt', 'ed'],
    how: [
      'Put the TIP of your tongue on the bumpy ridge just behind your upper front teeth (the alveolar ridge).',
      'Do NOT curl the tongue back — the tip stays forward and flat.',
      'Stop the air, then release with a puff at the start of a stressed syllable.',
      'Voice OFF.',
    ],
    feel: 'Say Hindi ट then English "tea". For ट the tongue curls back and taps the roof; for "tea" it stays right behind the teeth. That forward position is the whole difference.',
    trap: {
      substitute: 'ट (retroflex)',
      why: 'This is the single most recognisable feature of an Indian accent. Hindi ट is retroflex — the tongue curls back to the hard palate. English /t/ is alveolar — the tongue tip is far forward.',
      fix: 'Slide the tongue tip forward until it is almost touching the back of your top teeth. It should feel uncomfortably far forward at first. That is the correct English position.',
    },
    minimalPairs: [['tea', 'D'], ['sit', 'sid'], ['train', 'drain']],
    allophones: [
      { context: 'start of a stressed syllable', realisation: '[tʰ] strong puff', example: 'top, attend' },
      { context: 'after /s/', realisation: '[t] no puff', example: 'stop, still' },
      { context: 'between vowels (American)', realisation: '[ɾ] a quick flap, like Hindi र', example: 'water → "wader", city → "cidy"' },
      { context: 'end of word (often)', realisation: '[t̚] held, not released', example: 'sit, cat' },
    ],
    difficulty: 4,
  },
  {
    id: 'd', arpabet: 'D', type: 'consonant', name: 'd as in dog',
    voice: 'voiced', place: 'alveolar', manner: 'stop',
    deva: 'ड', devaNote: 'Closest letter, but English /d/ is alveolar, not retroflex.',
    key: 'dog', examples: ['dog', 'ladder', 'red', 'address'],
    spellings: ['d', 'dd', 'ed'],
    how: [
      'Tongue TIP on the ridge behind the upper front teeth — forward, not curled back.',
      'Voice ON during the closure.',
      'Release softly, almost no puff.',
    ],
    feel: 'Same forward tongue position as /t/, but with the throat buzzing.',
    trap: {
      substitute: 'ड (retroflex)',
      why: 'Retroflex ड makes "dog" sound distinctly Indian to a native ear.',
      fix: 'Move the tongue tip forward to the teeth ridge. Keep it flat.',
    },
    minimalPairs: [['dog', 'tog'], ['bed', 'bet'], ['ladder', 'latter']],
    difficulty: 4,
  },
  {
    id: 'k', arpabet: 'K', type: 'consonant', name: 'k as in cat',
    voice: 'voiceless', place: 'velar', manner: 'stop',
    deva: 'क', key: 'cat', examples: ['cat', 'school', 'back', 'quick'],
    spellings: ['k', 'c', 'ck', 'ch', 'qu', 'q', 'cc'],
    how: [
      'Raise the BACK of your tongue to touch the soft palate (the soft part at the back of the roof of your mouth).',
      'Stop the air completely.',
      'Release with a puff at the start of a stressed syllable.',
    ],
    feel: 'Say "ah-k". You will feel the back of the tongue lift and seal.',
    trap: {
      substitute: 'unaspirated क',
      why: 'Without the puff, "cot" can sound like "got".',
      fix: 'Strong puff at the start of stressed syllables (cat, come); no puff after "s" (skin, school).',
    },
    minimalPairs: [['cat', 'gat'], ['back', 'bag'], ['coat', 'goat']],
    difficulty: 2,
  },
  {
    id: 'ɡ', arpabet: 'G', type: 'consonant', name: 'g as in go',
    voice: 'voiced', place: 'velar', manner: 'stop',
    deva: 'ग', key: 'go', examples: ['go', 'bigger', 'dog', 'ghost'],
    spellings: ['g', 'gg', 'gh', 'gu'],
    how: [
      'Back of the tongue seals against the soft palate.',
      'Voice ON during the closure — a low hum.',
      'Release gently.',
    ],
    feel: 'Hand on throat: the buzz starts before the release.',
    trap: {
      substitute: 'क at the end of words',
      why: 'Final /ɡ/ tends to devoice, turning "bag" into "back".',
      fix: 'Lengthen the vowel before it and keep humming: "baaag".',
    },
    minimalPairs: [['go', 'ko'], ['bag', 'back'], ['dug', 'duck']],
    difficulty: 2,
  },

  // ── AFFRICATES ──────────────────────────────────────────────
  {
    id: 'tʃ', arpabet: 'CH', type: 'consonant', name: 'ch as in chair',
    voice: 'voiceless', place: 'post-alveolar', manner: 'affricate',
    deva: 'च', key: 'chair', examples: ['chair', 'teacher', 'watch', 'nature'],
    spellings: ['ch', 'tch', 't (in -ture)', 'c (in cello)'],
    how: [
      'Start as if for /t/ but a little further back, tongue blade against the ridge.',
      'Release the air slowly into a /ʃ/ ("sh") sound instead of a clean pop.',
      'It is one single sound: t + sh fused together.',
      'Voice OFF.',
    ],
    feel: 'A sneeze-like "ch-oo". Lips push slightly forward and round.',
    trap: {
      substitute: 'च without lip rounding',
      why: 'Hindi च is close but flatter — the English sound has noticeably pushed-forward, rounded lips.',
      fix: 'Push your lips forward as you say it, as if about to whistle. That rounding is what makes it sound English.',
    },
    minimalPairs: [['chair', 'share'], ['catch', 'cash'], ['chin', 'gin']],
    difficulty: 2,
  },
  {
    id: 'dʒ', arpabet: 'JH', type: 'consonant', name: 'j as in jump',
    voice: 'voiced', place: 'post-alveolar', manner: 'affricate',
    deva: 'ज', key: 'jump', examples: ['jump', 'age', 'bridge', 'soldier'],
    spellings: ['j', 'g (before e/i/y)', 'dge', 'di', 'gg'],
    how: [
      'Tongue blade to the ridge, slightly back from the /d/ position.',
      'Voice ON, then release slowly into a /ʒ/ buzz.',
      'Lips pushed forward and rounded.',
    ],
    feel: 'The voiced twin of "ch". Throat buzzes throughout.',
    trap: {
      substitute: 'ज़ /z/ or a flat ज',
      why: 'Speakers sometimes swap /dʒ/ and /z/ — "jealous" for "zealous" — and often drop the lip rounding.',
      fix: 'Your tongue must TOUCH the ridge first. If air flows continuously without a stop, you produced /z/, not /dʒ/.',
    },
    minimalPairs: [['jump', 'chump'], ['age', 'H'], ['joke', 'choke']],
    difficulty: 2,
  },

  // ── FRICATIVES ──────────────────────────────────────────────
  {
    id: 'f', arpabet: 'F', type: 'consonant', name: 'f as in fan',
    voice: 'voiceless', place: 'labiodental', manner: 'fricative',
    deva: 'फ़', key: 'fan', examples: ['fan', 'coffee', 'laugh', 'phone'],
    spellings: ['f', 'ff', 'ph', 'gh'],
    how: [
      'Rest your upper front teeth lightly on your lower lip.',
      'Blow air through the narrow gap — a continuous hissing.',
      'Voice OFF. You can hold this sound for as long as your breath lasts.',
    ],
    feel: 'Teeth touching lip. If your two lips touch each other instead, you made फ, not /f/.',
    trap: {
      substitute: 'फ (aspirated p)',
      why: 'Hindi फ is a lip-to-lip aspirated stop, a puff of air. English /f/ is teeth-on-lip friction that can be held continuously.',
      fix: 'Try to hold the sound for three seconds: "ffffff". If it cuts off instantly, you used फ. The correct sound never stops.',
    },
    minimalPairs: [['fan', 'van'], ['fine', 'vine'], ['leaf', 'leave']],
    difficulty: 3,
  },
  {
    id: 'v', arpabet: 'V', type: 'consonant', name: 'v as in van',
    voice: 'voiced', place: 'labiodental', manner: 'fricative',
    deva: 'व़', devaNote: 'Plain व is used for BOTH v and w in Hindi — that is exactly why the two get confused.',
    key: 'van', examples: ['van', 'seven', 'love', 'of'],
    spellings: ['v', 'vv', 'f (in "of")'],
    how: [
      'Upper front teeth rest on the lower lip — the same position as /f/.',
      'Turn the voice ON. You should feel a buzzing tickle in the lip.',
      'The two lips NEVER touch each other.',
    ],
    feel: 'Lower lip vibrates against the teeth. Hold it: "vvvvv".',
    trap: {
      substitute: 'व /w/ or /ʋ/',
      why: 'Hindi has one letter व covering the /v/ and /w/ space, so "vine" and "wine", "vest" and "west" collapse together. This is the number one intelligibility problem for Indian speakers of English.',
      fix: 'For /v/ the TEETH must touch the LIP. Physically place your teeth on your lip before saying the word. If your lips are rounded and not touching your teeth, you said /w/.',
    },
    minimalPairs: [['van', 'ban'], ['vine', 'wine'], ['vest', 'west'], ['very', 'wary']],
    difficulty: 5,
  },
  {
    id: 'θ', arpabet: 'TH', type: 'consonant', name: 'th as in think (voiceless)',
    voice: 'voiceless', place: 'dental', manner: 'fricative',
    deva: 'थ़', devaNote: 'No true Devanagari equivalent. थ is an aspirated stop — a different sound entirely.',
    key: 'think', examples: ['think', 'bath', 'three', 'nothing', 'month'],
    spellings: ['th'],
    how: [
      'Put the TIP of your tongue lightly BETWEEN your upper and lower front teeth. It should stick out slightly — you can see it in a mirror.',
      'Blow air over the tongue continuously. Do not stop the air.',
      'Voice OFF — no buzz in the throat.',
      'Keep it gentle. The tongue is not pressed hard.',
    ],
    feel: 'You should feel cool air passing over the top of your tongue. In a mirror you should SEE the tongue tip between the teeth.',
    mirror: 'Tongue tip visible between the teeth.',
    trap: {
      substitute: 'थ (aspirated t) or स /s/',
      why: 'Hindi थ is a stop made behind the teeth with a puff; English /θ/ is continuous friction with the tongue between the teeth. Saying "थिंक" for "think" is the classic substitution.',
      fix: 'Bite your tongue tip very gently, then blow. If your tongue is behind your teeth, the sound is wrong. It MUST protrude.',
    },
    minimalPairs: [['think', 'sink'], ['thin', 'tin'], ['thought', 'taught'], ['three', 'tree'], ['bath', 'bat']],
    difficulty: 5,
  },
  {
    id: 'ð', arpabet: 'DH', type: 'consonant', name: 'th as in this (voiced)',
    voice: 'voiced', place: 'dental', manner: 'fricative',
    deva: 'द़', devaNote: 'No true Devanagari equivalent. द is a stop; this sound is continuous friction.',
    key: 'this', examples: ['this', 'mother', 'breathe', 'they', 'weather'],
    spellings: ['th'],
    how: [
      'Tongue tip lightly between the front teeth, exactly as for "think".',
      'Turn the voice ON — the throat buzzes and the tongue tickles.',
      'Air keeps flowing. It is a continuous sound, not a tap.',
    ],
    feel: 'Tongue tip vibrating between the teeth. Hold it: "ththth".',
    mirror: 'Tongue tip visible between the teeth, throat humming.',
    trap: {
      substitute: 'द (dental d)',
      why: '"This" becomes "dis", "mother" becomes "madar". Hindi द is a stop — the air is blocked. English /ð/ never blocks the air.',
      fix: 'If you can hold the sound and keep humming ("ðððð"), it is right. If it stops instantly, you produced द.',
    },
    minimalPairs: [['this', 'dis'], ['they', 'day'], ['breathe', 'breed'], ['other', 'udder']],
    difficulty: 5,
  },
  {
    id: 's', arpabet: 'S', type: 'consonant', name: 's as in sun',
    voice: 'voiceless', place: 'alveolar', manner: 'fricative',
    deva: 'स', key: 'sun', examples: ['sun', 'city', 'pass', 'science'],
    spellings: ['s', 'ss', 'c (before e/i/y)', 'sc', 'ps'],
    how: [
      'Tongue tip close to (not touching) the ridge behind the upper teeth.',
      'Teeth almost closed, leaving a narrow channel.',
      'Push air down the centre of the tongue — a sharp hiss.',
      'Voice OFF.',
    ],
    feel: 'A thin, high-pitched hiss like a leaking tyre.',
    trap: {
      substitute: 'श before consonants, or इस्- inserted before initial clusters',
      why: 'Many speakers add a vowel before initial "s" clusters — "school" → "इस्कूल", "station" → "इस्टेशन". English never does this.',
      fix: 'Begin the word ON the /s/. Practise holding a long "ssss" and then attaching the rest: "sssss-kool", "sssss-tay-shn". Never let a vowel appear before the s.',
    },
    minimalPairs: [['sun', 'shun'], ['sip', 'zip'], ['see', 'she']],
    difficulty: 3,
  },
  {
    id: 'z', arpabet: 'Z', type: 'consonant', name: 'z as in zoo',
    voice: 'voiced', place: 'alveolar', manner: 'fricative',
    deva: 'ज़', key: 'zoo', examples: ['zoo', 'busy', 'is', 'rose', 'was'],
    spellings: ['z', 'zz', 's (very often!)', 'x'],
    how: [
      'Same tongue position as /s/ — tip near the ridge, narrow channel.',
      'Voice ON. The hiss becomes a buzz.',
    ],
    feel: 'Say a long "sssss" then switch on your voice without moving your tongue: "sssszzzz".',
    trap: {
      substitute: 'स /s/ or ज /dʒ/',
      why: 'Two problems. First, letter "s" is pronounced /z/ far more often than learners expect — is, was, has, these, rose, busy, easy are all /z/. Second, /z/ and /dʒ/ get swapped ("zero" → "jero").',
      fix: 'Remember: a final "s" after a vowel or voiced consonant is /z/ — dogs, runs, plays. And for /z/ the tongue never touches the ridge; if it touches, you made ज.',
    },
    minimalPairs: [['zoo', 'Sue'], ['zip', 'sip'], ['rise', 'rice'], ['zone', 'Joan']],
    difficulty: 4,
  },
  {
    id: 'ʃ', arpabet: 'SH', type: 'consonant', name: 'sh as in ship',
    voice: 'voiceless', place: 'post-alveolar', manner: 'fricative',
    deva: 'श', key: 'ship', examples: ['ship', 'nation', 'sure', 'ocean', 'machine'],
    spellings: ['sh', 'ti (in -tion)', 'ci', 'ssi', 'ch', 's (in sugar)'],
    how: [
      'Pull the tongue slightly back from the /s/ position — the blade approaches the area just behind the ridge.',
      'Push the lips forward and round them.',
      'Blow air over a wider channel — a lower, softer hiss than /s/.',
    ],
    feel: 'The "quiet!" sound. Lips clearly pushed forward.',
    trap: {
      substitute: 'स /s/ in some regions, or ष',
      why: 'Mainly a spelling problem: -tion, -cian, -cial, -sure and "sugar" all contain /ʃ/ but no letters "sh".',
      fix: 'Learn the spellings, and keep the lips rounded. /s/ has flat lips, /ʃ/ has forward lips.',
    },
    minimalPairs: [['ship', 'sip'], ['she', 'see'], ['cash', 'cast']],
    difficulty: 2,
  },
  {
    id: 'ʒ', arpabet: 'ZH', type: 'consonant', name: 's as in measure',
    voice: 'voiced', place: 'post-alveolar', manner: 'fricative',
    deva: 'झ़', devaNote: 'Rare in Hindi; closest is the ज़ of Persian/Urdu loanwords.',
    key: 'measure', examples: ['measure', 'vision', 'usual', 'garage', 'television'],
    spellings: ['si', 'su', 'ge', 'z'],
    how: [
      'Same position as "sh" — tongue back, lips rounded.',
      'Turn the voice ON.',
      'A soft buzzing, like a bee behind the teeth.',
    ],
    feel: 'The voiced twin of "sh". Never starts an ordinary English word.',
    trap: {
      substitute: 'ज /dʒ/',
      why: '"Measure" becomes "may-jer", "vision" becomes "vi-jan". The tongue is touching when it should not.',
      fix: 'Air must flow continuously. If the tongue makes contact and the air stops even briefly, you produced /dʒ/.',
    },
    minimalPairs: [['measure', 'major'], ['vision', 'pigeon']],
    difficulty: 4,
  },
  {
    id: 'h', arpabet: 'HH', type: 'consonant', name: 'h as in hat',
    voice: 'voiceless', place: 'glottal', manner: 'fricative',
    deva: 'ह', key: 'hat', examples: ['hat', 'behind', 'whole', 'ahead'],
    spellings: ['h', 'wh (in who)'],
    how: [
      'Simply breathe out through an open mouth while shaping the following vowel.',
      'No tongue or lip contact anywhere.',
    ],
    feel: 'Like fogging a mirror.',
    trap: {
      substitute: 'dropped, or a heavy ह',
      why: 'English /h/ is much lighter than Hindi ह, and it is silent in "hour", "honest", "heir", "honour".',
      fix: 'Keep it a soft breath. And memorise the silent-h words.',
    },
    minimalPairs: [['hat', 'at'], ['hair', 'air'], ['heart', 'art']],
    difficulty: 1,
  },

  // ── NASALS ──────────────────────────────────────────────────
  {
    id: 'm', arpabet: 'M', type: 'consonant', name: 'm as in man',
    voice: 'voiced', place: 'bilabial', manner: 'nasal',
    deva: 'म', key: 'man', examples: ['man', 'summer', 'come', 'rhythm'],
    spellings: ['m', 'mm', 'mb', 'mn'],
    how: [
      'Close both lips.',
      'Let the voiced air escape through the NOSE.',
      'Hold it — "mmmm".',
    ],
    feel: 'Pinch your nose while humming "mmm". The sound should stop.',
    trap: { substitute: 'none — this sound transfers well', why: 'Identical to Hindi म.', fix: 'Only watch the silent "b" in climb, comb, thumb, lamb.' },
    minimalPairs: [['man', 'ban'], ['some', 'sun']],
    difficulty: 1,
  },
  {
    id: 'n', arpabet: 'N', type: 'consonant', name: 'n as in no',
    voice: 'voiced', place: 'alveolar', manner: 'nasal',
    deva: 'न', key: 'no', examples: ['no', 'dinner', 'sun', 'knee'],
    spellings: ['n', 'nn', 'kn', 'gn', 'pn'],
    how: [
      'Tongue tip on the ridge behind the upper front teeth — forward, not curled.',
      'Voiced air escapes through the nose.',
    ],
    feel: 'Hold "nnnn" and pinch your nose — the sound stops.',
    trap: {
      substitute: 'ण (retroflex n) or nasalised vowel',
      why: 'Retroflex ण shifts the sound back; and a nasal before a consonant is sometimes swallowed into the vowel.',
      fix: 'Keep the tongue tip forward, and make sure the /n/ is actually pronounced in words like "want", "front", "point".',
    },
    minimalPairs: [['no', 'mo'], ['sun', 'sum'], ['ten', 'tem']],
    difficulty: 2,
  },
  {
    id: 'ŋ', arpabet: 'NG', type: 'consonant', name: 'ng as in sing',
    voice: 'voiced', place: 'velar', manner: 'nasal',
    deva: 'ंग़', devaNote: 'Written ङ, but usually shown as the anusvara ं before क/ग.',
    key: 'sing', examples: ['sing', 'thing', 'long', 'finger', 'bank'],
    spellings: ['ng', 'n (before k/g)'],
    how: [
      'Raise the BACK of the tongue to the soft palate, as for /ɡ/.',
      'Let the voiced air out through the nose instead of releasing.',
      'Critically: do NOT add a /ɡ/ at the end.',
    ],
    feel: 'Say "sing" and hold the last sound. Your mouth stays sealed at the back and nothing pops.',
    trap: {
      substitute: 'ंग with an audible g',
      why: '"Singing" becomes "sing-ging", "long" becomes "long-g". Hindi spelling habits attach a hard ग.',
      fix: 'End the word with the tongue still touching the soft palate. Never release it. In "singer" there is no /ɡ/ at all — but in "finger" and "hungry" there genuinely is one.',
    },
    minimalPairs: [['sing', 'sin'], ['thing', 'thin'], ['ban', 'bang']],
    difficulty: 3,
  },

  // ── APPROXIMANTS & LIQUIDS ──────────────────────────────────
  {
    id: 'l', arpabet: 'L', type: 'consonant', name: 'l as in leg',
    voice: 'voiced', place: 'alveolar', manner: 'lateral',
    deva: 'ल', key: 'leg', examples: ['leg', 'yellow', 'ball', 'little'],
    spellings: ['l', 'll'],
    how: [
      'Touch the tongue TIP to the ridge behind the upper front teeth.',
      'Let the voiced air flow around the SIDES of the tongue.',
      'Before a vowel this is "clear L" — bright and forward (leg, light).',
      'After a vowel it is "dark L" — the back of the tongue also lifts, giving a hollow "ul" quality (ball, milk, full).',
    ],
    feel: 'Breathe in while holding "l" — you will feel cold air along both sides of your tongue.',
    trap: {
      substitute: 'clear ल everywhere',
      why: 'Hindi has only clear ल. Using it at the end of words makes "ball" and "milk" sound thin and non-native.',
      fix: 'For dark L, pull the back of your tongue up and back as if starting to say "oo". "Ball" is close to "baawl", "milk" close to "miwlk".',
    },
    minimalPairs: [['leg', 'reg'], ['light', 'right'], ['collect', 'correct']],
    difficulty: 3,
  },
  {
    id: 'r', arpabet: 'R', type: 'consonant', name: 'r as in red',
    voice: 'voiced', place: 'post-alveolar', manner: 'approximant',
    deva: 'ऱ', devaNote: 'Hindi र is a tap; English /r/ never taps.',
    key: 'red', examples: ['red', 'around', 'try', 'write'],
    spellings: ['r', 'rr', 'wr', 'rh'],
    how: [
      'Curl or bunch the tongue so the tip points up toward the roof of the mouth — WITHOUT touching anything.',
      'Round your lips slightly.',
      'Voice ON. The sound is smooth and continuous.',
      'The tongue must not tap, flap or trill.',
    ],
    feel: 'Say "er" and hold it, then open into the vowel. If you hear a tap, you produced Hindi र.',
    trap: {
      substitute: 'र (alveolar tap/trill)',
      why: 'The rolled or tapped र is the second most audible marker of an Indian accent after retroflex /t/.',
      fix: 'Freeze the tongue. No contact at all. Practise "errrr-ed" slowly, keeping the tongue completely still and floating.',
    },
    note: 'American English pronounces /r/ everywhere (car, park, mother). British RP drops it unless a vowel follows — "car" is /kɑː/. Pick one accent and be consistent.',
    minimalPairs: [['red', 'led'], ['right', 'light'], ['rice', 'lice'], ['pray', 'play']],
    difficulty: 5,
  },
  {
    id: 'j', arpabet: 'Y', type: 'consonant', name: 'y as in yes',
    voice: 'voiced', place: 'palatal', manner: 'approximant',
    deva: 'य', key: 'yes', examples: ['yes', 'yellow', 'beauty', 'union', 'music'],
    spellings: ['y', 'i', 'u (as in "use")', 'eu', 'ew'],
    how: [
      'Raise the middle of the tongue toward the hard palate, close to the /i/ position.',
      'Glide immediately into the following vowel.',
    ],
    feel: 'A very short "ee" that slides straight into the next sound.',
    trap: {
      substitute: 'missing in "u" words',
      why: 'Many words spelled with "u" hide a /j/: music /ˈmjuːzɪk/, computer /kəmˈpjuːtər/, beautiful /ˈbjuːtɪfəl/, uniform, university.',
      fix: 'Say "myoo", "pyoo", "byoo" — not "moo", "poo", "boo".',
    },
    minimalPairs: [['yes', 'jess'], ['year', 'ear']],
    difficulty: 2,
  },
  {
    id: 'w', arpabet: 'W', type: 'consonant', name: 'w as in we',
    voice: 'voiced', place: 'labial-velar', manner: 'approximant',
    deva: 'व', devaNote: 'Same letter as /v/ in Hindi — the root of the v/w confusion.',
    key: 'we', examples: ['we', 'water', 'quick', 'one', 'language'],
    spellings: ['w', 'wh', 'u (in qu, gu)', 'o (in one)'],
    how: [
      'Round your lips tightly into a small circle, as if blowing out a candle.',
      'Raise the back of the tongue, as for "oo".',
      'Glide into the following vowel.',
      'Your teeth must NOT touch your lip at any point.',
    ],
    feel: 'Start from a strong "oo" shape and move. Lips do the work, teeth stay away.',
    mirror: 'Lips form a small tight circle. If you see teeth on lip, you said /v/.',
    trap: {
      substitute: 'व /v/',
      why: 'Hindi व covers both sounds, so "west" and "vest", "wine" and "vine" merge. Native listeners hear a different word, not an accent.',
      fix: 'Exaggerate the lip rounding. Put a finger vertically against your lips: for /w/ the lips should push out and touch your finger; for /v/ they should not.',
    },
    minimalPairs: [['we', 'V'], ['wine', 'vine'], ['west', 'vest'], ['worse', 'verse']],
    difficulty: 5,
  },
];

export const VOWELS = [
  // ── SHORT / LONG PAIRS ──────────────────────────────────────
  {
    id: 'i', arpabet: 'IY', type: 'vowel', name: 'long ee as in see',
    length: 'long', rounding: 'unrounded', height: 'close', backness: 'front',
    deva: 'ई', devaMatra: 'ी', rp: 'iː',
    key: 'see', examples: ['see', 'eat', 'machine', 'people', 'key'],
    spellings: ['ee', 'ea', 'e_e', 'ie', 'ei', 'i (in machine)', 'y (in city)'],
    how: [
      'Spread your lips wide, as in a smile.',
      'Push the front of your tongue high and forward, close to the roof of the mouth.',
      'Hold it long — this is a LONG vowel.',
      'The jaw is nearly closed.',
    ],
    feel: 'A wide smile. Like Hindi ई in "नीला".',
    trap: {
      substitute: 'confused with /ɪ/',
      why: 'The difference between "sheep" /i/ and "ship" /ɪ/ is not just length — the tongue position and lip spread are different too.',
      fix: 'For /i/: smile hard, tongue high and forward, hold it. For /ɪ/: relax everything, make it short.',
    },
    minimalPairs: [['seat', 'sit'], ['sheep', 'ship'], ['beat', 'bit'], ['feel', 'fill']],
    difficulty: 2,
  },
  {
    id: 'ɪ', arpabet: 'IH', type: 'vowel', name: 'short i as in sit',
    length: 'short', rounding: 'unrounded', height: 'near-close', backness: 'near-front',
    deva: 'इ', devaMatra: 'ि',
    key: 'sit', examples: ['sit', 'big', 'women', 'busy', 'build'],
    spellings: ['i', 'y', 'e (in pretty)', 'u (in busy)', 'ui (in build)'],
    how: [
      'Relax the lips — no smile.',
      'Tongue high but pulled slightly back and DOWN from the /i/ position.',
      'Very short and loose. Do not hold it.',
      'The muscles should feel lazy.',
    ],
    feel: 'Halfway between Hindi इ and ए, said quickly and loosely.',
    trap: {
      substitute: 'ई /i/',
      why: 'Using the long tense vowel makes "ship" sound like "sheep", "bit" like "beat", "live" like "leave".',
      fix: 'Shorten it and RELAX. Say "ee" then let all the tension out of your mouth — that slack sound is /ɪ/.',
    },
    minimalPairs: [['sit', 'seat'], ['ship', 'sheep'], ['bin', 'bean'], ['live', 'leave']],
    difficulty: 5,
  },
  {
    id: 'eɪ', arpabet: 'EY', type: 'vowel', name: 'long a as in day',
    length: 'diphthong', rounding: 'unrounded',
    deva: 'ए', devaMatra: 'े',
    key: 'day', examples: ['day', 'make', 'rain', 'eight', 'great'],
    spellings: ['a_e', 'ai', 'ay', 'ei', 'eigh', 'ea (in great)'],
    how: [
      'Start with the tongue mid-front, mouth slightly open — the "e" of Hindi "एक".',
      'Glide upward and forward toward "ee".',
      'It is a MOVING sound: e → i. Your jaw closes slightly as you say it.',
    ],
    feel: 'Two sounds in one. Say "ay" slowly and you will hear "eh-ee".',
    trap: {
      substitute: 'flat ए',
      why: 'Hindi ए is a single steady vowel. English /eɪ/ moves. "Day" said as a flat डे sounds clipped and Indian.',
      fix: 'Add the glide: दे-इ. Let the sound travel upward toward "ee" at the end.',
    },
    minimalPairs: [['day', 'die'], ['late', 'let'], ['pain', 'pen']],
    difficulty: 3,
  },
  {
    id: 'ɛ', arpabet: 'EH', type: 'vowel', name: 'short e as in bed',
    length: 'short', rounding: 'unrounded', height: 'open-mid', backness: 'front',
    deva: 'ए', devaMatra: 'े',
    key: 'bed', examples: ['bed', 'said', 'friend', 'many', 'head'],
    spellings: ['e', 'ea (in head)', 'ai (in said)', 'ie (in friend)', 'a (in many)'],
    how: [
      'Open the mouth a little more than for /ɪ/.',
      'Tongue mid-height, forward.',
      'Short and crisp.',
    ],
    feel: 'Like Hindi ए but with the mouth slightly more open and the sound cut short.',
    trap: {
      substitute: 'ऐ /æ/',
      why: '"Bed" and "bad", "men" and "man", "pen" and "pan" get merged.',
      fix: 'For /ɛ/ the jaw is only slightly open. For /æ/ it drops much further. Put a finger between your teeth: /æ/ should push it down noticeably more.',
    },
    minimalPairs: [['bed', 'bad'], ['men', 'man'], ['pen', 'pan'], ['said', 'sad']],
    difficulty: 4,
  },
  {
    id: 'æ', arpabet: 'AE', type: 'vowel', name: 'short a as in cat',
    length: 'short', rounding: 'unrounded', height: 'near-open', backness: 'front',
    deva: 'ऐ', devaMatra: 'ै',
    key: 'cat', examples: ['cat', 'hand', 'apple', 'bad', 'man'],
    spellings: ['a'],
    how: [
      'Drop your jaw wide open.',
      'Push the tongue forward and low, tip behind the bottom teeth.',
      'Spread the lips slightly — almost a grimace.',
      'This vowel is longer than it looks; let it stretch a little.',
    ],
    feel: 'Like Hindi ऐ in "है" but more open, with the jaw dropped further.',
    trap: {
      substitute: 'आ /ɑ/ or ए /ɛ/',
      why: '"Cat" said with आ becomes "cot"; said with ए it becomes something near "ket".',
      fix: 'Jaw DOWN and tongue FORWARD at the same time. Most learners get one but not the other.',
    },
    minimalPairs: [['cat', 'cot'], ['bad', 'bed'], ['hat', 'hut'], ['man', 'men']],
    difficulty: 4,
  },
  {
    id: 'ɑ', arpabet: 'AA', type: 'vowel', name: 'broad a as in father',
    length: 'long', rounding: 'unrounded', height: 'open', backness: 'back',
    deva: 'आ', devaMatra: 'ा', rp: 'ɑː',
    key: 'father', examples: ['father', 'car', 'hot', 'palm', 'calm'],
    spellings: ['a', 'o (American "hot")', 'al', 'ar'],
    how: [
      'Open the mouth wide and relax completely.',
      'Tongue low and pulled BACK.',
      'Lips neutral, not rounded.',
      'Long and open — this is the sound a doctor asks for.',
    ],
    feel: 'Exactly Hindi आ. One of the easy ones.',
    trap: {
      substitute: 'rarely a problem',
      why: 'Transfers well from Hindi आ.',
      fix: 'Note that American English uses this vowel for "hot, top, lock" where British uses the rounded /ɒ/.',
    },
    minimalPairs: [['cot', 'cat'], ['heart', 'hat']],
    difficulty: 1,
  },
  {
    id: 'ɔ', arpabet: 'AO', type: 'vowel', name: 'aw as in law',
    length: 'long', rounding: 'rounded', height: 'open-mid', backness: 'back',
    deva: 'ऑ', devaMatra: 'ॉ', rp: 'ɔː',
    key: 'law', examples: ['law', 'call', 'bought', 'door', 'talk', 'water'],
    spellings: ['aw', 'au', 'ough', 'augh', 'al', 'or', 'oor'],
    how: [
      'Round your lips into an oval.',
      'Tongue low and back, but higher than for /ɑ/.',
      'Long, with the rounding held throughout.',
    ],
    feel: 'Like Hindi ऑ in "डॉक्टर". Lips definitely rounded.',
    trap: {
      substitute: 'ओ /oʊ/',
      why: '"Law" becomes "low", "caught" becomes "coat", "ball" becomes "bowl".',
      fix: '/ɔ/ is a single steady open sound with the mouth wide. /oʊ/ closes and glides to "oo". Keep /ɔ/ open and unmoving.',
    },
    minimalPairs: [['law', 'low'], ['caught', 'coat'], ['ball', 'bowl'], ['bought', 'boat']],
    difficulty: 4,
  },
  {
    id: 'oʊ', arpabet: 'OW', type: 'vowel', name: 'long o as in go',
    length: 'diphthong', rounding: 'rounded', rp: 'əʊ',
    deva: 'ओ', devaMatra: 'ो',
    key: 'go', examples: ['go', 'boat', 'know', 'road', 'though'],
    spellings: ['o_e', 'oa', 'ow', 'oe', 'ough'],
    how: [
      'Start with lips loosely rounded, tongue mid-back.',
      'Glide toward "oo", tightening the lip rounding as you go.',
      'A MOVING sound: o → u.',
    ],
    feel: 'Say "oh" slowly: you should hear "aw-oo" and feel the lips close in.',
    trap: {
      substitute: 'flat ओ',
      why: 'Hindi ओ is steady. English /oʊ/ travels, and without the glide "go" sounds clipped.',
      fix: 'Finish with the lips tighter than you started. British RP starts even further forward, closer to "uh-oo".',
    },
    minimalPairs: [['go', 'gaw'], ['coat', 'caught'], ['boat', 'bought']],
    difficulty: 3,
  },
  {
    id: 'ʊ', arpabet: 'UH', type: 'vowel', name: 'short u as in book',
    length: 'short', rounding: 'rounded', height: 'near-close', backness: 'near-back',
    deva: 'उ', devaMatra: 'ु',
    key: 'book', examples: ['book', 'put', 'could', 'woman', 'full'],
    spellings: ['oo', 'u', 'ou (in could)', 'o (in woman)'],
    how: [
      'Round the lips loosely — much less than for "oo".',
      'Tongue high-back but relaxed.',
      'Very short and lax.',
    ],
    feel: 'Like Hindi उ, short and lazy.',
    trap: {
      substitute: 'ऊ /u/',
      why: '"Full" becomes "fool", "pull" becomes "pool".',
      fix: 'Shorten it and loosen the lips. /ʊ/ is relaxed; /u/ is tense and pushed forward.',
    },
    minimalPairs: [['full', 'fool'], ['pull', 'pool'], ['look', 'Luke']],
    difficulty: 4,
  },
  {
    id: 'u', arpabet: 'UW', type: 'vowel', name: 'long oo as in food',
    length: 'long', rounding: 'rounded', height: 'close', backness: 'back',
    deva: 'ऊ', devaMatra: 'ू', rp: 'uː',
    key: 'food', examples: ['food', 'blue', 'two', 'move', 'shoe'],
    spellings: ['oo', 'u_e', 'ue', 'ew', 'o (in move)', 'ou (in soup)'],
    how: [
      'Push the lips forward into a tight small circle.',
      'Tongue high and back.',
      'Long and tense — hold it.',
    ],
    feel: 'Exactly Hindi ऊ. Lips pushed right forward.',
    trap: {
      substitute: 'missing /j/ glide',
      why: 'After some consonants English inserts /j/: music /mjuː/, few /fjuː/, cute /kjuːt/, uniform /ˈjuːnɪfɔːrm/.',
      fix: 'Learn which words take "yoo" and which take plain "oo": "cute" is kyoot, but "cool" is kool.',
    },
    minimalPairs: [['food', 'foot'], ['pool', 'pull']],
    difficulty: 2,
  },
  {
    id: 'ʌ', arpabet: 'AH', type: 'vowel', name: 'short u as in cup',
    length: 'short', rounding: 'unrounded', height: 'open-mid', backness: 'central',
    deva: 'अ', devaMatra: '',
    key: 'cup', examples: ['cup', 'love', 'blood', 'come', 'young', 'enough'],
    spellings: ['u', 'o (in love, come)', 'ou (in young)', 'oo (in blood)'],
    how: [
      'Open the mouth about halfway.',
      'Tongue central and low-ish, completely relaxed.',
      'Lips neutral — NOT rounded.',
      'Short and punchy.',
    ],
    feel: 'The Hindi inherent अ, but with the mouth more open. Like a small grunt.',
    trap: {
      substitute: 'आ /ɑ/ or ऑ',
      why: '"Cup" becomes "cop", "but" becomes "bot". Also the spelling misleads: love, come, month, money, other all use /ʌ/, not /o/.',
      fix: 'Keep the lips completely UNROUNDED and the sound short. If your lips move, it is wrong.',
    },
    minimalPairs: [['cup', 'cop'], ['but', 'bought'], ['luck', 'lock'], ['hut', 'hot']],
    difficulty: 4,
  },
  {
    id: 'ə', arpabet: 'AX', type: 'vowel', name: 'schwa — the lazy vowel',
    length: 'reduced', rounding: 'unrounded', height: 'mid', backness: 'central',
    deva: 'अ', devaMatra: '',
    key: 'about', examples: ['about', 'sofa', 'problem', 'support', 'the', 'banana'],
    spellings: ['any vowel letter in an UNSTRESSED syllable'],
    how: [
      'Relax your mouth completely. Do nothing.',
      'Let a small neutral sound out — "uh".',
      'It is the shortest, weakest sound in English.',
      'It only ever occurs in UNSTRESSED syllables.',
    ],
    feel: 'The sound you make when you pause to think: "uh…". No muscle effort at all.',
    trap: {
      substitute: 'the full spelled vowel',
      why: 'This is the biggest rhythm problem for Indian speakers. English reduces unstressed vowels to schwa; Hindi gives every syllable its full value. Saying "CHOK-o-LATE" instead of "CHOK-lət", or "sup-PORT" with a full "u", is what makes speech sound syllable-timed rather than English.',
      fix: 'Find the stressed syllable, say it strongly and clearly, then make EVERY other vowel lazy and short. "Banana" is not बनाना — it is bə-NA-nə.',
    },
    minimalPairs: [['about', 'a-bout (full a)'], ['photograph', 'photography']],
    difficulty: 5,
    critical: true,
  },
  {
    id: 'ɝ', arpabet: 'ER', type: 'vowel', name: 'er as in bird',
    length: 'long', rounding: 'slightly rounded', rp: 'ɜː',
    deva: 'अर', devaMatra: 'र',
    key: 'bird', examples: ['bird', 'her', 'turn', 'learn', 'work', 'first'],
    spellings: ['er', 'ir', 'ur', 'ear', 'or (after w)'],
    how: [
      'Bunch or curl the tongue in the middle of the mouth, tip pointing up but touching nothing.',
      'Voice ON, lips slightly rounded.',
      'In American English the r-colour runs through the whole vowel.',
      'In British RP there is no r at all — it is a long, pure "ur" sound.',
    ],
    feel: 'The sound of a growl. American: "burrrd". British: "buuud".',
    trap: {
      substitute: 'अर with a tapped र',
      why: 'Tapping the र breaks the vowel into two pieces and sounds strongly Indian.',
      fix: 'One continuous sound with no tongue contact. Do not say "ba-rd" — say a single "brrd".',
    },
    minimalPairs: [['bird', 'bed'], ['work', 'walk'], ['first', 'fast']],
    difficulty: 5,
  },
  {
    id: 'aɪ', arpabet: 'AY', type: 'vowel', name: 'long i as in my',
    length: 'diphthong', rounding: 'unrounded',
    deva: 'आइ', devaMatra: 'ाइ',
    key: 'my', examples: ['my', 'time', 'light', 'buy', 'height', 'eye'],
    spellings: ['i_e', 'y', 'igh', 'ie', 'uy', 'ei (in height)'],
    how: [
      'Start with the mouth open and the tongue low, as for /ɑ/.',
      'Glide up and forward toward "ee".',
      'The jaw visibly closes during the sound.',
    ],
    feel: 'Say "aah-ee" quickly and smoothly. Like Hindi आइ in "आइस".',
    trap: {
      substitute: 'ऐ (flat)',
      why: 'Compressing it into a single ऐ removes the glide and shortens the word.',
      fix: 'Make sure the sound MOVES. Start wide, finish narrow.',
    },
    minimalPairs: [['my', 'may'], ['light', 'late'], ['time', 'tame']],
    difficulty: 2,
  },
  {
    id: 'aʊ', arpabet: 'AW', type: 'vowel', name: 'ow as in now',
    length: 'diphthong', rounding: 'rounds at the end',
    deva: 'आउ', devaMatra: 'ाउ',
    key: 'now', examples: ['now', 'house', 'down', 'about', 'loud'],
    spellings: ['ow', 'ou'],
    how: [
      'Start open and low, as for /ɑ/.',
      'Glide back and up toward "oo", rounding the lips as you go.',
    ],
    feel: 'Like Hindi आउ. Lips start neutral and finish rounded.',
    trap: {
      substitute: 'ओ',
      why: '"House" becomes "hose", "now" becomes "no".',
      fix: 'START with the mouth wide open. The most common error is beginning too closed.',
    },
    minimalPairs: [['now', 'no'], ['house', 'hose'], ['loud', 'load']],
    difficulty: 3,
  },
  {
    id: 'ɔɪ', arpabet: 'OY', type: 'vowel', name: 'oy as in boy',
    length: 'diphthong', rounding: 'starts rounded',
    deva: 'ऑइ', devaMatra: 'ॉइ',
    key: 'boy', examples: ['boy', 'coin', 'noise', 'enjoy', 'voice'],
    spellings: ['oi', 'oy'],
    how: [
      'Start with rounded lips at the /ɔ/ position.',
      'Glide forward and up toward "ee", spreading the lips.',
    ],
    feel: 'Say "aw-ee". Lips move from round to spread.',
    trap: {
      substitute: 'ऑय with a hard य',
      why: 'Adding a consonantal य breaks the smooth glide.',
      fix: 'It is one continuous movement, not two separate sounds.',
    },
    minimalPairs: [['boy', 'bow'], ['coin', 'cone'], ['voice', 'vice']],
    difficulty: 2,
  },
];

export const PHONEMES = [...CONSONANTS, ...VOWELS];

export const PHONEME_BY_ID = PHONEMES.reduce((acc, p) => {
  acc[p.id] = p;
  return acc;
}, {});

export function getPhoneme(id) {
  return PHONEME_BY_ID[id] || null;
}

// The sounds that cause the most trouble for Hindi / Indian-English
// speakers, in priority order. Drives the "focus areas" of the trainer.
export const PRIORITY_SOUNDS = ['v', 'w', 'θ', 'ð', 'ə', 'r', 't', 'd', 'ɪ', 'z', 'æ', 'ɛ', 'ʌ', 'ɔ', 'ŋ', 'ʊ', 'ɝ', 'l', 'f', 'ʒ'];

// Articulatory feature vectors — used by the alignment engine to decide how
// "close" two sounds are when a learner substitutes one for another.
export const FEATURES = {};
for (const c of CONSONANTS) {
  FEATURES[c.id] = {
    type: 'C',
    voice: c.voice === 'voiced' ? 1 : 0,
    place: c.place,
    manner: c.manner,
  };
}
for (const v of VOWELS) {
  FEATURES[v.id] = {
    type: 'V',
    length: v.length,
    rounding: (v.rounding || '').includes('rounded') && !(v.rounding || '').includes('unrounded') ? 1 : 0,
    height: v.height,
    backness: v.backness,
  };
}
