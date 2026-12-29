const test = require("node:test");
const assert = require("node:assert/strict");
const {
  escapeRegex,
  pickSmsStudentFields,
  buildSmsStudentFilter
} = require("../utils/query");

test("escapeRegex escapes regex metacharacters safely", () => {
  const escaped = escapeRegex("a(b)+c[0]?.*");
  assert.doesNotThrow(() => new RegExp(escaped, "i"));
  assert.equal(new RegExp(escaped, "i").test("a(b)+c[0]?.*"), true);
  assert.equal(new RegExp(escaped, "i").test("axbyc0"), false);
});

test("pickSmsStudentFields strips non-allowlisted properties", () => {
  const payload = pickSmsStudentFields({
    name: "Neha",
    rollNo: 21,
    semester: 3,
    isAdmin: true
  });
  assert.deepEqual(payload, { name: "Neha", rollNo: 21, semester: 3 });
});

test("buildSmsStudentFilter handles ALL branch and unsafe search strings", () => {
  assert.deepEqual(buildSmsStudentFilter({ branch: "ALL" }), {});
  const filter = buildSmsStudentFilter({ branch: "cse", search: "test(1)" });
  assert.equal(filter.branch, "CSE");
  assert.equal(filter.$or.length, 3);
  assert.equal(filter.$or[0].name.test("test(1)"), true);
});
