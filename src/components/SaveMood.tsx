"use client";
import { actions, useStore } from "@/lib/store";
export default function SaveMood({ slug, light = false }: { slug: string; light?: boolean }) {
  const saved = useStore((s) => s.moods.includes(slug));
  const base = light ? "border-cream/70 text-cream hover:bg-cream hover:text-espresso" : "border-espresso/40 hover:border-espresso";
  return (
    <button aria-pressed={saved} onClick={() => actions.toggleMood(slug)}
      className={`border px-5 py-3 text-[14px] transition-colors ${saved ? "border-espresso bg-espresso text-cream" : base}`}>
      {saved ? "✓ saved to my shelf" : "+ save this moodboard"}
    </button>
  );
}
