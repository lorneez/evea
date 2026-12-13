/* eslint-disable @next/next/no-img-element -- prepared cut-outs in public/ (see design-system.md) */
import type { ReactNode } from "react";

/** A product mounted like a keepsake on a dressing table: a print on aged
 *  paper inside a frame of antique lace, held by a clip or a wax seal. Every
 *  material is a photograph (see art-source/materials/). */
const PIECES = [
  { tilt: -2.2, drop: 0, fitting: "clip" },
  { tilt: 1.4, drop: 30, fitting: "seal" },
  { tilt: -0.8, drop: 6, fitting: "clip" },
  { tilt: 1.8, drop: 0, fitting: "seal" },
  { tilt: -1.6, drop: 24, fitting: "clip" },
] as const;

export default function Keepsake({ index, children }: { index: number; children: ReactNode }) {
  const { tilt, drop, fitting } = PIECES[index % PIECES.length];
  return (
    <div className="keepsake h-full" style={{ "--tilt": `${tilt}deg`, "--drop": `${drop}px` } as React.CSSProperties}>
      <div className="keepsake-lace">{children}</div>
      <img
        src={fitting === "clip" ? "/materials/clip.webp" : "/materials/wax-seal.webp"}
        alt=""
        aria-hidden="true"
        className={fitting === "clip" ? "keepsake-clip" : "keepsake-seal"}
      />
    </div>
  );
}
