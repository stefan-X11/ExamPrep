"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import ConfirmModal from "@/components/ConfirmModal";
import Palette, { type CellState, type PaletteItem } from "@/components/Palette";
import QuestionCard from "@/components/QuestionCard";
import ThemeToggle from "@/components/ThemeToggle";
import { TimerPill, useCountdown } from "@/components/Timer";
import TutorSlot from "@/components/TutorSlot";
import { useHydrated } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { subjectName } from "@/lib/subjects";
import { OPTION_KEYS, type Session } from "@/lib/types";
import { cx } from "@/lib/utils";

export default function SessionPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const session = useStore((s) => s.session);

  useEffect(() => {
    if (!hydrated) return;
    if (!session) router.replace("/");
    else if (session.finishedAt) router.replace("/results");
  }, [hydrated, session, router]);

  if (!hydrated || !session || session.finishedAt) {
    return <div className="flex min-h-dvh items-center justify-center text-slate-500">Loading…</div>;
  }
  return <ActiveSession session={session} />;
}

function ActiveSession({ session }: { session: Session }) {
  const router = useRouter();
  const answer = useStore((s) => s.answer);
  const toggleFlag = useStore((s) => s.toggleFlag);
  const goTo = useStore((s) => s.goTo);
  const finish = useStore((s) => s.finish);
  const markAttemptSynced = useStore((s) => s.markAttemptSynced);

  const [showPalette, setShowPalette] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const { questions, current, answers, flagged, mode } = session;
  const isMock = mode === "mock";
  const q = questions[current];
  const chosen = answers[q.id];
  const reveal = !isMock && !!chosen;

  const submit = useCallback(async () => {
    const attempt = finish();
    if (attempt?.issueId) {
      try {
        const response = await fetch("/api/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(attempt),
        });
        if (response.ok) {
          markAttemptSynced(attempt.id);
        } else {
          window.alert("Your result is saved on this device but could not be synced to your account. It will retry when you open your dashboard online.");
        }
      } catch {
        window.alert("Your result is saved on this device but could not be synced to your account. It will retry when you open your dashboard online.");
      }
    }
    router.replace("/results");
  }, [finish, markAttemptSynced, router]);

  const left = useCountdown(session.endsAt, submit);

  // Questions of the subject currently on screen (the palette only shows these, like the real CBT).
  const subjectItems = useMemo(
    () => questions.map((x, i) => ({ x, i })).filter(({ x }) => x.subject === q.subject),
    [questions, q.subject],
  );
  const position = subjectItems.findIndex((e) => e.i === current);

  const paletteItems: PaletteItem[] = subjectItems.map(({ x, i }, n) => {
    const a = answers[x.id];
    let state: CellState = "empty";
    if (a) state = isMock ? "answered" : a === x.answer ? "correct" : "wrong";
    return { index: i, label: n + 1, state, flagged: !!flagged[x.id] };
  });

  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.keys(flagged).length;
  const unanswered = questions.length - answeredCount;
  const isLast = current === questions.length - 1;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [current]);

  // Keyboard shortcuts for computer labs: A-D or 1-4 to answer, arrows to move, F to flag.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirming || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const byLetter = OPTION_KEYS.find((o) => o.toLowerCase() === k);
      const byNumber = ["1", "2", "3", "4"].indexOf(k);
      if (byLetter) answer(q.id, byLetter);
      else if (byNumber >= 0) answer(q.id, OPTION_KEYS[byNumber]);
      else if (k === "arrowright" || k === "n") goTo(current + 1);
      else if (k === "arrowleft" || k === "p") goTo(current - 1);
      else if (k === "f") toggleFlag(q.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirming, answer, goTo, toggleFlag, current, q.id]);

  const onNext = () => (isLast ? setConfirming(true) : goTo(current + 1));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className={cx(
        "sticky top-0 z-20 border-b backdrop-blur",
        isMock
          ? "border-brand-800 bg-brand-700 text-white"
          : "border-slate-200 bg-white/95 dark:border-slate-800 dark:bg-slate-900/95",
      )}>
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2 md:px-5">
          <div className="min-w-0 flex-1">
            <p className={cx("truncate text-xs font-bold uppercase tracking-wide", isMock ? "text-emerald-100" : "text-slate-500 dark:text-slate-400")}>
              {isMock ? "UTME CBT · Mock examination" : "Practice"}
            </p>
            <p className="truncate text-base font-bold">
              {subjectName(q.subject)} · Question {position + 1} of {subjectItems.length}
            </p>
          </div>
          {isMock && left !== null && <TimerPill ms={left} />}
          <ThemeToggle compact />
          <button type="button" className={cx("!min-h-[44px] !px-4", isMock ? "rounded-lg bg-amber-400 font-bold text-slate-950 hover:bg-amber-300" : "btn-primary")} onClick={() => setConfirming(true)}>
            {isMock ? "Submit" : "Finish"}
          </button>
        </div>

        {session.subjects.length > 1 && (
          <div role="tablist" aria-label="Exam subjects" className="mx-auto flex max-w-6xl gap-1 overflow-x-auto border-b border-slate-200 bg-slate-100 px-3 dark:border-slate-800 dark:bg-slate-950 md:px-5">
            {session.subjects.map((slug) => {
              const first = questions.findIndex((x) => x.subject === slug);
              const inSubject = questions.filter((x) => x.subject === slug);
              const done = inSubject.filter((x) => answers[x.id]).length;
              const active = slug === q.subject;
              return (
                <button
                  key={slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => goTo(first)}
                  className={cx(
                    "min-h-[44px] shrink-0 border-b-2 px-3 text-sm font-semibold",
                    active
                      ? "border-brand-600 text-brand-700 dark:text-brand-100"
                      : "border-transparent text-slate-500 dark:text-slate-400",
                  )}
                >
                  {subjectName(slug)}
                  <span className="ml-1.5 text-xs opacity-70">
                    {done}/{inSubject.length}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="h-1 bg-slate-200 dark:bg-slate-800" aria-hidden>
          <div className="h-full bg-brand-600 transition-all" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-4 p-3 pb-32 md:grid-cols-[minmax(0,1fr)_280px] md:p-5 md:pb-32">
        <section className="space-y-4">
          <QuestionCard
            q={q}
            label={`Question ${position + 1}`}
            selected={chosen}
            reveal={reveal}
            locked={!isMock && !!chosen}
            onSelect={(k) => answer(q.id, k)}
          />

          {reveal && (
            <div className={cx("card border-l-4", chosen === q.answer ? "border-l-emerald-500" : "border-l-red-500")}>
              <p className="font-bold">
                {chosen === q.answer ? "Correct!" : `Not quite. The answer is ${q.answer}: ${q.options[q.answer]}`}
              </p>
              {q.explanation && (
                <p className="mt-1 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">{q.explanation}</p>
              )}
              <TutorSlot />
            </div>
          )}
        </section>

        <aside className="hidden md:block">
          <div className="card sticky top-32 space-y-3">
            <div>
              <h2 className="font-bold">{isMock ? "Question navigation" : subjectName(q.subject)}</h2>
              {isMock && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subjectName(q.subject)} · {subjectItems.length} questions</p>}
            </div>
            <Palette items={paletteItems} current={current} onGo={goTo} showResult={!isMock} />
          </div>
        </aside>
      </main>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 pt-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 md:px-5">
          <button type="button" className="btn-ghost flex-1" disabled={current === 0} onClick={() => goTo(current - 1)}>
            ← Prev
          </button>
          <button
            type="button"
            aria-label={flagged[q.id] ? "Remove flag" : "Flag for review"}
            aria-pressed={!!flagged[q.id]}
            onClick={() => toggleFlag(q.id)}
            className={cx(
              "btn-ghost !px-0 w-12",
              flagged[q.id] && "!border-amber-500 !bg-amber-50 dark:!bg-amber-950",
            )}
          >
            <span aria-hidden>🚩</span>
          </button>
          <button type="button" aria-label="Show all questions" className="btn-ghost !px-0 w-12 md:hidden" onClick={() => setShowPalette(true)}>
            <span aria-hidden>▦</span>
          </button>
          <button type="button" className="btn-primary flex-1" onClick={onNext}>
            {isLast ? (isMock ? "Submit" : "Finish") : "Next →"}
          </button>
        </div>
      </nav>

      {showPalette && (
        <div className="fixed inset-0 z-40 flex items-end bg-black/50 md:hidden" onClick={() => setShowPalette(false)}>
          <div
            className="safe-bottom max-h-[75dvh] w-full space-y-3 overflow-y-auto rounded-t-2xl bg-white p-4 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold">{subjectName(q.subject)}</h2>
              <button type="button" className="btn-ghost !min-h-[40px] !px-4" onClick={() => setShowPalette(false)}>
                Close
              </button>
            </div>
            <Palette
              items={paletteItems}
              current={current}
              showResult={!isMock}
              onGo={(i) => {
                goTo(i);
                setShowPalette(false);
              }}
            />
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirming}
        title={isMock ? "Submit your exam?" : "Finish practice?"}
        confirmLabel={isMock ? "Yes, submit" : "Yes, finish"}
        onConfirm={submit}
        onCancel={() => setConfirming(false)}
      >
        <p>
          You answered <strong>{answeredCount}</strong> of <strong>{questions.length}</strong> questions.
        </p>
        {unanswered > 0 && <p className="font-semibold text-amber-700 dark:text-amber-300">{unanswered} not answered yet.</p>}
        {flaggedCount > 0 && <p>{flaggedCount} flagged for review.</p>}
        {isMock && <p>You cannot change your answers after you submit.</p>}
      </ConfirmModal>
    </div>
  );
}
