const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    rollNo: { type: Number, required: true, min: 1, unique: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"]
    },
    age: { type: Number, required: true, min: 15, max: 100 },
    branch: { type: String, required: true, trim: true, uppercase: true },
    semester: { type: Number, required: true, min: 1, max: 8 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("SmsStudent", studentSchema, "sms_students");
