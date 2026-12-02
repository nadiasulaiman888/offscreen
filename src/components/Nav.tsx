"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export const NAV = [
  { href: "/discover", label: "discover" },
  { href: "/find-your-read", label: "find your read" },
  { href: "/moodboards", label: "moodboards" },
  { href: "/reading-room", label: "the reading room" },
  { href: "/club", label: "offscreen club" },
  { href: "/shelf", label: "my shelf" },
];

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open]);
  if (path?.match(/^\/reading-room\/[^/]+/)) return null; // reader has its own chrome

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-cream/90 backdrop-blur-sm">
      <nav className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-4 md:px-8" aria-label="main">
        <Link href="/" className="text-[22px] font-semibold tracking-[-0.05em]" aria-label="offscreen home">offscreen.</Link>
        <ul className="hidden items-center gap-7 text-[14px] lg:flex">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} aria-current={path?.startsWith(n.href) ? "page" : undefined}
                className={`link-underline pb-0.5 ${path?.startsWith(n.href) ? "bg-[length:100%_1px]" : "text-espresso/70 hover:text-espresso"}`}>{n.label}</Link>
            </li>
          ))}
        </ul>
        <button className="text-[14px] lg:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          {open ? "close" : "menu"}
        </button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-x-0 top-14 z-50 h-[calc(100dvh-3.5rem)] bg-cream px-4 pt-6 lg:hidden">
            <ul className="space-y-1">
              {NAV.map((n, i) => (
                <motion.li key={n.href} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <Link href={n.href} className="display block py-2 text-[44px]">{n.label}</Link>
                </motion.li>
              ))}
            </ul>
            <p className="serif mt-10 text-2xl italic text-taupe-deep">consider this your sign to log off.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
