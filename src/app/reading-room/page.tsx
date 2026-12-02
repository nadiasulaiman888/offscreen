import Link from "next/link";
import { books } from "@/data/books";
import BookCover from "@/components/BookCover";
import Photo from "@/components/Photo";
import ContinueReading from "./ContinueReading";

export const metadata = { title: "the reading room", description: "free classics with tap-to-define, bookmarks and saved progress." };

export default function ReadingRoom() {
  const pd = books.filter((b) => b.publicDomain);
  return (
    <div>
      <section className="relative h-[62svh] min-h-[420px] overflow-hidden">
        <Photo k="library" w={2000} eager alt="a quiet library with rows of old books" />
        <div className="absolute inset-0 bg-espresso/45" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1400px] px-4 pb-10 text-cream md:px-8">
          <p className="eyebrow !text-cream/80">the reading room</p>
          <h1 className="display mt-3 text-[15vw] md:text-[140px]">plot over pixels.</h1>
          <p className="serif mt-2 max-w-xl text-[22px] italic md:text-[28px]">{pd.length} classics, free. tap any word you don&apos;t know. we&apos;ll explain it like a friend would.</p>
        </div>
      </section>
      <ContinueReading />
      <section className="mx-auto max-w-[1400px] px-4 py-14 md:px-8">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
          {pd.map((b) => (
            <li key={b.id}>
              <Link href={`/reading-room/${b.id}`} className="group block">
                <BookCover book={b} className="transition-transform duration-500 group-hover:-translate-y-1" size="M" />
                <p className="mt-3 text-[18px] font-medium tracking-tight">{b.title.toLowerCase()}</p>
                <p className="text-[13px] text-taupe-deep">{b.author} · {b.year}</p>
                <p className="serif mt-1 text-[17px] italic">{b.vibe}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-16 max-w-2xl text-[14px] text-taupe-deep">why these are free: every book here is in the public domain, because its author died more than 70 years ago. that makes it free to read in the US, the UK, the EU and most other countries. texts come from <a className="underline" href="https://standardebooks.org" target="_blank" rel="noreferrer">Standard Ebooks</a>, who release their editions for anyone to use.</p>
        <div className="mt-10 grid gap-6 border-t border-line pt-10 md:grid-cols-3">
          {[["tap to define", "click or tap any word for its meaning, a 'basically' version in normal words, the part of speech and how to say it."],
            ["make it yours", "change the text size, switch to dark mode, and bookmark lines you love. we remember where you stopped."],
            ["words i actually know now", "save the words you look up. they live on your shelf, so you can see how much you've picked up."]].map(([t, d]) => (
            <div key={t}><p className="text-[20px] font-medium tracking-tight">{t}</p><p className="mt-2 text-[15px] text-espresso/75">{d}</p></div>
          ))}
        </div>
      </section>
    </div>
  );
}
