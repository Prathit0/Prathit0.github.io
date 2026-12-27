# Ucharan Helper

An English pronunciation trainer for Hindi speakers. Type any word to see its sounds in Devanagari with the loud syllable drawn bigger, its IPA, and what your mouth has to do. Then say it into the mic and find out which sound went wrong.

Live at https://prathit0.github.io/ucharan-helper/

There is no account and no server. The app itself uploads nothing, but in Chrome the browser's own speech recognition may send your voice to Google to turn it into text.

`npm install`, then `npm run dev`. `npm run build` writes plain files to `out`.

**Version 2** moved to Next 16, loads the word engine and the 297,000-word list only when someone starts typing, and has a new design. `app/lib/home.js` holds what the front page shows before that.

---

## Why the pronunciation is now correct

The original version mapped **letters** to Devanagari with a lookup table. Devanagari
consonants carry an inherent `a` that must be cancelled with a halant or replaced by a
matra, so a letter-by-letter mapping cannot produce valid script. Any word outside the
hardcoded dictionary came out broken:

| word | old output | correct |
|---|---|---|
| make | मअकए | मेक |
| the | थए | द़ा |
| one | ओनए | वन |
| light | लइट | लाइट |
| city | कइटी | सिटी |
| police | पओलइकए | पलीस |

It also had no concept of stress, schwa, syllables or the IPA — the things that actually
decide whether a word is understood.

This version replaces that with a phonetic pipeline:

```
word
 └─ lexicon lookup            ~900 irregular & high-frequency words (lexicon.js)
 └─ morphological stripping   -s -ed -ing -ly -er, with spelling repair
 └─ letter-to-sound rules     ~200 context-sensitive rules (g2p.js)
 └─ syllabification           maximal onset principle
 └─ stress assignment         suffix-driven, then default by word shape
 └─ vowel reduction           unstressed vowels → schwa
 └─ Devanagari rendering      from PHONEMES, assembled syllable by syllable
```

Because the script is built from sounds rather than letters, it is always well-formed —
verified across all 1,439 words in the dictionary.

---

## Proper nouns: 490 brands, places and people

Rule engines fail hardest on names, because famous names are usually not
English words at all — they are German, French, Italian, Japanese, Korean or
Swedish, and they keep their original pronunciation. Left to spelling rules,
`Peugeot` becomes "PEH-uh-jet" and `Renault` becomes "REN-ult".

So every proper noun is curated: IPA, the source language, and — for the 124
that are widely said wrong — the specific mistake and why the correct form is
what it is.

| name | rules produce | correct | why |
|---|---|---|---|
| Peugeot | ˈpɛ.ə.ˌdʒɛ.ət | pu.ˈʒoʊ | French `-geot` is /ʒoʊ/ |
| Renault | ˈrɛ.nəlt | rə.ˈnoʊ | French final `-lt` is silent |
| Lamborghini | ləm.ˈbɔr.ɡɪ.naɪ | ˌlɑm.bɔr.ˈɡi.ni | Italian `gh` is a hard /ɡ/ |
| Chevrolet | ˈtʃɛv.rə.lət | ˌʃɛv.rə.ˈleɪ | French: `ch` = /ʃ/, silent `-t` |
| Audi | ˈɔ.daɪ | ˈaʊ.di | German `au` is /aʊ/ |

Accents and punctuation are folded on input, so `Hermès`, `jalapeño`,
`Škoda`, `L'Oréal`, `Moët`, `Häagen-Dazs` and `Dolce & Gabbana` all resolve —
and multi-word names are matched whole before any splitting, so
`Louis Vuitton` is not pronounced word by word.

Browse them under **Practise → Brands & names**, by category or by the
"said wrong" list.

## Similar-word search that works on sound, not just spelling

A plain edit-distance search only catches typos where the *letters* are close.
It misses the commonest learner error: spelling a word the way it sounds.
`krwasont` shares no trigram at all with `croissant`.

So the index holds two keys per word — the spelling **and** the phoneme string
produced by the same G2P engine that drives the app — and queries are matched
against both, with a first-phoneme anchor to separate real corrections from
coincidental overlap. It also reports *why* something matched.

```
targert        → target          (starts the same way)
recieve        → receive         (spelled almost the same)
krwasont       → croissant       (sounds almost the same)
accomodation   → accommodation   (sounds exactly the same)
chevrolay      → chevrolet       (starts the same way)
volkswagon     → volkswagen      (starts the same way)
```

2,415 words indexed in ~55 ms; a query takes ~3 ms. The same index powers
homophone detection ("see" ↔ "sea") and the type-ahead.

## The full English dictionary, offline

Two datasets ship in `public/`, neither in the JS bundle, both fetched lazily:

| file | size | what it does |
|---|---|---|
| `wordlist.txt` | 297,322 words | membership only — "is this real English?" |
| `dict/<xx>.json` | 82,784 words, 528 shards | definitions, examples and synonyms |

The word list is what stops ordinary words being reported as misspellings. It is
held as one string plus an `Int32Array` line index and binary-searched, which costs
about 4 MB of memory instead of the ~12 MB an array of 297k JS strings would.

Definitions are sharded on the **first two letters**, so defining a word downloads
~25 KB rather than the whole dictionary (one-letter shards peaked at 1.4 MB). Lemma
fallback means "predicted", "predicting" and "predicts" all resolve to "predict".

Crucially, membership returns **`true` / `false` / `null`** — `null` meaning the list
has not loaded yet. The app never claims a word is misspelled on a `null`; guessing
from the small curated corpus is exactly what wrongly flagged "predict" and
"imperative" as typos.

Sources: WordNet 3.0 (Princeton University) and an-array-of-english-words (MIT, from
SCOWL). See `NOTICE`. Regenerate with `node scripts/build-dictionary.mjs`.

## Features

**Word card**
IPA with stress marks, syllable strip with the `da-DA-da` rhythm, correct Devanagari
(with the four sounds that have no Hindi equivalent flagged), per-word coaching for the
sounds Hindi speakers get wrong, heteronym warnings, meaning.

**Pronunciation check**
Tap once and speak — it stops on its own. A voice-activity detector calibrates the room's
noise floor for ~250 ms, waits for speech, and ends the take ~450 ms after you stop
talking, so there is no second tap and no fixed wait. Interim recognition results stream in
live, and the recorder and recogniser are finalised in parallel. Tap-to-report is around a
second, against up to nine before.

Then: the app converts the transcript to phonemes with the same engine used for the target
and aligns the two sequences
(Needleman–Wunsch with a phonetically aware cost function). Substitution costs are lowered
for known Hindi-speaker confusions, so `/v/→/w/` aligns as a *substitution* and can be
named precisely rather than being reported as a deletion plus an insertion.

In parallel it analyses the raw audio — short-time RMS envelope → syllable nuclei → beat
count and stress placement. That part is independent of the recogniser and measures your
actual rhythm.

**Learn**
Six rule sections — vowel spelling, consonants, word stress, schwa & rhythm, connected
speech, and Hindi→English interference — with worked examples and exceptions. Plus every
sound of English with articulation instructions, self-check tests, allophones and minimal
pairs.

**Games**
Nine games, all generated from the app's own phonetic data, so the questions never run out
and never disagree with what the word cards teach:

| game | what it trains |
|---|---|
| Brand Blitz | the wrong answer is the *documented real-world mistake*, not a random string |
| Stress Detective | find the syllable carrying the beat |
| Hear the Difference | minimal pairs, by ear |
| Rhyme Time | rhyme computed from phonemes — "though" does not rhyme with "through" |
| Count the Beats | syllable count, which spelling constantly lies about |
| Silent Letter Hunt | find the letter that is written but never spoken |
| Sound Hunter | given a sound, find the word containing it |
| Odd One Out | two words share a vowel *phoneme*, not a spelling |
| Crack the Code | read IPA back to the word |

Scoring has a streak bonus, best scores persist, and a run ends with every missed question
plus its explanation.

**Practice**
Minimal-pair ear training (sorted to target *your* weak sounds), tongue twisters with a
speed control, rhythm drills, and the words that trip up almost everyone.

**Progress**
Per-phoneme accuracy from your own recordings, a weak-sounds list with fixes, a daily
streak, and a spaced-repetition queue seeded automatically from words you got wrong.

---

## Honest limitations

- Browser speech recognition is a **word** recogniser, not a phoneme recogniser. It
  reliably catches errors that change the word — the ones that break understanding — but a
  perfect score is not proof of a perfect accent. The UI says so.
- Sound-by-sound checking needs Chrome or Edge. Elsewhere the app falls back to
  rhythm-only feedback, measured from your audio.
- Words tagged **rule-derived** were worked out from spelling. English orthography is
  irregular enough that unusual proper nouns can still be wrong; words tagged **verified**
  come from the lexicon or the curated name list.
- Some brand names genuinely have more than one accepted pronunciation (adidas, Nissan,
  Toblerone, van Gogh). Those are shown as alternatives rather than one being declared
  correct.
- Devanagari is an approximation by nature. `/θ/ ð/ v/ w/` have no Hindi equivalent, so
  they are written with a nukta and flagged rather than silently mapped to the wrong sound.
- The default model accent is **American**, not Indian. An `en-IN` voice reproduces the
  exact features a learner is trying to change, so it is offered for comparison but not as
  the default model.

---

## Structure

```
app/
  page.js                  app shell, tabs, search, settings
  lib/
    phonemes.js            all 40 sounds: articulation, traps, minimal pairs
    lexicon.js             IPA for irregular & high-frequency words, heteronyms
    names.js               490 brands/places/people: IPA, origin, common errors
    fuzzy.js               phonetic + spelling similarity search
    g2p.js                 grapheme→phoneme, syllabification, stress, reduction
    devanagari.js          phoneme→Devanagari (correct script assembly)
    rules.js               the teaching content for the Learn hub
    align.js               phoneme alignment + the L1 confusion table
    assess.js              the pronunciation-check pipeline
    audio.js               recording + energy-envelope rhythm analysis
    tts.js                 speech synthesis & voice selection
    storage.js             IndexedDB: history, stats, spaced repetition
    drills.js              minimal pairs, twisters, rhythm sentences
    lookup.js              assembles everything a word card needs
    dictionary.js          meanings & Hindi translations
  components/              ui.js, WordCard, PronunciationCheck, Learn, Drills, Progress
```

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm run start
```

Microphone access requires HTTPS (or localhost).
