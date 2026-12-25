import { foldText, searchQuery, searchTerms } from "@/lib/faq/search-text";
import type { FaqWithCitations, IFaqReadRepository } from "./contracts";
import type { PgDb } from "@/lib/db/pg";

// PostgreSQL translate keeps this portable without requiring the unaccent extension.
const vietnamese = "àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ";

type CitationJson = {
  id: string;
  faqId: string | null;
  documentId: string | null;
  documentChunkId: string | null;
  title: string;
  sourceUrl: string | null;
  legalArticle: string | null;
  legalClause: string | null;
  effectiveDate: string | Date | null;
};

export class FaqRepository implements IFaqReadRepository {
  constructor(private readonly db: PgDb) {}

  async searchApproved(params: {
    query: string;
    categorySlug?: string;
    take: number;
  }): Promise<FaqWithCitations[]> {
    const q = foldText(params.query);
    const terms = [...new Set([...searchQuery(params.query).terms, ...searchTerms(q)])].slice(0, 12);
    if (!terms.length) return [];
    const take = params.take;

    const rows = await this.db.query<{
      id: string;
      question: string;
      shortAnswer: string;
      detailedAnswer: string | null;
      categoryId: string | null;
      status: string;
      employeeGroup: string | null;
      confidenceLevel: string;
      createdAt: string;
      updatedAt: string;
      category_slug: string | null;
      category_name: string | null;
      citations: CitationJson[];
    }>(
      `
      select
        f.id,
        f.question,
        f."shortAnswer",
        f."detailedAnswer",
        f."categoryId",
        f.status,
        f."employeeGroup",
        f."confidenceLevel",
        f."createdAt",
        f."updatedAt",
        c.slug as category_slug,
        c.name as category_name,
        coalesce(
          json_agg(
            json_build_object(
              'id', ct.id,
              'faqId', ct."faqId",
              'documentId', ct."documentId",
              'documentChunkId', ct."documentChunkId",
              'title', ct.title,
              'sourceUrl', ct."sourceUrl",
              'legalArticle', ct."legalArticle",
              'legalClause', ct."legalClause",
              'effectiveDate', ct."effectiveDate"
            )
          ) filter (where ct.id is not null),
          '[]'::json
        ) as citations
      from (
        select source.*,
          case when trim(folded.title) = $1 then 100 else 0 end +
          (select count(*) from unnest($4::text[]) as word
             where word = any(string_to_array(folded.title, ' '))) as matches
        from "FAQ" source
        cross join lateral (
          select regexp_replace(translate(lower(source.question), $5, $6), '[^a-z0-9]+', ' ', 'g') as title
        ) folded
        where source.status = 'APPROVED'
          and exists (select 1 from "Citation" c where c."faqId" = source.id)
          and ($2::text is null or source."categoryId" in (select id from "Category" where slug = $2))
          and (string_to_array(folded.title, ' ') && $4::text[]
            or position($1 in translate(lower(source."shortAnswer"), $5, $6)) > 0)
        order by matches desc, source."updatedAt" desc
        limit $3
      ) f
      left join "Category" c on c.id = f."categoryId"
      left join "Citation" ct on ct."faqId" = f.id
      group by f.id, f.question, f."shortAnswer", f."detailedAnswer", f."categoryId",
        f.status, f."employeeGroup", f."confidenceLevel", f."createdAt", f."updatedAt",
        f.matches, c.slug, c.name
      order by f.matches desc, f."updatedAt" desc
      `,
      [q, params.categorySlug ?? null, take, terms, vietnamese, foldText(vietnamese)],
    );

    return rows.rows.map((r) => ({
      id: r.id,
      question: r.question,
      shortAnswer: r.shortAnswer,
      detailedAnswer: r.detailedAnswer,
      categoryId: r.categoryId,
      status: r.status as FaqWithCitations["status"],
      employeeGroup: r.employeeGroup as FaqWithCitations["employeeGroup"],
      confidenceLevel: r.confidenceLevel as FaqWithCitations["confidenceLevel"],
      createdAt: new Date(r.createdAt),
      updatedAt: new Date(r.updatedAt),
      citations: (r.citations ?? []).map((c) => ({
        ...c,
        effectiveDate: c.effectiveDate ? new Date(c.effectiveDate) : null,
      })),
      category:
        r.category_slug && r.category_name
          ? { slug: r.category_slug, name: r.category_name }
          : null,
    })) as unknown as FaqWithCitations[];
  }
}
