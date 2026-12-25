"use client";

import { useId, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { relevance, searchFields, searchQuery } from "@/lib/faq/search-text";

export type Suggestion = {
  question: string;
  categorySlug: string;
  keywords: string[];
};

export function QuestionInput({
  value,
  onChange,
  onPick,
  label,
  suggestions,
  category,
}: {
  value: string;
  onChange: (value: string) => void;
  onPick: (question: string) => void;
  label: string;
  suggestions: Suggestion[];
  category?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const query = searchQuery(value);
  const options =
    open && query.phrase.length >= 2
      ? suggestions
          .filter((s) => !category || s.categorySlug === category)
          .map((s) => ({
            ...s,
            score: relevance(
              query,
              searchFields(s.question, "", [...s.keywords, s.categorySlug]),
            ),
          }))
          .filter((s) => s.score >= 0.45 && s.question !== value)
          .sort((a, b) => b.score - a.score)
          .slice(0, 4)
      : [];

  function select(question: string) {
    setOpen(false);
    setActive(-1);
    onPick(question);
  }

  return (
    <div className="relative min-w-0 flex-1">
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3 top-4 h-4 w-4 text-muted-foreground"
      />
      <Input
        role="combobox"
        aria-label={label}
        autoComplete="off"
        enterKeyHint="search"
        aria-autocomplete="list"
        aria-expanded={!!options.length}
        aria-controls={id}
        aria-activedescendant={options[active] ? id + active : undefined}
        maxLength={2000}
        value={value}
        placeholder="Ví dụ: Thử việc có đóng BHXH không?"
        className="h-12 rounded-xl px-10 text-base"
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          setActive(-1);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") {
            setOpen(false);
            setActive(-1);
          }
          if (
            options.length &&
            (e.key === "ArrowDown" || e.key === "ArrowUp")
          ) {
            e.preventDefault();
            setActive(
              e.key === "ArrowDown"
                ? (active + 1) % options.length
                : active <= 0
                  ? options.length - 1
                  : active - 1,
            );
          }
          if (e.key === "Enter") {
            setOpen(false);
            if (options[active]) {
              e.preventDefault();
              select(options[active].question);
            }
          }
        }}
      />
      {value && (
        <button
          type="button"
          className="absolute right-0 top-0 grid h-12 w-10 place-items-center text-muted-foreground"
          aria-label="Xóa câu hỏi"
          onClick={(e) => {
            onChange("");
            e.currentTarget.parentElement?.querySelector("input")?.focus();
          }}
        >
          <X size={16} />
        </button>
      )}
      <ul
        id={id}
        role="listbox"
        aria-label="Câu hỏi gợi ý"
        hidden={!options.length}
        className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-xl border bg-card shadow-lg"
      >
        {options.map((option, i) => (
          <li
            id={id + i}
            role="option"
            aria-selected={active === i}
            key={option.question}
            className="cursor-pointer border-b px-4 py-3 text-sm leading-relaxed last:border-0 hover:bg-sky-50 aria-selected:bg-sky-100"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => select(option.question)}
          >
            {option.question}
          </li>
        ))}
      </ul>
    </div>
  );
}
