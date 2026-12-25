import { publicSource } from "@/lib/faq/public-source";
import type { SemanticSearch } from "@/lib/vector/faq-semantic";
import { INSUFFICIENT_SOURCE_MESSAGE } from "@/lib/ai/constants";
import {
  formatAnswerForDisplay,
  extractRelevantExcerpt,
} from "@/lib/ai/answer-composer";
import { questionLikelyNeedsHrContext } from "@/lib/ai/sensitivity";
import type { CuratedFaq } from "@/lib/data/curated-faqs";
import { searchCuratedFaqs } from "@/lib/faq/curated-faq-search";
import type {
  ChunkWithDocument,
  FaqWithCitations,
  IDocumentChunkReadRepository,
  IFaqReadRepository,
} from "@/lib/repositories/contracts";
import type {
  AnswerCardDto,
  CitationDto,
  SearchHitDto,
} from "@/lib/types/answer-card";
import type { VectorSearchProvider } from "@/lib/vector/vector-search.types";
import type { ConfidenceLevel } from "@prisma/client";
import {
  foldText,
  isBroadQuery,
  relevance,
  searchFields,
  searchQuery,
} from "@/lib/faq/search-text";
import { getCuratedFaqBySlug } from "@/lib/data/curated-faqs";

export type AskServiceInput = {
  question: string;
  employeeGroup?: string;
  categorySlug?: string;
};

function faqCitationsToDto(faq: FaqWithCitations): CitationDto[] {
  return faq.citations.map((c) => ({
    title: c.title,
    documentId: c.documentId,
    faqId: faq.id,
    documentChunkId: c.documentChunkId,
    sourceUrl: publicSource(c.sourceUrl) ?? null,
    legalArticle: c.legalArticle,
    legalClause: c.legalClause,
  }));
}

function curatedCitationsToDto(faq: CuratedFaq): CitationDto[] {
  return faq.citations.map((c) => ({
    title: c.title,
    documentId: null,
    faqId: null,
    documentChunkId: null,
    sourceUrl: publicSource(c.sourceUrl) ?? null,
    legalArticle: c.legalArticle ?? null,
    legalClause: c.legalClause ?? null,
  }));
}

function syntheticCitationFromChunk(chunk: ChunkWithDocument): CitationDto {
  const meta = (chunk.metadata ?? {}) as {
    legalArticle?: string;
    legalClause?: string;
    sourceUrl?: string;
  };
  return {
    title: chunk.document.title,
    documentId: chunk.document.id,
    faqId: null,
    documentChunkId: chunk.id,
    sourceUrl: publicSource(meta.sourceUrl) ?? null,
    legalArticle: meta.legalArticle ?? null,
    legalClause: meta.legalClause ?? null,
  };
}

function mergeCitations(list: CitationDto[]): CitationDto[] {
  const key = (c: CitationDto) =>
    `${c.faqId ?? ""}|${c.documentChunkId ?? ""}|${c.title}|${c.sourceUrl ?? ""}|${c.legalArticle}|${c.legalClause}`;
  const map = new Map<string, CitationDto>();
  for (const c of list) {
    if (!map.has(key(c))) map.set(key(c), c);
  }
  return [...map.values()];
}

type Candidate = {
  hit: SearchHitDto;
  body: string;
  citations: CitationDto[];
  slug?: string;
};

function preview(body: string) {
  const clean = body.replace(/\s+/g, " ").trim();
  if (clean.length <= 210) return clean;
  const head = clean.slice(0, 210);
  const end = head.lastIndexOf(". ");
  return end > 60 ? head.slice(0, end + 1) : head.replace(/\s+\S*$/, "") + "…";
}

function followUps(best: Candidate | undefined, results: Candidate[]) {
  const faq = best?.slug ? getCuratedFaqBySlug(best.slug) : undefined;
  const related = (faq?.relatedSlugs ?? [])
    .map(getCuratedFaqBySlug)
    .filter((f) => f && f.categorySlug === best?.hit.categorySlug)
    .map((f) => f!.question);
  const other = results
    .filter(
      (r) =>
        r.hit.score >= 0.55 &&
        r !== best &&
        r.hit.type === "faq" &&
        !r.hit.referenceOnly &&
        (!best || r.hit.categorySlug === best.hit.categorySlug),
    )
    .map((r) => r.hit.title);
  return [...new Set([...related, ...other])].slice(0, 3);
}

export class AiAnswerService {
  constructor(
    private readonly faqRepo: IFaqReadRepository,
    private readonly chunkRepo: IDocumentChunkReadRepository,
    private readonly vector: VectorSearchProvider,
    private readonly semantic?: SemanticSearch,
  ) {}

  async ask(input: AskServiceInput) {
    const { card } = await this.lookup(input);
    return { card, prismaConfidence: card.confidenceLevel as ConfidenceLevel };
  }

  async lookup(input: AskServiceInput, limit = 12) {
    const question = input.question.trim();
    const query = searchQuery(question);
    const take = Math.max(limit, 12);
    const lexical = searchCuratedFaqs({
      query: question,
      categorySlug: input.categorySlug,
      take,
    });
    const [faqs, vectors, semantic] = await Promise.all([
      this.faqRepo.searchApproved({
        query: question,
        categorySlug: input.categorySlug,
        take,
      }),
      // Chunks have no category metadata. Never mix them into a filtered answer.
      input.categorySlug ? [] : this.vector.search(question, { limit: take }),
      this.semantic && (lexical[0]?.score ?? 0) < 0.78
        ? this.semantic(question, input.categorySlug).catch(
            () => new Map<string, number>(),
          )
        : new Map<string, number>(),
    ]);
    const chunks = vectors.length
      ? await this.chunkRepo.findByIds(vectors.map((v) => v.chunkId))
      : [];
    const scores = new Map(vectors.map((v) => [v.chunkId, v.score]));
    // Similarity can promote a weak hit to a suggestion. Only a close match
    // with a clear lead can supply a cited answer, always below HIGH confidence.
    const ranked = [...semantic].sort((a, b) => b[1] - a[1]);
    const candidates = new Map(lexical.map((row) => [row.faq.slug, row]));
    for (const [slug, similarity] of ranked) {
      const faq = getCuratedFaqBySlug(slug);
      if (
        !faq ||
        (input.categorySlug && input.categorySlug !== faq.categorySlug)
      )
        continue;
      const current = candidates.get(slug)?.score ?? 0;
      const strong =
        slug === ranked[0][0] &&
        similarity >= 0.78 &&
        similarity - (ranked[1]?.[1] ?? 0) >= 0.035 &&
        !/\b(loaitru|khong luong)\b/.test(query.phrase) &&
        !faq.referenceOnly;
      const score = strong ? 0.71 : Math.min(0.6, similarity * 0.82);
      candidates.set(slug, { faq, score: Math.max(current, score) });
    }
    const rows: Candidate[] = [...candidates.values()].map(
      ({ faq, score }) => ({
        hit: {
          id: faq.slug,
          referenceOnly: faq.referenceOnly,
          semantic: semantic.has(faq.slug) || undefined,
          type: "faq",
          title: faq.question,
          categorySlug: faq.categorySlug,
          href: "/hoi-dap/" + faq.slug,
          snippet: preview(faq.answer),
          score,
        },
        slug: faq.slug,
        body: faq.answer,
        citations: curatedCitationsToDto(faq),
      }),
    );

    for (const faq of faqs) {
      const body = faq.shortAnswer.trim() || faq.detailedAnswer?.trim();
      if (faq.citations.some(c => c.sourceUrl && !publicSource(c.sourceUrl))) continue;
      const citations = faqCitationsToDto(faq).filter(
        (c) => !/mẫu seed|dữ liệu mẫu MVP/i.test(c.title),
      );
      if (!body || !citations.length || faq.status !== "APPROVED") continue;
      if (input.categorySlug && input.categorySlug !== faq.category?.slug)
        continue;
      const score = relevance(
        query,
        searchFields(faq.question, body, [faq.category?.slug ?? ""]),
      );
      if (score < 0.42) continue;
      rows.push({
        hit: {
          id: faq.id,
          type: "faq",
          title: faq.question,
          categorySlug: faq.category?.slug,
          href: "/faq/" + encodeURIComponent(faq.id),
          snippet: preview(body),
          score,
        },
        body,
        citations,
      });
    }
    for (const ch of chunks) {
      const score = scores.get(ch.id) ?? 0;
      if (
        score < 0.42 ||
        ch.document.status !== "APPROVED" ||
        /dữ liệu mẫu MVP/i.test(ch.document.title) ||
        ch.content.includes("pnpm run pdf:ocr-import") ||
        !ch.content.trim()
      )
        continue;
      const citation = syntheticCitationFromChunk(ch);
      const body = extractRelevantExcerpt(ch.content, question);
      rows.push({
        hit: {
          id: ch.id,
          type: "document_chunk",
          title: ch.document.title,
          score,
          snippet: preview(body),
          href: citation.sourceUrl ?? undefined,
        },
        body,
        citations: [citation],
      });
    }

    // An imported excerpt ending mid-sentence cannot establish eligibility.
    for (const row of rows) {
      if (row.hit.referenceOnly || /(?:…|\.\.\.)\s*$/.test(row.body)) {
        row.hit.referenceOnly = true;
        row.hit.snippet =
          row.hit.referenceOnly && row.slug
            ? preview(row.body)
            : "Bài viết chỉ có bản trích dẫn. Mở nguồn để xem đầy đủ điều kiện và ngoại lệ.";
        row.hit.href =
          row.citations.find((c) => c.sourceUrl)?.sourceUrl ?? row.hit.href;
      }
    }
    const seen = new Set<string>();
    const results = rows
      .sort(
        (a, b) =>
          b.hit.score - a.hit.score ||
          Number(!!a.hit.referenceOnly) - Number(!!b.hit.referenceOnly),
      )
      .filter(({ hit, body }) => {
        const key = foldText(hit.title);
        if (hit.score < 0.5 || seen.has(key) || seen.has(body)) return false;
        seen.add(body);
        seen.add(key);
        return true;
      });

    const first = results[0];
    const unpaidLeave =
      !input.categorySlug &&
      query.phrase.includes("khong luong") &&
      !/\b(?:bhxh|bhyt|bhtn)\b/.test(query.phrase);
    const leaveQuestions = unpaidLeave
      ? ["nghi-khong-luong-14-ngay", "official-bhyt-nghi-khong-luong"]
          .map(getCuratedFaqBySlug)
          .flatMap((faq) => (faq?.citations.length ? [faq.question] : []))
      : [];
    const broad = isBroadQuery(question) || unpaidLeave;
    const best =
      first && !broad && !first.hit.referenceOnly && first.hit.score >= 0.61
        ? first
        : undefined;
    const sensitive = questionLikelyNeedsHrContext(question);
    const warnings = sensitive
      ? [
          "Để kiểm tra hồ sơ cá nhân, bạn hãy trao đổi riêng với nhân sự. Đừng nhập số giấy tờ hoặc tài khoản tại đây.",
        ]
      : [];
    const confidenceLevel = !best
      ? "LOW"
      : best.hit.score >= 0.78 && best.hit.type === "faq"
        ? "HIGH"
        : "MEDIUM";
    if (best && confidenceLevel === "MEDIUM") {
      warnings.push(
        "Đây là thông tin gần với câu hỏi của bạn. Hãy kiểm tra lại điều kiện trong nguồn bên dưới trước khi áp dụng.",
      );
    }
    const fallback =
      !first && !leaveQuestions.length
        ? INSUFFICIENT_SOURCE_MESSAGE
        : unpaidLeave
          ? "Bạn đang hỏi về việc đóng BHXH hay thời hạn sử dụng thẻ BHYT trong tháng nghỉ không lương? Hãy chọn loại bảo hiểm bên dưới."
          : broad
            ? "Bạn muốn biết về mức đóng, quyền lợi hay thủ tục? Chọn một câu hỏi bên dưới để xem chi tiết."
            : first?.hit.referenceOnly
              ? "Bài tham khảo bên dưới có tình huống tương tự. Bạn hãy xem điều kiện trong bài gốc trước khi áp dụng nhé."
              : "Các tài liệu dưới đây có liên quan, nhưng chưa đủ để trả lời chính xác. Bạn thử thêm loại bảo hiểm hoặc thời điểm xảy ra sự việc nhé.";
    const card: AnswerCardDto = {
      matchedTitle: best?.hit.title,
      shortAnswer: best ? formatAnswerForDisplay(best.body) : fallback,
      detailedAnswer: "",
      citations: best ? mergeCitations(best.citations) : [],
      confidenceLevel,
      needsHrReview: sensitive || confidenceLevel !== "HIGH",
      warnings,
      suggestedFollowUpQuestions: leaveQuestions.length
        ? leaveQuestions
        : followUps(best, results),
      relatedFaqSlug: best?.slug ?? null,
      relatedFaqId: best?.hit.type === "faq" && !best.slug ? best.hit.id : null,
    };
    return { card, hits: results.slice(0, limit).map((r) => r.hit) };
  }
}
