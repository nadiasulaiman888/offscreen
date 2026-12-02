import Link from "next/link";
import { notFound } from "next/navigation";
import { moodboards, moodboardBySlug } from "@/data/moodboards";
import { bookById } from "@/data/books";
import Photo from "@/components/Photo";
import BookCard from "@/components/BookCard";
import SaveMood from "@/components/SaveMood";
import Reveal from "@/components/Reveal";

export function generateStaticParams() { return moodboards.map((m) => ({ slug: m.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const m = moodboardBySlug((await params).slug);
  return { title: m?.title ?? "moodboard", description: m?.line };
}

export default async function Mood({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = moodboardBySlug(slug);
  if (!m) notFound();
  const idx = moodboards.indexOf(m);
  const next = moodboards[(idx + 1) % moodboards.length];
  const prev = moodboards[(idx - 1 + moodboards.length) % moodboards.length];
  const list = m.books.map((id) => bookById(id)!).filter(Boolean);
  return (
    <div>
      <section className="mx-auto max-w-[1400px] px-4 pt-10 md:px-8 md:pt-14">
        <Link href="/moodboards" className="link-underline text-[13px] text-taupe-deep">← all moodboards</Link>
        <h1 className="display mt-6 text-[16vw] md:text-[140px]">{m.title}</h1>
        <p className="serif mt-2 text-[26px] italic md:text-[34px]">{m.line}</p>
      </section>

      <section className="mx-auto mt-10 grid max-w-[1400px] grid-cols-2 gap-2 px-4 md:grid-cols-6 md:grid-rows-[300px_300px] md:gap-3 md:px-8" aria-label="photo collage">
        <div className="col-span-2 aspect-[4/5] overflow-hidden md:col-span-3 md:row-span-2 md:aspect-auto"><Photo k={m.photos[0]} w={1400} eager /></div>
        <div className="aspect-square overflow-hidden md:col-span-2 md:aspect-auto"><Photo k={m.photos[1]} w={900} /></div>
        <div className="aspect-square overflow-hidden md:aspect-auto"><Photo k={m.photos[2]} w={600} /></div>
        <div className="flex aspect-square items-center justify-center p-6 md:aspect-auto" style={{ background: m.palette }}>
          <p className="serif text-center text-[22px] italic leading-tight md:text-[26px]">{m.line}</p>
        </div>
        <div className="aspect-square overflow-hidden md:col-span-2 md:aspect-auto"><Photo k={m.photos[3]} w={900} /></div>
      </section>

      <section className="mx-auto grid max-w-[1400px] gap-8 px-4 py-16 md:grid-cols-[1fr_1.3fr] md:px-8">
        <div><p className="eyebrow">the mood</p><div className="mt-4"><SaveMood slug={m.slug} /></div></div>
        <Reveal><p className="text-[22px] leading-snug tracking-tight md:text-[28px]">{m.description}</p></Reveal>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 md:px-8">
        <h2 className="display text-[40px] md:text-[60px]">read the mood</h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {list.map((b) => <li key={b.id}><BookCard book={b} /></li>)}
        </ul>
      </section>

      <div className="mx-auto mt-16 aspect-[21/9] max-w-[1400px] overflow-hidden px-4 md:px-8"><Photo k={m.photos[4]} w={1800} /></div>

      <nav className="mx-auto mt-12 flex max-w-[1400px] justify-between px-4 text-[15px] md:px-8" aria-label="more moodboards">
        <Link href={`/moodboards/${prev.slug}`} className="link-underline">← {prev.title}</Link>
        <Link href={`/moodboards/${next.slug}`} className="link-underline">{next.title} →</Link>
      </nav>
    </div>
  );
}
