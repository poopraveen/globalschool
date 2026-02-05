# Admin Panel — Structured JSON for Backend

All admin APIs return consistent JSON suitable for CRUD, feed/chat sync, and AI assistance.

---

## 1. Student Management

**Endpoints:** `GET/POST/PUT/DELETE /api/students`, `POST /api/students/bulk-assign`

**Request (create/update):** `name`, `classId`, `sectionId`, `assignedTeachers[]`, `status` (active|inactive), plus optional `dob`, `parentContact`, `parentName`, `parentUserIds`, `email`, `userId`.

**Response (single / list item):**
```json
{
  "studentId": "<studentId>",
  "name": "<student name>",
  "classId": "<classId>",
  "sectionId": "<sectionId>",
  "assignedTeachers": ["<teacherId1>", "<teacherId2>"],
  "status": "active|inactive"
}
```

**Bulk assign to class:** `POST /api/students/bulk-assign`  
Body: `{ "studentIds": ["id1", "id2"], "classId": "<classId>", "sectionId": "<sectionId>" }`  
Response: `{ "updated": n, "students": [ ... ] }`

- Assigning a student to a class updates `Student.class` and `Class.studentIds` so **feed and chat** (which use `student.class` and teacher-class assignment) stay in sync.

---

## 2. Teacher Management

**Endpoints:** `GET/POST/PUT/DELETE /api/teachers`

**Request (create/update):** `name`, `assignedClassIds[]`, `assignedStudentIds[]`, plus optional `subjects[]`, `classes[]`, `email`, `userId`.

**Response:**
```json
{
  "teacherId": "<teacherId>",
  "name": "<teacherName>",
  "assignedClasses": ["<classId1>", "<classId2>"],
  "assignedStudents": ["<studentId1>", "<studentId2>"]
}
```

- Updating `assignedClassIds` syncs `Teacher.classes` (string names) so **feed/chat privacy** (teachers assigned to student’s class) stays correct.

---

## 3. Class & Section Management

**Classes:** `GET/POST/PUT/DELETE /api/classes`, `POST /api/classes/bulk-students`, `POST /api/classes/bulk-teachers`

**Response (class):**
```json
{
  "classId": "<classId>",
  "name": "<class name>",
  "sectionId": "<sectionId>",
  "students": ["<studentId1>", "<studentId2>"],
  "teachers": ["<teacherId1>", "<teacherId2>"]
}
```

**Bulk assign students to class:** `POST /api/classes/bulk-students`  
Body: `{ "classId": "<classId>", "studentIds": ["id1", "id2"] }`

**Bulk assign teachers to class:** `POST /api/classes/bulk-teachers`  
Body: `{ "classId": "<classId>", "teacherIds": ["id1", "id2"] }`

**Sections:** `GET/POST/PUT/DELETE /api/sections`  
Section: `{ _id, name, code }`.

---

## 4. Subjects & Timetable (subject–class–teacher)

**Endpoints:** `GET/POST/PUT/DELETE /api/class-subjects`  
Query: `classId`, `subjectId`, `teacherId`.

**Create/update assignment:** Body: `classId`, `subjectId`, `teacherId`.

**Response (assignment):**
```json
{
  "subjectId": "<subjectId>",
  "name": "<subject name>",
  "assignedClass": "<classId>",
  "assignedTeacher": "<teacherId>"
}
```

- One assignment per (class, subject); updating changes the assigned teacher.

---

## 5. Feed / Chat / Notifications Integration

- **Student feed & chat** use `Student.class` and `Student.parentUserIds`; **teacher access** uses `Teacher.classes` (class names).
- When you set **Student.classId** or **Teacher.assignedClassIds**, the backend syncs **Student.class** and **Teacher.classes** so:
  - Students and parents see only **their** posts/chats.
  - Teachers see only posts/chats for **students in their assigned classes**.
- No extra step needed: assign students/teachers to classes and sections; feed and chat stay private and correct.

---

## 6. AI Assistance Endpoints (admin only)

**Validate bulk assignment (avoid conflicts):**  
`POST /api/admin/validate-bulk-assignment`  
Body: `{ "teacherIds": [], "classId": "", "studentIds": [] }`  
Response: `{ "valid": true }` or `{ "valid": false, "conflicts": [{ "type": "teacher_overlap", "teacherId", "message" }] }`

**Suggest teachers for a class:**  
`GET /api/admin/suggestions/teacher-assignments?classId=<classId>&subjectId=<subjectId>&limit=10`  
Response: `{ "suggestions": [{ "teacherId", "name", "reason": "Already assigned to this class" | "Fewer assignments" }] }`

**Suggest naming (class/section defaults):**  
`GET /api/admin/suggestions/naming?type=class|section`  
Response: `{ "suggestions": [{ "type", "suggestion", "field" }] }`

---

## 7. Consistency Rules

- **Student** `classId` / `sectionId` ↔ **Class** `studentIds`, **Section**; **Student.class** / **Student.section** kept in sync for feed/chat.
- **Teacher** `assignedClassIds` ↔ **Class** `teacherIds`; **Teacher.classes** kept in sync for feed/chat.
- **ClassSubject** is the single place for (class, subject) → teacher; use it for timetable and “who teaches what” in the admin panel.

All responses above are the ones returned by the backend; use them as-is for storage, UI, and AI flows.
