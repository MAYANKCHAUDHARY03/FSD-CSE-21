const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = Number(process.env.PORT) || 3011;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";

app.use(express.json());

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: Number, required: true },
    age: { type: Number, required: true, min: 1 },
    branch: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema, "students");

app.get("/health", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? "ok" : "degraded",
    mongoState: isConnected ? "connected" : "disconnected"
  });
});

app.get("/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get("/students/stats", async (req, res) => {
  try {
    const byBranch = await Student.aggregate([
      { $group: { _id: "$branch", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const total = byBranch.reduce((sum, item) => sum + item.count, 0);
    res.json({
      success: true,
      data: {
        total,
        byBranch: byBranch.map(({ _id, count }) => ({ branch: _id, count }))
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/students", async (req, res) => {
  try {
    const { name, rollNo, age, branch } = req.body || {};
    const student = await Student.create({ name, rollNo, age, branch });
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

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
    return res.json({ success: true, message: "Student deleted", data: deleted });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

async function start() {
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB:", MONGO_URI);
  const server = app.listen(PORT, () => {
    console.log(`Dockerized Node+Mongo app running on port ${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`\nReceived ${signal}. Closing server and MongoDB connection...`);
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
    console.error("Startup failed:", err);
    process.exit(1);
  });
}

module.exports = app;
