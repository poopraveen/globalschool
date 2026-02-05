const Grade = require('../models/Grade');

const list = async (req, res) => {
  try {
    const { studentId, classId, subjectId, term, examType } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (classId) filter.classId = classId;
    if (subjectId) filter.subjectId = subjectId;
    if (term) filter.term = term;
    if (examType) filter.examType = examType;
    const list_ = await Grade.find(filter)
      .populate('studentId', 'name class')
      .populate('subjectId', 'name code')
      .sort({ term: -1, createdAt: -1 });
    res.json(list_);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const doc = new Grade({ ...req.body, uploadedBy: req.user._id });
    await doc.save();
    await doc.populate(['studentId', 'subjectId']);
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createBulk = async (req, res) => {
  try {
    const { grades } = req.body;
    const withUser = grades.map((g) => ({ ...g, uploadedBy: req.user._id }));
    const created = await Grade.insertMany(withUser);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const doc = await Grade.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate(['studentId', 'subjectId']);
    if (!doc) return res.status(404).json({ message: 'Grade not found.' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const reportCard = async (req, res) => {
  try {
    const { term, academicYear } = req.query;
    const filter = { studentId: req.params.studentId };
    if (term) filter.term = term;
    if (academicYear) filter.academicYear = academicYear;
    const list_ = await Grade.find(filter)
      .populate('subjectId', 'name code')
      .sort({ term: -1 });
    res.json(list_);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { list, create, createBulk, update, reportCard };
