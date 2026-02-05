const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  examType: { type: String, trim: true },
  term: { type: String, trim: true },
  academicYear: { type: String, trim: true },
  marks: { type: Number, required: true },
  maxMarks: { type: Number, required: true },
  grade: { type: String, trim: true },
  remarks: { type: String, trim: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

gradeSchema.index({ studentId: 1, subjectId: 1, term: 1, examType: 1 });

const Grade = mongoose.model('Grade', gradeSchema);
module.exports = Grade;
