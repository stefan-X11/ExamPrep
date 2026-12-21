"use client";

import { useEffect, useRef, useState } from "react";
import { cx, formatClock } from "@/lib/utils";

/**
 * Counts down to a fixed end time (not "seconds left"), so a reload, a sleeping phone
 * or a power cut cannot give the student extra time. Calls onEnd once when time is up.
 */
export function useCountdown(endsAt: number | null, onEnd: () => void): number | null {
  const [left, setLeft] = useState<number | null>(endsAt ? Math.max(0, endsAt - Date.now()) : null);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    if (!endsAt) {
      setLeft(null);
      return;
    }
    let fired = false;
    const tick = () => {
      const ms = Math.max(0, endsAt - Date.now());
      setLeft(ms);
      if (ms <= 0 && !fired) {
        fired = true;
        onEndRef.current();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [endsAt]);

  return left;
}

export function TimerPill({ ms }: { ms: number }) {
  const low = ms < 5 * 60_000;
  return (
    <div
      role="timer"
      aria-label="Time left"
      className={cx(
        "rounded-lg px-3 py-1.5 font-mono text-base font-bold tabular-nums",
        low ? "bg-red-600 text-white" : "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900",
        ms < 60_000 && "animate-pulse",
      )}
    >
      {formatClock(ms)}
    </div>
  );
}
