import { notFound } from "next/navigation";
import { books, bookById } from "@/data/books";
import Reader from "./Reader";

export function generateStaticParams() { return books.filter((b) => b.publicDomain).map((b) => ({ slug: b.id })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const b = bookById((await params).slug);
  return { title: b ? `reading ${b.title.toLowerCase()}` : "reader" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = bookById(slug);
  if (!b || !b.publicDomain) notFound();
  return <Reader slug={b.id} title={b.title} author={b.author} />;
}
