import { ok, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { publicLookup } from "@/lib/server/deps";
import { searchBodySchema } from "@/lib/validators/search.schema";
import { getEdgeFeatureFlags } from "@/lib/cloudflare/edge-feature-flags";
import { logSearchQuery } from "@/lib/services/search-analytics.service";
import {
  assertTurnstileVerified,
  readTurnstileTokenFromBody,
} from "@/lib/security/turnstile";
import type { AnswerCardDto, SearchResponseDto } from "@/lib/types/answer-card";

export const runtime = "nodejs";

const degradedAnswer: AnswerCardDto = {
  shortAnswer:
    "Tạm thời chưa thể tra cứu. Bạn thử lại sau ít phút hoặc gửi câu hỏi cho bộ phận nhân sự nhé.",
  detailedAnswer: "",
  citations: [],
  confidenceLevel: "LOW",
  needsHrReview: true,
  warnings: [],
  suggestedFollowUpQuestions: [],
};

export const POST = withApiHandler(async (req: Request) => {
  const { searchDegraded } = await getEdgeFeatureFlags();
  const raw = (await parseJsonBody<Record<string, unknown>>(req)) ?? {};
  await assertTurnstileVerified(req, readTurnstileTokenFromBody(raw));
  const body = searchBodySchema.parse(raw);

  if (searchDegraded) {
    const payload: SearchResponseDto = {
      query: body.query.trim(),
      hits: [],
      answer: degradedAnswer,
    };
    return ok(payload);
  }

  const serverDeps = publicLookup();
  const data = await serverDeps.searchService.search({
    query: body.query,
    employeeGroup: body.employeeGroup,
    categorySlug: body.categorySlug,
    hitLimit: body.hitLimit,
  });

  try {
    if (serverDeps.questionLogRepo)
      await logSearchQuery({
        question: data.query,
        answer: data.answer.citations.length ? data.answer.shortAnswer : null,
        confidenceLevel: data.answer.confidenceLevel,
        needsHrReview: data.answer.needsHrReview,
        resultCount: data.hits.length,
        hasAnswer: data.answer.citations.length > 0,
        categorySlug: body.categorySlug,
      });
  } catch (error) {
    console.error("[search/log]", error);
  }

  return ok(data);
});
