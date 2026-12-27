// What the front page shows before the engine loads. The syllables come from the engine itself (lookupOffline);
// 1 is the loud syllable, 2 a half-loud one, 0 a soft one.
export const HERO = [
  { word: 'comfortable', parts: [['कम्फ़्', 1], ['टर्', 0], ['बल', 0]], why: 'Three beats, not four. The “or” is gone.' },
  { word: 'photographer', parts: [['फ़', 0], ['टा', 1], ['ग्र', 0], ['फ़र', 0]], why: 'In “photograph” the first beat is loud. Add “er” and the loud beat moves.' },
  { word: 'hotel', parts: [['हो', 0], ['टेल', 1]], why: 'The second half is loud. Many of us stress the first.' },
  { word: 'Wednesday', parts: [['वेन्ज़्', 1], ['डे', 0]], why: 'Two beats. The first “d” is silent.' },
  { word: 'develop', parts: [['डि', 0], ['व़े', 1], ['लप', 0]], why: 'The middle is loud, and the end is almost swallowed.' },
  { word: 'Hermès', parts: [['एर्', 0], ['मेज़', 1]], why: 'It is French, so the H is silent and the end is loud.' },
  { word: 'jewellery', parts: [['जू', 1], ['अल्', 0], ['री', 0]], why: 'Say “jewel”, then a quick “ree”.' }
];
export const WRONG = ['Porsche', 'Nike', 'Hermès', 'Peugeot', 'Lamborghini', 'Nutella', 'Nestlé', 'Volkswagen', 'Versace', 'Moët', 'Adobe', 'Nvidia'];
export const TRY = ['comfortable', 'vegetable', 'temperature', 'February', 'Wednesday', 'colonel', 'entrepreneur', 'pronunciation', 'jewellery', 'squirrel'];
export const START = [
  { name: 'The three sounds of -ed', statement: 'Walked ends in t, played ends in d, and only wanted gets an extra “id”.' },
  { name: 'The three sounds of -s', statement: 'Cats ends in s, dogs ends in z, and buses gets an extra “iz”.' },
  { name: 'What makes a beat loud', statement: 'It is louder, longer and higher. Every other beat shrinks.' },
  { name: 'Nouns first, verbs second', statement: 'A REcord is a thing. To reCORD is something you do.' }
];
