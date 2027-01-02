import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseAdminQuestion } from "../lib/admin-question";

const validQuestion = {
  id: "eng-101",
  subject: "english",
  number: 1,
  topic: "Grammar",
  question: "Choose the correct word.",
  options: { A: "one", B: "two", C: "three", D: "four" },
  answer: "A",
};

describe("parseAdminQuestion", () => {
  it("normalizes valid question data and makes published questions available", () => {
    assert.deepEqual(parseAdminQuestion(validQuestion), {
      ...validQuestion,
      explanation: undefined,
      image: null,
      passage_id: null,
      passage: null,
      year: null,
      status: "published",
      is_published: true,
    });
  });

  it("keeps draft content out of the student question feed", () => {
    const parsed = parseAdminQuestion({ ...validQuestion, status: "draft" });
    assert.equal(parsed?.is_published, false);
  });

  it("rejects invalid IDs, incomplete answer options, and invalid answer keys", () => {
    assert.equal(parseAdminQuestion({ ...validQuestion, id: "../eng-101" }), null);
    assert.equal(parseAdminQuestion({ ...validQuestion, options: { ...validQuestion.options, D: "" } }), null);
    assert.equal(parseAdminQuestion({ ...validQuestion, answer: "E" }), null);
  });

  it("rejects demo sample questions", () => {
    assert.equal(parseAdminQuestion({ ...validQuestion, status: "sample" }), null);
  });
});
