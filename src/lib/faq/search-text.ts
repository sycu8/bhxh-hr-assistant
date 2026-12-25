/** Same Vietnamese word boundaries for questions, keywords and document text. */
export function foldText(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function normalizeSearch(text: string) {
  return foldText(text)
    .replace(
      /\b(?:baohiem|bao hiemr|bao hien|bao hiemx|bao hiemj|bao he im|bao hie m|bao hiemz|bao heim)\b/g,
      "bao hiem",
    )
    .replace(
      /\b(?:thaisan|thai sn|thai sarn|thia san|thai sann|thai sanr)\b/g,
      "thai san",
    )
    .replace(
      /\b(?:that nghiep[jp]|that nghie|that nghip|that nghieo|that nghiepz|that ngiep|thatnghiep)\b/g,
      "that nghiep",
    )
    .replace(/\b(?:bhhx|bxhh|bhxhh|bhx h)\b/g, "bhxh")
    .replace(/\b(?:bhty|bhyt t|byht)\b/g, "bhyt")
    .replace(/\b(?:bhntn|bthn)\b/g, "bhtn")
    .replace(/\b(?:ho so+|hoso|ho swo|ho sor|hso)\b/g, "ho so")
    .replace(/\b(?:bao hiem|bh) xa hoi\b/g, "bhxh")
    .replace(/\b(?:bao hiem|bh) y te\b/g, "bhyt")
    .replace(/\b(?:(?:lay|lanh|nhan) )?tien that nghiep\b/g, "muc bhtn")
    .replace(/\b(?:bao hiem|bh|tro cap) that nghiep\b|\btctn\b/g, "bhtn")
    .replace(/\bnhan bhtn\b/g, "huong bhtn")
    .replace(/\b(?:gtgc|giam tru gc|giam tru gia can)\b/g, "giam tru gia canh")
    .replace(/\b(?:npt|nguoi phu thuoc thue)\b/g, "nguoi phu thuoc")
    .replace(/\b(?:thue thu nhap ca nhan|thue tncn|pit)\b/g, "tncn")
    .replace(/\b(?:ot|lam them gio)\b/g, "tang ca")
    .replace(/\b(?:tnld|tai nan ld)\b/g, "tai nan lao dong")
    .replace(/\bbnn\b/g, "benh nghe nghiep")
    .replace(/\bmot nguoi phu thuoc\b/g, "1 nguoi phu thuoc")
    .replace(/\bhai nguoi phu thuoc\b/g, "2 nguoi phu thuoc")
    .replace(/\b(?:ba|bon|[3-9]|[1-9]\d) nguoi phu thuoc\b/g, "nhieu nguoi phu thuoc")
    .replace(/\btro cap thoi viec\b/g, "tro cap thoiviec")
    .replace(/\bhop dong lao dong\b/g, "hdld")
    .replace(/\bkham chua benh\b/g, "kcb")
    .replace(/\b(?:thoi viec|nghi lam|nghi viec roi)\b/g, "nghi viec")
    .replace(/\bnghi (?:benh|om dau)\b/g, "nghi om")
    .replace(/\b(?:ko|khong huong|khong an|k) luong\b/g, "khong luong")
    .replace(/\bkhong (?:duoc )?huong bhtn\b/g, "loaitru bhtn")
    .replace(/\b(?:giay to|thu tuc)\b/g, "ho so")
    .replace(/\bsinh (?:em )?be\b/g, "sinh con")
    .replace(/\bnghi sinh\b/g, "nghi thai san")
    .replace(/\b(?:con thu 2|be thu hai|be thu 2)\b/g, "con thu hai")
    .replace(/\b1 lan\b/g, "mot lan")
    .replace(/\b(?:linh|lay) bhxh mot lan\b/g, "rut bhxh mot lan")
    .replace(/\b(?:muc dong|ti le dong)\b/g, "ty le dong");
}

const filler = new Set(
  "cho minh em toi tui dc ban xin hoi a voi co duoc la cua thi va hay khi nao nhu the nao gi vay nhi roi tu den phai can ko khong k da trong neu ve dang bao nhieu lam sao se".split(
    " ",
  ),
);

export function searchTerms(normalized: string) {
  return [
    ...new Set(normalized.split(" ").filter((t) => t && !filler.has(t))),
  ].slice(0, 32);
}

export function searchQuery(text: string) {
  const phrase = normalizeSearch(text);
  return { phrase, terms: searchTerms(phrase) };
}

export function searchFields(
  title: string,
  body: string,
  keywords: string[] = [],
) {
  const phrase = normalizeSearch(title);
  return {
    phrase,
    title: new Set(searchTerms(phrase)),
    aliases: new Set(keywords.map(normalizeSearch).filter((k) => k.includes(" "))),
    keywords: new Set(keywords.flatMap((k) => searchTerms(normalizeSearch(k)))),
    body: new Set(normalizeSearch(body).split(" ")),
  };
}

const types = new Set(["bhxh", "bhtn", "bhyt"]);
const general = new Set([
  "nghi",
  "viec",
  "dong",
  "huong",
  "thang",
  "ngay",
  "nam",
  "che",
  "do",
  "luong",
  "tro",
  "cap",
]);

export function relevance(
  query: ReturnType<typeof searchQuery>,
  fields: ReturnType<typeof searchFields>,
) {
  const { terms, phrase } = query;
  if (!terms.length) return 0;
  if (phrase === fields.phrase) return 1;
  if (fields.aliases.has(phrase)) return 0.97;
  let matched = 0,
    possible = 0,
    titleHits = 0;
  for (const term of terms) {
    const weight =
      types.has(term) || /^\d+$/.test(term) ? 2 : general.has(term) ? 0.55 : 1;
    possible += weight;
    if (fields.title.has(term)) {
      matched += weight;
      titleHits++;
    } else if (fields.keywords.has(term)) matched += weight * 0.88;
    else if (types.has(term))
      return 0; // Mentions in the body alone often concern another benefit.
    else if (fields.body.has(term)) matched += weight * 0.38;
  }
  if (!titleHits && matched < possible * 0.65) return 0;
  if (terms.includes("loaitru") && !fields.title.has("loaitru")) return 0;
  // Avoid matching a single shared word such as "hỗ" in "hỗ trợ" for a hồ sơ request.
  for (const intent of [
    "1 nguoi phu thuoc",
    "2 nguoi phu thuoc",
    "nhieu nguoi phu thuoc",
    "giam tru gia canh",
    "nguoi phu thuoc",
    "tang ca",
    "phep nam",
    "tai nan lao dong",
    "ho so",
    "thai san",
    "nghi om",
    "khong luong",
    "thu viec",
    "mot lan",
    "luong huu",
    "tu nguyen",
  ]) {
    if (
      (" " + phrase + " ").includes(" " + intent + " ") &&
      !intent
        .split(" ")
        .every(
          (t) =>
            fields.title.has(t) ||
            fields.keywords.has(t) ||
            fields.body.has(t) ||
            filler.has(t),
        )
    ) {
      return Math.min(0.49, (matched / possible) * 0.5);
    }
  }
  const precision = titleHits / Math.max(1, fields.title.size);
  const exactPhrase = (" " + fields.phrase + " ").includes(" " + phrase + " ");
  return Math.min(
    0.99,
    (matched / possible) * 0.8 + precision * 0.15 + (exactPhrase ? 0.05 : 0),
  );
}

export function isBroadQuery(question: string) {
  const { terms } = searchQuery(question);
  return (
    terms.length === 0 ||
    terms.every((t) => types.has(t)) ||
    /^(tncn|bao hiem|nghi|dong|tro cap|che do|ho so|luong|huong|nghi viec|that nghiep)$/.test(
      terms.join(" "),
    )
  );
}
