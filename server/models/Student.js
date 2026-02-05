const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  class: { type: String, trim: true },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  section: { type: String, trim: true },
  sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
  dob: { type: Date },
  parentContact: { type: String, trim: true },
  parentName: { type: String, trim: true },
  parentUserIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  assignedTeachers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' }],
  email: { type: String, trim: true, lowercase: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Student = mongoose.model('Student', studentSchema);
module.exports = Student;
