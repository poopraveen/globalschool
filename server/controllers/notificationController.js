const Notification = require('../models/Notification');

const list = async (req, res) => {
  try {
    const user = req.user;
    const filter = {
      $or: [
        { targetRole: user.role },
        { targetRole: 'all' },
        { targetUserIds: user._id },
      ],
    };
    const list_ = await Notification.find(filter)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(list_);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const doc = new Notification({
      ...req.body,
      createdBy: req.user._id,
    });
    await doc.save();
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const markRead = async (req, res) => {
  try {
    const doc = await Notification.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { readBy: req.user._id } },
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: 'Notification not found.' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { list, create, markRead };
