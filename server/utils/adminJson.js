/**
 * Structured JSON shapes for admin panel backend APIs.
 */

function studentToJson(s) {
  const doc = s.toObject ? s.toObject() : s;
  return {
    studentId: doc._id.toString(),
    name: doc.name,
    classId: doc.classId ? doc.classId._id?.toString?.() || doc.classId.toString() : null,
    sectionId: doc.sectionId ? doc.sectionId._id?.toString?.() || doc.sectionId.toString() : null,
    assignedTeachers: (doc.assignedTeachers || []).map((t) => (t && (t._id || t).toString ? (t._id || t).toString() : t.toString())),
    status: doc.status || 'active',
  };
}

function teacherToJson(t) {
  const doc = t.toObject ? t.toObject() : t;
  return {
    teacherId: doc._id.toString(),
    name: doc.name,
    assignedClasses: (doc.assignedClassIds || doc.assignedClasses || []).map((c) => (c && (c._id || c).toString ? (c._id || c).toString() : c.toString())),
    assignedStudents: (doc.assignedStudentIds || doc.assignedStudents || []).map((s) => (s && (s._id || s).toString ? (s._id || s).toString() : s.toString())),
  };
}

function classToJson(c) {
  const doc = c.toObject ? c.toObject() : c;
  return {
    classId: doc._id.toString(),
    name: doc.name,
    sectionId: doc.sectionId ? doc.sectionId._id?.toString?.() || doc.sectionId.toString() : null,
    students: (doc.studentIds || []).map((s) => (s && (s._id || s).toString ? (s._id || s).toString() : s.toString())),
    teachers: (doc.teacherIds || []).map((t) => (t && (t._id || t).toString ? (t._id || t).toString() : t.toString())),
  };
}

function subjectAssignmentToJson(a, subjectName) {
  const doc = a.toObject ? a.toObject() : a;
  return {
    subjectId: doc.subjectId._id?.toString?.() || doc.subjectId.toString(),
    name: subjectName || '',
    assignedClass: doc.classId._id?.toString?.() || doc.classId.toString(),
    assignedTeacher: doc.teacherId._id?.toString?.() || doc.teacherId.toString(),
  };
}

module.exports = { studentToJson, teacherToJson, classToJson, subjectAssignmentToJson };
