// Which skills fit the time, money and schooling you have, and what you like doing.
export const LANES = { A: 'Basics', B: 'Thinking', C: 'Working with people', D: 'Computers', E: 'Trades and factories', F: 'Care and health', G: 'Green energy', H: 'Farming', I: 'Money and business', J: 'Shops, hotels and delivery', K: 'Safety and rules' };
export const STOPS = [[1, '1 week'], [2, '2 weeks'], [4, '1 month'], [6, '6 weeks'], [8, '2 months'], [13, '3 months'], [17, '4 months'], [21, '5 months'], [26, '6 months'], [39, '9 months'], [52, '1 year'], [78, '18 months'], [104, '2 years'], [156, '3 years']];
export const EDU = ['Below Class 10', 'Class 10', 'Class 12', 'ITI or diploma', 'Degree'];
export const MONEY = ['Nothing', 'Up to ₹5,000', 'Up to ₹50,000', 'More'];
export const WANT = [['', 'Anything'], ['pay', 'A steady salary'], ['own', 'My own work'], ['out', 'A job abroad'], ['ai', 'Safe from AI']];
export const LIKE = ['People', 'My hands', 'Numbers', 'Computers', 'Words', 'Making things look good', 'Moving about', 'Puzzles', 'Getting details right'];
export const AI = { INS: ['Safe from AI', 'It needs hands, a licence or trust, so a machine cannot do it for you.'], AUG: ['AI makes you faster', 'Learn it together with the AI tools. The person who uses them keeps the job.'], SUB: ['AI is taking this over', 'Use it as a way in, and move up within two or three years.'] };
export const START = { w: 13, edu: 2, co: 1, want: '', like: [], sort: '' };

export const pos = (w) => Math.log(w + 1) / Math.log(157);                       // 0 at the start line, 1 at three years
export const stopFor = (p) => STOPS.reduce((b, s, i) => Math.abs(pos(s[0]) - p) < Math.abs(pos(STOPS[b][0]) - p) ? i : b, 0);
export const long = (w) => w < 13 ? [w, w === 1 ? 'week' : 'weeks'] : w < 52 ? [Math.round(w / 4.345), 'months'] : [Math.round(w / 26) / 2, w < 65 ? 'year' : 'years'];
const HELP = ['git-version-control', 'prompting', 'creative-ideation', 'data-visualisation-and-storytelling', 'empathy'];
export const base = (s) => !s.p && 'ABC'.includes(s.c) || HELP.includes(s.k);          // helps in every job, but nobody hires for it alone

const wants = { pay: (s) => s.v <= 2, own: (s) => s.v >= 4, out: (s) => s.ov, ai: (s) => s.ai === 'INS' };
const pull = (s, q) => {
  let n = s.d * 1.3 + { INS: 1.6, AUG: 0.7, SUB: -2.4 }[s.ai];
  if (s.p) n += Math.min(3.2, Math.log2((s.p[0] * 3 + s.p[1]) / 4 / 13000)) * 0.75;
  if (/commission|fee-based|highly variable/i.test(s.pay)) n -= 1.6;
  if (q.like.length) n += q.like.reduce((a, i) => a + s.r[i] - 3, 0) / q.like.length * 2.2 + (Math.min(...q.like.map((i) => s.r[i])) >= 4 ? 1.2 : 0);
  if (s.k === 'delivery-work' && q.w > 4) n -= 1.2;                              // work for today, not a trade to train for
  return n - s.w / q.w * 0.6;
};
export function find(all, q) {
  const list = all.filter((s) => !q.want || wants[q.want](s)), lack = (s) => [s.w > q.w && 'w', s.co > q.co && 'co', s.eg > q.edu && 'edu'].filter(Boolean);
  const by = { fast: (a, b) => a.w - b.w || pull(b, q) - pull(a, q), pay: (a, b) => (b.p ? b.p[0] + b.p[1] : 0) - (a.p ? a.p[0] + a.p[1] : 0) }[q.sort] || ((a, b) => pull(b, q) - pull(a, q));
  const ok = list.filter((s) => !lack(s).length), fits = ok.filter((s) => !base(s)).sort(by), also = ok.filter(base).sort((a, b) => pull(b, q) - pull(a, q));
  const near = list.filter((s) => !base(s)).map((s) => [s, lack(s)]).filter(([s, l]) => l.length === 1 && (l[0] !== 'w' || s.w <= Math.max(4, q.w * 1.7)) && (l[0] !== 'co' || s.co === q.co + 1) && (l[0] !== 'edu' || s.eg === q.edu + 1)).sort((a, b) => pull(b[0], q) - pull(a[0], q));
  return { fits, also, near };
}
export const why = (s, [k], q) => k === 'w' ? `Takes ${long(s.w).join(' ')}` : k === 'co' ? `Cost: ${s.col}` : `Asks for ${s.e}`;

const enc = encodeURIComponent, dash = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export function boards(s, kw) {
  if (!kw) return [];
  const L = [['Naukri', `https://www.naukri.com/${dash(kw)}-jobs`], ['LinkedIn', `https://www.linkedin.com/jobs/search/?keywords=${enc(kw)}&location=India`], ['Indeed', `https://in.indeed.com/jobs?q=${enc(kw)}`]];
  if ('BDI'.includes(s.c) || s.eg >= 4) L.push(['Internshala', `https://internshala.com/internships/keywords-${enc(kw.toLowerCase())}/`]); else L.push(['Apna', 'https://apna.co'], ['Paid apprenticeships', 'https://www.apprenticeshipindia.gov.in']);
  return L;
}
export const TONGUES = ['Hindi', 'English', 'Marathi', 'Bengali', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Gujarati', 'Punjabi', 'Odia', 'Urdu'];
export const videos = (s, kw, t) => `https://www.youtube.com/results?search_query=${enc(`${kw ? kw.replace(/ (fresher|executive|associate)$/, '') : s.n.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim()} course in ${t}`)}`;
