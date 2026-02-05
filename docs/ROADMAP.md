# SBOA School — Full-Featured Module-Wise Roadmap

International-school-style SaaS: **Admin**, **Teachers**, **Students**, **Parents**.  
Tech: **Flutter** (mobile + web), **Node.js + Express**, **MongoDB**.

---

## 1. User Roles & Permissions

| Role      | Access |
|----------|--------|
| **Admin** | Full control: students, teachers, classes, fees, reports, notifications, system settings |
| **Teacher** | Assigned classes only; attendance, grades, assignments; communicate with parents |
| **Student** | Own grades, attendance, assignments, notifications |
| **Parent** | Child’s attendance, grades, fee status; notifications; messaging with teachers/admin |

---

## 2. MongoDB Schema (Collections)

### 2.1 Already in place
- **users** — email, passwordHash, role, name, lastLoginAt, loginAttempts, lockedUntil
- **students** — name, class, section, dob, parentContact, parentName, email, userId
- **teachers** — name, subjects[], classes[], email, userId
- **attendances** — studentId, date, status (present/absent/late), markedBy, remarks
- **fees** — studentId, amount, type, dueDate, paidAt, status, recordedBy, remarks

### 2.2 To add / extend

**classes**
```js
{ _id, name, section, academicYear, subjectIds[], teacherIds[], studentIds[], createdAt, updatedAt }
```

**subjects**
```js
{ _id, name, code, description, createdAt }
```

**timetable_slots**
```js
{ _id, classId, subjectId, teacherId, dayOfWeek, startTime, endTime, room, academicYear }
```

**grades**
```js
{ _id, studentId, subjectId, classId, examType, term, marks, maxMarks, grade, remarks, uploadedBy, createdAt }
```

**assignments**
```js
{ _id, title, description, classId, subjectId, dueDate, createdBy, createdAt }
```

**assignment_submissions**
```js
{ _id, assignmentId, studentId, submittedAt, fileUrl, status, marks, feedback }
```

**notifications**
```js
{ _id, title, body, type, targetRole, targetUserIds[], targetClassIds[], readBy[], createdBy, createdAt }
```

**messages** (parent–teacher / admin)
```js
{ _id, fromUserId, toUserId, subject, body, readAt, createdAt }
```

**fee_structures**
```js
{ _id, classId, academicYear, amount, type, dueMonth, createdAt }
```

**student_documents** (optional)
```js
{ _id, studentId, type, name, fileUrl, uploadedAt }
```

**health_records** (optional)
```js
{ _id, studentId, type, date, notes, recordedBy, createdAt }
```

**Student model extension**
- Add: `rollNumber`, `photoUrl`, `documents[]`, `academicYear`

---

## 3. API Design (REST)

Base: `/api`. Auth: `Authorization: Bearer <JWT>`.

### A. Authentication & Profile

| Method | Endpoint | Description | Who |
|--------|----------|-------------|-----|
| POST | `/auth/signup` | Register (email, password, role, name) | Public |
| POST | `/auth/login` | Login → { user, token } | Public |
| GET | `/auth/me` | Current user | All |
| PUT | `/auth/profile` | Update name, photo, contact | All |
| POST | `/auth/mfa/enable` | Enable MFA (optional) | All |
| POST | `/auth/mfa/verify` | Verify MFA code | All |

### B. Student Management

| Method | Endpoint | Description | Who |
|--------|----------|-------------|-----|
| GET | `/students` | List (filter: class, section, academicYear) | Admin, Teacher |
| GET | `/students/:id` | One student + attendance summary | Admin, Teacher, Parent*, Student* |
| POST | `/students` | Create student | Admin |
| PUT | `/students/:id` | Update (incl. photo, documents) | Admin |
| DELETE | `/students/:id` | Delete | Admin |
| GET | `/students/:id/attendance-summary` | % attendance for period | Admin, Teacher, Parent |
| GET | `/students/:id/documents` | List documents | Admin, Teacher, Parent* |

*Parent/Student: only own or linked child.

### C. Teacher Management

| Method | Endpoint | Description | Who |
|--------|----------|-------------|-----|
| GET | `/teachers` | List teachers | Admin, Teacher |
| GET | `/teachers/:id` | One teacher | Admin, Teacher |
| POST | `/teachers` | Create | Admin |
| PUT | `/teachers/:id` | Update, assign classes/subjects | Admin |
| DELETE | `/teachers/:id` | Delete | Admin |

### D. Class & Subject Management

| Method | Endpoint | Description | Who |
|--------|----------|-------------|-----|
| GET | `/classes` | List classes (filter: academicYear) | Admin, Teacher |
| GET | `/classes/:id` | One class + students + teachers | Admin, Teacher |
| POST | `/classes` | Create class | Admin |
| PUT | `/classes/:id` | Update, assign students/teachers | Admin |
| DELETE | `/classes/:id` | Delete | Admin |
| GET | `/subjects` | List subjects | Admin, Teacher |
| POST | `/subjects` | Create subject | Admin |
| PUT | `/subjects/:id` | Update | Admin |
| GET | `/timetable` | Slots (query: classId, academicYear) | Admin, Teacher, Student |
| POST | `/timetable` | Create/update slots (bulk) | Admin |

### E. Attendance

| Method | Endpoint | Description | Who |
|--------|----------|-------------|-----|
| POST | `/attendance` | Mark one | Admin, Teacher |
| POST | `/attendance/bulk` | Mark many (date, entries[]) | Admin, Teacher |
| GET | `/attendance` | List (studentId, classId, date, from, to) | Admin, Teacher, Parent |
| GET | `/attendance/summary` | % per student/class (query: from, to, classId) | Admin, Teacher |

### F. Grades & Assessment

| Method | Endpoint | Description | Who |
|--------|----------|-------------|-----|
| GET | `/grades` | List (studentId, classId, subjectId, term, examType) | Admin, Teacher, Parent*, Student* |
| POST | `/grades` | Upload grades (bulk supported) | Admin, Teacher |
| PUT | `/grades/:id` | Update grade | Admin, Teacher |
| GET | `/grades/report-card/:studentId` | Report card (term, academicYear) | Admin, Teacher, Parent*, Student* |
| GET | `/assignments` | List (classId, subjectId) | Admin, Teacher, Student |
| POST | `/assignments` | Create assignment | Admin, Teacher |
| GET | `/assignments/:id` | One + submissions | Admin, Teacher, Student |
| POST | `/assignments/:id/submit` | Submit (student) | Student |
| PUT | `/assignments/submissions/:id` | Mark submission / feedback | Admin, Teacher |

### G. Fee & Finance

| Method | Endpoint | Description | Who |
|--------|----------|-------------|-----|
| GET | `/fees` | List (studentId, status) | Admin, Teacher, Parent |
| GET | `/fees/:id` | One fee record | Admin, Parent |
| POST | `/fees` | Create fee record | Admin |
| PUT | `/fees/:id` | Update (e.g. mark paid) | Admin |
| GET | `/fee-structures` | By class/academicYear | Admin |
| POST | `/fee-structures` | Define structure | Admin |
| GET | `/fees/invoices/:studentId` | Invoices for student | Admin, Parent |

### H. Communication & Notifications

| Method | Endpoint | Description | Who |
|--------|----------|-------------|-----|
| GET | `/notifications` | List for current user (pagination) | All |
| POST | `/notifications` | Create (broadcast by role/class) | Admin, Teacher |
| PATCH | `/notifications/:id/read` | Mark read | All |
| GET | `/messages` | Inbox (query: withUserId) | All |
| POST | `/messages` | Send message | All |
| PATCH | `/messages/:id/read` | Mark read | All |

### I. Reports & Analytics

| Method | Endpoint | Description | Who |
|--------|----------|-------------|-----|
| GET | `/reports/attendance` | Class/student attendance summary (from, to) | Admin, Teacher |
| GET | `/reports/grades` | Grade distribution, performance (class, term) | Admin, Teacher |
| GET | `/reports/fees` | Collection summary, dues | Admin |
| GET | `/reports/dashboard` | Counts + highlights for role | Admin, Teacher |

---

## 4. Flutter App Structure (Screens & Modules)

### 4.1 Already in place
- Auth: Login, Signup
- Dashboard (role-based quick actions)
- Students list & detail
- Teachers list & detail
- Placeholders: Attendance, Fees

### 4.2 Module-wise screens to add

**Auth & Profile**
- `ProfileScreen` — view/edit name, photo, contact; change password; MFA (optional)

**Student Management**
- `StudentListScreen` (extend current) — filters: class, section
- `StudentFormScreen` — add/edit, photo, documents
- `StudentDetailScreen` — profile, attendance summary, grades, fees, documents

**Teacher Management**
- `TeacherListScreen`, `TeacherFormScreen`, `TeacherDetailScreen`

**Class & Subject**
- `ClassListScreen`, `ClassFormScreen`, `ClassDetailScreen` (students, teachers)
- `SubjectListScreen`, `SubjectFormScreen`
- `TimetableScreen` — weekly view by class

**Attendance**
- `AttendanceMarkScreen` — pick date, class, mark present/absent/late (bulk)
- `AttendanceReportScreen` — by student/class, date range, %

**Grades & Assessment**
- `GradesUploadScreen` — by class/subject/term, bulk entry
- `ReportCardScreen` — per student, term
- `AssignmentListScreen`, `AssignmentDetailScreen`, `AssignmentSubmitScreen` (student)

**Fee & Finance**
- `FeeListScreen` (by student / overview)
- `FeeFormScreen` — add payment, mark paid
- `FeeStructureScreen` — define per class
- `InvoiceScreen` — view/print

**Communication**
- `NotificationsScreen` — list, mark read
- `MessagesScreen` — inbox, thread with teacher/admin
- `ComposeNotificationScreen` (admin/teacher) — broadcast by role/class

**Reports & Analytics**
- `ReportsScreen` — tabs: Attendance, Grades, Fees
- Charts: `charts_flutter` or `fl_chart` for performance, attendance %, fee collection

**Optional / Later**
- Event calendar (exams, holidays, events)
- Document repository (syllabus, circulars)
- Multi-language (i18n)
- AI suggestions (study plans, predictions) — call backend endpoints that use Cursor/LLM

---

## 5. Phase-Wise Implementation Order

| Phase | Focus | Backend | Flutter |
|-------|--------|---------|---------|
| **1** | Foundation | ✅ Auth, Users, Students, Teachers, Attendance, Fees | ✅ Login, Signup, Dashboard, Students, Teachers |
| **2** | Class & timetable | Classes, Subjects, Timetable models + APIs | Class/Subject CRUD, Timetable screen |
| **3** | Grades & assignments | Grades, Assignments, Submissions + APIs | Grades upload, Report card, Assignments list/submit |
| **4** | Fee structure & invoices | FeeStructure, invoice generation | Fee structure UI, Invoices |
| **5** | Notifications & messages | Notifications, Messages + APIs | Notifications list, Messages inbox/thread |
| **6** | Reports & analytics | Report endpoints (attendance, grades, fees, dashboard) | Reports screen with charts |
| **7** | Profile & polish | Profile update, MFA (optional), file upload (S3/Firebase) | Profile screen, photo upload |
| **8** | Optional | Events, documents, health records, AI endpoints | Calendar, repository, AI suggestions UI |

---

## 6. Cursor / AI Integration Points

- **Auth:** Existing lockout + optional “risk score” from login patterns (backend job or middleware calling your AI service).
- **Notifications:** Admin/teacher composes message; optional “suggest audience” or “draft summary” via AI.
- **Reports:** Optional “insight” text (e.g. “Attendance dropped in Class 10A”) from analytics data via AI.
- **Assignments:** Optional “suggest similar assignments” or rubric hints (backend endpoint + AI).
- **Student suggestions:** Optional “study plan” or “at-risk” flags from grades/attendance (backend + AI).

Keep JWT and role checks in Express; call Cursor/AI as a **separate service** from controllers or background jobs, not as the primary auth provider.

---

## 7. Deployment Checklist

- **Backend:** Env vars (MONGODB_URI, JWT_SECRET); deploy to Vercel (serverless) / Render / AWS (Node).
- **Flutter Web:** Build `flutter build web`; host on Vercel / Firebase Hosting.
- **Flutter Mobile:** Build iOS/Android; submit to App Store / Play Store.
- **Storage:** Use Firebase Storage or S3 for photos, documents, assignment files; store `fileUrl` in MongoDB.

---

## 8. Quick Reference: Role vs Access

| Feature | Admin | Teacher | Student | Parent |
|--------|--------|---------|---------|--------|
| Students CRUD | ✅ All | View assigned | Self | Linked child(ren) |
| Teachers CRUD | ✅ | View | — | — |
| Classes/Subjects | ✅ Full | View assigned | View own | View child’s |
| Attendance | ✅ Mark/View | Mark/View assigned | View own | View child’s |
| Grades | ✅ Full | Upload/View assigned | View own | View child’s |
| Assignments | ✅ | Create/View/Grade | View/Submit | View child’s |
| Fees | ✅ Full | View | — | View child’s |
| Notifications | ✅ Send/View | Send to class/View | View | View |
| Messages | ✅ | ✅ | ✅ | ✅ |
| Reports | ✅ All | Class-level | Own | Child’s |

You can start building immediately using this roadmap: implement Phase 2 (Classes, Subjects, Timetable) next, then Grades & Assignments, then Notifications, then Reports.
