const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  section: { type: String, trim: true },
  sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
  academicYear: { type: String, trim: true },
  subjectIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  teacherIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' }],
  studentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Class = mongoose.model('Class', classSchema);
module.exports = Class;
