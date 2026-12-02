import Link from "next/link";
import { moodboards } from "@/data/moodboards";
import Photo from "@/components/Photo";
import Reveal from "@/components/Reveal";

export const metadata = { title: "moodboards", description: "twelve moods. no endless feed." };

export default function Moodboards() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-12 md:px-8 md:pt-16">
      <p className="eyebrow">moodboards</p>
      <h1 className="display mt-3 text-[18vw] md:text-[150px]">pick a mood.</h1>
      <p className="serif mt-2 max-w-xl text-[24px] italic text-taupe-deep">twelve of them. that&apos;s it. this is not a feed.</p>
      <ul className="mt-14 grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {moodboards.map((m, i) => (
          <li key={m.slug}>
            <Reveal delay={(i % 3) * 0.06}>
              <Link href={`/moodboards/${m.slug}`} className="group block">
                <div className="grid aspect-[4/3] grid-cols-[1.6fr_1fr] grid-rows-2 gap-1 overflow-hidden" style={{ background: m.palette }}>
                  <div className="row-span-2 overflow-hidden"><Photo k={m.photos[0]} w={800} className="transition-transform duration-700 group-hover:scale-[1.04]" /></div>
                  <div className="overflow-hidden"><Photo k={m.photos[1]} w={400} /></div>
                  <div className="overflow-hidden"><Photo k={m.photos[2]} w={400} /></div>
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h2 className="text-[24px] font-medium tracking-tight">{m.title}</h2>
                  <span className="text-[12px] text-taupe-deep">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="serif text-[18px] italic text-espresso/75">{m.line}</p>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
