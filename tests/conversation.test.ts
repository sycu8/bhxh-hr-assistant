import { describe, expect, it, vi } from "vitest";
import { CURATED_FAQS } from "@/lib/data/curated-faqs";
import { catalogLookup } from "@/lib/faq/catalog-lookup";
import { resolveFollowUp, topicOf } from "@/lib/faq/conversation";
import { canIndex, semanticSearch } from "@/lib/vector/faq-semantic";

const search = catalogLookup().searchService;
describe("Contextual insurance lookup", () => {
  it("follows the current topic and resets on a new explicit question", async () => {
    let topic: ReturnType<typeof topicOf>;
    for (const [text, slug] of [
      ["dieu kien huong thia san", "dieu-kien-thai-san-sinh-con"],
      ["hồ sơ gồm những gì?", "ho-so-thai-san-sinh-con"],
      ["mức hưởng thì sao?", "muc-huong-thai-san"],
      ["còn chồng thì sao?", "chong-nghi-khi-vo-sinh"],
      ["ho so bao hien that nghip", "official-bhtn-ho-so"],
      ["nhận bao nhiêu tiền", "official-bhtn-muc-tro-cap"],
      ["hạn nộp?", "dieu-kien-tro-cap-that-nghiep"],
      ["nghỉ không lương 14 ngày", null],
      ["còn BHYT thì sao?", "official-bhyt-nghi-khong-luong"],
    ] as const) {
      const query = resolveFollowUp(text, topic);
      const { answer } = await search.search({ query, hitLimit: 5 });
      expect(answer.relatedFaqSlug, query).toEqual(slug);
      topic = topicOf(query, answer.relatedFaqSlug);
    }
    expect(resolveFollowUp("hồ sơ?")).toBe("hồ sơ?");
    expect(resolveFollowUp("tôi đóng 3 tháng", "bhtn")).toBe(
      "tôi đóng 3 tháng",
    );
  });
  it("keeps editorial guides separate from complete answers", async () => {
    expect(new Set(CURATED_FAQS.map((f) => f.slug)).size).toBe(
      CURATED_FAQS.length,
    );
    for (const f of CURATED_FAQS) {
      expect(f.citations.length).toBeGreaterThan(0);
      expect(f.answer).not.toMatch(/…$/);
      if (f.slug.startsWith("lvn-")) {
        expect(f.referenceOnly).toBe(true);
        expect(f.answer).not.toContain("Bạn hãy mở bài gốc");
        const { answer, hits } = await search.search({
          query: f.question,
          hitLimit: 2,
        });
        expect(hits[0].referenceOnly, f.question).toBe(true);
        expect(answer.citations, f.question).toHaveLength(0);
      }
    }
  });
  it("only accepts current public titles, with a bounded confidence", async () => {
    const run = vi.fn().mockResolvedValue({ data: [Array(1024).fill(0)] });
    const query = vi.fn().mockResolvedValue({
      matches: [
        { metadata: { slug: "obsolete" }, score: 1 },
        { metadata: { slug: "ftel-ho-tro-thai-san-level-2025" }, score: 1 },
        { metadata: { slug: "muc-huong-thai-san" }, score: 0.86 },
      ],
    });
    const provider = semanticSearch({ AI: { run }, FAQ_INDEX: { query } });
    expect(
      CURATED_FAQS.filter(canIndex).every(
        (f) => f.sourceLabel !== "INTERNAL_POLICY",
      ),
    ).toBe(true);
    for (const input of [
      "cccd 012 345 678 901",
      "hỏi abc@example.org",
      "BHXH",
    ]) {
      expect((await provider(input)).size).toBe(0);
    }
    expect(run).not.toHaveBeenCalled();
    expect((await provider("khoản tiền lúc em bé chào đời", "bhtn")).size).toBe(
      0,
    );
    const hybrid = catalogLookup(provider).searchService;
    const result = await hybrid.search({
      query: "khoản tiền lúc em bé chào đời",
      hitLimit: 5,
    });
    expect(result.answer.relatedFaqSlug).toBe("muc-huong-thai-san");
    expect(result.answer.confidenceLevel).toBe("MEDIUM");
    expect(result.hits[0].semantic).toBe(true);
    run.mockRejectedValue(new Error("Unavailable"));
    const input = { query: "khoản tiền lúc em bé chào đời", hitLimit: 5 };
    expect(await hybrid.search(input)).toEqual(await search.search(input));
  });
});
