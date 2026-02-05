const TimetableSlot = require('../models/TimetableSlot');

const list = async (req, res) => {
  try {
    const { classId, academicYear } = req.query;
    const filter = {};
    if (classId) filter.classId = classId;
    if (academicYear) filter.academicYear = academicYear;
    const list_ = await TimetableSlot.find(filter)
      .populate('classId', 'name section')
      .populate('subjectId', 'name code')
      .populate('teacherId', 'name')
      .sort({ dayOfWeek: 1, startTime: 1 });
    res.json(list_);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const doc = new TimetableSlot(req.body);
    await doc.save();
    await doc.populate(['classId', 'subjectId', 'teacherId']);
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createBulk = async (req, res) => {
  try {
    const { slots } = req.body;
    const created = await TimetableSlot.insertMany(slots);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const doc = await TimetableSlot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate(['classId', 'subjectId', 'teacherId']);
    if (!doc) return res.status(404).json({ message: 'Slot not found.' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const doc = await TimetableSlot.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Slot not found.' });
    res.json({ message: 'Slot deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { list, create, createBulk, update, remove };
