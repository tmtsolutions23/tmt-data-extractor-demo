import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

export type Guide = {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  canonical: string;
  lastUpdated: string;
  html: string;
  jsonLd: Record<string, unknown>;
};

const GUIDE_ORDER = [
  "ccar-f-study-guide",
  "ccao-f-study-guide",
  "ccdv-f-study-guide",
  "ccar-p-study-guide",
] as const;

const GUIDES_DIR = path.join(process.cwd(), "src/content/guides");
const SITE = "https://www.tmtsolutions.tech";

function parseFrontMatter(source: string): {
  data: Record<string, string>;
  body: string;
} {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    throw new Error("Guide is missing front matter");
  }

  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const field = trimmed.match(/^([a-z_]+):\s*"(.*)"\s*$/);
    if (!field) {
      throw new Error(`Unreadable front matter line: ${trimmed}`);
    }
    data[field[1]] = field[2];
  }

  return { data, body: match[2] };
}

function readGuideFile(slug: string): Guide {
  const filePath = path.join(GUIDES_DIR, `${slug}.md`);
  const source = fs.readFileSync(filePath, "utf8");
  const { data, body } = parseFrontMatter(source);
  const marker = "\n## Page metadata and FAQPage JSON-LD";
  const splitAt = body.indexOf(marker);
  if (splitAt < 0) {
    throw new Error(`${slug} is missing its FAQPage JSON-LD section`);
  }

  const article = body.slice(0, splitAt).trim();
  const metaSection = body.slice(splitAt);
  const jsonMatch = metaSection.match(/```json\r?\n([\s\S]*?)\r?\n```/);
  if (!jsonMatch) {
    throw new Error(`${slug} is missing a JSON-LD code block`);
  }

  if (source.includes("[VERIFY")) {
    throw new Error(`${slug} still contains a [VERIFY] note`);
  }

  const jsonLd = JSON.parse(jsonMatch[1]) as Record<string, unknown>;
  if (jsonLd["@type"] !== "FAQPage") {
    throw new Error(`${slug} JSON-LD is not an FAQPage`);
  }

  const parsed = marked.parse(article, { async: false, gfm: true });
  const html = parsed
    .replaceAll("<table>", '<div class="guide-table"><table>')
    .replaceAll("</table>", "</table></div>");

  const canonical = `${SITE}/guides/${slug}`;
  if (data.canonical !== canonical) {
    throw new Error(`${slug} canonical is ${data.canonical}, expected ${canonical}`);
  }

  for (const key of ["meta_title", "meta_description", "last_updated"] as const) {
    if (!data[key]) {
      throw new Error(`${slug} is missing ${key}`);
    }
  }

  return {
    slug,
    metaTitle: data.meta_title,
    metaDescription: data.meta_description,
    canonical,
    lastUpdated: data.last_updated,
    html,
    jsonLd,
  };
}

export function getGuideSlugs(): string[] {
  return [...GUIDE_ORDER];
}

export function getGuide(slug: string): Guide {
  if (!GUIDE_ORDER.includes(slug as (typeof GUIDE_ORDER)[number])) {
    throw new Error(`Unknown guide: ${slug}`);
  }
  return readGuideFile(slug);
}

export function getGuides(): Guide[] {
  return GUIDE_ORDER.map((slug) => readGuideFile(slug));
}
