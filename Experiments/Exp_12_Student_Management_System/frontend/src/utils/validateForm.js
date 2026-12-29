const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStudentForm(form = {}) {
  const errors = {};
  const name = String(form.name ?? "").trim();
  const email = String(form.email ?? "").trim();
  const rollNo = Number(form.rollNo);
  const age = Number(form.age);
  const semester = Number(form.semester);

  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length > 120) {
    errors.name = "Full name must be 120 characters or fewer.";
  }

  if (!Number.isInteger(rollNo) || rollNo < 1) {
    errors.rollNo = "Roll number must be a positive integer.";
  }

  if (!EMAIL_REGEX.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!Number.isInteger(age) || age < 15 || age > 100) {
    errors.age = "Age must be an integer between 15 and 100.";
  }

  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    errors.semester = "Semester must be between 1 and 8.";
  }

  return errors;
}
