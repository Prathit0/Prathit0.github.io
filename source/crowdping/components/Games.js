'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ACT, DARE, LETTERS, LIKELY, NAME5, NEVER, RATHER, SECRET, TRUTH } from '../data/decks';
import { known } from '../lib/people';
import { beep, boom, buzz, shuffle, useAwake, useClock, useDeck, useSaved, win } from '../lib/play';

const usePlayers = () => useSaved('hpf_players', []);
const useLate = () => useSaved('hpf_late', false);
const mix = (d, late) => late ? [...d.late, ...d.all] : d.all;

function Players({ min = 3, max = 20, go, start = 'Start', children }) {
  const [ps, setPs] = usePlayers(), [n, setN] = useState(''), [crew, setCrew] = useState([]);
  useEffect(() => { setCrew(known()); }, []);
  const rest = crew.filter(x => !ps.some(p => p.toLowerCase() === x.toLowerCase())).slice(0, 8);
  const add = e => { e.preventDefault(); const names = n.split(',').map(x => x.trim().slice(0, 14)).filter(x => x && !ps.some(p => p.toLowerCase() === x.toLowerCase())); if (names.length) setPs([...ps, ...names].slice(0, max)); setN(''); };
  return (
    <div className="mid">
      <h2>Who is playing?</h2>
      <form className="row" onSubmit={add}><input id="pname" value={n} onChange={e => setN(e.target.value)} placeholder="Name, or many with commas" aria-label="Player name" autoComplete="off" enterKeyHint="done" /><button className="b">Add</button></form>
      <ul className="names">{ps.map(p => <li key={p}><button onClick={() => setPs(ps.filter(x => x !== p))} aria-label={`Remove ${p}`}>{p} <i aria-hidden="true">×</i></button></li>)}</ul>
      {rest.length > 0 && <div className="pickers" aria-label="From your crew">{rest.map(x => <button key={x} onClick={() => setPs([...ps, x].slice(0, max))}>+ {x}</button>)}</div>}
      {children}
      <button className="b big" disabled={ps.length < min} onClick={() => go(ps)}>{ps.length < min ? `Add ${min - ps.length} more` : start}</button>
    </div>
  );
}
function Late() {
  const [late, setLate] = useLate(), [ask, setAsk] = useState(false);
  if (ask) return <div className="ask"><p>These cards are for adults. Is everyone here 18 or older?</p><div className="row"><button className="b" onClick={() => { setLate(true); setAsk(false); }}>Yes, everyone</button><button className="b line" onClick={() => setAsk(false)}>No</button></div></div>;
  return <label className="sw"><input type="checkbox" id="late" checked={late} onChange={e => { if (e.target.checked) setAsk(true); else setLate(false); }} /><span>After dark cards (18+)</span></label>;
}
const Skip = () => <p className="small">Anyone can skip any card, with no reason and no penalty.</p>;

function Imposter() {
  const [g, setG] = useState(null), [i, setI] = useState(0), [see, setSee] = useState(false), clock = useClock(boom);
  const deal = ps => { const [w, hint] = SECRET[Math.floor(Math.random() * SECRET.length)]; setG({ ps: shuffle(ps), bad: ps[Math.floor(Math.random() * ps.length)], w, hint, first: ps[Math.floor(Math.random() * ps.length)] }); setI(0); setSee(false); };
  if (!g) return <Players go={deal} start="Deal the secret word"><p className="small">Everyone gets the same word except one person, who has to bluff.</p></Players>;
  if (i < g.ps.length) { const me = g.ps[i], bad = me === g.bad;
    return <div className="mid"><p>Pass the phone to</p><h2 className="huge">{me}</h2>{see ? <><div className="card">{bad ? <><b>You are the imposter</b><p>Clue: {g.hint.toLowerCase()}</p></> : <><p>The word is</p><b>{g.w}</b></>}</div><button className="b big" onClick={() => { setSee(false); setI(i + 1); }}>Hide it and pass on</button></> : <button className="b big" onClick={() => { setSee(true); buzz(30); }}>I am {me}. Show me</button>}</div>; }
  if (g.done) return <div className="mid"><p>The imposter was</p><h2 className="huge">{g.bad}</h2><p>The word was <b>{g.w}</b>.</p><button className="b big" onClick={() => deal(g.ps)}>Play again</button><button className="b line" onClick={() => setG(null)}>Change players</button></div>;
  return <div className="mid"><h2>{g.first} starts</h2><p>Go round twice. Each person says one word about the secret. Too vague and you look guilty. Too clear and the imposter learns it.</p>{clock.on ? <div className="clock">{clock.left}</div> : <button className="b" onClick={() => clock.start(120)}>Start a 2-minute argument</button>}<p>Then count to three and point.</p><button className="b big" onClick={() => { clock.stop(); win(); setG({ ...g, done: true }); }}>Reveal the imposter</button></div>;
}

function Charades() {
  const cats = Object.keys(ACT), [cat, setCat] = useState(cats[0]), [secs, setSecs] = useState(60), [st, setSt] = useState('set'), [card, setCard] = useState(''), [got, setGot] = useState([]), [sc, setSc] = useState([0, 0]), [team, setTeam] = useState(0);
  const deal = useDeck(ACT[cat]); const clock = useClock(() => { boom(); setSt('end'); });
  const begin = () => { setGot([]); setCard(deal()); setSt('on'); clock.start(secs); beep(700, 200); };
  const next = ok => { setGot(a => [...a, [card, ok]]); beep(ok ? 988 : 300, 120, 'triangle', .2); buzz(ok ? 40 : 15); setCard(deal()); };
  const pts = got.filter(x => x[1]).length;
  if (st === 'on') return <div className="mid act"><div className="clock">{clock.left}</div><h2 className="huge">{card}</h2><div className="two"><button className="b line" onClick={() => next(false)}>Skip</button><button className="b big" onClick={() => next(true)}>They got it</button></div><button className="lnk" onClick={() => { clock.stop(); setSt('end'); }}>End this turn</button></div>;
  if (st === 'end') return <div className="mid"><h2>Team {team + 1} got {pts}</h2><ul className="res">{got.map(([c, ok], i) => <li key={i} className={ok ? 'ok' : ''}>{c}</li>)}</ul><button className="b big" onClick={() => { const n = [...sc]; n[team] += pts; setSc(n); setTeam(1 - team); setSt('set'); }}>Add {pts} and pass to team {2 - team}</button></div>;
  return <div className="mid"><div className="vs"><div className={team ? '' : 'on'}><span>Team 1</span><b>{sc[0]}</b></div><div className={team ? 'on' : ''}><span>Team 2</span><b>{sc[1]}</b></div></div><p>Team {team + 1}, one of you holds the phone and acts. No talking, no pointing at things.</p><div className="pickers">{cats.map(c => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div><div className="pickers">{[45, 60, 90].map(s => <button key={s} aria-pressed={s === secs} onClick={() => setSecs(s)}>{s} seconds</button>)}</div><button className="b big" onClick={begin}>Start</button></div>;
}

function TruthDare() {
  const [late] = useLate(), T = useMemo(() => mix(TRUTH, late), [late]), D = useMemo(() => mix(DARE, late), [late]), t = useDeck(T), d = useDeck(D);
  const [ps, setPs] = useState(null), [turn, setTurn] = useState(0), [rot, setRot] = useState(0), [st, setSt] = useState('spin'), [card, setCard] = useState(null);
  if (!ps) return <Players min={2} go={p => setPs(p)}><Late /></Players>;
  const spin = () => { const n = ps.length; let k; do k = Math.floor(Math.random() * n); while (n > 2 && k === turn); const goal = k * 360 / n; setRot(r => r + 1440 + ((goal - r % 360) + 360) % 360); setSt('going'); let c = 0; const id = setInterval(() => { beep(400 + c * 12, 25); if (++c > 16) clearInterval(id); }, 130); setTimeout(() => { setTurn(k); setSt('choose'); win(); }, 2700); };
  if (st === 'card') return <div className="mid"><p>{ps[turn]}, {card[0]}</p><div className="card talk"><b>{card[1]}</b></div><button className="b big" onClick={() => setSt('spin')}>Done. Spin again</button><button className="b line" onClick={() => setCard([card[0], card[0] === 'truth' ? t() : d()])}>Different card</button><Skip /></div>;
  return <div className="mid"><div className="ring">{ps.map((p, i) => { const a = i / ps.length * 2 * Math.PI; return <span key={p} className={st === 'choose' && i === turn ? 'hit' : ''} style={{ left: 50 + 43 * Math.sin(a) + '%', top: 50 - 43 * Math.cos(a) + '%' }}>{p}</span>; })}<svg viewBox="0 0 60 200" style={{ transform: `rotate(${rot}deg)` }} aria-hidden="true"><path d="M12 80q0-18 10-26V20h16v34q10 8 10 26v104q0 10-10 10H22q-10 0-10-10z" fill="#2a0c2e" /><path d="M12 100h36v44H12z" fill="#fff" /><path d="M19 4h22v18H19z" fill="#ff5a36" /></svg></div>
    {st === 'choose' ? <><h2>{ps[turn]}</h2><div className="two"><button className="b big" onClick={() => { setCard(['truth', t()]); setSt('card'); }}>Truth</button><button className="b big hot" onClick={() => { setCard(['dare', d()]); setSt('card'); }}>Dare</button></div></> : <button className="b big" disabled={st === 'going'} onClick={spin}>{st === 'going' ? 'Spinning' : 'Spin the bottle'}</button>}</div>;
}

const TINT = ['#ffd23f', '#3ddbd0', '#ff9ccb', '#ffffff', '#ff5a36', '#8fd14f', '#7fb4ff', '#ffb27a', '#d9a7ff', '#c7f0d8'];
function Pick() {
  const box = useRef(null), pts = useRef(new Map()), tm = useRef(0), [v, setV] = useState([]), [w, setW] = useState(null);
  const show = () => setV([...pts.current].map(([id, p]) => ({ id, ...p })));
  const arm = () => { clearTimeout(tm.current); if (pts.current.size < 2) return; tm.current = setTimeout(() => { const ids = [...pts.current.keys()]; const id = ids[Math.floor(Math.random() * ids.length)]; setW(id); win(); buzz([60, 40, 200]); }, 2600); beep(500, 50); };
  useEffect(() => { const el = box.current, no = e => e.preventDefault(); el.addEventListener('touchstart', no, { passive: false }); return () => { el.removeEventListener('touchstart', no); clearTimeout(tm.current); }; }, []);
  const at = e => { const r = box.current.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = e => { if (w !== null) { if (pts.current.size) return; setW(null); } const used = [...pts.current.values()].map(p => p.c); pts.current.set(e.pointerId, { ...at(e), c: TINT.find(c => !used.includes(c)) || '#fff' }); show(); arm(); };
  const move = e => { const p = pts.current.get(e.pointerId); if (p) { Object.assign(p, at(e)); show(); } };
  const up = e => { pts.current.delete(e.pointerId); if (w === null) { show(); arm(); } else if (!pts.current.size) setTimeout(() => { if (!pts.current.size) { setW(null); show(); } }, 1600); };
  return <div className="pick" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={w !== null ? { background: v.find(p => p.id === w)?.c } : undefined}>
    {(w === null ? v : v.filter(p => p.id === w)).map(p => <i key={p.id} className={w === p.id ? 'won' : ''} style={{ left: p.x, top: p.y, '--c': w === p.id ? '#2a0c2e' : p.c }} />)}
    <p>{w !== null ? 'You!' : v.length > 1 ? 'Hold still' : v.length ? 'One more finger, at least' : 'Everyone puts one finger on the screen and holds it there'}</p></div>;
}

function Cards({ deck, lead, foot, late: L }) {
  const [late] = useLate(), cards = useMemo(() => mix(deck, late), [deck, late]), deal = useDeck(cards), [c, setC] = useState(null), [n, setN] = useState(0);
  if (c === null) return <div className="mid"><h2>{lead[0]}</h2><p>{lead[1]}</p>{L && <Late />}<button className="b big" onClick={() => { setC(deal()); setN(1); }}>First card</button></div>;
  return <div className="mid"><p>{foot[0]}</p><button key={n} className="card talk tap" onClick={() => { setC(deal()); setN(n + 1); beep(600, 40); }}><b>{foot[1](c)}</b><span>Tap for the next one</span></button><p className="small">Card {n}</p><Skip /></div>;
}
const Never = () => <Cards late deck={NEVER} lead={['Ten fingers up', 'Read the card aloud. If you have done it, put one finger down. Last person with fingers left is either innocent or lying.']} foot={['Never have I ever', c => c]} />;
const Likely = () => <Cards late deck={LIKELY} lead={['Point on three', 'Read the card, count to three, and everybody points at one person. The one with most fingers takes a sip, tells the story or takes a bow.']} foot={['Who is most likely to', c => c + '?']} />;

function Rather() {
  const [late] = useLate(), cards = useMemo(() => mix(RATHER, late), [late]), deal = useDeck(cards), [c, setC] = useState(null), [v, setV] = useState([0, 0]);
  const next = () => { setC(deal()); setV([0, 0]); };
  if (!c) return <div className="mid"><h2>No “both”. No “neither”.</h2><p>Everyone taps a side. The smaller side has to defend its choice for thirty seconds.</p><Late /><button className="b big" onClick={next}>Start</button></div>;
  const all = v[0] + v[1];
  return <div className="split">{c.map((x, i) => <button key={x} className={i ? 'r' : 'l'} style={{ flexGrow: 1 + (all ? v[i] / all * 1.6 : .8) }} onClick={() => { const n = [...v]; n[i]++; setV(n); beep(i ? 520 : 680, 60); }}><b>{x}</b><span>{v[i] ? v[i] + (v[i] === 1 ? ' vote' : ' votes') : 'Tap to vote'}</span></button>)}<button className="b" onClick={next}>Next question</button></div>;
}

function Bomb() {
  const deal = useDeck(NAME5), [st, setSt] = useState('set'), [cat, setCat] = useState(''), t = useRef([]);
  const stop = () => { t.current.forEach(clearTimeout); t.current = []; };
  useEffect(() => stop, []);
  const go = () => { setCat(deal()); setSt('on'); const end = Date.now() + 14000 + Math.random() * 36000; const tick = () => { const l = end - Date.now(); if (l <= 0) { boom(); setSt('boom'); return; } beep(l < 6000 ? 1000 : 700, 40); t.current.push(setTimeout(tick, Math.max(130, Math.min(900, l / 22)))); }; tick(); };
  if (st === 'on') return <div className="mid"><p>Say one, then pass the phone</p><h2 className="huge">{cat[0].toUpperCase() + cat.slice(1)}</h2><svg className="bombs" viewBox="0 0 120 100" aria-hidden="true"><circle cx="56" cy="60" r="34" fill="#2a0c2e" /><path d="M66 20l16 9-9 15-16-9z" fill="#2a0c2e" /><path d="M78 22q12-18 24-6" stroke="#2a0c2e" strokeWidth="5" fill="none" /><circle className="spark" cx="103" cy="15" r="8" fill="#ff5a36" /></svg><p className="small">No repeats. Whoever holds it when it goes off is out.</p></div>;
  if (st === 'boom') return <div className="mid"><h2 className="huge">Boom!</h2><p>Whoever is holding the phone loses this round.</p><button className="b big" onClick={go}>Light another</button></div>;
  return <div className="mid"><h2>Hold it as short as you can</h2><p>You get a subject. Say one thing that fits and pass the phone. It goes off at a random moment, so turn the sound up.</p><button className="b big" onClick={go}>Light the fuse</button></div>;
}

function Five() {
  const deal = useDeck(NAME5), [c, setC] = useState(''), [st, setSt] = useState('set'), clock = useClock(() => { boom(); setSt('up'); });
  const go = () => { setC(deal()); setSt('on'); clock.start(12); };
  return st === 'set' ? <div className="mid"><h2>Five things in twelve seconds</h2><p>Hand the phone to someone. The rest of you count on your fingers.</p><button className="b big" onClick={go}>Go</button></div> :
    <div className="mid"><p>Name five</p><h2 className="huge">{c}</h2>{st === 'on' ? <div className="clock">{clock.left}</div> : <p>{st === 'up' ? 'Time is up.' : 'Well done.'}</p>}{st === 'on' ? <button className="b big" onClick={() => { clock.stop(); win(); setSt('ok'); }}>Got all five</button> : <button className="b big" onClick={go}>Next person</button>}</div>;
}

function Antakshari() {
  const deal = useDeck(LETTERS), [l, setL] = useState(''), [team, setTeam] = useState(0), [sc, setSc] = useState([0, 0]), [up, setUp] = useState(false), clock = useClock(() => { boom(); setUp(true); });
  const turn = (t, pts) => { if (pts) { const n = [...sc]; n[pts[0]] += pts[1]; setSc(n); } setTeam(t); setL(deal()); setUp(false); clock.start(30); };
  return <div className="mid"><div className="vs"><div className={team ? '' : 'on'}><span>Team 1</span><b>{sc[0]}</b></div><div className={team ? 'on' : ''}><span>Team 2</span><b>{sc[1]}</b></div></div>
    {!l ? <><h2>बैठे बैठे क्या करें?</h2><p>The phone gives a letter. Sing a song that starts with it before the clock runs out. Two lines at least.</p><button className="b big" onClick={() => turn(0)}>Give team 1 a letter</button></> :
      <><div className="letter" lang="hi">{l}</div>{up ? <p>Time is up. The point goes to team {2 - team}.</p> : <div className="clock">{clock.left}</div>}{up ? <button className="b big" onClick={() => turn(1 - team, [1 - team, 1])}>Next letter for team {2 - team}</button> : <button className="b big" onClick={() => { win(); turn(1 - team, [team, 1]); }}>Team {team + 1} sang it</button>}<button className="lnk" onClick={() => setL(deal())}>Impossible letter, change it</button></>}</div>;
}

function Mafia() {
  const [g, setG] = useState(null), [i, setI] = useState(0), [see, setSee] = useState(false), [night, setNight] = useState(-1);
  const deal = ps => { const m = Math.max(1, Math.floor(ps.length / 4)), r = shuffle([...Array(m).fill('Mafia'), 'Doctor', 'Detective', ...Array(Math.max(0, ps.length - m - 2)).fill('Villager')]); setG({ ps, r, out: [] }); setI(0); setSee(false); setNight(-1); };
  const DO = { Mafia: 'Each night, agree silently on one person to remove. By day, act shocked.', Doctor: 'Each night, save one person. You may save yourself.', Detective: 'Each night, point at one person. The narrator nods if they are mafia.', Villager: 'You know nothing. Argue well.' };
  const LINES = ['City, close your eyes.', 'Mafia, open your eyes. Choose someone. Now close your eyes.', 'Doctor, open your eyes. Whom do you save? Now close your eyes.', 'Detective, open your eyes. Whom do you suspect? Now close your eyes.', 'City, wake up. Something happened last night.'];
  const say = n => { setNight(n); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(LINES[n]); u.lang = 'en-IN'; u.rate = .85; speechSynthesis.speak(u); } catch (e) {} };
  if (!g) return <Players min={5} go={deal} start="Deal the roles"><p className="small">One person narrates and does not play. Leave their name out.</p></Players>;
  if (i < g.ps.length) return <div className="mid"><p>Pass the phone to</p><h2 className="huge">{g.ps[i]}</h2>{see ? <><div className="card"><p>You are</p><b>{g.r[i]}</b><p>{DO[g.r[i]]}</p></div><button className="b big" onClick={() => { setSee(false); setI(i + 1); }}>Hide it and pass on</button></> : <button className="b big" onClick={() => setSee(true)}>I am {g.ps[i]}. Show me</button>}</div>;
  const alive = g.ps.map((p, k) => [p, g.r[k]]).filter(([p]) => !g.out.includes(p)), bad = alive.filter(x => x[1] === 'Mafia').length, over = !bad ? 'The city wins' : bad >= alive.length - bad ? 'The mafia wins' : '';
  if (over) return <div className="mid"><h2 className="huge">{over}</h2><ul className="res">{g.ps.map((p, k) => <li key={p} className={g.r[k] === 'Mafia' ? 'ok' : ''}>{p}: {g.r[k]}</li>)}</ul><button className="b big" onClick={() => deal(g.ps)}>Play again</button></div>;
  return <div className="mid"><h2>Narrator, the phone is yours</h2><p>{night < 0 ? 'Tap to begin the night. The phone reads each line aloud.' : LINES[night]}</p><button className="b big" onClick={() => say(night >= 4 ? 0 : night + 1)}>{night < 0 ? 'Begin the night' : night >= 4 ? 'Next night' : 'Next line'}</button><p>Tap a name when that person is out. {alive.length} still in.</p><ul className="names">{g.ps.map(p => <li key={p} className={g.out.includes(p) ? 'gone' : ''}><button onClick={() => setG({ ...g, out: g.out.includes(p) ? g.out.filter(x => x !== p) : [...g.out, p] })}>{p}</button></li>)}</ul></div>;
}

function Score() {
  const [ps] = usePlayers(), [s, setS] = useSaved('hpf_points', {}), [open, setOpen] = useState(false);
  if (open || !ps.length) return <Players min={1} go={() => setOpen(false)} start="Show the scoreboard" />;
  const add = (p, d) => { setS({ ...s, [p]: (s[p] || 0) + d }); beep(d > 0 ? 880 : 300, 60); }, top = Math.max(1, ...ps.map(p => s[p] || 0));
  return <div className="mid"><ul className="pts">{[...ps].sort((a, b) => (s[b] || 0) - (s[a] || 0)).map(p => <li key={p}><i style={{ width: Math.max(0, (s[p] || 0) / top * 100) + '%' }} /><b>{p}</b><button onClick={() => add(p, -1)} aria-label={`Take a point from ${p}`}>−</button><span>{s[p] || 0}</span><button onClick={() => add(p, 1)} aria-label={`Give ${p} a point`}>+</button></li>)}</ul><button className="b line" onClick={() => setOpen(true)}>Change players</button><button className="lnk" onClick={() => setS({})}>Set everyone to zero</button></div>;
}

const ALL = { imposter: Imposter, charades: Charades, 'truth-or-dare': TruthDare, pick: Pick, never: Never, likely: Likely, rather: Rather, bomb: Bomb, five: Five, antakshari: Antakshari, mafia: Mafia, score: Score };
export default function Game({ id }) { useAwake(); const G = ALL[id]; return <G />; }
