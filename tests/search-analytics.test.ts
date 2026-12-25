import { describe, expect, it, vi, beforeEach } from "vitest";

const createMock = vi.fn();

vi.mock("@/lib/db/prisma", () => ({
  getDb: () => ({
    questionLog: { create: createMock },
  }),
}));

describe("logSearchQuery", () => {
  beforeEach(() => {
    createMock.mockReset();
    createMock.mockResolvedValue({ id: "log-1" });
  });

  it("marks no-result when empty hits and no answer", async () => {
    const { logSearchQuery } = await import("@/lib/services/search-analytics.service");
    await logSearchQuery({
      question: "xyz unknown topic",
      resultCount: 0,
      hasAnswer: false,
    });
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ noResult: true, resultCount: 0 }),
      }),
    );
  });

  it("preserves the lookup if the history write fails", async () => {
    const { recordLookup } = await import("@/lib/services/search-analytics.service");
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    createMock.mockRejectedValueOnce(new Error("unavailable"));
    try {
      await expect(recordLookup({
        query: "ho so thai san",
        hits: [],
        answer: {
          shortAnswer: "Hỏi thêm",
          detailedAnswer: "",
          confidenceLevel: "LOW",
          needsHrReview: true,
          citations: [],
          warnings: [],
          suggestedFollowUpQuestions: [],
        },
      })).resolves.toBeUndefined();
      expect(createMock).toHaveBeenCalledOnce();
      expect(warning).toHaveBeenCalledWith("[search/log] Could not save lookup");
    } finally {
      warning.mockRestore();
    }
  });
});
