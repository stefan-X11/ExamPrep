"use client";

/**
 * Placeholder for the AI tutor. It will call a server route (the API key stays on the server)
 * that is given the question, the verified answer and the student's choice.
 */
export default function TutorSlot() {
  return (
    <button
      type="button"
      disabled
      title="The AI tutor is coming in the next step"
      className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 text-sm font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-400"
    >
      <span aria-hidden>✨</span> Ask the AI tutor <span className="chip">coming soon</span>
    </button>
  );
}
