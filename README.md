# SBOA School — Full-Stack SaaS School Management

Backend (Node + Express + MongoDB) and Flutter app (web, mobile, desktop) with JWT auth and role-based access.

---

## 1. Backend

### Setup

```bash
cd server
cp .env.example .env
# Edit .env: set MONGODB_URI and JWT_SECRET
npm install
```

### Run

```bash
npm run dev
```

API base: `http://localhost:5000`. Health: `GET /api/health`.

### Env vars

| Variable      | Description                |
|---------------|----------------------------|
| `PORT`        | Server port (default 5000)  |
| `MONGODB_URI` | MongoDB connection string  |
| `JWT_SECRET`  | Secret for JWT signing     |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |

### API overview

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/signup` | POST | Create user (body: email, password, role, name) |
| `/api/auth/login`  | POST | Login (body: email, password) → returns `{ user, token }` |
| `/api/auth/me`     | GET  | Current user (Bearer token) |
| `/api/students`    | GET/POST | List / create students; response: studentId, name, classId, sectionId, assignedTeachers, status |
| `/api/students/bulk-assign` | POST | Bulk assign students to class (body: studentIds, classId, sectionId) |
| `/api/students/:id`| GET/PUT/DELETE | One student (admin for write) |
| `/api/teachers`    | GET/POST | List / create teachers; response: teacherId, name, assignedClasses, assignedStudents |
| `/api/teachers/:id`| GET/PUT/DELETE | One teacher (admin) |
| `/api/attendance`  | GET/POST, POST /bulk | Mark / list attendance |
| `/api/fees`        | GET/POST/PUT | Fee records |
| `/api/classes`     | GET/POST/PUT/DELETE | Classes; response: classId, name, sectionId, students, teachers |
| `/api/classes/bulk-students` | POST | Bulk assign students to class |
| `/api/classes/bulk-teachers` | POST | Bulk assign teachers to class |
| `/api/sections`    | GET/POST/PUT/DELETE | Sections (admin) |
| `/api/class-subjects` | GET/POST/PUT/DELETE | Subject–class–teacher assignments (subjectId, assignedClass, assignedTeacher) |
| `/api/subjects`    | GET/POST/PUT/DELETE | Subjects |
| `/api/admin/validate-bulk-assignment` | POST | Validate bulk assign (conflicts) |
| `/api/admin/suggestions/teacher-assignments` | GET | Suggest teachers for class (query: classId, subjectId, limit) |
| `/api/admin/suggestions/naming` | GET | Suggest class/section naming |
| `/api/timetable`   | GET/POST/POST /bulk | Timetable slots |
| `/api/grades`      | GET/POST/POST /bulk, GET report-card/:studentId | Grades |
| `/api/assignments` | GET/POST/PUT/DELETE, POST :id/submit, PUT submissions/:id | Assignments |
| `/api/notifications` | GET/POST, PATCH :id/read | Notifications |
| `/api/messages`    | GET/POST, PATCH :id/read | Messages |
| **Student feed (privacy‑aware)** | | |
| `/api/students/feed-students` | GET | List students whose feed current user can view |
| `/api/students/:studentId/feed` | GET | Student feed (query: dateFrom, dateTo, postType). Only visibleTo can access. |
| `/api/students/:studentId/posts` | POST | Create post (staff). Notifies student, parents, assigned teachers. |
| `/api/posts/:postId` | GET | Single post with comments (only visibleTo) |
| `/api/posts/:postId/comments` | POST | Add comment (only visibleTo) |
| `/api/posts/:postId/flag` | PATCH | Flag post for admin review (inappropriate content) |
| **Teacher–parent chat (privacy‑aware)** | | |
| `/api/chats` | GET | List chats current user can participate in (by student) |
| `/api/students/:studentId/chat` | GET | Get or create chat for student (teachers + parents only) |
| `/api/students/:studentId/chat/history` | GET | Chronological chat history (participants only) |
| `/api/students/:studentId/chat/messages` | POST | Send message; notifies other participants |
| `/api/chat-messages/:messageId/read` | PATCH | Mark message read |
| `/api/chat-messages/:messageId/flag` | PATCH | Flag message for admin review (inappropriate content) |

Roles: `admin`, `teacher`, `student`, `parent`. Auth middleware and `requireRole` enforce access.

**Full module roadmap (API design, schema, Flutter screens, phases):** see [docs/ROADMAP.md](docs/ROADMAP.md).

---

## 2. Flutter app

### Prerequisites

- Flutter SDK (and `flutter` on PATH)
- Backend running and reachable (e.g. same machine or set `API_BASE_URL`)

### First-time project (if needed)

If `flutter_app` was created manually (no `android/` or `ios/` yet), generate platform folders:

```bash
cd flutter_app
flutter create . --project-name sboaschool_app
```

Then:

```bash
flutter pub get
```

### Run

- **Web:** `flutter run -d chrome` (or `web-server`)
- **Android/iOS:** `flutter run -d <device>`

Default API base is `http://localhost:5000`. For a device/emulator use your machine IP, e.g.:

```bash
flutter run -d chrome --dart-define=API_BASE_URL=http://192.168.1.10:5000
```

### App structure

- **lib/config** — API base URL
- **lib/models** — User, Student, Teacher
- **lib/services** — `ApiService` (Dio + JWT), `AuthService` (login/signup + secure storage)
- **lib/providers** — `AuthProvider` (state)
- **lib/screens** — Login, Signup, Dashboard, Students, Teachers (placeholders for Attendance / Fees)

JWT is stored with `flutter_secure_storage` and sent as `Authorization: Bearer <token>`.

---

## 3. Roadmap (from your plan)

- **Phase 1** — Backend + DB + JWT + CRUD ✅ (this repo)
- **Phase 2** — Flutter MVP: Login, dashboard, student/teacher lists ✅
- **Phase 3** — Attendance UI, fee management, notifications, optional AI checks
- **Phase 4** — Deploy backend (Vercel/Render/AWS), Flutter web (Vercel/Firebase), mobile (stores)

---

## 4. Quick test

1. Start MongoDB and backend: `cd server && npm run dev`
2. Create admin: `POST /api/auth/signup` with `{ "email":"admin@school.com", "password":"admin123", "role":"admin", "name":"Admin" }`
3. Run Flutter app, sign in with that user, open Dashboard → Students / Teachers.

You now have a ready-to-use starter: Node + Express + MongoDB backend with JWT and role-based access, and a Flutter app with login, dashboard, and student/teacher screens wired to the API.
