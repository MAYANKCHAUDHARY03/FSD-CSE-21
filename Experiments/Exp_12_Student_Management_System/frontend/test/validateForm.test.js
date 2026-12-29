import test from "node:test";
import assert from "node:assert/strict";
import { validateStudentForm } from "../src/utils/validateForm.js";

test("validateStudentForm accepts valid student records", () => {
  const errors = validateStudentForm({
    name: "Ananya Sharma",
    rollNo: "102",
    email: "ananya@example.com",
    age: "20",
    semester: "3"
  });
  assert.deepEqual(errors, {});
});

test("validateStudentForm flags invalid name, rollNo, email, age, and semester", () => {
  const errors = validateStudentForm({
    name: "   ",
    rollNo: "0",
    email: "bad-email",
    age: "12",
    semester: "9"
  });
  assert.ok(errors.name);
  assert.ok(errors.rollNo);
  assert.ok(errors.email);
  assert.ok(errors.age);
  assert.ok(errors.semester);
});
