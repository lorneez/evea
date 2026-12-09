import Quiz from "@/components/quiz";
import { Reveal } from "@/components/reveal";

export const metadata = { title: "what's best for me — evéa" };

export default function QuizPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal>
        <p className="text-[11px] tracking-[0.26em] uppercase text-rose-deep">
          what&rsquo;s best for me
        </p>
        <h1 className="mt-3 font-display text-[48px] leading-[1.0] text-charcoal lowercase sm:text-[60px]">
          four questions.
          <br />
          <em className="italic text-burgundy">one answer.</em>
        </h1>
        <p className="mt-5 max-w-lg font-subhead text-[22px] leading-snug text-charcoal-soft">
          no quiz that ends in a wall of products. you get one recommendation,
          and the reason it&rsquo;s yours.
        </p>
      </Reveal>

      <div className="mt-14">
        <Quiz />
      </div>
    </div>
  );
}
