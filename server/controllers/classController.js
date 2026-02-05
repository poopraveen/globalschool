const Class = require('../models/Class');
const { syncClassStudentIds, syncClassTeacherIds } = require('../utils/adminSync');
const { classToJson } = require('../utils/adminJson');

const list = async (req, res) => {
  try {
    const { academicYear } = req.query;
    const filter = academicYear ? { academicYear } : {};
    const list_ = await Class.find(filter)
      .populate('subjectIds', 'name code')
      .populate('teacherIds', 'name')
      .populate('studentIds', 'name')
      .populate('sectionId', 'name code')
      .sort({ name: 1 })
      .lean();
    res.json(list_.map((c) => classToJson(c)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const doc = await Class.findById(req.params.id)
      .populate('subjectIds', 'name code')
      .populate('teacherIds', 'name')
      .populate('studentIds', 'name class section')
      .populate('sectionId', 'name code');
    if (!doc) return res.status(404).json({ message: 'Class not found.' });
    res.json(classToJson(doc));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const doc = new Class(req.body);
    await doc.save();
    const populated = await Class.findById(doc._id)
      .populate('sectionId', 'name')
      .populate('teacherIds', 'name')
      .populate('studentIds', 'name');
    res.status(201).json(classToJson(populated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const doc = await Class.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('sectionId', 'name')
      .populate('teacherIds', 'name')
      .populate('studentIds', 'name');
    if (!doc) return res.status(404).json({ message: 'Class not found.' });
    res.json(classToJson(doc));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const doc = await Class.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Class not found.' });
    res.json({ message: 'Class deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const bulkAssignStudents = async (req, res) => {
  try {
    const { classId, studentIds } = req.body;
    if (!classId || !Array.isArray(studentIds)) {
      return res.status(400).json({ message: 'classId and studentIds (array) are required.' });
    }
    const Student = require('../models/Student');
    const cls = await Class.findById(classId).select('name').lean();
    if (!cls) return res.status(404).json({ message: 'Class not found.' });
    for (const sid of studentIds) {
      await Student.findByIdAndUpdate(sid, {
        classId,
        class: cls.name,
        updatedAt: new Date(),
      });
    }
    await syncClassStudentIds(classId);
    const updated = await Class.findById(classId)
      .populate('studentIds', 'name')
      .populate('teacherIds', 'name')
      .populate('sectionId', 'name')
      .lean();
    res.json(classToJson(updated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const bulkAssignTeachers = async (req, res) => {
  try {
    const { classId, teacherIds } = req.body;
    if (!classId || !Array.isArray(teacherIds)) {
      return res.status(400).json({ message: 'classId and teacherIds (array) are required.' });
    }
    const Teacher = require('../models/Teacher');
    await Class.findByIdAndUpdate(classId, { teacherIds, updatedAt: new Date() });
    const { syncTeacherClasses } = require('../utils/adminSync');
    const clsName = (await Class.findById(classId).select('name').lean())?.name;
    for (const tid of teacherIds) {
      const t = await Teacher.findById(tid).select('assignedClassIds').lean();
      const ids = (t?.assignedClassIds || []).map((c) => c.toString());
      if (!ids.includes(classId.toString())) {
        await Teacher.findByIdAndUpdate(tid, {
          $addToSet: { assignedClassIds: classId, classes: clsName },
          updatedAt: new Date(),
        });
        await syncTeacherClasses(tid);
      }
    }
    await syncClassTeacherIds(classId);
    const updated = await Class.findById(classId)
      .populate('studentIds', 'name')
      .populate('teacherIds', 'name')
      .populate('sectionId', 'name')
      .lean();
    res.json(classToJson(updated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  list,
  getOne,
  create,
  update,
  remove,
  bulkAssignStudents,
  bulkAssignTeachers,
};
