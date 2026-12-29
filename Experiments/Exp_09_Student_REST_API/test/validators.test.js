const test = require("node:test");
const assert = require("node:assert/strict");
const { pickStudentFields, validateStudentPayload } = require("../validators");

test("pickStudentFields strips unknown fields to prevent mass assignment", () => {
  const sanitized = pickStudentFields({
    name: "Asha",
    rollNo: 101,
    isAdmin: true,
    _id: "fake"
  });
  assert.deepEqual(sanitized, { name: "Asha", rollNo: 101 });
});

test("validateStudentPayload validates full and partial payloads", () => {
  const valid = {
    name: "Asha",
    rollNo: 101,
    age: 20,
    branch: "CSE",
    email: "asha@example.com"
  };
  assert.deepEqual(validateStudentPayload(valid), []);
  assert.deepEqual(validateStudentPayload({ age: 21 }, { partial: true }), []);

  const errors = validateStudentPayload({
    name: "",
    rollNo: -5,
    age: 200,
    branch: " ",
    email: "not-an-email"
  });
  assert.equal(errors.length, 5);
});
