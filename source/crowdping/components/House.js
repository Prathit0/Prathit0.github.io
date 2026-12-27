import Link from 'next/link';

// Each window of the building is a game. Scenes are 120 x 96.
export const PLAY = [
  { id: 'imposter', name: 'Imposter', need: '3 or more', c: '#ffd23f' }, { id: 'charades', name: 'Dumb charades', need: '4 or more', c: '#3ddbd0' }, { id: 'truth-or-dare', name: 'Truth or dare', need: '3 or more', c: '#ffffff' },
  { id: 'pick', name: 'Pick someone', need: '2 to 10', c: '#ff9ccb' }, { id: 'never', name: 'Never have I ever', need: '3 or more', c: '#ffffff' }, { id: 'bomb', name: 'Pass the bomb', need: '3 or more', c: '#ffd23f' },
  { id: 'likely', name: 'Most likely to', need: '4 or more', c: '#3ddbd0' }, { id: 'mafia', name: 'Mafia', need: '5 or more', c: '#ff9ccb' }, { id: 'antakshari', name: 'Antakshari', need: 'Two teams', c: '#ffd23f' },
  { id: 'five', name: 'Name five', need: '2 or more', c: '#ff9ccb' }, { id: 'rather', name: 'Would you rather', need: '2 or more', c: '#ffffff' }, { id: 'score', name: 'Scoreboard', need: 'Any game', c: '#3ddbd0' }
];
const K = '#2a0c2e', R = '#ff4f8b', B = '#3a2050';
const P = ({ x, h = 0, up, lean = 0 }) => <g transform={`translate(${x} ${h}) rotate(${lean} 0 96)`} fill={K}><circle cy="46" r="11" /><path d="M-15 96V74q0-14 15-14t15 14v22z" />{up && <path d="M-13 74L-24 44M13 74L24 40" stroke={K} strokeWidth="8" strokeLinecap="round" />}</g>;
const SCENE = {
  imposter: <><P x={24} /><P x={60} h={-6} /><P x={96} /><path d="M50 36h20v8H50z" fill={R} /></>,
  charades: <><P x={60} up /><path d="M18 24h20M28 14v20M88 20l14 10M102 20L88 30" stroke={R} strokeWidth="5" strokeLinecap="round" /></>,
  'truth-or-dare': <g transform="rotate(38 60 54)"><path d="M46 44q0-10 8-14V12h12v18q8 4 8 14v44H46z" fill={K} /><path d="M46 52h28v20H46z" fill={R} /><path d="M52 6h16v8H52z" fill={R} /></g>,
  pick: <><circle cx="36" cy="60" r="16" fill="none" stroke={K} strokeWidth="6" /><circle cx="36" cy="60" r="7" fill={K} /><circle cx="86" cy="66" r="12" fill="none" stroke={K} strokeWidth="6" /><circle cx="72" cy="28" r="24" fill="none" stroke={R} strokeWidth="7" /><circle cx="72" cy="28" r="11" fill={R} /></>,
  never: <><g transform="rotate(-14 40 60)"><path d="M22 26h34l-6 32q-2 10-11 10t-11-10z" fill={K} /><path d="M36 66h6v20h-6zM26 86h26v6H26z" fill={K} /><path d="M25 40h28l-3 14H28z" fill={R} /></g><g transform="rotate(14 82 60)"><path d="M65 26h34l-6 32q-2 10-11 10t-11-10z" fill={K} /><path d="M79 66h6v20h-6zM69 86h26v6H69z" fill={K} /><path d="M68 40h28l-3 14H71z" fill={R} /></g></>,
  bomb: <><circle cx="56" cy="58" r="31" fill={K} /><path d="M66 22l14 8-8 14-14-8z" fill={K} /><path d="M76 24q12-16 22-6" stroke={K} strokeWidth="5" fill="none" /><path d="M98 6v10M108 18h-10M104 28l-6-8M90 10l6 8" stroke={R} strokeWidth="5" strokeLinecap="round" /><path d="M38 50q4-12 14-14" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /></>,
  likely: <><P x={60} h={6} /><path d="M4 30l24 14M116 30L92 44M8 78l20-10M112 78l-20-10" stroke={R} strokeWidth="9" strokeLinecap="round" /></>,
  mafia: <><path d="M94 12a17 17 0 1 0 14 26 14 14 0 0 1-14-26z" fill="#fff" /><P x={50} h={4} /><path d="M24 44h52v7H24zM34 44l4-20h24l4 20z" fill={K} /><path d="M35 38h30v6H35z" fill={R} /></>,
  antakshari: <g transform="rotate(24 60 50)"><circle cx="60" cy="26" r="20" fill={R} /><path d="M44 16l32 20M42 28l22 16M56 8l22 14" stroke={K} strokeWidth="3" /><path d="M48 46h24l-5 48H53z" fill={K} /></g>,
  five: <><text x="60" y="84" textAnchor="middle" fontSize="92" fontFamily="Shrikhand,serif" fill={K}>5</text><path d="M96 20a14 14 0 1 1-1 0z" fill={R} /><path d="M96 26v8l6 4" stroke="#fff" strokeWidth="4" fill="none" /></>,
  rather: <><path d="M14 20h40v76H14z" fill={K} /><path d="M66 20h40v76H66z" fill={R} /><circle cx="46" cy="60" r="4" fill="#fff" /><circle cx="74" cy="60" r="4" fill="#fff" /></>,
  score: <><path d="M36 16h48v22q0 26-24 26T36 38z" fill={K} /><path d="M36 22H20q0 24 20 26M84 22h16q0 24-20 26" stroke={K} strokeWidth="6" fill="none" /><path d="M54 62h12v16H54zM42 78h36v10H42z" fill={K} /><path d="M60 24l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill={R} /></>
};

export default function House() {
  return (
    <div className="house">
      <svg className="roof" viewBox="0 0 600 120" aria-hidden="true">
        <path d="M70 60h70v60H70z" fill="#4c2c66" /><path d="M62 50h86v14H62z" fill={B} /><path d="M470 120V60M470 60l-34-10M470 60l34-16M452 40a26 26 0 0 0 36 30z" stroke={B} strokeWidth="6" fill={B} />
        <path d="M0 40Q90 92 180 48T360 52 600 30" stroke="#6b4a86" strokeWidth="4" fill="none" />
        {[[46, 62], [92, 66], [138, 58], [184, 47], [232, 42], [280, 46], [328, 52], [378, 50], [428, 45], [478, 41], [528, 37], [574, 33]].map(([x, y], i) => <circle key={x} className="bulb" style={{ animationDelay: i % 3 * .5 + 's' }} cx={x} cy={y + 9} r="8" fill={['#ffd23f', '#3ddbd0', '#ff9ccb', '#fff'][i % 4]} />)}
        <g fill={B}><circle cx="250" cy="82" r="11" /><path d="M235 120v-16q0-10 15-10t15 10v16z" /><circle cx="300" cy="76" r="11" /><path d="M285 120v-22q0-10 15-10t15 10v22zM288 100l-16-26M312 100l14-30" stroke={B} strokeWidth="7" strokeLinecap="round" /><circle cx="352" cy="84" r="11" /><path d="M337 120v-14q0-10 15-10t15 10v14z" /></g>
      </svg>
      <ul>{PLAY.map(g => <li key={g.id}><Link href={`/play/${g.id}`}><svg viewBox="0 0 120 96" aria-hidden="true" style={{ background: g.c }}>{SCENE[g.id]}</svg><b>{g.name}</b><span>{g.need}</span></Link></li>)}</ul>
    </div>
  );
}
