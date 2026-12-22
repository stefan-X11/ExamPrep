"use client";

import { OPTION_KEYS, type OptionKey, type SessionQuestion } from "@/lib/types";
import { cx } from "@/lib/utils";

interface Props {
  q: SessionQuestion;
  label: string;
  selected?: OptionKey;
  reveal: boolean;
  locked?: boolean;
  onSelect: (key: OptionKey) => void;
}

export default function QuestionCard({ q, label, selected, reveal, locked, onSelect }: Props) {
  return (
    <article className="card space-y-4">
      {q.passage && (
        <div className="rounded-xl bg-slate-100 p-3 text-[15px] leading-relaxed dark:bg-slate-800">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Read the passage
          </p>
          <p className="whitespace-pre-line">{q.passage}</p>
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="chip">{label}</span>
        <span>{q.topic}</span>
        {q.year != null && <span className="chip">Year {q.year}</span>}
      </div>

      <p className="whitespace-pre-line text-lg font-medium leading-snug md:text-xl">{q.question}</p>

      {q.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={q.image} alt="Diagram for this question" className="max-h-64 w-auto rounded-lg" />
      )}

      <div role="radiogroup" aria-label="Answer options" className="grid gap-2.5">
        {OPTION_KEYS.map((k) => {
          const isSelected = selected === k;
          const isCorrect = reveal && q.answer === k;
          const isWrong = reveal && isSelected && q.answer !== k;
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={locked}
              onClick={() => onSelect(k)}
              className={cx(
                "flex min-h-[52px] w-full items-start gap-3 rounded-xl border-2 p-3 text-left text-base transition",
                isCorrect
                  ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950"
                  : isWrong
                    ? "border-red-500 bg-red-50 dark:bg-red-950"
                    : isSelected
                      ? "border-brand-600 bg-brand-50 dark:bg-brand-900/40"
                      : "border-slate-200 bg-white hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-500",
              )}
            >
              <span
                className={cx(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  isCorrect
                    ? "bg-emerald-500 text-white"
                    : isWrong
                      ? "bg-red-500 text-white"
                      : isSelected
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
                )}
              >
                {k}
              </span>
              <span className="flex-1 leading-snug">{q.options[k]}</span>
              {isCorrect && <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Correct</span>}
              {isWrong && <span className="text-sm font-semibold text-red-700 dark:text-red-300">Your answer</span>}
            </button>
          );
        })}
      </div>
    </article>
  );
}
