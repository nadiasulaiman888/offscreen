"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { actions, useStore, type State, type ShelfStatus } from "@/lib/store";
import { bookById, type Book } from "@/data/books";
import { moodboardBySlug } from "@/data/moodboards";
import { personalities } from "@/data/quiz";
import { lastDays } from "@/lib/week";
import BookCover from "@/components/BookCover";
import Photo from "@/components/Photo";

const sel = (s: State) => s;
const SECTIONS: { v: ShelfStatus; title: string; empty: string }[] = [
  { v: "reading", title: "currently reading", empty: "nothing on the nightstand yet." },
  { v: "want", title: "want to read", empty: "your tbr is suspiciously empty." },
  { v: "finished", title: "finished", empty: "the first one is the best feeling." },
];

export default function Shelf() {
  const s = useStore(sel);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="mx-auto max-w-[1400px] px-4 py-24 md:px-8"><p className="text-taupe-deep">opening your shelf…</p></div>;

  const byStatus = (v: ShelfStatus) => Object.entries(s.shelf).filter(([, st]) => st === v).map(([id]) => bookById(id)).filter(Boolean) as Book[];
  const total = Object.values(s.minutes).reduce((a, b) => a + b, 0);
  const week = lastDays(7).reduce((a, d) => a + (s.minutes[d.key] ?? 0), 0);
  const p = s.personality ? personalities[s.personality] : null;
  const isEmpty = !Object.keys(s.shelf).length && !s.moods.length && !s.words.length && !total && !p;

  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-12 md:px-8 md:pt-16">
      <p className="eyebrow">my shelf</p>
      <h1 className="display mt-3 text-[18vw] md:text-[150px]">your next personality trait.</h1>
      <p className="mt-3 text-[13px] text-taupe-deep">saved on this device only. no account needed.</p>

      {isEmpty && (
        <div className="mt-12 grid gap-6 bg-paper p-6 md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <p className="serif text-[28px] italic leading-tight">it&apos;s a little empty in here. take the quiz, save a moodboard or start a classic and it&apos;ll fill up.</p>
          <Link href="/find-your-read" className="bg-espresso px-6 py-3.5 text-center text-[15px] text-cream">find my next read</Link>
        </div>
      )}

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        <div className="bg-blush p-6">
          <p className="eyebrow !text-espresso/70">reader personality</p>
          {p ? (<><p className="display mt-3 text-[40px]">{p.name}</p><p className="serif mt-2 text-[19px] italic">{p.line}</p>
            <Link href="/find-your-read" className="link-underline mt-4 inline-block text-[14px]">retake the quiz</Link></>)
            : (<><p className="serif mt-3 text-[22px] italic">not decided yet.</p><Link href="/find-your-read" className="link-underline mt-4 inline-block text-[14px]">find out →</Link></>)}
        </div>
        <div className="bg-butter p-6">
          <p className="eyebrow !text-espresso/70">minutes offscreen</p>
          <p className="display mt-3 text-[64px]">{total}</p>
          <p className="text-[14px]">{week} this week · {s.sessions.length} sessions</p>
          <Link href="/club" className="link-underline mt-4 inline-block text-[14px]">start a session</Link>
        </div>
        <div className="bg-paper p-6">
          <p className="eyebrow">words i actually know now</p>
          <p className="display mt-3 text-[64px]">{s.words.length}</p>
          <p className="text-[14px]">looked up and saved in the reading room</p>
          <a href="#words" className="link-underline mt-4 inline-block text-[14px]">see them</a>
        </div>
      </section>

      {SECTIONS.map((sec) => {
        const list = byStatus(sec.v);
        return (
          <section key={sec.v} className="mt-16" aria-labelledby={`h-${sec.v}`}>
            <h2 id={`h-${sec.v}`} className="display text-[40px] md:text-[56px]">{sec.title} <span className="text-[20px] tracking-normal text-taupe-deep">{list.length}</span></h2>
            {list.length === 0 ? <p className="serif mt-3 text-[20px] italic text-taupe-deep">{sec.empty}</p> : (
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
                {list.map((b) => {
                  const prog = s.progress[b.id];
                  return (
                    <li key={b.id}>
                      <Link href={`/book/${b.id}`}><BookCover book={b} size="M" /></Link>
                      <p className="mt-2 text-[15px] font-medium leading-tight">{b.title.toLowerCase()}</p>
                      <p className="text-[12px] text-taupe-deep">{b.author}</p>
                      {b.publicDomain && <Link href={`/reading-room/${b.id}`} className="link-underline mt-1 inline-block text-[13px]">{prog ? `continue · part ${prog.chapter + 1}` : "read free"}</Link>}
                      <label className="mt-2 block text-[12px]"><span className="sr-only">move {b.title}</span>
                        <select value={sec.v} onChange={(e) => actions.setShelf(b.id, e.target.value === "remove" ? null : (e.target.value as ShelfStatus))}
                          className="w-full border border-espresso/25 bg-transparent px-2 py-1.5">
                          <option value="want">want to read</option><option value="reading">currently reading</option><option value="finished">finished</option><option value="remove">remove</option>
                        </select></label>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}

      <section className="mt-16" aria-labelledby="h-moods">
        <h2 id="h-moods" className="display text-[40px] md:text-[56px]">saved moodboards</h2>
        {s.moods.length === 0 ? <p className="serif mt-3 text-[20px] italic text-taupe-deep">no moods saved. <Link href="/moodboards" className="underline">browse them</Link>.</p> : (
          <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {s.moods.map((slug) => { const m = moodboardBySlug(slug); if (!m) return null; return (
              <li key={slug}><Link href={`/moodboards/${slug}`} className="group block"><div className="aspect-[4/5] overflow-hidden"><Photo k={m.photos[0]} w={600} /></div>
                <p className="mt-2 text-[16px] font-medium">{m.title}</p></Link>
                <button onClick={() => actions.toggleMood(slug)} className="text-[12px] text-taupe-deep underline">remove</button></li>); })}
          </ul>
        )}
      </section>

      <section id="words" className="mt-16 scroll-mt-20" aria-labelledby="h-words">
        <h2 id="h-words" className="display text-[40px] md:text-[56px]">words i actually know now</h2>
        {s.words.length === 0 ? <p className="serif mt-3 text-[20px] italic text-taupe-deep">tap any word in <Link href="/reading-room" className="underline">the reading room</Link> and save it here.</p> : (
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {s.words.map((w) => (
              <li key={w.word} className="border-t border-line py-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="serif text-[30px] leading-none">{w.word}</p>
                  <button onClick={() => actions.removeWord(w.word)} className="text-[12px] text-taupe-deep underline" aria-label={`remove ${w.word}`}>remove</button>
                </div>
                <p className="mt-1 text-[12px] italic text-taupe-deep">{w.pos}{w.book && bookById(w.book) ? ` · from ${bookById(w.book)!.title.toLowerCase()}` : ""}</p>
                <p className="mt-2 text-[16px]"><span className="bg-butter px-1">basically:</span> {w.basically}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
