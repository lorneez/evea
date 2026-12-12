import { PageHero } from "@/components/page-hero";
import Quiz from "@/components/quiz";

export const metadata = { title: "what’s best for me" };

export default function QuizPage() {
  return (
    <>
      <PageHero
        eyebrow="what’s best for me"
        title="four questions."
        accent="one answer."
        image={{ src: "/products/travel-case.jpg", alt: "the night ritual travel case" }}
      >
        no quiz that ends in a wall of products. you get one recommendation, and the reason it&rsquo;s yours.
      </PageHero>
      <div className="mx-auto max-w-4xl px-5 pb-28 pt-14 sm:px-8">
        <Quiz />
      </div>
    </>
  );
}
