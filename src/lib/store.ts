"use client";
import { useSyncExternalStore, useCallback } from "react";
import type { PersonalityKey } from "@/data/quiz";

export type ShelfStatus = "reading" | "want" | "finished";
export type SavedWord = { word: string; basically: string; definition: string; pos: string; book?: string; at: number };
export type Bookmark = { chapter: number; para: number; text: string; at: number };

export type State = {
  shelf: Record<string, ShelfStatus>;
  moods: string[];
  words: SavedWord[];
  minutes: Record<string, number>;
  sessions: { at: number; minutes: number }[];
  goal: number;
  personality: PersonalityKey | null;
  quizBooks: string[];
  progress: Record<string, { chapter: number; para: number }>;
  bookmarks: Record<string, Bookmark[]>;
  reader: { size: number; dark: boolean; serif: boolean };
};

const KEY = "offscreen:v1";
const initial: State = {
  shelf: {}, moods: [], words: [], minutes: {}, sessions: [], goal: 20,
  personality: null, quizBooks: [], progress: {}, bookmarks: {},
  reader: { size: 20, dark: false, serif: true },
};

let state: State = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...initial, ...JSON.parse(raw) };
  } catch {
    /* storage unavailable: run in memory */
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try { state = { ...initial, ...JSON.parse(e.newValue) }; listeners.forEach((l) => l()); } catch {}
  });
}

export function update(fn: (s: State) => State) {
  load();
  state = fn(state);
  try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(sel: (s: State) => T): T {
  const get = useCallback(() => { load(); return sel(state); }, [sel]);
  const server = useCallback(() => sel(initial), [sel]);
  return useSyncExternalStore(subscribe, get, server);
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const actions = {
  setShelf: (id: string, st: ShelfStatus | null) =>
    update((s) => { const shelf = { ...s.shelf }; if (st) shelf[id] = st; else delete shelf[id]; return { ...s, shelf }; }),
  toggleMood: (slug: string) =>
    update((s) => ({ ...s, moods: s.moods.includes(slug) ? s.moods.filter((m) => m !== slug) : [...s.moods, slug] })),
  saveWord: (w: SavedWord) =>
    update((s) => ({ ...s, words: [w, ...s.words.filter((x) => x.word !== w.word)] })),
  removeWord: (word: string) => update((s) => ({ ...s, words: s.words.filter((x) => x.word !== word) })),
  logMinutes: (m: number) =>
    update((s) => ({ ...s, minutes: { ...s.minutes, [today()]: (s.minutes[today()] ?? 0) + m }, sessions: [{ at: Date.now(), minutes: m }, ...s.sessions].slice(0, 200) })),
  setGoal: (g: number) => update((s) => ({ ...s, goal: g })),
  setPersonality: (p: PersonalityKey, ids: string[]) => update((s) => ({ ...s, personality: p, quizBooks: ids })),
  setProgress: (slug: string, chapter: number, para: number) =>
    update((s) => ({ ...s, progress: { ...s.progress, [slug]: { chapter, para } } })),
  toggleBookmark: (slug: string, b: Bookmark) =>
    update((s) => {
      const list = s.bookmarks[slug] ?? [];
      const exists = list.some((x) => x.chapter === b.chapter && x.para === b.para);
      return { ...s, bookmarks: { ...s.bookmarks, [slug]: exists ? list.filter((x) => !(x.chapter === b.chapter && x.para === b.para)) : [b, ...list] } };
    }),
  setReader: (r: Partial<State["reader"]>) => update((s) => ({ ...s, reader: { ...s.reader, ...r } })),
};
