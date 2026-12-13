import type { ReactNode } from "react";

/** A product mounted like a keepsake on a dressing table: a scalloped paper
 *  print, set slightly askew, held by one small thing. Curated, not scattered. */
const PIECES = [
  { tilt: -2.2, drop: 0, fitting: "clip" },
  { tilt: 1.4, drop: 22, fitting: "seal" },
  { tilt: -0.8, drop: 4, fitting: "ribbon" },
  { tilt: 2, drop: 28, fitting: "clip" },
  { tilt: -1.6, drop: 10, fitting: "seal" },
] as const;

export default function Keepsake({ index, children }: { index: number; children: ReactNode }) {
  const { tilt, drop, fitting } = PIECES[index % PIECES.length];
  return (
    <div className="keepsake h-full" style={{ "--tilt": `${tilt}deg`, "--drop": `${drop}px` } as React.CSSProperties}>
      <div className="keepsake-paper">{children}</div>
      {fitting === "clip" && (
        <svg aria-hidden="true" className="keepsake-clip" width="46" height="54" viewBox="0 0 46 54" fill="none">
          <path d="M15 30V12a8 8 0 0 1 16 0v18" stroke="#a8908a" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M8 30h30l3 20H5l3-20Z" fill="#7b1e3a" />
          <path d="M9 34h28" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.5" />
        </svg>
      )}
      {fitting === "seal" && <span aria-hidden="true" className="keepsake-seal">
          {/* eslint-disable-next-line @next/next/no-img-element -- served from public/ */}
          <img src="/brand/monogram-ivory.png" alt="" />
        </span>}
      {fitting === "ribbon" && <span aria-hidden="true" className="keepsake-ribbon" />}
    </div>
  );
}
