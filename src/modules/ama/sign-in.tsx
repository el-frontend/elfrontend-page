"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export function AmaSignIn({ id }: { id?: string }) {
  const [invalid, action, pending] = useActionState(signIn.bind(null, id), false);
  return (
    <form action={action} className="mt-6 grid max-w-sm gap-3">
      <label htmlFor="ama-key" className="font-semibold">Clave de acceso (obligatoria)</label>
      <input id="ama-key" name="key" type="password" autoComplete="current-password" required maxLength={64}
        aria-invalid={invalid || undefined}
        className="rounded-xl border border-(--v4-line) bg-(--v4-bg) px-4 py-3 focus-visible:outline-2 focus-visible:outline-(--v4-acc)" />
      <button type="submit" disabled={pending} className="min-h-11 justify-self-start rounded-full bg-(--v4-acc) px-5 font-semibold text-(--v4-acc-ink) disabled:opacity-60">
        {pending ? "Entrando…" : "Entrar"}
      </button>
      <p role="status" className="text-sm text-(--v4-acc-text)">{invalid && "La clave de acceso no es válida."}</p>
    </form>
  );
}
