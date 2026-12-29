const test = require("node:test");
const assert = require("node:assert/strict");
const {
  pickAllowedFields,
  parsePagination,
  buildStudentFilter,
  buildSortOption
} = require("../src/utils/queryHelpers");

test("pickAllowedFields retains only allowed schema fields", () => {
  const result = pickAllowedFields({
    name: "Kabir",
    rollNo: 10,
    branch: "cse",
    role: "admin",
    __v: 0
  });
  assert.deepEqual(result, { name: "Kabir", rollNo: 10, branch: "cse" });
});

test("parsePagination applies defaults, bounds, and skip calculation", () => {
  assert.deepEqual(parsePagination({}), { page: 1, limit: 20, skip: 0 });
  assert.deepEqual(parsePagination({ page: "3", limit: "15" }), { page: 3, limit: 15, skip: 30 });
  assert.deepEqual(parsePagination({ page: "-2", limit: "500" }), { page: 1, limit: 100, skip: 0 });
});

test("buildStudentFilter normalizes branch filter", () => {
  assert.deepEqual(buildStudentFilter({}), {});
  assert.deepEqual(buildStudentFilter({ branch: "  it " }), { branch: "IT" });
});

test("buildSortOption allowlists sort fields and defaults safely", () => {
  assert.deepEqual(buildSortOption({}), { createdAt: -1 });
  assert.deepEqual(buildSortOption({ sortBy: "rollNo", sortOrder: "asc" }), { rollNo: 1 });
  assert.deepEqual(buildSortOption({ sortBy: "$where", sortOrder: "asc" }), { createdAt: 1 });
});
