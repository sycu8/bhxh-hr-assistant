import { suggestions } from "@/lib/faq/suggestions";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { HomeHeroSearch } from "@/components/home/home-hero-search";
import { EmployeeJourney } from "@/components/portal/employee-journey";
import { Button } from "@/components/ui/button";
import { HOME_SUGGESTED_QUESTIONS } from "@/lib/copy/home-marketing";

export function MarketingHeroSection() {
  return (
    <section className="relative border-b border-sky-100 bg-[linear-gradient(180deg,#f7fbff_0%,#eef6ff_58%,hsl(var(--background))_100%)]">
      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:pb-20">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-900">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Bảo hiểm và nhân sự
            </p>
            <h1 className="mt-4 max-w-3xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[3rem] lg:leading-[1.08]">
              Cổng nhân viên FPT Telecom
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              Bạn có thể hỏi về BHXH, BHYT và BHTN ngay tại đây. Để xem phiếu
              lương, đăng ký nghỉ phép hoặc kiểm tra hồ sơ, hãy đăng nhập Cổng
              HR.
            </p>

            <div className="mt-7 max-w-3xl">
              <HomeHeroSearch suggestions={suggestions} />
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {HOME_SUGGESTED_QUESTIONS.map((q) => (
                <Link
                  key={q}
                  href={`/search?q=${encodeURIComponent(q)}`}
                  className="rounded-full border border-sky-200/80 bg-white/90 px-3 py-1.5 text-left text-xs font-medium leading-snug text-sky-950 shadow-sm transition hover:border-sky-300 hover:bg-white sm:text-sm"
                >
                  {q}
                </Link>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-stretch">
              <Button
                asChild
                variant="cta"
                size="touch"
                className="w-full sm:flex-1"
              >
                <Link href="/login">
                  Vào Cổng HR
                  <ArrowRight className="h-5 w-5" aria-hidden />
                </Link>
              </Button>
              <Button
                asChild
                variant="ctaSecondary"
                size="touch"
                className="w-full sm:flex-1"
              >
                <Link href="/search">Tra cứu bảo hiểm</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="touch"
                className="w-full border-sky-200 bg-white/90 sm:w-auto"
              >
                <Link href="/bao-hiem">Khu vực BHXH</Link>
              </Button>
            </div>
          </div>

          <aside className="rounded-3xl border border-sky-100 bg-white/90 p-5 shadow-xl shadow-slate-950/10">
            <div className="flex items-start gap-3 rounded-2xl bg-sky-50 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <MessageSquareText className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Tìm theo tình huống của bạn
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Thử gõ “nghi om” hoặc “hồ sơ thất nghiệp” rồi chọn câu hỏi phù
                  hợp. Nguồn tham khảo nằm ngay dưới câu trả lời.
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-start gap-3 rounded-2xl border border-sky-100 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-900">
                <BookOpenCheck className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Khi nào nên hỏi nhân sự?
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Nếu cần kiểm tra số tháng đã đóng hoặc mức hưởng của riêng
                  mình, bạn có thể gửi câu hỏi cho HR.
                </p>
              </div>
            </div>
          </aside>
        </div>

        <EmployeeJourney current="question" className="mt-8 sm:mt-10" />
      </div>
    </section>
  );
}
