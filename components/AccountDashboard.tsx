"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { useStore } from "@/lib/store";

interface AccountData {
  email: string;
  isAdmin: boolean;
  profile: {
    full_name: string;
    account_type: string;
    created_at: string;
    trial_ends_at: string;
    trial_questions_reserved: number;
  };
  questionsRemaining: number;
  trialExpired: boolean;
}

interface Attempt {
  id: string;
  mode: "mock" | "practice";
  attempted_at: string;
  subjects: string[];
  total: number;
  correct: number;
  answered: number;
  duration_sec: number;
  jamb: { score: number; max: number } | null;
}

const accountLabels: Record<string, string> = {
  student: "Student",
  school: "School",
  ict_center: "Computer / ICT center",
  training_center: "Training center",
};

function remainingDays(end: string): number {
  return Math.max(0, Math.ceil((new Date(end).getTime() - Date.now()) / 86_400_000));
}

export default function AccountDashboard() {
  const [account, setAccount] = useState<AccountData | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [error, setError] = useState("");
  const pendingAttempts = useStore((state) => state.pendingAttempts);
  const markAttemptSynced = useStore((state) => state.markAttemptSynced);

  useEffect(() => {
    Promise.all([
      fetch("/api/me", { cache: "no-store" }),
      fetch("/api/attempts", { cache: "no-store" }),
    ]).then(async ([accountResponse, attemptsResponse]) => {
      const accountBody = await accountResponse.json();
      const attemptsBody = await attemptsResponse.json();
      if (!accountResponse.ok) throw new Error(accountBody.error ?? "Could not load account.");
      if (!attemptsResponse.ok) throw new Error(attemptsBody.error ?? "Could not load history.");
      setAccount(accountBody);
      setAttempts(attemptsBody.attempts);
    }).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load account data."));
  }, []);

  useEffect(() => {
    if (!account || pendingAttempts.length === 0) return;
    for (const attempt of pendingAttempts) {
      if (!attempt.issueId) continue;
      fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attempt),
      }).then((response) => {
        if (!response.ok) {
          setError("Some offline attempts could not be synced. They remain saved on this device and will be retried.");
          return;
        }
        setAttempts((current) => current.some((saved) => saved.id === attempt.id)
          ? current
          : [{
              id: attempt.id,
              mode: attempt.mode,
              attempted_at: new Date(attempt.date).toISOString(),
              subjects: attempt.subjects,
              total: attempt.total,
              correct: attempt.correct,
              answered: attempt.answered,
              duration_sec: attempt.durationSec,
              jamb: attempt.jamb,
            }, ...current]);
        markAttemptSynced(attempt.id);
      }).catch(() => {
        setError("Some offline attempts could not be synced. They remain saved on this device and will be retried.");
      });
    }
  }, [account, pendingAttempts, markAttemptSynced]);

  async function signOut() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Sign out is unavailable because Supabase is not configured.");
      return;
    }
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      setError(`Could not sign out: ${signOutError.message}`);
      return;
    }
    window.location.assign("/");
  }

  const trialBlocked = !!account && (account.trialExpired || account.questionsRemaining === 0);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-5 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/" className="text-sm font-semibold text-brand-700 dark:text-brand-200">← ExamReady NG</Link>
          <h1 className="mt-2 text-3xl font-extrabold">Your dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400">{account?.profile.full_name || account?.email || "Loading account…"}</p>
          {account?.profile.full_name && account.profile.full_name !== account.email && <p className="text-sm text-slate-500 dark:text-slate-400">{account.email}</p>}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <ThemeToggle />
          {account?.isAdmin && <Link href="/admin" className="btn-ghost">Admin dashboard</Link>}
          <button type="button" className="btn-ghost" onClick={signOut}>Sign out</button>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800 dark:bg-red-950 dark:text-red-100">{error}</p>}

      {account && (
        <>
          <section className="grid gap-3 sm:grid-cols-3">
            <article className="card">
              <p className="text-sm text-slate-500 dark:text-slate-400">Account type</p>
              <p className="mt-1 text-xl font-bold">{accountLabels[account.profile.account_type] ?? account.profile.account_type}</p>
            </article>
            <article className="card">
              <p className="text-sm text-slate-500 dark:text-slate-400">Trial time remaining</p>
              <p className="mt-1 text-xl font-bold">{account.trialExpired ? "Ended" : `${remainingDays(account.profile.trial_ends_at)} days`}</p>
            </article>
            <article className="card">
              <p className="text-sm text-slate-500 dark:text-slate-400">Trial questions remaining</p>
              <p className="mt-1 text-xl font-bold">{account.questionsRemaining} of 20</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div className="h-full bg-brand-600" style={{ width: `${(account.questionsRemaining / 20) * 100}%` }} />
              </div>
            </article>
          </section>

          <section className="card flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">{trialBlocked ? "Your trial is complete" : "Ready to continue?"}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {trialBlocked ? "Choose a subscription to keep practising. Billing is not enabled yet." : "Your remaining trial questions are reserved when each session starts."}
              </p>
            </div>
            {trialBlocked
              ? <Link className="btn-primary" href="/subscription">View subscription options</Link>
              : <Link className="btn-primary" href="/">Start practising</Link>}
          </section>
        </>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Exam history</h2>
          <span className="chip">{attempts.length} saved attempts</span>
        </div>
        {attempts.length === 0 ? (
          <div className="card text-slate-600 dark:text-slate-400">Your completed mock exams and practice sessions will appear here.</div>
        ) : (
          <ul className="space-y-2">
            {attempts.map((attempt) => (
              <li key={attempt.id} className="card flex flex-wrap items-center justify-between gap-3 !p-4">
                <div>
                  <p className="font-bold capitalize">{attempt.mode} · {attempt.subjects.join(", ")}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {new Date(attempt.attempted_at).toLocaleString()} · {Math.floor(attempt.duration_sec / 60)} min
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold">{attempt.correct}/{attempt.total}</p>
                  {attempt.jamb && <p className="text-xs text-slate-500">Est. {attempt.jamb.score}/{attempt.jamb.max}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
