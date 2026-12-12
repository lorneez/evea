"use client";

import { useEffect, useMemo, useState } from "react";
import ProductPhoto from "@/components/product-photo";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/data";
import { useCatalog } from "@/lib/settings";
import { useShop, type MeshMood } from "@/lib/store";

type Option = { label: string; note?: string; points: Record<string, number>; mood: MeshMood };
type Question = { id: string; prompt: string; ambience: string; options: Option[] };

const MOOD_WASH: Record<MeshMood, string> = {
  calm: "radial-gradient(70% 60% at 20% 0%, rgba(244, 221, 228, 0.55) 0%, rgba(244, 221, 228, 0) 70%)",
  warm: "radial-gradient(70% 60% at 80% 0%, rgba(213, 154, 174, 0.5) 0%, rgba(213, 154, 174, 0) 70%)",
  dusk: "radial-gradient(70% 60% at 20% 100%, rgba(123, 30, 58, 0.22) 0%, rgba(123, 30, 58, 0) 70%)",
  deep: "radial-gradient(70% 60% at 50% 100%, rgba(92, 18, 41, 0.26) 0%, rgba(92, 18, 41, 0) 70%)",
};

const MOOD_LINES: Record<MeshMood, string> = {
  calm: "the room stays soft.",
  warm: "the room warms.",
  dusk: "the room dims.",
  deep: "the room goes quiet and deep.",
};

const QUESTIONS: Question[] = [
  {
    id: "evening",
    prompt: "what is the evening for?",
    ambience: "answer honestly — the room is listening.",
    options: [
      { label: "winding down, properly", points: { "sleep-mask": 2, "night-edit": 1 }, mood: "dusk" },
      { label: "resetting my skin", points: { moisturizer: 2, "night-edit": 1 }, mood: "warm" },
      { label: "one small, good habit", points: { "no-001": 2 }, mood: "calm" },
      { label: "keeping the routine on the road", points: { "travel-case": 2, "night-edit": 1 }, mood: "deep" },
    ],
  },
  {
    id: "bothers",
    prompt: "what bothers you most at night?",
    ambience: "name it. the recommendation follows it.",
    options: [
      { label: "dry, tight lips by morning", points: { "no-001": 3 }, mood: "warm" },
      { label: "skin that feels thirsty", points: { moisturizer: 3 }, mood: "warm" },
      { label: "light waking me too early", points: { "sleep-mask": 3 }, mood: "dusk" },
      { label: "my routine falling apart when I travel", points: { "travel-case": 3 }, mood: "deep" },
    ],
  },
  {
    id: "how-much",
    prompt: "how much ritual do you want?",
    ambience: "there is no wrong amount of evening.",
    options: [
      { label: "one step, every night", points: { "no-001": 2, moisturizer: 1 }, mood: "calm" },
      { label: "two steps, done well", points: { moisturizer: 2, "sleep-mask": 1 }, mood: "warm" },
      { label: "the full evening", points: { "night-edit": 3, "sleep-mask": 1 }, mood: "deep" },
    ],
  },
  {
    id: "start",
    prompt: "where do you want to start?",
    ambience: "last one. the room dims for the answer.",
    options: [
      { label: "the smallest spend", points: { "no-001": 2 }, mood: "calm" },
      { label: "the core of it", points: { moisturizer: 2, "no-001": 1 }, mood: "warm" },
      { label: "everything, at once", points: { "night-edit": 3 }, mood: "deep" },
    ],
  },
];

export default function Quiz() {
  const { addToBag, setBagOpen, justAdded, mood, setMood } = useShop();
  const { products, nightEdit } = useCatalog();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  // Leaving the quiz returns the room to calm.
  useEffect(() => {
    return () => setMood("calm");
  }, [setMood]);

  const result = useMemo(() => {
    if (answers.length < QUESTIONS.length) return null;
    const scores: Record<string, number> = {};
    QUESTIONS.forEach((q, i) => {
      const opt = q.options[answers[i]];
      Object.entries(opt.points).forEach(([id, pts]) => {
        scores[id] = (scores[id] ?? 0) + pts;
      });
    });
    const winner = [...products, nightEdit].sort(
      (a, b) => (scores[b.id] ?? 0) - (scores[a.id] ?? 0)
    )[0];
    return { product: winner, scores };
  }, [answers, products, nightEdit]);

  function choose(i: number) {
    const next = [...answers, i];
    setAnswers(next);
    // The answer shifts the room: mesh mood + the wash behind the quiz.
    setMood(QUESTIONS[step].options[i].mood);
    if (next.length < QUESTIONS.length) setStep(step + 1);
  }

  function back() {
    if (step === 0) return;
    const prev = answers.slice(0, step - 1);
    setAnswers(prev);
    setStep(step - 1);
    const last = prev.length - 1;
    setMood(last >= 0 ? QUESTIONS[last].options[prev[last]].mood : "calm");
  }

  function restart() {
    setAnswers([]);
    setStep(0);
    setMood("calm");
  }

  const reason = useMemo(() => {
    if (!result) return "";
    const picks = QUESTIONS.map((q, i) => q.options[answers[i]].label);
    const { product } = result;
    const bits: Record<string, string> = {
      "no-001": `you asked for ${picks[2].toLowerCase()} and named ${picks[1].toLowerCase()} — no. 001 is the one-step answer.`,
      moisturizer: `you're resetting skin, and ${picks[1].toLowerCase()} points straight at barrier care overnight.`,
      "sleep-mask": `the evening is for winding down, and light is what's waking you — darkness first, everything else second.`,
      "travel-case": `your routine travels or it falls apart — this keeps the whole ritual orderly, anywhere.`,
      "night-edit": `you want ${picks[2].toLowerCase()} and to start with everything at once — so, everything, in one box.`,
    };
    return bits[product.id] ?? "it fits what you described.";
  }, [result, answers]);

  if (result) {
    const { product } = result;
    const added = justAdded === product.id;
    return (
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 rounded-[32px] transition-all duration-1000 sm:-inset-8"
          style={{ background: MOOD_WASH[mood] }}
        />
        <div
          key="result"
          className="anim-fade-up relative grid gap-8 rounded-[32px] border border-white/70 bg-white/65 p-5 shadow-[var(--shadow-lift)] ring-1 ring-line/60 backdrop-blur-xl sm:grid-cols-[300px_1fr] sm:gap-12 sm:p-8"
        >
        <div className="zoom-frame rounded-[22px]"><ProductPhoto product={product} className="aspect-[4/5] w-full" /></div>
        <div className="flex flex-col justify-center">
          <p className="text-[11px] tracking-[0.22em] uppercase text-rose-deep">
            your recommendation
          </p>
          <h2 className="h-card mt-2 text-charcoal">
            {product.name}
          </h2>
          <p className="mt-1 text-[15px] text-charcoal-soft">
            {product.no} · {money(product.price)}
            {product.compareAt && (
              <span className="ml-2 line-through">{money(product.compareAt)}</span>
            )}
          </p>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-charcoal">
            {reason}
          </p>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-charcoal-soft">
            {product.detail}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Button
              size="lg"
              onClick={() => {
                addToBag(product);
                window.setTimeout(() => setBagOpen(true), 350);
              }}
            >
              {added ? "added to your bag ✓" : `add to bag — ${money(product.price)}`}
            </Button>
            <button
              type="button"
              onClick={restart}
              className="text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 transition-colors hover:text-burgundy-deep"
            >
              retake the quiz
            </button>
          </div>
        </div>
        </div>
      </div>
    );
  }

  const q = QUESTIONS[step];
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[32px] transition-all duration-1000 sm:-inset-8"
        style={{ background: MOOD_WASH[mood] }}
      />
      <div className="relative">
      <div className="mb-8 flex items-center gap-3" aria-label={`question ${step + 1} of ${QUESTIONS.length}`}>
        {QUESTIONS.map((_, i) => (
          <span
            key={i}
            className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${
              i <= step ? "bg-burgundy" : "bg-charcoal/10"
            }`}
          />
        ))}
        <span className="ml-2 whitespace-nowrap text-[13px] tracking-[0.14em] text-charcoal-soft">
          {step + 1} / {QUESTIONS.length}
        </span>
      </div>

      <div key={step} className="quiz-step">
        <h2 className="h-card text-charcoal sm:!text-[3.25rem]">
          {q.prompt}
        </h2>
        <p key={mood} className="anim-fade-in mt-3 font-subhead text-[20px] italic leading-snug text-burgundy">
          {q.ambience} <span className="not-italic text-charcoal-soft">{MOOD_LINES[mood]}</span>
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {q.options.map((opt, i) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => choose(i)}
              className="group relative overflow-hidden rounded-[24px] bg-white/60 px-6 py-6 text-left ring-1 ring-line/80 backdrop-blur-md transition-all duration-500 ease-[var(--ease-out)] hover:-translate-y-1 hover:bg-white/90 hover:shadow-[var(--shadow-lift)] hover:ring-burgundy/40 active:scale-[0.98]"
            >
              <span className="font-display text-[15px] text-rose-deep" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="mt-3 block font-subhead text-[24px] leading-snug text-charcoal lowercase transition-colors group-hover:text-burgundy">
                {opt.label}
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-5 right-6 text-[18px] text-burgundy opacity-0 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100"
              >
                →
              </span>
            </button>
          ))}
        </div>
        {step > 0 && (
          <button
            type="button"
            onClick={back}
            className="mt-6 py-2 text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 transition-colors hover:text-burgundy-deep"
          >
            ← back
          </button>
        )}
      </div>
      </div>
    </div>
  );
}
