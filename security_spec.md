# Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Isolation**: Email addresses and DSGVO consent records live strictly in `/usersPrivate/{userId}` and are readable/writable only by `request.auth.uid == userId` or verified admin (`projectouroboroscollective@gmail.com` with `email_verified == true`, or `/admins/{uid}`). `/usersPublic/{userId}` never stores emails, phone numbers, or addresses.
2. **Self-Assigned Role Escalation Prevention**: Users creating their own `/usersPublic/{userId}` profile may only initialize `role` as `'tester'` or `'developer'` (never `'admin'` or `'moderator'`), and cannot mutate `role` on update unless `isAdmin()`.
3. **Approved-Tester Review Gate**: A review in `/apps/{appId}/reviews/{reviewId}` can ONLY be created if the parent `/apps/{appId}` exists AND `/apps/{appId}/testers/{request.auth.uid}` exists with `status in ['approved', 'active', 'completed']`.
4. **Master Gate Membership**: Messages in `/groups/{groupId}/messages/{messageId}` are readable and creatable ONLY when `/groups/{groupId}/members/{request.auth.uid}` exists. Direct messages in `/conversations/{convId}/messages/{messageId}` are strictly restricted to `participantA` or `participantB`.
5. **Terminal State Locking**: Once an app reaches `status == 'completed'`, non-admin owners cannot mutate `status` or reopen it (`archived` requires owner/admin).
6. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` are validated against `request.time`. `ownerId`, `uid`, `reviewerId`, `authorId`, `senderId`, and `createdAt` are immutable after creation.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: Creating `/apps/app1` with `request.auth == null`.
2. **Unverified Email Spoofing**: Writing `/usersPublic/u1` with `email: "projectouroboroscollective@gmail.com"` and `email_verified: false`.
3. **Privilege Escalation on Signup**: Creating `/usersPublic/u1` with `role: "admin"`.
4. **Shadow Field Injection**: Updating `/apps/app1` with `affectedKeys` including an unknown ghost field `isFeatured: true`.
5. **PII Cross-User Read**: Reading `/usersPrivate/victimUid` as `attackerUid`.
6. **Blanket Notification Scraping**: Listing `/notifications` without matching `resource.data.recipientId == request.auth.uid`.
7. **Unapproved Tester Review**: Creating `/apps/app1/reviews/r1` when `/apps/app1/testers/attackerUid` does not exist or has `status: "pending"`.
8. **Path Poisoning (Oversized ID)**: Creating `/apps/{1500-char-id}` violating `isValidId()`.
9. **Owner Spoofing**: Creating `/apps/app2` with `ownerId: "someoneElse"` while signed in as `attackerUid`.
10. **Immutable Field Tampering**: Updating `/apps/app1` to alter `createdAt` or `ownerId`.
11. **Non-Member Group Snooping**: Reading `/groups/privateGrp/messages/m1` when not in `/groups/privateGrp/members/{uid}`.
12. **Client Timestamp Forgery**: Creating `/apps/app3` with `createdAt` set to a past timestamp instead of `request.time`.
13. **Unaccepted Collab Workspace Access**: Creating a task in `/collabWorkspaces/c1/tasks/t1` when `/collabWorkspaces/c1` has `status: "pending"` or caller is neither `ownerId` nor `requesterId`.

