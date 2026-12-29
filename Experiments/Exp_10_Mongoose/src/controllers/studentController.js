const mongoose = require("mongoose");
const Student = require("../models/Student");
const {
  pickAllowedFields,
  parsePagination,
  buildStudentFilter,
  buildSortOption
} = require("../utils/queryHelpers");

exports.getStudents = async (req, res, next) => {
  try {
    const filter = buildStudentFilter(req.query);
    const sort = buildSortOption(req.query);
    const { page, limit, skip } = parsePagination(req.query);
    const [students, total] = await Promise.all([
      Student.find(filter).sort(sort).skip(skip).limit(limit),
      Student.countDocuments(filter)
    ]);
    res.status(200).json({
      success: true,
      count: students.length,
      total,
      page,
      limit,
      data: students
    });
  } catch (err) {
    next(err);
  }
};

exports.getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.status(200).json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

exports.createStudent = async (req, res, next) => {
  try {
    const payload = pickAllowedFields(req.body);
    const student = await Student.create(payload);
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

exports.updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const payload = pickAllowedFields(req.body);
    if (Object.keys(payload).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one updatable field"
      });
    }
    const updated = await Student.findByIdAndUpdate(id, payload, {
      returnDocument: "after",
      runValidators: true
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

exports.deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid student ID" });
    }
    const deleted = await Student.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    res.status(200).json({ success: true, message: "Student deleted", data: deleted });
  } catch (err) {
    next(err);
  }
};
