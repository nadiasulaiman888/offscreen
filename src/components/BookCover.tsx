/* eslint-disable @next/next/no-img-element */
"use client";
import { useState } from "react";
import { coverUrl, type Book } from "@/data/books";

const tones = ["#ebd2c8", "#f3e4a4", "#d9cfc2", "#e6dccb", "#cfc0b2"];

export default function BookCover({ book, className = "", size = "L", priority = false }: { book: Book; className?: string; size?: "M" | "L"; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  const src = coverUrl(book, size);
  const tone = tones[book.title.length % tones.length];
  return (
    <div className={`relative aspect-[2/3] overflow-hidden bg-line ${className}`}>
      {src && !failed ? (
        <img src={src} alt={`cover of ${book.title} by ${book.author}`} loading={priority ? "eager" : "lazy"} decoding="async"
          onError={() => setFailed(true)}
          onLoad={(e) => { if ((e.target as HTMLImageElement).naturalWidth < 5) setFailed(true); }}
          className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 flex flex-col justify-between p-4" style={{ background: tone }} role="img" aria-label={`${book.title} by ${book.author}`}>
          <p className="serif text-[22px] leading-[1.05]">{book.title}</p>
          <p className="text-[11px] uppercase tracking-[0.15em]">{book.author}</p>
        </div>
      )}
    </div>
  );
}
