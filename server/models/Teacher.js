const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  subjects: [{ type: String, trim: true }],
  classes: [{ type: String, trim: true }],
  assignedClassIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
  assignedStudentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  email: { type: String, trim: true, lowercase: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Teacher = mongoose.model('Teacher', teacherSchema);
module.exports = Teacher;
