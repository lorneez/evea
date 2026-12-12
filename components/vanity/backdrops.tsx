/** SVG backdrops for the vanity and its four close-up scenes.
 *  Every one draws in the same 1000×860 box, so HTML items can be placed
 *  over them with plain percentages. */
import type { ReactNode } from "react";

export const VB_W = 1000;
export const VB_H = 860;

const B = "#7B1E3A";
const BD = "#5a1229";
const R = "#D59AAE";
const BLUSH = "#F4DDE4";
const IVORY = "#F6F1EC";
const CHAR = "#302B2C";
const WOOD = "#c99b78";
const WOOD_L = "#dcb28f";
const WOOD_D = "#8f5b43";
const WOOD_DD = "#6e4130";
const BRASS = "#e2bd98";

function Svg({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="absolute inset-0 h-full w-full" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

function Defs({ p }: { p: string }) {
  return (
    <defs>
      <linearGradient id={`${p}wood`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={WOOD_L} />
        <stop offset="1" stopColor={WOOD} />
      </linearGradient>
      <linearGradient id={`${p}woodD`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={WOOD_D} />
        <stop offset="1" stopColor={WOOD_DD} />
      </linearGradient>
      <linearGradient id={`${p}velvet`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e9bfcc" />
        <stop offset="1" stopColor="#f4dde4" />
      </linearGradient>
      <filter id={`${p}soft`} x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor={CHAR} floodOpacity="0.28" />
      </filter>
      <filter id={`${p}blur`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
      <filter id={`${p}inner`} x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
    </defs>
  );
}

/** a rose room with soft light, used behind the close-ups */
function Room({ p }: { p: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${p}room`} cx="0.5" cy="0.42" r="0.78">
          <stop offset="0" stopColor="#f8e6ea" />
          <stop offset="0.6" stopColor="#ebc4d0" />
          <stop offset="1" stopColor="#c98aa0" />
        </radialGradient>
        <pattern id={`${p}stripe`} width="34" height="34" patternUnits="userSpaceOnUse">
          <rect width="34" height="34" fill="none" />
          <rect x="0" width="1.5" height="34" fill={B} opacity="0.06" />
        </pattern>
      </defs>
      <rect width={VB_W} height={VB_H} fill={`url(#${p}room)`} />
      <rect width={VB_W} height={VB_H} fill={`url(#${p}stripe)`} />
    </>
  );
}

function Knob({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y + 2} r={r} fill={CHAR} opacity="0.25" />
      <circle cx={x} cy={y} r={r} fill={BRASS} />
      <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#fff" opacity="0.7" />
    </g>
  );
}

function Bulbs() {
  const pts: [number, number][] = [];
  for (let y = 398; y >= 214; y -= 36) pts.push([338, y]);
  for (let a = 180; a <= 360; a += 22.5) {
    const r = (a * Math.PI) / 180;
    pts.push([500 + 162 * Math.cos(r), 210 + 162 * Math.sin(r)]);
  }
  for (let y = 214; y <= 398; y += 36) pts.push([662, y]);
  return (
    <g>
      {pts.map(([x, y], i) => (
        <g key={i} className="bulb" style={{ animationDelay: `${(i % 7) * 0.45}s` }}>
          <circle cx={x} cy={y} r={15} fill="#fff1c4" opacity="0.38" />
          <circle cx={x} cy={y} r={6.4} fill="#fff7dc" />
        </g>
      ))}
    </g>
  );
}

/** ---------- the whole vanity ---------- */
export function VanityBackdrop({ hover }: { hover: string | null }) {
  const p = "v-";
  const open = (id: string) => hover === id;
  return (
    <Svg label="a vanity with a mirror, two drawers, a cabinet and a jewelry box">
      <Defs p={p} />
      <defs>
        <linearGradient id={`${p}wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f9ebee" />
          <stop offset="1" stopColor="#f1d4dd" />
        </linearGradient>
        <pattern id={`${p}stripe`} width="40" height="40" patternUnits="userSpaceOnUse">
          <rect x="0" width="2" height="40" fill={B} opacity="0.05" />
        </pattern>
        <linearGradient id={`${p}mirror`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff7f8" />
          <stop offset="0.55" stopColor="#f1dbe2" />
          <stop offset="1" stopColor="#dcb8c5" />
        </linearGradient>
        <radialGradient id={`${p}glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff0cf" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff0cf" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${p}floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9b190" />
          <stop offset="1" stopColor="#b98c6b" />
        </linearGradient>
        <clipPath id={`${p}mclip`}>
          <path d="M346 394 V210 A154 154 0 0 1 654 210 V394 Z" />
        </clipPath>
        <radialGradient id={`${p}pouf`} cx="0.4" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#e7b4c3" />
          <stop offset="1" stopColor="#b8657f" />
        </radialGradient>
      </defs>

      {/* wall + floor */}
      <rect width={VB_W} height={VB_H} fill={`url(#${p}wall)`} />
      <rect width={VB_W} height={VB_H} fill={`url(#${p}stripe)`} />
      <ellipse cx="500" cy="230" rx="420" ry="330" fill={`url(#${p}glow)`} />
      <rect y="800" width={VB_W} height="60" fill={`url(#${p}floor)`} />
      <rect y="788" width={VB_W} height="14" fill={IVORY} />
      <rect y="800" width={VB_W} height="2" fill={CHAR} opacity="0.12" />
      {[150, 330, 520, 700, 880].map((x) => (
        <rect key={x} x={x} y="802" width="2" height="58" fill={WOOD_DD} opacity="0.18" />
      ))}
      <ellipse cx="500" cy="826" rx="430" ry="22" fill={B} opacity="0.12" />

      {/* wall decor: framed print, little frame, dried stems */}
      <g filter={`url(#${p}soft)`}>
        <rect x="84" y="104" width="132" height="176" rx="4" fill={B} />
        <rect x="96" y="116" width="108" height="152" rx="2" fill={IVORY} />
        <path d="M112 252 V196 A38 38 0 0 1 188 196 V252 Z" fill={BLUSH} />
        <path d="M128 252 V200 A22 22 0 0 1 172 200 V252 Z" fill={R} opacity="0.8" />
        <circle cx="150" cy="150" r="14" fill={B} opacity="0.85" />
      </g>
      <g filter={`url(#${p}soft)`}>
        <rect x="126" y="304" width="62" height="78" rx="3" fill={WOOD_D} />
        <rect x="134" y="312" width="46" height="62" fill={IVORY} />
        <circle cx="157" cy="343" r="14" fill={R} opacity="0.75" />
      </g>
      <path d="M262 70 V86 M262 86 C238 118 244 168 262 214 M262 86 C286 120 282 170 262 214 M262 86 C262 130 258 170 262 230" stroke="#b79a7b" strokeWidth="2.4" fill="none" />
      {[
        [244, 150], [250, 188], [262, 214], [276, 176], [282, 142], [262, 120], [262, 160], [254, 128],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="9" ry="17" fill={i % 2 ? "#e0c9a8" : "#cfae86"} opacity="0.9" transform={`rotate(${(i - 4) * 6} ${x} ${y})`} />
      ))}

      {/* mirror */}
      <g filter={`url(#${p}soft)`}>
        <path d="M326 414 V210 A174 174 0 0 1 674 210 V414 Z" fill={B} />
        <path d="M334 410 V210 A166 166 0 0 1 666 210 V410 Z" fill={BD} />
      </g>
      <path d="M346 394 V210 A154 154 0 0 1 654 210 V394 Z" fill={`url(#${p}mirror)`} />
      <g clipPath={`url(#${p}mclip)`}>
        <path d="M320 420 L470 40 L520 40 L370 420 Z" fill="#fff" opacity="0.5" />
        <path d="M430 420 L560 90 L580 90 L450 420 Z" fill="#fff" opacity="0.4" />
        <ellipse cx="560" cy="300" rx="120" ry="140" fill={R} opacity="0.16" filter={`url(#${p}blur)`} />
      </g>
      <Bulbs />

      {/* wall shelf, right */}
      <g filter={`url(#${p}soft)`}>
        <rect x="726" y="268" width="224" height="14" rx="3" fill={`url(#${p}wood)`} />
        <path d="M750 282 V306 M926 282 V306" stroke={WOOD_D} strokeWidth="6" strokeLinecap="round" />
      </g>
      <g>
        <rect x="748" y="206" width="22" height="62" fill={B} />
        <rect x="770" y="216" width="18" height="52" fill="#a9697f" />
        <rect x="788" y="198" width="24" height="70" fill="#e5cdb8" />
        <rect x="752" y="214" width="14" height="3" fill={BRASS} />
        <path d="M850 268 L842 238 H894 L886 268 Z" fill="#c7826b" />
        <path d="M868 240 C846 214 852 190 862 178 M868 240 C880 214 898 204 904 192 M868 240 C866 212 872 194 878 176" stroke="#6f8a62" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <ellipse cx="860" cy="188" rx="11" ry="16" fill="#86a173" transform="rotate(-20 860 188)" />
        <ellipse cx="900" cy="196" rx="10" ry="15" fill="#86a173" transform="rotate(32 900 196)" />
        <ellipse cx="878" cy="182" rx="10" ry="17" fill="#9db98a" />
      </g>

      {/* table: soft shadow, body, feet */}
      <ellipse cx="500" cy="800" rx="440" ry="16" fill={CHAR} opacity="0.2" />
      <g filter={`url(#${p}soft)`}>
        <rect x="100" y="474" width="310" height="304" rx="8" fill={`url(#${p}woodD)`} />
        <rect x="590" y="474" width="320" height="304" rx="8" fill={`url(#${p}woodD)`} />
      </g>
      <rect x="410" y="474" width="180" height="300" fill="#3a1f1a" opacity="0.1" />
      {[[116, 776], [372, 776], [606, 776], [868, 776]].map(([x, y]) => (
        <rect key={x} x={x} y={y} width="24" height="26" rx="4" fill={WOOD_DD} />
      ))}

      {/* pouf */}
      <g>
        <ellipse cx="500" cy="778" rx="74" ry="10" fill={CHAR} opacity="0.22" />
        <rect x="432" y="644" width="136" height="130" rx="44" fill={`url(#${p}pouf)`} />
        <ellipse cx="500" cy="650" rx="68" ry="20" fill="#eec3d0" />
        <circle cx="500" cy="650" r="4" fill={B} opacity="0.7" />
        <path d="M444 700 C480 716 520 716 556 700" stroke="#9c4c66" strokeWidth="2" fill="none" opacity="0.6" />
      </g>

      {/* left drawers */}
      <g>
        <rect x="118" y="492" width="274" height="100" rx="6" fill="#2b1612" />
        <rect x="118" y="606" width="274" height="132" rx="6" fill="#2b1612" />
        <g style={{ transform: `translateY(${open("top") ? 12 : 0}px)`, transition: "transform 420ms cubic-bezier(.22,1,.36,1)" }}>
          <rect x="118" y="492" width="274" height="100" rx="6" fill={`url(#${p}wood)`} />
          <rect x="136" y="506" width="238" height="72" rx="4" fill="none" stroke={WOOD_D} strokeWidth="2.5" opacity="0.5" />
          <Knob x={255} y={542} />
        </g>
        <g style={{ transform: `translateY(${open("deep") ? 12 : 0}px)`, transition: "transform 420ms cubic-bezier(.22,1,.36,1)" }}>
          <rect x="118" y="606" width="274" height="132" rx="6" fill={`url(#${p}wood)`} />
          <rect x="136" y="622" width="238" height="100" rx="4" fill="none" stroke={WOOD_D} strokeWidth="2.5" opacity="0.5" />
          <Knob x={255} y={672} />
        </g>
      </g>

      {/* right cabinet doors (swing ajar on hover) */}
      <g>
        <rect x="606" y="492" width="288" height="246" rx="6" fill="#2b1612" />
        <rect x="620" y="506" width="260" height="218" fill="#c98aa0" opacity="0.5" />
        <rect x="620" y="620" width="260" height="6" fill={WOOD_D} />
        <g style={{ transformBox: "fill-box", transformOrigin: "0% 50%", transform: `scaleX(${open("shelf") ? 0.55 : 1})`, transition: "transform 520ms cubic-bezier(.22,1,.36,1)" }}>
          <rect x="606" y="492" width="144" height="246" rx="6" fill={`url(#${p}wood)`} />
          <rect x="622" y="508" width="112" height="214" rx="3" fill="none" stroke={WOOD_D} strokeWidth="2.5" opacity="0.5" />
          <Knob x={732} y={612} r={7} />
        </g>
        <g style={{ transformBox: "fill-box", transformOrigin: "100% 50%", transform: `scaleX(${open("shelf") ? 0.55 : 1})`, transition: "transform 520ms cubic-bezier(.22,1,.36,1)" }}>
          <rect x="750" y="492" width="144" height="246" rx="6" fill={`url(#${p}wood)`} />
          <rect x="766" y="508" width="112" height="214" rx="3" fill="none" stroke={WOOD_D} strokeWidth="2.5" opacity="0.5" />
          <Knob x={768} y={612} r={7} />
        </g>
      </g>

      {/* table top */}
      <g filter={`url(#${p}soft)`}>
        <rect x="76" y="436" width="848" height="44" rx="10" fill={`url(#${p}wood)`} />
        <rect x="76" y="466" width="848" height="14" rx="6" fill={WOOD_D} opacity="0.55" />
        <rect x="90" y="440" width="820" height="4" rx="2" fill="#fff" opacity="0.35" />
      </g>

      {/* tabletop: jewelry box */}
      <g filter={`url(#${p}soft)`}>
        <rect x="150" y="388" width="140" height="50" rx="8" fill={B} />
        <path d="M150 396 C150 360 290 360 290 396 V400 H150 Z" fill={BD} />
        <path d="M160 388 C170 372 270 372 280 388" stroke="#fff" strokeWidth="3" fill="none" opacity="0.18" strokeLinecap="round" />
        <rect x="214" y="394" width="12" height="16" rx="3" fill={BRASS} />
        <circle cx="220" cy="402" r="2.4" fill={BD} />
      </g>

      {/* tabletop: tray with two little bottles, flowers */}
      <g>
        <ellipse cx="500" cy="434" rx="64" ry="8" fill={CHAR} opacity="0.18" />
        <ellipse cx="500" cy="430" rx="62" ry="9" fill="#efe3d6" />
        <ellipse cx="500" cy="428" rx="54" ry="6" fill="#f9f1e6" />
        <rect x="474" y="386" width="22" height="42" rx="6" fill="#e9c1cd" opacity="0.95" />
        <rect x="480" y="376" width="10" height="12" rx="2" fill={B} />
        <rect x="504" y="400" width="26" height="28" rx="8" fill="#f6e8d6" />
        <rect x="512" y="390" width="10" height="12" rx="2" fill={BRASS} />
      </g>
      <g>
        <path d="M846 436 L852 376 H890 L896 436 Z" fill="#efe3d6" />
        <path d="M850 400 H892" stroke="#d6c4b2" strokeWidth="2" />
        <path d="M862 376 C856 340 840 322 836 304 M872 376 C872 336 880 316 886 296 M880 376 C888 346 908 332 914 316" stroke="#6f8a62" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        {[[836, 300, 20, B], [886, 292, 22, "#c0577a"], [914, 312, 18, R], [860, 326, 16, "#e8b3c3"]].map(([x, y, r, c], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y as number} r={r as number} fill={c as string} />
            <circle cx={x as number} cy={y as number} r={(r as number) * 0.62} fill="#fff" opacity="0.18" />
            <circle cx={x as number} cy={y as number} r={(r as number) * 0.3} fill="#000" opacity="0.14" />
          </g>
        ))}
        <ellipse cx="862" cy="354" rx="9" ry="14" fill="#86a173" transform="rotate(-30 862 354)" />
        <ellipse cx="896" cy="350" rx="9" ry="14" fill="#86a173" transform="rotate(34 896 350)" />
      </g>
    </Svg>
  );
}

/** ---------- close-ups ---------- */

function Compartment({ x, y, w, h, fill }: { x: number; y: number; w: number; h: number; fill: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={fill} />
      <rect x={x} y={y} width={w} height={h} rx={14} fill="none" stroke="#000" strokeOpacity="0.08" strokeWidth="2" />
    </g>
  );
}

function DrawerBox({ p, lining, parts, knobY = 770 }: { p: string; lining: string; parts: [number, number, number, number][]; knobY?: number }) {
  return (
    <>
      <Room p={p} />
      <Defs p={p} />
      <ellipse cx="500" cy="800" rx="470" ry="22" fill={CHAR} opacity="0.2" />
      <g filter={`url(#${p}soft)`}>
        <rect x="56" y="150" width="888" height="620" rx="30" fill={`url(#${p}woodD)`} />
        <rect x="72" y="166" width="856" height="588" rx="22" fill={`url(#${p}wood)`} />
      </g>
      <rect x="92" y="196" width="816" height="510" rx="18" fill={lining} />
      <rect x="92" y="196" width="816" height="510" rx="18" fill="none" stroke="#000" strokeOpacity="0.1" strokeWidth="3" />
      <rect x="92" y="196" width="816" height="30" rx="14" fill="#3b1a22" opacity="0.2" />
      {parts.map(([x, y, w, h], i) => (
        <Compartment key={i} x={x} y={y} w={w} h={h} fill="rgba(255,255,255,0.28)" />
      ))}
      {/* drawer front */}
      <g filter={`url(#${p}soft)`}>
        <rect x="56" y="716" width="888" height="104" rx="18" fill={`url(#${p}wood)`} />
        <rect x="80" y="732" width="840" height="72" rx="10" fill="none" stroke={WOOD_D} strokeWidth="3" opacity="0.45" />
        <Knob x={500} y={knobY + 0} r={13} />
      </g>
    </>
  );
}

export function TopDrawerBackdrop() {
  const p = "t-";
  return (
    <Svg label="the little drawer, open">
      <DrawerBox
        p={p}
        lining="url(#t-velvet)"
        knobY={768}
        parts={[
          [106, 210, 224, 484],
          [340, 210, 310, 214],
          [340, 434, 310, 260],
          [660, 210, 234, 484],
        ]}
      />
      {/* bobby pins, a comb: a few quiet props */}
      <g opacity="0.95">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${718 + i * 24} 520 v64 c0 8 12 8 12 0 v-58`} stroke="#5b3a2c" strokeWidth="4" fill="none" strokeLinecap="round" />
        ))}
        <rect x="716" y="620" width="150" height="26" rx="6" fill="#efdfcc" />
        {Array.from({ length: 13 }).map((_, i) => (
          <rect key={i} x={720 + i * 11} y="640" width="4" height="22" rx="2" fill="#efdfcc" />
        ))}
      </g>
    </Svg>
  );
}

export function DeepDrawerBackdrop() {
  const p = "d-";
  return (
    <Svg label="the deep drawer, open">
      <DrawerBox
        p={p}
        lining="#e6dccd"
        knobY={768}
        parts={[
          [106, 210, 300, 484],
          [416, 210, 250, 484],
          [676, 210, 218, 232],
          [676, 462, 218, 232],
        ]}
      />
    </Svg>
  );
}

export function ShelfBackdrop() {
  const p = "s-";
  return (
    <Svg label="the cabinet, doors open">
      <Room p={p} />
      <Defs p={p} />
      <defs>
        <linearGradient id="s-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d79ab0" />
          <stop offset="1" stopColor="#eec6d2" />
        </linearGradient>
      </defs>
      <ellipse cx="500" cy="806" rx="470" ry="22" fill={CHAR} opacity="0.2" />
      {/* open doors */}
      <g filter="url(#s-soft)">
        <path d="M118 120 L28 160 V740 L118 770 Z" fill="url(#s-wood)" />
        <path d="M44 184 L102 160 V730 L44 716 Z" fill="none" stroke={WOOD_D} strokeWidth="3" opacity="0.4" />
        <path d="M882 120 L972 160 V740 L882 770 Z" fill="url(#s-wood)" />
        <path d="M956 184 L898 160 V730 L956 716 Z" fill="none" stroke={WOOD_D} strokeWidth="3" opacity="0.4" />
      </g>
      {/* carcass */}
      <g filter="url(#s-soft)">
        <rect x="100" y="90" width="800" height="700" rx="18" fill="url(#s-woodD)" />
      </g>
      <rect x="122" y="112" width="756" height="656" rx="8" fill="url(#s-back)" />
      <rect x="122" y="112" width="756" height="40" fill="#000" opacity="0.08" />
      {/* shelves */}
      {[338, 548, 758].map((y) => (
        <g key={y}>
          <rect x="122" y={y - 8} width="756" height="22" fill="url(#s-wood)" />
          <rect x="122" y={y + 12} width="756" height="6" fill="#000" opacity="0.16" />
          <rect x="122" y={y - 8} width="756" height="3" fill="#fff" opacity="0.4" />
        </g>
      ))}
      <rect x="122" y="112" width="20" height="656" fill="#000" opacity="0.08" />
      <rect x="858" y="112" width="20" height="656" fill="#000" opacity="0.08" />
      {/* bottom shelf props: folded towels, a basket, a plant */}
      <g>
        <rect x="170" y="696" width="230" height="52" rx="8" fill="#f4eee7" />
        <rect x="178" y="650" width="214" height="48" rx="8" fill="#ead9de" />
        <rect x="186" y="610" width="198" height="44" rx="8" fill="#f7f1ea" />
        <path d="M178 672 H392 M170 722 H400" stroke="#d9cabf" strokeWidth="2" />
        <path d="M470 750 C470 690 650 690 650 750 Z" fill="#b98a5e" />
        <path d="M484 736 C520 724 600 724 636 736 M480 716 C520 704 600 704 640 716" stroke="#8f6540" strokeWidth="3" fill="none" />
        <path d="M740 750 L728 700 H800 L788 750 Z" fill="#d08e78" />
        <path d="M764 702 C740 670 748 640 758 624 M764 702 C778 672 800 660 806 642 M764 702 C762 668 770 646 776 626" stroke="#6f8a62" strokeWidth="4" fill="none" strokeLinecap="round" />
        <ellipse cx="756" cy="634" rx="14" ry="22" fill="#86a173" transform="rotate(-20 756 634)" />
        <ellipse cx="806" cy="650" rx="12" ry="20" fill="#86a173" transform="rotate(32 806 650)" />
        <ellipse cx="778" cy="632" rx="12" ry="22" fill="#9db98a" />
      </g>
    </Svg>
  );
}

export function BoxBackdrop() {
  const p = "b-";
  return (
    <Svg label="the jewelry box, open">
      <Room p={p} />
      <Defs p={p} />
      <defs>
        <linearGradient id="b-leather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f2a49" />
          <stop offset="1" stopColor="#5f1630" />
        </linearGradient>
        <linearGradient id="b-silk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2d3dc" />
          <stop offset="1" stopColor="#e2aebf" />
        </linearGradient>
        <clipPath id="b-mir">
          <path d="M330 372 V220 A170 170 0 0 1 670 220 V372 Z" />
        </clipPath>
      </defs>
      <ellipse cx="500" cy="806" rx="440" ry="22" fill={CHAR} opacity="0.2" />
      {/* open lid with a mirror inside */}
      <g filter="url(#b-soft)">
        <path d="M170 430 V112 Q170 70 212 70 H788 Q830 70 830 112 V430 Z" fill="url(#b-leather)" />
      </g>
      <path d="M200 412 V120 Q200 98 222 98 H778 Q800 98 800 120 V412 Z" fill="url(#b-silk)" />
      <path d="M200 412 V120 Q200 98 222 98 H778 Q800 98 800 120 V412 Z" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="3" strokeDasharray="2 10" />
      <path d="M316 384 V230 A184 184 0 0 1 684 230 V384 Z" fill={BRASS} />
      <path d="M330 372 V220 A170 170 0 0 1 670 220 V372 Z" fill="#f9eef0" />
      <g clipPath="url(#b-mir)">
        <path d="M340 400 L470 90 L520 90 L390 400 Z" fill="#fff" opacity="0.7" />
        <path d="M470 400 L590 120 L610 120 L490 400 Z" fill="#fff" opacity="0.5" />
      </g>
      {/* base */}
      <g filter="url(#b-soft)">
        <rect x="140" y="420" width="720" height="360" rx="26" fill="url(#b-leather)" />
      </g>
      <rect x="140" y="420" width="720" height="26" rx="13" fill="#b8486b" opacity="0.5" />
      <rect x="176" y="458" width="648" height="270" rx="16" fill="url(#b-silk)" />
      <rect x="176" y="458" width="648" height="270" rx="16" fill="none" stroke="#000" strokeOpacity="0.1" strokeWidth="3" />
      {/* tray slots */}
      <rect x="196" y="484" width="300" height="224" rx="14" fill="#fff" opacity="0.3" />
      <rect x="512" y="484" width="292" height="224" rx="14" fill="#fff" opacity="0.3" />
      {/* clasp */}
      <rect x="474" y="754" width="52" height="30" rx="8" fill={BRASS} />
      <circle cx="500" cy="768" r="5" fill={BD} />
    </Svg>
  );
}
