/**
 * Keep Student.class / section and Teacher.classes in sync with Class/Section refs
 * so feed and chat privacy (which use student.class and Teacher.classes) stay correct.
 */
const Class = require('../models/Class');
const Section = require('../models/Section');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

async function syncStudentFromClass(studentId, classId, sectionId) {
  const student = await Student.findById(studentId);
  if (!student) return;
  const updates = { updatedAt: new Date() };
  if (classId) {
    const cls = await Class.findById(classId).select('name').lean();
    updates.classId = classId;
    updates.class = cls ? cls.name : student.class;
  }
  if (sectionId !== undefined) {
    updates.sectionId = sectionId || null;
    if (sectionId) {
      const sec = await Section.findById(sectionId).select('name').lean();
      updates.section = sec ? sec.name : student.section;
    } else {
      updates.section = '';
    }
  }
  await Student.findByIdAndUpdate(studentId, updates);
}

async function syncTeacherClasses(teacherId) {
  const teacher = await Teacher.findById(teacherId).populate('assignedClassIds', 'name').lean();
  if (!teacher) return;
  const classes = (teacher.assignedClassIds || []).map((c) => c.name).filter(Boolean);
  await Teacher.findByIdAndUpdate(teacherId, { classes, updatedAt: new Date() });
}

async function syncClassStudentIds(classId) {
  const students = await Student.find({ classId }).select('_id').lean();
  const studentIds = students.map((s) => s._id);
  await Class.findByIdAndUpdate(classId, { studentIds, updatedAt: new Date() });
}

async function syncClassTeacherIds(classId) {
  const teachers = await Teacher.find({ assignedClassIds: classId }).select('_id').lean();
  const teacherIds = teachers.map((t) => t._id);
  await Class.findByIdAndUpdate(classId, { teacherIds, updatedAt: new Date() });
}

module.exports = {
  syncStudentFromClass,
  syncTeacherClasses,
  syncClassStudentIds,
  syncClassTeacherIds,
};
