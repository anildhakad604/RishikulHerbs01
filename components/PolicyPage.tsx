import Link from "next/link";
import { POLICIES } from "@/lib/policies";
import { BUSINESS } from "@/lib/site";

export default function PolicyPage({ slug }: { slug: string }) {
  const page = POLICIES[slug];
  if (!page)
    return (
      <div className="min-h-screen flex items-center justify-center bg-white px-4">
        <p className="text-gray-600">
          Yeh page maujood nahi hai.{" "}
          <Link href="/" className="text-emerald-700 underline">
            Home par jaayein
          </Link>
        </p>
      </div>
    );

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-[#1B5E20] text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
          <Link href="/" className="text-sm text-white/80 hover:text-white">
            ← Home
          </Link>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold">{page.title}</h1>
          <p className="mt-1 text-sm text-white/80">{BUSINESS.NAME}</p>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <article className="whitespace-pre-line text-[15px] leading-relaxed text-gray-800">{page.content}</article>
        <div className="mt-10 border-t border-gray-200 pt-6 text-sm text-gray-600">
          <p className="font-semibold text-gray-800">Sampark</p>
          <p className="mt-1">{BUSINESS.NAME}</p>
          <p>
            Email:{" "}
            <a className="text-emerald-700 underline" href={`mailto:${BUSINESS.EMAIL}`}>
              {BUSINESS.EMAIL}
            </a>
          </p>
          <p>
            Phone / WhatsApp:{" "}
            <a className="text-emerald-700 underline" href={`tel:${BUSINESS.PHONE_TEL}`}>
              {BUSINESS.PHONE_DISPLAY}
            </a>
          </p>
        </div>
        <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-emerald-700">
          <Link href="/disclaimer" className="underline">
            Disclaimer
          </Link>
          <Link href="/terms" className="underline">
            Terms &amp; Conditions
          </Link>
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          <Link href="/refund" className="underline">
            Refund Policy
          </Link>
          <Link href="/data-deletion" className="underline">
            Data Deletion
          </Link>
        </nav>
      </main>
    </div>
  );
}
