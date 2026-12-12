import type { ReactNode } from "react";
import { Reveal } from "@/components/reveal";

/** Shared page opener: eyebrow, big display title with an italic accent line, lead. */
export function PageHero({
  eyebrow,
  title,
  accent,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-4 pt-14 sm:px-8 sm:pt-24">
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="h-section mt-5">
          {title}
          {accent && (
            <>
              <br />
              <em className="font-medium italic text-burgundy">{accent}</em>
            </>
          )}
        </h1>
        {children && <p className="lead mt-6 max-w-xl">{children}</p>}
      </Reveal>
    </section>
  );
}
