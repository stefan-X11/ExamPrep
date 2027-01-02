import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scoreSession } from "../lib/score";
import type { Session } from "../lib/types";

function makeSession(subjects: { slug: string; total: number; correct: number }[]): Session {
  let number = 0;
  const questions = subjects.flatMap(({ slug, total }) =>
    Array.from({ length: total }, () => {
      number += 1;
      return {
        id: String(number),
        number,
        subject: slug,
        topic: "General",
        question: "Question",
        options: { A: "A", B: "B", C: "C", D: "D" },
        answer: "A" as const,
      };
    }),
  );
  const answers = Object.fromEntries(
    subjects.flatMap(({ slug, total, correct }) => {
      const subjectQuestions = questions.filter((question) => question.subject === slug);
      return subjectQuestions.slice(0, correct).map((question) => [question.id, "A" as const]);
    }),
  );

  return {
    id: "attempt",
    mode: "mock",
    subjects: subjects.map(({ slug }) => slug),
    questions,
    answers,
    flagged: {},
    current: 0,
    startedAt: 0,
    endsAt: null,
    finishedAt: 1,
  };
}

describe("scoreSession", () => {
  it("reports mock exams on a fixed 400-point scale", () => {
    const score = scoreSession(makeSession([
      { slug: "english", total: 2, correct: 1 },
      { slug: "mathematics", total: 2, correct: 2 },
      { slug: "biology", total: 2, correct: 0 },
      { slug: "chemistry", total: 2, correct: 1 },
    ]));

    assert.deepEqual(score.jamb, { score: 200, max: 400 });
  });

  it("keeps the 400-point maximum when a mock has fewer than four subjects", () => {
    const score = scoreSession(makeSession([{ slug: "english", total: 2, correct: 1 }]));

    assert.deepEqual(score.jamb, { score: 50, max: 400 });
  });
});
