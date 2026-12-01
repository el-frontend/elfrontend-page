import assert from "node:assert/strict";

const origin = process.env.AMA_WORKER_URL;
const authorization = `Bearer ${process.env.AMA_WORKER_TOKEN}`;
const url = new URL("/questions", origin);
const headers = { authorization };

assert.equal((await fetch(url)).status, 401);
const list = await fetch(url, { headers });
assert.equal(list.status, 200);
assert.equal(list.headers.get("cache-control"), "no-store");
assert.ok(Array.isArray(await list.json()));

if (process.argv.includes("--local")) {
  const id = crypto.randomUUID();
  const question = "¿Cómo funciona D1? 🚀";
  const saved = await fetch(url, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ id, question }),
  });
  assert.equal(saved.status, 201);
  const detail = new URL(`/questions/${id}`, origin);
  assert.equal((await (await fetch(detail, { headers })).json()).question, question);
  assert.equal((await fetch(new URL(`/questions/${crypto.randomUUID()}`, origin), { headers })).status, 404);
  const invalid = await fetch(url, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ id: crypto.randomUUID(), question: " " }),
  });
  assert.equal(invalid.status, 400);
}
console.log("AMA Worker smoke test passed");
