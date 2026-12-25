"use client";

import { useMemo, useState } from "react";
import { relevance, searchFields, searchQuery } from "@/lib/faq/search-text";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FaqQuestionCard } from "@/components/faq/FaqQuestionCard";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { useClientPagination } from "@/hooks/use-client-pagination";
import { FAQ_PAGE_SIZE } from "@/lib/pagination/constants";
import type { CuratedFaq } from "@/lib/data/curated-faqs";

export type HoiDapFaqEntry = CuratedFaq & {
  topicTitle: string;
};

type Props = {
  entries: HoiDapFaqEntry[];
};

function HoiDapFaqSectionsView({ entries }: Props) {
  const { items, page, totalPages, totalItems, setPage } = useClientPagination(
    entries,
    FAQ_PAGE_SIZE,
  );

  return (
    <div className="space-y-4">
      {page > 1 ? (
        <PaginationControls
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={FAQ_PAGE_SIZE}
          onPageChange={setPage}
        />
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((faq) => (
          <FaqQuestionCard
            key={faq.slug}
            href={`/hoi-dap/${faq.slug}`}
            question={faq.question}
            preview={faq.answer}
            secondaryHref={`/search?q=${encodeURIComponent(faq.question)}`}
            headerExtras={
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  {faq.referenceOnly ? "Bài tham khảo" : "Hỏi đáp"}
                </Badge>
                <Badge variant="outline">{faq.topicTitle}</Badge>
              </div>
            }
          />
        ))}
      </div>

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={FAQ_PAGE_SIZE}
        onPageChange={setPage}
      />
    </div>
  );
}

export function HoiDapFaqSections({ entries }: Props) {
  const [topic, setTopic] = useState("");
  const [filter, setFilter] = useState("");
  const index = useMemo(
    () =>
      entries.map((faq) => ({
        faq,
        fields: searchFields(faq.question, faq.answer, [
          ...faq.keywords,
          faq.categorySlug,
        ]),
      })),
    [entries],
  );
  const query = searchQuery(filter);
  const matches = !filter.trim()
    ? entries
    : index
        .map(({ faq, fields }) => ({ faq, score: relevance(query, fields) }))
        .filter((row) => row.score >= 0.5)
        .sort((a, b) => b.score - a.score)
        .map((row) => row.faq);
  const results = topic ? matches.filter((faq) => faq.categorySlug === topic) : matches;
  const topics = new Map(entries.map((faq) => [faq.categorySlug, faq.topicTitle]));
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Input
          type="search"
          value={filter}
          aria-label="Lọc câu hỏi"
          placeholder="Thử “2 NPT”, “sinh mổ”, “tăng ca”"
          className="h-11 sm:max-w-md"
          onChange={(e) => setFilter(e.target.value)}
        />
        <select aria-label="Lọc chủ đề" className="h-11 w-full rounded-lg border bg-card px-3 text-sm sm:w-auto"
          value={topic} onChange={(event) => setTopic(event.target.value)}>
          <option value="">Tất cả chủ đề</option>
          {Array.from(topics, ([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <span className="text-sm text-muted-foreground" role="status">
          {results.length} câu hỏi
        </span>
      </div>
      {results.length ? (
        <HoiDapFaqSectionsView key={topic + ":" + filter} entries={results} />
      ) : (
        <p>
          Chưa có câu hỏi phù hợp. Bạn thử từ khóa ngắn hơn hoặc{" "}
          <button
            className="font-medium text-accent underline"
            onClick={() => { setFilter(""); setTopic(""); }}
          >
            xem tất cả câu hỏi
          </button>
          .
        </p>
      )}
    </>
  );
}
