"use client";
import { containsPrivateValue } from "@/lib/ai/sensitivity";

import { Button } from "@/components/ui/button";
import {
  QuestionInput,
  type Suggestion,
} from "@/components/portal/question-input";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function HomeHeroSearch({ suggestions }: { suggestions: Suggestion[] }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  function submit(question: string) {
    const q = question.trim();
    if (q.length < 2 || containsPrivateValue(q)) return setError(true);
    router.push("/search?q=" + encodeURIComponent(q));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(value);
      }}
      className="rounded-2xl border bg-card p-2 shadow-md sm:p-3"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <QuestionInput
          label="Ô tìm kiếm trang chủ"
          value={value}
          onChange={(q) => {
            setValue(q);
            setError(false);
          }}
          onPick={submit}
          suggestions={suggestions}
        />
        <Button
          type="submit"
          variant="cta"
          size="touch"
          className="w-full shrink-0 sm:w-auto"
        >
          Tra cứu
        </Button>
      </div>
      {error && (
        <p role="alert" className="px-2 pt-2 text-sm text-destructive">
          {value.trim().length < 2
            ? "Bạn nhập ít nhất 2 ký tự nhé."
            : "Hãy bỏ thông tin cá nhân trước khi tìm hoặc liên hệ trực tiếp với nhân sự."}
        </p>
      )}
    </form>
  );
}
