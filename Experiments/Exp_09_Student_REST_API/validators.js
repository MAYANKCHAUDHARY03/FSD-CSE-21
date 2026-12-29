const ALLOWED_STUDENT_FIELDS = ["name", "rollNo", "age", "branch", "email"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function pickStudentFields(body = {}) {
  const result = {};
  for (const field of ALLOWED_STUDENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
      result[field] = body[field];
    }
  }
  return result;
}

function validateStudentPayload(payload, { partial = false } = {}) {
  const errors = [];

  if (!partial || payload.name !== undefined) {
    if (typeof payload.name !== "string" || !payload.name.trim()) {
      errors.push("name must be a non-empty string");
    }
  }

  if (!partial || payload.rollNo !== undefined) {
    if (typeof payload.rollNo !== "number" || !Number.isInteger(payload.rollNo) || payload.rollNo < 1) {
      errors.push("rollNo must be a positive integer");
    }
  }

  if (!partial || payload.age !== undefined) {
    if (typeof payload.age !== "number" || !Number.isInteger(payload.age) || payload.age < 1 || payload.age > 120) {
      errors.push("age must be an integer between 1 and 120");
    }
  }

  if (!partial || payload.branch !== undefined) {
    if (typeof payload.branch !== "string" || !payload.branch.trim()) {
      errors.push("branch must be a non-empty string");
    }
  }

  if (!partial || payload.email !== undefined) {
    if (typeof payload.email !== "string" || !EMAIL_PATTERN.test(payload.email.trim())) {
      errors.push("email must be a valid email address");
    }
  }

  return errors;
}

function normalizeStudentFields(payload = {}) {
  const normalized = { ...payload };
  if (typeof normalized.name === "string") {
    normalized.name = normalized.name.trim();
  }
  if (typeof normalized.branch === "string") {
    normalized.branch = normalized.branch.trim().toUpperCase();
  }
  if (typeof normalized.email === "string") {
    normalized.email = normalized.email.trim().toLowerCase();
  }
  return normalized;
}

function formatValidationError(errors) {
  return {
    success: false,
    message: "Validation failed",
    errors
  };
}

module.exports = {
  ALLOWED_STUDENT_FIELDS,
  pickStudentFields,
  normalizeStudentFields,
  validateStudentPayload,
  formatValidationError
};
