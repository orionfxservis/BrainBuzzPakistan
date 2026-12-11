# BrainBuzzPakistan Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity & Role Integrity**: A user document in `/users/{userId}` can only be created with `role == 'student'` unless the authenticated user's verified email matches the bootstrapped admin (`orionfxservis@gmail.com`) or an active invite in `/teacher_accounts/{email}`. Users can never self-elevate their `role` during updates; only an Admin can change `role`.
2. **PII Isolation**: User profile documents (`/users/{userId}`) and Contact messages (`/contact_messages/{messageId}`) contain email addresses. Reads (`get`, `list`) on `/contact_messages` are strictly Admin-only; `/users/{userId}` reads are restricted to Owner or Admin. Public `/leaderboard/{userId}` records strictly prohibit PII fields (`email`, `parentEmail`, etc.).
3. **Master Gate for Bookmarks**: `/users/{userId}/bookmarks/{questionId}` requires the parent `/users/{userId}` document to exist and restricts all reads and writes exclusively to the verified owner.
4. **Question, Study Resource, Blog & Class Paper Authorship**: Only verified Teachers or Admins can create or update `/questions`, `/class_papers`, `/study_resources`, and `/blog_posts`. `authorId` and `createdAt` are immutable after creation, and timestamps must match `request.time`.
5. **Attempt & Leaderboard Integrity**: Students can only write `/quiz_attempts/{attemptId}` for `studentId == request.auth.uid` and `/leaderboard/{userId}` for `uid == userId == request.auth.uid`, with strictly bounded numeric totals (`totalPoints`, `currentStreak`, `bestStreak`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Privilege Escalation on Create**: Student creates `/users/u1` with `{ role: 'admin', ... }` -> DENIED.
2. **Privilege Escalation on Update**: Student updates `/users/u1` changing `{ role: 'teacher' }` -> DENIED.
3. **Ghost / Shadow Field Injection**: User creates `/users/u1` or `/leaderboard/u1` with extra `{ isSuperUser: true }` -> DENIED (`hasOnly` rejects).
4. **Unverified Admin Email Spoof**: User with `email: 'orionfxservis@gmail.com'` and `email_verified: false` tries admin action -> DENIED.
5. **PII Blanket List Read**: Student queries `list` on `/users` or `/contact_messages` -> DENIED.
6. **Student Creating Study Resource or Blog Post**: Student creates document in `/study_resources/r1` or `/blog_posts/b1` -> DENIED.
7. **ID Poisoning**: Teacher creates `/questions/<1500-char-id>` -> DENIED (`isValidId` rejects >128 chars or invalid chars).
8. **Timestamp Forgery**: Student creates `/quiz_attempts/a1` with backdated `createdAt` (`!= request.time`) -> DENIED.
9. **Attempt / Leaderboard Ownership Spoofing**: Student A creates `/leaderboard/studentB` or `/quiz_attempts/a1` with `studentId: 'studentB'` -> DENIED.
10. **Student Self-Grading**: Student updates `/quiz_attempts/a1` setting `teacherReviewed: true, teacherMarks: 100, status: 'teacher_reviewed'` -> DENIED.
11. **Bookmark Cross-User Access**: Student A reads or deletes `/users/studentB/bookmarks/q1` -> DENIED.
12. **Contact Message Spoofed Status**: Visitor creates `/contact_messages/m1` with `status: 'reviewed'` -> DENIED (`status == 'new'` enforced).
