"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { bookById } from "@/data/books";

export default function ContinueReading() {
  const progress = useStore((s) => s.progress);
  const entries = Object.entries(progress).filter(([id]) => bookById(id));
  if (!entries.length) return null;
  return (
    <section className="border-b border-line bg-butter/60">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-5 md:px-8">
        <span className="eyebrow">pick up where you left off</span>
        {entries.map(([id, p]) => (
          <Link key={id} href={`/reading-room/${id}`} className="link-underline text-[16px]">{bookById(id)!.title.toLowerCase()} · part {p.chapter + 1}</Link>
        ))}
      </div>
    </section>
  );
}
