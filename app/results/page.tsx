"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import TutorSlot from "@/components/TutorSlot";
import ThemeToggle from "@/components/ThemeToggle";
import { useHydrated } from "@/lib/hooks";
import { scoreSession } from "@/lib/score";
import { useStore } from "@/lib/store";
import { subjectName } from "@/lib/subjects";
import { OPTION_KEYS, type Session } from "@/lib/types";
import { cx, formatDuration } from "@/lib/utils";

type Filter = "all" | "wrong" | "unanswered" | "flagged";

export default function ResultsPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const session = useStore((s) => s.session);

  useEffect(() => {
    if (hydrated && (!session || !session.finishedAt)) router.replace(session ? "/session" : "/");
  }, [hydrated, session, router]);

  if (!hydrated || !session || !session.finishedAt) {
    return <div className="flex min-h-dvh items-center justify-center text-slate-500">Loading…</div>;
  }
  return <Results session={session} />;
}

function barColor(pct: number): string {
  if (pct >= 60) return "bg-emerald-500";
  if (pct >= 40) return "bg-amber-500";
  return "bg-red-500";
}

function Results({ session }: { session: Session }) {
  const router = useRouter();
  const start = useStore((s) => s.start);
  const clear = useStore((s) => s.clear);
  const score = useMemo(() => scoreSession(session), [session]);
  const [filter, setFilter] = useState<Filter>("all");

  const isMock = session.mode === "mock";
  const percentage = score.jamb ? Math.round(score.jamb.score / 4) : score.percent;
  const timeUp = !!session.endsAt && !!session.finishedAt && session.finishedAt >= session.endsAt - 1000;
  const duration = ((session.finishedAt ?? session.startedAt) - session.startedAt) / 1000;

  const message =
    percentage >= 70 ? "Excellent work!" : percentage >= 50 ? "Good effort. Keep going!" : "Keep practising. You will improve.";

  // Question numbers restart for each subject, like the exam screen.
  const rows = useMemo(() => {
    const counters: Record<string, number> = {};
    return session.questions.map((q) => {
      counters[q.subject] = (counters[q.subject] ?? 0) + 1;
      return {
        q,
        label: counters[q.subject],
        chosen: session.answers[q.id],
        flagged: !!session.flagged[q.id],
      };
    });
  }, [session]);

  const filtered = rows.filter((r) => {
    if (filter === "wrong") return !!r.chosen && r.chosen !== r.q.answer;
    if (filter === "unanswered") return !r.chosen;
    if (filter === "flagged") return r.flagged;
    return true;
  });

  const weakTopics = score.byTopic
    .filter((t) => t.correct / t.total < 0.6)
    .sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total)
    .slice(0, 5);

  const missed = session.questions.filter((q) => session.answers[q.id] !== q.answer);

  function retryMissed() {
    start({
      id: session.id,
      mode: "practice",
      subjects: Array.from(new Set(missed.map((q) => q.subject))),
      questions: missed,
    });
    router.push("/session");
  }

  function newSession() {
    clear();
    router.push("/");
  }

  const ring = 2 * Math.PI * 44;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5 px-4 py-6">
      <header className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {isMock ? "Mock exam results" : "Practice results"}
          </p>
          <h1 className="text-2xl font-extrabold">{message}</h1>
          {timeUp && <p className="text-sm text-amber-700 dark:text-amber-300">Time was up, so your exam was submitted automatically.</p>}
        </div>
        <ThemeToggle />
      </header>

      <section className="card flex flex-col items-center gap-4 sm:flex-row sm:gap-5">
        <div className="relative h-28 w-28 shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r="44" fill="none" strokeWidth="9" className="stroke-slate-200 dark:stroke-slate-800" />
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              className={percentage >= 60 ? "stroke-emerald-500" : percentage >= 40 ? "stroke-amber-500" : "stroke-red-500"}
              strokeDasharray={ring}
              strokeDashoffset={ring * (1 - percentage / 100)}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold">{percentage}%</div>
        </div>
        <div className="min-w-0 space-y-1 text-center sm:text-left">
          <p className="text-xl font-bold">
            {score.correct} of {score.total} correct
          </p>
          {score.jamb && (
            <p className="font-semibold text-brand-700 dark:text-brand-100">
              Mock score: {score.jamb.score} / 400 · {percentage}%
            </p>
          )}
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {score.wrong} wrong · {score.unanswered} not answered · {formatDuration(duration)}
          </p>
          {score.jamb && (
            <p className="text-xs text-slate-500 dark:text-slate-400">Each subject is scaled to 100. This is only a practice estimate.</p>
          )}
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-bold">By subject</h2>
        {Object.entries(score.bySubject).map(([slug, s]) => {
          const pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
          return (
            <div key={slug}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-semibold">{subjectName(slug)}</span>
                <span>
                  {s.correct}/{s.total} · {pct}%
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className={cx("h-full rounded-full", barColor(pct))} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </section>

      <section className="card space-y-2">
        <h2 className="font-bold">Topics to work on</h2>
        {weakTopics.length === 0 ? (
          <p className="text-slate-600 dark:text-slate-400">No weak topics in this attempt. Great job!</p>
        ) : (
          <ul className="space-y-1.5">
            {weakTopics.map((t) => (
              <li key={t.key} className="flex items-center justify-between gap-3 text-sm">
                <span>
                  <span className="font-semibold">{t.topic}</span>
                  <span className="text-slate-500 dark:text-slate-400"> · {subjectName(t.subject)}</span>
                </span>
                <span className="chip">
                  {t.correct}/{t.total}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <button type="button" className="btn-primary" disabled={missed.length === 0} onClick={retryMissed}>
          Practise {missed.length} missed
        </button>
        <button type="button" className="btn-ghost" onClick={newSession}>
          New exam
        </button>
        <Link href="/" className="btn-ghost">
          Home
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Review your answers</h2>
        <div role="tablist" className="flex flex-wrap gap-2">
          {(
            [
              ["all", "All"],
              ["wrong", "Wrong"],
              ["unanswered", "Not answered"],
              ["flagged", "Flagged"],
            ] as [Filter, string][]
          ).map(([f, name]) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cx(
                "min-h-[40px] rounded-full border px-4 text-sm font-semibold",
                filter === f ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 dark:border-slate-700",
              )}
            >
              {name}
            </button>
          ))}
        </div>

        {filtered.length === 0 && <p className="text-slate-600 dark:text-slate-400">Nothing to show here.</p>}

        <div className="space-y-2">
          {filtered.map(({ q, label, chosen, flagged }) => {
            const ok = chosen === q.answer;
            return (
              <details key={q.id} className="card !p-0">
                <summary className="flex min-h-[56px] cursor-pointer items-center gap-3 p-3">
                  <span
                    className={cx(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white",
                      !chosen ? "bg-slate-400" : ok ? "bg-emerald-500" : "bg-red-500",
                    )}
                    aria-label={!chosen ? "Not answered" : ok ? "Correct" : "Wrong"}
                  >
                    {!chosen ? "–" : ok ? "✓" : "✕"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {subjectName(q.subject)} · Q{label}
                      {flagged ? " 🚩" : ""}
                    </span>
                    <span className="block truncate text-sm text-slate-500 dark:text-slate-400">
                      {q.topic}{q.year != null ? ` · ${q.year}` : ""}
                    </span>
                  </span>
                </summary>
                <div className="space-y-3 border-t border-slate-200 p-3 dark:border-slate-800">
                  {q.passage && <p className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800">{q.passage}</p>}
                  <p className="whitespace-pre-line font-medium">{q.question}</p>
                  <ul className="space-y-1.5">
                    {OPTION_KEYS.map((k) => (
                      <li
                        key={k}
                        className={cx(
                          "rounded-lg border px-3 py-2 text-sm",
                          k === q.answer
                            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                            : k === chosen
                              ? "border-red-500 bg-red-50 dark:bg-red-950"
                              : "border-slate-200 dark:border-slate-800",
                        )}
                      >
                        <strong>{k}.</strong> {q.options[k]}
                        {k === q.answer && <span className="ml-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">Correct answer</span>}
                        {k === chosen && (
                          <span className={cx("ml-2 text-xs font-semibold", ok ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300")}>
                            Your answer
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  {q.explanation && <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{q.explanation}</p>}
                  <TutorSlot />
                </div>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
