import { CURATED_FAQS } from "@/lib/data/curated-faqs";
import { sources } from "@/lib/data/policy-sources";

// Keep answers and internal policies out of the directory payload.
export function policyReferences() {
  const index: Record<string, { slug: string; question: string; article: string; keywords: string[] }[]> = {};
  for (const { sourceUrl } of Object.values(sources)) index[sourceUrl] = [];
  for (const faq of CURATED_FAQS) {
    if (faq.referenceOnly || faq.sourceLabel === "INTERNAL_POLICY") continue;
    for (const citation of faq.citations) {
      const rows = index[citation.sourceUrl];
      if (!rows || rows.some((row) => row.slug === faq.slug)) continue;
      rows.push({ slug: faq.slug, question: faq.question, article: citation.legalArticle ?? "", keywords: faq.keywords ?? [] });
    }
  }
  return index;
}
