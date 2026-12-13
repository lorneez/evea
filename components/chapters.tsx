"use client";

import type { ReactNode } from "react";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

export type Chapter = {
  kicker: string;
  title: ReactNode;
  body: string;
  photo: string;
  footnote: string;
};

/** The night ritual told in order, as alternating editorial spreads. The page
 *  scrolls at its own pace: nothing is pinned. */
export function Chapters({ chapters }: { chapters: Chapter[] }) {
  return (
    <div className="page py-band flex flex-col gap-8">
      {chapters.map((chapter, i) => (
        <Reveal key={chapter.kicker}>
          <article className="glass grid items-center gap-8 rounded-[36px] p-6 sm:p-10 md:grid-cols-2 md:gap-16">
            <div className={cn(i % 2 === 1 && "md:order-2")}>
              <p className="eyebrow">{chapter.kicker}</p>
              <h3 className="h-section mt-5">{chapter.title}</h3>
              <p className="lead mt-7 max-w-md">{chapter.body}</p>
              <p className="mt-8 text-small text-charcoal-soft">{chapter.footnote}</p>
            </div>
            <div className={cn("overflow-hidden mx-auto w-full max-w-[400px] rounded-[22px]", i % 2 === 1 && "md:order-1")}>
            <img
              src={chapter.photo}
              alt=""
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
