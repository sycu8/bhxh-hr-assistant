import { filterPolicies, indexPolicies } from "@/lib/faq/policy-filter";
import { policyReferences } from "@/lib/faq/policy-directory";
import { publicSource } from "@/lib/faq/public-source";
import { describe, expect, it } from "vitest";
import { CURATED_FAQS, getCuratedFaqBySlug } from "@/lib/data/curated-faqs";
import { POLICY_FAQS } from "@/lib/data/policy-faqs";
import { sources } from "@/lib/data/policy-sources";
import { CURATED_LEGAL_UPDATES } from "@/lib/data/curated-legal-updates";
import { catalogLookup } from "@/lib/faq/catalog-lookup";
import { resolveFollowUp, topicOf } from "@/lib/faq/conversation";

const service = catalogLookup().searchService;
describe("Tra cứu chính sách", () => {
  it.each([
    ["gtgc nua nam", "giam-tru-nua-nam"],
    ["ong ba npt", "npt-ong-ba"],
    ["con rieng npt", "npt-con-rieng"],
    ["nghi om nua ngay", "om-nua-ngay"],
    ["nghi viec truoc sinh", "nghi-truoc-sinh"],
    ["di lam som sau sinh", "di-lam-som-sau-sinh"],
    ["bhyt gian doan", "bhyt-gian-doan"],
    ["bhtn 9 thang", "bhtn-chua-du-nam"],
    ["bhtn hoc phi", "bhtn-hoc-phi"],
    ["tien an hoc nghe", "bhtn-tien-an"],
    ["phat di tre", "phat-tien-di-tre"],
    ["khau tru luong", "khau-tru-luong"],
    ["nghi chuyen ca", "nghi-chuyen-ca"],
    ["bnn", "benh-nghe-nghiep"],
    ["gtgc 2025", "quyet-toan-thue-2025"],
    ["uy quyen dang ky npt", "uy-quyen-dang-ky-npt"],
    ["che do tu nguyen", "bhxh-tu-nguyen-quyen-loi"],
    ["han the bhyt tre em", "han-the-bhyt-tre-em"],
    ["han nop bhtn", "han-nop-bhtn"],
    ["nghi ngang thu viec", "nghi-thu-viec"],
    ["gtgc 2026", "nguoi-phu-thuoc-giam-tru"],
    ["giảm trừ gia cảnh 1 người phụ thuộc", "giam-tru-mot-nguoi"],
    ["gtgc 2 npt", "giam-tru-hai-nguoi"],
    ["có 3 người phụ thuộc", "tinh-giam-tru-npt"],
    ["bo me co luong huu co duoc giam tru", "cha-me-npt"],
    ["đăng ký NPT", "han-dang-ky-npt"],
    ["bhxh tu nguyen thai san", "thai-san-tu-nguyen"],
    ["nghi cham con om", "cham-con-om"],
    ["sinh con bhyt thanh toán bao nhiêu", "bhyt-sinh-con"],
    ["BHYT sinh mổ", "bhyt-sinh-con"],
    ["nộp hồ sơ BHTN bao lâu có tiền", "bhtn-ngay-bat-dau"],
    ["BHTN đóng 4 năm", "bhtn-48-thang"],
    ["tai nan tren duong di lam", "tai-nan-di-lam"],
    ["tien ot", "tien-tang-ca"],
    ["nghỉ phép năm", "phep-nam"],
    ["trợ cấp thôi việc", "tro-cap-thoi-viec"],
  ])("%s", async (query, slug) => {
    const { answer, hits } = await service.search({ query, hitLimit: 3 });
    expect(answer.relatedFaqSlug).toBe(slug);
    expect(hits[0].href).toBe("/hoi-dap/" + slug);
    expect(answer.citations.length).toBeGreaterThan(0);
  });

  it("maps each public question to its cited document and article", () => {
    const directory = policyReferences();
    expect(directory[sources.labour.sourceUrl]).toContainEqual(expect.objectContaining({
      slug: "nghi-chuyen-ca", article: "Điều 110",
    }));
    for (const faq of POLICY_FAQS) {
      for (const citation of faq.citations) {
        expect(directory[citation.sourceUrl].some((row) => row.slug === faq.slug)).toBe(true);
      }
    }
  });

  it("distinguishes cited articles from clauses, document numbers and dates", () => {
    const index = indexPolicies(policyReferences());
    const slugs = (query: string, group = "") =>
      filterPolicies(index, query, group).flatMap((item) => item.questions.map((row) => row.slug));
    expect(slugs("nghi chuyen ca")).toEqual(["nghi-chuyen-ca"]);
    expect(slugs("Điều 110")).toEqual(["nghi-chuyen-ca"]);
    expect(slugs("Điều 9")).toContain("bieu-thue-luy-tien");
    expect(slugs("dieu 129")).toContain("khau-tru-luong");
    expect(slugs("Điều 5")).not.toContain("om-nua-ngay");
    expect(slugs("Điều 18 lao động")).toEqual([]);
    expect(slugs("Điều 110", sources.health.group)).toEqual([]);
    expect(filterPolicies(index, "253/2026").map((s) => s.sourceUrl)).toEqual([sources.family.sourceUrl]);
  });

  it("resolves the next tax question without retaining personal data", () => {
    const topic = topicOf("GTGC");
    expect(resolveFollowUp("hạn đăng ký?", topic)).toBe(getCuratedFaqBySlug("han-dang-ky-npt")?.question);
    expect(resolveFollowUp("BHYT cấp cứu", topic)).toBe("BHYT cấp cứu");
  });

  it("keeps all edited answers discoverable and references navigable", async () => {
    for (const faq of POLICY_FAQS) {
      const { answer } = await service.search({ query: faq.question, hitLimit: 2 });
      expect(answer.relatedFaqSlug, faq.question).toBe(faq.slug);
    }
    for (const faq of CURATED_FAQS) {
      for (const slug of faq.relatedSlugs ?? []) expect(getCuratedFaqBySlug(slug)).toBeDefined();
    }
    const urls = [
      ...CURATED_FAQS.flatMap((faq) => faq.citations),
      ...CURATED_LEGAL_UPDATES,
      ...Object.values(sources),
    ].map((c) => c.sourceUrl);
    expect(publicSource("https://thuvienphapluat.vn/van-ban/Thue/")).toBeUndefined();
    expect(publicSource("https://molisa.gov.vn/")).toBeUndefined();
    for (const url of urls) {
      expect(publicSource(url)).toBe(url);
      expect(url).not.toMatch(/thuvienphapluat\.vn|molisa\.gov\.vn|tim-van-ban\.html/);
    }
  });
});
