import { lookupArchaic } from "@/data/archaic";

export type Definition = {
  word: string;
  phonetic?: string;
  audio?: string;
  meanings: { pos: string; defs: string[] }[];
  basically: string;
  curated: boolean;
  inContext?: string;
};

const cache = new Map<string, Definition | null>();

function variants(w: string) {
  const out = [w];
  const add = (x: string) => x.length > 2 && !out.includes(x) && out.push(x);
  if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
  if (w.endsWith("ied")) add(w.slice(0, -3) + "y");
  if (w.endsWith("es")) add(w.slice(0, -2));
  if (w.endsWith("s")) add(w.slice(0, -1));
  if (w.endsWith("ed")) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
  if (w.endsWith("ing")) { add(w.slice(0, -3)); add(w.slice(0, -3) + "e"); }
  if (w.endsWith("ly")) add(w.slice(0, -2));
  if (w.endsWith("est")) add(w.slice(0, -3));
  if (w.endsWith("er")) add(w.slice(0, -2));
  return out;
}

function simplify(def: string) {
  let s = def.replace(/\(.*?\)/g, "").split(/;|, especially|, typically|, usually/)[0].trim();
  s = s.replace(/\.$/, "");
  if (s.length > 90) s = s.slice(0, s.lastIndexOf(" ", 90)) + "…";
  return s.charAt(0).toLowerCase() + s.slice(1);
}

export const COMMON = new Set("a an the and or but if of in on at to for from by with as is was were be been am are it its it's i me my we us our you your he him his she her they them their this that these those there here not no so do did does done have has had will would shall should can could may might must what which who whom when where why how all any some one two very too also just than then into out up down over about after before said says say".split(" "));

export function clean(raw: string) {
  return raw.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, "").replace(/'s$/, "").replace(/^'+|'+$/g, "");
}

export async function define(rawWord: string): Promise<Definition | null> {
  const word = clean(rawWord);
  if (!word || word.length < 2) return null;
  if (cache.has(word)) return cache.get(word)!;
  const curated = lookupArchaic(word);
  let api: { phonetic?: string; phonetics?: { text?: string; audio?: string }[]; meanings: { partOfSpeech: string; definitions: { definition: string }[] }[] }[] | null = null;
  for (const v of variants(word)) {
    try {
      const r = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(v)}`);
      if (r.ok) { api = await r.json(); break; }
      if (r.status !== 404) break;
    } catch { break; }
  }
  if (!api && !curated) { cache.set(word, null); return null; }

  const meanings: Definition["meanings"] = [];
  let phonetic = curated?.phonetic, audio: string | undefined;
  if (api) {
    for (const e of api) {
      phonetic = phonetic ?? e.phonetic ?? e.phonetics?.find((p) => p.text)?.text;
      audio = audio ?? e.phonetics?.find((p) => p.audio)?.audio;
      for (const m of e.meanings) {
        const ex = meanings.find((x) => x.pos === m.partOfSpeech);
        const defs = m.definitions.map((d) => d.definition);
        if (ex) ex.defs.push(...defs); else meanings.push({ pos: m.partOfSpeech, defs });
      }
    }
  }
  if (curated) {
    const i = meanings.findIndex((m) => m.pos === curated.pos);
    if (i >= 0) { const [m] = meanings.splice(i, 1); meanings.unshift({ pos: m.pos, defs: [curated.definition, ...m.defs.filter((d) => d !== curated.definition)] }); }
    else meanings.unshift({ pos: curated.pos, defs: [curated.definition] });
  }
  for (const m of meanings) m.defs = m.defs.slice(0, 3);

  const first = meanings[0]?.defs[0] ?? "";
  const single = meanings.length === 1 && meanings[0].defs.length === 1;
  const d: Definition = {
    word, phonetic, audio: audio || undefined, meanings: meanings.slice(0, 3),
    basically: curated?.basically ?? simplify(first),
    curated: !!curated,
    inContext: curated ? `in older books like this one, it means ${curated.basically}.` : single ? `here it's used as a ${meanings[0].pos}: ${simplify(first)}.` : undefined,
  };
  cache.set(word, d);
  return d;
}

export function sentenceAround(text: string, index: number) {
  const before = text.slice(0, index);
  const start = Math.max(before.lastIndexOf(". "), before.lastIndexOf("! "), before.lastIndexOf("? "), before.lastIndexOf("“") - 1) + 2;
  const rest = text.slice(index);
  const m = rest.search(/[.!?](\s|”|$)/);
  const end = m === -1 ? text.length : index + m + 1;
  let s = text.slice(Math.max(0, start), end).trim();
  if (s.length > 220) s = s.slice(0, 220) + "…";
  return s;
}
