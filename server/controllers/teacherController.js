const Teacher = require('../models/Teacher');
const { syncTeacherClasses, syncClassTeacherIds } = require('../utils/adminSync');
const { teacherToJson } = require('../utils/adminJson');

const list = async (req, res) => {
  try {
    const teachers = await Teacher.find()
      .populate('assignedClassIds', 'name')
      .populate('assignedStudentIds', 'name')
      .sort({ name: 1 })
      .lean();
    res.json(teachers.map((t) => teacherToJson(t)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate('assignedClassIds', 'name')
      .populate('assignedStudentIds', 'name');
    if (!teacher) return res.status(404).json({ message: 'Teacher not found.' });
    res.json(teacherToJson(teacher));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const teacher = new Teacher(req.body);
    await teacher.save();
    await syncTeacherClasses(teacher._id);
    if (teacher.assignedClassIds && teacher.assignedClassIds.length) {
      for (const cid of teacher.assignedClassIds) await syncClassTeacherIds(cid);
    }
    const updated = await Teacher.findById(teacher._id)
      .populate('assignedClassIds', 'name')
      .populate('assignedStudentIds', 'name');
    res.status(201).json(teacherToJson(updated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const prev = await Teacher.findById(req.params.id).select('assignedClassIds').lean();
    const teacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    )
      .populate('assignedClassIds', 'name')
      .populate('assignedStudentIds', 'name');
    if (!teacher) return res.status(404).json({ message: 'Teacher not found.' });
    await syncTeacherClasses(teacher._id);
    const allClassIds = new Set([
      ...(prev?.assignedClassIds || []).map((c) => c.toString()),
      ...(teacher.assignedClassIds || []).map((c) => (c._id ? c._id.toString() : c.toString())),
    ]);
    for (const cid of allClassIds) await syncClassTeacherIds(cid);
    res.json(teacherToJson(teacher));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id).select('assignedClassIds').lean();
    if (!teacher) return res.status(404).json({ message: 'Teacher not found.' });
    await Teacher.findByIdAndDelete(req.params.id);
    if (teacher.assignedClassIds)
      for (const cid of teacher.assignedClassIds) await syncClassTeacherIds(cid);
    res.json({ message: 'Teacher deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { list, getOne, create, update, remove };
