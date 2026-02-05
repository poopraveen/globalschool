const Fee = require('../models/Fee');

const list = async (req, res) => {
  try {
    const { studentId, status } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (status) filter.status = status;
    const fees = await Fee.find(filter).populate('studentId', 'name class').sort({ createdAt: -1 });
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const fee = new Fee({
      ...req.body,
      recordedBy: req.user._id,
    });
    await fee.save();
    await fee.populate('studentId', 'name class');
    res.status(201).json(fee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const fee = await Fee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('studentId', 'name class');
    if (!fee) return res.status(404).json({ message: 'Fee record not found.' });
    res.json(fee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id).populate('studentId', 'name class section');
    if (!fee) return res.status(404).json({ message: 'Fee record not found.' });
    res.json(fee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { list, create, update, getOne };
