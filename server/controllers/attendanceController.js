const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

const mark = async (req, res) => {
  try {
    const { studentId, date, status, remarks } = req.body;
    const d = date ? new Date(date) : new Date();
    d.setHours(0, 0, 0, 0);
    const existing = await Attendance.findOne({ studentId, date: d });
    const payload = {
      studentId,
      date: d,
      status: status || 'present',
      remarks,
      markedBy: req.user._id,
    };
    let record;
    if (existing) {
      record = await Attendance.findByIdAndUpdate(existing._id, payload, { new: true });
    } else {
      record = new Attendance(payload);
      await record.save();
    }
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const markBulk = async (req, res) => {
  try {
    const { date, entries } = req.body;
    const d = date ? new Date(date) : new Date();
    d.setHours(0, 0, 0, 0);
    const results = [];
    for (const { studentId, status, remarks } of entries) {
      const existing = await Attendance.findOne({ studentId, date: d });
      const payload = { studentId, date: d, status: status || 'present', remarks, markedBy: req.user._id };
      let record;
      if (existing) {
        record = await Attendance.findByIdAndUpdate(existing._id, payload, { new: true });
      } else {
        record = new Attendance(payload);
        await record.save();
      }
      results.push(record);
    }
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const list = async (req, res) => {
  try {
    const { studentId, date, from, to, class: cls } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      filter.date = d;
    }
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }
    let query = Attendance.find(filter).populate('studentId', 'name class section').sort({ date: -1 });
    if (cls) {
      const students = await Student.find({ class: cls }).select('_id');
      query = query.where('studentId').in(students.map((s) => s._id));
    }
    const list_ = await query;
    res.json(list_);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { mark, markBulk, list };
