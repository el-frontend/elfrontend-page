import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "ef_ama_session";
const sessionSeconds = 60 * 60 * 24 * 7;

export function adminKey() {
  const key = process.env.AMA_ADMIN_KEY;
  return key && /^[a-f0-9]{64}$/.test(key) ? key : undefined;
}

function signature(key: string, value: string) {
  return createHmac("sha256", key).update(value).digest("hex");
}

export function matchesSecret(actual: string, expected: string) {
  const input = Buffer.from(actual);
  const secret = Buffer.from(expected);
  return input.length === secret.length && timingSafeEqual(input, secret);
}

export async function hasAmaSession() {
  const key = adminKey();
  const value = (await cookies()).get(cookieName)?.value;
  if (!key || !value) return false;
  const [expires, mac] = value.split(".");
  return Boolean(mac && Number(expires) > Date.now() &&
    matchesSecret(mac, signature(key, expires)));
}

export async function openAmaSession(key: string) {
  const expires = String(Date.now() + sessionSeconds * 1000);
  (await cookies()).set(cookieName, `${expires}.${signature(key, expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: sessionSeconds,
    path: "/ama",
  });
}

export async function closeAmaSession() {
  (await cookies()).set(cookieName, "", { path: "/ama", maxAge: 0 });
}
