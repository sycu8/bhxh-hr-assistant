import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink } from "lucide-react";
import type { AnswerCardDto } from "@/lib/types/answer-card";
import { FormattedAnswerText } from "@/components/portal/formatted-answer-text";
import { publicSource } from "@/lib/faq/public-source";

export function AnswerCard({ answer }: { answer: AnswerCardDto }) {
  const href = answer.relatedFaqSlug
    ? "/hoi-dap/" + answer.relatedFaqSlug
    : answer.relatedFaqId
      ? "/faq/" + encodeURIComponent(answer.relatedFaqId)
      : null;
  const hasAnswer = answer.citations.length > 0;

  return (
    <article
      className="overflow-hidden rounded-2xl border bg-card shadow-sm [overflow-wrap:anywhere]"
      aria-label="Kết quả trả lời"
    >
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold text-accent">
            <BookOpen size={17} />
            {hasAnswer
              ? href
                ? "Giải đáp"
                : "Trích tài liệu"
              : "Gợi ý tra cứu"}
          </span>
          {hasAnswer && (
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              {answer.needsHrReview ? "Cần đối chiếu thêm" : "Khớp với câu hỏi"}
            </span>
          )}
        </div>
        {answer.matchedTitle && (
          <h2 className="text-lg font-semibold leading-snug tracking-tight sm:text-xl">
            {answer.matchedTitle}
          </h2>
        )}
        <FormattedAnswerText text={answer.shortAnswer} className="leading-7" />
        {answer.warnings.map((w) => (
          <p
            className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950"
            key={w}
          >
            {w}
          </p>
        ))}
        {href && (
          <Link
            href={href}
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            Xem câu trả lời đầy đủ <ArrowRight size={16} />
          </Link>
        )}
      </div>
      {hasAnswer && (
        <section className="border-t bg-muted/40 px-5 py-4 sm:px-6">
          <h3 className="text-sm font-semibold">Nguồn tham khảo</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {answer.citations.map((c, i) => {
              const link = publicSource(c.sourceUrl);
              const article = [c.legalArticle, c.legalClause]
                .filter(Boolean)
                .join(" · ");
              return (
                <li key={i}>
                  {link ? (
                    <a
                      className="font-medium text-accent hover:underline"
                      href={link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {c.title}{" "}
                      <ExternalLink size={13} aria-hidden className="inline" />
                    </a>
                  ) : (
                    c.title
                  )}
                  {article && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {article}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </article>
  );
}
