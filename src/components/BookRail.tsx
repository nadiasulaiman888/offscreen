"use client";
import { useRef } from "react";
import Link from "next/link";
import type { Book } from "@/data/books";
import BookCard from "./BookCard";

export default function BookRail({ title, books, href, id }: { title: string; books: Book[]; href?: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="py-10" aria-labelledby={id}>
      <div className="mx-auto flex max-w-[1400px] items-end justify-between gap-4 px-4 md:px-8">
        <h2 id={id} className="display text-[34px] md:text-[52px]">{title}</h2>
        <div className="flex shrink-0 items-center gap-3 text-[14px]">
          {href && <Link href={href} className="link-underline hidden sm:inline">see all</Link>}
          <button onClick={() => go(-1)} aria-label={`scroll ${title} left`} className="h-9 w-9 border border-espresso/30 hover:bg-espresso hover:text-cream">←</button>
          <button onClick={() => go(1)} aria-label={`scroll ${title} right`} className="h-9 w-9 border border-espresso/30 hover:bg-espresso hover:text-cream">→</button>
        </div>
      </div>
      <div ref={ref} className="rail mt-6 flex scroll-px-4 gap-4 overflow-x-auto px-4 md:scroll-px-8 md:gap-6 md:px-8" tabIndex={0} aria-label={`${title}, scrollable list`}>
        {books.map((b) => (
          <div key={b.id} className="w-[42vw] shrink-0 sm:w-[200px] md:w-[220px]"><BookCard book={b} /></div>
        ))}
        <div className="w-2 shrink-0" aria-hidden />
      </div>
    </section>
  );
}
