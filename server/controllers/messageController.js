const Message = require('../models/Message');

const list = async (req, res) => {
  try {
    const { withUserId } = req.query;
    const userId = req.user._id;
    let filter;
    if (withUserId) {
      filter = {
        $or: [
          { fromUserId: userId, toUserId: withUserId },
          { fromUserId: withUserId, toUserId: userId },
        ],
      };
    } else {
      filter = { $or: [{ fromUserId: userId }, { toUserId: userId }] };
    }
    const list_ = await Message.find(filter)
      .populate('fromUserId', 'name email')
      .populate('toUserId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(list_);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const doc = new Message({
      ...req.body,
      fromUserId: req.user._id,
    });
    await doc.save();
    await doc.populate(['fromUserId', 'toUserId']);
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const markRead = async (req, res) => {
  try {
    const doc = await Message.findByIdAndUpdate(
      req.params.id,
      { readAt: new Date() },
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: 'Message not found.' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { list, create, markRead };
