"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { actions, useStore, type State } from "@/lib/store";
import { define, sentenceAround, clean, COMMON, type Definition } from "@/lib/define";

type Chapter = { id: string; title: string; paragraphs: string[] };
type Pop = { word: string; sentence: string; rect: DOMRect | null; def: Definition | null; status: "loading" | "ok" | "missing" };
type Panel = "none" | "contents" | "settings" | "bookmarks";

const selReader = (s: State) => s.reader;
const selWords = (s: State) => s.words;

function caretAt(x: number, y: number): { node: Node; offset: number } | null {
  const d = document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null };
  if (d.caretPositionFromPoint) { const p = d.caretPositionFromPoint(x, y); return p ? { node: p.offsetNode, offset: p.offset } : null; }
  const r = document.caretRangeFromPoint?.(x, y);
  return r ? { node: r.startContainer, offset: r.startOffset } : null;
}
const isWordChar = (c: string) => /[A-Za-zÀ-ÿ'’-]/.test(c);

export default function Reader({ slug, title, author }: { slug: string; title: string; author: string }) {
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const [err, setErr] = useState(false);
  const [ch, setCh] = useState(0);
  const [panel, setPanel] = useState<Panel>("none");
  const [pop, setPop] = useState<Pop | null>(null);
  const [lookup, setLookup] = useState("");
  const [toast, setToast] = useState("");
  const [pct, setPct] = useState(0);
  const reader = useStore(selReader);
  const bookmarks = useStore(useCallback((s: State) => s.bookmarks[slug], [slug]));
  const words = useStore(selWords);
  const articleRef = useRef<HTMLElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const topPara = useRef(0);
  const restored = useRef(false);
  const pendingPara = useRef<number | null>(null);

  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(""), 2200); };

  // load text
  useEffect(() => {
    fetch(`/texts/${slug}.json`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => setChapters(d.chapters)).catch(() => setErr(true));
  }, [slug]);

  // restore saved progress once
  useEffect(() => {
    if (!chapters || restored.current) return;
    restored.current = true;
    try {
      const raw = localStorage.getItem("offscreen:v1");
      const p = raw ? JSON.parse(raw).progress?.[slug] : null;
      if (p && p.chapter < chapters.length) { setCh(p.chapter); pendingPara.current = p.para; if (p.chapter > 0 || p.para > 0) flash("welcome back. picked up where you stopped."); }
    } catch {}
  }, [chapters, slug]);

  // scroll to pending paragraph after chapter renders
  useEffect(() => {
    if (!chapters) return;
    const target = pendingPara.current;
    pendingPara.current = null;
    requestAnimationFrame(() => {
      if (target && target > 0) document.getElementById(`p-${target}`)?.scrollIntoView({ block: "start" });
      else window.scrollTo({ top: 0 });
    });
  }, [ch, chapters]);

  // track position
  useEffect(() => {
    if (!chapters || !articleRef.current) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      const el = articleRef.current; if (!el) return;
      const ps = el.querySelectorAll<HTMLElement>("p[data-i]");
      let top = 0;
      for (const p of ps) { if (p.getBoundingClientRect().bottom > 90) { top = Number(p.dataset.i); break; } }
      topPara.current = top;
      const h = el.scrollHeight - window.innerHeight;
      setPct(h > 0 ? Math.min(1, Math.max(0, (window.scrollY - el.offsetTop + 80) / h)) : 1);
      clearTimeout(t);
      t = setTimeout(() => actions.setProgress(slug, ch, topPara.current), 400);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); clearTimeout(t); };
  }, [chapters, ch, slug]);

  const goChapter = useCallback((i: number) => {
    if (!chapters) return;
    const n = Math.max(0, Math.min(chapters.length - 1, i));
    setPop(null); setPanel("none"); setCh(n); actions.setProgress(slug, n, 0);
  }, [chapters, slug]);

  const openWord = useCallback(async (raw: string, sentence: string, rect: DOMRect | null) => {
    const w = clean(raw);
    if (!w || w.length < 2) return;
    if (COMMON.has(w) && rect) return; // tapping "the" shouldn't open a dictionary
    lastFocus.current = document.activeElement as HTMLElement;
    setPop({ word: w, sentence, rect, def: null, status: "loading" });
    const d = await define(w);
    setPop((p) => (p && p.word === w ? { ...p, def: d, status: d ? "ok" : "missing" } : p));
  }, []);

  const onArticleClick = (e: React.MouseEvent) => {
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 1) return; // user is selecting
    const c = caretAt(e.clientX, e.clientY);
    if (!c || c.node.nodeType !== Node.TEXT_NODE) return;
    const text = c.node.textContent ?? "";
    let s = c.offset, en = c.offset;
    while (s > 0 && isWordChar(text[s - 1])) s--;
    while (en < text.length && isWordChar(text[en])) en++;
    if (en - s < 2) return;
    const range = document.createRange(); range.setStart(c.node, s); range.setEnd(c.node, en);
    const rect = range.getBoundingClientRect();
    if (e.clientX < rect.left - 4 || e.clientX > rect.right + 4 || e.clientY < rect.top - 4 || e.clientY > rect.bottom + 4) return;
    const para = (c.node.parentElement?.closest("p[data-i]") as HTMLElement | null)?.textContent ?? text;
    const paraIdx = para.indexOf(text) + s;
    openWord(text.slice(s, en), sentenceAround(para, Math.max(0, paraIdx)), rect);
  };

  const defineSelection = useCallback(() => {
    const sel = window.getSelection();
    const t = sel?.toString().trim() ?? "";
    if (!t || t.split(/\s+/).length > 1) { flash("select a single word first"); return; }
    const rect = sel!.rangeCount ? sel!.getRangeAt(0).getBoundingClientRect() : null;
    const para = (sel!.anchorNode?.parentElement?.closest("p[data-i]") as HTMLElement | null)?.textContent ?? "";
    openWord(t, para ? sentenceAround(para, Math.max(0, para.indexOf(t))) : "", rect);
  }, [openWord]);

  // keyboard
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement;
      if (tgt.closest("input, select, textarea")) return;
      if (e.key === "Escape") { if (pop) { setPop(null); lastFocus.current?.focus(); } else setPanel("none"); return; }
      if (pop || panel !== "none") return;
      if (e.key === "ArrowRight" && e.altKey) goChapter(ch + 1);
      if (e.key === "ArrowLeft" && e.altKey) goChapter(ch - 1);
      if (e.key.toLowerCase() === "d") defineSelection();
      if (e.key.toLowerCase() === "b") addBookmark();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  // focus popover, click outside closes
  useEffect(() => {
    if (!pop) return;
    popRef.current?.focus();
    const down = (e: MouseEvent) => { if (popRef.current && !popRef.current.contains(e.target as Node) && !(e.target as HTMLElement).closest("article")) setPop(null); };
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [pop?.word]); // eslint-disable-line react-hooks/exhaustive-deps

  const addBookmark = () => {
    if (!chapters) return;
    const para = topPara.current;
    const text = chapters[ch].paragraphs[para]?.slice(0, 120) ?? "";
    const existed = (bookmarks ?? []).some((b) => b.chapter === ch && b.para === para);
    actions.toggleBookmark(slug, { chapter: ch, para, text, at: Date.now() });
    flash(existed ? "bookmark removed" : "bookmarked");
  };

  const jump = (chapter: number, para: number) => {
    setPanel("none");
    if (chapter === ch) document.getElementById(`p-${para}`)?.scrollIntoView({ block: "start", behavior: "smooth" });
    else { pendingPara.current = para; setCh(chapter); actions.setProgress(slug, chapter, para); }
  };

  const saved = pop ? words.some((w) => w.word === pop.word) : false;
  const dark = reader.dark;
  const theme = dark ? "bg-[#1d1714] text-[#e9e0d2]" : "bg-paper text-espresso";
  const chrome = dark ? "bg-[#1d1714]/95 border-white/10" : "bg-paper/95 border-line";
  const sub = dark ? "text-[#b3a595]" : "text-taupe-deep";

  // popover placement
  let popStyle: React.CSSProperties = {};
  const mobile = typeof window !== "undefined" && window.innerWidth < 640;
  if (pop?.rect && !mobile) {
    const w = 360, vw = window.innerWidth, vh = window.innerHeight;
    const left = Math.min(Math.max(12, pop.rect.left + pop.rect.width / 2 - w / 2), vw - w - 12);
    const below = pop.rect.bottom + 10;
    popStyle = below + 340 < vh || pop.rect.top < vh / 2 ? { left, top: below, width: w } : { left, bottom: vh - pop.rect.top + 10, width: w };
  }

  return (
    <div className={`min-h-dvh transition-colors ${theme}`}>
      <header className={`sticky top-0 z-40 border-b backdrop-blur-sm ${chrome}`}>
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between gap-3 px-4">
          <Link href="/reading-room" className="shrink-0 text-[14px]" aria-label="back to the reading room">← <span className="hidden sm:inline">reading room</span></Link>
          <p className="truncate text-center text-[13px]"><span className="font-medium">{title.toLowerCase()}</span><span className={`hidden sm:inline ${sub}`}> · {chapters?.[ch]?.title ?? ""}</span></p>
          <div className="flex shrink-0 items-center gap-1 text-[13px]">
            {(["contents", "bookmarks", "settings"] as Panel[]).map((p) => (
              <button key={p} onClick={() => setPanel(panel === p ? "none" : p)} aria-expanded={panel === p} aria-controls="reader-panel"
                className={`px-2 py-1.5 ${panel === p ? "underline underline-offset-4" : ""}`}>{p === "settings" ? "Aa" : p}</button>
            ))}
          </div>
        </div>
        <div className="h-[2px] w-full" aria-hidden><div className="h-full bg-[#d8b84a] transition-[width]" style={{ width: `${pct * 100}%` }} /></div>
        <AnimatePresence>
          {panel !== "none" && (
            <motion.div id="reader-panel" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className={`absolute inset-x-0 top-full max-h-[70vh] overflow-y-auto border-b shadow-lg ${chrome}`}>
              <div className="mx-auto max-w-[1100px] px-4 py-6">
                {panel === "contents" && chapters && (
                  <nav aria-label="contents"><ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-[15px] sm:grid-cols-3 md:grid-cols-4">
                    {chapters.map((c, i) => (<li key={c.id}><button onClick={() => goChapter(i)} aria-current={i === ch ? "true" : undefined} className={`py-1 text-left ${i === ch ? "font-semibold underline underline-offset-4" : ""}`}>{c.title}</button></li>))}
                  </ul></nav>
                )}
                {panel === "bookmarks" && (
                  <div>
                    <button onClick={addBookmark} className="border border-current/40 px-4 py-2 text-[14px]">+ bookmark this spot (b)</button>
                    {!bookmarks?.length ? <p className={`mt-4 text-[15px] ${sub}`}>no bookmarks yet.</p> : (
                      <ul className="mt-4 divide-y divide-current/10">
                        {bookmarks.map((b) => (
                          <li key={`${b.chapter}-${b.para}`} className="flex items-start justify-between gap-4 py-3">
                            <button onClick={() => jump(b.chapter, b.para)} className="text-left">
                              <span className={`text-[12px] ${sub}`}>{chapters?.[b.chapter]?.title}</span>
                              <span className="serif block text-[17px] italic">“{b.text}…”</span>
                            </button>
                            <button onClick={() => actions.toggleBookmark(slug, b)} className={`text-[12px] ${sub}`} aria-label="remove bookmark">remove</button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                {panel === "settings" && (
                  <div className="grid gap-6 sm:grid-cols-3">
                    <div>
                      <p className={`eyebrow ${dark ? "!text-[#b3a595]" : ""}`}>text size</p>
                      <div className="mt-2 flex items-center gap-3">
                        <button onClick={() => actions.setReader({ size: Math.max(15, reader.size - 1) })} className="h-9 w-9 border border-current/30" aria-label="smaller text">A−</button>
                        <span className="w-8 text-center tabular-nums" aria-live="polite">{reader.size}</span>
                        <button onClick={() => actions.setReader({ size: Math.min(30, reader.size + 1) })} className="h-9 w-9 border border-current/30" aria-label="larger text">A+</button>
                      </div>
                    </div>
                    <div>
                      <p className={`eyebrow ${dark ? "!text-[#b3a595]" : ""}`}>look</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-[14px]">
                        <button aria-pressed={dark} onClick={() => actions.setReader({ dark: !dark })} className="border border-current/30 px-3 py-2">{dark ? "light mode" : "dark mode"}</button>
                        <button aria-pressed={!reader.serif} onClick={() => actions.setReader({ serif: !reader.serif })} className="border border-current/30 px-3 py-2">{reader.serif ? "sans text" : "serif text"}</button>
                      </div>
                    </div>
                    <form onSubmit={(e) => { e.preventDefault(); setPanel("none"); openWord(lookup, "", null); setLookup(""); }}>
                      <label htmlFor="lookup" className={`eyebrow ${dark ? "!text-[#b3a595]" : ""}`}>look up any word</label>
                      <div className="mt-2 flex"><input id="lookup" value={lookup} onChange={(e) => setLookup(e.target.value)} className="w-full border border-current/30 bg-transparent px-3 py-2 text-[15px]" placeholder="e.g. countenance" />
                        <button className="border border-l-0 border-current/30 px-3">go</button></div>
                    </form>
                    <p className={`text-[13px] sm:col-span-3 ${sub}`}>shortcuts: tap a word to define · select a word + d · b to bookmark · alt + ←/→ to change chapter · esc to close</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {err && <p className="mx-auto max-w-[680px] px-5 py-24 text-center">we couldn&apos;t load this book. check your connection and refresh.</p>}
      {!chapters && !err && <p className={`mx-auto max-w-[680px] px-5 py-24 text-center ${sub}`}>opening the book…</p>}

      {chapters && (
        <>
          <article ref={articleRef} onClick={onArticleClick} lang="en"
            className="mx-auto max-w-[680px] px-5 pb-10 pt-12 md:pt-20"
            style={{ fontSize: reader.size, lineHeight: 1.7, fontFamily: reader.serif ? "var(--font-read)" : "var(--font-sans)" }}>
            {ch === 0 && <p className={`mb-2 text-[13px] ${sub}`}>{author}</p>}
            <h1 className="display mb-10 text-[44px] md:text-[64px]" style={{ fontFamily: "var(--font-sans)" }}>{chapters[ch].title}</h1>
            {chapters[ch].paragraphs.map((p, i) => {
              const marked = bookmarks?.some((b) => b.chapter === ch && b.para === i);
              return (
                <p key={i} id={`p-${i}`} data-i={i} className={`mb-[1em] scroll-mt-24 cursor-text ${marked ? "border-l-2 border-[#d8b84a] -ml-[14px] pl-3" : ""}`}>{p}</p>
              );
            })}
          </article>
          <nav className="mx-auto flex max-w-[680px] items-center justify-between gap-4 px-5 pb-24 text-[15px]" aria-label="chapter navigation">
            <button onClick={() => goChapter(ch - 1)} disabled={ch === 0} className="border border-current/30 px-5 py-3 disabled:opacity-30">← previous</button>
            <span className={`text-[13px] ${sub}`}>{ch + 1} / {chapters.length}</span>
            {ch < chapters.length - 1
              ? <button onClick={() => goChapter(ch + 1)} className="border border-current/30 px-5 py-3">next →</button>
              : <Link href={`/book/${slug}`} className="border border-current/30 px-5 py-3">the end. ✓</Link>}
          </nav>
        </>
      )}

      <AnimatePresence>
        {pop && (
          <motion.div ref={popRef} role="dialog" aria-modal="false" aria-label={`definition of ${pop.word}`} tabIndex={-1}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.18 }}
            style={popStyle}
            className={`fixed z-50 outline-none ${pop.rect && !mobile ? "max-h-[min(62vh,440px)] overflow-y-auto" : "inset-x-0 bottom-0 max-h-[70vh] overflow-y-auto sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[380px] sm:-translate-x-1/2"} border bg-cream p-5 text-espresso shadow-[0_20px_50px_-20px_rgba(0,0,0,.45)] ${dark ? "border-white/10" : "border-line"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="serif text-[34px] leading-none">{pop.word}</p>
                {pop.def?.phonetic && <p className="mt-1 text-[13px] text-taupe-deep">{pop.def.phonetic}
                  {pop.def.audio && <button onClick={() => new Audio(pop.def!.audio).play().catch(() => {})} className="ml-2 underline" aria-label={`hear how to say ${pop.word}`}>listen</button>}</p>}
              </div>
              <button onClick={() => { setPop(null); lastFocus.current?.focus(); }} className="text-[13px] text-taupe-deep" aria-label="close definition">close ✕</button>
            </div>
            {pop.status === "loading" && <p className="mt-4 text-[14px] text-taupe-deep">looking it up…</p>}
            {pop.status === "missing" && <p className="mt-4 text-[15px]">no definition found for this one. it might be a name, a place or a very old spelling.</p>}
            {pop.status === "ok" && pop.def && (
              <div className="mt-4 space-y-3 text-[15px] leading-snug">
                <div className="bg-butter px-3 py-2"><span className="eyebrow !text-espresso/70">basically</span><p className="mt-0.5 text-[17px]">{pop.def.basically}</p></div>
                {pop.def.inContext && <p><span className="font-medium">in context: </span>{pop.def.inContext}</p>}
                {pop.def.meanings.map((m) => (
                  <div key={m.pos}><p className="text-[12px] italic text-taupe-deep">{m.pos}</p>
                    <ol className="ml-4 list-decimal">{m.defs.slice(0, 2).map((d) => <li key={d}>{d}</li>)}</ol></div>
                ))}
                {pop.sentence && <p className="serif border-l-2 border-line pl-3 text-[16px] italic text-espresso/80">“{pop.sentence}”</p>}
              </div>
            )}
            {pop.status === "ok" && pop.def && (
              <button onClick={() => {
                if (saved) { actions.removeWord(pop.word); return; }
                const d = pop.def!;
                actions.saveWord({ word: d.word, basically: d.basically, definition: d.meanings[0]?.defs[0] ?? "", pos: d.meanings[0]?.pos ?? "", book: slug, at: Date.now() });
              }} aria-pressed={saved}
                className={`mt-4 w-full px-4 py-2.5 text-[14px] ${saved ? "bg-espresso text-cream" : "border border-espresso/40 hover:border-espresso"}`}>
                {saved ? "✓ in words i actually know now" : "+ save to words i actually know now"}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        {toast && <p className="bg-espresso px-4 py-2 text-[13px] text-cream">{toast}</p>}
      </div>
    </div>
  );
}
