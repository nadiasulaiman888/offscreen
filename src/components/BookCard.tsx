import Link from "next/link";
import type { Book } from "@/data/books";
import BookCover from "./BookCover";

export default function BookCard({ book, note }: { book: Book; note?: string }) {
  return (
    <Link href={`/book/${book.id}`} className="group block">
      <BookCover book={book} className="transition-transform duration-500 group-hover:-translate-y-1" size="M" />
      <p className="mt-3 text-[15px] font-medium leading-tight tracking-tight">{book.title.toLowerCase()}</p>
      <p className="text-[13px] text-taupe-deep">{book.author}</p>
      {note && <p className="serif mt-1 text-[16px] italic leading-snug text-espresso/80">{note}</p>}
    </Link>
  );
}
