import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { signOut } from "@/modules/ama/actions";
import { inboxPath } from "@/modules/ama/constants";
import { getQuestion, listQuestions } from "@/modules/ama/queries";
import { adminKey, hasAmaSession } from "@/modules/ama/session";
import { AmaSignIn } from "@/modules/ama/sign-in";
import { SocialCard } from "@/modules/ama/social-card";
import { V4Shell } from "@/modules/v4/components/shell";

export const metadata: Metadata = {
  title: "Bandeja de preguntas",
  robots: { index: false, follow: false },
};

const formatDate = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeZone: "UTC" });

export default async function InboxPage({ searchParams }: PageProps<"/ama/inbox">) {
  const params = await searchParams;
  const id = z.string().uuid().safeParse(params.id).data;
  const requestedPage = Number(params.page);
  const page = typeof params.page === "string" && Number.isSafeInteger(requestedPage) &&
    requestedPage > 0 && requestedPage <= 1_000_000 ? requestedPage : 1;

  const authorized = await hasAmaSession();
  return (
    <V4Shell>
      <main lang="es" className="mx-auto w-full max-w-5xl rounded-[32px] border border-(--v4-line) bg-(--v4-s1) p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="v4-display text-4xl font-extrabold tracking-tight">Bandeja de preguntas</h1>
          {authorized && (
            <form action={signOut}>
              <button type="submit" className="min-h-11 rounded-full border border-(--v4-line) px-4 text-sm font-semibold">Cerrar sesión</button>
            </form>
          )}
        </div>
        {authorized ? <Questions id={id} page={page} /> : adminKey() ? <AmaSignIn id={id} /> :
          <p className="mt-6 text-(--v4-muted)">La bandeja todavía no está configurada.</p>}
      </main>
    </V4Shell>
  );
}

async function Questions({ id, page }: { id?: string; page: number }) {
  if (id) {
    const question = await getQuestion(id);
    return (
      <div className="mt-6 grid gap-6">
        <Link href={inboxPath} className="justify-self-start text-sm font-semibold text-(--v4-acc-text)">← Volver a las preguntas</Link>
        {question ? (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="min-w-0">
              <time dateTime={question.created_at} className="font-mono text-sm text-(--v4-muted)">{formatDate.format(new Date(question.created_at))}</time>
              <blockquote className="v4-display mt-3 text-2xl font-bold whitespace-pre-wrap wrap-anywhere">{question.question}</blockquote>
            </div>
            <SocialCard key={question.id} id={question.id} question={question.question} />
          </div>
        ) : <p>Esta pregunta no está disponible.</p>}
      </div>
    );
  }

  const { questions, hasMore } = await listQuestions(page);
  return (
    <div className="mt-6">
      {questions.length ? (
        <ul className="divide-y divide-(--v4-line) border-y border-(--v4-line)">
          {questions.map((entry) => (
            <li key={entry.id}>
              <Link href={`${inboxPath}?id=${entry.id}`} className="block rounded-xl px-3 py-4 hover:bg-(--v4-s2)">
                <time dateTime={entry.created_at} className="font-mono text-xs text-(--v4-muted)">{formatDate.format(new Date(entry.created_at))}</time>
                <span className="mt-1 block font-semibold wrap-anywhere">{entry.question}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="text-(--v4-muted)">{page === 1 ? "Todavía no hay preguntas." : "No hay preguntas en esta página."}</p>}
      {(page > 1 || hasMore) && (
        <nav aria-label="Páginas de preguntas" className="mt-5 flex flex-wrap gap-5 text-sm font-semibold text-(--v4-acc-text)">
          {page > 1 && <Link href={`${inboxPath}?page=${page - 1}`}>← Anterior</Link>}
          {hasMore && <Link href={`${inboxPath}?page=${page + 1}`}>Siguiente →</Link>}
        </nav>
      )}
    </div>
  );
}
