import type { Tag, Difficulty, Book } from "./books";
import { books } from "./books";

export type PersonalityKey = "romantic" | "unhinged" | "introspective" | "escapist" | "curious";

export const personalities: Record<PersonalityKey, { name: string; line: string; description: string }> = {
  romantic: { name: "hopeless romantic", line: "you read the last page first to make sure they end up together.",
    description: "You believe in big feelings, slow burns and the right person showing up in chapter twelve. You'd rather yearn than settle." },
  unhinged: { name: "beautifully unhinged", line: "your favorite narrator is a little bit of a menace.",
    description: "Messy women, strange plots, morally gray everything. You're not here to be comfortable, you're here to be interested." },
  introspective: { name: "introspective girl", line: "you underline sentences and think about them in the shower.",
    description: "Quiet books with loud thoughts. You read to understand yourself a little better, and you don't mind a slow page." },
  escapist: { name: "escapist", line: "you have a bag packed for another world.",
    description: "Dragons, faeries, a coffee shop in a fantasy city. Reading is your portal and you're not apologizing for it." },
  curious: { name: "curious mind", line: "you've fallen down three wikipedia holes this week.",
    description: "You want to learn something, meet a new idea or understand how the world works. Every book is a little research project." },
};

type W = { tags?: Partial<Record<Tag, number>>; p?: Partial<Record<PersonalityKey, number>>; diff?: Difficulty[]; len?: Book["length"][] };
export type Option = { label: string; mood?: string; w: W };
export type Question = { id: string; q: string; options: Option[] };

export const questions: Question[] = [
  { id: "era", q: "what era are you in?", options: [
    { label: "healing era", mood: "healing", w: { tags: { healing: 3, cozy: 2, nonfiction: 1 }, p: { introspective: 2, curious: 1 } } },
    { label: "delusional romantic era", mood: "in love with being in love", w: { tags: { romance: 3, yearning: 2, fantasy: 1 }, p: { romantic: 3 } } },
    { label: "reinvention era", mood: "becoming someone new", w: { tags: { "coming-of-age": 3, nyc: 2, "female-rage": 1 }, p: { curious: 2, unhinged: 1 } } },
    { label: "villain era", mood: "done being nice", w: { tags: { "female-rage": 3, dark: 2, unhinged: 2 }, p: { unhinged: 3 } } },
    { label: "soft life era", mood: "choosing ease", w: { tags: { cozy: 3, healing: 2, funny: 1 }, p: { escapist: 2 } } },
    { label: "existential crisis era", mood: "asking the big questions", w: { tags: { existential: 3, isolation: 2, literary: 1 }, p: { introspective: 3 } } },
  ]},
  { id: "bandwidth", q: "how much emotional bandwidth do you have?", options: [
    { label: "keep it light, please", mood: "a little fragile", w: { tags: { funny: 2, cozy: 2, fast: 1, sad: -3, dark: -2 }, diff: ["easy"] } },
    { label: "make me feel something", mood: "open to feeling things", w: { tags: { yearning: 2, literary: 1, romance: 1 }, diff: ["easy", "medium"] } },
    { label: "destroy me, respectfully", mood: "ready to be wrecked", w: { tags: { sad: 3, dark: 1, literary: 1 }, p: { introspective: 1 }, diff: ["medium", "dense"] } },
  ]},
  { id: "afternoon", q: "your ideal afternoon?", options: [
    { label: "a window seat at a café", w: { tags: { literary: 1, europe: 1, "coming-of-age": 1 }, p: { introspective: 1, romantic: 1 } } },
    { label: "in bed, curtains closed", w: { tags: { unhinged: 1, isolation: 1, dark: 1 }, p: { unhinged: 1, escapist: 1 } } },
    { label: "wandering a city i don't know", w: { tags: { europe: 2, nyc: 2 }, p: { curious: 2 } } },
    { label: "a picnic with someone cute", w: { tags: { romance: 2, funny: 1 }, p: { romantic: 2 } } },
    { label: "somewhere with no signal", w: { tags: { isolation: 2, fantasy: 1, existential: 1 }, p: { escapist: 1, introspective: 1 } } },
  ]},
  { id: "reader", q: "what kind of reader are you?", options: [
    { label: "i finish books in one sitting", w: { tags: { fast: 2 }, len: ["medium", "long"] } },
    { label: "a chapter before bed", w: { tags: { slow: 1, cozy: 1 }, len: ["short", "medium"] } },
    { label: "i start five and finish one", w: { tags: { fast: 2 }, diff: ["easy"], len: ["short", "medium"] } },
    { label: "honestly, i'm getting back into it", w: { tags: { fast: 1 }, diff: ["easy"], len: ["short"] } },
    { label: "i like a challenge", w: { tags: { classic: 2, literary: 1 }, p: { curious: 1 }, diff: ["dense", "medium"] } },
  ]},
  { id: "avoiding", q: "what are we avoiding right now?", options: [
    { label: "my screen time report", w: { tags: { nonfiction: 2, existential: 1 }, p: { curious: 2 } } },
    { label: "my feelings", w: { tags: { fantasy: 2, fast: 1 }, p: { escapist: 3 } } },
    { label: "my ex's instagram story", w: { tags: { "female-rage": 2, romance: 1, yearning: 1 }, p: { romantic: 1, unhinged: 1 } } },
    { label: "my inbox", w: { tags: { cozy: 1, funny: 1, isolation: 1 }, p: { escapist: 1 } } },
    { label: "the news", w: { tags: { fantasy: 1, cozy: 1, classic: 1 }, p: { escapist: 1, introspective: 1 } } },
  ]},
];

export type Result = { personality: PersonalityKey; books: Book[]; moods: string[]; why: Record<string, string> };

export function score(answers: number[]): Result {
  const tagW: Partial<Record<Tag, number>> = {};
  const pW: Record<PersonalityKey, number> = { romantic: 0, unhinged: 0, introspective: 0, escapist: 0, curious: 0 };
  const diffs: Difficulty[][] = [];
  const lens: Book["length"][][] = [];
  const moods: string[] = [];
  answers.forEach((a, i) => {
    const o = questions[i]?.options[a];
    if (!o) return;
    if (o.mood) moods.push(o.mood);
    for (const [t, v] of Object.entries(o.w.tags ?? {})) tagW[t as Tag] = (tagW[t as Tag] ?? 0) + (v as number);
    for (const [k, v] of Object.entries(o.w.p ?? {})) pW[k as PersonalityKey] += v as number;
    if (o.w.diff) diffs.push(o.w.diff);
    if (o.w.len) lens.push(o.w.len);
  });

  const scored = books.map((b) => {
    let s = 0;
    for (const t of b.tags) s += tagW[t] ?? 0;
    for (const d of diffs) s += d.includes(b.difficulty) ? 1.5 : -1;
    for (const l of lens) s += l.includes(b.length) ? 1 : -0.5;
    const top = (Object.entries(tagW) as [Tag, number][]).filter(([t, v]) => v > 0 && b.tags.includes(t)).sort((x, y) => y[1] - x[1]).map(([t]) => t);
    return { b, s, top };
  }).sort((x, y) => y.s - x.s);

  // pick 3 with variety: no repeated author
  const picked: typeof scored = [];
  for (const r of scored) {
    if (picked.some((p) => p.b.author === r.b.author)) continue;
    picked.push(r);
    if (picked.length === 3) break;
  }

  const personality = (Object.entries(pW) as [PersonalityKey, number][]).sort((a, b) => b[1] - a[1])[0][0];
  const why: Record<string, string> = {};
  for (const r of picked) {
    const t = r.top.slice(0, 2).map((x) => x.replace("-", " "));
    why[r.b.id] = (t.length ? `you're craving ${t.join(" and ")}, and ` : "") + `this one is for when ${r.b.readIf[0]}.`;
  }
  return { personality, books: picked.map((r) => r.b), moods, why };
}
