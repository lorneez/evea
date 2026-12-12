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
  return (
    <section
      className={cn(
        "mx-auto max-w-6xl px-5 pb-4 pt-14 sm:px-8 sm:pt-20",
        image && "grid items-center gap-10 lg:grid-cols-[1.5fr_0.6fr]"
      )}
    >
      <div className="stagger">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="h-section mt-5" style={{ "--i": 1 } as React.CSSProperties}>
          {title}
          {accent && (
            <em className="block text-balance font-medium italic text-burgundy">{accent}</em>
          )}
        </h1>
        {children && (
          <p className="lead mt-6 max-w-xl" style={{ "--i": 2 } as React.CSSProperties}>
            {children}
          </p>
        )}
      </div>
      {image && (
        <div className="anim-fade-in relative mx-auto w-full max-w-[220px] sm:max-w-[320px]">
          <div aria-hidden="true" className="absolute -inset-3 rounded-t-[999px] rounded-b-[36px] border border-burgundy/20" />
          <div className="zoom-frame relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[28px] shadow-[0_60px_100px_-50px_rgba(123,30,58,0.6)]">
            <img src={image.src} alt={image.alt} className="h-full w-full object-cover" style={{ objectPosition: image.position }} />
          </div>
        </div>
      )}
    </section>
  );
}
