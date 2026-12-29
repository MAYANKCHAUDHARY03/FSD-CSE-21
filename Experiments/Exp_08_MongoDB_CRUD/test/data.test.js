import test from "node:test";
import assert from "node:assert/strict";
import {
  INITIAL_STUDENTS,
  filterOlderThan,
  filterByAgeRange,
  buildUpdatePayload,
  summarizeByBranch
} from "../data.js";

test("INITIAL_STUDENTS contains 5 unique rollNo records", () => {
  assert.equal(INITIAL_STUDENTS.length, 5);
  const rollNos = new Set(INITIAL_STUDENTS.map((s) => s.rollNo));
  assert.equal(rollNos.size, 5);
});

test("filterOlderThan filters strictly greater than threshold", () => {
  const result = filterOlderThan(INITIAL_STUDENTS, 20);
  assert.equal(result.length, 3);
  assert.ok(result.every((s) => s.age > 20));
  assert.throws(() => filterOlderThan(INITIAL_STUDENTS, NaN), TypeError);
});

test("summarizeByBranch computes sorted branch counts and average ages", () => {
  const summary = summarizeByBranch(INITIAL_STUDENTS);
  assert.deepEqual(summary, [
    { branch: "CSE", count: 3, avgAge: 21.67 },
    { branch: "ECE", count: 1, avgAge: 19 },
    { branch: "IT", count: 1, avgAge: 21 }
  ]);
});

test("filterByAgeRange and buildUpdatePayload enforce bounds and allowlist", () => {
  const ranged = filterByAgeRange(INITIAL_STUDENTS, 20, 22);
  assert.equal(ranged.length, 3);
  assert.throws(() => filterByAgeRange(INITIAL_STUDENTS, 25, 20), RangeError);
  assert.deepEqual(buildUpdatePayload({ age: 21, source: "hacked" }), { $set: { age: 21 } });
  assert.throws(() => buildUpdatePayload({}), /at least one allowed field/);
});
