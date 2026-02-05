# Student Feed — Privacy & API

## Key takeaway

| Feed | Who sees what |
|------|----------------|
| **Student feed** | Posts for **that student only** (filtered by `studentId`). Student sees only their own feed. |
| **Parent feed** | Posts for **their child(ren) only** — students where they are in `Student.parentUserIds`. |
| **Teacher feed** | Posts for **students they are assigned to** — students whose `class` is in `Teacher.classes`. |
| **Admin** | Can see all posts (oversight). |

**No one else sees anything — fully private.**

---

## Privacy rules

1. **Every post is attached to a single student** (`studentId`).
2. **Only these users can see a post:**
   - The student (if they have a user account)
   - Their parent(s) — linked via `Student.parentUserIds`
   - Teachers assigned to that student’s class (`Teacher.classes` includes the student’s class)
3. **Admins** can see all posts.
4. **Unrelated users are never included** in `visibleTo` or in feed responses.

## Create post (staff upload)

**POST** `/api/students/:studentId/posts`  
Body: `postType`, `caption`, `imageUrl` or `videoUrl` or `mediaUrl`, optional `autoCaption`, optional `flaggedForReview`.

Backend:

- Resolves `visibleTo` = student’s `userId` + `parentUserIds` + teachers for that class (no one else).
- Saves post with `visibleTo` and notifies every user in `visibleTo` via the notifications collection.

## Response JSON (create post & get post)

```json
{
  "studentId": "<studentId>",
  "postId": "<postId>",
  "postedBy": "<staffId>",
  "postType": "photo",
  "caption": "<caption text>",
  "mediaUrl": "<photo URL>",
  "timestamp": "<ISO timestamp>",
  "visibleTo": ["<studentId>", "<parentId1>", "<teacherId1>", "..."],
  "flaggedForReview": false
}
```

For **GET** `/api/posts/:postId`, the same shape is returned with an additional `comments` array.

## Notifications

When a post is created, one notification is created with `targetUserIds = visibleTo`, so every user who can see the post receives it in their feed/notifications.

## Optional: AI and moderation

- **AI-assisted caption:** Send `autoCaption` when the staff uploads only a photo; backend stores it and uses it if `caption` is missing.
- **Inappropriate content:** Set `flaggedForReview: true` on create, or call **PATCH** `/api/posts/:postId/flag` (admin/teacher) to flag for admin review.

## Feed list

**GET** `/api/students/:studentId/feed?dateFrom=...&dateTo=...&postType=photo`

- Returns posts only if the current user is in `visibleTo` for that student (or is admin).
- Chronological order (newest first).
- Filter by date range and/or `postType`.

## Who can view which student’s feed

- **GET** `/api/students/feed-students` — Returns the list of students whose feed the current user is allowed to see (for building “My students’ feeds” in the app).
