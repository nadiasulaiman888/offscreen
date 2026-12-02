/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useMemo, useState } from "react";
import { books, type Tag } from "@/data/books";
import { collections } from "@/data/collections";
import BookCard from "@/components/BookCard";

const FILTERS: Tag[] = ["romance", "yearning", "fantasy", "cozy", "dark", "unhinged", "literary", "classic", "nonfiction", "healing", "existential", "nyc", "europe", "female-rage", "sad", "funny"];
type OL = { key: string; title: string; author_name?: string[]; cover_i?: number; first_publish_year?: number };

export default function Discover() {
  const [q, setQ] = useState("");
  const [tags, setTags] = useState<Tag[]>([]);
  const [len, setLen] = useState<string>("");
  const [ol, setOl] = useState<OL[] | null>(null);
  const [olState, setOlState] = useState<"idle" | "loading" | "error">("idle");

  const term = q.trim().toLowerCase();
  const local = useMemo(() => books.filter((b) =>
    (!term || `${b.title} ${b.author} ${b.tags.join(" ")} ${b.themes.join(" ")}`.toLowerCase().includes(term)) &&
    tags.every((t) => b.tags.includes(t)) && (!len || b.length === len)), [term, tags, len]);

  useEffect(() => {
    if (term.length < 3) { setOl(null); setOlState("idle"); return; }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      setOlState("loading");
      try {
        const r = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(term)}&limit=12&fields=key,title,author_name,cover_i,first_publish_year`, { signal: ctl.signal });
        if (!r.ok) throw new Error();
        const j = await r.json();
        const localTitles = new Set(books.map((b) => b.title.toLowerCase()));
        setOl((j.docs as OL[]).filter((d) => !localTitles.has(d.title.toLowerCase())));
        setOlState("idle");
      } catch (e) { if ((e as Error).name !== "AbortError") setOlState("error"); }
    }, 400);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [term]);

  const toggle = (t: Tag) => setTags((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));

  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-12 md:px-8 md:pt-16">
      <p className="eyebrow">discover</p>
      <h1 className="display mt-3 text-[18vw] md:text-[150px]">for the plot.</h1>
      <label htmlFor="search" className="sr-only">search books, authors or moods</label>
      <input id="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="search a title, author or mood…"
        className="mt-8 w-full border-b-2 border-espresso bg-transparent py-3 text-[24px] tracking-tight outline-none placeholder:text-taupe md:text-[34px]" />

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="filter by mood">
        {FILTERS.map((t) => (
          <button key={t} aria-pressed={tags.includes(t)} onClick={() => toggle(t)}
            className={`border px-3 py-1.5 text-[13px] transition-colors ${tags.includes(t) ? "border-espresso bg-espresso text-cream" : "border-espresso/25 hover:border-espresso"}`}>{t.replace("-", " ")}</button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-[13px]">length
          <select value={len} onChange={(e) => setLen(e.target.value)} className="border border-espresso/25 bg-transparent px-2 py-1.5">
            <option value="">any</option><option value="short">short</option><option value="medium">medium</option><option value="long">long</option>
          </select>
        </label>
      </div>

      <section className="mt-12" aria-live="polite">
        <p className="text-[14px] text-taupe-deep">{local.length} from our shelf{tags.length || term || len ? "" : " · all of them"}</p>
        {local.length === 0 ? (
          <p className="serif mt-6 text-[24px] italic">nothing on our shelf matches that. try fewer filters{term.length >= 3 ? ", or check Open Library below" : ""}.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
            {local.map((b) => <li key={b.id}><BookCard book={b} /></li>)}
          </ul>
        )}
      </section>

      {term.length >= 3 && (
        <section className="mt-16 border-t border-line pt-10">
          <h2 className="display text-[36px] md:text-[48px]">more from open library</h2>
          {olState === "loading" && <p className="mt-4 text-taupe-deep">searching…</p>}
          {olState === "error" && <p className="mt-4 text-taupe-deep">open library isn&apos;t answering right now. our shelf above still works.</p>}
          {ol && ol.length === 0 && olState === "idle" && <p className="mt-4 text-taupe-deep">no extra results.</p>}
          {ol && ol.length > 0 && (
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-6">
              {ol.map((d) => (
                <li key={d.key}>
                  <a href={`https://openlibrary.org${d.key}`} target="_blank" rel="noreferrer" className="group block">
                    <div className="relative aspect-[2/3] overflow-hidden bg-line">
                      {d.cover_i ? <img src={`https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`} alt={`cover of ${d.title}`} loading="lazy" className="h-full w-full object-cover" />
                        : <div className="flex h-full items-end bg-blush p-3"><span className="serif text-[18px] leading-tight">{d.title}</span></div>}
                    </div>
                    <p className="mt-2 text-[14px] font-medium leading-tight">{d.title}</p>
                    <p className="text-[12px] text-taupe-deep">{d.author_name?.[0] ?? "unknown"}{d.first_publish_year ? ` · ${d.first_publish_year}` : ""} ↗</p>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {!term && !tags.length && !len && (
        <section className="mt-20">
          <h2 className="eyebrow">collections</h2>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {collections.map((c) => <li key={c.slug}><a href={`/#rail-${c.slug}`} className="display link-underline text-[28px]">{c.title}</a></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
