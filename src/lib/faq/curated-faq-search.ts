import { CURATED_FAQS, type CuratedFaq } from "@/lib/data/curated-faqs";
import { relevance, searchFields, searchQuery } from "./search-text";

function fieldsFor(faq: CuratedFaq) {
  const fields = searchFields(faq.question, faq.answer, [
    ...faq.keywords,
    faq.categorySlug,
  ]);
  const original = faq.referenceOnly ? searchQuery(faq.keywords.at(-1) ?? "").phrase : undefined;
  return { ...fields, original };
}

const index = CURATED_FAQS.map((faq) => ({ faq, fields: fieldsFor(faq) }));

function rank(
  query: ReturnType<typeof searchQuery>,
  faq: CuratedFaq,
  fields: ReturnType<typeof fieldsFor>,
) {
  const score = relevance(query, fields);
  if (
    faq.referenceOnly &&
    query.phrase === fields.original
  )
    return 1;
  // Prefer complete answers over incomplete imports unless the title is exact.
  return score < 1 && faq.referenceOnly ? score * 0.82 : score;
}

export function scoreCuratedFaqMatch(question: string, faq: CuratedFaq) {
  return rank(searchQuery(question), faq, fieldsFor(faq));
}

export function searchCuratedFaqs(params: {
  query: string;
  categorySlug?: string;
  take?: number;
}) {
  const query = searchQuery(params.query);
  return index
    .filter(
      ({ faq }) =>
        faq.citations.length &&
        (!params.categorySlug || faq.categorySlug === params.categorySlug),
    )
    .map(({ faq, fields }) => ({
      faq,
      score: rank(query, faq, fields),
    }))
    .filter((row) => row.score >= 0.42)
    .sort((a, b) => b.score - a.score)
    .slice(0, params.take ?? 8);
}
