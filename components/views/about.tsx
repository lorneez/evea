"use client";

import { useT } from "@/components/i18n";
import Link from "@/components/link";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCatalog } from "@/lib/settings";

const PRINCIPLES = [
  {
    title: "modern feminine luxury",
    body: "premium but attainable. understated, never ostentatious. at home on a shelf at 23 and at 40.",
  },
  {
    title: "the ritual, not the trend",
    body: "made for women who research before they buy and keep what works. not for the viral cycle.",
  },
  {
    title: "what we won't do",
    body: "no insecurity, no fear of aging, no fake urgency, no manufactured flaws. ever.",
  },
];

export default function AboutPage() {
  const { siteName } = useCatalog();
  const t = useT();
  return (
    <>
      <PageHero
        eyebrow="about"
        title="quiet"
        accent="radiance."
        image={{ src: "/vanity/scene-vanity.jpg", alt: "a gold trifold mirror on an ivory vanity in evening light", position: "50% 30%" }}
      >
        <span className="[font-family:'Apple_SD_Gothic_Neo','Noto_Sans_KR',sans-serif] text-burgundy">
          고요하게 빛나다
        </span>{" "}
        — {t("stillness first, radiance as a consequence.")}
      </PageHero>

      <Reveal className="mx-auto mt-16 max-w-6xl px-5 sm:mt-24 sm:px-8">
        <p className="h-section !text-[clamp(2.25rem,1.2rem+4.4vw,5.5rem)]">
          {t("beauty that doesn’t")}
          <br />
          {t("need to")} <em className="font-medium italic text-burgundy">{t("announce itself.")}</em>
        </p>
      </Reveal>

      <div className="mx-auto mt-20 grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <Reveal>
          <p className="font-subhead text-[30px] leading-snug text-charcoal">{t("taking care of yourself got loud.")}</p>
          <p className="mt-5 text-[16px] leading-relaxed text-charcoal-soft">
            {t("louder packaging, louder promises, louder feeds. {brand} began with the opposite instinct: fewer pieces, better reasoning, and an evening routine worth keeping.", { brand: siteName })}
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-charcoal-soft">
            {t("the founder — evelina shin, a berkeley biology student who grew up between korean beauty rituals and american drugstore aisles — wanted the opposite of the noise: an evening routine worth keeping.")}
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <Card className="p-8 sm:p-10">
            <p aria-hidden="true" className="font-display text-[72px] leading-none text-blush">
              정 · 현
            </p>
            <p className="eyebrow mt-3">Evelina Junghyun Shin</p>
            <h2 className="h-card mt-3 text-charcoal">{t("the anatomy of beauty")}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-charcoal-soft">
              {t("her korean name, junghyun, joins stillness and radiance —")}{" "}
              <span className="text-charcoal">{t("정, quietness; 현, light.")}</span>{" "}
              {t("that pairing is the whole philosophy. evelina’s series on beauty and biology — what things do, why they work, and what’s marketing — follows the same rule: informed first, selling second. the brand’s publication, the ritual edit, keeps it.")}
            </p>
            <ul className="mt-7 flex flex-col gap-3">
              {[
                "being well-informed is part of being well-maintained.",
                "high maintenance, but make it intentional.",
                "trends attract customers. trust retains them.",
              ].map((line) => (
                <li key={line} className="flex gap-3">
                  <span className="text-burgundy" aria-hidden="true">
                    —
                  </span>
                  <span className="font-subhead text-[20px] italic leading-snug text-charcoal">{t(line)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </Reveal>
      </div>

      <Reveal className="mx-auto mt-24 max-w-3xl px-5 sm:px-8">
        <p className="eyebrow mb-2">{t("what we stand for")}</p>
        <Accordion type="single" collapsible defaultValue="p0" className="border-t border-line/80">
          {PRINCIPLES.map((item, i) => (
            <AccordionItem key={item.title} value={`p${i}`}>
              <AccordionTrigger>{t(item.title)}</AccordionTrigger>
              <AccordionContent className="max-w-xl text-[16px]">{t(item.body)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>

      <Reveal className="mx-auto mt-20 flex max-w-6xl flex-wrap items-center gap-5 px-5 pb-28 sm:px-8">
        <Button asChild size="lg">
          <Link href="/shop">{t("shop the night ritual")}</Link>
        </Button>
        <p className="text-[14px] text-charcoal-soft">
          {t("the name {brand} is a temporary placeholder while the final brand name is chosen.", { brand: siteName })}
        </p>
      </Reveal>
    </>
  );
}
