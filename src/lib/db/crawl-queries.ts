import { getDb } from "@/lib/db/prisma";
import { isDisallowedCrawlDomain } from "@/lib/crawl/allowed-sources";
import {
  applyPublishedLegalHygiene,
  buildCuratedReplacementCorpus,
} from "@/lib/crawl/bhxh-published-legal-hygiene";
import { CACHE_KEYS, legalDetailCacheKey } from "@/lib/cloudflare/cache-keys";
import {
  ADMIN_QUEUE_CACHE_TTL_SEC,
  LEGAL_DETAIL_CACHE_TTL_SEC,
  PUBLIC_CACHE_TTL_SEC,
  withKvJsonCache,
} from "@/lib/cloudflare/kv-json-cache";
import { CURATED_LEGAL_UPDATES } from "@/lib/data/curated-legal-updates";
import staticBhxhLegalUpdates from "@/lib/data/bhxh-published-legal-updates.json";
import { compareByIssuanceDesc } from "@/lib/legal-updates/list-utils";
import { isDatabaseConfigured } from "@/lib/db/database-configured";
import {
  cleanBhxhLegalBody,
  summarizeLegalDocumentText,
} from "@/lib/text/bhxh-content";

export type CrawlAdminItemRow = {
  id: string;
  title: string;
  url: string;
  summary: string | null;
  status: string;
  legalDocumentType: string | null;
  documentNumber: string | null;
  detectedKeywords: string[];
  detectedTopics: string[];
  crawledAt: Date;
  sourceName: string;
};

/** Số mục tối đa hiển thị trong hàng chờ admin (hỗ trợ duyệt hàng loạt). */
export const ADMIN_CRAWL_QUEUE_LIMIT = 50;

export type CrawlSourceAdminRow = {
  id: string;
  name: string;
  baseUrl: string;
  domain: string;
  sourceType: string;
  trustLevel: string;
  active: boolean;
  crawlFrequency: string;
  lastCrawledAt: Date | null;
};

export type CrawlKeywordAdminRow = {
  id: string;
  keyword: string;
  active: boolean;
  categoryName: string | null;
};

export type PublishedLegalUpdateRow = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  sourceUrl: string;
  sourceName: string;
  legalDocumentType: string | null;
  documentNumber: string | null;
  issuedDate: Date | null;
  effectiveDate: Date | null;
  impactLevel: string;
  affectedGroups: string[];
  hrActionRequired: boolean;
  hrActionSummary: string | null;
  publishedAt: Date | null;
};

export type PublishedLegalUpdateDetailRow = PublishedLegalUpdateRow & {
  body: string;
};

function jsonArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

function cleanPublishedSummary(
  summary: string | null,
  title: string,
  body?: string | null,
): string | null {
  if (!summary && !body) return summary;
  const source = body?.trim() || summary?.trim() || "";
  if (!source) return summary;
  return summarizeLegalDocumentText(source, title);
}

function cleanPublishedBody(body: string | null): string {
  if (!body?.trim()) return body ?? "";
  return cleanBhxhLegalBody(body);
}

type CrawlAdminDataJson = {
  metrics: {
    pendingReview: number;
    approved: number;
    rejected: number;
    publishedLegalUpdates: number;
  };
  items: Array<
    Omit<CrawlAdminItemRow, "crawledAt"> & { crawledAt: string }
  >;
  sources: CrawlSourceAdminJson[];
  keywords: CrawlKeywordAdminRow[];
};

type CrawlSourceAdminJson = Omit<CrawlSourceAdminRow, "lastCrawledAt"> & {
  lastCrawledAt: string | null;
};

async function loadLegalCrawlerAdminDataFromDb() {
  if (!isDatabaseConfigured()) {
    throw new Error("DATABASE_NOT_CONFIGURED");
  }
  const db = getDb();
  const [items, sources, keywords, statusGroups, publishedLegalUpdates] =
    await Promise.all([
      db.crawlItem.findMany({
        where: { status: { in: ["NEW", "PENDING_REVIEW"] } },
        orderBy: { crawledAt: "desc" },
        take: ADMIN_CRAWL_QUEUE_LIMIT,
        select: {
          id: true,
          title: true,
          url: true,
          summary: true,
          status: true,
          legalDocumentType: true,
          documentNumber: true,
          detectedKeywords: true,
          detectedTopics: true,
          crawledAt: true,
          source: { select: { name: true } },
        },
      }),
      db.crawlSource.findMany({
        orderBy: [{ active: "desc" }, { name: "asc" }],
      }),
      db.crawlKeyword.findMany({
        orderBy: [{ active: "desc" }, { keyword: "asc" }],
        include: { category: { select: { name: true } } },
      }),
      db.crawlItem.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      db.legalUpdate.count({ where: { status: "PUBLISHED" } }),
    ]);

  const statusCount = new Map(
    statusGroups.map((row) => [row.status, row._count._all]),
  );
  const pendingReview =
    (statusCount.get("NEW") ?? 0) + (statusCount.get("PENDING_REVIEW") ?? 0);

  return {
    metrics: {
      pendingReview,
      approved: statusCount.get("APPROVED") ?? 0,
      rejected: statusCount.get("REJECTED") ?? 0,
      publishedLegalUpdates,
    },
    items: items.map((item) => ({
      id: item.id,
      title: item.title,
      url: item.url,
      summary: item.summary,
      status: item.status,
      legalDocumentType: item.legalDocumentType,
      documentNumber: item.documentNumber,
      detectedKeywords: jsonArray(item.detectedKeywords),
      detectedTopics: jsonArray(item.detectedTopics),
      crawledAt: item.crawledAt,
      sourceName: item.source.name,
    })) satisfies CrawlAdminItemRow[],
    sources: sources
      .filter((source) => !isDisallowedCrawlDomain(source.domain))
      .map((source) => ({
        id: source.id,
        name: source.name,
        baseUrl: source.baseUrl,
        domain: source.domain,
        sourceType: source.sourceType,
        trustLevel: source.trustLevel,
        active: source.active,
        crawlFrequency: source.crawlFrequency,
        lastCrawledAt: source.lastCrawledAt,
      })) satisfies CrawlSourceAdminRow[],
    keywords: keywords.map((keyword) => ({
      id: keyword.id,
      keyword: keyword.keyword,
      active: keyword.active,
      categoryName: keyword.category?.name ?? null,
    })) satisfies CrawlKeywordAdminRow[],
  };
}

export async function getLegalCrawlerAdminData() {
  try {
    const boxed = await withKvJsonCache<CrawlAdminDataJson>(
      CACHE_KEYS.adminCrawlerQueue,
      ADMIN_QUEUE_CACHE_TTL_SEC,
      async () => {
        const data = await loadLegalCrawlerAdminDataFromDb();
        return {
          metrics: data.metrics,
          items: data.items.map((item) => ({
            ...item,
            crawledAt: item.crawledAt.toISOString(),
          })),
          sources: data.sources.map((source) => ({
            ...source,
            lastCrawledAt: source.lastCrawledAt?.toISOString() ?? null,
          })) satisfies CrawlSourceAdminJson[],
          keywords: data.keywords,
        };
      },
    );
    return {
      metrics: boxed.metrics,
      items: boxed.items.map((item) => ({
        ...item,
        crawledAt: new Date(item.crawledAt),
      })) satisfies CrawlAdminItemRow[],
      sources: boxed.sources.map((source) => ({
        ...source,
        lastCrawledAt: source.lastCrawledAt
          ? new Date(source.lastCrawledAt)
          : null,
      })) satisfies CrawlSourceAdminRow[],
      keywords: boxed.keywords satisfies CrawlKeywordAdminRow[],
    };
  } catch {
    return {
      metrics: {
        pendingReview: 0,
        approved: 0,
        rejected: 0,
        publishedLegalUpdates: 0,
      },
      items: [] as CrawlAdminItemRow[],
      sources: [] as CrawlSourceAdminRow[],
      keywords: [] as CrawlKeywordAdminRow[],
    };
  }
}

type PublishedLegalJsonRow = Omit<
  PublishedLegalUpdateRow,
  "publishedAt" | "effectiveDate" | "issuedDate"
> & {
  publishedAt: string | null;
  issuedDate?: string | null;
  effectiveDate: string | null;
};

type StaticPublishedLegalUpdateRow = PublishedLegalJsonRow & {
  body: string;
};

const curatedPublishedRows = CURATED_LEGAL_UPDATES as StaticPublishedLegalUpdateRow[];

const hygieneResult = applyPublishedLegalHygiene(
  staticBhxhLegalUpdates as StaticPublishedLegalUpdateRow[],
  { replacementCorpus: buildCuratedReplacementCorpus(CURATED_LEGAL_UPDATES) },
);

const staticPublishedRows = [
  ...curatedPublishedRows,
  ...hygieneResult.kept.filter(
    (row) => !curatedPublishedRows.some((c) => c.slug === row.slug),
  ),
];

function publishedToJson(rows: PublishedLegalUpdateRow[]): PublishedLegalJsonRow[] {
  return rows.map((r) => ({
    ...r,
    publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
    issuedDate: r.issuedDate ? r.issuedDate.toISOString() : null,
    effectiveDate: r.effectiveDate ? r.effectiveDate.toISOString() : null,
  }));
}

function publishedFromJson(rows: PublishedLegalJsonRow[]): PublishedLegalUpdateRow[] {
  return rows.map((r) => {
    const effectiveDate = r.effectiveDate ? new Date(r.effectiveDate) : null;
    const issuedDate = r.issuedDate
      ? new Date(r.issuedDate)
      : effectiveDate;
    return {
      ...r,
      publishedAt: r.publishedAt ? new Date(r.publishedAt) : null,
      issuedDate,
      effectiveDate,
    };
  });
}

async function loadPublishedLegalUpdatesFromDb(): Promise<PublishedLegalUpdateRow[]> {
  if (!isDatabaseConfigured()) return [];
  const db = getDb();
  try {
    const rows = await db.legalUpdate.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
    });
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      summary: cleanPublishedSummary(row.summary, row.title, row.body),
      sourceUrl: row.sourceUrl,
      sourceName: row.sourceName,
      legalDocumentType: row.legalDocumentType,
      documentNumber: row.documentNumber,
      issuedDate: row.issuedDate,
      effectiveDate: row.effectiveDate,
      impactLevel: row.impactLevel,
      affectedGroups: jsonArray(row.affectedGroups),
      hrActionRequired: row.hrActionRequired,
      hrActionSummary: row.hrActionSummary,
      publishedAt: row.publishedAt,
    }));
  } catch {
    return [];
  }
}

function loadStaticPublishedLegalUpdates(): PublishedLegalUpdateRow[] {
  return publishedFromJson(staticPublishedRows).map((row) => {
    const staticRow = staticPublishedRows.find((item) => item.id === row.id);
    return {
      ...row,
      summary: cleanPublishedSummary(row.summary, row.title, staticRow?.body),
    };
  });
}

let cachedStaticPublishedList: PublishedLegalUpdateRow[] | null = null;

function getCachedStaticPublishedLegalUpdates(): PublishedLegalUpdateRow[] {
  if (!cachedStaticPublishedList) {
    cachedStaticPublishedList = loadStaticPublishedLegalUpdates().sort(
      compareByIssuanceDesc,
    );
  }
  return cachedStaticPublishedList;
}

function loadStaticPublishedLegalUpdateDetailBySlug(
  slug: string,
): PublishedLegalUpdateDetailRow | null {
  const row = staticPublishedRows.find((item) => item.slug === slug);
  if (!row) return null;
  return {
    ...publishedFromJson([row])[0],
    summary: cleanPublishedSummary(row.summary, row.title, row.body),
    body: cleanPublishedBody(row.body),
  };
}

export async function getPublishedLegalUpdates(): Promise<
  PublishedLegalUpdateRow[]
> {
  if (!isDatabaseConfigured()) {
    return getCachedStaticPublishedLegalUpdates();
  }
  const boxed = await withKvJsonCache(
    CACHE_KEYS.legalPublished50,
    PUBLIC_CACHE_TTL_SEC,
    async () => {
      const dbRows = await loadPublishedLegalUpdatesFromDb();
      return publishedToJson(
        dbRows.length > 0 ? dbRows : loadStaticPublishedLegalUpdates(),
      );
    },
  );
  // Keep the same reviewed documents on database and static deployments.
  const curated = publishedFromJson(curatedPublishedRows);
  const slugs = new Set(curated.map(row => row.slug));
  return [...curated, ...publishedFromJson(boxed).filter(row => !slugs.has(row.slug))]
    .sort(compareByIssuanceDesc);
}

export async function getPublishedLegalUpdateBySlug(
  slug: string,
): Promise<PublishedLegalUpdateRow | null> {
  if (!isDatabaseConfigured() || curatedPublishedRows.some(row => row.slug === slug)) {
    const staticRow = loadStaticPublishedLegalUpdateDetailBySlug(slug);
    if (!staticRow) return null;
    const { body: _body, ...meta } = staticRow;
    return meta;
  }
  const db = getDb();
  try {
    const row = await db.legalUpdate.findFirst({
      where: { status: "PUBLISHED", slug },
    });
    if (!row) return loadStaticPublishedLegalUpdateDetailBySlug(slug);
    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      summary: row.summary,
      sourceUrl: row.sourceUrl,
      sourceName: row.sourceName,
      legalDocumentType: row.legalDocumentType,
      documentNumber: row.documentNumber,
      issuedDate: row.issuedDate,
      effectiveDate: row.effectiveDate,
      impactLevel: row.impactLevel,
      affectedGroups: jsonArray(row.affectedGroups),
      hrActionRequired: row.hrActionRequired,
      hrActionSummary: row.hrActionSummary,
      publishedAt: row.publishedAt,
    };
  } catch {
    return loadStaticPublishedLegalUpdateDetailBySlug(slug);
  }
}

export async function getPublishedLegalUpdateDetailBySlug(
  slug: string,
): Promise<PublishedLegalUpdateDetailRow | null> {
  if (!isDatabaseConfigured() || curatedPublishedRows.some(row => row.slug === slug)) {
    return loadStaticPublishedLegalUpdateDetailBySlug(slug);
  }
  const boxed = await withKvJsonCache<
    (PublishedLegalJsonRow & { body: string }) | null
  >(
    legalDetailCacheKey(slug),
    LEGAL_DETAIL_CACHE_TTL_SEC,
    async () => {
      const db = getDb();
      try {
        const row = await db.legalUpdate.findFirst({
          where: { status: "PUBLISHED", slug },
        });
        if (!row) {
          const staticRow = loadStaticPublishedLegalUpdateDetailBySlug(slug);
          if (!staticRow) return null;
          return {
            ...publishedToJson([staticRow])[0],
            body: staticRow.body,
          };
        }
        return {
          id: row.id,
          title: row.title,
          slug: row.slug,
          summary: cleanPublishedSummary(row.summary, row.title, row.body),
          sourceUrl: row.sourceUrl,
          sourceName: row.sourceName,
          legalDocumentType: row.legalDocumentType,
          documentNumber: row.documentNumber,
          issuedDate: row.issuedDate?.toISOString() ?? null,
          effectiveDate: row.effectiveDate?.toISOString() ?? null,
          impactLevel: row.impactLevel,
          affectedGroups: jsonArray(row.affectedGroups),
          hrActionRequired: row.hrActionRequired,
          hrActionSummary: row.hrActionSummary,
          publishedAt: row.publishedAt?.toISOString() ?? null,
          body: cleanPublishedBody(row.body),
        };
      } catch {
        const staticRow = loadStaticPublishedLegalUpdateDetailBySlug(slug);
        if (!staticRow) return null;
        return {
          ...publishedToJson([staticRow])[0],
          body: staticRow.body,
        };
      }
    },
  );
  if (!boxed) return null;
  const [row] = publishedFromJson([boxed]);
  return {
    ...row,
    body: boxed.body,
  };
}
