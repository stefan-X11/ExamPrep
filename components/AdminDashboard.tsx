"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { facultyForSubject, SUBJECTS, subjectName } from "@/lib/subjects";
import type { OptionKey, Question, QuestionIndex } from "@/lib/types";

interface Overview {
  users: number;
  attempts: number;
  questions: number;
  usersList: { id: string; email: string; full_name: string; account_type: string; state: string | null; created_at: string }[];
  recentAttempts: { id: string; user_id: string; mode: "mock" | "practice"; attempted_at: string; subjects: string[]; total: number; correct: number }[];
}

interface EditableQuestion extends Question {
  subject: string;
  passage?: string | null;
}

const EMPTY_QUESTION: EditableQuestion = {
  id: "",
  subject: "english",
  number: 1,
  topic: "",
  question: "",
  options: { A: "", B: "", C: "", D: "" },
  answer: "A",
  explanation: "",
  status: "published",
};

const QUESTION_PACK_TEMPLATE = {
  subject: "biology",
  year: null,
  passages: [],
  questions: [],
};

const accountLabels: Record<string, string> = {
  student: "Student",
  school: "School",
  ict_center: "Computer / ICT center",
  training_center: "Training center",
};

export default function AdminDashboard() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [subjectCatalog, setSubjectCatalog] = useState<QuestionIndex["subjects"]>([]);
  const [questions, setQuestions] = useState<EditableQuestion[]>([]);
  const [questionCount, setQuestionCount] = useState(0);
  const [questionOffset, setQuestionOffset] = useState(0);
  const [form, setForm] = useState<EditableQuestion>(EMPTY_QUESTION);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setError("");
    const [overviewResponse, questionsResponse, subjectsResponse] = await Promise.all([
      fetch("/api/admin/overview", { cache: "no-store" }),
      fetch(`/api/admin/questions?offset=${questionOffset}`, { cache: "no-store" }),
      fetch("/api/question-index", { cache: "no-store" }),
    ]);
    const [overviewBody, questionsBody, subjectsBody] = await Promise.all([
      overviewResponse.json(),
      questionsResponse.json(),
      subjectsResponse.json(),
    ]);
    if (!overviewResponse.ok) throw new Error(overviewBody.error ?? "Could not load admin overview.");
    if (!questionsResponse.ok) throw new Error(questionsBody.error ?? "Could not load questions.");
    if (!subjectsResponse.ok) throw new Error(subjectsBody.error ?? "Could not load subject analytics.");
    setOverview(overviewBody);
    setQuestions(questionsBody.questions);
    setQuestionCount(questionsBody.count);
    const availableSubjects = new Map(
      subjectsBody.subjects.map(
        (subject: QuestionIndex["subjects"][number]): [string, QuestionIndex["subjects"][number]] => [subject.slug, subject],
      ),
    );
    const configuredSubjects = SUBJECTS.map((subject) =>
      availableSubjects.get(subject.slug) ?? { slug: subject.slug, name: subject.name, count: 0, topics: [] },
    );
    const additionalSubjects = subjectsBody.subjects.filter(
      (subject: QuestionIndex["subjects"][number]) => !SUBJECTS.some((configured) => configured.slug === subject.slug),
    );
    setSubjectCatalog([...configuredSubjects, ...additionalSubjects]);
  }, [questionOffset]);

  useEffect(() => {
    loadData().catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Could not load admin data."));
  }, [loadData]);

  function updateField<K extends keyof EditableQuestion>(field: K, value: EditableQuestion[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateOption(key: OptionKey, value: string) {
    setForm((current) => ({ ...current, options: { ...current.options, [key]: value } }));
  }

  function beginEdit(question: EditableQuestion) {
    setEditing(true);
    setForm({ ...question });
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeEdit(clearNotice = true) {
    setEditing(false);
    setForm(EMPTY_QUESTION);
    if (clearNotice) setNotice("");
  }

  async function saveQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/questions/${encodeURIComponent(form.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save question.");
      setNotice("Question updated.");
      closeEdit(false);
      await loadData();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save question.");
    } finally {
      setBusy(false);
    }
  }

  async function importQuestions(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const importForm = event.currentTarget;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/questions/import", {
        method: "POST",
        body: new FormData(importForm),
      });
      const result = await response.json();
      if (!response.ok) {
        const rowDetails = Array.isArray(result.invalidRows) ? ` Invalid row numbers: ${result.invalidRows.join(", ")}.` : "";
        throw new Error(`${result.error ?? "Could not import questions."}${rowDetails}`);
      }

      setNotice(`Imported ${result.inserted} new questions. Skipped ${result.skippedDuplicates} duplicate IDs; existing questions were left unchanged.`);
      importForm.reset();
      try {
        await loadData();
      } catch {
        setError("The import succeeded, but the admin lists could not refresh. Reload the page to see the questions.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not import questions.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteQuestion(question: EditableQuestion) {
    if (!window.confirm(`Delete question ${question.id}? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/questions/${encodeURIComponent(question.id)}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not delete question.");
      setNotice("Question deleted.");
      if (form.id === question.id) closeEdit(false);
      await loadData();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete question.");
    } finally {
      setBusy(false);
    }

  }

  function downloadTemplate() {
    const blob = new Blob([JSON.stringify(QUESTION_PACK_TEMPLATE, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "examready-question-pack.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-5 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-200">Administration</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">ExamReady control center</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <ThemeToggle />
          <Link href="/dashboard" className="btn-ghost">User dashboard</Link>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800 dark:bg-red-950 dark:text-red-100">{error}</p>}
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-100">{notice}</p>}

      <section className="grid gap-3 sm:grid-cols-3" aria-label="System totals">
        {[
          ["Accounts", overview?.users],
          ["Attempts", overview?.attempts],
          ["Questions", overview?.questions],
        ].map(([label, value]) => (
          <article key={String(label)} className="card">
            <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-1 text-3xl font-extrabold">{value ?? "—"}</p>
          </article>
        ))}
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Accounts</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700"><th className="p-2">Full name</th><th className="p-2">Email</th><th className="p-2">Account type</th><th className="p-2">State</th><th className="p-2">Joined</th></tr></thead>
            <tbody>{overview?.usersList.map((user) => (
              <tr key={user.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-2">{user.full_name || "—"}</td>
                <td className="p-2">{user.email}</td>
                <td className="p-2">{accountLabels[user.account_type] ?? user.account_type}</td>
                <td className="p-2">{user.state || "—"}</td>
                <td className="p-2">{new Date(user.created_at).toLocaleDateString()}</td>
              </tr>
            ))}</tbody>
          </table>
          {!overview?.usersList.length && <p className="py-3 text-sm text-slate-500">No accounts to show.</p>}
        </div>
      </section>

      <section className="card space-y-3">
        <div>
          <h2 className="text-xl font-bold">Subject analytics</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Question-bank coverage and subject participation in the 100 most recent attempts.
          </p>
        </div>
        {subjectCatalog.length === 0 ? (
          <p className="text-sm text-slate-500">No published questions are available yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {subjectCatalog.map((subject) => {
              const recentCount = overview?.recentAttempts.filter((attempt) => attempt.subjects.includes(subject.slug)).length ?? 0;
              const totalRecent = overview?.recentAttempts.length ?? 0;
              const participation = totalRecent ? Math.round((recentCount / totalRecent) * 100) : 0;
              return (
                <article key={subject.slug} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold">{subjectName(subject.slug)}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{facultyForSubject(subject.slug)}</p>
                    </div>
                    <span className="chip shrink-0">{subject.count} questions</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                    <span>{subject.topics.length} topics</span>
                    <span>{recentCount} of {totalRecent} recent attempts</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${subjectName(subject.slug)} participation`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={participation}
                    className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
                  >
                    <div className="h-full rounded-full bg-brand-600" style={{ width: `${participation}%` }} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">Recent exam activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700"><th className="p-2">Date</th><th className="p-2">Account</th><th className="p-2">Mode</th><th className="p-2">Subjects</th><th className="p-2">Score</th></tr></thead>
            <tbody>{overview?.recentAttempts.map((attempt) => {
              const email = overview.usersList.find((user) => user.id === attempt.user_id)?.email ?? attempt.user_id;
              return <tr key={attempt.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-2">{new Date(attempt.attempted_at).toLocaleString()}</td>
                <td className="p-2">{email}</td>
                <td className="p-2 capitalize">{attempt.mode}</td>
                <td className="p-2">{attempt.subjects.join(", ")}</td>
                <td className="p-2">{attempt.correct}/{attempt.total}</td>
              </tr>;
            })}</tbody>
          </table>
          {!overview?.recentAttempts.length && <p className="py-3 text-sm text-slate-500">No completed attempts yet.</p>}
        </div>
      </section>

      <section className={editing ? "grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : ""}>
        {editing && <form className="card space-y-3" onSubmit={saveQuestion}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold">Edit question</h2>
            <button className="btn-ghost !min-h-10 !px-3 !py-1 text-sm" type="button" onClick={() => closeEdit()}>Close edit</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-semibold">Question ID
              <input required value={form.id} readOnly={editing} onChange={(event) => updateField("id", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <label className="space-y-1 text-sm font-semibold">Subject
              <select value={form.subject} onChange={(event) => updateField("subject", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950">
                {SUBJECTS.map((subject) => <option key={subject.slug} value={subject.slug}>{subject.name}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-sm font-semibold">Question number
              <input type="number" min={1} required value={form.number} onChange={(event) => updateField("number", Number(event.target.value))} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <label className="space-y-1 text-sm font-semibold">Question year (optional)
              <input type="number" min={1900} max={2100} value={form.year ?? ""} onChange={(event) => updateField("year", event.target.value ? Number(event.target.value) : null)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <label className="space-y-1 text-sm font-semibold">Topic
              <input required value={form.topic} onChange={(event) => updateField("topic", event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950" />
            </label>
          </div>
          <label className="block space-y-1 text-sm font-semibold">Question
            <textarea required rows={3} value={form.question} onChange={(event) => updateField("question", event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-3 font-normal dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            {(["A", "B", "C", "D"] as const).map((key) => (
              <label key={key} className="space-y-1 text-sm font-semibold">Option {key}
                <input required value={form.options[key]} onChange={(event) => updateOption(key, event.target.value)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950" />
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-semibold">Correct answer
              <select value={form.answer} onChange={(event) => updateField("answer", event.target.value as OptionKey)} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950">
                {(["A", "B", "C", "D"] as const).map((key) => <option key={key} value={key}>{key}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-sm font-semibold">Status
              <select value={form.status ?? "published"} onChange={(event) => updateField("status", event.target.value as Question["status"])} className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950">
                {(["draft", "unverified", "reviewed", "published"] as const).map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-sm font-semibold">Explanation
            <textarea rows={2} value={form.explanation ?? ""} onChange={(event) => updateField("explanation", event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-3 font-normal dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <label className="block space-y-1 text-sm font-semibold">Passage (optional)
            <textarea rows={3} value={form.passage ?? ""} onChange={(event) => updateField("passage", event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white p-3 font-normal dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <button type="submit" className="btn-primary w-full" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
        </form>}

        <details className="card">
          <summary className="cursor-pointer list-none rounded-lg font-semibold">
            <span className="flex items-center justify-between gap-3">
              <span>
                <span className="block text-xl font-bold">Question bank</span>
                <span className="block text-sm font-normal text-slate-500 dark:text-slate-400">{questionCount} questions · Open to review</span>
              </span>
              <span aria-hidden="true" className="text-xl">⌄</span>
            </span>
          </summary>
          <div className="mt-4 space-y-3">
          <p className="text-sm text-slate-500">Showing {questionOffset + 1}–{Math.min(questionOffset + questions.length, questionCount)} of {questionCount}. Draft and unverified items are not issued to students.</p>
          <div className="max-h-[720px] space-y-2 overflow-y-auto">
            {questions.map((question) => (
              <article key={question.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{question.subject} · {question.topic} · #{question.number}{question.year ? ` · ${question.year}` : ""}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{question.question}</p>
                    <span className="chip mt-2">{question.status}</span>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button className="btn-ghost !min-h-9 !px-3 !py-1 text-sm" type="button" onClick={() => beginEdit(question)}>Edit</button>
                    <button className="btn-ghost !min-h-9 !px-3 !py-1 text-sm text-red-700 dark:text-red-300" type="button" disabled={busy} onClick={() => deleteQuestion(question)}>Delete</button>
                  </div>
                </div>
              </article>
            ))}
            {!questions.length && <p className="py-4 text-sm text-slate-500">No questions found.</p>}
          </div>
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="btn-ghost !min-h-10 !px-3 text-sm" disabled={questionOffset === 0} onClick={() => setQuestionOffset((offset) => Math.max(0, offset - 100))}>Previous</button>
            <button type="button" className="btn-ghost !min-h-10 !px-3 text-sm" disabled={questionOffset + 100 >= questionCount} onClick={() => setQuestionOffset((offset) => offset + 100)}>Next</button>
          </div>
          </div>
        </details>
      </section>

    <form className="card space-y-3" onSubmit={importQuestions}>
      <div>
        <h2 className="text-xl font-bold">Append questions from JSON</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Upload a subject question pack or an array of question objects. Existing questions are kept; IDs already in the bank are skipped. Maximum 1,000 questions per file (5 MB).
        </p>
      </div>
      <label className="block space-y-1 text-sm font-semibold">Question JSON file
        <input required type="file" name="file" accept=".json,application/json" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-semibold dark:file:bg-slate-800" />
      </label>
      <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Importing…" : "Import questions"}</button>
      <details className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
        <summary className="cursor-pointer font-semibold">See JSON format and download an empty template</summary>
        <div className="mt-3 space-y-3 text-slate-600 dark:text-slate-400">
          <p>A file can be a subject pack object, an array of question objects, or one question object. A subject pack can provide a default subject and year for all questions.</p>
          <p><strong>Required question fields:</strong> <code>id</code>, <code>number</code>, <code>topic</code>, <code>question</code>, <code>options</code> with A/B/C/D, and <code>answer</code>. A subject is required either in the pack or on each question.</p>
          <p><strong>Optional fields:</strong> <code>subject</code>, <code>year</code>, <code>explanation</code>, <code>image</code>, <code>passage_id</code>, <code>passage</code>, and <code>status</code> (<code>draft</code>, <code>unverified</code>, <code>reviewed</code>, or <code>published</code>). Pack-level <code>passages</code> maps passage IDs to text.</p>
          <pre className="max-h-80 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-100">{JSON.stringify(QUESTION_PACK_TEMPLATE, null, 2)}</pre>
          <button type="button" className="btn-ghost" onClick={downloadTemplate}>Download empty JSON template</button>
        </div>
      </details>
    </form>

    </main>
  );
}
