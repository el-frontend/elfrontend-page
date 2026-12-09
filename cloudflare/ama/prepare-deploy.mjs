import { readFile, writeFile } from "node:fs/promises";

const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const endpoint = new URL(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/d1/database`);
const config = JSON.parse(await readFile(new URL("./wrangler.jsonc", import.meta.url), "utf8"));
const binding = config.d1_databases[0];

async function cloudflare(url, method, body) {
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const payload = await response.json();
  if (!response.ok || !payload.success) {
    throw new Error(`D1 ${method} failed (HTTP ${response.status}, codes: ${payload.errors?.map(({ code }) => code).join(", ")})`);
  }
  return payload.result;
}

const listUrl = new URL(endpoint);
listUrl.searchParams.set("name", binding.database_name);
const databases = await cloudflare(listUrl, "GET");
const existing = databases.find(({ name }) => name === binding.database_name);
const database = existing ?? await cloudflare(endpoint, "POST", { name: binding.database_name });
if (!/^[\da-f-]{36}$/i.test(database?.uuid ?? "")) throw new Error("Cloudflare did not return a D1 database ID");

binding.database_id = database.uuid;
await writeFile(new URL("./wrangler.production.json", import.meta.url), JSON.stringify(config, null, 2));
