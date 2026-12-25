import { getCuratedFaqBySlug } from "@/lib/data/curated-faqs";
import { normalizeSearch } from "./search-text";

export type Topic =
  "nguoi-phu-thuoc" | "thai-san" | "bhtn" | "om-dau" | "bhyt" | "bhxh" | "khong-luong";

const topics: Array<[Topic, RegExp]> = [
  ["nguoi-phu-thuoc", /\b(giam tru gia canh|nguoi phu thuoc|tncn)\b/],
  ["khong-luong", /\bkhong luong\b/],
  ["bhtn", /\b(bhtn|that nghiep)\b/],
  ["bhyt", /\bbhyt\b/],
  ["thai-san", /\b(thai san|sinh con|vo sinh|nghi de|mang thai)\b/],
  ["om-dau", /\b(nghi om|om dau)\b/],
  ["bhxh", /\bbhxh\b/],
];

export function topicOf(text: string, slug?: string | null): Topic | undefined {
  const phrase = normalizeSearch(text);
  if (phrase.includes("khong luong")) return "khong-luong";
  const category = slug && getCuratedFaqBySlug(slug)?.categorySlug;
  return (
    topics.find(([key]) => key === category)?.[0] ??
    topics.find(([, pattern]) => pattern.test(phrase))?.[0]
  );
}

// Use only a topic and the current message, never copy an earlier personal story.
export function resolveFollowUp(text: string, topic?: Topic) {
  const p = normalizeSearch(text);
  if (!topic || p.length > 120) return text;
  if (
    topic === "khong-luong" &&
    /^(con |vay )?(bhyt|bhxh)( thi sao| sao)?$/.test(p)
  ) {
    return (
      "Nghỉ không lương có đóng " +
      (p.includes("bhyt") ? "BHYT" : "BHXH") +
      " không?"
    );
  }
  if (
    topicOf(text) ||
    /\b(thu viec|huu|tai nan|nghi viec|mot lan|tuat|phu thuoc|hop dong|tu nguyen)\b/.test(
      p,
    )
  )
    return text;
  if (/\b\d+\b/.test(p)) return text;
  const intent = p
    .replace(
      /^(?:vay |the |con |thi |cho minh |cho em |em |minh |toi |can |phai |duoc |xin hoi )+/,
      "",
    )
    .replace(
      /(?: thi sao| the nao| la gi| nhu the nao| gi| nao| a| vay| nhi| khong| ko| nua)+$/,
      "",
    );
  const docs =
    /^(ho so|ho so gom|ho so gom nhung|ho so can|ho so can nhung|ho so bao gom|ho so bao gom nhung|chuan bi|chuan bi nhung|chuan bi ho so|nop ho so|nop o dau|nop tai dau|chuan bi nhung ho so|nhung ho so|giay to|can nop|nop|lam ho so)$/.test(
      intent,
    );
  const amount =
    /^(muc huong|muc huong bao nhieu|tien nhan duoc|nhan duoc bao nhieu|muc tro cap|tinh the nao|tinh sao|bao nhieu|bao nhieu tien|duoc bao nhieu|nhan bao nhieu|nhan bao nhieu tien|tien|tinh tien|huong bao nhieu|cach tinh|moi thang bao nhieu)$/.test(
      intent,
    );
  const eligible =
    /^(dieu kien|dieu kien huong|dong bao lau|dong may thang|dong bao nhieu thang|ai duoc huong)$/.test(
      intent,
    );
  let slug: string | undefined;
  if (topic === "nguoi-phu-thuoc") {
    if (docs || /^(han nop|han dang ky|thoi han)$/.test(intent)) slug = "han-dang-ky-npt";
    else if (amount) slug = "nguoi-phu-thuoc-giam-tru";
    else if (/^(bo me|cha me|ba me)$/.test(intent)) slug = "cha-me-npt";
    else if (/^(vo|chong)$/.test(intent)) slug = "vo-chong-npt";
    else if (eligible) slug = "thu-nhap-npt";
  } else if (topic === "thai-san") {
    if (docs && !p.includes("o dau") && !p.includes("tai dau"))
      slug = "ho-so-thai-san-sinh-con";
    else if (amount) slug = "muc-huong-thai-san";
    else if (eligible) slug = "dieu-kien-thai-san-sinh-con";
    else if (
      /^(chong|bo|ba|nguoi chong|chong em|chong toi|chong duoc nghi may ngay)$/.test(
        intent,
      )
    )
      slug = "chong-nghi-khi-vo-sinh";
    else if (
      /^(nghi bao lau|nghi may thang|nghi bao nhieu thang)$/.test(intent)
    )
      slug = "che-do-thai-san-tom-tat";
  } else if (topic === "bhtn") {
    if (docs) slug = "official-bhtn-ho-so";
    else if (
      amount ||
      /^(may thang|huong bao lau|huong may thang)$/.test(intent)
    )
      slug = "official-bhtn-muc-tro-cap";
    else if (
      eligible ||
      /^(han nop|han nop ho so|bao lau phai nop|thoi han|khi nao nop)$/.test(
        intent,
      )
    )
      slug = "dieu-kien-tro-cap-that-nghiep";
    else if (intent.includes("hoc nghe")) slug = "official-bhtn-hoc-nghe";
  } else if (topic === "om-dau") {
    if (docs || eligible) slug = "nghi-om-benh";
    else if (/^(nghi )?(bao lau|may ngay|bao nhieu ngay)$/.test(intent))
      slug = "nghi-om-bao-nhieu-ngay";
  } else if (topic === "bhyt") {
    if (amount) slug = "official-bhyt-muc-huong-theo-nhom";
    else if (/^(tai kham|chuyen tuyen)$/.test(intent))
      slug = "official-bhyt-chuyen-tuyen";
    else if (/^(mat the|doi the|cap lai the)$/.test(intent))
      slug = "official-bhyt-cap-lai-doi-the";
  }
  if (/^(muc dong|dong bao nhieu|ty le dong)$/.test(intent)) {
    slug = {
      bhxh: "ty-le-dong-bhxh",
      bhyt: "official-bhyt-ty-le-dong-2026",
      bhtn: "official-bhtn-ty-le-dong",
    }[topic as "bhxh" | "bhyt" | "bhtn"];
  }
  if (slug) return getCuratedFaqBySlug(slug)?.question ?? text;
  const labels: Record<Topic, string> = {
    "nguoi-phu-thuoc": "người phụ thuộc",
    "thai-san": "thai sản",
    bhtn: "BHTN",
    bhyt: "BHYT",
    bhxh: "BHXH",
    "om-dau": "nghỉ ốm",
    "khong-luong": "nghỉ không lương",
  };
  if (
    docs ||
    amount ||
    eligible ||
    /^(nop|han nop|thoi han|nghi bao lau|bao lau|thu tuc|bao nhieu ngay|sinh doi|sinh mo)\b/.test(
      intent,
    )
  ) {
    return text + " (" + labels[topic] + ")";
  }
  return text;
}
