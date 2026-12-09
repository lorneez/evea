import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

export const metadata = { title: "about — evéa" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal>
        <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">about</p>
        <h1 className="display-huge mt-3 text-charcoal lowercase">
          quiet
          <br />
          <em className="italic text-burgundy">radiance.</em>
        </h1>
        <p className="mt-4 font-subhead text-[26px] leading-snug text-charcoal-soft sm:text-[30px]">
          <span className="[font-family:'Apple_SD_Gothic_Neo','Noto_Sans_KR',sans-serif] not-italic text-burgundy">
            고요하게 빛나다
          </span>{" "}
          — stillness first, radiance as a consequence.
        </p>
      </Reveal>

      {/* oversized pull line */}
      <Reveal className="mt-16 border-y border-line/80 py-10 sm:mt-20">
        <p className="display-huge text-charcoal lowercase">
          beauty that doesn&rsquo;t
          <br />
          need to <em className="italic text-burgundy">announce itself.</em>
        </p>
      </Reveal>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <p className="font-subhead text-[26px] leading-snug text-charcoal">
            taking care of yourself got loud.
          </p>
          <p className="mt-5 text-[16px] leading-relaxed text-charcoal-soft">
            louder packaging, louder promises, louder feeds. evéa began with
            the opposite instinct: fewer pieces, better reasoning, and an
            evening routine worth keeping.
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-charcoal-soft">
            the founder — eva shin, a berkeley biology student who grew up
            between korean beauty rituals and american drugstore aisles —
            wanted the opposite of the noise: an evening routine worth
            keeping.
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="rounded-[24px] border border-line/70 bg-[#fffdfb]/70 p-7 backdrop-blur-sm sm:p-9">
            <p
              aria-hidden="true"
              className="font-display text-[64px] leading-none text-blush"
            >
              정 · 현
            </p>
            <h2 className="mt-3 font-display text-[28px] leading-tight text-charcoal lowercase">
              the anatomy of beauty
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">
              her korean name, junghyun, joins stillness and radiance —{" "}
              <span className="text-charcoal">정, quietness; 현, light.</span>{" "}
              that pairing is the whole philosophy. eva&rsquo;s series on beauty
              and biology — what things do, why they work, and what&rsquo;s
              marketing — follows the same rule: informed first, selling
              second. the brand&rsquo;s publication, the ritual edit, keeps it.
            </p>
            <ul className="mt-6 flex flex-col gap-3">
              {[
                "being well-informed is part of being well-maintained.",
                "high maintenance, but make it intentional.",
                "trends attract customers. trust retains them.",
              ].map((line) => (
                <li key={line} className="flex gap-3 text-[15px] leading-relaxed text-charcoal">
                  <span className="text-burgundy" aria-hidden="true">—</span>
                  <span className="font-subhead text-[19px] italic leading-snug">{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-16">
        <div className="grid gap-8 border-t border-line/80 pt-10 sm:grid-cols-3">
          {[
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
          ].map((item) => (
            <div key={item.title}>
              <h3 className="font-subhead text-[24px] text-charcoal lowercase">{item.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-charcoal-soft">{item.body}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal className="mt-16 flex flex-wrap items-center gap-4">
        <Link href="/shop">
          <Button size="lg">shop the night ritual</Button>
        </Link>
        <p className="text-[14px] text-charcoal-soft">
          the name evéa is a temporary placeholder while the final brand name is chosen.
        </p>
      </Reveal>
    </div>
  );
}
