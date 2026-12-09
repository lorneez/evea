import type { Product } from "@/lib/data";

/**
 * Abstract, elegant product compositions in the brand palette.
 * No copied imagery, no logos, no baked-in text.
 */
export default function ProductArt({
  art,
  className = "",
}: {
  art: Product["art"];
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-blush ${className}`} aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#fbf6f1_0%,#f4dde4_52%,#e8c3d0_100%)]" />
      <svg
        viewBox="0 0 400 500"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={`g-${art}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7b1e3a" />
            <stop offset="100%" stopColor="#a83258" />
          </linearGradient>
          <linearGradient id={`s-${art}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fdf9f5" />
            <stop offset="100%" stopColor="#f4dde4" />
          </linearGradient>
        </defs>

        {/* arch */}
        <path
          d="M110 470 V220 A90 90 0 0 1 290 220 V470 Z"
          fill="#f6f1ec"
          opacity="0.85"
        />
        <circle cx="200" cy="150" r="58" fill="#d59aae" opacity="0.35" />

        {art === "lip" && (
          <g>
            <rect x="168" y="300" width="64" height="86" rx="10" fill={`url(#g-${art})`} />
            <rect x="176" y="288" width="48" height="18" rx="6" fill="#302b2c" />
            <path d="M184 288 v-34 a16 16 0 0 1 32 0 v34 z" fill="#a83258" />
            <rect x="168" y="330" width="64" height="3" fill="#f6f1ec" opacity="0.5" />
          </g>
        )}

        {art === "cream" && (
          <g>
            <rect x="148" y="306" width="104" height="72" rx="16" fill={`url(#s-${art})`} stroke="#d59aae" strokeWidth="1.5" />
            <rect x="160" y="286" width="80" height="24" rx="12" fill="#7b1e3a" />
            <ellipse cx="200" cy="342" rx="34" ry="9" fill="#d59aae" opacity="0.45" />
          </g>
        )}

        {art === "mask" && (
          <g>
            <rect x="104" y="310" width="192" height="62" rx="31" fill={`url(#g-${art})`} />
            <ellipse cx="152" cy="341" rx="24" ry="14" fill="#a83258" opacity="0.85" />
            <ellipse cx="248" cy="341" rx="24" ry="14" fill="#a83258" opacity="0.85" />
            <rect x="76" y="334" width="30" height="7" rx="3.5" fill="#302b2c" opacity="0.7" />
            <rect x="294" y="334" width="30" height="7" rx="3.5" fill="#302b2c" opacity="0.7" />
          </g>
        )}

        {art === "case" && (
          <g>
            <rect x="128" y="276" width="144" height="112" rx="20" fill={`url(#g-${art})`} />
            <rect x="128" y="276" width="144" height="14" rx="7" fill="#302b2c" opacity="0.25" />
            <rect x="182" y="318" width="36" height="16" rx="8" fill="#f6f1ec" />
            <circle cx="200" cy="326" r="4" fill="#7b1e3a" />
            <path d="M128 332 h144" stroke="#f6f1ec" strokeWidth="1.5" opacity="0.45" />
          </g>
        )}

        {art === "edit" && (
          <g>
            <rect x="118" y="238" width="164" height="150" rx="14" fill="#302b2c" />
            <rect x="118" y="238" width="164" height="150" rx="14" fill="none" stroke="#d59aae" strokeWidth="1.5" />
            <rect x="140" y="262" width="120" height="3" fill="#d59aae" opacity="0.7" />
            <circle cx="200" cy="318" r="26" fill="#7b1e3a" />
            <circle cx="200" cy="318" r="26" fill="none" stroke="#f4dde4" strokeWidth="1.5" opacity="0.8" />
            <rect x="158" y="356" width="84" height="3" fill="#f4dde4" opacity="0.55" />
          </g>
        )}
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-burgundy/10 to-transparent" />
    </div>
  );
}
