# offscreen.

**less screen time. more plot twists.**

A reading lifestyle web app for people who want to scroll less and read more.

**Live:** https://offscreen-alpha.vercel.app

## What it does

- **Find your read**: a 5-question quiz (your era, emotional bandwidth, ideal afternoon, reader type, what you're avoiding). Weighted scoring picks 3 books and one of 5 reader personalities, with a shareable result.
- **Moodboards**: 12 curated moods (yearning, downtown girl, rainy new york afternoons…), each with a photo collage and books. Intentionally not an endless feed.
- **The reading room**: 8 public-domain classics. Tap any word to get a plain-English "basically" meaning, part of speech, pronunciation and the sentence it came from, then save it to *words i actually know now*. Text size, dark mode, bookmarks and saved progress.
- **Book pages**: synopsis, vibe collage, difficulty, length, atmosphere, themes, "read this if…" and similar books.
- **Offscreen club**: 10/15/20/30-minute reading sessions, a daily goal and a weekly summary, with no streaks or leaderboards.
- **My shelf**: currently reading, want to read, finished, saved moods, saved words, minutes and personality, stored locally with no account.
- **Discover**: search and mood filters over the curated shelf, with an Open Library fallback.

## Built with

Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Framer Motion. Static generation for every book and moodboard page; client state in localStorage.

## Data

- Covers and book metadata: [Open Library](https://openlibrary.org)
- Classic texts: [Standard Ebooks](https://standardebooks.org) (public domain)
- Definitions: [Free Dictionary API](https://dictionaryapi.dev), plus a hand-written list for archaic words
- Photos: [Unsplash](https://unsplash.com) (Unsplash License)

## Run locally

```bash
npm install
npm run dev
```
