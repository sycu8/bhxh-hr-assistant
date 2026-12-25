import { describe, expect, it, vi } from "vitest";
import { CURATED_FAQS } from "@/lib/data/curated-faqs";
import { HOME_SUGGESTED_QUESTIONS } from "@/lib/copy/home-marketing";
import { publicSource } from "@/lib/faq/public-source";
import { AiAnswerService } from "@/lib/services/ai-answer.service";
import { SearchService } from "@/lib/services/search.service";
import { PRIORITY_QUERIES } from "@/lib/seo/priority-queries";
import { foldText } from "@/lib/faq/search-text";

function setup() {
  const searchApproved = vi.fn().mockResolvedValue([]);
  const search = vi.fn().mockResolvedValue([]);
  const ai = new AiAnswerService(
    { searchApproved },
    { findByIds: vi.fn(), listApprovedForRetrieval: vi.fn() },
    { search },
  );
  const service = new SearchService(ai);
  return {
    searchApproved,
    search,
    ai,
    lookup: (query: string, categorySlug?: string) =>
      service.search({ query, categorySlug, hitLimit: 5 }),
  };
}

describe("Vietnamese insurance lookup", () => {
  it.each([
    [
      "nghi ko luong 14 ngay co dong bao hiem xa hoi khong",
      "nghi-khong-luong-14-ngay",
    ],
    [
      "nghỉ không lương 14 ngày có đóng BHYT không",
      "official-bhyt-nghi-khong-luong",
    ],
    ["nghi viec the bhyt con dung dc ko", "official-bhyt-nghi-viec-con-huong"],
    ["ho so bao hiem that nghiep", "official-bhtn-ho-so"],
    ["thủ tục hưởng TCTN", "official-bhtn-ho-so"],
    ["rút BHXH 1 lần", "rut-bhxh-mot-lan"],
    ["sinh con thu 2 nghi may thang", "nghi-dinh-168-thai-san-con-hai"],
    ["dieu kien huong thai san", "dieu-kien-thai-san-sinh-con"],
    ["chồng nghỉ khi vợ sinh", "chong-nghi-khi-vo-sinh"],
    ["hồ sơ thai sản", "ho-so-thai-san-sinh-con"],
    ["sinh em bé được bao nhiêu tiền", "muc-huong-thai-san"],
    ["muc huong thai san", "muc-huong-thai-san"],
    ["nghi om duoc bao nhieu ngay", "nghi-om-bao-nhieu-ngay"],
    ["Em mới vào làm có đóng bảo hiểm không ạ", "bat-buoc-tham-gia-bhxh"],
    ["mức đóng BHXH", "ty-le-dong-bhxh"],
    ["nghi om can giay to gi", "nghi-om-benh"],
    ["nghỉ việc có nhận BHTN không", "dieu-kien-tro-cap-that-nghiep"],
    ["không được hưởng trợ cấp thất nghiệp", "official-bhtn-khong-duoc-huong"],
    ...PRIORITY_QUERIES.map((q) => [foldText(q.query), q.expectedSlug]),
  ])("answers %s and links to the same top result", async (query, slug) => {
    const { lookup, search, searchApproved } = setup();
    const { answer, hits } = await lookup(query);
    expect(answer.relatedFaqSlug).toBe(slug);
    expect(hits[0]?.href).toBe("/hoi-dap/" + slug);
    expect(answer.citations.length).toBeGreaterThan(0);
    expect(answer.suggestedFollowUpQuestions).not.toContain(
      answer.matchedTitle,
    );
    expect(search).toHaveBeenCalledTimes(1);
    expect(searchApproved).toHaveBeenCalledTimes(1);
  });
  it.each([...HOME_SUGGESTED_QUESTIONS])(
    "grounds home suggestion %s",
    async (query) => {
      const { lookup, ai } = setup();
      const { answer } = await lookup(query);
      expect(answer.citations.length).toBeGreaterThan(0);
      expect((await ai.ask({ question: query })).card).toEqual(answer);
    },
  );
  it("does not turn an ambiguous or unsupported query into a determination", async () => {
    for (const question of [
      "bhxh",
      "nghi ko luong 14 ngay",
      "cho em hỏi có được ko",
      "thời tiết hôm nay",
      "mua ô tô bhxh",
    ]) {
      const { answer } = await setup().lookup(question);
      expect(answer.citations, question).toHaveLength(0);
      expect(answer.needsHrReview).toBe(true);
    }
  });
  it("offers both insurance questions even with extra conversational wording", async () => {
    const { lookup } = setup();
    const { answer } = await lookup(
      "mình xin nghỉ không lương 1 tháng thì có phải đóng bảo hiểm ko",
    );
    expect(answer.citations).toHaveLength(0);
    expect(answer.suggestedFollowUpQuestions).toHaveLength(2);
    for (const suggestion of answer.suggestedFollowUpQuestions) {
      expect((await lookup(suggestion)).answer.matchedTitle).toBe(suggestion);
    }
  });
  it("does not surface sample content even when approved", async () => {
    const { lookup, searchApproved } = setup();
    searchApproved.mockResolvedValue([
      {
        id: "example",
        status: "APPROVED",
        question: "Đóng bảo hiểm mẫu thử",
        shortAnswer: "Dữ liệu mẫu",
        citations: [{ title: "Căn cứ pháp luật (mẫu seed)" }],
      },
    ]);
    expect(
      (await lookup("Đóng bảo hiểm mẫu thử")).hits.some(
        (h) => h.id === "example",
      ),
    ).toBe(false);
  });
  it("keeps incomplete sources as links only", async () => {
    const faq = CURATED_FAQS.find((f) => f.answer.endsWith("…"))!;
    const { answer, hits } = await setup().lookup(faq.question);
    expect(hits[0].referenceOnly).toBe(true);
    expect(hits[0].href).toBe(faq.citations[0].sourceUrl);
    expect(answer.citations).toHaveLength(0);
    expect(answer.shortAnswer).not.toContain(faq.answer);
  });
  it("keeps category filtering in both suggestions and answers", async () => {
    const { lookup, search } = setup();
    const { hits, answer } = await lookup("nghi ko luong 14 ngay", "bhyt");
    expect(answer.relatedFaqSlug).toBe("official-bhyt-nghi-khong-luong");
    expect(search).not.toHaveBeenCalled();
    expect(hits.every((h) => h.categorySlug === "bhyt")).toBe(true);
    expect(
      answer.suggestedFollowUpQuestions.every((q) =>
        CURATED_FAQS.some((f) => f.question === q && f.categorySlug === "bhyt"),
      ),
    ).toBe(true);
  });
  it("keeps mobile links relative or HTTP(S)", () => {
    expect(publicSource("/hoi-dap/bhxh")).toBe("/hoi-dap/bhxh");
    expect(publicSource("javascript:alert(1)")).toBeUndefined();
    expect(publicSource("//example.org")).toBeUndefined();
  });
});
