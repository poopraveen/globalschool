const ClassSubject = require('../models/ClassSubject');
const Subject = require('../models/Subject');
const { subjectAssignmentToJson } = require('../utils/adminJson');

const list = async (req, res) => {
  try {
    const { classId, subjectId, teacherId } = req.query;
    const filter = {};
    if (classId) filter.classId = classId;
    if (subjectId) filter.subjectId = subjectId;
    if (teacherId) filter.teacherId = teacherId;
    const list_ = await ClassSubject.find(filter)
      .populate('classId', 'name')
      .populate('subjectId', 'name code')
      .populate('teacherId', 'name')
      .sort({ classId: 1, subjectId: 1 })
      .lean();
    res.json(
      list_.map((a) => ({
        assignmentId: a._id.toString(),
        ...subjectAssignmentToJson(a, a.subjectId?.name),
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { classId, subjectId, teacherId } = req.body;
    if (!classId || !subjectId || !teacherId) {
      return res.status(400).json({ message: 'classId, subjectId, and teacherId are required.' });
    }
    const existing = await ClassSubject.findOne({ classId, subjectId });
    if (existing) {
      const updated = await ClassSubject.findByIdAndUpdate(
        existing._id,
        { teacherId, updatedAt: new Date() },
        { new: true }
      )
        .populate('subjectId', 'name')
        .populate('classId', 'name')
        .populate('teacherId', 'name');
      return res.json({
        subjectId: updated.subjectId._id.toString(),
        name: updated.subjectId.name,
        assignedClass: updated.classId._id.toString(),
        assignedTeacher: updated.teacherId._id.toString(),
      });
    }
    const doc = new ClassSubject({ classId, subjectId, teacherId });
    await doc.save();
    await doc.populate(['subjectId', 'classId', 'teacherId']);
    res.status(201).json({
      subjectId: doc.subjectId._id.toString(),
      name: doc.subjectId.name,
      assignedClass: doc.classId._id.toString(),
      assignedTeacher: doc.teacherId._id.toString(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const { teacherId } = req.body;
    const doc = await ClassSubject.findByIdAndUpdate(
      req.params.id,
      { teacherId, updatedAt: new Date() },
      { new: true }
    )
      .populate('subjectId', 'name')
      .populate('classId', 'name')
      .populate('teacherId', 'name');
    if (!doc) return res.status(404).json({ message: 'Assignment not found.' });
    res.json({
      subjectId: doc.subjectId._id.toString(),
      name: doc.subjectId.name,
      assignedClass: doc.classId._id.toString(),
      assignedTeacher: doc.teacherId._id.toString(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const doc = await ClassSubject.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Assignment not found.' });
    res.json({ message: 'Assignment deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { list, create, update, remove };
