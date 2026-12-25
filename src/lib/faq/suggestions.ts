import { CURATED_FAQS } from "@/lib/data/curated-faqs";

// Only send titles and keywords to the browser, never full answers or user queries.
export const suggestions = CURATED_FAQS.filter(
  (f) => f.citations.length > 0 && !f.answer.trimEnd().endsWith("…"),
).map(({ question, categorySlug, keywords }) => ({
  question,
  categorySlug,
  keywords,
}));
