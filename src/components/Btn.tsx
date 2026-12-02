import Link from "next/link";
export function Btn({ href, children, variant = "dark" }: { href: string; children: React.ReactNode; variant?: "dark" | "light" | "line" }) {
  const cls = variant === "dark" ? "bg-espresso text-cream hover:bg-espresso/85" : variant === "light" ? "bg-cream text-espresso hover:bg-butter" : "border border-espresso/40 hover:border-espresso";
  return <Link href={href} className={`inline-flex items-center gap-2 px-6 py-3.5 text-[15px] transition-colors ${cls}`}>{children}</Link>;
}
