const StudentChat = require('../models/StudentChat');
const ChatMessage = require('../models/ChatMessage');
const Notification = require('../models/Notification');
const Student = require('../models/Student');
const { resolveChatParticipants, canParticipateInChat } = require('../utils/feedPrivacy');

/**
 * Get or create chat for a student. Only teachers assigned to the student and their parent(s) can participate.
 */
async function getOrCreateChat(req, res) {
  try {
    const { studentId } = req.params;
    const allowed = await canParticipateInChat(req.user._id, req.user.role, studentId);
    if (!allowed) return res.status(403).json({ message: 'You do not have access to this chat.' });

    const { student, participants } = await resolveChatParticipants(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    let chat = await StudentChat.findOne({ studentId }).lean();
    if (!chat) {
      const newChat = new StudentChat({ studentId, participants });
      await newChat.save();
      chat = newChat.toObject();
    } else {
      participants.forEach((id) => {
        if (!chat.participants.some((p) => p.toString() === id.toString())) {
          chat.participants.push(id);
        }
      });
      await StudentChat.findByIdAndUpdate(chat._id, {
        participants: chat.participants,
        updatedAt: new Date(),
      });
    }

    const participantIds = (chat.participants || []).map((p) => (p && p.toString ? p.toString() : p));
    const studentDoc = await Student.findById(studentId).select('name class').lean();
    res.json({
      chatId: chat._id.toString(),
      studentId: studentId.toString(),
      participants: participantIds,
      studentName: studentDoc ? studentDoc.name : null,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Send a message. Only participants can send. Notifies other participants (not sender).
 * Returns structured JSON for backend.
 */
async function sendMessage(req, res) {
  try {
    const { studentId } = req.params;
    const { text, flaggedForReview } = req.body;

    const allowed = await canParticipateInChat(req.user._id, req.user.role, studentId);
    if (!allowed) return res.status(403).json({ message: 'You do not have access to this chat.' });

    const role = req.user.role === 'teacher' ? 'teacher' : 'parent';
    const { student, participants } = await resolveChatParticipants(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    if (!text || !String(text).trim()) return res.status(400).json({ message: 'Message text is required.' });

    let chat = await StudentChat.findOne({ studentId });
    if (!chat) {
      chat = new StudentChat({ studentId, participants });
      await chat.save();
    }

    const msg = new ChatMessage({
      chatId: chat._id,
      senderId: req.user._id,
      role,
      text: String(text).trim(),
      readBy: [req.user._id],
      flaggedForReview: !!flaggedForReview,
    });
    await msg.save();

    const notifyUserIds = participants.filter((id) => id.toString() !== req.user._id.toString());
    const title = `New message about ${student.name || 'student'}`;
    const body = String(text).trim().slice(0, 80);
    await Notification.create({
      title,
      body,
      type: 'chat_message',
      targetUserIds: notifyUserIds,
      createdBy: req.user._id,
    });

    const participantIds = participants.map((id) => id.toString());
    const notificationIds = notifyUserIds.map((id) => id.toString());

    const payload = {
      chatId: chat._id.toString(),
      studentId: studentId.toString(),
      participants: participantIds,
      message: {
        messageId: msg._id.toString(),
        senderId: req.user._id.toString(),
        role,
        text: msg.text,
        timestamp: msg.createdAt.toISOString(),
        readBy: [req.user._id.toString()],
        flaggedForReview: msg.flaggedForReview,
      },
      notifications: notificationIds,
    };

    res.status(201).json(payload);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Get chronological chat history for a student. Only participants can view.
 */
async function getHistory(req, res) {
  try {
    const { studentId } = req.params;

    const allowed = await canParticipateInChat(req.user._id, req.user.role, studentId);
    if (!allowed) return res.status(403).json({ message: 'You do not have access to this chat.' });

    const chat = await StudentChat.findOne({ studentId }).lean();
    if (!chat) {
      return res.json({ chatId: null, studentId: studentId.toString(), participants: [], messages: [] });
    }

    const messages = await ChatMessage.find({ chatId: chat._id })
      .populate('senderId', 'name')
      .sort({ createdAt: 1 })
      .lean();

    const participantIds = (chat.participants || []).map((p) => (p && p.toString ? p.toString() : p));
    const messagesFormatted = messages.map((m) => ({
      messageId: m._id.toString(),
      senderId: m.senderId._id.toString(),
      senderName: m.senderId && m.senderId.name,
      role: m.role,
      text: m.text,
      timestamp: m.createdAt.toISOString(),
      readBy: (m.readBy || []).map((id) => (id && id.toString ? id.toString() : id)),
      flaggedForReview: m.flaggedForReview,
    }));

    res.json({
      chatId: chat._id.toString(),
      studentId: studentId.toString(),
      participants: participantIds,
      messages: messagesFormatted,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * List chats the current user can participate in (student-linked; only teachers and parents of that student).
 */
async function listChats(req, res) {
  try {
    const userId = req.user._id;
    const chats = await StudentChat.find({ participants: userId })
      .populate('studentId', 'name class section')
      .sort({ updatedAt: -1 })
      .lean();

    const list = chats.map((c) => ({
      chatId: c._id.toString(),
      studentId: c.studentId ? c.studentId._id.toString() : null,
      studentName: c.studentId ? c.studentId.name : null,
      class: c.studentId ? c.studentId.class : null,
      section: c.studentId ? c.studentId.section : null,
      participants: (c.participants || []).map((p) => (p && p.toString ? p.toString() : p)),
      updatedAt: c.updatedAt.toISOString(),
    }));

    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Mark a message as read.
 */
async function markMessageRead(req, res) {
  try {
    const { messageId } = req.params;
    const msg = await ChatMessage.findById(messageId);
    if (!msg) return res.status(404).json({ message: 'Message not found.' });

    const chat = await StudentChat.findById(msg.chatId).lean();
    if (!chat || !chat.participants.some((p) => p.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'You do not have access to this chat.' });
    }

    if (!msg.readBy.some((id) => id.toString() === req.user._id.toString())) {
      msg.readBy.push(req.user._id);
      await msg.save();
    }

    res.json({
      messageId: msg._id.toString(),
      readBy: msg.readBy.map((id) => id.toString()),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Flag a chat message for admin review (inappropriate content).
 */
async function flagMessage(req, res) {
  try {
    const { messageId } = req.params;
    const msg = await ChatMessage.findByIdAndUpdate(
      messageId,
      { flaggedForReview: true },
      { new: true }
    );
    if (!msg) return res.status(404).json({ message: 'Message not found.' });
    res.json({ messageId: msg._id.toString(), flaggedForReview: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { getOrCreateChat, sendMessage, getHistory, listChats, markMessageRead, flagMessage };
