import Link from "next/link";
import type { Book } from "@/data/books";

export default function WhereToGet({ book }: { book: Book }) {
  const q = encodeURIComponent(`${book.title} ${book.author}`);
  if (book.publicDomain) {
    return (
      <section className="border border-line bg-paper p-6 md:p-8" aria-labelledby="where">
        <h2 id="where" className="eyebrow">where to get it</h2>
        <p className="mt-3 text-[22px] tracking-tight md:text-[26px]">it&apos;s free. it&apos;s right here.</p>
        <p className="mt-2 max-w-xl text-[15px] text-espresso/75">this book is in the public domain, so you can read the whole thing in the reading room, with tap-to-define.</p>
        <Link href={`/reading-room/${book.id}`} className="mt-5 inline-block bg-espresso px-6 py-3.5 text-[15px] text-cream">read it free</Link>
      </section>
    );
  }
  const options = [
    { title: "borrow it free", body: "most libraries lend the ebook or audiobook through Libby. all you need is a library card.", label: "search on Libby / OverDrive", href: `https://www.overdrive.com/search?q=${q}` },
    { title: "find it at a library near you", body: "see which libraries have a physical copy.", label: "search WorldCat", href: `https://search.worldcat.org/search?q=${q}` },
    { title: "borrow from Open Library", body: "some editions can be borrowed online with a free account. availability varies.", label: "check Open Library", href: book.olKey ? `https://openlibrary.org${book.olKey}` : `https://openlibrary.org/search?q=${q}` },
    { title: "buy it from an indie", body: "Bookshop.org shares its profits with independent bookstores.", label: "search Bookshop.org", href: `https://bookshop.org/search?keywords=${q}` },
  ];
  return (
    <section aria-labelledby="where">
      <h2 id="where" className="display text-[40px] md:text-[56px]">where to get it</h2>
      <p className="mt-2 max-w-xl text-[15px] text-taupe-deep">this one is still under copyright, so we can&apos;t host it. here are the best ways to read it, free ones first.</p>
      <ul className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {options.map((o) => (
          <li key={o.title} className="flex flex-col bg-cream p-5">
            <p className="text-[18px] font-medium tracking-tight">{o.title}</p>
            <p className="mt-1 flex-1 text-[14px] text-espresso/75">{o.body}</p>
            <a href={o.href} target="_blank" rel="noreferrer" className="link-underline mt-4 self-start text-[14px]">
              {o.label} ↗<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
