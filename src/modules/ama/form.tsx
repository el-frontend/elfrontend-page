"use client";

import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { Send } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { useLang } from "@/modules/v4/context/lang-context";
import { submitQuestion } from "./actions";
import { QUESTION_LIMIT } from "./constants";

const copy = {
  es: {
    title: "Pregúntame lo que quieras.",
    intro: "Frontend, IA, carrera o algo que te dé curiosidad. Le voy a echar un vistazo y puede que responda en redes.",
    label: "Tu pregunta (obligatoria)",
    placeholder: "¿Qué te gustaría preguntarme?",
    privacy: "El envío es anónimo. Evita incluir datos que no quieras que aparezcan en redes.",
    send: "Enviar pregunta", pending: "Enviando…",
    sent: "¡Recibí tu pregunta! Gracias por enviarla.",
    invalid: "Escribe una pregunta de hasta 400 caracteres.",
    challenge: "La verificación no se pudo validar. Inténtalo con la nueva verificación.",
    challengeUnavailable: "La verificación no está disponible en este momento. Inténtalo más tarde.",
    error: "No se pudo guardar la pregunta. Inténtalo de nuevo.",
  },
  en: {
    title: "Ask me anything.",
    intro: "Frontend, AI, careers, or whatever you're curious about. I'll take a look and might answer on social media.",
    label: "Your question (required)",
    placeholder: "What would you like to ask?",
    privacy: "Submissions are anonymous. Leave out any details you wouldn't want shared on social media.",
    send: "Send question", pending: "Sending…",
    sent: "I got your question. Thanks for sending it!",
    invalid: "Write a question of up to 400 characters.",
    challenge: "Verification failed. Complete the new check and try again.",
    challengeUnavailable: "Verification is currently unavailable. Please try again later.",
    error: "Your question couldn't be saved. Please try again.",
  },
};

export function AmaForm() {
  const { lang } = useLang();
  const t = copy[lang];
  const [value, setValue] = useState("");
  const challenge = useRef<TurnstileInstance>(null);
  const [token, setToken] = useState("");
  const [result, action, pending] = useActionState(async (previous: Awaited<ReturnType<typeof submitQuestion>>, data: FormData) => {
    const next = await submitQuestion(previous, data);
    setToken("");
    challenge.current?.reset();
    if (next === "sent") setValue("");
    return next;
  }, null);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (result === "invalid") input.current?.focus();
  }, [result]);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_KEY;

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-6 py-8 sm:py-14 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="relative overflow-hidden rounded-[32px] bg-(--v4-acc) p-7 text-(--v4-acc-ink) sm:p-10">
        <div aria-hidden className="v4-display pointer-events-none absolute -bottom-28 -right-4 hidden select-none text-[370px] leading-none font-extrabold text-black/10 lg:block">?</div>
        <div className="relative">
          <p className="font-mono text-sm font-semibold">elfrontend / ama</p>
          <h1 className="v4-display mt-5 max-w-md text-[clamp(2.8rem,5.4vw,4.8rem)] leading-[0.93] font-extrabold tracking-[-0.065em]">{t.title}</h1>
          <p className="mt-6 max-w-sm text-lg leading-relaxed">{t.intro}</p>
        </div>
      </section>
      <section className="rounded-[32px] border border-(--v4-line) bg-(--v4-s1) p-6 sm:p-8">
        <form action={action} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <label htmlFor="ama-question" className="font-semibold">{t.label}</label>
            <span id="ama-limit" className="font-mono text-xs text-(--v4-muted)">{value.length} / {QUESTION_LIMIT}</span>
          </div>
          <textarea ref={input} id="ama-question" name="question" required maxLength={QUESTION_LIMIT} rows={5}
            aria-invalid={result === "invalid" || undefined} aria-describedby="ama-limit ama-privacy"
            value={value} onChange={(event) => setValue(event.target.value)} readOnly={pending}
            placeholder={t.placeholder}
            className="w-full resize-y rounded-2xl border border-(--v4-line) bg-(--v4-bg) p-4 text-base focus-visible:outline-2 focus-visible:outline-(--v4-acc)"
          />
          <p id="ama-privacy" className="text-sm leading-relaxed text-(--v4-muted)">{t.privacy}</p>
          {siteKey && (
            <>
              <Turnstile ref={challenge} siteKey={siteKey}
                options={{ size: "flexible", theme: "auto", responseField: false, refreshExpired: "auto" }}
                onSuccess={setToken} onExpire={() => setToken("")} onError={() => setToken("")}
                onTimeout={() => setToken("")}
              />
              <input type="hidden" name="cf-turnstile-response" value={token} />
            </>
          )}
          <button type="submit" disabled={pending || Boolean(siteKey && !token)} className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full bg-(--v4-acc) px-5 font-semibold text-(--v4-acc-ink) disabled:opacity-60">
            {pending ? t.pending : t.send} <Send aria-hidden size={16} />
          </button>
          <p role="status" className="text-sm font-medium text-(--v4-acc-text)">{result && t[result]}</p>
        </form>
      </section>
    </main>
  );
}
