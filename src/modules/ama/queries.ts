import { z } from "zod";

import { QUESTION_PAGE_SIZE } from "./constants";

const questionRow = z.object({
  id: z.string(),
  question: z.string(),
  created_at: z.string(),
});

async function callWorker(path: string, init?: RequestInit) {
  const origin = process.env.AMA_WORKER_URL;
  const token = process.env.AMA_WORKER_TOKEN;
  if (!origin || !token) throw new Error("AMA Worker configuration missing");

  const headers = new Headers(init?.headers);
  headers.set("Authorization", `Bearer ${token}`);
  return fetch(new URL(path, origin), {
    ...init,
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
}

function requireSuccess(response: Response) {
  if (!response.ok) throw new Error(`AMA Worker returned HTTP ${response.status}`);
}

export async function saveQuestion(id: string, question: string) {
  const response = await callWorker("/questions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, question }),
  });
  requireSuccess(response);
}

export async function getQuestion(id: string) {
  const response = await callWorker(`/questions/${encodeURIComponent(id)}`);
  if (response.status === 404) return null;
  requireSuccess(response);
  return questionRow.parse(await response.json());
}

export async function listQuestions(page: number) {
  const response = await callWorker(`/questions?page=${page}`);
  requireSuccess(response);
  const rows = questionRow.array().parse(await response.json());
  return { questions: rows.slice(0, QUESTION_PAGE_SIZE), hasMore: rows.length > QUESTION_PAGE_SIZE };
}
