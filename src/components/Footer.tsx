"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./Nav";

export const TAGLINES = [
  "hot girls read.", "in my reading era.", "your next personality trait.", "for the plot.",
  "currently romanticizing reading.", "close the feed. open a book.", "a little less scrolling looks good on you.",
  "because your attention span deserves better.", "plot over pixels.", "consider this your sign to log off.",
];

export default function Footer() {
  const path = usePathname();
  if (path?.match(/^\/reading-room\/[^/]+/)) return null;
  return (
    <footer className="mt-24 border-t border-line bg-paper">
      <div className="overflow-hidden border-b border-line py-4" aria-hidden>
        <div className="marquee gap-10 whitespace-nowrap serif text-2xl italic text-taupe-deep">
          {[...TAGLINES, ...TAGLINES].map((t, i) => <span key={i} className="px-5">{t}</span>)}
        </div>
      </div>
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr] md:px-8">
        <div>
          <p className="display text-[64px] md:text-[96px]">offscreen.</p>
          <p className="mt-3 max-w-sm text-[15px] text-espresso/70">less screen time. more plot twists. a reading lifestyle for people who&apos;d like their attention span back.</p>
        </div>
        <ul className="grid grid-cols-2 content-start gap-y-2 text-[14px]">
          {NAV.map((n) => <li key={n.href}><Link className="link-underline" href={n.href}>{n.label}</Link></li>)}
        </ul>
      </div>
      <p className="mx-auto max-w-[1400px] px-4 pb-8 text-[12px] text-taupe-deep md:px-8">
        covers and book data from Open Library. classic texts from Standard Ebooks (public domain). photos from Unsplash. definitions from Free Dictionary API.
      </p>
    </footer>
  );
}
