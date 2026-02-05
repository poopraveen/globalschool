const mongoose = require('mongoose');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');

/**
 * Feed privacy: Student feed = studentId only. Parent feed = their child(ren) only.
 * Teacher feed = students they are assigned to. No one else sees anything — fully private.
 */

/**
 * Resolve the exact set of user IDs who are allowed to see posts for a student.
 * Only: the student (if they have a user account), their linked parents, and teachers assigned to that student's class.
 * Never includes unrelated students or users.
 * @param {mongoose.Types.ObjectId} studentId
 * @returns {Promise<{ student: import('mongoose').Document, visibleTo: mongoose.Types.ObjectId[] }>}
 */
async function resolveVisibleTo(studentId) {
  const student = await Student.findById(studentId).lean();
  if (!student) return { student: null, visibleTo: [] };

  const visibleTo = new Set();

  if (student.userId) visibleTo.add(student.userId.toString());
  (student.parentUserIds || []).forEach((id) => id && visibleTo.add(id.toString()));

  let className = student.class;
  if (!className && student.classId) {
    const cls = await Class.findById(student.classId).select('name').lean();
    className = cls ? cls.name : null;
  }
  if (className) {
    const teachers = await Teacher.find({ classes: className }).select('userId').lean();
    teachers.forEach((t) => {
      if (t.userId) visibleTo.add(t.userId.toString());
    });
  }

  return {
    student,
    visibleTo: Array.from(visibleTo).map((id) => new mongoose.Types.ObjectId(id)),
  };
}

/**
 * Check if the current user is allowed to view a specific student's feed.
 * Allowed: admin, the student themselves, their parents, teachers assigned to that student's class.
 */
async function canViewStudentFeed(userId, userRole, studentId) {
  if (userRole === 'admin') return true;
  const { student, visibleTo } = await resolveVisibleTo(studentId);
  if (!student) return false;
  const uid = userId.toString();
  return visibleTo.some((id) => id.toString() === uid);
}

/**
 * Check if the current user is in a post's visibleTo list (or is admin).
 */
function canViewPost(userId, userRole, post) {
  if (userRole === 'admin') return true;
  if (!post.visibleTo || !Array.isArray(post.visibleTo)) return false;
  const uid = userId.toString();
  return post.visibleTo.some((id) => (id && id.toString ? id.toString() : id) === uid);
}

/**
 * Resolve participants for teacher–parent chat: only parents + teachers assigned to the student (no student).
 */
async function resolveChatParticipants(studentId) {
  const student = await Student.findById(studentId).lean();
  if (!student) return { student: null, participants: [] };

  const participants = new Set();
  (student.parentUserIds || []).forEach((id) => id && participants.add(id.toString()));

  let className = student.class;
  if (!className && student.classId) {
    const cls = await Class.findById(student.classId).select('name').lean();
    className = cls ? cls.name : null;
  }
  if (className) {
    const teachers = await Teacher.find({ classes: className }).select('userId').lean();
    teachers.forEach((t) => {
      if (t.userId) participants.add(t.userId.toString());
    });
  }

  return {
    student,
    participants: Array.from(participants).map((id) => new mongoose.Types.ObjectId(id)),
  };
}

async function canParticipateInChat(userId, userRole, studentId) {
  if (userRole === 'admin') return true;
  const { participants } = await resolveChatParticipants(studentId);
  const uid = userId.toString();
  return participants.some((id) => id.toString() === uid);
}

module.exports = { resolveVisibleTo, resolveChatParticipants, canViewStudentFeed, canViewPost, canParticipateInChat };
