require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./utils/db');

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const teacherRoutes = require('./routes/teachers');
const attendanceRoutes = require('./routes/attendance');
const feeRoutes = require('./routes/fees');
const classRoutes = require('./routes/classes');
const subjectRoutes = require('./routes/subjects');
const sectionRoutes = require('./routes/sections');
const classSubjectRoutes = require('./routes/classSubjects');
const timetableRoutes = require('./routes/timetable');
const adminRoutes = require('./routes/admin');
const gradeRoutes = require('./routes/grades');
const assignmentRoutes = require('./routes/assignments');
const notificationRoutes = require('./routes/notifications');
const messageRoutes = require('./routes/messages');
const postRoutes = require('./routes/posts');
const chatRoutes = require('./routes/chats');
const chatMessageRoutes = require('./routes/chatMessages');

connectDB();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/sections', sectionRoutes);
app.use('/api/class-subjects', classSubjectRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/chat-messages', chatMessageRoutes);

app.get('/api/health', (_, res) => res.json({ ok: true, message: 'SBOA School API' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
