import Link from "next/link";
import { notFound } from "next/navigation";
import { books, bookById, similarBooks } from "@/data/books";
import { moodboards } from "@/data/moodboards";
import BookCover from "@/components/BookCover";
import ShelfButtons from "@/components/ShelfButtons";
import Photo from "@/components/Photo";
import BookCard from "@/components/BookCard";
import Reveal from "@/components/Reveal";
import { Btn } from "@/components/Btn";
import WhereToGet from "@/components/WhereToGet";

export function generateStaticParams() { return books.map((b) => ({ id: b.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const b = bookById((await params).id);
  return { title: b ? `${b.title.toLowerCase()} by ${b.author}` : "book", description: b?.synopsis };
}

const DIFF = { easy: "easy read", medium: "some focus", dense: "slow and rich" } as const;
const LEN = { short: "short", medium: "medium", long: "long" } as const;

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = bookById(id);
  if (!b) notFound();
  const similar = similarBooks(b, 6);
  const moods = moodboards.filter((m) => m.books.includes(b.id));
  const facts = [
    ["difficulty", DIFF[b.difficulty]],
    ["length", `${LEN[b.length]}${b.pages ? ` · ~${b.pages} pages` : ""}`],
    ["atmosphere", b.atmosphere],
    ["first published", b.year ? String(b.year) : "—"],
  ];
  return (
    <div>
      <section className="mx-auto grid max-w-[1400px] gap-10 px-4 pt-10 md:grid-cols-[minmax(260px,420px)_1fr] md:gap-16 md:px-8 md:pt-16">
        <div className="mx-auto w-[64vw] max-w-[420px] md:w-full"><BookCover book={b} priority className="shadow-[0_30px_60px_-30px_rgba(42,32,27,.45)]" /></div>
        <div>
          <p className="eyebrow">{b.author}</p>
          <h1 className="display mt-3 text-[13vw] md:text-[96px]">{b.title.toLowerCase()}</h1>
          <p className="mt-6 max-w-2xl text-[19px] leading-relaxed">{b.synopsis}</p>
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="mood tags">
            {b.tags.map((t) => <li key={t} className="bg-blush/70 px-2.5 py-1 text-[12px]">{t.replace("-", " ")}</li>)}
          </ul>
          <div className="mt-8"><ShelfButtons id={b.id} /></div>
          {b.publicDomain && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Btn href={`/reading-room/${b.id}`}>start reading, free</Btn>
              <span className="text-[13px] text-taupe-deep">public domain · tap any word to define it</span>
            </div>
          )}
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 md:grid-cols-4">
            {facts.map(([k, v]) => (<div key={k}><dt className="eyebrow">{k}</dt><dd className="mt-1 text-[16px]">{v}</dd></div>))}
          </dl>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-[1400px] px-4 md:px-8" aria-labelledby="vibe">
        <h2 id="vibe" className="display text-[44px] md:text-[64px]">the vibe</h2>
        <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-[1.4fr_1fr_1fr] md:gap-3">
          <div className="col-span-2 aspect-[16/10] overflow-hidden md:col-span-1 md:aspect-auto md:h-[440px]"><Photo k={b.photos[0]} w={1200} /></div>
          <div className="aspect-[3/4] overflow-hidden md:aspect-auto md:h-[440px]"><Photo k={b.photos[1]} w={700} /></div>
          <div className="flex aspect-[3/4] flex-col justify-between bg-butter p-5 md:aspect-auto md:h-[440px] md:p-8">
            <p className="eyebrow">imagine</p>
            <p className="serif text-[24px] italic leading-[1.1] md:text-[34px]">{b.vibe}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-20 grid max-w-[1400px] gap-10 px-4 md:grid-cols-2 md:px-8">
        <Reveal>
          <h2 className="display text-[40px] md:text-[56px]">read this if…</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {b.readIf.map((r) => <li key={r} className="serif py-4 text-[22px] italic md:text-[26px]">{r}.</li>)}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="display text-[40px] md:text-[56px]">themes</h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {b.themes.map((t) => <li key={t} className="border border-espresso/30 px-4 py-2 text-[15px]">{t}</li>)}
          </ul>
          {moods.length > 0 && (<>
            <p className="eyebrow mt-10">on the moodboards</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[17px]">
              {moods.map((m) => <li key={m.slug}><Link href={`/moodboards/${m.slug}`} className="link-underline">{m.title}</Link></li>)}
            </ul>
          </>)}
          {b.olKey && <p className="mt-10 text-[13px] text-taupe-deep">more editions on <a className="underline" href={`https://openlibrary.org${b.olKey}`} target="_blank" rel="noreferrer">Open Library ↗</a></p>}
        </Reveal>
      </section>

      <div className="mx-auto mt-20 max-w-[1400px] px-4 md:px-8"><WhereToGet book={b} /></div>

      <section className="mx-auto mt-24 max-w-[1400px] px-4 md:px-8">
        <h2 className="display text-[40px] md:text-[56px]">if you like this</h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {similar.map((s) => <li key={s.id}><BookCard book={s} /></li>)}
        </ul>
      </section>
    </div>
  );
}
