const mongoose = require('mongoose');
const Student = require('../models/Student');

// Validate strict 24-character hex MongoDB ObjectId
const isValidObjectId = (id) =>
  /^[0-9a-fA-F]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id);

// Centralized Mongoose/MongoDB error handler
const handleServerError = (res, error) => {
  if (error.code === 11000) {
    return res.status(400).json({
      message: 'Duplicate email: a student with this email already exists.',
    });
  }

  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({
      message: 'Validation failed.',
      errors,
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      message: `Invalid value for field "${error.path}".`,
    });
  }

  return res.status(500).json({
    message: 'Internal server error.',
    error: error.message,
  });
};

// POST /students - Add a new student record (201 Created)
const createStudent = async (req, res) => {
  try {
    const { name, email, age, course, enrollmentDate } = req.body || {};

    if (typeof email === 'string' && email.trim() !== '') {
      const normalizedEmail = email.trim().toLowerCase();
      const existingStudent = await Student.findOne({ email: normalizedEmail });
      if (existingStudent) {
        return res.status(400).json({
          message: 'Duplicate email: a student with this email already exists.',
        });
      }
    }

    const studentData = { name, email, age, course };
    if (enrollmentDate !== undefined) {
      studentData.enrollmentDate = enrollmentDate;
    }

    const student = await Student.create(studentData);
    return res.status(201).json({
      message: 'Student record created successfully.',
      data: student,
    });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// GET /students - Get all students (optional ?minAge=20)
const getAllStudents = async (req, res) => {
  try {
    const filter = {};

    if (req.query.minAge !== undefined) {
      const rawMinAge = req.query.minAge;
      const minAge = Number(rawMinAge);
      if (
        typeof rawMinAge !== 'string' ||
        rawMinAge.trim() === '' ||
        Number.isNaN(minAge)
      ) {
        return res.status(400).json({
          message: 'Query parameter "minAge" must be a valid number.',
        });
      }
      filter.age = { $gte: minAge };
    }

    const students = await Student.find(filter).sort({ enrollmentDate: -1 });
    return res.status(200).json({
      count: students.length,
      data: students,
    });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// GET /students/:id - Fetch a student by ID (404 if not found)
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid student ID format.',
      });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({
        message: 'Student not found.',
      });
    }

    return res.status(200).json({ data: student });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// PUT /students/:id - Update a student's age or details using $set
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid student ID format.',
      });
    }

    const allowedFields = ['name', 'email', 'age', 'course', 'enrollmentDate'];
    const body = req.body || {};
    const updates = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message:
          'Provide at least one field to update (name, email, age, course, enrollmentDate).',
      });
    }

    if (typeof updates.email === 'string' && updates.email.trim() !== '') {
      const normalizedEmail = updates.email.trim().toLowerCase();
      const existingStudent = await Student.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });
      if (existingStudent) {
        return res.status(400).json({
          message: 'Duplicate email: another student already uses this email.',
        });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({
        message: 'Student not found.',
      });
    }

    return res.status(200).json({
      message: 'Student record updated successfully.',
      data: updatedStudent,
    });
  } catch (error) {
    return handleServerError(res, error);
  }
};

// DELETE /students/:id - Delete a student from the database
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid student ID format.',
      });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return res.status(404).json({
        message: 'Student not found.',
      });
    }

    return res.status(200).json({
      message: 'Student record deleted successfully.',
      data: deletedStudent,
    });
  } catch (error) {
    return handleServerError(res, error);
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
