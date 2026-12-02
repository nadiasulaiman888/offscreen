import Link from "next/link";
import { books, bookById } from "@/data/books";
import { collections } from "@/data/collections";
import { moodboards } from "@/data/moodboards";
import BookRail from "@/components/BookRail";
import Photo from "@/components/Photo";
import Reveal from "@/components/Reveal";
import { Btn } from "@/components/Btn";

export default function Home() {
  const rails = collections.map((c) => ({ ...c, books: c.ids.map((id) => bookById(id)!).filter(Boolean) }));
  return (
    <>
      <section className="relative h-[calc(100svh-3.5rem)] min-h-[560px] w-full overflow-hidden">
        <Photo k="windowReader" w={2000} eager alt="a woman reading by a café window" className="absolute inset-0 scale-[1.02]" />
        <div className="absolute inset-0 bg-espresso/25" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-4 pb-12 text-cream md:px-8 md:pb-16">
          <p className="eyebrow !text-cream/85">less screen time. more plot twists.</p>
          <h1 className="display mt-3 text-[18vw] md:text-[13vw] lg:text-[190px]">hot girls read.</h1>
          <p className="serif mt-4 max-w-xl text-[24px] leading-[1.15] md:text-[30px]">your next favorite book is probably more interesting than your feed.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn href="/find-your-read" variant="light">find my next read</Btn>
            <Link href="#collection" className="inline-flex items-center border border-cream/70 px-6 py-3.5 text-[15px] hover:bg-cream hover:text-espresso">explore the collection</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1400px] gap-8 px-4 py-20 md:grid-cols-[1fr_1.2fr] md:px-8 md:py-28">
        <Reveal><p className="eyebrow">the idea</p></Reveal>
        <Reveal delay={0.1}>
          <p className="text-[26px] leading-[1.2] tracking-tight md:text-[36px]">
            we spend hours a day scrolling things we won&apos;t remember. offscreen is a softer place to land:
            <span className="serif italic"> a quiz that knows your era, moodboards instead of feeds, classics you can actually understand, </span>
            and a timer that counts the minutes you gave back to yourself.
          </p>
        </Reveal>
      </section>

      <div id="collection" className="scroll-mt-16">
        {rails.slice(0, 4).map((r) => <BookRail key={r.slug} id={`rail-${r.slug}`} title={r.title} books={r.books} />)}
      </div>

      <section className="my-16 grid md:grid-cols-2">
        <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[640px]">
          <Photo k="bedAutumn" alt="an open book, a mug of hot chocolate and a blanket" />
        </div>
        <div className="flex flex-col justify-center bg-butter px-6 py-16 md:px-14">
          <p className="eyebrow">find your read</p>
          <h2 className="display mt-4 text-[56px] md:text-[88px]">in my reading era.</h2>
          <p className="mt-5 max-w-md text-[17px] text-espresso/80">five questions about your era, your bandwidth and what you&apos;re avoiding. three books picked for you, plus your reader personality.</p>
          <div className="mt-8"><Btn href="/find-your-read">take the quiz</Btn></div>
        </div>
      </section>

      {rails.slice(4).map((r) => <BookRail key={r.slug} id={`rail-${r.slug}`} title={r.title} books={r.books} />)}

      <section className="mx-auto max-w-[1400px] px-4 py-20 md:px-8">
        <div className="flex items-end justify-between">
          <h2 className="display text-[44px] md:text-[72px]">moodboards</h2>
          <Link href="/moodboards" className="link-underline text-[14px]">all {moodboards.length}</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {moodboards.slice(0, 4).map((m, i) => (
            <Reveal key={m.slug} delay={i * 0.06}>
              <Link href={`/moodboards/${m.slug}`} className="group block">
                <div className="aspect-[3/4] overflow-hidden"><Photo k={m.photos[0]} w={700} alt="" className="transition-transform duration-700 group-hover:scale-[1.03]" /></div>
                <p className="mt-3 text-[17px] font-medium tracking-tight">{m.title}</p>
                <p className="serif text-[16px] italic text-taupe-deep">{m.line}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-[1.1fr_1fr]">
        <div className="order-2 flex flex-col justify-center bg-espresso px-6 py-16 text-cream md:order-1 md:px-14">
          <p className="eyebrow !text-cream/60">the reading room</p>
          <h2 className="display mt-4 text-[52px] md:text-[84px]">classics, but you get them.</h2>
          <p className="mt-5 max-w-md text-[17px] text-cream/75">read Austen, the Brontës, Wharton and Woolf for free. tap any word you don&apos;t know and get what it means, in normal words. save it to <span className="serif italic">words i actually know now.</span></p>
          <div className="mt-8"><Btn href="/reading-room" variant="light">open the reading room</Btn></div>
        </div>
        <div className="relative order-1 aspect-[4/3] md:order-2 md:aspect-auto md:min-h-[560px]"><Photo k="pagesWarm" alt="open book pages in warm light" /></div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-24 text-center md:px-8">
        <p className="eyebrow">offscreen club</p>
        <h2 className="display mx-auto mt-4 max-w-4xl text-[48px] md:text-[96px]">close the feed. open a book.</h2>
        <p className="mx-auto mt-5 max-w-lg text-[17px] text-espresso/75">set a 10, 15, 20 or 30-minute timer, put your phone face down, and read. we&apos;ll keep a gentle tally. no streaks, no guilt.</p>
        <div className="mt-8"><Btn href="/club">start a session</Btn></div>
        <p className="mt-10 text-[13px] text-taupe-deep">{books.length} hand-picked books · {books.filter((b) => b.publicDomain).length} free classics · 12 moodboards</p>
      </section>
    </>
  );
}
