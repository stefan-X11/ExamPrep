"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { scoreSession } from "./score";
import type { Attempt, Mode, OptionKey, Session, SessionQuestion } from "./types";
import { uid } from "./utils";

interface StartArgs {
  id?: string;
  mode: Mode;
  subjects: string[];
  questions: SessionQuestion[];
  minutes?: number;
}

interface Store {
  session: Session | null;
  history: Attempt[];
  pendingAttempts: Attempt[];
  start: (args: StartArgs) => void;
  answer: (questionId: string, option: OptionKey) => void;
  toggleFlag: (questionId: string) => void;
  goTo: (index: number) => void;
  finish: () => Attempt | null;
  markAttemptSynced: (id: string) => void;
  clear: () => void;
}

/**
 * Everything is saved to the phone/computer on every change, including the exam end time.
 * If the power goes off or the browser closes, the student resumes where they stopped
 * and the clock kept running against the real end time.
 */
export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      session: null,
      history: [],
      pendingAttempts: [],

      start: ({ id, mode, subjects, questions, minutes }) => {
        const now = Date.now();
        set({
          session: {
            id: id ?? uid(),
            mode,
            subjects,
            questions,
            answers: {},
            flagged: {},
            current: 0,
            startedAt: now,
            endsAt: mode === "mock" && minutes ? now + minutes * 60_000 : null,
            finishedAt: null,
          },
        });
      },

      answer: (questionId, option) => {
        const s = get().session;
        if (!s || s.finishedAt) return;
        // In practice mode the first answer is final, so feedback is honest.
        if (s.mode === "practice" && s.answers[questionId]) return;
        set({ session: { ...s, answers: { ...s.answers, [questionId]: option } } });
      },

      toggleFlag: (questionId) => {
        const s = get().session;
        if (!s || s.finishedAt) return;
        const flagged = { ...s.flagged };
        if (flagged[questionId]) delete flagged[questionId];
        else flagged[questionId] = true;
        set({ session: { ...s, flagged } });
      },

      goTo: (index) => {
        const s = get().session;
        if (!s || s.finishedAt) return;
        const clamped = Math.min(Math.max(index, 0), s.questions.length - 1);
        set({ session: { ...s, current: clamped } });
      },

      finish: () => {
        const s = get().session;
        if (!s || s.finishedAt) return null;
        const now = Date.now();
        const finishedAt = s.endsAt ? Math.min(now, s.endsAt) : now;
        const finished: Session = { ...s, finishedAt };
        const sc = scoreSession(finished);
        const attempt: Attempt = {
          id: uid(),
          issueId: s.id,
          mode: s.mode,
          date: finishedAt,
          subjects: s.subjects,
          total: sc.total,
          correct: sc.correct,
          answered: sc.answered,
          durationSec: Math.round((finishedAt - s.startedAt) / 1000),
          jamb: sc.jamb,
        };
        set({
          session: finished,
          history: [attempt, ...get().history].slice(0, 100),
          pendingAttempts: [attempt, ...get().pendingAttempts],
        });
        return attempt;
      },

      markAttemptSynced: (id) => set((state) => ({ pendingAttempts: state.pendingAttempts.filter((attempt) => attempt.id !== id) })),

      clear: () => set({ session: null }),
    }),
    {
      name: "examready-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ session: state.session, history: state.history, pendingAttempts: state.pendingAttempts }),
    },
  ),
);
