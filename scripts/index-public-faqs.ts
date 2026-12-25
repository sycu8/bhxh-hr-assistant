import { createHash } from "node:crypto";
import { CURATED_FAQS } from "../src/lib/data/curated-faqs";
import { canIndex, indexName, model } from "../src/lib/vector/faq-semantic";

async function main() {
  const { CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID } = process.env;
  if (!CLOUDFLARE_API_TOKEN || !CLOUDFLARE_ACCOUNT_ID)
    throw Error("Missing Cloudflare account or token");
  async function post<T>(path: string, body: FormData | string): Promise<T> {
    const res = await fetch(
      "https://api.cloudflare.com/client/v4/accounts/" +
        CLOUDFLARE_ACCOUNT_ID +
        path,
      {
        method: "POST",
        body,
        headers: {
          Authorization: "Bearer " + CLOUDFLARE_API_TOKEN,
          ...(typeof body === "string"
            ? { "Content-Type": "application/json" }
            : {}),
        },
      },
    );
    if (!res.ok) throw Error(path + " HTTP " + res.status);
    const json = (await res.json()) as { success: boolean; result: T };
    if (!json.success) throw Error(path + " failed");
    return json.result;
  }
  const rows = CURATED_FAQS.filter(canIndex);
  for (let i = 0; i < rows.length; i += 20) {
    const batch = rows.slice(i, i + 20);
    const { data } = await post<{ data: number[][] }>(
      "/ai/run/" + model,
      JSON.stringify({ text: batch.map((f) => f.question) }),
    );
    if (data.length !== batch.length || data.some((v) => v.length !== 1024))
      throw Error("Unexpected embedding shape");
    const lines = batch.map(({ slug }, j) =>
      JSON.stringify({
        id: createHash("sha256").update(slug).digest("hex"),
        values: data[j],
        metadata: { slug },
      }),
    );
    const form = new FormData();
    form.append(
      "vectors",
      new Blob([lines.join("\n") + "\n"], { type: "application/x-ndjson" }),
      "vectors.ndjson",
    );
    const mutation = await post<{ mutationId: string }>(
      "/vectorize/v2/indexes/" + indexName + "/upsert",
      form,
    );
    console.log(i + batch.length, rows.length, mutation.mutationId);
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
