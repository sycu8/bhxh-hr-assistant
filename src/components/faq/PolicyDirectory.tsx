"use client";

import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { sources } from "@/lib/data/policy-sources";
import { normalizeSearch } from "@/lib/faq/search-text";

const catalog = Object.values(sources).map((item) => ({
  ...item,
  text: normalizeSearch([item.group, item.title, item.topics].join(" ")),
}));
const groups = [...new Set(catalog.map((item) => item.group))];

export function PolicyDirectory() {
  const [filter, setFilter] = useState("");
  const [group, setGroup] = useState("");
  const terms = normalizeSearch(filter).split(" ").filter(Boolean);
  const matches = catalog.filter((item) =>
    (!group || group === item.group) && terms.every((term) => item.text.includes(term)),
  );

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-12 min-w-0 grow items-center gap-2 rounded-xl border bg-card px-3 focus-within:ring-2 focus-within:ring-primary">
          <Search size={18} aria-hidden />
          <input type="search" aria-label="Tìm văn bản" value={filter}
            placeholder="Tên, số hiệu hoặc từ khóa"
            onChange={(event) => setFilter(event.target.value)}
            className="min-w-0 flex-1 bg-transparent outline-none" />
        </label>
        <select aria-label="Chủ đề văn bản" value={group} onChange={(event) => setGroup(event.target.value)}
          className="h-12 w-full rounded-xl border bg-card px-3 text-sm sm:w-auto">
          <option value="">Tất cả chủ đề</option>
          {groups.map((g) => <option key={g}>{g}</option>)}
        </select>
        {(filter || group) && <button className="text-sm font-medium text-accent underline" onClick={() => { setGroup(""); setFilter(""); }}>Xóa lọc</button>}
      </div>
      <p role="status" className="my-4 text-sm text-muted-foreground">
        {matches.length ? matches.length + " nguồn" : "Không tìm thấy văn bản. Hãy thử số hiệu ngắn hơn hoặc xóa bộ lọc."}
      </p>
      {groups.map((g) => {
        const rows = matches.filter((item) => item.group === g);
        if (!rows.length) return null;
        return (
          <section key={g} className="mb-8">
            <h2 className="mb-3 text-lg font-semibold">{g}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {rows.map(({ title, topics, sourceUrl }) => (
                <li key={sourceUrl} className="min-w-0">
                  <a href={sourceUrl} target="_blank" rel="noreferrer"
                    className="block h-full rounded-xl border bg-card p-4 hover:border-primary focus-visible:ring-2">
                    <span className="flex items-start justify-between gap-2 font-semibold text-accent">
                      {title}<ArrowUpRight aria-hidden className="shrink-0" size={18} />
                    </span>
                    <span className="my-1.5 block text-sm">{topics}</span>
                    <span className="text-xs text-muted-foreground">
                      {sourceUrl.startsWith("/") ? "BHXH Việt Nam" : new URL(sourceUrl).hostname}
                      {sourceUrl.endsWith(".pdf") && " · PDF"}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
