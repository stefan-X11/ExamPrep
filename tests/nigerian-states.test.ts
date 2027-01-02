import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { facultyForSubject } from "../lib/subjects";
import { isNigerianState, NIGERIAN_STATES } from "../lib/nigerian-states";

describe("Nigerian registration regions and subject faculties", () => {
  it("includes all 36 states and the Federal Capital Territory", () => {
    assert.equal(NIGERIAN_STATES.length, 37);
    assert.ok(isNigerianState("Lagos"));
    assert.ok(isNigerianState("Federal Capital Territory"));
    assert.equal(isNigerianState("Accra"), false);
  });

  it("groups common subjects into the requested faculties", () => {
    assert.equal(facultyForSubject("biology"), "Science");
    assert.equal(facultyForSubject("english"), "Arts/Humanities & Languages");
    assert.equal(facultyForSubject("commerce"), "Commercial/Social Sciences");
    assert.equal(facultyForSubject("unmapped-subject"), "Other subjects");
  });
});
