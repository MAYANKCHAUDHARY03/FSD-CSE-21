const express = require("express");
const studentRoutes = require("./routes/studentRoutes");

const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "assignment_10-express-mongodb" });
});

app.use("/students", studentRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err && err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: Object.values(err.errors || {}).map((e) => e.message)
    });
  }
  if (err && err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`
    });
  }
  if (err && err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Duplicate record: rollNo or email already exists"
    });
  }
  console.error(err);
  const message =
    process.env.NODE_ENV === "production"
      ? "Internal server error"
      : (err && err.message) || "Internal server error";
  return res.status(500).json({ success: false, message });
});

module.exports = app;
