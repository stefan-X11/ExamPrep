import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseAdminQuestionImport } from "../lib/admin-question-import";

const question = {
  id: "bio-2024-001",
  number: 1,
  topic: "Cell biology",
  question: "Which organelle releases energy?",
  options: { A: "Ribosome", B: "Mitochondrion", C: "Nucleus", D: "Golgi body" },
  answer: "B",
};

describe("parseAdminQuestionImport", () => {
  it("inherits subject, year, and passages from a question pack", () => {
    const result = parseAdminQuestionImport({
      subject: "Biology",
      year: 2024,
      passages: [{ id: "passage-1", text: "A short passage." }],
      questions: [{ ...question, passage_id: "passage-1" }],
    });

    assert.equal(result.error, undefined);
    assert.equal(result.questions[0]?.subject, "biology");
    assert.equal(result.questions[0]?.year, 2024);
    assert.equal(result.questions[0]?.passage, "A short passage.");
  });

  it("uses each question's year and skips duplicate IDs within an upload", () => {
    const result = parseAdminQuestionImport([
      { ...question, subject: "biology", year: 2022 },
      { ...question, subject: "biology", year: 2021 },
    ]);

    assert.equal(result.questions.length, 1);
    assert.equal(result.questions[0]?.year, 2022);
    assert.equal(result.duplicateIds, 1);
  });

  it("flattens an array of yearly question packs", () => {
    const result = parseAdminQuestionImport([
      {
        subject: "biology",
        year: 1999,
        questions: [{ ...question, id: "bio-1999-001" }],
      },
      {
        subject: "biology",
        year: 2000,
        questions: [{ ...question, id: "bio-2000-001" }],
      },
    ]);

    assert.equal(result.error, undefined);
    assert.equal(result.questions.length, 2);
    assert.equal(result.questions[0]?.subject, "biology");
    assert.equal(result.questions[0]?.year, 1999);
    assert.equal(result.questions[1]?.year, 2000);
  });

  it("rejects malformed rows and unsupported question years", () => {
    const result = parseAdminQuestionImport([
      { ...question, subject: "biology", year: 1800 },
      { ...question, id: "../invalid", subject: "biology" },
    ]);

    assert.ok(result.error);
    assert.deepEqual(result.invalidRows, [1, 2]);
    assert.equal(result.questions.length, 0);
  });
});
