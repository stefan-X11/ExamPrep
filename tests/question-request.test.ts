import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseQuestionRequest } from "../lib/question-request";

describe("parseQuestionRequest", () => {
  it("accepts a bounded multi-subject request and normalizes an empty topic", () => {
    assert.deepEqual(
      parseQuestionRequest({ mode: "mock", subjects: ["english", "biology"], topic: "", count: 20 }),
      { mode: "mock", subjects: ["english", "biology"], topic: null, count: 20 },
    );
  });

  it("rejects duplicate or malformed subject slugs", () => {
    assert.equal(parseQuestionRequest({ mode: "practice", subjects: ["english", "english"], count: 10 }), null);
    assert.equal(parseQuestionRequest({ mode: "practice", subjects: ["../private"], count: 10 }), null);
    assert.equal(parseQuestionRequest({ mode: "practice", subjects: [], count: 10 }), null);
    assert.equal(parseQuestionRequest({ mode: "practice", subjects: ["a", "b", "c", "d", "e"], count: 10 }), null);
    assert.equal(parseQuestionRequest({ mode: "practice", subjects: Array(1), count: 10 }), null);
  });

  it("rejects fractional, negative, and oversized question counts", () => {
    for (const count of [-1, 1.5, 201, "10"]) {
      assert.equal(parseQuestionRequest({ mode: "practice", subjects: ["english"], count }), null);
    }
  });

  it("rejects oversized topic values", () => {
    assert.equal(parseQuestionRequest({ mode: "practice", subjects: ["english"], topic: "x".repeat(121), count: 10 }), null);
  });

  it("requires a supported session mode", () => {
    assert.equal(parseQuestionRequest({ mode: "unlimited", subjects: ["english"], count: 10 }), null);
  });
});
