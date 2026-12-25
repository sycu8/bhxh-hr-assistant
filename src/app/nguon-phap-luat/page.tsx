import { policyReferences } from "@/lib/faq/policy-directory";
import Link from "next/link";
import { EmployeeJourney } from "@/components/portal/employee-journey";
import { PolicyDirectory } from "@/components/faq/PolicyDirectory";

export const metadata = {
  title: "Tra cứu nguồn pháp luật về thuế, bảo hiểm và lao động",
  description: "Tìm luật, nghị định, thông tư và hướng dẫn theo số hiệu hoặc tình huống.",
};

export default function LegalSourceIndexPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end">
        <div>
          <h1 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Nguồn pháp luật và hướng dẫn
          </h1>
          <p className="mt-2 max-w-prose text-pretty text-sm leading-relaxed text-muted-foreground">
            Tìm theo số hiệu, điều luật hoặc tình huống như “nghỉ chuyển ca”. Mở mục hỏi đáp dưới mỗi nguồn để xem cách áp dụng.
            Bạn cũng có thể <Link className="font-medium text-accent underline" href="/hoi-dap">xem hỏi đáp theo tình huống</Link>.
          </p>
        </div>
        <EmployeeJourney current="evidence" compact />
      </header>
      <PolicyDirectory references={policyReferences()} />
    </div>
  );
}
