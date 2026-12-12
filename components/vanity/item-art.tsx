import type { ReactNode } from "react";

/** Hand-built vector illustrations for the vanity's extra pieces.
 *  Each draws inside a 100×100 box and sits on its own soft shadow. */

const B = "#7B1E3A"; // burgundy
const BD = "#5a1229";
const BL = "#98506b";
const R = "#D59AAE"; // rose
const BL2 = "#F4DDE4"; // blush
const I = "#F6F1EC"; // ivory
const C = "#302B2C"; // charcoal
const WOOD = "#b98a6a";
const WOOD_D = "#8a5a44";

function Shadow({ cx = 50, cy = 90, rx = 26 }: { cx?: number; cy?: number; rx?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={3.6} fill={C} opacity={0.16} />;
}

const ART: Record<string, ReactNode> = {
  scrunchies: (
    <>
      <Shadow />
      {[
        { x: 36, y: 62, c: B, r: 22 },
        { x: 62, y: 66, c: R, r: 20 },
        { x: 48, y: 44, c: BL2, r: 20 },
      ].map((s, i) => (
        <g key={i}>
          <circle cx={s.x} cy={s.y} r={s.r} fill={s.c} />
          <circle cx={s.x} cy={s.y} r={s.r * 0.36} fill={i === 2 ? "#e7cdd6" : "rgba(0,0,0,0.22)"} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
            const a = (k / 8) * Math.PI * 2;
            return (
              <path
                key={k}
                d={`M${s.x + Math.cos(a) * s.r * 0.4} ${s.y + Math.sin(a) * s.r * 0.4} L${s.x + Math.cos(a) * s.r * 0.95} ${s.y + Math.sin(a) * s.r * 0.95}`}
                stroke="rgba(255,255,255,0.35)"
                strokeWidth={1.4}
              />
            );
          })}
        </g>
      ))}
    </>
  ),
  "cuticle-oil": (
    <>
      <Shadow rx={16} />
      <rect x={41} y={14} width={18} height={16} rx={4} fill={C} />
      <rect x={44} y={6} width={12} height={10} rx={3} fill={BD} />
      <path d="M32 36 C32 30 68 30 68 36 L70 82 C70 90 30 90 30 82 Z" fill="#f2e6d9" stroke="#e3d0bb" />
      <path d="M32 56 C40 52 60 60 68 54 L70 82 C70 90 30 90 30 82 Z" fill="#e7c88e" opacity={0.85} />
      <rect x={38} y={62} width={24} height={14} rx={2} fill={I} />
      <path d="M42 67 H58 M44 72 H56" stroke={B} strokeWidth={1.4} />
    </>
  ),
  "eye-patches": (
    <>
      <Shadow rx={30} />
      <rect x={14} y={30} width={72} height={46} rx={10} fill={BL2} stroke="#e6c3cf" />
      <path d="M26 53 C34 40 46 40 52 52 C46 62 34 64 26 53 Z" fill="#cfe7e3" opacity={0.95} />
      <path d="M52 52 C58 40 70 40 76 53 C68 64 56 62 52 52 Z" fill="#cfe7e3" opacity={0.95} />
      <path d="M30 52 C36 46 44 46 48 52" stroke="#fff" strokeWidth={1.6} fill="none" opacity={0.8} />
      <path d="M56 52 C60 46 68 46 72 52" stroke="#fff" strokeWidth={1.6} fill="none" opacity={0.8} />
    </>
  ),
  "lip-liner": (
    <>
      <Shadow rx={26} />
      <g transform="rotate(-38 50 50)">
        <rect x={14} y={42} width={44} height={16} rx={3} fill={B} />
        <rect x={58} y={44} width={12} height={12} fill="#d9c3b0" />
        <path d="M70 44 L90 50 L70 56 Z" fill="#c0577a" />
        <rect x={20} y={46} width={30} height={3} rx={1.5} fill="#fff" opacity={0.25} />
      </g>
      <g transform="rotate(-38 50 50) translate(0 12)">
        <rect x={14} y={42} width={44} height={14} rx={3} fill={BL} />
        <rect x={58} y={44} width={12} height={10} fill="#d9c3b0" />
        <path d="M70 44 L88 49 L70 54 Z" fill={R} />
      </g>
    </>
  ),
  "cheek-balm": (
    <>
      <Shadow rx={30} />
      <circle cx={50} cy={54} r={36} fill="#a9697f" />
      <circle cx={50} cy={52} r={34} fill={B} />
      <circle cx={50} cy={52} r={25} fill="#e8a3b5" />
      <circle cx={50} cy={52} r={25} fill="url(#cb)" />
      <ellipse cx={42} cy={44} rx={9} ry={5} fill="#fff" opacity={0.35} transform="rotate(-24 42 44)" />
      <path d="M22 28 C32 18 68 18 78 28" stroke="#fff" strokeWidth={2.2} fill="none" opacity={0.3} strokeLinecap="round" />
      <defs>
        <radialGradient id="cb" cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#f6c3d0" />
          <stop offset="1" stopColor="#c8607f" />
        </radialGradient>
      </defs>
    </>
  ),
  "sheet-masks": (
    <>
      <Shadow rx={30} />
      {[
        { x: 26, y: 24, r: -8, c: BL2 },
        { x: 30, y: 30, r: 4, c: "#f9eef0" },
        { x: 34, y: 36, r: -2, c: "#e7f0ee" },
      ].map((m, i) => (
        <g key={i} transform={`rotate(${m.r} 50 50)`}>
          <rect x={m.x} y={m.y} width={44} height={54} rx={5} fill={m.c} stroke="#e1c8d0" />
          <rect x={m.x} y={m.y} width={44} height={7} rx={3} fill="#d9b2bf" opacity={0.6} />
          {i === 2 && <path d={`M${m.x + 12} ${m.y + 28} h20 M${m.x + 15} ${m.y + 35} h14`} stroke={B} strokeWidth={1.6} />}
          {i === 2 && <ellipse cx={m.x + 22} cy={m.y + 20} rx={9} ry={6} fill="none" stroke={R} strokeWidth={1.6} />}
        </g>
      ))}
    </>
  ),
  cleanser: (
    <>
      <Shadow rx={22} />
      <rect x={47} y={4} width={22} height={7} rx={2.5} fill={C} />
      <rect x={52} y={10} width={8} height={12} fill={C} />
      <rect x={34} y={20} width={32} height={8} rx={3} fill="#cfc2b4" />
      <path d="M32 30 H68 V84 C68 91 32 91 32 84 Z" fill="#fff8f4" stroke="#ecddd2" />
      <path d="M32 54 H68 V84 C68 91 32 91 32 84 Z" fill="#f3d4dc" opacity={0.7} />
      <rect x={38} y={42} width={24} height={30} rx={2} fill={I} />
      <path d="M42 50 H58 M43 56 H57 M45 62 H55" stroke={B} strokeWidth={1.3} />
      <path d="M36 34 V82" stroke="#fff" strokeWidth={2.2} opacity={0.7} />
    </>
  ),
  serum: (
    <>
      <Shadow rx={18} />
      <ellipse cx={50} cy={10} rx={8} ry={6} fill={BD} />
      <rect x={42} y={10} width={16} height={22} rx={3} fill={BD} />
      <rect x={44} y={30} width={12} height={6} fill="#cdbfb1" />
      <path d="M34 40 C34 36 66 36 66 40 V80 C66 90 34 90 34 80 Z" fill="#f3dbd0" stroke="#e6c8b8" />
      <path d="M34 60 C48 56 56 64 66 58 V80 C66 90 34 90 34 80 Z" fill="#e8b79a" opacity={0.7} />
      <rect x={39} y={46} width={22} height={22} rx={2} fill={I} />
      <path d="M43 52 H57 M44 58 H56 M46 63 H54" stroke={B} strokeWidth={1.3} />
      <path d="M38 42 V82" stroke="#fff" strokeWidth={2} opacity={0.6} />
    </>
  ),
  "face-roller": (
    <>
      <Shadow rx={28} />
      <g transform="rotate(-24 50 50)">
        <rect x={47} y={8} width={6} height={84} rx={3} fill="#c9a77a" />
        <rect x={32} y={10} width={36} height={28} rx={14} fill="#eebccb" />
        <rect x={32} y={10} width={36} height={28} rx={14} fill="url(#fr)" />
        <rect x={36} y={14} width={8} height={18} rx={4} fill="#fff" opacity={0.45} />
        <rect x={38} y={60} width={24} height={20} rx={10} fill="#e9a8bb" />
        <rect x={41} y={63} width={6} height={12} rx={3} fill="#fff" opacity={0.4} />
      </g>
      <defs>
        <linearGradient id="fr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbd9e2" stopOpacity="0.7" />
          <stop offset="1" stopColor="#c9708b" stopOpacity="0.45" />
        </linearGradient>
      </defs>
    </>
  ),
  "gua-sha": (
    <>
      <Shadow rx={26} />
      <g transform="rotate(-14 50 50)">
        <path d="M10 52 C10 30 36 24 50 38 C64 24 90 30 90 52 C90 76 62 80 50 70 C38 80 10 76 10 52 Z" fill="#e8aebd" />
        <path d="M10 52 C10 30 36 24 50 38 C64 24 90 30 90 52 C90 76 62 80 50 70 C38 80 10 76 10 52 Z" fill="url(#gs)" />
        <path d="M24 44 C34 34 46 34 50 38" stroke="#fff" strokeWidth={3} fill="none" opacity={0.55} strokeLinecap="round" />
      </g>
      <defs>
        <linearGradient id="gs" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#b8566f" stopOpacity="0.4" />
        </linearGradient>
      </defs>
    </>
  ),
  "eye-cream": (
    <>
      <Shadow rx={24} />
      <rect x={28} y={26} width={44} height={14} rx={5} fill={BD} />
      <rect x={28} y={26} width={44} height={4} rx={2} fill="#fff" opacity={0.18} />
      <path d="M26 42 H74 V76 C74 84 68 88 62 88 H38 C32 88 26 84 26 76 Z" fill="#f7efe6" stroke="#e5d6c6" />
      <rect x={34} y={50} width={32} height={24} rx={2} fill={BL2} />
      <path d="M39 57 H61 M41 63 H59 M44 68 H56" stroke={B} strokeWidth={1.3} />
      <path d="M31 46 V78" stroke="#fff" strokeWidth={2} opacity={0.7} />
    </>
  ),
  "face-mist": (
    <>
      <Shadow rx={18} />
      <rect x={42} y={8} width={16} height={8} rx={2} fill={C} />
      <path d="M38 16 H62 V24 H38 Z" fill="#cdbfb1" />
      <path d="M32 26 C32 22 68 22 68 26 V84 C68 90 32 90 32 84 Z" fill="#fbe9ee" stroke="#f0cdd8" />
      <path d="M32 46 H68 V84 C68 90 32 90 32 84 Z" fill="#f3bccb" opacity={0.7} />
      <rect x={38} y={52} width={24} height={22} rx={2} fill={I} />
      <path d="M42 58 H58 M44 64 H56 M46 69 H54" stroke={B} strokeWidth={1.3} />
      <path d="M36 30 V80" stroke="#fff" strokeWidth={2} opacity={0.6} />
    </>
  ),
  "hand-cream": (
    <>
      <Shadow rx={18} />
      <path d="M32 16 H68 L66 30 H34 Z" fill={BD} />
      <path d="M34 30 H66 V82 C66 88 34 88 34 82 Z" fill="#fff6f2" stroke="#ecd9d0" />
      <rect x={36} y={44} width={28} height={24} rx={2} fill={BL2} />
      <path d="M41 51 H59 M43 57 H57 M45 62 H55" stroke={B} strokeWidth={1.3} />
      <path d="M38 34 V80" stroke="#fff" strokeWidth={2} opacity={0.7} />
    </>
  ),
  "hand-mirror": (
    <>
      <Shadow rx={22} />
      <g transform="rotate(14 50 50)">
        <rect x={44} y={58} width={12} height={34} rx={6} fill={B} />
        <rect x={44} y={58} width={12} height={8} rx={4} fill={BL} />
        <circle cx={50} cy={34} r={26} fill="#caa87f" />
        <circle cx={50} cy={34} r={21} fill="#e9dfe3" />
        <circle cx={50} cy={34} r={21} fill="url(#hm)" />
        <path d="M38 22 C44 18 52 18 58 22" stroke="#fff" strokeWidth={3} fill="none" opacity={0.8} strokeLinecap="round" />
      </g>
      <defs>
        <linearGradient id="hm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f9edf1" />
          <stop offset="1" stopColor="#d7b8c4" />
        </linearGradient>
      </defs>
    </>
  ),
};

export function hasArt(key?: string): boolean {
  return !!key && key in ART;
}

export default function ItemArt({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      {ART[name]}
    </svg>
  );
}
