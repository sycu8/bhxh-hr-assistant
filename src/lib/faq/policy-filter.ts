import { sources } from "@/lib/data/policy-sources";
import type { policyReferences } from "./policy-directory";
import { normalizeSearch } from "./search-text";

// Only parse article numbers after "Điều". Clause numbers and years are separate.
function articleNumbers(label: string) {
  const numbers = new Set<number>();
  for (const part of label.matchAll(/điều\s+(\d+(?:\s*[–-]\s*\d+)?(?:\s+và\s+\d+(?:\s*[–-]\s*\d+)?)*)/giu)) {
    for (const range of part[1].split(/\s+và\s+/i)) {
      const [start, end = start] = range.split(/[–-]/).map(Number);
      for (let n = start; n <= end; n++) numbers.add(n);
    }
  }
  return numbers;
}

export function indexPolicies(references: ReturnType<typeof policyReferences>) {
  return Object.values(sources).map((item) => ({
    ...item,
    documentWords: new Set(normalizeSearch([item.group, item.title].join(" ")).split(" ")),
    words: new Set(normalizeSearch([item.group, item.title, item.topics].join(" ")).split(" ")),
    questions: references[item.sourceUrl].map((row) => ({
      ...row,
      articles: articleNumbers(row.article),
      words: new Set(normalizeSearch([row.article, row.question, ...row.keywords].join(" ")).split(" ")),
    })),
  }));
}

export function filterPolicies(index: ReturnType<typeof indexPolicies>, query: string, group = "") {
  const articles: number[] = [];
  const terms = normalizeSearch(query).replace(/\bdieu\s*(\d+)\b/g, (_, number) => {
    articles.push(Number(number));
    return " ";
  }).split(" ").filter(Boolean);

  return index.flatMap((item) => {
    if (group && group !== item.group) return [];
    // A general topic like 'tăng ca' must not supply 'ca' for an unrelated question.
    const remaining = terms.filter((term) => !item.documentWords.has(term));
    if (!articles.length && terms.every((term) => item.words.has(term))) return [item];
    const questions = item.questions.filter((row) =>
      articles.every((n) => row.articles.has(n)) &&
      remaining.every((term) => row.words.has(term)),
    );
    return questions.length ? [{ ...item, questions }] : [];
  });
}
