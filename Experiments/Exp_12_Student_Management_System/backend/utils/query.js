const ALLOWED_SMS_FIELDS = ["name", "rollNo", "email", "age", "branch", "semester"];

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function pickSmsStudentFields(body = {}) {
  const result = {};
  for (const field of ALLOWED_SMS_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
      result[field] = body[field];
    }
  }
  return result;
}

function buildSmsStudentFilter({ search, branch } = {}) {
  const filter = {};
  if (typeof branch === "string" && branch.trim() && branch.trim().toUpperCase() !== "ALL") {
    filter.branch = branch.trim().toUpperCase();
  }
  if (typeof search === "string" && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ name: regex }, { email: regex }, { branch: regex }];
  }
  return filter;
}

module.exports = {
  ALLOWED_SMS_FIELDS,
  escapeRegex,
  pickSmsStudentFields,
  buildSmsStudentFilter
};
