import { questionLikelyNeedsHrContext } from "@/lib/ai/sensitivity";
import { getCuratedFaqBySlug, type CuratedFaq } from "@/lib/data/curated-faqs";
import { isBroadQuery, normalizeSearch } from "@/lib/faq/search-text";

export const model = "@cf/baai/bge-m3";
export const indexName = "bhxh-faq-vi-v1";

export function canIndex(faq: CuratedFaq) {
  return (
    faq.sourceLabel !== "INTERNAL_POLICY" &&
    faq.citations.some((c) => c.sourceUrl.startsWith("https://"))
  );
}

type Binding = {
  AI?: {
    run(name: string, input: { text: string[] }): Promise<{ data: number[][] }>;
  };
  FAQ_INDEX?: {
    query(
      vector: number[],
      options: { topK: number; returnMetadata: "all" },
    ): Promise<{
      matches: Array<{ metadata?: { slug?: string }; score: number }>;
    }>;
  };
};

export type SemanticSearch = (
  query: string,
  category?: string,
) => Promise<Map<string, number>>;

export function semanticSearch(env?: Binding): SemanticSearch {
  return async (question, category) => {
    const empty = new Map<string, number>();
    const { AI, FAQ_INDEX } = env ?? {};
    if (
      !AI ||
      !FAQ_INDEX ||
      question.length > 300 ||
      isBroadQuery(question) ||
      questionLikelyNeedsHrContext(question) ||
      /@|https?:|\d{5,}/i.test(question)
    )
      return empty;

    const run = async () => {
      const { data } = await AI.run(model, { text: [question] });
      if (data?.[0]?.length !== 1024) return empty;
      const { matches } = await FAQ_INDEX.query(data[0], {
        topK: 12,
        returnMetadata: "all",
      });
      const results = new Map<string, number>();
      const type =
        normalizeSearch(question).match(/\b(?:bhyt|bhxh|bhtn)\b/g) ?? [];
      for (const { metadata, score } of matches) {
        if (!Number.isFinite(score) || score < 0.62 || !metadata?.slug)
          continue;
        const faq = getCuratedFaqBySlug(metadata.slug);
        if (
          !faq ||
          !canIndex(faq) ||
          (category && faq.categorySlug !== category)
        )
          continue;
        const title = normalizeSearch(faq.question + " " + faq.categorySlug);
        if (!type.every((t) => title.split(" ").includes(t))) continue;
        results.set(faq.slug, score);
      }
      return results;
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        run(),
        new Promise<typeof empty>((resolve) => {
          timer = setTimeout(() => resolve(empty), 2000);
        }),
      ]);
    } catch {
      return empty;
    } finally {
      clearTimeout(timer);
    }
  };
}
