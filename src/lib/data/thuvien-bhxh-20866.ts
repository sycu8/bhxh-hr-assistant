import { CURATED_FAQS } from "./curated-faqs";

// Preserve the legacy import command without reintroducing superseded guidance.
const topics = new Set(["bhxh", "bhyt", "bhtn"]);
export const THUVIEN_BHXH_FAQ_SEEDS = CURATED_FAQS
  .filter((faq) => topics.has(faq.categorySlug) && !faq.referenceOnly &&
    faq.citations.every((c) => c.sourceUrl.startsWith("https://")))
  .map(({ categorySlug, question, answer, citations }) => ({
    categorySlug, question, shortAnswer: answer, detailedAnswer: answer, citations,
  }));
