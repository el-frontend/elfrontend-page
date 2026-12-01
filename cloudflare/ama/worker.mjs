import { timingSafeEqual } from "node:crypto";
import { QUESTION_LIMIT, QUESTION_PAGE_SIZE } from "../../src/modules/ama/constants";

const uuid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

function json(body, status = 200) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

function authorized(request, token) {
  if (!token) return false;
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${token}`);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

async function saveQuestion(request, db) {
  const entry = await request.json().catch(() => null);
  if (typeof entry?.id !== "string" || !uuid.test(entry.id) ||
    typeof entry.question !== "string" || entry.question.length > QUESTION_LIMIT || !entry.question.trim()) {
    return json({ error: "Invalid question" }, 400);
  }

  await db.prepare("INSERT INTO ama_questions (id, question, created_at) VALUES (?, ?, ?)")
    .bind(entry.id, entry.question.trim(), new Date().toISOString()).run();
  return json({ id: entry.id }, 201);
}

const worker = {
  async fetch(request, env) {
    if (!authorized(request, env.AMA_WORKER_TOKEN)) return json({ error: "Unauthorized" }, 401);

    const url = new URL(request.url);
    const db = env.AMA_DB;
    if (url.pathname === "/questions" && request.method === "POST") {
      return saveQuestion(request, db);
    }

    if (request.method === "GET" && url.pathname === "/questions") {
      const page = Number(url.searchParams.get("page") ?? "1");
      if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000) {
        return json({ error: "Invalid page" }, 400);
      }
      const { results } = await db.prepare(
        "SELECT id, question, created_at FROM ama_questions ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?",
      ).bind(QUESTION_PAGE_SIZE + 1, (page - 1) * QUESTION_PAGE_SIZE).all();
      return json(results);
    }

    const id = url.pathname.slice("/questions/".length);
    if (request.method === "GET" && url.pathname.startsWith("/questions/") && uuid.test(id)) {
      const entry = await db.prepare(
        "SELECT id, question, created_at FROM ama_questions WHERE id = ?",
      ).bind(id).first();
      return entry ? json(entry) : json({ error: "Question not found" }, 404);
    }

    return json({ error: "Not found" }, 404);
  },
};

export default worker;
