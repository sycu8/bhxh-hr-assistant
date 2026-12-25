import { ArrowUpRight } from "lucide-react";
import type { SearchHitDto } from "@/lib/types/answer-card";
import { TOPICS } from "@/lib/data/topics";
import { publicSource } from "@/lib/faq/public-source";

export function SearchHits({
  hits,
  totalCount,
}: {
  hits: SearchHitDto[];
  totalCount?: number;
}) {
  if (!hits.length) return null;
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">
        Nội dung liên quan{" "}
        <span className="ml-1 text-sm font-normal text-muted-foreground">
          ({totalCount ?? hits.length})
        </span>
      </h2>
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
        {hits.map((h) => {
          const href = publicSource(h.href);
          const external = href?.startsWith("http");
          const topic = TOPICS.find((t) => t.slug === h.categorySlug)?.title;
          return (
            <li
              className="relative p-4 hover:bg-sky-50/50 sm:px-5"
              key={h.type + h.id}
            >
              <p className="mb-1 text-xs font-medium text-accent">
                {h.referenceOnly
                  ? "Bài viết gốc"
                  : h.type === "faq"
                    ? "Hỏi đáp"
                    : "Tài liệu"}
                {topic && " · " + topic}
                {h.semantic && " · Gần nghĩa"}
              </p>
              <h3 className="text-sm font-semibold leading-relaxed [overflow-wrap:anywhere]">
                {href ? (
                  <a
                    className="after:absolute after:inset-0 hover:underline"
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noreferrer" : undefined}
                  >
                    {h.title}{" "}
                    <ArrowUpRight size={15} className="inline" aria-hidden />
                  </a>
                ) : (
                  h.title
                )}
              </h3>
              <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                {h.snippet}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
