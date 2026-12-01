import { z } from "zod";

const questionRow = z.object({
  id: z.string(),
  question: z.string(),
  created_at: z.string(),
});

export const PAGE_SIZE = 25;

export async function getQuestion(id: string) {
  const { turso } = await import("@/server/db/client");
  const { rows } = await turso.execute({
    sql: "SELECT id, question, created_at FROM ama_questions WHERE id = ?",
    args: [id],
  });
  return rows[0] ? questionRow.parse(rows[0]) : null;
}

export async function listQuestions(page: number) {
  const { turso } = await import("@/server/db/client");
  const { rows } = await turso.execute({
    sql: "SELECT id, question, created_at FROM ama_questions ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?",
    args: [PAGE_SIZE + 1, (page - 1) * PAGE_SIZE],
  });
  return { questions: rows.slice(0, PAGE_SIZE).map((row) => questionRow.parse(row)), hasMore: rows.length > PAGE_SIZE };
}
