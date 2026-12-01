"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { Resend } from "resend";
import { z } from "zod";
import { SITE_URL } from "@/lib/metadata";
import { inboxPath, QUESTION_LIMIT } from "./constants";
import { adminKey, closeAmaSession, matchesSecret, openAmaSession } from "./session";

type ChallengeFailure = "challenge" | "challengeUnavailable";
type Submission = "sent" | "invalid" | ChallengeFailure | "error" | null;

async function checkTurnstile(token: FormDataEntryValue | null): Promise<ChallengeFailure | null> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    if (process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_TURNSTILE_KEY) return null;
    console.error("AMA Turnstile: TURNSTILE_SECRET_KEY is missing");
    return "challengeUnavailable";
  }
  if (typeof token !== "string" || !token || token.length > 2048) return "challenge";

  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      console.error("AMA Turnstile: Siteverify returned HTTP", response.status);
      return "challengeUnavailable";
    }
    const verdict: { success?: boolean; "error-codes"?: string[] } = await response.json();
    if (verdict.success === true) return null;

    const codes = verdict["error-codes"] ?? [];
    console.warn("AMA Turnstile: Siteverify rejected the request", codes);
    return codes.some((code) => ["missing-input-secret", "invalid-input-secret", "internal-error"].includes(code))
      ? "challengeUnavailable"
      : "challenge";
  } catch {
    console.error("AMA Turnstile: Siteverify request failed");
    return "challengeUnavailable";
  }
}

export async function submitQuestion(_: Submission, data: FormData): Promise<Submission> {
  const raw = data.get("question");
  const question = z.string().max(QUESTION_LIMIT).trim().min(1).safeParse(raw);
  if (!question.success) return "invalid";

  const challengeFailure = await checkTurnstile(data.get("cf-turnstile-response"));
  if (challengeFailure) return challengeFailure;

  const id = randomUUID();
  try {
    const { turso } = await import("@/server/db/client");
    await turso.execute({
      sql: "INSERT INTO ama_questions (id, question, created_at) VALUES (?, ?, ?)",
      args: [id, question.data, new Date().toISOString()],
    });
  } catch (error) {
    const code = error instanceof Error && "code" in error && typeof error.code === "string"
      ? error.code
      : "UNKNOWN";
    const missingTable = error instanceof Error && error.message.includes("no such table: ama_questions");
    console.error("AMA question could not be saved", {
      id,
      code,
      reason: missingTable ? "AMA_MIGRATION_REQUIRED" :
        process.env.TURSO_DATABASE_URL?.trim() ? "DATABASE_WRITE_FAILED" : "TURSO_DATABASE_URL_MISSING",
    });
    return "error";
  }

  try {
    const link = new URL(`${inboxPath}?id=${id}`, process.env.NEXT_PUBLIC_APP_URL || SITE_URL);
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: "ElFrontend <contact@elfrontend.com>",
      to: process.env.AMA_RECIPIENT_EMAIL || "elfrontendoficial@gmail.com",
      subject: "Nueva pregunta para ElFrontend",
      text: `${question.data}\n\nAbre la pregunta y descarga la imagen para redes:\n${link}`,
    }, { idempotencyKey: `ama-${id}` });
    if (error) console.error("AMA email delivery failed", id, error.name);
  } catch {
    console.error("AMA email delivery failed", id);
  }

  return "sent";
}

export async function signIn(id: string | undefined, _: boolean, data: FormData) {
  const key = adminKey();
  const provided = data.get("key");
  if (!key || typeof provided !== "string" || !matchesSecret(provided, key)) return true;

  await openAmaSession(key);
  const validId = z.string().uuid().safeParse(id);
  redirect(validId.success ? `${inboxPath}?id=${validId.data}` : inboxPath);
}

export async function signOut() {
  await closeAmaSession();
  redirect(inboxPath);
}
