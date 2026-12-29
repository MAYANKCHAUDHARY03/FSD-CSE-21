const ALLOWED_FIELDS = ["name", "rollNo", "age", "branch", "email"];

function pickAllowedFields(body = {}) {
  const result = {};
  for (const key of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== undefined) {
      result[key] = body[key];
    }
  }
  return result;
}

function parsePagination(query = {}) {
  const pageRaw = Number(query.page);
  const limitRaw = Number(query.limit);
  const page = Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const limit = Number.isInteger(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 100) : 20;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function buildStudentFilter(query = {}) {
  const filter = {};
  if (typeof query.branch === "string" && query.branch.trim()) {
    filter.branch = query.branch.trim().toUpperCase();
  }
  return filter;
}

const ALLOWED_SORT_FIELDS = ["name", "rollNo", "age", "branch", "createdAt"];

function buildSortOption(query = {}) {
  const field = ALLOWED_SORT_FIELDS.includes(query.sortBy) ? query.sortBy : "createdAt";
  const direction = String(query.sortOrder || "desc").toLowerCase() === "asc" ? 1 : -1;
  return { [field]: direction };
}

module.exports = {
  ALLOWED_FIELDS,
  ALLOWED_SORT_FIELDS,
  pickAllowedFields,
  parsePagination,
  buildStudentFilter,
  buildSortOption
};
