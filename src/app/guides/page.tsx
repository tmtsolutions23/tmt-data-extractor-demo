import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getGuides } from "@/lib/guides";

const CANONICAL = "https://www.tmtsolutions.tech/guides";

export const metadata: Metadata = {
  title: { absolute: "Unofficial Claude certification study guides" },
  description:
    "Unofficial CertForge study guides for the CCAR-F, CCAO-F, CCDV-F, and CCAR-P exams. Not affiliated with Anthropic, and no passing result is promised.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Unofficial Claude certification study guides",
    description:
      "Unofficial CertForge study guides for four Claude certification exams. Not affiliated with Anthropic.",
    url: CANONICAL,
    type: "website",
  },
};

export default function GuidesIndexPage() {
  const guides = getGuides();

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-400 mb-3">
        CertForge Labs
      </p>
      <h1
        className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Unofficial Claude certification study guides
      </h1>
      <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-3xl mb-8">
        These notes are from TMT Tech Solutions / CertForge Labs. They are not
        affiliated with Anthropic, they do not use live exam questions, and
        they do not promise a passing result. Download the current official
        exam guide from Anthropic Partner Academy before you schedule.
      </p>
      <div className="grid gap-4">
        {guides.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group rounded-2xl border border-white/[0.08] bg-navy-900/60 p-6 hover:border-amber-500/30 hover:bg-amber-500/[0.03] transition-all"
          >
            <h2
              className="text-xl font-bold mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {guide.metaTitle}
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              {guide.metaDescription}
            </p>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-400 group-hover:text-amber-300 transition-colors">
              Read the guide
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
