"use client";

import type { FunctionReturnType } from "convex/server";
import { useLocale, useT } from "@/components/i18n";
import Link from "@/components/link";
import type { api } from "@/convex/_generated/api";
import { LOCALES } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type Story = FunctionReturnType<typeof api.news.list>[number];

export function useStoryDate() {
  const locale = useLocale();
  const tag = LOCALES.find((l) => l.id === locale)!.tag;
  // fixed to UTC so the server and the browser print the same day
  const format = new Intl.DateTimeFormat(tag, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  return (ms: number) => format.format(ms);
}

export default function StoryCard({ story, feature = false }: { story: Story; feature?: boolean }) {
  const t = useT();
  const date = useStoryDate();
  const Heading = feature ? "h2" : "h3";

  return (
    <article className={cn("glass lift group relative flex h-full flex-col overflow-hidden rounded-[30px]", feature && "md:grid md:grid-cols-[1.2fr_1fr]")}>
      <div className={cn("overflow-hidden", feature ? "aspect-[4/3] md:aspect-auto md:min-h-[420px]" : "aspect-[4/3]")}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served from public/ */}
        <img
          src={story.cover}
          alt=""
          loading={feature ? "eager" : "lazy"}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transform-none"
        />
      </div>
      <div className={cn("flex flex-1 flex-col p-7", feature && "justify-center md:p-12")}>
        <p className="eyebrow">
          {date(story.publishedAt)} · {t("{n} min read", { n: story.minutes })}
        </p>
        <Heading className={cn("mt-3 text-charcoal", feature ? "font-display text-[clamp(28px,3.4vw,42px)] leading-[1.1]" : "h-card")}>
          {/* the whole card is the link */}
          <Link href={`/news/${story.slug}`} className="after:absolute after:inset-0 group-hover:text-burgundy">
            {story.title}
          </Link>
        </Heading>
        <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">{story.excerpt}</p>
      </div>
    </article>
  );
}
