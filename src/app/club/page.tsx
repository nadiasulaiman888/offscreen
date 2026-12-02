"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { actions, today, useStore, type State } from "@/lib/store";
import { lastDays } from "@/lib/week";
import Photo from "@/components/Photo";

const LENGTHS = [10, 15, 20, 30];
const GOALS = [10, 20, 30, 45, 60];
const TKEY = "offscreen:timer";
type Timer = { duration: number; end: number | null; left: number; running: boolean };

const ENCOURAGE = [
  "phone face down. you've got this.",
  "the plot is waiting.",
  "a little less scrolling looks good on you.",
  "nothing in the feed is as good as this chapter.",
];
const DONE = ["that's time you gave back to yourself.", "look at you, reading like it's a personality trait.", "the feed didn't miss you. we promise."];

const selMinutes = (s: State) => s.minutes;
const selSessions = (s: State) => s.sessions;
const selGoal = (s: State) => s.goal;

function chime() {
  try {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new C();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.type = "sine";
      g.gain.setValueAtTime(0, ctx.currentTime + i * 0.18);
      g.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 1.2);
      o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + i * 0.18); o.stop(ctx.currentTime + i * 0.18 + 1.3);
    });
  } catch {}
}

export default function Club() {
  const minutes = useStore(selMinutes);
  const sessions = useStore(selSessions);
  const goal = useStore(selGoal);
  const [len, setLen] = useState(15);
  const [timer, setTimer] = useState<Timer | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [finished, setFinished] = useState<number | null>(null);
  const [line, setLine] = useState(0);
  const logged = useRef(false);

  // restore a running timer after refresh
  useEffect(() => {
    try { const t = JSON.parse(localStorage.getItem(TKEY) ?? "null"); if (t) setTimer(t); } catch {}
  }, []);
  useEffect(() => {
    try { if (timer) localStorage.setItem(TKEY, JSON.stringify(timer)); else localStorage.removeItem(TKEY); } catch {}
  }, [timer]);

  useEffect(() => {
    if (!timer?.running) return;
    const i = setInterval(() => setNow(Date.now()), 250);
    const j = setInterval(() => setLine((l) => (l + 1) % ENCOURAGE.length), 12000);
    return () => { clearInterval(i); clearInterval(j); };
  }, [timer?.running]);

  const leftMs = timer ? (timer.running && timer.end ? Math.max(0, timer.end - now) : timer.left) : 0;

  useEffect(() => {
    if (timer?.running && leftMs <= 0 && !logged.current) {
      logged.current = true;
      actions.logMinutes(timer.duration);
      setFinished(timer.duration);
      setTimer(null);
      chime();
    }
  }, [leftMs, timer]);

  const start = () => { logged.current = false; setFinished(null); setNow(Date.now()); setTimer({ duration: len, end: Date.now() + len * 60000, left: len * 60000, running: true }); };
  const pause = () => timer && setTimer({ ...timer, running: false, left: leftMs, end: null });
  const resume = () => timer && (setNow(Date.now()), setTimer({ ...timer, running: true, end: Date.now() + timer.left }));
  const stop = () => {
    if (!timer) return;
    const done = Math.floor((timer.duration * 60000 - leftMs) / 60000);
    if (done >= 1) { actions.logMinutes(done); setFinished(done); }
    setTimer(null);
  };

  const mm = String(Math.floor(leftMs / 60000)).padStart(2, "0");
  const ss = String(Math.floor((leftMs % 60000) / 1000)).padStart(2, "0");
  const progress = timer ? 1 - leftMs / (timer.duration * 60000) : 0;

  const days = lastDays(7);
  const week = days.map((d) => ({ ...d, m: minutes[d.key] ?? 0 }));
  const weekTotal = week.reduce((a, b) => a + b.m, 0);
  const weekSessions = sessions.filter((s) => s.at > Date.now() - 7 * 864e5).length;
  const todayM = minutes[today()] ?? 0;
  const max = Math.max(goal, ...week.map((w) => w.m), 1);
  const daysRead = week.filter((w) => w.m > 0).length;

  if (timer) {
    return (
      <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-espresso px-6 text-cream" role="timer" aria-live="off">
        <p className="eyebrow !text-cream/60">offscreen · {timer.duration} minutes</p>
        <p className="display mt-6 text-[26vw] tabular-nums md:text-[220px]" aria-label={`${mm} minutes ${ss} seconds left`}>{mm}:{ss}</p>
        <div className="mt-6 h-[2px] w-[min(520px,80vw)] bg-cream/15"><div className="h-full bg-butter transition-[width] duration-300" style={{ width: `${progress * 100}%` }} /></div>
        <AnimatePresence mode="wait">
          <motion.p key={line} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="serif mt-8 text-center text-[24px] italic text-cream/80 md:text-[30px]">
            {timer.running ? ENCOURAGE[line] : "paused. take your time."}
          </motion.p>
        </AnimatePresence>
        <div className="mt-12 flex gap-3">
          {timer.running ? <button onClick={pause} className="border border-cream/40 px-6 py-3 hover:bg-cream hover:text-espresso">pause</button>
            : <button onClick={resume} className="bg-cream px-6 py-3 text-espresso">resume</button>}
          <button onClick={stop} className="px-6 py-3 text-cream/70 underline-offset-4 hover:underline">end session</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="grid md:grid-cols-2">
        <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[calc(100svh-3.5rem)]"><Photo k="coffeeBlanket" w={1600} eager alt="a red mug of coffee on a striped blanket" /></div>
        <div className="flex flex-col justify-center px-4 py-14 md:px-14">
          <p className="eyebrow">the offscreen club</p>
          <h1 className="display mt-3 text-[64px] md:text-[104px]">log off. read on.</h1>
          <p className="mt-4 max-w-md text-[17px] text-espresso/75">pick a length, put your phone face down, and read. we count the minutes. that&apos;s it. no streaks, no leaderboards, no guilt.</p>

          <AnimatePresence>
            {finished !== null && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-8 bg-butter p-5" role="status">
                <p className="text-[20px] font-medium tracking-tight">+{finished} minutes offscreen.</p>
                <p className="serif text-[20px] italic">{DONE[finished % DONE.length]}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <fieldset className="mt-10">
            <legend className="eyebrow">session length</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {LENGTHS.map((l) => (
                <button key={l} aria-pressed={len === l} onClick={() => setLen(l)}
                  className={`min-w-[84px] border px-5 py-4 text-[20px] tracking-tight transition-colors ${len === l ? "border-espresso bg-espresso text-cream" : "border-espresso/30 hover:border-espresso"}`}>{l}<span className="text-[13px]"> min</span></button>
              ))}
            </div>
          </fieldset>
          <button onClick={start} className="mt-6 w-full bg-espresso px-6 py-5 text-[17px] text-cream hover:bg-espresso/85 sm:w-auto">start {len} minutes</button>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-20 md:px-8">
        <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">today</p>
            <p className="display mt-2 text-[88px]">{todayM}<span className="text-[28px] tracking-tight"> / {goal} min</span></p>
            <div className="mt-3 h-2 w-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(todayM, goal)} aria-label="today's minutes toward your goal">
              <div className="h-full bg-espresso transition-[width]" style={{ width: `${Math.min(100, (todayM / goal) * 100)}%` }} />
            </div>
            <p className="serif mt-3 text-[20px] italic text-taupe-deep">
              {todayM === 0 ? "no pressure. even ten minutes counts." : todayM >= goal ? "goal met. anything else is a bonus." : `${goal - todayM} more minutes if you feel like it.`}
            </p>
            <fieldset className="mt-8">
              <legend className="eyebrow">daily goal</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {GOALS.map((g) => (
                  <button key={g} aria-pressed={goal === g} onClick={() => actions.setGoal(g)}
                    className={`border px-3 py-1.5 text-[14px] ${goal === g ? "border-espresso bg-espresso text-cream" : "border-espresso/30 hover:border-espresso"}`}>{g} min</button>
                ))}
              </div>
            </fieldset>
          </div>

          <div>
            <p className="eyebrow">your week</p>
            <div className="mt-6 flex h-[200px] items-end gap-3" role="img" aria-label={`minutes read in the last 7 days: ${week.map((w) => `${w.label} ${w.m}`).join(", ")}`}>
              {week.map((w, i) => (
                <div key={w.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-[12px] tabular-nums text-taupe-deep">{w.m || ""}</span>
                  <div className={`w-full ${i === 6 ? "bg-espresso" : "bg-taupe/60"}`} style={{ height: `${Math.max(2, (w.m / max) * 150)}px` }} />
                  <span className={`text-[12px] ${i === 6 ? "font-semibold" : "text-taupe-deep"}`}>{w.label}</span>
                </div>
              ))}
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-6">
              <div><dt className="eyebrow">minutes</dt><dd className="mt-1 text-[32px] tracking-tight">{weekTotal}</dd></div>
              <div><dt className="eyebrow">sessions</dt><dd className="mt-1 text-[32px] tracking-tight">{weekSessions}</dd></div>
              <div><dt className="eyebrow">days you read</dt><dd className="mt-1 text-[32px] tracking-tight">{daysRead}</dd></div>
            </dl>
            <p className="serif mt-6 text-[22px] italic">
              {weekTotal === 0 ? "a fresh week. start whenever." : `that's ${weekTotal >= 60 ? `${Math.floor(weekTotal / 60)}h ${weekTotal % 60}m` : `${weekTotal} minutes`} you didn't spend scrolling this week.`}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
