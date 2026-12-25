import type { IDocumentChunkReadRepository } from "@/lib/repositories/contracts";
import type {
  VectorSearchHit,
  VectorSearchProvider,
} from "./vector-search.types";
import { searchFields, searchQuery, relevance } from "@/lib/faq/search-text";

export class MockLexicalVectorSearchProvider implements VectorSearchProvider {
  constructor(
    private readonly chunks: IDocumentChunkReadRepository,
    private readonly poolSize = 400,
  ) {}

  async search(
    query: string,
    options?: { limit?: number },
  ): Promise<VectorSearchHit[]> {
    const q = searchQuery(query);
    if (!q.terms.length) return [];
    const pool = await this.chunks.listApprovedForRetrieval({
      take: this.poolSize,
    });
    return pool
      .map((row) => ({
        chunkId: row.id,
        score: Math.min(
          0.76,
          relevance(q, searchFields(row.document.title, "", [row.content])),
        ),
      }))
      .filter((hit) => hit.score >= 0.45)
      .sort((a, b) => b.score - a.score)
      .slice(0, options?.limit ?? 8);
  }
}
