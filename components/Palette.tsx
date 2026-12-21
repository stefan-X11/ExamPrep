"use client";

import { cx } from "@/lib/utils";

export type CellState = "empty" | "answered" | "correct" | "wrong";

export interface PaletteItem {
  index: number;
  label: number;
  state: CellState;
  flagged: boolean;
}

interface Props {
  items: PaletteItem[];
  current: number;
  onGo: (index: number) => void;
  showResult: boolean;
}

export default function Palette({ items, current, onGo, showResult }: Props) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-5">
        {items.map((it) => (
          <button
            key={it.index}
            type="button"
            onClick={() => onGo(it.index)}
            aria-label={`Question ${it.label}${it.flagged ? ", flagged" : ""}${it.state === "empty" ? ", not answered" : ""}`}
            aria-current={it.index === current ? "true" : undefined}
            className={cx(
              "relative flex h-11 items-center justify-center rounded-lg border-2 text-sm font-bold transition",
              it.state === "answered" && "border-brand-600 bg-brand-600 text-white",
              it.state === "correct" && "border-emerald-500 bg-emerald-500 text-white",
              it.state === "wrong" && "border-red-500 bg-red-500 text-white",
              it.state === "empty" &&
                "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
              it.index === current && "ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900",
            )}
          >
            {it.label}
            {it.flagged && (
              <span aria-hidden className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-amber-500 dark:border-slate-900" />
            )}
          </button>
        ))}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
        {showResult ? (
          <>
            <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-emerald-500" /> Correct</li>
            <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-500" /> Wrong</li>
          </>
        ) : (
          <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-brand-600" /> Answered</li>
        )}
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2 border-slate-300" /> Not answered</li>
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-amber-500" /> Flagged</li>
      </ul>
    </div>
  );
}
