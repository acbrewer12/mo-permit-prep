/**
 * Simple road sign drawings, made in code (no copied images). Each is a
 * schematic of the sign's shape, color and symbol, for study only.
 */
import type { ReactElement, ReactNode } from 'react';

export type SignId =
  | 'stop' | 'yield' | 'crossroad' | 'roadWork' | 'school' | 'rrAdvance' | 'crossbuck' | 'crossbuckTracks'
  | 'pennant' | 'speedLimit' | 'guide' | 'service' | 'recreation' | 'stopAhead' | 'signalAhead' | 'addedLane'
  | 'merge' | 'endDivided' | 'laneEnds' | 'curve' | 'reverseTurn' | 'curveAdvisory' | 'chevron' | 'slowMoving'
  | 'softShoulder' | 'tIntersection' | 'sideRoadRR' | 'noLeftTurn' | 'wrongWay' | 'laneControl' | 'keepRight'
  | 'laneClosed' | 'flagger' | 'i35' | 'i70' | 'i270' | 'i170';

const BLACK = '#111';
const YELLOW = '#FFCC00';
const ORANGE = '#F47B20';
const SCHOOL = '#C6E21A';
const RED = '#C8102E';
const GREEN = '#00704A';
const BLUE = '#1F4FA8';
const BROWN = '#6B4226';
const WHITE = '#fff';

const ARROW_HEAD = (x: number, y: number, dir: 'up' | 'left' | 'right') => {
  if (dir === 'up') return `M${x - 9} ${y + 10} L${x} ${y} L${x + 9} ${y + 10} Z`;
  if (dir === 'left') return `M${x + 10} ${y - 9} L${x} ${y} L${x + 10} ${y + 9} Z`;
  return `M${x - 10} ${y - 9} L${x} ${y} L${x - 10} ${y + 9} Z`;
};

/** Yellow (or other) warning diamond with a symbol drawn inside a 100x100 box. */
function Diamond({ fill = YELLOW, children }: { fill?: string; children?: ReactNode }) {
  return (
    <g>
      <rect x="18" y="18" width="84" height="84" rx="7" transform="rotate(45 60 60)" fill={fill} stroke={BLACK} strokeWidth="2" />
      <rect x="22.5" y="22.5" width="75" height="75" rx="5" transform="rotate(45 60 60)" fill="none" stroke={BLACK} strokeWidth="3" />
      <g stroke={BLACK} fill={BLACK}>{children}</g>
    </g>
  );
}

function Text({ x = 60, y, size = 12, fill = BLACK, children, weight = 800 }: { x?: number; y: number; size?: number; fill?: string; children: ReactNode; weight?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={weight} fontSize={size} fill={fill} stroke="none">
      {children}
    </text>
  );
}


/**
 * The two crossed boards. Each word runs along its own board, on the upper arm,
 * clear of the center where the boards overlap, so no letters are hidden.
 */
function Crossbuck() {
  return (
    <g>
      <g transform="rotate(35 60 52)">
        <rect x="-5" y="43" width="130" height="18" fill={WHITE} stroke={BLACK} strokeWidth="2" />
        <Text x={23} y={55.5} size={9}>RAILROAD</Text>
      </g>
      <g transform="rotate(-35 60 52)">
        <rect x="-5" y="43" width="130" height="18" fill={WHITE} stroke={BLACK} strokeWidth="2" />
        <Text x={97} y={55.5} size={9}>CROSSING</Text>
      </g>
    </g>
  );
}

function Shield({ n }: { n: string }) {
  return (
    <g>
      <path d="M14 30 C14 18, 22 10, 34 14 C44 18, 52 10, 60 8 C68 10, 76 18, 86 14 C98 10, 106 18, 106 30 C106 70, 86 96, 60 112 C34 96, 14 70, 14 30Z" fill={BLUE} stroke={WHITE} strokeWidth="3" />
      <path d="M14 30 C14 18, 22 10, 34 14 C44 18, 52 10, 60 8 C68 10, 76 18, 86 14 C98 10, 106 18, 106 30 L106 38 H14Z" fill={RED} />
      <Text y={30} size={10} fill={WHITE}>INTERSTATE</Text>
      <Text y={80} size={n.length > 2 ? 30 : 36} fill={WHITE}>{n}</Text>
    </g>
  );
}

const draw: Record<SignId, () => ReactElement> = {
  stop: () => (
    <g>
      <polygon points="42,8 78,8 112,42 112,78 78,112 42,112 8,78 8,42" fill={RED} stroke={WHITE} strokeWidth="0" />
      <polygon points="44,13 76,13 107,44 107,76 76,107 44,107 13,76 13,44" fill="none" stroke={WHITE} strokeWidth="4" />
      <Text y={70} size={27} fill={WHITE}>STOP</Text>
    </g>
  ),
  yield: () => (
    <g>
      <polygon points="6,14 114,14 60,108" fill={RED} />
      <polygon points="28,26 92,26 60,82" fill={WHITE} />
      <Text y={46} size={13} fill={RED}>YIELD</Text>
    </g>
  ),
  crossroad: () => (
    <Diamond>
      <path d="M60 28V92M30 60H90" strokeWidth="9" fill="none" strokeLinecap="butt" />
    </Diamond>
  ),
  roadWork: () => (
    <Diamond fill={ORANGE}>
      <Text y={52} size={12}>ROAD</Text>
      <Text y={66} size={12}>WORK</Text>
      <Text y={80} size={12}>AHEAD</Text>
    </Diamond>
  ),
  school: () => (
    <g>
      <polygon points="60,6 112,46 112,112 8,112 8,46" fill={SCHOOL} stroke={BLACK} strokeWidth="2" />
      <polygon points="60,12 106,48 106,106 14,106 14,48" fill="none" stroke={BLACK} strokeWidth="3" />
      {/* two walking figures */}
      <g fill={BLACK}>
        <circle cx="46" cy="50" r="6" />
        <path d="M40 60h12l4 20-5 1-3-12-2 12 6 18h-6l-5-15-4 15h-6l5-20 1-12-4 9-5-2z" />
        <circle cx="74" cy="56" r="5" />
        <path d="M69 64h10l3 16-4 1-3-9-1 9 4 15h-5l-4-12-3 12h-5l4-16 1-9-3 7-4-2z" />
      </g>
    </g>
  ),
  rrAdvance: () => (
    <g>
      <circle cx="60" cy="60" r="54" fill={YELLOW} stroke={BLACK} strokeWidth="2" />
      <circle cx="60" cy="60" r="49" fill="none" stroke={BLACK} strokeWidth="3" />
      <path d="M27 27L93 93M93 27L27 93" stroke={BLACK} strokeWidth="7" />
      <Text x={33} y={68} size={20}>R</Text>
      <Text x={87} y={68} size={20}>R</Text>
    </g>
  ),
  crossbuck: () => (
    <g>
      <rect x="57" y="62" width="6" height="58" fill="#888" />
      <Crossbuck />
    </g>
  ),
  crossbuckTracks: () => (
    <g>
      <rect x="57" y="56" width="6" height="66" fill="#888" />
      <g transform="translate(9 0) scale(.85)"><Crossbuck /></g>
      <rect x="25" y="90" width="70" height="26" rx="2" fill={WHITE} stroke={BLACK} strokeWidth="2" />
      <Text y={108} size={12}>2 TRACKS</Text>
    </g>
  ),
  pennant: () => (
    <g>
      <polygon points="6,24 114,60 6,96" fill={YELLOW} stroke={BLACK} strokeWidth="2" />
      <polygon points="11,30 98,60 11,90" fill="none" stroke={BLACK} strokeWidth="2.5" />
      <Text x={40} y={52} size={10.5}>NO</Text>
      <Text x={40} y={64} size={10.5}>PASSING</Text>
      <Text x={40} y={76} size={10.5}>ZONE</Text>
    </g>
  ),
  speedLimit: () => (
    <g>
      <rect x="22" y="6" width="76" height="108" rx="7" fill={WHITE} stroke={BLACK} strokeWidth="2" />
      <rect x="27" y="11" width="66" height="98" rx="5" fill="none" stroke={BLACK} strokeWidth="3" />
      <Text y={36} size={14}>SPEED</Text>
      <Text y={53} size={14}>LIMIT</Text>
      <Text y={95} size={36}>45</Text>
    </g>
  ),
  guide: () => (
    <g>
      <rect x="4" y="26" width="112" height="68" rx="8" fill={GREEN} />
      <rect x="8" y="30" width="104" height="60" rx="6" fill="none" stroke={WHITE} strokeWidth="2.5" />
      <Text y={55} size={14} fill={WHITE}>Columbia</Text>
      <Text y={78} size={14} fill={WHITE}>12 MILES</Text>
    </g>
  ),
  service: () => (
    <g>
      <rect x="14" y="14" width="92" height="92" rx="8" fill={BLUE} />
      <rect x="19" y="19" width="82" height="82" rx="6" fill="none" stroke={WHITE} strokeWidth="2.5" />
      <rect x="35" y="35" width="50" height="50" rx="3" fill={WHITE} />
      <Text y={74} size={38} fill={BLUE}>H</Text>
    </g>
  ),
  recreation: () => (
    <g>
      <rect x="4" y="26" width="112" height="68" rx="8" fill={BROWN} />
      <rect x="8" y="30" width="104" height="60" rx="6" fill="none" stroke={WHITE} strokeWidth="2.5" />
      <Text y={55} size={13} fill={WHITE}>State Park</Text>
      <Text y={77} size={13} fill={WHITE}>NEXT RIGHT</Text>
    </g>
  ),
  stopAhead: () => (
    <Diamond>
      <polygon points="54,30 66,30 75,39 75,51 66,60 54,60 45,51 45,39" fill={RED} stroke="none" />
      <path d="M60 92V66" strokeWidth="5" />
      <path d={ARROW_HEAD(60, 60, 'up')} stroke="none" />
    </Diamond>
  ),
  signalAhead: () => (
    <Diamond>
      <rect x="49" y="28" width="22" height="62" rx="4" fill={BLACK} />
      <circle cx="60" cy="40" r="7" fill={RED} stroke="none" />
      <circle cx="60" cy="59" r="7" fill={YELLOW} stroke="none" />
      <circle cx="60" cy="78" r="7" fill="#1BA548" stroke="none" />
    </Diamond>
  ),
  addedLane: () => (
    <Diamond>
      {/* main lane straight ahead; a second lane joins from the right and continues beside it */}
      <path d="M50 96V40" strokeWidth="7" fill="none" />
      <path d={ARROW_HEAD(50, 28, 'up')} stroke="none" />
      <path d="M88 90 C88 74, 72 72, 72 58V42" strokeWidth="5" fill="none" />
      <path d={ARROW_HEAD(72, 31, 'up')} stroke="none" />
    </Diamond>
  ),
  merge: () => (
    <Diamond>
      <path d="M58 94V40" strokeWidth="6" fill="none" />
      <path d="M84 90 C 84 72, 60 66, 60 54" strokeWidth="5" fill="none" />
      <path d={ARROW_HEAD(58, 30, 'up')} stroke="none" />
    </Diamond>
  ),
  endDivided: () => (
    <Diamond>
      <path d="M44 92V70 C44 60, 54 56, 54 46V30M76 92V70 C76 60, 66 56, 66 46V30" strokeWidth="4" fill="none" />
      <path d="M60 92V66" strokeWidth="5" fill="none" />
    </Diamond>
  ),
  laneEnds: () => (
    <Diamond>
      <path d="M46 94V30" strokeWidth="4" fill="none" />
      <path d="M76 94V64 C76 52, 62 48, 62 36V30" strokeWidth="4" fill="none" />
    </Diamond>
  ),
  curve: () => (
    <Diamond>
      <path d="M52 94V66 C52 52, 72 52, 72 40" strokeWidth="6" fill="none" />
      <path d={ARROW_HEAD(72, 28, 'up')} stroke="none" />
    </Diamond>
  ),
  reverseTurn: () => (
    <Diamond>
      <path d="M48 94V76H72V44H58" strokeWidth="6" fill="none" strokeLinejoin="miter" />
      <path d={ARROW_HEAD(46, 44, 'left')} stroke="none" />
    </Diamond>
  ),
  curveAdvisory: () => (
    <g transform="translate(0 -4)">
      <g transform="translate(15 0) scale(.75)">{draw.curve()}</g>
      <rect x="38" y="94" width="44" height="28" rx="3" fill={YELLOW} stroke={BLACK} strokeWidth="2" />
      <Text y={107} size={11}>35</Text>
      <Text y={118} size={8.5}>M P H</Text>
    </g>
  ),
  chevron: () => (
    <g>
      <rect x="26" y="8" width="68" height="104" rx="6" fill={YELLOW} stroke={BLACK} strokeWidth="2" />
      <path d="M72 26 L46 60 L72 94" stroke={BLACK} strokeWidth="18" fill="none" strokeLinejoin="miter" />
    </g>
  ),
  slowMoving: () => (
    <g>
      <polygon points="60,10 112,104 8,104" fill={RED} />
      <polygon points="60,30 98,96 22,96" fill={ORANGE} />
    </g>
  ),
  softShoulder: () => (
    <Diamond>
      <Text y={56} size={14}>SOFT</Text>
      <Text y={74} size={12}>SHOULDER</Text>
    </Diamond>
  ),
  tIntersection: () => (
    <Diamond>
      <path d="M60 94V48M32 46H88" strokeWidth="8" fill="none" strokeLinecap="butt" />
    </Diamond>
  ),
  sideRoadRR: () => (
    <Diamond>
      <path d="M52 94V30M52 60H86" strokeWidth="6" fill="none" />
      <path d="M68 50V70M76 50V70" strokeWidth="3" fill="none" />
    </Diamond>
  ),
  noLeftTurn: () => (
    <g>
      <rect x="10" y="10" width="100" height="100" rx="8" fill={WHITE} stroke={BLACK} strokeWidth="2" />
      {/* left-turn arrow under the slash */}
      <path d="M68 92V58H44" stroke={BLACK} strokeWidth="8" fill="none" />
      <path d={ARROW_HEAD(32, 58, 'left')} fill={BLACK} />
      <circle cx="60" cy="60" r="38" fill="none" stroke={RED} strokeWidth="8" />
      <path d="M33 33L87 87" stroke={RED} strokeWidth="8" />
    </g>
  ),
  wrongWay: () => (
    <g>
      <rect x="4" y="24" width="112" height="72" rx="6" fill={RED} />
      <rect x="9" y="29" width="102" height="62" rx="4" fill="none" stroke={WHITE} strokeWidth="2.5" />
      <Text y={56} size={18} fill={WHITE}>WRONG</Text>
      <Text y={80} size={18} fill={WHITE}>WAY</Text>
    </g>
  ),
  laneControl: () => (
    <g>
      <rect x="8" y="16" width="104" height="88" rx="6" fill={WHITE} stroke={BLACK} strokeWidth="2" />
      <path d="M60 14V106" stroke={BLACK} strokeWidth="2" />
      <g stroke={BLACK} strokeWidth="6" fill="none">
        <path d="M38 92V54H26" />
        <path d="M76 92V44M76 70 C76 58, 92 58, 92 50" />
      </g>
      <g fill={BLACK}>
        <path d={ARROW_HEAD(16, 54, 'left')} />
        <path d={ARROW_HEAD(76, 34, 'up')} />
        <path d={ARROW_HEAD(92, 40, 'up')} />
      </g>
    </g>
  ),
  keepRight: () => (
    <g>
      <rect x="24" y="6" width="72" height="108" rx="6" fill={WHITE} stroke={BLACK} strokeWidth="2" />
      {/* obstacle (island) with the arrow curving around its right side */}
      <ellipse cx="50" cy="62" rx="10" ry="17" fill={BLACK} />
      <path d="M50 104V94 C50 86, 76 86, 76 70V56 C76 44, 68 38, 62 34" stroke={BLACK} strokeWidth="6" fill="none" strokeLinecap="butt" />
      <path d="M54 23 L68 25 L58 40 Z" fill={BLACK} />
    </g>
  ),
  laneClosed: () => (
    <Diamond fill={ORANGE}>
      <Text y={50} size={9.5}>RIGHT LANE</Text>
      <Text y={64} size={9.5}>CLOSED</Text>
      <Text y={78} size={9.5}>AHEAD</Text>
    </Diamond>
  ),
  flagger: () => (
    <Diamond fill={ORANGE}>
      <circle cx="60" cy="38" r="7" stroke="none" />
      <path d="M53 48h14l2 22h-5l-1 22h-4v-18h-2v18h-4l-1-22h-5z" stroke="none" />
      <path d="M67 52l12-10" strokeWidth="3" />
      <rect x="76" y="30" width="12" height="12" stroke="none" fill={RED} />
    </Diamond>
  ),
  i35: () => <Shield n="35" />,
  i70: () => <Shield n="70" />,
  i270: () => <Shield n="270" />,
  i170: () => <Shield n="170" />,
};

interface Props {
  sign: SignId;
  /** Accessible description of the drawing. */
  label: string;
  size?: number;
}

/** One drawing per distinct sign; every question about that sign reuses it. */
export function RoadSign({ sign, label, size = 120 }: Props) {
  return (
    <svg className="road-sign" width={size} height={size} viewBox="0 0 120 124" role="img" aria-label={label}>
      <title>{label}</title>
      {draw[sign]()}
    </svg>
  );
}
