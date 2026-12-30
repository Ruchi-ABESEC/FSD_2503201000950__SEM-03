const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  rollNo: { type: String, required: true },
  name: { type: String, required: true },
  age: { type: Number },
  branch: { type: String },
  semester: { type: Number }
}, { collection: 'students', versionKey: false });

module.exports = mongoose.model('Student', studentSchema);
