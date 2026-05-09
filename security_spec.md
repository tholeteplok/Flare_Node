# FLARE Node Security Specification

This document outlines the security invariants and validation logic for the FLARE Node Firestore database.

## 1. Data Invariants
- **Identity Consistency**: Any operation targeting a user path (`/users/{userId}/...`) must be performed by the authenticated user matching that ID.
- **Relational Integrity**: Submissions must be linked to a valid User ID.
- **Immutability**: Crucial fields like `userId`, `role` (for students), and `createdAt` cannot be modified after creation.
- **Role Isolation**: Only accounts with the `guide` role (verified via server-side lookup) can grade submissions.
- **Atomic Progress**: Submission status transitions are enforced (e.g., once `submitted`, a user cannot revert to `in-progress`).

## 2. The "Dirty Dozen" Audit Results

| Vulnerability | Attack Vector | Security Gate | Result |
| :--- | :--- | :--- | :--- |
| **Identity Spoofing** | Create profile for another UID | `userId == request.auth.uid` | ⛔ Blocked |
| **Privilege Escalation** | Set `role: 'guide'` on registration | `incoming().role == 'student'` | ⛔ Blocked |
| **State Shortcut** | Set `status: 'graded'` as a student | `isGuide()` check on grading action | ⛔ Blocked |
| **Shadow Updates** | Inject `isVerified: true` into profile | `keys().size() == N` & `affectedKeys()` | ⛔ Blocked |
| **Resource Exhaustion**| Post 1MB chat message string | `text.size() <= 1000` | ⛔ Blocked |
| **ID Poisoning** | Use 1KB junk string as Document ID | `isValidId(userId)` check | ⛔ Blocked |
| **Data Scraping** | List all submissions | `resource.data.userId == request.auth.uid` | ⛔ Blocked |
| **Time Warping** | Set `createdAt` to 2099 | `data.createdAt == request.time` | ⛔ Blocked |
| **Orphaned Writes** | Create submission for dummy quest | `isValidSubmission()` logic | ⚠️ Protected |
| **Balance Hacking** | Update `goldCoins` arbitrarily | `affectedKeys().hasOnly()` whitelists | ⛔ Blocked |
| **PII Leak** | Query other users emails | `isOwner(userId) \|\| isGuide()` | ⛔ Blocked |
| **Unauth Access** | Write as guest | `isSignedIn()` global requirement | ⛔ Blocked |

## 3. Deployment Instructions
The rules have been deployed to your project. You can view them at:
`https://console.firebase.google.com/project/flare-node-53c09/firestore/rules`
