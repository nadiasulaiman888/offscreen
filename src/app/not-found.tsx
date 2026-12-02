import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-32 md:px-8">
      <h1 className="display text-[18vw] md:text-[160px]">plot hole.</h1>
      <p className="serif mt-4 text-[26px] italic">this page doesn&apos;t exist. the books do, though.</p>
      <Link href="/" className="mt-8 inline-block bg-espresso px-6 py-3.5 text-cream">back home</Link>
    </div>
  );
}
