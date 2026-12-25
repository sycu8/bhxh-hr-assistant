"use client";

import { resolveFollowUp, topicOf } from "@/lib/faq/conversation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, MessageCircle, Search } from "lucide-react";
import { AnswerCard } from "@/components/portal/answer-card";
import {
  QuestionInput,
  type Suggestion,
} from "@/components/portal/question-input";
import { SearchHitsPaginated } from "@/components/portal/SearchHitsPaginated";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TurnstileWidget,
  isTurnstileRequiredOnClient,
  type TurnstileWidgetHandle,
} from "@/components/security/turnstile-widget";
import { catalogLookup } from "@/lib/faq/catalog-lookup";
import { TOPICS } from "@/lib/data/topics";
import { containsPrivateValue } from "@/lib/ai/sensitivity";
import type { SearchResponseDto } from "@/lib/types/answer-card";

type Props = { suggestions: Suggestion[] };

export function SearchClient({ suggestions }: Props) {
  const params = useSearchParams();
  const initial = params.get("q")?.trim() ?? "";
  const category =
    TOPICS.find((t) => t.slug === params.get("category"))?.slug ?? "";
  return (
    <Lookup
      key={JSON.stringify([initial, category])}
      initial={initial}
      category={category}
      suggestions={suggestions}
    />
  );
}

function Lookup({
  initial,
  category,
  suggestions,
}: Props & { initial: string; category: string }) {
  const [q, setQ] = useState(initial);
  const privateQuery = containsPrivateValue(initial);
  const [pending, setPending] = useState(
    initial.length >= 2 && !privateQuery ? initial : "",
  );
  const privacyHint =
    "Hãy bỏ thông tin cá nhân trước khi tra cứu. Nếu cần kiểm tra hồ sơ, bạn có thể hỏi nhân sự.";
  const [error, setError] = useState(privateQuery ? privacyHint : "");
  const [data, setData] = useState<SearchResponseDto | null>(null);
  const [history, setHistory] = useState<
    Array<{ message: string; result: SearchResponseDto }>
  >([]);
  const [message, setMessage] = useState(initial);
  const [reply, setReply] = useState("");
  const [token, setToken] = useState("");
  const turnstile = useRef<TurnstileWidgetHandle>(null);
  const needsToken = isTurnstileRequiredOnClient();
  const waiting = needsToken && !token;
  const answer = data?.answer;
  const otherHits =
    data?.hits.filter(
      (h) => !(answer?.matchedTitle && h.title === answer.matchedTitle),
    ) ?? [];

  useEffect(() => {
    if (!pending || waiting) return;
    const controller = new AbortController();
    const signal = controller.signal;
    async function lookup() {
      const request = new AbortController();
      const cancel = () => request.abort();
      signal.addEventListener("abort", cancel, { once: true });
      const timer = window.setTimeout(cancel, 8000);
      try {
        const res = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: request.signal,
          body: JSON.stringify({
            query: pending,
            categorySlug: category || undefined,
            hitLimit: 12,
            turnstileToken: token || undefined,
          }),
        });
        if (res.status >= 500) throw new Error("Search unavailable");
        const json = await res.json();
        if (signal.aborted) return;
        if (json.success) setData(json.data);
        else setError(json.error.message);
      } catch {
        if (signal.aborted) return;
        // Public articles remain readable if the connection drops after page load.
        const result = await catalogLookup().searchService.search({
          query: pending,
          categorySlug: category || undefined,
          hitLimit: 12,
        });
        if (signal.aborted) return;
        result.answer.warnings.push(
          "Kết nối đang gián đoạn. Kết quả này chỉ dựa trên mục Hỏi đáp công khai. Bạn có thể bấm Tra cứu để thử lại.",
        );
        setData(result);
      } finally {
        window.clearTimeout(timer);
        signal.removeEventListener("abort", cancel);
        if (!signal.aborted) {
          setPending("");
          if (needsToken) {
            setToken("");
            turnstile.current?.reset();
          }
        }
      }
    }
    // Avoid a duplicate submission during Strict Mode's initial effect replay.
    queueMicrotask(() => {
      if (!signal.aborted) void lookup();
    });
    return () => controller.abort();
  }, [pending, category, token, waiting, needsToken]);

  const topic =
    (data && topicOf(data.query, data.answer.relatedFaqSlug)) ??
    [...history]
      .reverse()
      .map(({ result }) => topicOf(result.query, result.answer.relatedFaqSlug))
      .find(Boolean);

  function search(value: string, filter = category, followUp = false) {
    const query = value.trim();
    if (containsPrivateValue(query)) {
      setError(privacyHint);
      return;
    }
    if (query.length < 2 && filter === category) {
      setError("Bạn nhập ít nhất 2 ký tự nhé.");
      return;
    }
    setError("");
    const resolved = resolveFollowUp(query, topic ?? undefined);
    if (data && filter === category && (followUp || resolved !== query)) {
      setHistory((prev) => [...prev.slice(-9), { message, result: data }]);
      setMessage(query);
      setReply("");
      setData(null);
      setQ(resolved);
      setPending(resolved);
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const params = new URLSearchParams();
    if (filter) params.set("category", filter);
    if (query.length >= 2) params.set("q", query);
    if (filter !== category || (params.has("q") && query !== initial)) {
      window.history.pushState(
        null,
        "",
        params.size ? "/search?" + params : "/search",
      );
    } else {
      setMessage(query);
      setQ(query);
      setData(null);
      setPending(query);
    }
  }

  const followUps = answer?.suggestedFollowUpQuestions ?? [];
  const hrLink =
    data && !containsPrivateValue(data.query)
      ? "/ask-hr?" + new URLSearchParams({ question: data.query })
      : "/ask-hr";

  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-6">
      <form
        className="rounded-2xl border bg-card p-3 shadow-sm sm:p-4"
        onSubmit={(e) => {
          e.preventDefault();
          search(q);
        }}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <QuestionInput
            label="Từ khóa tra cứu"
            value={q}
            onChange={(value) => {
              setQ(value);
              setError("");
            }}
            onPick={(v) => search(v)}
            suggestions={suggestions}
            category={category}
          />
          <Button
            type="submit"
            variant="cta"
            size="touch"
            className="sm:min-w-32"
            disabled={!!pending}
          >
            {pending ? (
              <>
                <Loader2 className="animate-spin" />
                {waiting ? "Đang xác minh" : "Đang tìm"}
              </>
            ) : (
              <>
                <Search aria-hidden />
                Tra cứu
              </>
            )}
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Chủ đề
            <select
              className="max-w-52 rounded-lg border bg-card px-2 py-2 font-medium text-foreground"
              value={category}
              onChange={(e) => search(q, e.target.value)}
            >
              <option value="">Tất cả chủ đề</option>
              {TOPICS.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.title}
                </option>
              ))}
            </select>
          </label>
          <span className="text-xs text-muted-foreground">
            Bạn có thể gõ không dấu. Đừng nhập số căn cước hoặc mã số BHXH.
          </span>
        </div>
        <TurnstileWidget
          ref={turnstile}
          action="search"
          onToken={setToken}
          onExpire={() => setToken("")}
          onError={() => {
            setToken("");
            setPending("");
            setError("Chưa xác minh được. Bạn tải lại trang để thử lại nhé.");
          }}
          className="mt-3 flex justify-center sm:justify-start"
        />
      </form>
      {(data || history.length > 0) && (
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Cuộc trò chuyện</h2>
            <button
              type="button"
              className="rounded-lg border bg-card px-3 py-2 text-sm font-medium text-accent"
              onClick={() => {
                setHistory([]);
                setMessage("");
                setPending("");
                setQ("");
                setReply("");
                setData(null);
                setError("");
                window.history.replaceState(null, "", "/search");
              }}
            >
              Hỏi chuyện mới
            </button>
          </div>
          {history.length > 0 && (
            <details className="rounded-xl border bg-card p-3 text-sm">
              <summary className="cursor-pointer font-medium text-accent">
                Xem {history.length} lượt trước
              </summary>
              {history.map(({ message: previous, result }, i) => (
                <div
                  key={i}
                  className="mt-3 space-y-2 border-t pt-3 [overflow-wrap:anywhere]"
                >
                  <p className="font-medium">{previous}</p>
                  <p className="whitespace-pre-line leading-relaxed">
                    {result.answer.shortAnswer}
                  </p>
                  {result.answer.warnings.map((w) => (
                    <p key={w} className="text-muted-foreground">
                      {w}
                    </p>
                  ))}
                  {result.answer.relatedFaqSlug && (
                    <Link
                      className="text-accent underline"
                      href={"/hoi-dap/" + result.answer.relatedFaqSlug}
                    >
                      Xem bài và nguồn
                    </Link>
                  )}
                </div>
              ))}
            </details>
          )}
          {message && (
            <p className="ml-auto w-fit max-w-[92%] rounded-2xl rounded-tr-sm bg-sky-100 px-4 py-2 text-sm text-sky-950 [overflow-wrap:anywhere]">
              {message}
            </p>
          )}
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-900"
        >
          {error}
          {error === privacyHint && (
            <Link href="/ask-hr" className="ml-2 underline">
              Hỏi HR
            </Link>
          )}
        </p>
      )}
      <div role="status" className="sr-only">
        {pending
          ? "Đang tìm câu trả lời"
          : data
            ? "Đã tra cứu " + data.query
            : ""}
      </div>
      {pending && <Skeleton className="mt-5 h-52 w-full rounded-2xl" />}
      {category && !pending && !data && (
        <div className="mt-5 flex flex-col items-start gap-2">
          {suggestions
            .filter((s) => s.categorySlug === category)
            .slice(0, 4)
            .map((s) => (
              <button
                type="button"
                key={s.question}
                className="text-left text-sm font-medium text-accent hover:underline"
                onClick={() => search(s.question)}
              >
                {s.question}
              </button>
            ))}
        </div>
      )}
      {data && answer && (
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="min-w-0 space-y-5">
            {message !== data.query && (
              <p className="text-sm text-muted-foreground">
                Đang tra cứu theo câu hỏi “{data.query}”
              </p>
            )}
            <AnswerCard answer={answer} />
            <form
              className="rounded-2xl border bg-card p-3 shadow-sm"
              onSubmit={(event) => {
                event.preventDefault();
                search(reply, category, true);
              }}
            >
              <div className="flex items-center gap-2">
                <input
                  className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-3 text-base"
                  aria-label="Hỏi tiếp"
                  value={reply}
                  maxLength={2000}
                  placeholder="Hỏi tiếp về trường hợp này…"
                  autoComplete="off"
                  enterKeyHint="send"
                  onChange={(event) => {
                    setReply(event.target.value);
                    setError("");
                  }}
                />
                <Button
                  type="submit"
                  variant="cta"
                  size="touch"
                  disabled={!reply.trim() || !!pending}
                >
                  Gửi
                </Button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Giữ tối đa 10 lượt trước trong tab này. Tải lại trang để bỏ ngữ
                cảnh. Đừng gửi thông tin cá nhân.
              </p>
            </form>
            {!answer.citations.length && category && (
              <button
                type="button"
                className="text-sm font-medium text-accent hover:underline"
                onClick={() => search(data.query, "")}
              >
                Tìm lại trong tất cả chủ đề
              </button>
            )}
            {otherHits.length > 0 && <SearchHitsPaginated hits={otherHits} />}
          </div>
          <aside className="space-y-4 lg:sticky lg:top-20">
            {followUps.length > 0 && (
              <section className="rounded-2xl border bg-card px-4 pt-4 shadow-sm">
                <h2 className="font-semibold">
                  {answer.citations.length
                    ? "Có thể bạn muốn hỏi thêm"
                    : "Bạn muốn hỏi về điều gì?"}
                </h2>
                <div className="mt-1 divide-y">
                  {followUps.map((v) => (
                    <button
                      type="button"
                      key={v}
                      onClick={() => {
                        search(v, category, true);
                        window.scrollTo({ top: 0 });
                      }}
                      className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm leading-relaxed text-accent hover:underline"
                    >
                      {v}
                      <ArrowRight size={15} className="shrink-0" />
                    </button>
                  ))}
                </div>
              </section>
            )}
            <section className="rounded-2xl border border-sky-100 bg-sky-50 p-4 text-sky-950">
              <h2 className="flex items-center gap-2 font-semibold">
                <MessageCircle size={18} />
                Cần kiểm tra hồ sơ?
              </h2>
              <p className="my-3 text-sm leading-relaxed">
                Bộ phận nhân sự có thể đối chiếu hợp đồng và thời gian đóng bảo
                hiểm của bạn.
              </p>
              <Button asChild variant="ctaSecondary" className="w-full">
                <Link href={hrLink}>Soạn câu hỏi cho HR</Link>
              </Button>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
