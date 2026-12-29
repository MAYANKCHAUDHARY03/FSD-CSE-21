const express = require("express");
const mongoose = require("mongoose");
const {
  pickStudentFields,
  normalizeStudentFields,
  validateStudentPayload,
  formatValidationError
} = require("./validators");

const app = express();
const PORT = Number(process.env.PORT) || 3009;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";

app.use(express.json());

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: Number, required: true, unique: true },
    age: { type: Number, required: true, min: 1, max: 120 },
    branch: { type: String, required: true, trim: true, uppercase: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true }
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema, "students");

app.get("/", (req, res) => {
  res.json({
    message: "Experiment 9: Express + MongoDB Student REST API",
    endpoints: [
      "GET /health",
      "POST /students",
      "GET /students?branch=CSE",
      "GET /students/:id",
      "PUT /students/:id",
      "DELETE /students/:id"
    ]
  });
});

app.get("/health", (req, res) => {
  const readyState = mongoose.connection.readyState;
  res.status(readyState === 1 ? 200 : 503).json({
    status: readyState === 1 ? "ok" : "disconnected",
    dbState: readyState,
    timestamp: new Date().toISOString()
  });
});

// POST /students - Add a new student
app.post("/students", async (req, res) => {
  try {
    const payload = normalizeStudentFields(pickStudentFields(req.body));
    const errors = validateStudentPayload(payload);
    if (errors.length > 0) {
      return res.status(400).json(formatValidationError(errors));
    }
    const student = await Student.create(payload);
    return res.status(201).json({ success: true, data: student });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Student with this rollNo or email already exists"
      });
    }
    return res.status(400).json({ success: false, message: error.message });
  }
});

// GET /students - Retrieve all students (supports optional ?branch=)
app.get("/students", async (req, res) => {
  try {
    const filter = {};
    if (typeof req.query.branch === "string" && req.query.branch.trim()) {
      filter.branch = req.query.branch.trim().toUpperCase();
    }
    const students = await Student.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: students.length, data: students });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// GET /students/:id - Retrieve a single student
app.get("/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    return res.status(200).json({ success: true, data: student });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /students/:id - Update a student by ID
app.put("/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }

    const payload = normalizeStudentFields(pickStudentFields(req.body));
    if (Object.keys(payload).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one updatable student field"
      });
    }
    const errors = validateStudentPayload(payload, { partial: true });
    if (errors.length > 0) {
      return res.status(400).json(formatValidationError(errors));
    }

    const updated = await Student.findByIdAndUpdate(id, payload, {
      returnDocument: "after",
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Student with this rollNo or email already exists"
      });
    }
    return res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /students/:id - Delete a student
app.delete("/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }

    const deleted = await Student.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully",
      data: deleted
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

async function startServer() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB:", MONGO_URI);
  return app.listen(PORT, () => {
    console.log(`Experiment 9 REST API running at http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}

module.exports = { app, Student, startServer };
