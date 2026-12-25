import { foldText } from "@/lib/faq/search-text";

const SENSITIVE_PATTERNS =
  /\b(cccd|cmnd|mst|ma so thue|luong cua toi|hop dong cua toi|stk|so tai khoan|dinh danh|\d{9,})\b/;

export function questionLikelyNeedsHrContext(question: string): boolean {
  return (
    SENSITIVE_PATTERNS.test(foldText(question)) ||
    containsPrivateValue(question)
  );
}

export function containsPrivateValue(question: string) {
  return /(?:\d[.\s-]?){9,}|\S+@\S+\.\S+/.test(question);
}
