const mongoose = require('mongoose');

const classSubjectSchema = new mongoose.Schema({
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

classSubjectSchema.index({ classId: 1, subjectId: 1 }, { unique: true });

const ClassSubject = mongoose.model('ClassSubject', classSubjectSchema);
module.exports = ClassSubject;
