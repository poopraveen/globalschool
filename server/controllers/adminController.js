const TimetableSlot = require('../models/TimetableSlot');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const ClassSubject = require('../models/ClassSubject');

/**
 * Validate bulk assignment: e.g. check for teacher double-booking (same slot, different classes).
 * Returns { valid: boolean, conflicts?: [] } for backend / AI assistance.
 */
async function validateBulkAssignment(req, res) {
  try {
    const { teacherIds, classId, studentIds } = req.body;
    const conflicts = [];

    if (teacherIds && Array.isArray(teacherIds) && classId) {
      const slots = await TimetableSlot.find({
        classId,
        teacherId: { $in: teacherIds },
      })
        .populate('teacherId', 'name')
        .lean();
      const byTeacher = {};
      for (const slot of slots) {
        const tid = slot.teacherId?._id?.toString?.() || slot.teacherId?.toString?.();
        if (!byTeacher[tid]) byTeacher[tid] = [];
        byTeacher[tid].push(slot);
      }
      for (const [tid, teacherSlots] of Object.entries(byTeacher)) {
        const byDay = {};
        for (const s of teacherSlots) {
          const key = `${s.dayOfWeek}-${s.startTime}`;
          if (!byDay[key]) byDay[key] = [];
          byDay[key].push(s);
        }
        for (const slots of Object.values(byDay)) {
          if (slots.length > 1)
            conflicts.push({
              type: 'teacher_overlap',
              teacherId: tid,
              message: `Teacher may have overlapping slots in this class.`,
            });
        }
      }
    }

    res.json({
      valid: conflicts.length === 0,
      conflicts: conflicts.length ? conflicts : undefined,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Suggest teachers for a class (e.g. teachers already assigned to this class, or with fewer assignments).
 * Structured for backend / AI assistance.
 */
async function suggestTeacherAssignments(req, res) {
  try {
    const { classId, subjectId, limit = 10 } = req.query;
    const suggestions = [];

    const alreadyAssigned = await ClassSubject.find({ classId }).select('teacherId').lean();
    const assignedIds = alreadyAssigned.map((a) => a.teacherId.toString());

    let teachers = await Teacher.find()
      .populate('assignedClassIds', 'name')
      .select('name assignedClassIds subjects')
      .lean();

    if (subjectId) {
      teachers = teachers.filter((t) =>
        (t.subjects || []).some((s) => s && subjectId.includes(s))
      );
    }

    const withCount = teachers.map((t) => ({
      teacherId: t._id.toString(),
      name: t.name,
      assignedClassCount: (t.assignedClassIds || []).length,
      alreadyInClass: (t.assignedClassIds || []).some((c) => c._id?.toString?.() === classId || c.toString() === classId),
    }));

    withCount.sort((a, b) => {
      if (a.alreadyInClass && !b.alreadyInClass) return -1;
      if (!a.alreadyInClass && b.alreadyInClass) return 1;
      return a.assignedClassCount - b.assignedClassCount;
    });

    const top = withCount.slice(0, parseInt(limit, 10) || 10);
    suggestions.push(...top.map((t) => ({ teacherId: t.teacherId, name: t.name, reason: t.alreadyInClass ? 'Already assigned to this class' : 'Fewer assignments' })));

    res.json({ suggestions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Suggest class/section naming (defaults for backend).
 */
async function suggestNaming(req, res) {
  try {
    const { type } = req.query;
    const defaults = [];
    if (type === 'class' || !type) {
      const existing = await Class.find().select('name').sort({ name: -1 }).limit(1).lean();
      const last = existing[0]?.name || '0';
      const next = parseInt(last, 10) ? String(parseInt(last, 10) + 1) : '1';
      defaults.push({ type: 'class', suggestion: next, field: 'name' });
    }
    if (type === 'section' || !type) {
      defaults.push({ type: 'section', suggestion: 'A', field: 'name' });
      defaults.push({ type: 'section', suggestion: 'B', field: 'name' });
    }
    res.json({ suggestions: defaults });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { validateBulkAssignment, suggestTeacherAssignments, suggestNaming };
