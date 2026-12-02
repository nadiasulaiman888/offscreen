"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { questions, score, personalities } from "@/data/quiz";
import BookCover from "@/components/BookCover";
import ShelfButtons from "@/components/ShelfButtons";
import Photo from "@/components/Photo";
import { actions } from "@/lib/store";
import type { PhotoKey } from "@/data/photos";

const qPhotos: PhotoKey[] = ["candleWindow", "bedSmile", "parisCafe", "coffeeBook", "seaReader"];

export default function Quiz() {
  const [answers, setAnswers] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const step = answers.length;
  const done = step >= questions.length;
  const result = useMemo(() => (done ? score(answers) : null), [done, answers]);
  const reduce = useReducedMotion();
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { if (result) actions.setPersonality(result.personality, result.books.map((b) => b.id)); }, [result]);
  useEffect(() => { headRef.current?.focus(); }, [step]);

  const pick = (i: number) => setAnswers((a) => [...a, i]);
  useEffect(() => {
    if (done) return;
    const k = (e: KeyboardEvent) => {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= questions[step].options.length) pick(n - 1);
      if (e.key === "Backspace" && step > 0 && !(e.target instanceof HTMLInputElement)) setAnswers((a) => a.slice(0, -1));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [step, done]);

  const share = async () => {
    if (!result) return;
    const p = personalities[result.personality];
    const text = `i'm a ${p.name} reader. my next reads: ${result.books.map((b) => b.title).join(", ")}. find yours on offscreen.`;
    const url = typeof window !== "undefined" ? window.location.origin + "/find-your-read" : "";
    try {
      if (navigator.share) { await navigator.share({ title: "offscreen.", text, url }); return; }
    } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch {}
  };

  const anim = reduce ? {} : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 }, transition: { duration: 0.4 } };

  if (result) {
    const p = personalities[result.personality];
    return (
      <div className="mx-auto max-w-[1400px] px-4 pb-10 pt-12 md:px-8 md:pt-16">
        <motion.div {...anim}>
          <p className="eyebrow">your reader personality</p>
          <h1 ref={headRef} tabIndex={-1} className="display mt-3 text-[16vw] outline-none md:text-[120px]">{p.name}.</h1>
          <p className="serif mt-3 max-w-2xl text-[26px] italic leading-tight md:text-[34px]">{p.line}</p>
          <p className="mt-4 max-w-xl text-[16px] text-espresso/75">{p.description}</p>
          {result.moods.length > 0 && <p className="mt-6 text-[15px]">sounds like you&apos;re {result.moods.join(", ").replace(/, ([^,]*)$/, " and $1")}. here&apos;s what we picked:</p>}
        </motion.div>

        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {result.books.map((b, i) => (
            <motion.li key={b.id} {...(reduce ? {} : { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.15 + i * 0.12, duration: 0.6 } })}>
              <Link href={`/book/${b.id}`} className="block max-w-[260px]"><BookCover book={b} className="w-full" priority /></Link>
              <p className="eyebrow mt-4">no. {i + 1}</p>
              <h2 className="mt-1 text-[24px] font-medium leading-tight tracking-tight"><Link href={`/book/${b.id}`} className="link-underline">{b.title.toLowerCase()}</Link></h2>
              <p className="text-[14px] text-taupe-deep">{b.author}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="mood tags">
                {b.tags.slice(0, 4).map((t) => <li key={t} className="bg-blush/70 px-2.5 py-1 text-[12px]">{t.replace("-", " ")}</li>)}
              </ul>
              <p className="serif mt-3 text-[19px] italic leading-snug">{result.why[b.id]}</p>
              <div className="mt-4"><ShelfButtons id={b.id} /></div>
            </motion.li>
          ))}
        </ol>

        <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-line pt-8">
          <button onClick={share} className="bg-espresso px-6 py-3.5 text-[15px] text-cream hover:bg-espresso/85">share my result</button>
          <button onClick={() => setAnswers([])} className="border border-espresso/40 px-6 py-3.5 text-[15px] hover:border-espresso">retake the quiz</button>
          <Link href="/shelf" className="link-underline ml-2 text-[15px]">go to my shelf</Link>
          <span aria-live="polite" className="text-[14px] text-taupe-deep">{copied ? "copied to clipboard" : ""}</span>
        </div>
      </div>
    );
  }

  const q = questions[step];
  return (
    <div className="grid min-h-[calc(100svh-3.5rem)] md:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden md:block">
        <AnimatePresence mode="wait">
          <motion.div key={step} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <Photo k={qPhotos[step]} w={1400} eager alt="" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex flex-col px-4 py-10 md:px-14 md:py-16">
        <div className="flex items-center justify-between text-[13px] text-taupe-deep">
          <span>question {step + 1} of {questions.length}</span>
          {step > 0 && <button onClick={() => setAnswers((a) => a.slice(0, -1))} className="link-underline">← back</button>}
        </div>
        <div className="mt-3 h-[2px] w-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step}>
          <motion.div className="h-full bg-espresso" animate={{ width: `${(step / questions.length) * 100}%` }} />
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} {...anim} className="mt-12 flex-1">
            <h1 ref={headRef} tabIndex={-1} className="display text-[48px] outline-none md:text-[72px]">{q.q}</h1>
            <ul className="mt-10 space-y-2">
              {q.options.map((o, i) => (
                <li key={o.label}>
                  <button onClick={() => pick(i)}
                    className="group flex w-full items-center justify-between border-b border-line py-4 text-left text-[20px] tracking-tight transition-colors hover:border-espresso md:text-[24px]">
                    <span><span className="mr-4 text-[13px] text-taupe-deep">{i + 1}</span>{o.label}</span>
                    <span className="opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden>→</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[12px] text-taupe-deep">tip: press 1–{q.options.length} to answer.</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
