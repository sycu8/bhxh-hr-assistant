import { AiAnswerService } from "@/lib/services/ai-answer.service";
import { SearchService } from "@/lib/services/search.service";

// Only published FAQ content. No network, history, or employee data.
export function catalogLookup(semantic?: import("@/lib/vector/faq-semantic").SemanticSearch) {
  const aiAnswerService = new AiAnswerService(
    { searchApproved: async () => [] },
    { findByIds: async () => [], listApprovedForRetrieval: async () => [] },
    { search: async () => [] },
    semantic,
  );
  return {
    aiAnswerService,
    searchService: new SearchService(aiAnswerService),
    questionLogRepo: null,
  };
}
