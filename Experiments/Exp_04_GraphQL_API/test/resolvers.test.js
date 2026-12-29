const test = require("node:test");
const assert = require("node:assert/strict");
const { createResolvers, validateStudentInput } = require("../resolvers");

test("GraphQL resolvers handle CRUD, branch filtering, and count", () => {
  const r = createResolvers();
  assert.equal(r.studentCount(), 3);
  assert.equal(r.studentsByBranch({ branch: "cse" }).length, 2);
  assert.equal(r.studentsBySemester({ semester: 3 }).length, 3);
  assert.throws(() => r.studentsBySemester({ semester: 10 }), /semester/);
  assert.deepEqual(r.branchStats(), [
    { branch: "CSE", count: 2 },
    { branch: "IT", count: 1 }
  ]);
  assert.throws(() => r.updateStudent({ id: "1" }), /at least one field/);

  const created = r.addStudent({ name: "  Meera  ", branch: "ece", semester: 4 });
  assert.equal(created.id, "4");
  assert.equal(created.name, "Meera");
  assert.equal(created.branch, "ECE");
  assert.equal(r.studentCount(), 4);

  const updated = r.updateStudent({ id: "4", semester: 5 });
  assert.equal(updated.semester, 5);
  assert.equal(r.updateStudent({ id: "999", semester: 2 }), null);

  assert.equal(r.deleteStudent({ id: "4" }), true);
  assert.equal(r.deleteStudent({ id: "4" }), false);
  assert.equal(r.student({ id: "4" }), null);
});

test("validateStudentInput rejects invalid names, branches, and semesters", () => {
  assert.throws(() => validateStudentInput({ name: "", branch: "CSE", semester: 3 }), /name/);
  assert.throws(() => validateStudentInput({ name: "A", branch: " ", semester: 3 }), /branch/);
  assert.throws(() => validateStudentInput({ name: "A", branch: "CSE", semester: 0 }), /semester/);
  assert.throws(() => validateStudentInput({ name: "A", branch: "CSE", semester: 9 }), /semester/);
  assert.doesNotThrow(() => validateStudentInput({ semester: 6 }, { partial: true }));
});
