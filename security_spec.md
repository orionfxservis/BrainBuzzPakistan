# BrainBuzz Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity & Role Integrity**: A user document in `/users/{userId}` can only be created with `role == 'student'` unless the authenticated user's verified email matches the bootstrapped admin (`orionfxservis@gmail.com`). Users can never self-elevate their `role` during updates; only an Admin can change `role`.
2. **PII Isolation**: User profile documents contain `email` and `parentEmail`. Reads (`get`) are strictly restricted to the profile owner or an Admin; `list` is restricted solely to Admins.
3. **Question & Class Paper Authorship**: Only verified Teachers or Admins can create or update `/questions/{questionId}` and `/class_papers/{paperId}`. `authorId` and `createdAt` are immutable after creation, and timestamps must match `request.time`.
4. **Attempt Ownership & Grading Separation**: Students can only create `/quiz_attempts/{attemptId}` for their own `studentId == request.auth.uid`, initialized with `teacherReviewed == false` and `status == 'auto_graded'`. Only Teachers or Admins can mark answers, update `teacherMarks`, `teacherFeedback`, and transition `status` to `'teacher_reviewed'`.
5. **Notification Integrity**: `/notifications/{notificationId}` records require `sentByUid == request.auth.uid` and can only be created by the student themselves (auto-notify on submission) or a Teacher/Admin (when posting grades).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Privilege Escalation on Create**: Student creates `/users/u1` with `{ role: 'admin', ... }` -> DENIED.
2. **Privilege Escalation on Update**: Student updates `/users/u1` changing `{ role: 'teacher' }` -> DENIED.
3. **Ghost / Shadow Field Injection**: User creates `/users/u1` with extra `{ isSuperUser: true }` -> DENIED (`hasOnly` rejects).
4. **Unverified Admin Email Spoof**: User with `email: 'orionfxservis@gmail.com'` and `email_verified: false` tries admin action -> DENIED.
5. **PII Blanket List Read**: Student queries `list` on `/users` -> DENIED.
6. **Student Creating Question**: Student creates document in `/questions/q1` -> DENIED.
7. **ID Poisoning**: Teacher creates `/questions/<1500-char-id>` -> DENIED (`isValidId` rejects >128 chars or invalid chars).
8. **Timestamp Forgery**: Student creates `/quiz_attempts/a1` with backdated `createdAt` (`!= request.time`) -> DENIED.
9. **Attempt Ownership Spoofing**: Student A creates `/quiz_attempts/a1` with `studentId: 'studentB'` -> DENIED.
10. **Student Self-Grading**: Student updates `/quiz_attempts/a1` setting `teacherReviewed: true, teacherMarks: 100, status: 'teacher_reviewed'` -> DENIED.
11. **Array Exhaustion**: Teacher creates `/questions/q1` with 10 options (`options.size() == 10 > 5`) -> DENIED.
12. **Notification Spoofing**: Student A creates `/notifications/n1` with `studentId: 'studentB', sentByUid: 'studentA'` -> DENIED.
