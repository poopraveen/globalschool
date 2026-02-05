const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');

const list = async (req, res) => {
  try {
    const { classId, subjectId } = req.query;
    const filter = {};
    if (classId) filter.classId = classId;
    if (subjectId) filter.subjectId = subjectId;
    const list_ = await Assignment.find(filter)
      .populate('classId', 'name section')
      .populate('subjectId', 'name code')
      .populate('createdBy', 'name')
      .sort({ dueDate: -1, createdAt: -1 });
    res.json(list_);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const doc = await Assignment.findById(req.params.id)
      .populate('classId', 'name section')
      .populate('subjectId', 'name code')
      .populate('createdBy', 'name');
    if (!doc) return res.status(404).json({ message: 'Assignment not found.' });
    const submissions = await AssignmentSubmission.find({ assignmentId: doc._id })
      .populate('studentId', 'name class');
    res.json({ ...doc.toObject(), submissions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const doc = new Assignment({ ...req.body, createdBy: req.user._id });
    await doc.save();
    await doc.populate(['classId', 'subjectId']);
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const doc = await Assignment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate(['classId', 'subjectId']);
    if (!doc) return res.status(404).json({ message: 'Assignment not found.' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const doc = await Assignment.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Assignment not found.' });
    await AssignmentSubmission.deleteMany({ assignmentId: doc._id });
    res.json({ message: 'Assignment deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const submit = async (req, res) => {
  try {
    const { studentId, fileUrl } = req.body;
    const submission = await AssignmentSubmission.findOneAndUpdate(
      { assignmentId: req.params.id, studentId },
      { submittedAt: new Date(), fileUrl, status: 'submitted' },
      { new: true, upsert: true }
    ).populate('studentId', 'name');
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const gradeSubmission = async (req, res) => {
  try {
    const submission = await AssignmentSubmission.findByIdAndUpdate(
      req.params.submissionId,
      {
        ...req.body,
        gradedBy: req.user._id,
        status: 'graded',
        updatedAt: new Date(),
      },
      { new: true }
    ).populate('studentId', 'name');
    if (!submission) return res.status(404).json({ message: 'Submission not found.' });
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  list,
  getOne,
  create,
  update,
  remove,
  submit,
  gradeSubmission,
};
