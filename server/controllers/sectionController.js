const Section = require('../models/Section');

const list = async (req, res) => {
  try {
    const list_ = await Section.find().sort({ name: 1 }).lean();
    res.json(list_);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const doc = await Section.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Section not found.' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const doc = new Section(req.body);
    await doc.save();
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const doc = await Section.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) return res.status(404).json({ message: 'Section not found.' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const doc = await Section.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Section not found.' });
    res.json({ message: 'Section deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { list, getOne, create, update, remove };
