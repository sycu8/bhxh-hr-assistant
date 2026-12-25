"use client";

import type { policyReferences } from "@/lib/faq/policy-directory";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { sources } from "@/lib/data/policy-sources";
import { normalizeSearch } from "@/lib/faq/search-text";

const catalog = Object.values(sources).map((item) => ({
  ...item,
  text: normalizeSearch([item.group, item.title, item.topics].join(" ")),
}));
const groups = [...new Set(catalog.map((item) => item.group))];

export function PolicyDirectory({ references }: { references: ReturnType<typeof policyReferences> }) {
  const indexed = useMemo(() => catalog.map((item) => ({
    ...item,
    questions: references[item.sourceUrl].map((row) => ({
      ...row, text: normalizeSearch(row.article + " " + row.question),
    })),
  })), [references]);
  const [filter, setFilter] = useState("");
  const [group, setGroup] = useState("");
  const terms = normalizeSearch(filter).split(" ").filter(Boolean);
  const matches = indexed.flatMap((item) => {
    if (group && group !== item.group) return [];
    const remaining = terms.filter((term) => !item.text.includes(term));
    if (!remaining.length) return [item];
    // Require all remaining terms in a single question, not across unrelated topics.
    const questions = item.questions.filter((row) => remaining.every((term) =>
      /^\d+$/.test(term) ? row.text.split(" ").includes(term) : row.text.includes(term),
    ));
    return questions.length ? [{ ...item, questions }] : [];
  });

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-12 min-w-0 grow items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-primary">
          <Search size={18} aria-hidden />
          <input type="search" aria-label="Tìm văn bản" value={filter}
            placeholder="Tên, số hiệu hoặc từ khóa"
            onChange={(event) => setFilter(event.target.value)}
            className="min-w-0 flex-1 bg-transparent outline-none" />
        </label>
        <select aria-label="Chủ đề văn bản" value={group} onChange={(event) => setGroup(event.target.value)}
          className="h-12 w-full rounded-xl border bg-card px-3 text-sm sm:w-auto">
          <option value="">Tất cả chủ đề</option>
          {groups.map((g) => <option key={g}>{g}</option>)}
        </select>
        {(filter || group) && <button className="text-sm font-medium text-accent underline" onClick={() => { setGroup(""); setFilter(""); }}>Xóa lọc</button>}
      </div>
      <p role="status" className="my-4 text-sm text-muted-foreground">
        {matches.length ? matches.length + " nguồn" : "Không tìm thấy văn bản. Hãy thử số hiệu ngắn hơn hoặc xóa bộ lọc."}
      </p>
      {groups.map((g) => {
        const rows = matches.filter((item) => item.group === g);
        if (!rows.length) return null;
        return (
          <section key={g} className="mb-8">
            <h2 className="mb-3 text-lg font-semibold">{g}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {rows.map(({ title, topics, sourceUrl, questions }) => (
                <li key={sourceUrl} className="min-w-0 self-start rounded-xl border bg-card hover:border-primary">
                  <a href={sourceUrl} target="_blank" rel="noreferrer"
                    className="block rounded-xl p-4 focus-visible:ring-2">
                    <span className="flex items-start justify-between gap-2 font-semibold text-accent">
                      {title}<ArrowUpRight aria-hidden className="shrink-0" size={18} />
                    </span>
                    <span className="my-1.5 block text-sm">{topics}</span>
                    <span className="text-xs text-muted-foreground">
                      {sourceUrl.startsWith("/") ? "BHXH Việt Nam" : new URL(sourceUrl).hostname}
                      {sourceUrl.endsWith(".pdf") && " · PDF"}
                    </span>
                  </a>
                  {questions.length > 0 && (
                    <details className="border-t px-4 text-sm" key={filter}>
                      <summary className="cursor-pointer py-3 font-medium text-accent">
                        {questions.length} câu hỏi liên quan
                      </summary>
                      <ul className="divide-y">
                        {questions.map(({ slug, question, article }) => (
                          <li key={slug}>
                            <a className="block py-3 hover:underline" href={"/hoi-dap/" + slug}>
                              {article && <span className="block text-xs text-muted-foreground">{article}</span>}
                              {question}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
