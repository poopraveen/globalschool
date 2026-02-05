# Student Posts & Teacher–Parent Chat — JSON & Privacy

## 1. Student photo posts (feed)

### Who can see a post
- The **student** (if they have a user account)
- Their **parent(s)** (`Student.parentUserIds`)
- **Teachers** assigned to that student (`Teacher.classes` includes the student’s class)
- **Admin** can see all

### Create post (staff)
**POST** `/api/students/:studentId/posts`  
Body: `postType`, `caption`, `imageUrl` / `videoUrl` / `mediaUrl`, optional `autoCaption`, optional `flaggedForReview`.

- If no caption is provided and no `autoCaption`, backend uses a short default (e.g. "Photo shared") for photos with media.
- Optional: set `flaggedForReview: true` or call **PATCH** `/api/posts/:postId/flag` to flag inappropriate content for admin review.

### Response JSON (create post)

```json
{
  "studentId": "<studentId>",
  "postId": "<postId>",
  "postedBy": "<staffId>",
  "postType": "photo",
  "caption": "<caption text>",
  "mediaUrl": "<photo URL>",
  "timestamp": "<ISO timestamp>",
  "visibleTo": ["<studentUserId>", "<parentId1>", "<teacherId1>", "..."],
  "notifications": ["<parentId1>", "<teacherId1>", "..."]
}
```

- `visibleTo`: all user IDs who can see the post (student, parents, assigned teachers).
- `notifications`: user IDs who receive a notification for this post (same set as `visibleTo`).

---

## 2. Teacher–parent chat

### Who can participate
- **Teachers** assigned to the student (their class in `Teacher.classes`)
- **Parent(s)** of the student (`Student.parentUserIds`)
- **Admin** can access
- The **student** does **not** participate in this chat (conversation is about the student, not with them).

### Endpoints
- **GET** `/api/chats` — List chats the current user can participate in (by student).
- **GET** `/api/students/:studentId/chat` — Get or create the chat for that student.
- **GET** `/api/students/:studentId/chat/history` — Chronological message history (participants only).
- **POST** `/api/students/:studentId/chat/messages` — Send a message; other participants are notified.
- **PATCH** `/api/chat-messages/:messageId/read` — Mark message as read.
- **PATCH** `/api/chat-messages/:messageId/flag` — Flag message for admin review (inappropriate content).

### Send message request
**POST** `/api/students/:studentId/chat/messages`  
Body: `text` (required), optional `flaggedForReview`.

### Response JSON (send message)

```json
{
  "chatId": "<chatId>",
  "studentId": "<studentId>",
  "participants": ["<teacherId>", "<parentId>", "..."],
  "message": {
    "messageId": "<messageId>",
    "senderId": "<userId>",
    "role": "teacher|parent",
    "text": "<message text>",
    "timestamp": "<ISO timestamp>",
    "readBy": ["<userId>", "..."],
    "flaggedForReview": false
  },
  "notifications": ["<teacherId>", "<parentId>", "..."]
}
```

- `participants`: only teachers assigned to the student and their parent(s).
- `notifications`: participants who were notified (all except the sender).

### Get history response
**GET** `/api/students/:studentId/chat/history` returns:

```json
{
  "chatId": "<chatId>",
  "studentId": "<studentId>",
  "participants": ["<teacherId>", "<parentId>", "..."],
  "messages": [
    {
      "messageId": "<messageId>",
      "senderId": "<userId>",
      "senderName": "<name>",
      "role": "teacher|parent",
      "text": "<message text>",
      "timestamp": "<ISO timestamp>",
      "readBy": ["<userId>", "..."],
      "flaggedForReview": false
    }
  ]
}
```

Messages are in **chronological order** (oldest first).

---

## 3. Notifications

- **New post:** One notification is created with `targetUserIds = visibleTo` (student, parents, assigned teachers). Delivered to everyone who can see the post.
- **New chat message:** One notification is created with `targetUserIds = participants except sender`. Only teachers and parents in that student’s chat receive it.

Notifications are stored in the `notifications` collection and can be listed via **GET** `/api/notifications`. Structure supports backend delivery (push, email, etc.) using the same `targetUserIds` and payload.

---

## 4. Privacy rules

- **Posts:** Never exposed to users outside `visibleTo`. Feed and single-post APIs check that the current user is in `visibleTo` (or admin).
- **Chat:** Only participants (teachers assigned to the student + parents) can read or send messages. No one else sees the thread.
- **Notifications:** Generated only for users in `visibleTo` (posts) or `participants` (chat); never for unrelated users.

All responses use the structured JSON above so the backend can store, deliver notifications, and render feeds/chats consistently.
