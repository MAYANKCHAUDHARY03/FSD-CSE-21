require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const Student = require("./models/Student");
const { pickSmsStudentFields, buildSmsStudentFilter } = require("./utils/query");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? "ok" : "degraded",
    dbConnected
  });
});

// GET all students (supports optional ?search= and ?branch=)
app.get("/api/students", async (req, res) => {
  try {
    const filter = buildSmsStudentFilter(req.query);
    const students = await Student.find(filter).sort({ rollNo: 1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET single student by ID
app.get("/api/students/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.json({ success: true, data: student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create student
app.post("/api/students", async (req, res) => {
  try {
    const payload = pickSmsStudentFields(req.body);
    const student = await Student.create(payload);
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    const status = err.code === 11000 ? 409 : 400;
    const message = err.code === 11000 ? "Roll number already exists" : err.message;
    res.status(status).json({ success: false, message });
  }
});

// PUT update student by ID
app.put("/api/students/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const payload = pickSmsStudentFields(req.body);
    if (Object.keys(payload).length === 0) {
      return res.status(400).json({ success: false, message: "Provide at least one field to update" });
    }
    const updated = await Student.findByIdAndUpdate(req.params.id, payload, {
      returnDocument: "after",
      runValidators: true
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.json({ success: true, data: updated });
  } catch (err) {
    const status = err.code === 11000 ? 409 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
});

// DELETE student by ID
app.delete("/api/students/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.json({ success: true, message: "Student deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Serve built React frontend in production / Docker / Render
const publicDist = path.join(__dirname, "public");
const siblingDist = path.join(__dirname, "..", "frontend", "dist");
const staticDir = fs.existsSync(publicDist)
  ? publicDist
  : fs.existsSync(siblingDist)
    ? siblingDist
    : null;

if (staticDir) {
  app.use(express.static(staticDir));
  app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
}

async function start() {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log("SMS Backend connected to MongoDB:", MONGO_URI);
  const server = app.listen(PORT, () => {
    console.log(`SMS server running on port ${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`\nReceived ${signal}. Closing SMS server...`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

if (require.main === module) {
  start().catch((err) => {
    console.error("Failed to start SMS backend:", err);
    process.exit(1);
  });
}

module.exports = app;
