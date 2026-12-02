"use client";
import { actions, useStore, type ShelfStatus } from "@/lib/store";

const OPTS: { v: ShelfStatus; label: string }[] = [
  { v: "want", label: "want to read" },
  { v: "reading", label: "currently reading" },
  { v: "finished", label: "finished" },
];

export default function ShelfButtons({ id }: { id: string }) {
  const cur = useStore((s) => s.shelf[id] ?? null);
  return (
    <div role="group" aria-label="save to my shelf" className="flex flex-wrap gap-2">
      {OPTS.map((o) => (
        <button key={o.v} aria-pressed={cur === o.v} onClick={() => actions.setShelf(id, cur === o.v ? null : o.v)}
          className={`border px-4 py-2 text-[14px] transition-colors ${cur === o.v ? "border-espresso bg-espresso text-cream" : "border-espresso/30 hover:border-espresso"}`}>
          {cur === o.v ? "✓ " : "+ "}{o.label}
        </button>
      ))}
    </div>
  );
}
