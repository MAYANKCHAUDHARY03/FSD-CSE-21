const INITIAL_STUDENTS = [
  { id: "1", name: "Zaid", branch: "CSE", semester: 3 },
  { id: "2", name: "Rahul", branch: "CSE", semester: 3 },
  { id: "3", name: "Aman", branch: "IT", semester: 3 }
];

function validateStudentInput({ name, branch, semester }, { partial = false } = {}) {
  if (!partial || name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      throw new Error("Student 'name' must be a non-empty string");
    }
  }
  if (!partial || branch !== undefined) {
    if (typeof branch !== "string" || !branch.trim()) {
      throw new Error("Student 'branch' must be a non-empty string");
    }
  }
  if (!partial || semester !== undefined) {
    if (typeof semester !== "number" || !Number.isInteger(semester) || semester < 1 || semester > 8) {
      throw new Error("Student 'semester' must be an integer between 1 and 8");
    }
  }
}

function createResolvers(seedStudents = INITIAL_STUDENTS) {
  const studentStore = seedStudents.map((s) => ({ ...s }));
  let nextId =
    studentStore.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1;

  return {
    hello: () => "Hello from Experiment 4 GraphQL API!",
    students: () => studentStore,
    studentsByBranch: ({ branch }) => {
      if (typeof branch !== "string" || !branch.trim()) {
        throw new Error("Query parameter 'branch' must be a non-empty string");
      }
      const target = branch.trim().toLowerCase();
      return studentStore.filter((s) => s.branch.toLowerCase() === target);
    },
    studentsBySemester: ({ semester }) => {
      if (typeof semester !== "number" || !Number.isInteger(semester) || semester < 1 || semester > 8) {
        throw new Error("Query parameter 'semester' must be an integer between 1 and 8");
      }
      return studentStore.filter((s) => s.semester === semester);
    },
    branchStats: () => {
      const counts = new Map();
      for (const s of studentStore) {
        counts.set(s.branch, (counts.get(s.branch) || 0) + 1);
      }
      return Array.from(counts.entries())
        .map(([branch, count]) => ({ branch, count }))
        .sort((a, b) => a.branch.localeCompare(b.branch));
    },
    studentCount: () => studentStore.length,
    student: ({ id }) => studentStore.find((s) => s.id === String(id)) || null,
    addStudent: ({ name, branch, semester }) => {
      validateStudentInput({ name, branch, semester });
      const newStudent = {
        id: String(nextId++),
        name: name.trim(),
        branch: branch.trim().toUpperCase(),
        semester
      };
      studentStore.push(newStudent);
      return newStudent;
    },
    updateStudent: ({ id, name, branch, semester }) => {
      if (name === undefined && branch === undefined && semester === undefined) {
        throw new Error("Provide at least one field (name, branch, or semester) to update");
      }
      const student = studentStore.find((s) => s.id === String(id));
      if (!student) return null;
      validateStudentInput({ name, branch, semester }, { partial: true });
      if (name !== undefined) student.name = name.trim();
      if (branch !== undefined) student.branch = branch.trim().toUpperCase();
      if (semester !== undefined) student.semester = semester;
      return student;
    },
    deleteStudent: ({ id }) => {
      const index = studentStore.findIndex((s) => s.id === String(id));
      if (index === -1) return false;
      studentStore.splice(index, 1);
      return true;
    }
  };
}

module.exports = {
  INITIAL_STUDENTS,
  validateStudentInput,
  createResolvers
};
