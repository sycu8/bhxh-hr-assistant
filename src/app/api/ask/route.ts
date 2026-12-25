import { recordLookup } from "@/lib/services/search-analytics.service";
import { ok, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { publicLookup } from "@/lib/server/deps";
import { askBodySchema } from "@/lib/validators/ask.schema";
import {
  assertTurnstileVerified,
  readTurnstileTokenFromBody,
} from "@/lib/security/turnstile";

export const runtime = "nodejs";

export const POST = withApiHandler(async (req: Request) => {
  const raw = (await parseJsonBody<Record<string, unknown>>(req)) ?? {};
  await assertTurnstileVerified(req, readTurnstileTokenFromBody(raw));
  const body = askBodySchema.parse(raw);

  const serverDeps = publicLookup();
  const data = await serverDeps.searchService.search({
    query: body.question,
    employeeGroup: body.employeeGroup,
    categorySlug: body.categorySlug,
    hitLimit: 12,
  });
  if (serverDeps.questionLogRepo) await recordLookup(data, body.categorySlug);
  return ok({ answer: data.answer });
});
