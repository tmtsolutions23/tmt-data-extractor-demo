import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGuide, getGuideSlugs } from "@/lib/guides";

type GuidePageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!getGuideSlugs().includes(slug)) {
    return {};
  }

  const guide = getGuide(slug);
  return {
    title: { absolute: guide.metaTitle },
    description: guide.metaDescription,
    alternates: { canonical: guide.canonical },
    openGraph: {
      title: guide.metaTitle,
      description: guide.metaDescription,
      url: guide.canonical,
      type: "article",
    },
  };
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  if (!getGuideSlugs().includes(slug)) {
    notFound();
  }

  const guide = getGuide(slug);
  const jsonLd = JSON.stringify(guide.jsonLd).replaceAll("<", "\\u003c");

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <p className="mb-6 text-sm">
        <Link
          href="/guides"
          className="text-amber-400 hover:text-amber-300 transition-colors"
        >
          All study guides
        </Link>
      </p>
      <article
        className="guide-prose"
        dangerouslySetInnerHTML={{ __html: guide.html }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
    </main>
  );
}
