"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Scroll-driven story: a tall container with a sticky stage. As the user
 * scrolls, chapters crossfade and drift like scenes — the night ritual
 * unfolding as narrative, not as a list. Pure CSS transforms driven by a
 * throttled scroll handler; the first chapter is fully visible by default,
 * so content never depends on the handler firing.
 */
export type Chapter = {
  kicker: string;
  title: ReactNode;
  body: string;
  photo: string;
  footnote: string;
};

const WORDS = ["one", "two", "three", "four", "five"];

export function ChapterScroll({ chapters }: { chapters: Chapter[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const node: HTMLDivElement = el;
    // Reduced motion: progress stays 0, so chapter one is shown, static.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let ticking = false;
    function update() {
      ticking = false;
      const rect = node.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      setProgress(p);
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(update);
      }
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const n = chapters.length;
  const x = progress * (n - 1);

  return (
    <div ref={containerRef} style={{ height: `${n * 115}vh` }} className="relative">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        {/* chapter counter + progress hairline */}
        <div className="pointer-events-none absolute left-5 top-36 z-20 sm:left-8 lg:top-28">
          <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">
            chapter {WORDS[Math.round(x)] ?? "one"} / {WORDS[n - 1]}
          </p>
          <div className="mt-3 h-[2px] w-24 overflow-hidden rounded-full bg-line">
            <div
              className="h-full bg-burgundy transition-[width] duration-150 ease-out"
              style={{ width: `${((x + 1) / n) * 100}%` }}
            />
          </div>
        </div>

        {chapters.map((chapter, i) => {
          const d = x - i;
          const opacity = Math.max(0, Math.min(1, 1 - Math.abs(d) * 1.7));
          const active = Math.abs(d) < 0.5;
          return (
            <article
              key={chapter.kicker}
              aria-hidden={!active}
              className="absolute inset-0 mx-auto grid w-full max-w-6xl content-start items-center gap-6 px-5 pb-6 pt-52 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:content-normal lg:gap-8 lg:pb-0 lg:pt-0"
              style={{
                opacity,
                transform: `translate3d(0, ${d * 54}px, 0) scale(${1 - Math.min(0.05, Math.abs(d) * 0.05)})`,
                pointerEvents: active ? "auto" : "none",
                visibility: opacity <= 0.01 ? "hidden" : "visible",
              }}
            >
              <div>
                <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">
                  {chapter.kicker}
                </p>
                <h3 className="display-huge mt-4 text-charcoal lowercase">{chapter.title}</h3>
                <p className="mt-5 max-w-md font-subhead text-[23px] leading-snug text-charcoal-soft">
                  {chapter.body}
                </p>
                <p className="mt-6 text-[13px] tracking-[0.14em] uppercase text-charcoal-soft">
                  {chapter.footnote}
                </p>
              </div>
              <div className="anim-breathe mx-auto w-full max-w-[380px] max-lg:[@media(max-height:700px)]:hidden">
                <div className="mx-auto overflow-hidden rounded-t-[999px] rounded-b-[24px] border border-line/60 shadow-[0_40px_80px_-40px_rgba(123,30,58,0.4)] max-lg:h-[min(30svh,300px)] max-lg:w-auto max-lg:aspect-[3/4] lg:w-full">
                  <img src={chapter.photo} alt="" className="h-full w-full object-cover lg:aspect-[3/4] lg:h-auto" />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Gentle scroll parallax for a single block: drifts against the scroll at
 * a fraction of the scroll speed. No-op under reduced motion; transform
 * defaults to none so content is never displaced without JS.
 */
export function Parallax({
  children,
  speed = 0.08,
  className,
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const node: HTMLDivElement = el;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let ticking = false;
    function update() {
      ticking = false;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      const offset = (rect.top + rect.height / 2 - vh / 2) * -speed;
      node.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(update);
      }
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [speed]);

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}
