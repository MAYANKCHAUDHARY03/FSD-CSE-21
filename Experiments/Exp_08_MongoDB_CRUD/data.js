export const EXPERIMENT_SOURCE = "exp8";

export const INITIAL_STUDENTS = [
  { rollNo: 201, name: "Zaid Khan", age: 20, branch: "CSE", source: EXPERIMENT_SOURCE },
  { rollNo: 202, name: "Aarav Sharma", age: 22, branch: "CSE", source: EXPERIMENT_SOURCE },
  { rollNo: 203, name: "Priya Verma", age: 21, branch: "IT", source: EXPERIMENT_SOURCE },
  { rollNo: 204, name: "Rohan Mehta", age: 19, branch: "ECE", source: EXPERIMENT_SOURCE },
  { rollNo: 205, name: "Sneha Gupta", age: 23, branch: "CSE", source: EXPERIMENT_SOURCE }
];

export function filterOlderThan(students, minAge) {
  if (typeof minAge !== "number" || Number.isNaN(minAge)) {
    throw new TypeError("minAge must be a valid number");
  }
  return students.filter((student) => student.age > minAge);
}

export function summarizeByBranch(students) {
  const summary = new Map();
  for (const student of students) {
    const entry = summary.get(student.branch) || { branch: student.branch, count: 0, totalAge: 0 };
    entry.count += 1;
    entry.totalAge += student.age;
    summary.set(student.branch, entry);
  }
  return Array.from(summary.values())
    .map(({ branch, count, totalAge }) => ({
      branch,
      count,
      avgAge: Number((totalAge / count).toFixed(2))
    }))
    .sort((a, b) => a.branch.localeCompare(b.branch));
}
