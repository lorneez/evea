"use client";

import Water from "@/components/water";
import { useShop } from "@/lib/store";

/** The room behind the page: flowing colour and the mood tint
 *  the quiz and ritual builder shift. */
export default function Ambience() {
  const { mood } = useShop();
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <Water />
      <div data-mood={mood} className="mood-tint absolute inset-0" />
    </div>
  );
}
