import Link from 'next/link';

// A living room where every object opens its topic. Drawn once, on the server: no script needed.
const K = '#14213d', R = '#ef3e36', W = '#fff', G = '#c9d3e6', D = '#2c3f6b';
function Thing({ id, label, x, y, children }) {
  const w = label.length * 11 + 30;
  return (
    <Link href={`/tech/topic/${id}`} aria-label={`How ${label.toLowerCase()} works`} prefetch={false}>
      <g className="thing">{children}</g>
      <rect className="tag" x={x - w / 2} y={y - 24} width={w} height="36" rx="18" fill={K} />
      <text x={x} y={y + 1} textAnchor="middle" fontSize="20" fontWeight="700" fill={W} fontFamily="Public Sans Variable,sans-serif">{label}</text>
    </Link>
  );
}

export default function Room() {
  return (
    <svg viewBox="0 0 1400 600" role="group" aria-label="A living room. Tap an object to learn how it works.">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2456d6" /><stop offset="1" stopColor="#8fc4ff" /></linearGradient>
        <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff7a59" /><stop offset="1" stopColor="#ef3e36" /></linearGradient>
        <clipPath id="win"><path d="M70 70h470v320H70z" /></clipPath>
      </defs>
      <path d="M0 500h1400v100H0z" fill={K} /><path d="M0 492h1400v12H0z" fill={W} />

      {/* the window and the city outside */}
      <path d="M56 56h498v348H56z" fill={K} opacity=".16" transform="translate(12 12)" />
      <path d="M56 56h498v348H56z" fill={W} />
      <g clipPath="url(#win)">
        <path d="M70 70h470v320H70z" fill="url(#sky)" />
        <path d="M70 300l50-34h60l30 20h70l40-40h60l40 34h120v110H70z" fill="#5f93ea" />
        <Thing id="solar" label="Solar panels" x={176} y={196}><path d="M110 270h130v130H110z" fill="#e9eefb" /><path d="M206 270h34v130h-34z" fill={G} /><g fill={D}><path d="M124 290h20v24h-20zM158 290h20v24h-20zM124 330h20v24h-20zM158 330h20v24h-20z" /></g><path d="M112 262l24-44h100l-22 44z" fill={K} /><path d="M126 252h96M134 236h98M160 262l22-44M190 262l20-44" stroke="#6ea0ff" strokeWidth="3" /></Thing>
        <Thing id="mobile-calls" label="Mobile calls" x={450} y={150}><path d="M432 330l18-150 18 150M438 290h24M442 252h16M446 216h8" stroke={W} strokeWidth="6" fill="none" /><path d="M434 178h8v26h-8zM458 178h8v26h-8z" fill={R} /><path d="M420 170a36 36 0 0 1 0-28M480 142a36 36 0 0 1 0 28" stroke={W} strokeWidth="5" fill="none" strokeLinecap="round" /></Thing>
        <Thing id="satellites" label="Satellites" x={170} y={142}><g transform="translate(150 100) rotate(-18)"><path d="M-13-12h26v24h-26z" fill={W} /><path d="M-52-9h34V9h-34zM18-9h34V9H18z" fill={K} /><path d="M-35-9V9M35-9V9" stroke="#6ea0ff" strokeWidth="3" /><circle cy="19" r="8" fill={R} /></g></Thing>
        <Thing id="flights" label="Planes" x={330} y={174}><g transform="translate(330 118) rotate(-10)"><path d="M-62 0q0-10 14-10h84q28 0 36 10-8 10-36 10h-84q-14 0-14-10z" fill={W} /><path d="M-8 4l-26 34h18L24 4zM-58-6l-14-22h14l18 22z" fill={G} /><path d="M50-4h10" stroke={K} strokeWidth="4" /><path d="M-30-3h64" stroke={R} strokeWidth="4" /></g></Thing>
        <path d="M70 372h470v20H70zM130 372v30M260 372v30M390 372v30" fill={K} stroke={K} strokeWidth="10" />
        <Thing id="trains" label="Metro trains" x={320} y={318}><g className="metro"><path d="M180 332h230q26 0 36 40H180z" fill={W} /><path d="M180 358h262l4 14H180z" fill={R} /><path d="M192 340h34v14h-34zM236 340h34v14h-34zM280 340h34v14h-34zM324 340h34v14h-34zM372 340h36q12 2 18 14h-54z" fill={K} /></g></Thing>
      </g>
      <path d="M299 70h12v320h-12z" fill={W} /><path d="M40 404h530v16H40z" fill={W} /><path d="M40 416h530v6H40z" fill={G} />

      {/* ceiling */}
      <Thing id="motors" label="Fans and motors" x={740} y={118}><path d="M736 0h8v34h-8z" fill={K} /><g transform="translate(740 46) scale(1 .26)"><g className="fanblades"><path d="M0-15H140q15 15 0 30H0z" fill={R} /><path d="M0-15H140q15 15 0 30H0z" fill={R} transform="rotate(120)" /><path d="M0-15H140q15 15 0 30H0z" fill={R} transform="rotate(240)" /></g></g><ellipse cx="740" cy="46" rx="24" ry="13" fill={K} /></Thing>
      <Thing id="leds" label="LED lights" x={930} y={104}><path d="M850 56h160v12H850z" fill={W} /><path d="M844 52h12v20h-12zM1004 52h12v20h-12z" fill={K} /><path d="M856 78l-10 16M930 78v18M1004 78l10 16" stroke={W} strokeWidth="5" strokeLinecap="round" /></Thing>
      <Thing id="ac-fridge" label="Air conditioners" x={1170} y={176}><path d="M1064 54h212q8 0 8 8v66h-228V62q0-8 8-8z" fill={W} /><path d="M1056 112h228v16h-228z" fill={G} /><path d="M1072 114h196v6h-196z" fill={K} /><circle cx="1262" cy="76" r="5" fill={R} /><path d="M1100 138q8 10 0 20M1170 138q8 10 0 20M1240 138q8 10 0 20" stroke="#2f7bea" strokeWidth="5" fill="none" strokeLinecap="round" /></Thing>

      {/* TV wall */}
      <Thing id="electricity" label="Electricity" x={604} y={258}><path d="M582 274h48v62h-48z" fill={W} /><path d="M624 274h6v62h-6z" fill={G} /><path d="M590 284h12v18h-12zM608 284h12v18h-12z" fill={K} /><path d="M592 312h28v16h-28z" fill={G} /><circle cx="600" cy="320" r="2.6" fill={K} /><circle cx="612" cy="320" r="2.6" fill={K} /></Thing>
      <path d="M650 424h340v76H650z" fill={D} /><path d="M650 424h340v12H650z" fill="#40568c" /><path d="M820 440v60" stroke={K} strokeWidth="4" />
      <Thing id="displays" label="Screens" x={800} y={234}><path d="M686 250h230v142H686z" fill={K} /><path d="M696 260h210v122H696z" fill="url(#scr)" /><path d="M696 382l80-70 40 34 34-26 56 62z" fill={K} opacity=".45" /><circle cx="862" cy="292" r="15" fill="#ffc933" /><path d="M774 392h54l10 32h-74z" fill={K} /></Thing>
      <Thing id="wifi" label="Wi-Fi" x={952} y={330}><path d="M922 400h60q6 0 6 6v18h-72v-18q0-6 6-6z" fill={W} /><path d="M930 400v-38M974 400v-38" stroke={W} strokeWidth="6" strokeLinecap="round" /><circle cx="930" cy="413" r="4" fill={R} /><circle cx="944" cy="413" r="4" fill={K} /><path d="M940 372a18 18 0 0 1 24 0M946 382a9 9 0 0 1 12 0" stroke={K} strokeWidth="4" fill="none" strokeLinecap="round" /></Thing>
      <Thing id="speakers" label="Speakers" x={1010} y={296}><path d="M994 362h48v138h-48z" fill={K} /><path d="M1032 362h10v138h-10z" fill="#0b1428" /><circle cx="1013" cy="392" r="11" fill={G} /><circle cx="1013" cy="446" r="17" fill={G} /><circle cx="1013" cy="446" r="7" fill={K} /></Thing>

      {/* kitchen */}
      <Thing id="purifiers" label="Purifiers" x={1310} y={216}><path d="M1268 232h86v104h-86z" fill={W} /><path d="M1340 232h14v104h-14z" fill={G} /><path d="M1280 244h50v46h-50z" fill="#7fb4ff" /><path d="M1280 262q12-8 25 0t25 0v28h-50z" fill="#2f7bea" /><path d="M1298 304h14v14h-14z" fill={R} /></Thing>
      <path d="M1064 380h336v14h-336z" fill={W} /><path d="M1064 394h336v106h-336z" fill={R} /><path d="M1064 394h336v10h-336z" fill="#b92a23" />
      <Thing id="pressure-cookers" label="Pressure cookers" x={1160} y={248}><path d="M1096 370h124v10h-124z" fill={K} /><path d="M1112 312h92v50q0 8-8 8h-76q-8 0-8-8z" fill={G} /><path d="M1186 312h18v58h-14z" fill="#97a5c2" /><path d="M1106 302h104v12h-104z" fill={K} /><path d="M1122 302q36-22 72 0z" fill="#97a5c2" /><path d="M1204 306h42v10h-42z" fill={K} /><path d="M1152 276h12v16h-12z" fill={K} /><path d="M1150 268q-10-8 0-16M1168 268q10-8 0-16" stroke={W} strokeWidth="5" fill="none" strokeLinecap="round" /></Thing>
      <Thing id="washing-machines" label="Washing machines" x={1300} y={374}><path d="M1244 394h112v106h-112z" fill={W} /><path d="M1340 394h16v106h-16z" fill={G} /><path d="M1244 394h96v18h-96z" fill={G} /><circle cx="1328" cy="403" r="5" fill={R} /><circle cx="1292" cy="456" r="34" fill={K} /><circle cx="1292" cy="456" r="25" fill="#7fb4ff" /><path d="M1268 460q12-8 24 0t24 0a25 25 0 0 1-48 0z" fill="#2f7bea" /></Thing>

      {/* the low table in front */}
      <path d="M196 520h400v18H196z" fill={W} /><path d="M196 532h400v6H196z" fill={G} /><path d="M222 538h16v62h-16zM554 538h16v62h-16z" fill={W} />
      <Thing id="operating-systems" label="Computers" x={320} y={418}><path d="M254 432h132v80H254z" fill={R} /><path d="M264 442h112v60H264z" fill="#0b1428" /><path d="M274 454h44M274 466h66M274 478h30" stroke="#ffc933" strokeWidth="5" strokeLinecap="round" /><path d="M234 510h172l8 10H226z" fill={G} /></Thing>
      <Thing id="smartphones" label="Phones" x={454} y={442}><g transform="rotate(8 454 486)"><path d="M436 454h36q4 0 4 4v62h-44v-62q0-4 4-4z" fill="#0b1428" /><path d="M437 461h34v52h-34z" fill="#7fb4ff" /><path d="M443 468h22v14h-22z" fill={W} /></g></Thing>
      <Thing id="upi" label="UPI payments" x={530} y={440}><path d="M506 456h54v64h-54z" fill={W} /><path d="M506 456h54v13h-54z" fill={R} /><path d="M514 475h14v14h-14zM538 475h14v14h-14zM514 499h14v14h-14zM535 495h7v7h-7zM546 495h7v7h-7zM540 506h13v8h-13z" fill={K} /></Thing>
    </svg>
  );
}
