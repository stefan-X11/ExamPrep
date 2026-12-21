"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { APP_NAME, APP_TAGLINE, MAX_MOCK_SUBJECTS } from "@/lib/config";
import { loadIndex, loadPack, minutesFor, mockTarget, pickMockQuestions, shuffleKeepingPassages, toSessionQuestions } from "@/lib/data";
import { useHydrated, useOnline } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { subjectMeta, subjectName } from "@/lib/subjects";
import type { Mode, QuestionIndex } from "@/lib/types";
import { cx, formatDuration } from "@/lib/utils";

const COUNT_CHOICES = [10, 20, 0]; // 0 means "all"

export default function Home() {
  const router = useRouter();
  const hydrated = useHydrated();
  const online = useOnline();
  const session = useStore((s) => s.session);
  const history = useStore((s) => s.history);
  const start = useStore((s) => s.start);

  const [index, setIndex] = useState<QuestionIndex | null>(null);
  const [indexError, setIndexError] = useState(false);
  const [mode, setMode] = useState<Mode>("mock");
  const [mockSubjects, setMockSubjects] = useState<string[]>([]);
  const [practiceSubject, setPracticeSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [offlineState, setOfflineState] = useState<"idle" | "busy" | "done" | "error">("idle");

  useEffect(() => {
    loadIndex()
      .then((idx) => {
        setIndex(idx);
        const slugs = idx.subjects.map((s) => s.slug);
        const compulsory = slugs.filter((s) => subjectMeta(s).compulsory);
        const others = slugs.filter((s) => !subjectMeta(s).compulsory);
        setMockSubjects([...compulsory, ...others].slice(0, MAX_MOCK_SUBJECTS));
        setPracticeSubject(slugs[0] ?? "");
      })
      .catch(() => setIndexError(true));
  }, []);

  const subjects = index?.subjects ?? [];
  const isSample = subjects.length > 0 && subjects.every((s) => s.sample);
  const inProgress = hydrated && session && !session.finishedAt ? session : null;
  const finished = hydrated && session && session.finishedAt ? session : null;

  const practiceTopics = useMemo(
    () => subjects.find((s) => s.slug === practiceSubject)?.topics ?? [],
    [subjects, practiceSubject],
  );

  const orderedMock = subjects.map((s) => s.slug).filter((s) => mockSubjects.includes(s));
  const mockTotal = orderedMock.reduce((n, slug) => {
    const available = subjects.find((s) => s.slug === slug)?.count ?? 0;
    return n + Math.min(available, mockTarget(slug));
  }, 0);

  function toggleMock(slug: string) {
    if (subjectMeta(slug).compulsory) return;
    setMockSubjects((cur) => {
      if (cur.includes(slug)) return cur.filter((s) => s !== slug);
      if (cur.length >= MAX_MOCK_SUBJECTS) return cur;
      return [...cur, slug];
    });
  }

  async function begin() {
    if (!index) return;
    if (inProgress && !window.confirm("You have an unfinished session. Starting a new one will discard it. Continue?")) return;
    setBusy(true);
    setError("");
    try {
      if (mode === "mock") {
        const packs = await Promise.all(orderedMock.map((slug) => loadPack(slug)));
        const questions = orderedMock.flatMap((slug, i) => pickMockQuestions(packs[i], slug));
        if (questions.length === 0) throw new Error("empty");
        start({ mode: "mock", subjects: orderedMock, questions, minutes: minutesFor(questions.length) });
      } else {
        const pack = await loadPack(practiceSubject);
        let questions = toSessionQuestions(pack, practiceSubject);
        if (topic) questions = questions.filter((q) => q.topic === topic);
        questions = shuffleKeepingPassages(questions);
        if (count > 0) questions = questions.slice(0, count);
        if (questions.length === 0) throw new Error("empty");
        start({ mode: "practice", subjects: [practiceSubject], questions });
      }
      router.push("/session");
    } catch {
      setError("We could not load the questions. Connect to the internet once, then tap “Save for offline use”.");
      setBusy(false);
    }
  }

  async function saveOffline() {
    if (!index) return;
    setOfflineState("busy");
    try {
      await Promise.all(index.subjects.map((s) => loadPack(s.slug)));
      await Promise.all(["/session", "/results"].map((u) => fetch(u)));
      setOfflineState("done");
    } catch {
      setOfflineState("error");
    }
  }

  const canStart =
    !busy && !!index && (mode === "mock" ? orderedMock.length > 0 && mockTotal > 0 : !!practiceSubject);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5 px-4 pt-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{APP_NAME}</h1>
          <p className="text-slate-600 dark:text-slate-400">{APP_TAGLINE}</p>
        </div>
        <span
          className={cx(
            "chip shrink-0",
            online ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
          )}
        >
          {online ? "Online" : "Offline"}
        </span>
      </header>

      {isSample && (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          Demo mode: these are a few sample questions for testing. Add your reviewed question files to see the full app.
        </p>
      )}

      {inProgress && (
        <section className="card flex flex-wrap items-center justify-between gap-3 border-brand-600">
          <div>
            <p className="font-bold">You have an unfinished {inProgress.mode === "mock" ? "mock exam" : "practice"}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {Object.keys(inProgress.answers).length} of {inProgress.questions.length} answered
            </p>
          </div>
          <Link href="/session" className="btn-primary">
            Resume
          </Link>
        </section>
      )}

      {finished && !inProgress && (
        <Link href="/results" className="card flex items-center justify-between font-semibold">
          <span>View your last results</span>
          <span aria-hidden>→</span>
        </Link>
      )}

      <section className="card space-y-5">
        <div role="tablist" aria-label="Choose a mode" className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
          {(["mock", "practice"] as Mode[]).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={cx(
                "min-h-[48px] rounded-xl px-3 text-base font-bold transition",
                mode === m ? "bg-white shadow dark:bg-slate-900" : "text-slate-600 dark:text-slate-400",
              )}
            >
              {m === "mock" ? "Mock exam" : "Practice"}
            </button>
          ))}
        </div>

        {indexError && <p className="text-red-600">Could not load the subject list. Check your connection and refresh.</p>}
        {!index && !indexError && <p className="text-slate-500">Loading subjects…</p>}

        {index && mode === "mock" && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              A timed exam like the real CBT. English is compulsory; pick up to {MAX_MOCK_SUBJECTS - 1} more subjects.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {subjects.map((s) => {
                const meta = subjectMeta(s.slug);
                const on = mockSubjects.includes(s.slug);
                const full = !on && mockSubjects.length >= MAX_MOCK_SUBJECTS;
                return (
                  <button
                    key={s.slug}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    disabled={full}
                    onClick={() => toggleMock(s.slug)}
                    className={cx(
                      "flex min-h-[60px] items-center gap-3 rounded-xl border-2 p-3 text-left transition disabled:opacity-40",
                      on ? "border-brand-600 bg-brand-50 dark:bg-brand-900/40" : "border-slate-200 dark:border-slate-700",
                    )}
                  >
                    <span aria-hidden className="text-2xl">{meta.emoji}</span>
                    <span className="flex-1">
                      <span className="block font-semibold">{meta.name}</span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        {meta.compulsory ? "Compulsory · " : ""}{Math.min(s.count, mockTarget(s.slug))} questions
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className={cx(
                        "flex h-6 w-6 items-center justify-center rounded-md border-2 text-sm font-bold",
                        on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 dark:border-slate-600",
                      )}
                    >
                      {on ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-sm font-semibold">
              {mockTotal} questions · {minutesFor(mockTotal)} minutes
            </p>
          </div>
        )}

        {index && mode === "practice" && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Answer at your own pace and see the correct answer and explanation straight away.
            </p>

            <div>
              <p className="mb-2 text-sm font-semibold">Subject</p>
              <div className="flex flex-wrap gap-2">
                {subjects.map((s) => (
                  <button
                    key={s.slug}
                    type="button"
                    onClick={() => {
                      setPracticeSubject(s.slug);
                      setTopic("");
                    }}
                    className={cx(
                      "min-h-[44px] rounded-full border-2 px-4 text-sm font-semibold",
                      practiceSubject === s.slug
                        ? "border-brand-600 bg-brand-600 text-white"
                        : "border-slate-200 dark:border-slate-700",
                    )}
                  >
                    {subjectName(s.slug)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold">Topic</p>
              <div className="flex flex-wrap gap-2">
                {[{ name: "", count: 0 }, ...practiceTopics].map((t) => (
                  <button
                    key={t.name || "all"}
                    type="button"
                    onClick={() => setTopic(t.name)}
                    className={cx(
                      "min-h-[40px] rounded-full border px-3 text-sm",
                      topic === t.name
                        ? "border-brand-600 bg-brand-50 font-semibold text-brand-800 dark:bg-brand-900/40 dark:text-brand-100"
                        : "border-slate-300 dark:border-slate-700",
                    )}
                  >
                    {t.name || "All topics"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold">How many questions</p>
              <div className="flex gap-2">
                {COUNT_CHOICES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCount(c)}
                    className={cx(
                      "min-h-[44px] min-w-[64px] rounded-full border-2 px-4 text-sm font-semibold",
                      count === c ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 dark:border-slate-700",
                    )}
                  >
                    {c === 0 ? "All" : c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-100">{error}</p>}

        <button type="button" className="btn-primary w-full" disabled={!canStart} onClick={begin}>
          {busy ? "Loading questions…" : mode === "mock" ? "Start mock exam" : "Start practice"}
        </button>
      </section>

      <section className="card flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-bold">Practise without data</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Save all questions on this device once, then use the app anywhere, even offline.
          </p>
        </div>
        <button type="button" className="btn-ghost" disabled={!index || offlineState === "busy"} onClick={saveOffline}>
          {offlineState === "busy" ? "Saving…" : offlineState === "done" ? "Saved ✓" : "Save for offline use"}
        </button>
        {offlineState === "error" && <p className="w-full text-sm text-red-600">Could not save. Check your connection and try again.</p>}
      </section>

      {hydrated && history.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-lg font-bold">Recent attempts</h2>
          <ul className="space-y-2">
            {history.slice(0, 5).map((a) => (
              <li key={a.id} className="card flex items-center justify-between gap-3 !p-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">
                    {a.mode === "mock" ? "Mock exam" : "Practice"} · {a.subjects.map(subjectName).join(", ")}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(a.date).toLocaleDateString()} · {formatDuration(a.durationSec)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold">
                    {a.correct}/{a.total}
                  </p>
                  {a.jamb && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      ~{a.jamb.score}/{a.jamb.max}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="mt-auto pb-8 pt-4 text-center text-xs text-slate-500 dark:text-slate-400">
        Practice tool for exam preparation. Scores here are estimates, not official results.
      </footer>
    </div>
  );
}
