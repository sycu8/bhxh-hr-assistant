/** Run outside unit tests. GET checks include redirects and the returned document. */
import { load } from "cheerio";
import { CURATED_FAQS } from "../src/lib/data/curated-faqs";
import { CURATED_LEGAL_UPDATES } from "../src/lib/data/curated-legal-updates";
import published from "../src/lib/data/bhxh-published-legal-updates.json";
import { sources } from "../src/lib/data/policy-sources";
import { foldText } from "../src/lib/faq/search-text";

const root = process.env.UAT_BASE_URL || "https://bhxh.orangecloud.vn";
const links = new Map<string, Set<string>>();
function add(path: string, expected = "") {
  const url = new URL(path, root);
  url.hash = "";
  const checks = links.get(url.href) ?? new Set<string>();
  if (expected) checks.add(expected);
  links.set(url.href, checks);
}
for (const { sourceUrl, title } of Object.values(sources)) {
  add(sourceUrl, title.match(/\d+\/\d{4}\/[\p{L}\d-]+/u)?.[0]);
}
for (const faq of CURATED_FAQS) {
  for (const c of faq.citations) add(c.sourceUrl);
}
for (const update of CURATED_LEGAL_UPDATES) add(update.sourceUrl);
for (const update of published) add(update.sourceUrl, update.documentNumber ?? "");
add("https://baohiemxahoi.gov.vn/");
add("https://vbpl.vn/");

const queue = Array.from(links);
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let failures = 0;

async function check(url: string, expected: Set<string>) {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
  if (response.status !== 200) throw new Error("HTTP " + response.status);
  const path = new URL(url).pathname;
  const article = path.match(/-(\d+)-faqs\.html$/)?.[0];
  if (article && !new URL(response.url).pathname.endsWith(article))
    throw new Error("Sai mã bài sau khi chuyển hướng");
  const data = Buffer.from(await response.arrayBuffer());
  if (path.endsWith(".pdf")) {
    if (!data.subarray(0, 5).equals(Buffer.from("%PDF-")) || data.length < 1000)
      throw new Error("Không phải tệp PDF");
    return;
  }
  const $ = load(data.toString("utf8"));
  const heading = foldText($("title, h1").text());
  if (!heading || /just a moment|access denied|not found|khong tim thay trang|xac minh ban la con nguoi/.test(heading))
    throw new Error("Trang lỗi hoặc yêu cầu xác minh");
  const content = foldText($("body").text());
  for (const number of expected) {
    if (!heading.includes(foldText(number)) && !content.includes(foldText(number)))
      throw new Error("Không tìm thấy số hiệu " + number);
  }
}

async function worker() {
  for (let row = queue.shift(); row; row = queue.shift()) {
    const [url, expected] = row;
    try {
      await check(url, expected);
    } catch {
      await wait(1800);
      try {
        await check(url, expected);
      } catch (error) {
        failures++;
        console.error(url, String(error));
      }
    }
    await wait(350);
  }
}

Promise.all(Array.from({ length: 4 }, worker)).then(() => {
  console.log(links.size + " URL, " + failures + " lỗi");
  if (failures) process.exitCode = 1;
});
