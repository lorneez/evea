"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Scroll reveal, CSS-driven: an IntersectionObserver adds the visible
 * class; the transition itself is pure CSS (compositor-driven), so it
 * can never stall on a JS animation loop.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Never leave content hidden: reveal immediately when already in view,
    // and always reveal on a short fallback timer even if the observer
    // never fires (throttled/headless environments).
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setInView(true);
      return;
    }
    const fallback = window.setTimeout(() => setInView(true), 900);
    if (typeof IntersectionObserver === "undefined") return () => window.clearTimeout(fallback);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "-40px 0px", threshold: 0.05 }
    );
    io.observe(el);
    return () => {
      window.clearTimeout(fallback);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn("reveal", inView && "reveal-in", className)}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}

export function FadeIn({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("anim-fade-in", className)}>{children}</div>;
}
