"use client";

import "./globals.css";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";

/* ==========================================================================
   日本Go! v2 — Progressive Japanese Learning for Indian Learners
   Pronunciation-first · Zero → JLPT N3 · Hindi + English
   ========================================================================== */

// ─── SPEECH ENGINE ───────────────────────────────────────────────────────────

const speak = (text: string, rate = 0.7) => {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = rate;
  u.pitch = 1;
  const voices = window.speechSynthesis.getVoices();
  const jpVoice = voices.find((v) => v.lang.startsWith("ja"));
  if (jpVoice) u.voice = jpVoice;
  window.speechSynthesis.speak(u);
};

// Preload voices on mount
function useVoiceLoader() {
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      const handler = () => window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = handler;
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);
}

// ─── PLAY BUTTON ─────────────────────────────────────────────────────────────

function PlayBtn({
  text,
  size = 28,
  rate = 0.7,
}: {
  text: string;
  size?: number;
  rate?: number;
}) {
  const [playing, setPlaying] = useState(false);
  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPlaying(true);
    speak(text, rate);
    setTimeout(() => setPlaying(false), 1500);
  };
  return (
    <button
      onClick={handlePlay}
      title="Listen / सुनें"
      aria-label={`Play pronunciation of ${text}`}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        border: "none",
        background: playing
          ? "rgba(255,107,107,0.3)"
          : "rgba(255,107,107,0.12)",
        color: "#ff6b6b",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.45,
        transition: "all 0.2s",
        flexShrink: 0,
        transform: playing ? "scale(1.15)" : "scale(1)",
      }}
    >
      {playing ? "◉" : "▶"}
    </button>
  );
}

// ─── CURRICULUM DATA ─────────────────────────────────────────────────────────

interface KanaChar {
  char: string;
  romaji: string;
  hindi: string;
}

interface KanaRow {
  name: string;
  chars: KanaChar[];
}

interface Vowel extends KanaChar {
  sound: string;
  hindiTip: string;
}

const VOWELS: Vowel[] = [
  {
    char: "あ",
    romaji: "a",
    hindi: "अ",
    sound: "Like 'a' in 'father'",
    hindiTip: "'अ' जैसा, मुँह खोलकर बोलें",
  },
  {
    char: "い",
    romaji: "i",
    hindi: "इ",
    sound: "Like 'ee' in 'see'",
    hindiTip: "'इ' जैसा, होंठ फैलाकर",
  },
  {
    char: "う",
    romaji: "u",
    hindi: "उ",
    sound: "Like 'oo' in 'food' (lighter)",
    hindiTip: "'उ' जैसा, होंठ गोल करें — पर हल्का",
  },
  {
    char: "え",
    romaji: "e",
    hindi: "ए",
    sound: "Like 'e' in 'bed'",
    hindiTip: "'ए' जैसा",
  },
  {
    char: "お",
    romaji: "o",
    hindi: "ओ",
    sound: "Like 'o' in 'go'",
    hindiTip: "'ओ' जैसा, होंठ गोल",
  },
];

const HIRAGANA_ROWS: KanaRow[] = [
  {
    name: "Vowels / स्वर",
    chars: [
      { char: "あ", romaji: "a", hindi: "अ" },
      { char: "い", romaji: "i", hindi: "इ" },
      { char: "う", romaji: "u", hindi: "उ" },
      { char: "え", romaji: "e", hindi: "ए" },
      { char: "お", romaji: "o", hindi: "ओ" },
    ],
  },
  {
    name: "K-row / क-पंक्ति",
    chars: [
      { char: "か", romaji: "ka", hindi: "क" },
      { char: "き", romaji: "ki", hindi: "कि" },
      { char: "く", romaji: "ku", hindi: "कु" },
      { char: "け", romaji: "ke", hindi: "के" },
      { char: "こ", romaji: "ko", hindi: "को" },
    ],
  },
  {
    name: "S-row / स-पंक्ति",
    chars: [
      { char: "さ", romaji: "sa", hindi: "स" },
      { char: "し", romaji: "shi", hindi: "शि" },
      { char: "す", romaji: "su", hindi: "सु" },
      { char: "せ", romaji: "se", hindi: "से" },
      { char: "そ", romaji: "so", hindi: "सो" },
    ],
  },
  {
    name: "T-row / त-पंक्ति",
    chars: [
      { char: "た", romaji: "ta", hindi: "त" },
      { char: "ち", romaji: "chi", hindi: "चि" },
      { char: "つ", romaji: "tsu", hindi: "त्सु" },
      { char: "て", romaji: "te", hindi: "ते" },
      { char: "と", romaji: "to", hindi: "तो" },
    ],
  },
  {
    name: "N-row / न-पंक्ति",
    chars: [
      { char: "な", romaji: "na", hindi: "न" },
      { char: "に", romaji: "ni", hindi: "नि" },
      { char: "ぬ", romaji: "nu", hindi: "नु" },
      { char: "ね", romaji: "ne", hindi: "ने" },
      { char: "の", romaji: "no", hindi: "नो" },
    ],
  },
  {
    name: "H-row / ह-पंक्ति",
    chars: [
      { char: "は", romaji: "ha", hindi: "ह" },
      { char: "ひ", romaji: "hi", hindi: "हि" },
      { char: "ふ", romaji: "fu", hindi: "फु" },
      { char: "へ", romaji: "he", hindi: "हे" },
      { char: "ほ", romaji: "ho", hindi: "हो" },
    ],
  },
  {
    name: "M-row / म-पंक्ति",
    chars: [
      { char: "ま", romaji: "ma", hindi: "म" },
      { char: "み", romaji: "mi", hindi: "मि" },
      { char: "む", romaji: "mu", hindi: "मु" },
      { char: "め", romaji: "me", hindi: "मे" },
      { char: "も", romaji: "mo", hindi: "मो" },
    ],
  },
  {
    name: "Y-row / य-पंक्ति",
    chars: [
      { char: "や", romaji: "ya", hindi: "य" },
      { char: "ゆ", romaji: "yu", hindi: "यु" },
      { char: "よ", romaji: "yo", hindi: "यो" },
    ],
  },
  {
    name: "R-row / र-पंक्ति",
    chars: [
      { char: "ら", romaji: "ra", hindi: "र" },
      { char: "り", romaji: "ri", hindi: "रि" },
      { char: "る", romaji: "ru", hindi: "रु" },
      { char: "れ", romaji: "re", hindi: "रे" },
      { char: "ろ", romaji: "ro", hindi: "रो" },
    ],
  },
  {
    name: "W + N / व-पंक्ति",
    chars: [
      { char: "わ", romaji: "wa", hindi: "व" },
      { char: "を", romaji: "wo", hindi: "वो" },
      { char: "ん", romaji: "n", hindi: "न्" },
    ],
  },
];

const KATAKANA_ROWS: KanaRow[] = [
  {
    name: "Vowels / स्वर",
    chars: [
      { char: "ア", romaji: "a", hindi: "अ" },
      { char: "イ", romaji: "i", hindi: "इ" },
      { char: "ウ", romaji: "u", hindi: "उ" },
      { char: "エ", romaji: "e", hindi: "ए" },
      { char: "オ", romaji: "o", hindi: "ओ" },
    ],
  },
  {
    name: "K-row / क-पंक्ति",
    chars: [
      { char: "カ", romaji: "ka", hindi: "क" },
      { char: "キ", romaji: "ki", hindi: "कि" },
      { char: "ク", romaji: "ku", hindi: "कु" },
      { char: "ケ", romaji: "ke", hindi: "के" },
      { char: "コ", romaji: "ko", hindi: "को" },
    ],
  },
  {
    name: "S-row / स-पंक्ति",
    chars: [
      { char: "サ", romaji: "sa", hindi: "स" },
      { char: "シ", romaji: "shi", hindi: "शि" },
      { char: "ス", romaji: "su", hindi: "सु" },
      { char: "セ", romaji: "se", hindi: "से" },
      { char: "ソ", romaji: "so", hindi: "सो" },
    ],
  },
  {
    name: "T-row / त-पंक्ति",
    chars: [
      { char: "タ", romaji: "ta", hindi: "त" },
      { char: "チ", romaji: "chi", hindi: "चि" },
      { char: "ツ", romaji: "tsu", hindi: "त्सु" },
      { char: "テ", romaji: "te", hindi: "ते" },
      { char: "ト", romaji: "to", hindi: "तो" },
    ],
  },
  {
    name: "N-row / न-पंक्ति",
    chars: [
      { char: "ナ", romaji: "na", hindi: "न" },
      { char: "ニ", romaji: "ni", hindi: "नि" },
      { char: "ヌ", romaji: "nu", hindi: "नु" },
      { char: "ネ", romaji: "ne", hindi: "ने" },
      { char: "ノ", romaji: "no", hindi: "नो" },
    ],
  },
  {
    name: "H-row / ह-पंक्ति",
    chars: [
      { char: "ハ", romaji: "ha", hindi: "ह" },
      { char: "ヒ", romaji: "hi", hindi: "हि" },
      { char: "フ", romaji: "fu", hindi: "फु" },
      { char: "ヘ", romaji: "he", hindi: "हे" },
      { char: "ホ", romaji: "ho", hindi: "हो" },
    ],
  },
  {
    name: "M-row / म-पंक्ति",
    chars: [
      { char: "マ", romaji: "ma", hindi: "म" },
      { char: "ミ", romaji: "mi", hindi: "मि" },
      { char: "ム", romaji: "mu", hindi: "मु" },
      { char: "メ", romaji: "me", hindi: "मे" },
      { char: "モ", romaji: "mo", hindi: "मो" },
    ],
  },
  {
    name: "Y-row / य-पंक्ति",
    chars: [
      { char: "ヤ", romaji: "ya", hindi: "य" },
      { char: "ユ", romaji: "yu", hindi: "यु" },
      { char: "ヨ", romaji: "yo", hindi: "यो" },
    ],
  },
  {
    name: "R-row / र-पंक्ति",
    chars: [
      { char: "ラ", romaji: "ra", hindi: "र" },
      { char: "リ", romaji: "ri", hindi: "रि" },
      { char: "ル", romaji: "ru", hindi: "रु" },
      { char: "レ", romaji: "re", hindi: "रे" },
      { char: "ロ", romaji: "ro", hindi: "रो" },
    ],
  },
  {
    name: "W + N / व-पंक्ति",
    chars: [
      { char: "ワ", romaji: "wa", hindi: "व" },
      { char: "ヲ", romaji: "wo", hindi: "वो" },
      { char: "ン", romaji: "n", hindi: "न्" },
    ],
  },
];

interface Word {
  jp: string;
  romaji: string;
  en: string;
  hi: string;
  pronTip: string;
}

const FIRST_WORDS: Word[] = [
  {
    jp: "はい",
    romaji: "hai",
    en: "Yes",
    hi: "हाँ",
    pronTip: "Like English 'hi'! / अंग्रेज़ी 'hi' जैसा",
  },
  {
    jp: "いいえ",
    romaji: "iie",
    en: "No",
    hi: "नहीं",
    pronTip: "ee-eh, two parts / 'ई-ए' दो हिस्से",
  },
  {
    jp: "ありがとう",
    romaji: "arigatou",
    en: "Thank you",
    hi: "धन्यवाद",
    pronTip: "a-ri-ga-to-u / 'अ-रि-ग-तो-उ'",
  },
  {
    jp: "すみません",
    romaji: "sumimasen",
    en: "Excuse me / Sorry",
    hi: "माफ़ कीजिए",
    pronTip: "su-mi-ma-sen / 'सु-मि-मा-सेन'",
  },
  {
    jp: "おはよう",
    romaji: "ohayou",
    en: "Good morning",
    hi: "सुप्रभात",
    pronTip: "o-ha-yo-u / 'ओ-ह-यो-उ'",
  },
  {
    jp: "こんにちは",
    romaji: "konnichiwa",
    en: "Hello (afternoon)",
    hi: "नमस्ते",
    pronTip: "kon-ni-chi-wa / 'कोन-नि-चि-वा'",
  },
  {
    jp: "こんばんは",
    romaji: "konbanwa",
    en: "Good evening",
    hi: "शुभ संध्या",
    pronTip: "kon-ban-wa / 'कोन-बन-वा'",
  },
  {
    jp: "さようなら",
    romaji: "sayounara",
    en: "Goodbye",
    hi: "अलविदा",
    pronTip: "sa-yo-u-na-ra / 'स-यो-उ-न-र'",
  },
  {
    jp: "お願いします",
    romaji: "onegaishimasu",
    en: "Please",
    hi: "कृपया",
    pronTip: "o-ne-gai-shi-ma-su / 'ओ-ने-गै-शि-मा-सु'",
  },
  {
    jp: "わかりました",
    romaji: "wakarimashita",
    en: "I understood",
    hi: "मैं समझ गया",
    pronTip: "wa-ka-ri-ma-shi-ta / 'व-क-रि-म-शि-त'",
  },
];

const SELF_INTRO: Word[] = [
  {
    jp: "わたし",
    romaji: "watashi",
    en: "I / me",
    hi: "मैं",
    pronTip: "wa-ta-shi / 'व-त-शि'",
  },
  {
    jp: "なまえ",
    romaji: "namae",
    en: "name",
    hi: "नाम",
    pronTip: "na-ma-e — Almost like Hindi 'नाम'!",
  },
  {
    jp: "です",
    romaji: "desu",
    en: "is / am",
    hi: "है / हूँ",
    pronTip: "de-su (the 'u' is almost silent!) / 'देस्'",
  },
  {
    jp: "インド",
    romaji: "indo",
    en: "India",
    hi: "भारत",
    pronTip: "in-do / 'इन-दो' — This is Katakana!",
  },
  {
    jp: "から",
    romaji: "kara",
    en: "from",
    hi: "से",
    pronTip: "ka-ra / 'क-र'",
  },
  {
    jp: "よろしく",
    romaji: "yoroshiku",
    en: "Nice to meet you",
    hi: "मिलकर खुशी हुई",
    pronTip: "yo-ro-shi-ku / 'यो-रो-शि-कु'",
  },
];

interface NumberItem {
  num: string;
  jp: string;
  kanji: string;
  romaji: string;
  hi: string;
}

const NUMBERS_BASIC: NumberItem[] = [
  { num: "1", jp: "いち", kanji: "一", romaji: "ichi", hi: "एक" },
  { num: "2", jp: "に", kanji: "二", romaji: "ni", hi: "दो" },
  { num: "3", jp: "さん", kanji: "三", romaji: "san", hi: "तीन" },
  { num: "4", jp: "よん", kanji: "四", romaji: "yon", hi: "चार" },
  { num: "5", jp: "ご", kanji: "五", romaji: "go", hi: "पाँच" },
  { num: "6", jp: "ろく", kanji: "六", romaji: "roku", hi: "छह" },
  { num: "7", jp: "なな", kanji: "七", romaji: "nana", hi: "सात" },
  { num: "8", jp: "はち", kanji: "八", romaji: "hachi", hi: "आठ" },
  { num: "9", jp: "きゅう", kanji: "九", romaji: "kyuu", hi: "नौ" },
  { num: "10", jp: "じゅう", kanji: "十", romaji: "juu", hi: "दस" },
];

interface GrammarExample {
  jp: string;
  romaji: string;
  en: string;
  hi: string;
}

interface GrammarPoint {
  id: number;
  title: string;
  titleHi: string;
  explain: string;
  explainHi: string;
  examples: GrammarExample[];
  hindiCompare: string;
}

const FIRST_GRAMMAR: GrammarPoint[] = [
  {
    id: 1,
    title: "A は B です",
    titleHi: "A, B है",
    explain:
      "The most basic Japanese sentence. は (wa) marks the topic. です (desu) means 'is/am'. Subject comes first, verb at end — same as Hindi!",
    explainHi:
      "सबसे बुनियादी जापानी वाक्य। は (वा) विषय बताता है। です (देसु) = 'है/हूँ'। विषय पहले, क्रिया अंत में — हिंदी जैसा!",
    examples: [
      {
        jp: "わたし は がくせい です。",
        romaji: "Watashi wa gakusei desu.",
        en: "I am a student.",
        hi: "मैं छात्र हूँ।",
      },
      {
        jp: "これ は ほん です。",
        romaji: "Kore wa hon desu.",
        en: "This is a book.",
        hi: "यह किताब है।",
      },
      {
        jp: "やまだ さん は せんせい です。",
        romaji: "Yamada-san wa sensei desu.",
        en: "Mr. Yamada is a teacher.",
        hi: "यामादा जी शिक्षक हैं।",
      },
    ],
    hindiCompare:
      "Hindi: 'मैं छात्र हूँ' → Japanese: 'わたし は がくせい です' — Both put verb at end! Structure is almost identical.",
  },
  {
    id: 2,
    title: "A は B じゃないです",
    titleHi: "A, B नहीं है",
    explain:
      "Negative form. Replace です with じゃないです (ja nai desu) to say 'is not'.",
    explainHi:
      "नकारात्मक रूप। です को じゃないです (जा नै देसु) से बदलें = 'नहीं है'।",
    examples: [
      {
        jp: "わたし は せんせい じゃないです。",
        romaji: "Watashi wa sensei ja nai desu.",
        en: "I am not a teacher.",
        hi: "मैं शिक्षक नहीं हूँ।",
      },
      {
        jp: "これ は みず じゃないです。",
        romaji: "Kore wa mizu ja nai desu.",
        en: "This is not water.",
        hi: "यह पानी नहीं है।",
      },
    ],
    hindiCompare:
      "Hindi 'नहीं है' = Japanese 'じゃないです'. Both come at the end of the sentence!",
  },
  {
    id: 3,
    title: "A は B ですか？",
    titleHi: "क्या A, B है?",
    explain:
      "To ask a question, add か (ka) at the end. No need to change word order — just add か!",
    explainHi:
      "सवाल पूछने के लिए अंत में か (क) लगाएँ। शब्दों का क्रम नहीं बदलता!",
    examples: [
      {
        jp: "これ は ほん ですか？",
        romaji: "Kore wa hon desu ka?",
        en: "Is this a book?",
        hi: "क्या यह किताब है?",
      },
      {
        jp: "あなた は がくせい ですか？",
        romaji: "Anata wa gakusei desu ka?",
        en: "Are you a student?",
        hi: "क्या आप छात्र हैं?",
      },
    ],
    hindiCompare:
      "Hindi puts 'क्या' at the START. Japanese puts か at the END. That's the key difference!",
  },
];

interface StudyWeek {
  week: number;
  focus: string;
  daily: string;
  tasks: string;
}

interface StudyMonth {
  month: number;
  title: string;
  level: string;
  weeks: StudyWeek[];
}

const STUDY_PLAN: StudyMonth[] = [
  {
    month: 1,
    title: "Foundation / नींव",
    level: "N5 Start",
    weeks: [
      {
        week: 1,
        focus:
          "5 Vowels (あいうえお) + K-row (かきくけこ) + S-row (さしすせそ)",
        daily: "30 min",
        tasks:
          "Learn 2 rows, write each char 20x, memorize first 5 survival words",
      },
      {
        week: 2,
        focus: "T-row + N-row + H-row + First 10 Words with pronunciation",
        daily: "35 min",
        tasks: "3 new rows, 10 survival phrases, daily kana quiz",
      },
      {
        week: 3,
        focus:
          "M-row + Y-row + R-row + W/N + Build your self-introduction",
        daily: "40 min",
        tasks:
          "Complete all Hiragana, build & memorize self-intro, practice speaking",
      },
      {
        week: 4,
        focus:
          "Katakana start (vowels + K + S rows) + Numbers 1-10 + First grammar",
        daily: "45 min",
        tasks: "Start Katakana, は～です pattern, write 1 diary sentence daily",
      },
    ],
  },
  {
    month: 2,
    title: "N5 Core / N5 मूल",
    level: "N5",
    weeks: [
      {
        week: 1,
        focus: "Complete Katakana + 50 basic vocabulary words",
        daily: "50 min",
        tasks: "All Katakana, household + food vocab, particles は を に",
      },
      {
        week: 2,
        focus: "100 vocabulary + verb ます-form + て-form intro",
        daily: "55 min",
        tasks: "Action verbs, adjective basics, daily 3-sentence diary",
      },
      {
        week: 3,
        focus: "First 50 Kanji + N5 grammar patterns",
        daily: "60 min",
        tasks:
          "日本人大学生年中 kanji, question patterns, time expressions",
      },
      {
        week: 4,
        focus: "N5 mock test + review weak areas + listening practice",
        daily: "60 min",
        tasks: "Full N5 practice test, identify gaps, NHK World Easy",
      },
    ],
  },
  {
    month: 3,
    title: "N4 Begin / N4 शुरू",
    level: "N4 Start",
    weeks: [
      {
        week: 1,
        focus: "N4 vocabulary 200 words + conditional たら form",
        daily: "65 min",
        tasks: "Travel + work vocab, if-then sentences",
      },
      {
        week: 2,
        focus: "100 more Kanji + て-form mastery + giving/receiving",
        daily: "70 min",
        tasks: "Kanji 100-150, てあげる/てもらう, read simple manga",
      },
      {
        week: 3,
        focus: "Passive form + causative + N4 listening",
        daily: "75 min",
        tasks: "Advanced verb forms, watch anime with JP subtitles",
      },
      {
        week: 4,
        focus: "N4 compound sentences + opinion expressions",
        daily: "75 min",
        tasks: "と思います, そうです, write 5-sentence paragraphs",
      },
    ],
  },
  {
    month: 4,
    title: "N4 Complete / N4 पूरा",
    level: "N4",
    weeks: [
      {
        week: 1,
        focus: "300 Kanji + all N4 grammar + formal expressions",
        daily: "80 min",
        tasks: "Business Japanese intro, keigo basics, email patterns",
      },
      {
        week: 2,
        focus: "NHK Easy News reading + extensive listening",
        daily: "80 min",
        tasks: "Read 1 NHK article daily, podcast listening 20 min",
      },
      {
        week: 3,
        focus: "N4 mock test + conversation practice",
        daily: "85 min",
        tasks: "Full N4 test, shadowing practice with audio",
      },
      {
        week: 4,
        focus: "Review all + bridge to N3 vocabulary",
        daily: "85 min",
        tasks: "Fill gaps from mock test, start N3 word list",
      },
    ],
  },
  {
    month: 5,
    title: "N3 Begin / N3 शुरू",
    level: "N3 Start",
    weeks: [
      {
        week: 1,
        focus: "N3 vocabulary batch 1 (200 words) + formal grammar",
        daily: "90 min",
        tasks: "において, に対して patterns, abstract nouns",
      },
      {
        week: 2,
        focus: "450 Kanji + N3 reading comprehension",
        daily: "90 min",
        tasks: "Read newspaper excerpts, practice skimming/scanning",
      },
      {
        week: 3,
        focus: "N3 grammar intensive + nuanced expressions",
        daily: "90 min",
        tasks: "ものの, わけではない, ことから patterns",
      },
      {
        week: 4,
        focus: "N3 listening marathon + speed reading",
        daily: "90 min",
        tasks: "News broadcasts, drama clips, timed reading drills",
      },
    ],
  },
  {
    month: 6,
    title: "N3 Ready / N3 तैयार",
    level: "N3",
    weeks: [
      {
        week: 1,
        focus: "600 Kanji + final vocabulary push + mock test 1",
        daily: "100 min",
        tasks: "Full N3 mock, identify weak sections",
      },
      {
        week: 2,
        focus: "Weak area intensive review + mock test 2",
        daily: "110 min",
        tasks: "Targeted review, second full mock test",
      },
      {
        week: 3,
        focus: "Mock test 3 + conversation fluency + reading speed",
        daily: "120 min",
        tasks: "Third mock, free conversation, speed drills",
      },
      {
        week: 4,
        focus: "Final review + exam strategy + confidence building",
        daily: "120 min",
        tasks: "Exam tips, timing practice, review all grammar",
      },
    ],
  },
];

// ─── UTILITY ─────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── SHARED UI COMPONENTS ────────────────────────────────────────────────────

function SectionCard({
  children,
  title,
  titleHi,
  icon,
  accent = "#ff6b6b",
}: {
  children: React.ReactNode;
  title?: string;
  titleHi?: string;
  icon?: string;
  accent?: string;
}) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.025)",
        borderRadius: 16,
        padding: "20px 18px",
        marginBottom: 16,
        border: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      {title && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 14,
          }}
        >
          {icon && <span style={{ fontSize: 20 }}>{icon}</span>}
          <div>
            <h3
              style={{
                fontSize: 16,
                color: accent,
                fontWeight: 600,
                lineHeight: 1.2,
              }}
            >
              {title}
            </h3>
            {titleHi && (
              <p
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,0.35)",
                  marginTop: 1,
                }}
              >
                {titleHi}
              </p>
            )}
          </div>
        </div>
      )}
      {children}
    </div>
  );
}

function NextButton({
  onClick,
  label,
  labelHi,
}: {
  onClick: () => void;
  label: string;
  labelHi: string;
}) {
  return (
    <div style={{ textAlign: "center", marginTop: 10, marginBottom: 8 }}>
      <button
        onClick={onClick}
        style={{
          padding: "10px 24px",
          borderRadius: 8,
          border: "none",
          background: "#ff6b6b",
          color: "#fff",
          cursor: "pointer",
          fontSize: 13,
          fontWeight: 600,
          boxShadow: "0 2px 10px rgba(255,107,107,0.25)",
        }}
      >
        {label} → {labelHi}
      </button>
    </div>
  );
}

// ─── LESSON MODULES ──────────────────────────────────────────────────────────

function VowelLesson() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <SectionCard
      title="Step 1: The 5 Vowels"
      titleHi="चरण 1: 5 स्वर — यहाँ से शुरू करें"
      icon="🔤"
    >
      <p
        style={{
          color: "rgba(255,255,255,0.5)",
          fontSize: 13,
          marginBottom: 14,
          lineHeight: 1.7,
        }}
      >
        Japanese has exactly <strong style={{ color: "#fff" }}>5 vowels</strong>{" "}
        — same as Hindi! Every Japanese syllable is built on these. Master them
        first.
        <br />
        <span style={{ color: "#81d4fa" }}>
          जापानी में ठीक 5 स्वर हैं — हिंदी जैसे! हर जापानी अक्षर इन पर बना
          है। पहले इन्हें सीखें।
        </span>
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {VOWELS.map((v, i) => (
          <div
            key={i}
            onClick={() => {
              setActive(i);
              speak(v.char, 0.4);
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "14px 16px",
              background:
                active === i
                  ? "rgba(255,107,107,0.1)"
                  : "rgba(255,255,255,0.02)",
              borderRadius: 12,
              cursor: "pointer",
              transition: "all 0.2s",
              border:
                active === i
                  ? "1px solid rgba(255,107,107,0.3)"
                  : "1px solid rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                fontSize: 42,
                color: "#fff",
                fontWeight: 300,
                width: 56,
                textAlign: "center",
              }}
            >
              {v.char}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                <span
                  style={{
                    color: "#ff6b6b",
                    fontSize: 17,
                    fontWeight: 600,
                  }}
                >
                  {v.romaji}
                </span>
                <span style={{ color: "#81d4fa", fontSize: 15 }}>
                  {v.hindi}
                </span>
              </div>
              <p
                style={{
                  color: "rgba(255,255,255,0.45)",
                  fontSize: 12,
                  marginTop: 3,
                }}
              >
                🔊 {v.sound}
              </p>
              <p
                style={{
                  color: "rgba(129,212,250,0.6)",
                  fontSize: 11,
                  marginTop: 1,
                }}
              >
                🔊 {v.hindiTip}
              </p>
            </div>
            <PlayBtn text={v.char} size={38} rate={0.4} />
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 16,
          padding: 14,
          background: "rgba(255,183,71,0.08)",
          borderRadius: 10,
          borderLeft: "3px solid #ffb347",
        }}
      >
        <p style={{ color: "#ffb347", fontSize: 12, fontWeight: 600 }}>
          💡 Hindi speakers advantage:
        </p>
        <p
          style={{
            color: "rgba(255,255,255,0.5)",
            fontSize: 12,
            marginTop: 3,
          }}
        >
          Japanese vowels あいうえお sound almost identical to Hindi अ इ उ ए ओ.
          You already know 100% of these sounds!
        </p>
        <p
          style={{
            color: "rgba(129,212,250,0.6)",
            fontSize: 11,
            marginTop: 3,
          }}
        >
          जापानी स्वर हिंदी स्वरों के लगभग समान हैं। आप पहले से ये ध्वनियाँ
          जानते हैं!
        </p>
      </div>
    </SectionCard>
  );
}

function KanaLearner({
  rows,
  title,
  titleHi,
  icon,
  accent,
  footerNote,
}: {
  rows: KanaRow[];
  title: string;
  titleHi: string;
  icon: string;
  accent: string;
  footerNote: string;
}) {
  const [currentRow, setCurrentRow] = useState(0);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const row = rows[currentRow];

  return (
    <SectionCard title={title} titleHi={titleHi} icon={icon} accent={accent}>
      <p
        style={{
          color: "rgba(255,255,255,0.4)",
          fontSize: 12,
          marginBottom: 12,
        }}
      >
        Learn 1 row per day. Tap each character to hear it, tap ▶ for slow
        pronunciation.
        <br />
        <span style={{ color: "#81d4fa" }}>
          रोज़ 1 पंक्ति सीखें। सुनने के लिए टैप करें, ▶ से धीमा उच्चारण
          सुनें।
        </span>
      </p>

      {/* Row selector */}
      <div
        style={{
          display: "flex",
          gap: 4,
          flexWrap: "wrap",
          marginBottom: 16,
        }}
      >
        {rows.map((r, i) => (
          <button
            key={i}
            onClick={() => setCurrentRow(i)}
            style={{
              padding: "5px 10px",
              borderRadius: 6,
              border: "none",
              fontSize: 11,
              background: currentRow === i ? accent : "rgba(255,255,255,0.05)",
              color: currentRow === i ? "#fff" : "rgba(255,255,255,0.4)",
              cursor: "pointer",
              fontWeight: currentRow === i ? 600 : 400,
            }}
          >
            {r.chars[0].char}
          </button>
        ))}
      </div>

      {/* Active row */}
      <div
        style={{
          background: "rgba(0,0,0,0.15)",
          borderRadius: 12,
          padding: 16,
        }}
      >
        <h4 style={{ color: accent, fontSize: 14, marginBottom: 12 }}>
          {row.name}
        </h4>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${Math.min(row.chars.length, 5)}, 1fr)`,
            gap: 10,
          }}
        >
          {row.chars.map((c, i) => {
            const key = `${currentRow}-${i}`;
            const isRevealed = revealed[key];
            return (
              <div
                key={i}
                onClick={() => {
                  setRevealed((p) => ({ ...p, [key]: true }));
                  speak(c.char, 0.4);
                }}
                style={{
                  background: isRevealed
                    ? `${accent}18`
                    : "rgba(255,255,255,0.03)",
                  borderRadius: 12,
                  padding: "16px 8px",
                  textAlign: "center",
                  cursor: "pointer",
                  border: isRevealed
                    ? `1px solid ${accent}44`
                    : "1px solid rgba(255,255,255,0.05)",
                  transition: "all 0.2s",
                }}
              >
                <div
                  style={{
                    fontSize: 36,
                    color: "#fff",
                    fontWeight: 300,
                    marginBottom: 6,
                  }}
                >
                  {c.char}
                </div>
                <div
                  style={{ fontSize: 14, color: accent, fontWeight: 600 }}
                >
                  {c.romaji}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#81d4fa",
                    marginTop: 2,
                  }}
                >
                  {c.hindi}
                </div>
                <div style={{ marginTop: 6 }}>
                  <PlayBtn text={c.char} size={24} rate={0.4} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          marginTop: 12,
          padding: 10,
          background: `${accent}0a`,
          borderRadius: 8,
        }}
      >
        <p style={{ color: accent, fontSize: 11 }}>{footerNote}</p>
      </div>
    </SectionCard>
  );
}

function KanaQuiz() {
  const [mode, setMode] = useState<"hiragana" | "katakana">("hiragana");
  const allChars = useMemo(() => {
    const rows = mode === "hiragana" ? HIRAGANA_ROWS : KATAKANA_ROWS;
    return rows.flatMap((r) => r.chars);
  }, [mode]);

  const [queue, setQueue] = useState(() => shuffle(allChars).slice(0, 10));
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<null | "correct" | "wrong">(null);
  const [score, setScore] = useState({ c: 0, t: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(
    (m: "hiragana" | "katakana") => {
      const rows = m === "hiragana" ? HIRAGANA_ROWS : KATAKANA_ROWS;
      const chars = rows.flatMap((r) => r.chars);
      setMode(m);
      setQueue(shuffle(chars).slice(0, 10));
      setIdx(0);
      setInput("");
      setFeedback(null);
      setScore({ c: 0, t: 0 });
    },
    []
  );

  const current = queue[idx];
  if (!current) return null;

  const check = () => {
    if (!input.trim() || feedback) return;
    const correct =
      input.trim().toLowerCase() === current.romaji.toLowerCase();
    setFeedback(correct ? "correct" : "wrong");
    setScore((p) => ({ c: p.c + (correct ? 1 : 0), t: p.t + 1 }));
    speak(current.char, 0.5);
    setTimeout(() => {
      setFeedback(null);
      setInput("");
      if (idx < queue.length - 1) setIdx((p) => p + 1);
      else reset(mode);
      setTimeout(() => inputRef.current?.focus(), 50);
    }, 1400);
  };

  return (
    <SectionCard
      title="Kana Quiz"
      titleHi="अपनी याददाश्त परखें"
      icon="✍️"
    >
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {(
          [
            ["hiragana", "ひらがな"],
            ["katakana", "カタカナ"],
          ] as const
        ).map(([m, l]) => (
          <button
            key={m}
            onClick={() => reset(m)}
            style={{
              padding: "7px 16px",
              borderRadius: 8,
              border: "none",
              background:
                mode === m ? "#ff6b6b" : "rgba(255,255,255,0.06)",
              color: "#fff",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: mode === m ? 700 : 400,
            }}
          >
            {l}
          </button>
        ))}
      </div>

      <div style={{ textAlign: "center", padding: "20px 0" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <div style={{ fontSize: 64, color: "#fff", fontWeight: 300 }}>
            {current.char}
          </div>
          <PlayBtn text={current.char} size={36} rate={0.5} />
        </div>
        <p
          style={{
            color: "rgba(255,255,255,0.35)",
            fontSize: 12,
            marginTop: 8,
          }}
        >
          Type the romaji and press Enter / रोमाजी टाइप करें
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 8,
            marginTop: 14,
          }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && check()}
            placeholder="romaji..."
            disabled={!!feedback}
            style={{
              padding: "10px 16px",
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.05)",
              color: "#fff",
              fontSize: 16,
              width: 130,
              outline: "none",
              textAlign: "center",
            }}
            autoFocus
          />
          <button
            onClick={check}
            disabled={!!feedback}
            style={{
              padding: "10px 18px",
              borderRadius: 8,
              border: "none",
              background: "#ff6b6b",
              color: "#fff",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 600,
              opacity: feedback ? 0.5 : 1,
            }}
          >
            Check
          </button>
        </div>

        {feedback && (
          <div
            style={{
              marginTop: 14,
              padding: "10px 18px",
              borderRadius: 8,
              display: "inline-block",
              background:
                feedback === "correct"
                  ? "rgba(76,175,80,0.15)"
                  : "rgba(244,67,54,0.15)",
              color: feedback === "correct" ? "#4caf50" : "#f44336",
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {feedback === "correct"
              ? `✓ Correct! सही!`
              : `✗ Answer: "${current.romaji}" (${current.hindi})`}
          </div>
        )}

        <div
          style={{
            marginTop: 16,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
          }}
        >
          <span
            style={{
              color: "rgba(255,255,255,0.3)",
              fontSize: 12,
            }}
          >
            {idx + 1}/10
          </span>
          <div
            style={{
              width: 120,
              height: 4,
              background: "rgba(255,255,255,0.06)",
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${((idx + 1) / 10) * 100}%`,
                height: "100%",
                background: "#ff6b6b",
                borderRadius: 2,
                transition: "width 0.3s",
              }}
            />
          </div>
          <span style={{ color: "#4caf50", fontSize: 12 }}>
            {score.c}/{score.t}
          </span>
        </div>
      </div>
    </SectionCard>
  );
}

function FirstWordsLesson() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <SectionCard
      title="Your First 10 Words"
      titleHi="आपके पहले 10 जापानी शब्द"
      icon="🎯"
      accent="#ffb347"
    >
      <p
        style={{
          color: "rgba(255,255,255,0.4)",
          fontSize: 12,
          marginBottom: 14,
          lineHeight: 1.6,
        }}
      >
        These 10 words will let you survive any basic interaction. Listen, repeat
        aloud 5 times each.
        <br />
        <span style={{ color: "#81d4fa" }}>
          ये 10 शब्द सीख लें तो बुनियादी बातचीत हो सकती है। सुनें, 5 बार
          दोहराएँ।
        </span>
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {FIRST_WORDS.map((w, i) => (
          <div
            key={i}
            onClick={() => {
              setActive(active === i ? null : i);
              speak(w.jp, 0.55);
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 14px",
              background:
                active === i
                  ? "rgba(255,183,71,0.08)"
                  : "rgba(255,255,255,0.02)",
              borderRadius: 10,
              cursor: "pointer",
              transition: "all 0.2s",
              border:
                active === i
                  ? "1px solid rgba(255,183,71,0.25)"
                  : "1px solid rgba(255,255,255,0.03)",
            }}
          >
            <span
              style={{
                color: "rgba(255,255,255,0.2)",
                fontSize: 11,
                width: 20,
                textAlign: "center",
                flexShrink: 0,
              }}
            >
              {i + 1}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <span style={{ color: "#fff", fontSize: 18 }}>{w.jp}</span>
                <span style={{ color: "#ff6b6b", fontSize: 12 }}>
                  {w.romaji}
                </span>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
                <span style={{ color: "#ffb347", fontSize: 12 }}>
                  {w.en}
                </span>
                <span style={{ color: "#81d4fa", fontSize: 12 }}>
                  {w.hi}
                </span>
              </div>
              {active === i && (
                <div
                  style={{
                    marginTop: 6,
                    padding: "6px 10px",
                    background: "rgba(0,0,0,0.2)",
                    borderRadius: 6,
                  }}
                >
                  <p
                    style={{
                      color: "rgba(255,255,255,0.55)",
                      fontSize: 11,
                    }}
                  >
                    🗣️ {w.pronTip}
                  </p>
                </div>
              )}
            </div>
            <PlayBtn text={w.jp} size={30} rate={0.5} />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function SelfIntroLesson() {
  const [name, setName] = useState("");

  const displayName = name || "___";
  const jpName = name || "プラティット";
  const fullIntro = `はじめまして。わたし は ${displayName} です。インド から きました。よろしく おねがいします。`;
  const fullRomaji = `Hajimemashite. Watashi wa ${displayName} desu. Indo kara kimashita. Yoroshiku onegai shimasu.`;
  const fullHi = `आपसे मिलकर खुशी हुई। मैं ${displayName} हूँ। भारत से आया/आई हूँ। कृपया मुझसे अच्छे से पेश आएँ।`;
  const speakText = `はじめまして。わたし は ${jpName} です。インド から きました。よろしく おねがいします。`;

  return (
    <SectionCard
      title="Build Your Self-Introduction"
      titleHi="अपना जापानी परिचय बनाएँ"
      icon="🙋"
      accent="#4caf50"
    >
      <p
        style={{
          color: "rgba(255,255,255,0.4)",
          fontSize: 12,
          marginBottom: 14,
        }}
      >
        The first thing at a Japanese company or in Japan: introduce yourself!
        <br />
        <span style={{ color: "#81d4fa" }}>
          जापानी कंपनी या जापान में सबसे पहले: अपना परिचय दें!
        </span>
      </p>

      {/* Vocab */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          gap: 6,
          marginBottom: 16,
        }}
      >
        {SELF_INTRO.map((w, i) => (
          <div
            key={i}
            onClick={() => speak(w.jp, 0.5)}
            style={{
              padding: "10px 12px",
              background: "rgba(255,255,255,0.03)",
              borderRadius: 8,
              cursor: "pointer",
              border: "1px solid rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span style={{ color: "#fff", fontSize: 16 }}>{w.jp}</span>
              <PlayBtn text={w.jp} size={22} rate={0.5} />
            </div>
            <div
              style={{
                color: "#ff6b6b",
                fontSize: 11,
                marginTop: 2,
              }}
            >
              {w.romaji}
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 1 }}>
              <span style={{ color: "#ffb347", fontSize: 11 }}>{w.en}</span>
              <span style={{ color: "#81d4fa", fontSize: 11 }}>{w.hi}</span>
            </div>
            <div
              style={{
                color: "rgba(255,255,255,0.3)",
                fontSize: 10,
                marginTop: 2,
              }}
            >
              🗣️ {w.pronTip}
            </div>
          </div>
        ))}
      </div>

      {/* Name input */}
      <div style={{ marginBottom: 16 }}>
        <label
          style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}
        >
          Your name / अपना नाम लिखें:
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Prathit"
          style={{
            display: "block",
            marginTop: 6,
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px solid rgba(255,255,255,0.12)",
            background: "rgba(255,255,255,0.05)",
            color: "#fff",
            fontSize: 15,
            width: "100%",
            maxWidth: 250,
            outline: "none",
          }}
        />
      </div>

      {/* Full introduction */}
      <div
        style={{
          background: "rgba(76,175,80,0.08)",
          borderRadius: 12,
          padding: 16,
          border: "1px solid rgba(76,175,80,0.2)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <span
            style={{
              color: "#4caf50",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            🎤 Your Introduction:
          </span>
          <PlayBtn text={speakText} size={34} rate={0.5} />
        </div>
        <p
          style={{
            color: "#fff",
            fontSize: 17,
            lineHeight: 1.8,
            marginBottom: 8,
          }}
        >
          {fullIntro}
        </p>
        <p
          style={{
            color: "#ff6b6b",
            fontSize: 12,
            marginBottom: 4,
          }}
        >
          {fullRomaji}
        </p>
        <p style={{ color: "#81d4fa", fontSize: 12 }}>{fullHi}</p>
      </div>

      <div
        style={{
          marginTop: 10,
          padding: 10,
          background: "rgba(255,183,71,0.06)",
          borderRadius: 8,
        }}
      >
        <p style={{ color: "#ffb347", fontSize: 11 }}>
          💡 Practice this 10 times daily. Record yourself & compare with the ▶
          audio! / रोज़ 10 बार अभ्यास करें, खुद को रिकॉर्ड करें।
        </p>
      </div>
    </SectionCard>
  );
}

function NumbersLesson() {
  return (
    <SectionCard
      title="Numbers 1–10"
      titleHi="संख्या 1 से 10"
      icon="🔢"
      accent="#a78bfa"
    >
      <p
        style={{
          color: "rgba(255,255,255,0.4)",
          fontSize: 12,
          marginBottom: 14,
        }}
      >
        Tap any number to hear it. Practice counting 1–10 aloud daily.
        <br />
        <span style={{ color: "#81d4fa" }}>
          सुनने के लिए टैप करें। रोज़ 1-10 तक ज़ोर से गिनने का अभ्यास करें।
        </span>
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))",
          gap: 8,
        }}
      >
        {NUMBERS_BASIC.map((n, i) => (
          <div
            key={i}
            onClick={() => speak(n.jp, 0.5)}
            style={{
              padding: "14px 8px",
              background: "rgba(255,255,255,0.03)",
              borderRadius: 10,
              textAlign: "center",
              cursor: "pointer",
              border: "1px solid rgba(255,255,255,0.05)",
              transition: "all 0.15s",
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: "rgba(255,255,255,0.25)",
              }}
            >
              {n.num}
            </div>
            <div
              style={{
                fontSize: 28,
                color: "#fff",
                fontWeight: 300,
                margin: "4px 0",
              }}
            >
              {n.kanji}
            </div>
            <div
              style={{
                fontSize: 14,
                color: "#a78bfa",
                fontWeight: 600,
              }}
            >
              {n.jp}
            </div>
            <div style={{ fontSize: 11, color: "#ff6b6b" }}>
              {n.romaji}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "#81d4fa",
                marginTop: 2,
              }}
            >
              {n.hi}
            </div>
            <div style={{ marginTop: 6 }}>
              <PlayBtn text={n.jp} size={22} rate={0.5} />
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function GrammarLesson() {
  const [gIdx, setGIdx] = useState(0);
  const g = FIRST_GRAMMAR[gIdx];

  return (
    <SectionCard
      title="Your First Grammar"
      titleHi="पहला व्याकरण — सबसे ज़रूरी"
      icon="📐"
    >
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {FIRST_GRAMMAR.map((_, i) => (
          <button
            key={i}
            onClick={() => setGIdx(i)}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              border: "none",
              fontSize: 12,
              background:
                gIdx === i ? "#ff6b6b" : "rgba(255,255,255,0.05)",
              color: "#fff",
              cursor: "pointer",
              fontWeight: gIdx === i ? 600 : 400,
            }}
          >
            Pattern {i + 1}
          </button>
        ))}
      </div>

      <div
        style={{
          background: "rgba(0,0,0,0.15)",
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
        }}
      >
        <h4
          style={{
            color: "#fff",
            fontSize: 22,
            fontWeight: 300,
            marginBottom: 2,
          }}
        >
          {g.title}
        </h4>
        <p
          style={{
            color: "#81d4fa",
            fontSize: 14,
            marginBottom: 12,
          }}
        >
          {g.titleHi}
        </p>
        <p
          style={{
            color: "rgba(255,255,255,0.5)",
            fontSize: 13,
            marginBottom: 4,
            lineHeight: 1.6,
          }}
        >
          {g.explain}
        </p>
        <p
          style={{
            color: "rgba(129,212,250,0.5)",
            fontSize: 12,
            lineHeight: 1.5,
          }}
        >
          {g.explainHi}
        </p>
      </div>

      {g.examples.map((ex, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 14px",
            background: "rgba(255,255,255,0.02)",
            borderRadius: 8,
            marginBottom: 6,
            border: "1px solid rgba(255,255,255,0.03)",
          }}
        >
          <div style={{ flex: 1 }}>
            <p style={{ color: "#fff", fontSize: 16 }}>{ex.jp}</p>
            <p
              style={{
                color: "#ff6b6b",
                fontSize: 11,
                marginTop: 2,
              }}
            >
              {ex.romaji}
            </p>
            <div style={{ display: "flex", gap: 8, marginTop: 3 }}>
              <span style={{ color: "#ffb347", fontSize: 12 }}>
                {ex.en}
              </span>
              <span style={{ color: "#81d4fa", fontSize: 12 }}>
                {ex.hi}
              </span>
            </div>
          </div>
          <PlayBtn
            text={ex.jp.replace(/ /g, "")}
            size={28}
            rate={0.5}
          />
        </div>
      ))}

      <div
        style={{
          marginTop: 12,
          padding: 12,
          background: "rgba(255,183,71,0.08)",
          borderRadius: 8,
          borderLeft: "3px solid #ffb347",
        }}
      >
        <p
          style={{
            color: "#ffb347",
            fontSize: 12,
            fontWeight: 600,
            marginBottom: 4,
          }}
        >
          🇮🇳 Hindi ↔ Japanese:
        </p>
        <p
          style={{
            color: "rgba(255,255,255,0.55)",
            fontSize: 12,
            lineHeight: 1.5,
          }}
        >
          {g.hindiCompare}
        </p>
      </div>
    </SectionCard>
  );
}

function StudyPlanView() {
  const [expanded, setExpanded] = useState(0);
  return (
    <SectionCard
      title="6-Month Roadmap"
      titleHi="6 महीने का पूरा रोडमैप — हफ़्ते दर हफ़्ते"
      icon="🗺️"
    >
      <p
        style={{
          color: "rgba(255,255,255,0.4)",
          fontSize: 12,
          marginBottom: 14,
        }}
      >
        Week-by-week plan with daily time. Follow with discipline = JLPT N3 in 6
        months.
        <br />
        <span style={{ color: "#81d4fa" }}>
          रोज़ के समय के साथ साप्ताहिक योजना। अनुशासन = 6 महीने में N3।
        </span>
      </p>

      {STUDY_PLAN.map((m, mi) => (
        <div key={mi} style={{ marginBottom: 8 }}>
          <div
            onClick={() => setExpanded(expanded === mi ? -1 : mi)}
            style={{
              padding: "14px 16px",
              borderRadius:
                expanded === mi ? "12px 12px 0 0" : 12,
              background:
                expanded === mi
                  ? "rgba(255,107,107,0.08)"
                  : "rgba(255,255,255,0.025)",
              cursor: "pointer",
              border: "1px solid rgba(255,255,255,0.05)",
              borderBottom: expanded === mi ? "none" : undefined,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 11,
                  color: "#ff6b6b",
                  fontWeight: 600,
                }}
              >
                Month {m.month} • {m.level}
              </span>
              <h4
                style={{
                  color: "#fff",
                  fontSize: 15,
                  marginTop: 2,
                  fontWeight: 500,
                }}
              >
                {m.title}
              </h4>
            </div>
            <span style={{ color: "rgba(255,255,255,0.3)" }}>
              {expanded === mi ? "▲" : "▼"}
            </span>
          </div>
          {expanded === mi && (
            <div
              style={{
                padding: "4px 16px 16px",
                background: "rgba(255,107,107,0.04)",
                borderRadius: "0 0 12px 12px",
                border: "1px solid rgba(255,255,255,0.05)",
                borderTop: "none",
              }}
            >
              {m.weeks.map((w, wi) => (
                <div
                  key={wi}
                  style={{
                    padding: "12px 0",
                    borderBottom:
                      wi < m.weeks.length - 1
                        ? "1px solid rgba(255,255,255,0.04)"
                        : "none",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        color: "#ff6b6b",
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      Week {wi + 1}
                    </span>
                    <span
                      style={{
                        color: "rgba(255,255,255,0.3)",
                        fontSize: 11,
                        background: "rgba(255,255,255,0.05)",
                        padding: "2px 8px",
                        borderRadius: 4,
                      }}
                    >
                      {w.daily}/day
                    </span>
                  </div>
                  <p
                    style={{
                      color: "#fff",
                      fontSize: 13,
                      marginBottom: 3,
                      lineHeight: 1.5,
                    }}
                  >
                    {w.focus}
                  </p>
                  <p
                    style={{
                      color: "rgba(255,255,255,0.35)",
                      fontSize: 11,
                    }}
                  >
                    📋 {w.tasks}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </SectionCard>
  );
}

// ─── SECTION CONFIG ──────────────────────────────────────────────────────────

interface SectionDef {
  id: string;
  icon: string;
  label: string;
  labelHi: string;
}

const SECTIONS: SectionDef[] = [
  { id: "start", icon: "🏠", label: "Start", labelHi: "शुरू" },
  { id: "vowels", icon: "🔤", label: "Vowels", labelHi: "स्वर" },
  { id: "hiragana", icon: "あ", label: "Hiragana", labelHi: "हिरागाना" },
  { id: "katakana", icon: "ア", label: "Katakana", labelHi: "कटाकाना" },
  { id: "quiz", icon: "✍️", label: "Quiz", labelHi: "क्विज़" },
  { id: "words", icon: "🎯", label: "Words", labelHi: "शब्द" },
  { id: "intro", icon: "🙋", label: "Intro", labelHi: "परिचय" },
  { id: "numbers", icon: "🔢", label: "Numbers", labelHi: "संख्या" },
  { id: "grammar", icon: "📐", label: "Grammar", labelHi: "व्याकरण" },
  { id: "plan", icon: "🗺️", label: "Plan", labelHi: "योजना" },
];

// ─── MAIN APP ────────────────────────────────────────────────────────────────

export default function Page() {
  useVoiceLoader();
  const [section, setSection] = useState("start");

  const goNext = (nextId: string) => {
    setSection(nextId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* HEADER */}
      <header
        style={{
          background:
            "linear-gradient(180deg, rgba(12,12,20,0.98), rgba(12,12,20,0.92))",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
          padding: "14px 16px",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            maxWidth: 720,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h1
              style={{ fontSize: 22, fontWeight: 700, lineHeight: 1 }}
            >
              <span style={{ color: "#ff6b6b" }}>日本</span>
              <span style={{ color: "#fff", fontWeight: 300 }}>Go!</span>
            </h1>
            <p
              style={{
                fontSize: 10,
                color: "rgba(255,255,255,0.25)",
                marginTop: 2,
                fontFamily: "DM Mono, monospace",
              }}
            >
              Zero → JLPT N3 • For Indian Learners
            </p>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              fontSize: 11,
              color: "rgba(255,255,255,0.25)",
            }}
          >
            🇮🇳 → 🇯🇵
          </div>
        </div>
      </header>

      {/* NAV */}
      <nav
        style={{
          padding: "8px 16px",
          position: "sticky",
          top: 52,
          zIndex: 99,
          background: "rgba(12,12,20,0.95)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid rgba(255,255,255,0.03)",
        }}
      >
        <div
          style={{
            maxWidth: 720,
            margin: "0 auto",
            display: "flex",
            gap: 3,
            overflowX: "auto",
            paddingBottom: 2,
          }}
        >
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => goNext(s.id)}
              style={{
                padding: "6px 10px",
                borderRadius: 8,
                border: "none",
                whiteSpace: "nowrap",
                background:
                  section === s.id
                    ? "rgba(255,107,107,0.15)"
                    : "transparent",
                color:
                  section === s.id
                    ? "#ff6b6b"
                    : "rgba(255,255,255,0.3)",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: section === s.id ? 600 : 400,
                display: "flex",
                alignItems: "center",
                gap: 3,
                borderBottom:
                  section === s.id
                    ? "2px solid #ff6b6b"
                    : "2px solid transparent",
              }}
            >
              <span>{s.icon}</span>
              <span className="nav-label">{s.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* CONTENT */}
      <main
        className="fade-in"
        key={section}
        style={{
          maxWidth: 720,
          margin: "0 auto",
          padding: "16px 16px 40px",
        }}
      >
        {section === "start" && (
          <>
            {/* Hero */}
            <div
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,107,107,0.06), rgba(12,12,20,0.8))",
                borderRadius: 16,
                padding: "28px 20px",
                marginBottom: 20,
                border: "1px solid rgba(255,107,107,0.12)",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 40, marginBottom: 6 }}>🎌</div>
              <h2
                style={{
                  fontSize: 24,
                  fontWeight: 300,
                  color: "#fff",
                }}
              >
                <span
                  style={{ fontWeight: 700, color: "#ff6b6b" }}
                >
                  जापानी
                </span>{" "}
                सीखें — शून्य से
              </h2>
              <p
                style={{
                  color: "rgba(255,255,255,0.4)",
                  fontSize: 13,
                  marginTop: 6,
                }}
              >
                Every character, word, and sentence has{" "}
                <strong style={{ color: "#ff6b6b" }}>
                  ▶ pronunciation audio
                </strong>
                . Learn step by step with Hindi explanations.
              </p>
              <p
                style={{
                  color: "#81d4fa",
                  fontSize: 12,
                  marginTop: 6,
                }}
              >
                हर अक्षर, शब्द और वाक्य में ▶ ऑडियो है। हिंदी में समझाया
                गया है।
              </p>
              <button
                onClick={() => goNext("vowels")}
                style={{
                  marginTop: 18,
                  padding: "12px 28px",
                  borderRadius: 10,
                  border: "none",
                  background: "#ff6b6b",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 4px 16px rgba(255,107,107,0.3)",
                }}
              >
                Start: 5 Vowels → शुरू करें
              </button>
            </div>

            {/* Steps list */}
            <SectionCard
              title="Learning Order"
              titleHi="सीखने का क्रम"
              icon="📖"
              accent="#ffb347"
            >
              <p
                style={{
                  color: "rgba(255,255,255,0.4)",
                  fontSize: 12,
                  marginBottom: 12,
                }}
              >
                Follow in order. Each section builds on the last.
              </p>
              {SECTIONS.filter((s) => s.id !== "start").map(
                (s, i) => (
                  <div
                    key={s.id}
                    onClick={() => goNext(s.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 12px",
                      background: "rgba(255,255,255,0.02)",
                      borderRadius: 8,
                      marginBottom: 4,
                      cursor: "pointer",
                      border:
                        "1px solid rgba(255,255,255,0.03)",
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "rgba(255,107,107,0.1)",
                        color: "#ff6b6b",
                        fontSize: 12,
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <span
                        style={{ color: "#fff", fontSize: 14 }}
                      >
                        {s.icon} {s.label}
                      </span>
                      <span
                        style={{
                          color: "rgba(255,255,255,0.25)",
                          fontSize: 11,
                          marginLeft: 8,
                        }}
                      >
                        {s.labelHi}
                      </span>
                    </div>
                    <span
                      style={{
                        color: "rgba(255,255,255,0.15)",
                        fontSize: 12,
                      }}
                    >
                      →
                    </span>
                  </div>
                )
              )}
            </SectionCard>

            <div
              style={{
                background: "rgba(76,175,80,0.06)",
                borderRadius: 12,
                padding: 14,
                border: "1px solid rgba(76,175,80,0.15)",
              }}
            >
              <p
                style={{
                  color: "#4caf50",
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 4,
                }}
              >
                🔊 Audio Pronunciation in Every Lesson!
              </p>
              <p
                style={{
                  color: "rgba(255,255,255,0.4)",
                  fontSize: 12,
                }}
              >
                Tap the ▶ button next to any character, word, or sentence
                to hear correct Japanese pronunciation.
              </p>
              <p
                style={{
                  color: "rgba(129,212,250,0.5)",
                  fontSize: 11,
                  marginTop: 4,
                }}
              >
                किसी भी अक्षर, शब्द या वाक्य के पास ▶ बटन दबाकर सही
                जापानी उच्चारण सुनें।
              </p>
            </div>
          </>
        )}

        {section === "vowels" && (
          <>
            <VowelLesson />
            <NextButton
              onClick={() => goNext("hiragana")}
              label="Next: Full Hiragana"
              labelHi="अगला: हिरागाना"
            />
          </>
        )}

        {section === "hiragana" && (
          <>
            <KanaLearner
              rows={HIRAGANA_ROWS}
              title="Hiragana ひらがな — Row by Row"
              titleHi="हिरागाना — पंक्ति दर पंक्ति"
              icon="あ"
              accent="#ff6b6b"
              footerNote="✏️ Write each character 10–20 times on paper while saying it aloud. This is the #1 way to memorize! / हर अक्षर कागज़ पर 10-20 बार लिखें और ज़ोर से बोलें।"
            />
            <NextButton
              onClick={() => goNext("katakana")}
              label="Next: Katakana"
              labelHi="अगला: कटाकाना"
            />
          </>
        )}

        {section === "katakana" && (
          <>
            <KanaLearner
              rows={KATAKANA_ROWS}
              title="Katakana カタカナ — For Foreign Words"
              titleHi="कटाकाना — विदेशी शब्दों की लिपि"
              icon="ア"
              accent="#a78bfa"
              footerNote="🌍 Indian words in Katakana: インド (India), カレー (Curry), ナマステ (Namaste), ヨガ (Yoga), チャイ (Chai)"
            />
            <NextButton
              onClick={() => goNext("quiz")}
              label="Next: Test Yourself"
              labelHi="अगला: खुद को परखें"
            />
          </>
        )}

        {section === "quiz" && (
          <>
            <KanaQuiz />
            <NextButton
              onClick={() => goNext("words")}
              label="Next: First 10 Words"
              labelHi="अगला: पहले 10 शब्द"
            />
          </>
        )}

        {section === "words" && (
          <>
            <FirstWordsLesson />
            <NextButton
              onClick={() => goNext("intro")}
              label="Next: Self Introduction"
              labelHi="अगला: आत्म परिचय"
            />
          </>
        )}

        {section === "intro" && (
          <>
            <SelfIntroLesson />
            <NextButton
              onClick={() => goNext("numbers")}
              label="Next: Numbers"
              labelHi="अगला: संख्या"
            />
          </>
        )}

        {section === "numbers" && (
          <>
            <NumbersLesson />
            <NextButton
              onClick={() => goNext("grammar")}
              label="Next: First Grammar"
              labelHi="अगला: व्याकरण"
            />
          </>
        )}

        {section === "grammar" && (
          <>
            <GrammarLesson />
            <NextButton
              onClick={() => goNext("plan")}
              label="Next: 6-Month Plan"
              labelHi="अगला: पूरी योजना"
            />
          </>
        )}

        {section === "plan" && <StudyPlanView />}
      </main>

      {/* FOOTER */}
      <footer
        style={{
          textAlign: "center",
          padding: "20px 16px 28px",
          borderTop: "1px solid rgba(255,255,255,0.03)",
        }}
      >
        <p
          style={{
            color: "rgba(255,255,255,0.15)",
            fontSize: 10,
            fontFamily: "DM Mono, monospace",
          }}
        >
          日本Go! v2.0 — Zero to N3 for Indian Learners
        </p>
        <p
          style={{
            color: "rgba(255,255,255,0.1)",
            fontSize: 10,
            marginTop: 2,
          }}
        >
          अनुशासन से 6 महीने में N3 🇮🇳→🇯🇵
        </p>
      </footer>
    </>
  );
}
