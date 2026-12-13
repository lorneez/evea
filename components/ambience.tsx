"use client";

import { useShop } from "@/lib/store";

/** The room behind the page: drifting colour, window light, and the mood tint
 *  the quiz and ritual builder shift. */
export default function Ambience() {
  const { mood } = useShop();
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="aura aura-a" />
      <div className="aura aura-b" />
      <div className="aura aura-c" />
      <div className="aura aura-d" />
      <div className="window-light" />
      <div data-mood={mood} className="mood-tint absolute inset-0" />
    </div>
  );
}
