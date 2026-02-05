const Student = require('../models/Student');
const { syncStudentFromClass, syncClassStudentIds } = require('../utils/adminSync');
const { studentToJson } = require('../utils/adminJson');

const list = async (req, res) => {
  try {
    const { class: cls, section, classId, status } = req.query;
    const filter = {};
    if (cls) filter.class = cls;
    if (section) filter.section = section;
    if (classId) filter.classId = classId;
    if (status) filter.status = status;
    const students = await Student.find(filter)
      .populate('classId', 'name')
      .populate('sectionId', 'name')
      .populate('assignedTeachers', 'name')
      .sort({ name: 1 })
      .lean();
    res.json(students.map((s) => studentToJson(s)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('classId', 'name')
      .populate('sectionId', 'name')
      .populate('assignedTeachers', 'name');
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    res.json(studentToJson(student));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    if (student.classId || student.sectionId) {
      await syncStudentFromClass(student._id, student.classId, student.sectionId);
      if (student.classId) await syncClassStudentIds(student.classId);
    }
    const updated = await Student.findById(student._id)
      .populate('classId', 'name')
      .populate('sectionId', 'name')
      .populate('assignedTeachers', 'name');
    res.status(201).json(studentToJson(updated));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const prev = await Student.findById(req.params.id).select('classId').lean();
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    )
      .populate('classId', 'name')
      .populate('sectionId', 'name')
      .populate('assignedTeachers', 'name');
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    if (student.classId || student.sectionId) {
      await syncStudentFromClass(student._id, student.classId, student.sectionId);
      if (student.classId) await syncClassStudentIds(student.classId);
    }
    if (prev && prev.classId && prev.classId.toString() !== (student.classId && student.classId._id?.toString?.())) {
      await syncClassStudentIds(prev.classId);
    }
    res.json(studentToJson(student));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select('classId').lean();
    if (!student) return res.status(404).json({ message: 'Student not found.' });
    await Student.findByIdAndDelete(req.params.id);
    if (student.classId) await syncClassStudentIds(student.classId);
    res.json({ message: 'Student deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const bulkAssignToClass = async (req, res) => {
  try {
    const { studentIds, classId, sectionId } = req.body;
    if (!Array.isArray(studentIds) || studentIds.length === 0 || !classId) {
      return res.status(400).json({ message: 'studentIds (array) and classId are required.' });
    }
    const Class = require('../models/Class');
    const Section = require('../models/Section');
    const cls = await Class.findById(classId).select('name').lean();
    if (!cls) return res.status(404).json({ message: 'Class not found.' });
    const sectionName = sectionId ? (await Section.findById(sectionId).select('name').lean())?.name || '' : '';

    for (const sid of studentIds) {
      await Student.findByIdAndUpdate(sid, {
        classId,
        class: cls.name,
        sectionId: sectionId || null,
        section: sectionName,
        updatedAt: new Date(),
      });
      await syncStudentFromClass(sid, classId, sectionId);
    }
    await syncClassStudentIds(classId);

    const updated = await Student.find({ _id: { $in: studentIds } })
      .populate('classId', 'name')
      .populate('sectionId', 'name')
      .lean();
    res.json({
      updated: updated.length,
      students: updated.map((s) => studentToJson(s)),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { list, getOne, create, update, remove, bulkAssignToClass };
