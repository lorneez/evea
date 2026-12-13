"use client";

import { useT } from "@/components/i18n";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared page opener: eyebrow, big display title with an italic accent line, lead. */
export function PageHero({
  eyebrow,
  title,
  accent,
  image,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  /** arched photograph beside the title (desktop) or under it (phones) */
  image?: { src: string; alt: string; position?: string };
  children?: ReactNode;
}) {
  const t = useT();
  const tr = (node: ReactNode) => (typeof node === "string" ? t(node) : node);
  return (
    <section
      className={cn(
        "mx-auto max-w-6xl px-5 pb-4 pt-14 sm:px-8 sm:pt-20",
        image && "items-center gap-10 lg:grid lg:grid-cols-[1.5fr_0.6fr]"
      )}
    >
      <div className="stagger">
        <p className="eyebrow">{t(eyebrow)}</p>
        <h1 className="h-section mt-5" style={{ "--i": 1 } as React.CSSProperties}>
          {tr(title)}
          {accent && (
            <em className="block font-medium italic text-burgundy">{tr(accent)}</em>
          )}
        </h1>
        {children && (
          <p className="lead mt-8 max-w-xl" style={{ "--i": 2 } as React.CSSProperties}>
            {tr(children)}
          </p>
        )}
      </div>
      {image && (
        <div className="anim-fade-in mx-auto w-full max-w-[240px] max-lg:mt-10 sm:max-w-[320px]">
          <div className="arch-frame glass lift p-3">
            <div className="overflow-hidden aspect-[4/5]">
              <img src={image.src} alt={t(image.alt)} className="h-full w-full object-cover" style={{ objectPosition: image.position }} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
