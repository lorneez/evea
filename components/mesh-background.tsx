"use client";

import { useEffect, useRef } from "react";
import { useShop } from "@/lib/store";

type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

function timeOfDay(hour: number): TimeOfDay {
  if (hour >= 6 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

/**
 * The living mesh: slow-drifting burgundy / dusty-rose / blush blobs over
 * warm ivory, breathing with the cursor and the scroll, and shifting gently
 * with the time of day and with the site's mood (quiz + ritual builder).
 *
 * All motion is CSS keyframes + one lerped rAF loop writing CSS variables
 * to the container — nothing gates content visibility, and the static mesh
 * is the graceful default when JS motion is unavailable. Disabled under
 * prefers-reduced-motion (CSS kills the drift; this loop never starts).
 */
export default function MeshBackground() {
  const { mood } = useShop();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const node: HTMLDivElement = el;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Time of day, read once on mount (client-only, so no hydration mismatch).
    node.dataset.tod = timeOfDay(new Date().getHours());

    const fine = window.matchMedia("(pointer: fine)").matches;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let curScroll = 0;
    let targetScroll = window.scrollY;
    let raf = 0;
    let running = true;

    function onMove(e: PointerEvent) {
      if (!fine) return;
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }
    function onScroll() {
      targetScroll = window.scrollY;
    }
    function tick() {
      if (!running) return;
      // Slow lerp: the mesh follows like something half-asleep.
      curX += (targetX - curX) * 0.035;
      curY += (targetY - curY) * 0.035;
      curScroll += (targetScroll - curScroll) * 0.06;
      node.style.setProperty("--mx", curX.toFixed(4));
      node.style.setProperty("--my", curY.toFixed(4));
      node.style.setProperty("--scroll", `${Math.round(curScroll)}px`);
      raf = requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-mood={mood}
      className="mesh-root pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* ivory base wash */}
      <div className="absolute inset-0 bg-[radial-gradient(140%_100%_at_50%_0%,#fbf7f2_0%,#f6f1ec_55%,#f1e6dd_100%)]" />
      {/* parallax wrappers: CSS vars from the rAF loop; inner blobs keep their drift keyframes */}
      <div className="mesh-parallax mesh-parallax-a absolute left-[-12%] top-[-18%] h-[48vmax] w-[48vmax]">
        <div className="mesh-blob mesh-blob-a h-full w-full bg-[#7b1e3a]" />
      </div>
      <div className="mesh-parallax mesh-parallax-b absolute right-[-16%] top-[6%] h-[42vmax] w-[42vmax]">
        <div className="mesh-blob mesh-blob-b h-full w-full bg-[#d59aae]" />
      </div>
      <div className="mesh-parallax mesh-parallax-c absolute bottom-[-24%] left-[22%] h-[46vmax] w-[46vmax]">
        <div className="mesh-blob mesh-blob-c h-full w-full bg-[#f4dde4]" />
      </div>
      <div className="mesh-parallax mesh-parallax-d absolute left-[42%] top-[38%] h-[24vmax] w-[24vmax]">
        <div className="mesh-blob mesh-blob-b h-full w-full bg-[#a83258]" />
      </div>
      {/* cursor glow: a soft warm light that trails the pointer */}
      <div className="mesh-glow absolute left-0 top-0 h-[38vmax] w-[38vmax] rounded-full bg-[radial-gradient(circle,rgba(244,221,228,0.55)_0%,rgba(244,221,228,0)_65%)]" />
      {/* mood tint: quiz / ritual-builder answers shift the room's color */}
      <div className="mesh-mood-tint absolute inset-0" />
      {/* soft light veil so text stays crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_30%,rgba(246,241,236,0.72)_0%,rgba(246,241,236,0.25)_70%)]" />
    </div>
  );
}
