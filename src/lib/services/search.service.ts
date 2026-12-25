import type { SearchResponseDto } from "@/lib/types/answer-card";
import type { AiAnswerService } from "./ai-answer.service";

export type SearchServiceInput = {
  query: string;
  employeeGroup?: string;
  categorySlug?: string;
  hitLimit: number;
};

export class SearchService {
  constructor(private readonly ai: AiAnswerService) {}

  async search({
    query,
    hitLimit,
    ...filters
  }: SearchServiceInput): Promise<SearchResponseDto> {
    const question = query.trim();
    const { card, hits } = await this.ai.lookup(
      { question, ...filters },
      hitLimit,
    );
    return { query: question, hits, answer: card };
  }
}
