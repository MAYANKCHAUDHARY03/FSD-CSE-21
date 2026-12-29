const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    rollNo: { type: Number, required: true, min: 1, unique: true },
    age: { type: Number, required: true, min: 1, max: 120 },
    branch: { type: String, required: true, trim: true, uppercase: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"]
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema, "students");
